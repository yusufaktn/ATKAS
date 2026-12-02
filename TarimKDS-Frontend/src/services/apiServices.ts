import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { environment } from '../config/environment.ts';
import {
  LAPSEKI_URUN_KRITERLERI,
  ORNEK_LAPSEKI_PARSELLERI,
  enYakinBolgeyiBul,
} from '../data/lapsekiVerileri.ts';
import {
  VARSAYILAN_LAPSEKI_IKLIMI,
  urunUygunluguHesapla,
} from '../engine/uygunlukMotoru.ts';
import { auth, googleProvider } from '../firebase.ts';
import type {
  DegerlendirmeYanitiDto,
  IklimOzetiDto,
  KullaniciProfilDto,
  KullaniciRolu,
  MuhendisIncelemeDurumu,
  ParselDto,
  ToprakAnaliziDto,
  UrunKriteriDto,
} from '../types/tarim.ts';

const API_BASE = environment.apiUrl.replace(/\/$/, '');

async function yetkiliBasliklar(jsonIcerik = true): Promise<HeadersInit> {
  const basliklar: Record<string, string> = {};
  if (jsonIcerik) {
    basliklar['Content-Type'] = 'application/json';
  }
  const kullanici = auth.currentUser;
  if (kullanici) {
    try {
      const token = await kullanici.getIdToken();
      if (token) {
        basliklar['Authorization'] = `Bearer ${token}`;
      }
    } catch {
      // Token alınamazsa yetkisiz başlıkla devam et; sunucu 401 döner
    }
  }
  return basliklar;
}

async function hataMesajiCoz(res: Response, varsayilanMesaj: string): Promise<string> {
  try {
    const body = (await res.json()) as { hata?: string; message?: string };
    return body.hata || body.message || varsayilanMesaj;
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
  const token = await kullanici.getIdToken();
  const res = await fetch(`${API_BASE}/auth/oturum`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const varsayilanMesaj = res.status === 403
      ? 'Bu hesap ATKAS’ta etkin değil.'
      : 'Oturum doğrulanamadı.';
    throw new Error(await hataMesajiCoz(res, varsayilanMesaj));
  }

  return (await res.json()) as KullaniciProfilDto;
}

export const AuthService = {
  async googleIleGirisYap(): Promise<KullaniciProfilDto> {
    const { user } = await signInWithPopup(auth, googleProvider);
    try {
      return await oturumuDogrula(user);
    } catch (error) {
      if (auth.currentUser === user) await signOut(auth);
      throw error;
    }
  },

  async oturumProfiliniGetir(): Promise<KullaniciProfilDto | null> {
    const kullanici = auth.currentUser;
    if (!kullanici) return null;
    try {
      return await oturumuDogrula(kullanici);
    } catch {
      return null;
    }
  },

  async cikisYap(): Promise<void> {
    await signOut(auth);
  },
};

export const ParselService = {
  async listele(oturumlu: boolean): Promise<ParselDto[]> {
    try {
      const headers = oturumlu ? await yetkiliBasliklar(false) : {};
      const res = await fetch(`${API_BASE}/parseller`, { headers });
      if (!res.ok) throw new Error('Sunucu hatası');
      return await res.json();
    } catch {
      return [...ORNEK_LAPSEKI_PARSELLERI];
    }
  },

  async kaydet(parsel: ParselDto): Promise<ParselDto> {
    const hazirParsel: ParselDto = {
      ...parsel,
      koyMahalle:
        parsel.koyMahalle?.trim() ||
        enYakinBolgeyiBul(parsel.merkezEnlem, parsel.merkezBoylam),
      kayitTarihi: new Date().toISOString().slice(0, 10),
    };

    const headers = await yetkiliBasliklar();
    const res = await fetch(`${API_BASE}/parseller`, {
      method: 'POST',
      headers,
      body: JSON.stringify(hazirParsel),
    });
    if (!res.ok) throw new Error(await hataMesajiCoz(res, 'Tarla kaydedilemedi.'));
    return await res.json();
  },

  async sil(id: number): Promise<void> {
    const headers = await yetkiliBasliklar(false);
    const res = await fetch(`${API_BASE}/parseller/${id}`, { method: 'DELETE', headers });
    if (!res.ok) throw new Error(await hataMesajiCoz(res, 'Tarla silinemedi.'));
  },
};

export const IklimService = {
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
    try {
      const res = await fetch(`${API_BASE}/analiz/degerlendir`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ parsel, toprak, iklim }),
      });
      if (!res.ok) throw new Error('Değerlendirme servisi yanıt vermedi');
      return (await res.json()) as DegerlendirmeYanitiDto;
    } catch {
      const guncelIklim =
        iklim ?? (await IklimService.getir(parsel.merkezEnlem, parsel.merkezBoylam));
      return urunUygunluguHesapla(parsel, toprak, guncelIklim, kriterListesi);
    }
  },
};

