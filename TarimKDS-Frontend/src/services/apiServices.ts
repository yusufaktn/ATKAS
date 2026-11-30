import { signInWithPopup, signOut } from 'firebase/auth';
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

const YEREL_DEPOLAMA_ANAHTARI = 'atkas_lapseki_parseller_v1';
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

function yereldenOku(): ParselDto[] {
  try {
    const raw = window.localStorage.getItem(YEREL_DEPOLAMA_ANAHTARI);
    if (!raw) {
      window.localStorage.setItem(
        YEREL_DEPOLAMA_ANAHTARI,
        JSON.stringify(ORNEK_LAPSEKI_PARSELLERI)
      );
      return [...ORNEK_LAPSEKI_PARSELLERI];
    }
    const parsed = JSON.parse(raw) as ParselDto[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : [...ORNEK_LAPSEKI_PARSELLERI];
  } catch {
    return [...ORNEK_LAPSEKI_PARSELLERI];
  }
}

function yereleYaz(parseller: ParselDto[]): void {
  try {
    window.localStorage.setItem(YEREL_DEPOLAMA_ANAHTARI, JSON.stringify(parseller));
  } catch {
    // Tarayıcı depolaması kısıtlıysa sessizce devam et
  }
}

export const AuthService = {
  async googleIleGirisYap(): Promise<KullaniciProfilDto> {
    const sonuc = await signInWithPopup(auth, googleProvider);
    const token = await sonuc.user.getIdToken(true);
    const res = await fetch(`${API_BASE}/auth/oturum`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.ok) {
      const mesaj = await hataMesajiCoz(res, 'Oturum doğrulanamadı.');
      await signOut(auth);
      throw new Error(mesaj);
    }
    return (await res.json()) as KullaniciProfilDto;
  },

  async oturumProfiliniGetir(): Promise<KullaniciProfilDto | null> {
    if (!auth.currentUser) return null;
    try {
      const headers = await yetkiliBasliklar();
      const res = await fetch(`${API_BASE}/auth/oturum`, {
        method: 'POST',
        headers,
      });
      if (!res.ok) return null;
      return (await res.json()) as KullaniciProfilDto;
    } catch {
      return null;
    }
  },

  async cikisYap(): Promise<void> {
    await signOut(auth);
  },
};

export const ParselService = {
  async listele(): Promise<ParselDto[]> {
    try {
      const res = await fetch(`${API_BASE}/parseller`);
      if (!res.ok) throw new Error('Sunucu hatası');
      const data = (await res.json()) as ParselDto[];
      if (Array.isArray(data) && data.length > 0) {
        yereleYaz(data);
        return data;
      }
      return yereldenOku();
    } catch {
      return yereldenOku();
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

    try {
      const headers = await yetkiliBasliklar();
      const res = await fetch(`${API_BASE}/parseller`, {
        method: 'POST',
        headers,
        body: JSON.stringify(hazirParsel),
      });
      if (!res.ok) throw new Error('Kayıt hatası');
      const kaydedilen = (await res.json()) as ParselDto;
      const mevcut = yereldenOku();
      yereleYaz([kaydedilen, ...mevcut.filter((p) => p.id !== kaydedilen.id)]);
      return kaydedilen;
    } catch {
      const mevcut = yereldenOku();
      const yeniId =
        hazirParsel.id ??
        mevcut.reduce((max, item) => Math.max(max, item.id ?? 0), 0) + 1;
      const yerelKayit: ParselDto = { ...hazirParsel, id: yeniId, ornekMi: false };
      yereleYaz([yerelKayit, ...mevcut.filter((p) => p.id !== yeniId)]);
      return yerelKayit;
    }
  },

  async sil(id: number): Promise<void> {
    try {
      const headers = await yetkiliBasliklar(false);
      await fetch(`${API_BASE}/parseller/${id}`, {
        method: 'DELETE',
        headers,
      });
    } catch {
      // Yerel listeden silmeye devam et
    }
    const mevcut = yereldenOku().filter((p) => p.id !== id);
    yereleYaz(mevcut);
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
