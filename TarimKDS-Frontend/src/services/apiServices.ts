import { ekimPlani } from '../engine/ekimPlani.ts';
import {
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { environment } from '../config/environment.ts';
import {
  LAPSEKI_URUN_KRITERLERI,
  enYakinBolgeyiBul,
} from '../data/lapsekiVerileri.ts';
import {
  VARSAYILAN_LAPSEKI_IKLIMI,
  urunUygunluguHesapla,
} from '../engine/uygunlukMotoru.ts';
import { auth, googleProvider } from '../firebase.ts';
import type {
  DefterIstegi,
  DefterOzeti,
  DegerlendirmeYanitiDto,
  IklimOzetiDto,
  TahminSonucu,
  TakvimVerisi,
  KullaniciProfilDto,
  KayitIstegi,
  KullaniciRolu,
  MuhendisIncelemeDurumu,
  ParselDto,
  SinirDurumu,
  ToprakAnaliziDto,
  UrunKriteriDto,
} from '../types/tarim.ts';

const API_BASE = environment.apiUrl.replace(/\/$/, '');

function parselAdiniBelirle(parsel: ParselDto): string {
  return parsel.parselAdi.trim() || `${parsel.koyMahalle?.trim() || 'Lapseki'} Tarlam`;
}

export class OturumHatasi extends Error {
  constructor(readonly durum: 401 | 403 | 'baglanti', mesaj: string) {
    super(mesaj);
  }
}

type OturumYanitiDinleyicisi = (kullanici: User, durum: 401 | 403) => void;
const oturumYanitiDinleyicileri = new Set<OturumYanitiDinleyicisi>();

export function oturumYanitiniDinle(dinleyici: OturumYanitiDinleyicisi) {
  oturumYanitiDinleyicileri.add(dinleyici);
  return () => { oturumYanitiDinleyicileri.delete(dinleyici); };
}

function oturumYanitiniBildir(kullanici: User, durum: 401 | 403) {
  if (auth.currentUser !== kullanici) return;
  for (const dinleyici of oturumYanitiDinleyicileri) dinleyici(kullanici, durum);
}

export const tekrarGirisMesaji = 'Oturumunuz sona erdi. Lütfen tekrar giriş yapın.';
const baglantiMesaji = 'Oturum doğrulanamadı. Bağlantınızı kontrol edip tekrar deneyin.';

async function idTokenAl(kullanici: User): Promise<string> {
  try {
    return await kullanici.getIdToken();
  } catch (error) {
    const kod = (error as { code?: string })?.code;
    if (kod === 'auth/user-token-expired' || kod === 'auth/invalid-user-token' ||
        kod === 'auth/user-disabled' || kod === 'auth/user-not-found') {
      throw new OturumHatasi(401, tekrarGirisMesaji);
    }
    throw new OturumHatasi('baglanti', baglantiMesaji);
  }
}

async function yetkiliIstek(yol: string, ayarlar: RequestInit = {}): Promise<Response> {
  const kullanici = auth.currentUser;
  if (!kullanici) throw new OturumHatasi(401, tekrarGirisMesaji);

  let token: string;
  try {
    token = await idTokenAl(kullanici);
  } catch (error) {
    if (error instanceof OturumHatasi && error.durum === 401) oturumYanitiniBildir(kullanici, 401);
    throw error;
  }

  if (auth.currentUser !== kullanici) throw new OturumHatasi(401, tekrarGirisMesaji);
  const headers = new Headers(ayarlar.headers);
  headers.set('Authorization', `Bearer ${token}`);
  if (ayarlar.body != null) headers.set('Content-Type', 'application/json');
  const res = await fetch(`${API_BASE}${yol}`, { ...ayarlar, headers });

  if (auth.currentUser !== kullanici) throw new OturumHatasi(401, tekrarGirisMesaji);
  if (res.status === 401 || res.status === 403) {
    oturumYanitiniBildir(kullanici, res.status);
    const mesaj = res.status === 401 ? tekrarGirisMesaji : 'Bu işlem için yetkiniz yok.';
    throw new OturumHatasi(res.status, mesaj);
  }
  return res;
}

async function hataMesajiCoz(res: Response, varsayilanMesaj: string): Promise<string> {
  try {
    const body = (await res.json()) as { hata?: string; message?: string; errors?: Record<string, string[]> };
    const alanHatasi = body.errors ? Object.values(body.errors)[0]?.[0] : undefined;
    return body.hata || body.message || alanHatasi || varsayilanMesaj;
  } catch {
    return varsayilanMesaj;
  }
}

const bekleyenOturumlar = new WeakMap<User, Promise<KullaniciProfilDto>>();

function oturumuDogrula(kullanici: User): Promise<KullaniciProfilDto> {
  const bekleyen = bekleyenOturumlar.get(kullanici);
  if (bekleyen) return bekleyen;

  const istek = oturumIstegiGonder(kullanici).finally(() => bekleyenOturumlar.delete(kullanici));
  bekleyenOturumlar.set(kullanici, istek);
  return istek;
}

async function oturumIstegiGonder(kullanici: User): Promise<KullaniciProfilDto> {
  const token = await idTokenAl(kullanici);
  if (auth.currentUser !== kullanici) throw new OturumHatasi(401, tekrarGirisMesaji);
  try {
    const res = await fetch(`${API_BASE}/auth/oturum`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(10_000),
    });
    if (res.status === 401) throw new OturumHatasi(401, tekrarGirisMesaji);
    if (res.status === 403) throw new OturumHatasi(403, 'Bu hesap ATKAS’ta etkin değil.');
    if (!res.ok) throw new OturumHatasi('baglanti', baglantiMesaji);
    return (await res.json()) as KullaniciProfilDto;
  } catch (error) {
    if (error instanceof OturumHatasi) throw error;
    throw new OturumHatasi('baglanti', baglantiMesaji);
  }
}

