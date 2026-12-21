// ATKAS_TOPRAK_V8
// ATKAS_GUVENILIR_PILOT_V2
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

export interface KullaniciProfilDto {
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
  ecDegeri?:number|null;
  ecYontemi?:'ece'|'25'|'5'|'yok';
  phDegeri?: number | null;
  organikMaddeYuzdesi?: number | null;
  toprakTeksturu?: string | null;
  tahlilYok?: boolean;
}

export interface UyduUrunDto { urun:string; yil:number; kaynak:string; tarih:string; }
export interface ParselDto {
  kullanim8?:'tarla'|'bahce'|'nadas'|'diger'|'';
  araziDurumu?: 'taslak' | 'onayli';
  sulamaDurumu?: 'var' | 'yok' | 'bilinmiyor';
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

export interface IklimOzetiDto {
  yillikOrtalamaSicaklik: number;
  minimumSicaklikOrtalamasi: number;
  yillikToplamYagisMm: number;
  donRiski?: 'Düşük' | 'Orta' | 'Yüksek';
  veriKaynagi?: string;
  donemAciklamasi?: string;
  haftalikTrend?: HaftalikIklimNoktasi[];
}

export interface UrunUygunlukSonucDto {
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
  uyduUrun?: UyduUrunDto;
  iklim: IklimOzetiDto;
  sonuclar: UrunUygunlukSonucDto[];
  eksikToprakVerisi: boolean;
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