export const ZiraatService = {
  async parselleriGetir(): Promise<ParselDto[]> {
    const headers = await yetkiliBasliklar(false);
    const res = await fetch(`${API_BASE}/ziraat/parseller`, { headers });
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
    const headers = await yetkiliBasliklar();
    const res = await fetch(`${API_BASE}/ziraat/incelemeler`, {
      method: 'POST',
      headers,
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
    const headers = await yetkiliBasliklar(false);
    const res = await fetch(`${API_BASE}/admin/parseller`, { headers });
    if (!res.ok) throw new Error(await hataMesajiCoz(res, 'Parseller yüklenemedi.'));
    return (await res.json()) as ParselDto[];
  },

  async kullanicilariGetir(): Promise<KullaniciProfilDto[]> {
    const headers = await yetkiliBasliklar(false);
    const res = await fetch(`${API_BASE}/admin/kullanicilar`, { headers });
    if (!res.ok) {
      throw new Error(await hataMesajiCoz(res, 'Kullanıcı listesi alınamadı.'));
    }
    return (await res.json()) as KullaniciProfilDto[];
  },

  async kullaniciEkle(veri: {
    adSoyad: string;
    eposta: string;
    rol: KullaniciRolu;
  }): Promise<KullaniciProfilDto> {
    const headers = await yetkiliBasliklar();
    const res = await fetch(`${API_BASE}/admin/kullanicilar`, {
      method: 'POST',
      headers,
      body: JSON.stringify(veri),
    });
    if (!res.ok) {
      throw new Error(await hataMesajiCoz(res, 'Kullanıcı eklenemedi.'));
    }
    return (await res.json()) as KullaniciProfilDto;
  },

  async rolGuncelle(id: string, rol: KullaniciRolu): Promise<KullaniciProfilDto> {
    const headers = await yetkiliBasliklar();
    const res = await fetch(`${API_BASE}/admin/kullanicilar/${encodeURIComponent(id)}/rol`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ rol }),
    });
    if (!res.ok) {
      throw new Error(await hataMesajiCoz(res, 'Kullanıcı rolü güncellenemedi.'));
    }
    return (await res.json()) as KullaniciProfilDto;
  },

  async durumGuncelle(id: string, aktif: boolean): Promise<KullaniciProfilDto> {
    const headers = await yetkiliBasliklar();
    const res = await fetch(
      `${API_BASE}/admin/kullanicilar/${encodeURIComponent(id)}/durum`,
      {
        method: 'PUT',
        headers,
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
    const headers = await yetkiliBasliklar();
    const res = await fetch(
      `${API_BASE}/admin/urun-kriterleri/${encodeURIComponent(urunAdi)}`,
      {
        method: 'PUT',
        headers,
        body: JSON.stringify(guncelleme),
      }
    );
    if (!res.ok) {
      throw new Error(await hataMesajiCoz(res, 'Ürün kriteri güncellenemedi.'));
    }
    return (await res.json()) as UrunKriteriDto;
  },
};