async function girisiTamamla(kullanici: User): Promise<KullaniciProfilDto | null> {
  if (!kullanici.emailVerified) {
    try {
      await sendEmailVerification(kullanici);
    } finally {
      if (auth.currentUser === kullanici) await signOut(auth);
    }
    return null;
  }
  const profil = await oturumuDogrula(kullanici);
  if (auth.currentUser !== kullanici) throw new OturumHatasi(401, tekrarGirisMesaji);
  return profil;
}

export const AuthService = {
  async kaydol(veri: KayitIstegi): Promise<void> {
    const yanit = await fetch(API_BASE + '/auth/kayit', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify(veri), signal:AbortSignal.timeout(25000)
    });
    if (yanit.status === 429) throw Error('Çok fazla kayıt denemesi yapıldı. Birkaç dakika sonra tekrar deneyin.');
    if (yanit.status === 409) throw Error('Bu e-posta ile kayıt oluşturulamadı. Giriş yapın veya şifrenizi sıfırlayın.');
    if (yanit.status === 400) throw Error((await yanit.json()).hata || 'Firma, ad soyad, telefon, e-posta ve şifrenizi kontrol edin.');
    if (yanit.status !== 201) throw Error(await hataMesajiCoz(yanit, 'Kayıt tamamlanamadı. Lütfen tekrar deneyin.'));
  },

  async googleIleGirisYap(): Promise<KullaniciProfilDto | null> {
    const { user } = await signInWithPopup(auth, googleProvider);
    return girisiTamamla(user);
  },

  async epostaIleGirisYap(eposta: string, sifre: string): Promise<KullaniciProfilDto | null> {
    const { user } = await signInWithEmailAndPassword(auth, eposta.trim().toLowerCase(), sifre);
    return girisiTamamla(user);
  },

  async sifreSifirlamaGonder(eposta: string): Promise<void> {
    try {
      await sendPasswordResetEmail(auth, eposta.trim().toLowerCase());
    } catch (error) {
      if ((error as { code?: string })?.code !== 'auth/user-not-found') throw error;
    }
  },

  async oturumProfiliniGetir(kullanici: User, yeniIstek = false): Promise<KullaniciProfilDto | null> {
    if (!kullanici.emailVerified) return null;
    if (yeniIstek) await bekleyenOturumlar.get(kullanici)?.catch(() => undefined);
    return oturumuDogrula(kullanici);
  },

  async cikisYap(): Promise<void> {
    await signOut(auth);
  },
};

