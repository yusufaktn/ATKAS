// ATKAS_PRO_9
// ATKAS_UYDU_V5
// ATKAS_BITKI_SAGLIGI_V4
// ATKAS_EKONOMI_V3
// ATKAS_CBS_V1
import { signInWithPopup, signOut } from 'firebase/auth';
import { environment } from '../config/environment.ts';
import {
  LAPSEKI_URUN_KRITERLERI,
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

export async function merkez9(id:number,year:number,question?:string){
 const r=await fetch(API_BASE+'/atkas-merkez/'+id+'/'+year,{method:'POST',headers:await yetkiliBasliklar(),body:JSON.stringify(question?{ai:true,question}:{}),cache:'no-store'});
 if(!r.ok)throw Error(await hataMesajiCoz(r,'Panel verilerine erişilemedi.'));
 return r.json()
}
export const AtkasUyduService = {
 async analiz(d:unknown){const res=await fetch(API_BASE+'/atkas-uydu/analiz',{method:'POST',headers:await yetkiliBasliklar(),body:JSON.stringify(d),cache:'no-store'});if(!res.ok)throw Error(await hataMesajiCoz(res,'Uydu verisi alınamadı.'));return await res.json();}
};
export const AtkasSaglikService = {
 async oku(id:number){const res=await fetch(API_BASE+'/atkas-saglik/'+id,{headers:await yetkiliBasliklar(false),cache:'no-store'});if(!res.ok)throw Error(await hataMesajiCoz(res,'Gözlemler okunamadı.'));return await res.json();},
 async ekle(id:number,d:unknown){const res=await fetch(API_BASE+'/atkas-saglik/'+id,{method:'POST',headers:await yetkiliBasliklar(),body:JSON.stringify(d)});if(!res.ok)throw Error(await hataMesajiCoz(res,'Gözlem kaydedilemedi.'));return await res.json();},
 async sil(id:number,obs:string){const res=await fetch(API_BASE+'/atkas-saglik/'+id+'/'+encodeURIComponent(obs),{method:'DELETE',headers:await yetkiliBasliklar(false)});if(!res.ok)throw Error(await hataMesajiCoz(res,'Gözlem silinemedi.'));},
 async incele(id:number,obs:string){const res=await fetch(API_BASE+'/atkas-saglik/'+id+'/'+encodeURIComponent(obs)+'/incele',{method:'POST',headers:await yetkiliBasliklar(),body:JSON.stringify({onay:true})});if(!res.ok)throw Error(await hataMesajiCoz(res,'Görsel analizi yapılamadı.'));return await res.json();}
};
export const AtkasDefterService = {
 async oku(id:number,yil:number){const res=await fetch(API_BASE+'/atkas-defter/'+id+'/'+yil,{headers:await yetkiliBasliklar(false),cache:'no-store'});if(!res.ok)throw Error(await hataMesajiCoz(res,'Defter alınamadı.'));return await res.json();},
 async yaz(id:number,yil:number,d:unknown){const res=await fetch(API_BASE+'/atkas-defter/'+id+'/'+yil,{method:'PUT',headers:await yetkiliBasliklar(),body:JSON.stringify(d)});if(!res.ok)throw Error(await hataMesajiCoz(res,'Defter kaydedilemedi.'));return await res.json();}
};
export const ParselService = {
  async listele(): Promise<ParselDto[]> {
    const res = await fetch(`${API_BASE}/parseller`, {headers:await yetkiliBasliklar(false)});
    if (!res.ok) throw new Error(await hataMesajiCoz(res,'Tarlalar alınamadı.'));
    const data = await res.json();
    return Array.isArray(data) ? data.filter((p:ParselDto)=>!p.ornekMi) : [];
  },
  async kaydet(parsel: ParselDto): Promise<ParselDto> {
    const res=await fetch(`${API_BASE}/parseller`,{method:'POST',headers:await yetkiliBasliklar(),body:JSON.stringify(parsel)});
    if(!res.ok) throw new Error(await hataMesajiCoz(res,'Tarla kaydedilemedi.'));
    return await res.json();
  },
  async sil(id:number): Promise<void> {
    const res=await fetch(`${API_BASE}/parseller/${id}`,{method:'DELETE',headers:await yetkiliBasliklar(false)});
    if(!res.ok) throw new Error(await hataMesajiCoz(res,'Tarla silinemedi.'));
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
