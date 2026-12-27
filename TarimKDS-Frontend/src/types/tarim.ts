export type ToprakCinsi =
  | 'Tınlı'
  | 'Kumlu-Tınlı'
  | 'Killi-Tınlı'
  | 'Kumlu'
  | 'Killi';

export type TasfiyeDurumu = 'Yuksek' | 'Orta' | 'Düşük' | 'EksikVeri';

export type KullaniciRolu = 'ciftci' | 'ziraat_muhendisi' | 'admin';

export type MuhendisIncelemeDurumu =
  | 'Beklemede'
  | 'Onaylandi'
  | 'TahlilTekrari';

export interface KayitIstegi {
  firmaAdi: string;
  telefon: string;
  adSoyad: string;
  eposta: string;
  sifre: string;
  meslek: 'ciftci' | 'ziraat_muhendisi';
}

export interface KullaniciProfilDto {
  firmaAdi?: string | null;
  telefon?: string | null;
  muhendisTalebi?: boolean;
  id: string;
  firebaseUid?: string;
  adSoyad: string;
  eposta: string;
  fotoUrl?: string | null;
  rol: KullaniciRolu;
  aktif: boolean;
  sonGirisTarihi?: string;
}

export interface MuhendisIncelemeDto {
  parselId: number;
  muhendisAdSoyad: string;
  muhendisEposta: string;
  durum: MuhendisIncelemeDurumu;
  oncelikliUrun?: string | null;
  gorusNotu: string;
  guncellemeTarihi: string;
}

export interface ToprakAnaliziDto {
  araziKullanimi?: 'tarla' | 'bahce' | 'nadas' | 'diger' | null;
  ekimDonemi?: string | null;
  phDegeri?: number | null;
  organikMaddeYuzdesi?: number | null;
  toprakTeksturu?: string | null;
  tahlilYok?: boolean;
  ecYontemi?: 'ece' | '25' | '5' | 'yok' | null;
  uretimAmaci?: 'ekili' | 'oneri' | null;
  ekimTarihi?: string | null;
  beklenenVerim?: number | null;
  bitkiSagligi?: 'iyi' | 'belirti' | 'zayif' | null;
  hastalikRiski?: 'dusuk' | 'orta' | 'yuksek' | null;
  gozlemTarihi?: string | null;
  ekiliUrun?: string | null;
  ekiliYil?: number | null;
  ecDegeri?: number | null;
  sulanabilir?: boolean | null;
  oncekiUrun?: string | null;
}

export type SinirDurumu = 'CizimYok' | 'Iceride' | 'Disarida' | 'Gecersiz' | 'KatmanYok';

export type TakvimIslemi = {
  id:string; tarih:string; durum:'acik'|'bitti'|'atla'; baslik?:string|null; urun?:string|null;
};
export type TakvimVerisi = {surum:number; islemler:TakvimIslemi[]; hatirlatmaGun:number};

export interface ParselDto {
  takvim?: TakvimVerisi|null;
  kullanim8?: 'tarla'|'bahce'|'nadas'|'diger'|'';
  araziDurumu?: 'taslak'|'onayli';
  sulamaDurumu?: 'var'|'yok'|'bilinmiyor';
  ekiliUrun?: string;
  ekiliYil?: number;
  gecmisUrun?: string;
  id?: number;
  parselAdi: string;
  koyMahalle?: string;
  merkezEnlem: number;
  merkezBoylam: number;
  poligonKoordinatJson: string;
  alanDekar?: number;
  toprak?: ToprakAnaliziDto;
  ornekMi?: boolean;
  kayitTarihi?: string;
  sahipEposta?: string | null;
  muhendisIncelemesi?: MuhendisIncelemeDto | null;
}

export interface HaftalikIklimNoktasi {
  gun: string;
  tarih: string;
  sicaklik: number;
  yagis: number;
}

export interface TahminSonucu {
  durum: 'Guncel' | 'Eski' | 'Eksik' | 'Ulasilamiyor';
  gunler: {
    tarih: string;
    enDusuk: number;
    enYuksek: number;
    yagisMm: number;
    hamleKmh: number;
    et0Mm: number;
    uyarilar: string[];
  }[];
}

export interface AylikIklim {
  ay: number;
  yagisMm: number;
  sicaklik: number;
  donluGun: number;
}

export interface IklimOzetiDto {
  aylikOrtalamalar?: AylikIklim[] | null;
  yillikOrtalamaSicaklik: number;
  minimumSicaklikOrtalamasi: number;
  yillikToplamYagisMm: number;
  donRiski?: 'Düşük' | 'Orta' | 'Yüksek';
  veriKaynagi?: string;
  donemAciklamasi?: string;
  haftalikTrend?: HaftalikIklimNoktasi[];
}

export interface UrunUygunlukSonucDto {
  ekimKisiti?: boolean;
  urunAdi: string;
  kategori: string;
  tasfiyeDurumu: TasfiyeDurumu;
  ileSkoru: number;
  gerekceler: string[];
  eksikVeriUyarisi?: string;
}

export interface DegerlendirmeIstegiDto {
  parsel: ParselDto;
  toprak: ToprakAnaliziDto;
  iklim?: IklimOzetiDto;
}

export interface DegerlendirmeYanitiDto {
  plan?: { donem: string; hedef?: string; aciklama: string; ilkAday?: string; bahce: boolean; bekle: boolean };
  uyduUrun?: {urun:string; yil:number; kaynak:string; tarih:string};
  iklim: IklimOzetiDto;
  sonuclar: UrunUygunlukSonucDto[];
  eksikToprakVerisi: boolean;
  hesapKaynak?: 'Sunucu' | 'Yerel';
  genelUyari?: string;
}

export interface LapsekiBolge {
  ad: string;
  kisaAciklama: string;
  enlem: number;
  boylam: number;
  yaklasimSeviyesi: number;
  iklimNotu: string;
}

export interface UrunKriteriDto {
  urunAdi: string;
  kategori: string;
  phIdealMin: number;
  phIdealMax: number;
  phToleransMin: number;
  phToleransMax: number;
  minOrganikMadde: number;
  idealOrganikMadde: number;
  idealTopraklar: ToprakCinsi[];
  uygunTopraklar: ToprakCinsi[];
  sicaklikIdealMin: number;
  sicaklikIdealMax: number;
  yagisIdealMin: number;
  yagisIdealMax: number;
  donHassasiyeti: 'Yüksek' | 'Orta' | 'Düşük';
  notlar: {
    idealPhMetni: string;
    toprakOnerisi: string;
    iklimOzeti: string;
  };
}

export interface DefterIstegi {
  tarih: string;
  tur: 'gelir' | 'gider' | 'hasat';
  kategori: string;
  miktar: number;
  birim: string;
  birimFiyati: number | null;
  not: string;
}

export interface DefterOzeti {
  kayitlar: (DefterIstegi & { id: number; tutar: number | null })[];
  gelir: number;
  gider: number;
  hasatKg: number;
}