export const SinirService = {
  async dogrula(poligonKoordinatJson: string, signal: AbortSignal): Promise<SinirDurumu> {
    const res = await fetch(API_BASE + '/cbs/dogrula', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ poligonKoordinatJson }),
      signal,
    });
    if (!res.ok) throw new Error('Sınır doğrulanamadı.');
    return (await res.json()).durum;
  },
};

export const ParselService = {
  async takvimKaydet(id:number, veri:TakvimVerisi):Promise<TakvimVerisi> {
    const res = await yetkiliIstek('/parseller/'+id+'/takvim',{method:'PUT',body:JSON.stringify(veri)});
    if(!res.ok)throw new Error(await hataMesajiCoz(res,'Takvim kaydedilemedi. Sayfayı yenileyip yeniden deneyin.'));
    return res.json();
  },
  async listele(oturumlu: boolean): Promise<ParselDto[]> {
    if (!oturumlu) return [];
    try {
      const res = await yetkiliIstek('/parseller');
      if (!res.ok) throw new Error('Sunucu hatası');
      const parseller: ParselDto[] = await res.json();
      return parseller.filter(parsel => !parsel.ornekMi);
    } catch {
      return [];
    }
  },

  async kaydet(parsel: ParselDto): Promise<ParselDto> {
    const hazirParsel: ParselDto = {
      ...parsel,
      parselAdi: parselAdiniBelirle(parsel),
      koyMahalle:
        parsel.koyMahalle?.trim() ||
        enYakinBolgeyiBul(parsel.merkezEnlem, parsel.merkezBoylam),
      kayitTarihi: new Date().toISOString().slice(0, 10),
    };

    const res = await yetkiliIstek('/parseller', {
      method: 'POST',
      body: JSON.stringify({...hazirParsel,takvim:undefined}),
    });
    if (!res.ok) throw new Error(await hataMesajiCoz(res, 'Tarla kaydedilemedi.'));
    return await res.json();
  },

  async sil(id: number): Promise<void> {
    const res = await yetkiliIstek(`/parseller/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(await hataMesajiCoz(res, 'Tarla silinemedi.'));
  },
};

export const IklimService = {
  async tahmin(lat: number, lng: number, signal: AbortSignal): Promise<TahminSonucu> {
    const sorgu = new URLSearchParams({ lat: String(lat), lng: String(lng) });
    const res = await fetch(API_BASE + '/iklim/tahmin?' + sorgu, { signal, cache: 'no-store' });
    if (!res.ok) throw new Error('Tahmin alınamadı.');
    return res.json();
  },

  async getir(enlem: number, boylam: number): Promise<IklimOzetiDto> {
    try {
      const res = await fetch(
        `${API_BASE}/iklim?lat=${encodeURIComponent(enlem)}&lng=${encodeURIComponent(boylam)}`
      );
      if (!res.ok) throw new Error('İklim servisi yanıt vermedi');
      return (await res.json()) as IklimOzetiDto;
    } catch {
      return { ...VARSAYILAN_LAPSEKI_IKLIMI };
    }
  },
};

export const AnalizService = {
  async urunKriterleriniGetir(): Promise<UrunKriteriDto[]> {
    try {
      const res = await fetch(`${API_BASE}/urun-kriterleri`);
      if (!res.ok) throw new Error('Kriterler alınamadı');
      const liste = (await res.json()) as UrunKriteriDto[];
      return Array.isArray(liste) && liste.length > 0
        ? liste
        : [...LAPSEKI_URUN_KRITERLERI];
    } catch {
      return [...LAPSEKI_URUN_KRITERLERI];
    }
  },

  async degerlendir(
    parsel: ParselDto,
    toprak: ToprakAnaliziDto,
    iklim?: IklimOzetiDto,
    kriterListesi: UrunKriteriDto[] = LAPSEKI_URUN_KRITERLERI
  ): Promise<DegerlendirmeYanitiDto> {
    const analizParseli = { ...parsel, parselAdi: parselAdiniBelirle(parsel) };
    const res = await fetch(`${API_BASE}/analiz/degerlendir`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ parsel: analizParseli, toprak, iklim }),
    }).catch(() => null);
    if (res?.ok) return ekimPlani(parsel, toprak, { ...(await res.json() as DegerlendirmeYanitiDto), hesapKaynak: 'Sunucu' }, kriterListesi);
    if (res && res.status < 500) {
      throw new Error(await hataMesajiCoz(res, 'Analiz isteği reddedildi. Tarla ve toprak bilgilerini kontrol edin.'));
    }

    const guncelIklim =
      iklim ?? (await IklimService.getir(parsel.merkezEnlem, parsel.merkezBoylam));
    return ekimPlani(parsel, toprak, { ...urunUygunluguHesapla(parsel, toprak, guncelIklim, kriterListesi), hesapKaynak: 'Yerel' }, kriterListesi);
  },
};

export const ZiraatService = {
  async parselleriGetir(): Promise<ParselDto[]> {
    const res = await yetkiliIstek('/ziraat/parseller');
    if (!res.ok) {
      throw new Error(await hataMesajiCoz(res, 'Parseller yüklenemedi.'));
    }
    return (await res.json()) as ParselDto[];
  },

  async incelemeKaydet(veri: {
    parselId: number;
    durum: MuhendisIncelemeDurumu;
    oncelikliUrun?: string | null;
    gorusNotu: string;
  }): Promise<ParselDto> {
    const res = await yetkiliIstek('/ziraat/incelemeler', {
      method: 'POST',
      body: JSON.stringify(veri),
    });
    if (!res.ok) {
      throw new Error(await hataMesajiCoz(res, 'Mühendis görüşü kaydedilemedi.'));
    }
    return (await res.json()) as ParselDto;
  },
};

export const AdminService = {
  async parselleriGetir(): Promise<ParselDto[]> {
    const res = await yetkiliIstek('/admin/parseller');
    if (!res.ok) throw new Error(await hataMesajiCoz(res, 'Parseller yüklenemedi.'));
    return (await res.json()) as ParselDto[];
  },

  async kullanicilariGetir(): Promise<KullaniciProfilDto[]> {
    const res = await yetkiliIstek('/admin/kullanicilar');
    if (!res.ok) {
      throw new Error(await hataMesajiCoz(res, 'Kullanıcı listesi alınamadı.'));
    }
    return (await res.json()) as KullaniciProfilDto[];
  },

  async kullaniciEkle(veri: {
    adSoyad: string;
    eposta: string;
    rol: KullaniciRolu;
    sifre: string;
  }): Promise<KullaniciProfilDto> {
    const res = await yetkiliIstek('/admin/kullanicilar', {
      method: 'POST',
      body: JSON.stringify(veri),
    });
    if (!res.ok) {
      throw new Error(await hataMesajiCoz(res, 'Kullanıcı eklenemedi.'));
    }
    return (await res.json()) as KullaniciProfilDto;
  },

  async rolGuncelle(id: string, rol: KullaniciRolu): Promise<KullaniciProfilDto> {
    const res = await yetkiliIstek(`/admin/kullanicilar/${encodeURIComponent(id)}/rol`, {
      method: 'PUT',
      body: JSON.stringify({ rol }),
    });
    if (!res.ok) {
      throw new Error(await hataMesajiCoz(res, 'Kullanıcı rolü güncellenemedi.'));
    }
    return (await res.json()) as KullaniciProfilDto;
  },

  async durumGuncelle(id: string, aktif: boolean): Promise<KullaniciProfilDto> {
    const res = await yetkiliIstek(
      `/admin/kullanicilar/${encodeURIComponent(id)}/durum`,
      {
        method: 'PUT',
        body: JSON.stringify({ aktif }),
      }
    );
    if (!res.ok) {
      throw new Error(await hataMesajiCoz(res, 'Kullanıcı durumu güncellenemedi.'));
    }
    return (await res.json()) as KullaniciProfilDto;
  },

  async urunKriterleriniGetir(): Promise<UrunKriteriDto[]> {
    return AnalizService.urunKriterleriniGetir();
  },

  async urunKriteriGuncelle(
    urunAdi: string,
    guncelleme: Partial<UrunKriteriDto>
  ): Promise<UrunKriteriDto> {
    const res = await yetkiliIstek(
      `/admin/urun-kriterleri/${encodeURIComponent(urunAdi)}`,
      {
        method: 'PUT',
        body: JSON.stringify(guncelleme),
      }
    );
    if (!res.ok) {
      throw new Error(await hataMesajiCoz(res, 'Ürün kriteri güncellenemedi.'));
    }
    return (await res.json()) as UrunKriteriDto;
  },
};

export function tarlaDefteri(parselId: number, yil: number) {
  const yol = '/parseller/' + parselId + '/defter/' + yil;
  return {
    async listele(signal: AbortSignal): Promise<DefterOzeti> {
      const res = await yetkiliIstek(yol, { signal, cache: 'no-store' });
      if (!res.ok) throw new Error(await hataMesajiCoz(res, 'Defter okunamadı.'));
      return res.json();
    },
    async ekle(kayit: DefterIstegi) {
      const res = await yetkiliIstek(yol, { method: 'POST', body: JSON.stringify(kayit) });
      if (!res.ok) throw new Error(await hataMesajiCoz(res, 'Defter kaydı eklenemedi.'));
    },
    async sil(id: number) {
      const res = await yetkiliIstek(yol + '/' + id, { method: 'DELETE' });
      if (!res.ok) throw new Error(await hataMesajiCoz(res, 'Defter kaydı silinemedi.'));
    },
  };
}

async function panelIstek(yol: string, body?: unknown, method = body === undefined ? 'GET' : 'POST', signal?:AbortSignal) {
  const res = await yetkiliIstek(yol, {
    method, signal, cache: 'no-store',
    headers: body === undefined ? {} : {'Content-Type':'application/json'},
    body: JSON.stringify(body),
  });
  if (res.status === 404) throw Error(await hataMesajiCoz(res, 'Gözlem hizmeti bu sunucuda etkin değil.'));
  if (!res.ok) throw Error(await hataMesajiCoz(res, 'Panel isteği tamamlanamadı.'));
  if (method !== 'DELETE') return res.json();
}

export const AtkasUyduService = {
  analiz: (data: unknown, signal?: AbortSignal) => panelIstek('/atkas-uydu/analiz', data, 'POST', signal),
};
export const AtkasSaglikService = {
  oku: (id: number) => panelIstek('/atkas-saglik/'+id),
  ekle: (id: number, data: unknown) => panelIstek('/atkas-saglik/'+id, data),
  sil: (id: number, obs: string) => panelIstek('/atkas-saglik/'+id+'/'+encodeURIComponent(obs), undefined, 'DELETE'),
};

export interface HaberAkisi {
  haberler: {baslik:string; turkce?:string|null; kaynak:string; url:string; tarih:string}[];
  sonBasari: string | null;
  kesinti: boolean;
}
export interface HaberBulteni { turkiye:HaberAkisi; dunya:HaberAkisi }

export async function haberleriGetir(signal:AbortSignal): Promise<HaberBulteni | null> {
  const yanit = await fetch(API_BASE + '/haberler', { signal, cache:'no-cache' });
  if (yanit.status === 202) return null;
  if (!yanit.ok) throw Error('Haber servisine ulaşılamadı.');
  const veri = await yanit.json();
  if (!Array.isArray(veri?.turkiye?.haberler) || !Array.isArray(veri?.dunya?.haberler))
    throw Error('Haber yanıtı geçersiz.');
  return veri;
}
