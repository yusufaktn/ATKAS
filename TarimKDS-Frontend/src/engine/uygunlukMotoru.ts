// ATKAS_GUVENILIR_PILOT_V2
import { LAPSEKI_URUN_KRITERLERI } from '../data/lapsekiVerileri.ts';
import { atkasOnDegerlendir } from './atkasOnDegerlendirme.ts';
import type {
  DegerlendirmeYanitiDto,
  IklimOzetiDto,
  ParselDto,
  TasfiyeDurumu,
  ToprakAnaliziDto,
  ToprakCinsi,
  UrunKriteriDto,
  UrunUygunlukSonucDto,
} from '../types/tarim.ts';

export const EKSIK_TOPRAK_UYARISI =
  'Toprak tahlil bilgileri eksik olduğu için kesin ürün önerisi üretilmemektedir. Sadece bölgesel iklim koşulları verilir; kesin sonuç için laboratuvar analizi önerilir.';

export const VARSAYILAN_HAFTALIK_TREND = [
  { gun: 'Pzt', tarih: '24 Kas', sicaklik: 12.4, yagis: 1.2 },
  { gun: 'Sal', tarih: '25 Kas', sicaklik: 13.1, yagis: 0.0 },
  { gun: 'Çar', tarih: '26 Kas', sicaklik: 11.8, yagis: 6.4 },
  { gun: 'Per', tarih: '27 Kas', sicaklik: 10.6, yagis: 11.2 },
  { gun: 'Cum', tarih: '28 Kas', sicaklik: 11.9, yagis: 2.0 },
  { gun: 'Cmt', tarih: '29 Kas', sicaklik: 13.5, yagis: 0.0 },
  { gun: 'Paz', tarih: '30 Kas', sicaklik: 14.2, yagis: 0.4 },
];

export const VARSAYILAN_LAPSEKI_IKLIMI: IklimOzetiDto = {
  yillikOrtalamaSicaklik: 15.4,
  minimumSicaklikOrtalamasi: 4.8,
  yillikToplamYagisMm: 624,
  donRiski: 'Düşük',
  veriKaynagi: 'Lapseki Bölgesel İklim Referansı',
  donemAciklamasi: 'Son 5 yıl Lapseki ortalaması',
  haftalikTrend: VARSAYILAN_HAFTALIK_TREND,
};

export function urunUygunluguHesapla(parsel:ParselDto,toprak:ToprakAnaliziDto,iklim:IklimOzetiDto,kriterListesi:UrunKriteriDto[]=LAPSEKI_URUN_KRITERLERI):DegerlendirmeYanitiDto { return atkasOnDegerlendir(parsel,toprak,iklim,kriterListesi); }
