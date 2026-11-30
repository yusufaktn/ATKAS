import { LAPSEKI_URUN_KRITERLERI } from '../data/lapsekiVerileri.ts';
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

function toprakVerisiEksikMi(toprak: ToprakAnaliziDto): boolean {
  if (toprak.tahlilYok) {
    return true;
  }
  const phVar = typeof toprak.phDegeri === 'number' && !Number.isNaN(toprak.phDegeri);
  const omVar =
    typeof toprak.organikMaddeYuzdesi === 'number' &&
    !Number.isNaN(toprak.organikMaddeYuzdesi);
  const cinsVar =
    typeof toprak.toprakTeksturu === 'string' &&
    toprak.toprakTeksturu.trim().length > 0;

  return !phVar && !omVar && !cinsVar;
}

export function urunUygunluguHesapla(
  _parsel: ParselDto,
  toprak: ToprakAnaliziDto,
  iklim: IklimOzetiDto,
  kriterListesi: UrunKriteriDto[] = LAPSEKI_URUN_KRITERLERI
): DegerlendirmeYanitiDto {
  const eksikMi = toprakVerisiEksikMi(toprak);

  if (eksikMi) {
    const sonuclar: UrunUygunlukSonucDto[] = kriterListesi.map((kriter) => {
      const iklimGerekceleri: string[] = [];

      if (
        iklim.yillikOrtalamaSicaklik >= kriter.sicaklikIdealMin &&
        iklim.yillikOrtalamaSicaklik <= kriter.sicaklikIdealMax
      ) {
        iklimGerekceleri.push(
          `✓ Bölgenizin yıllık ortalama sıcaklığı (${iklim.yillikOrtalamaSicaklik.toFixed(1)}°C) ${kriter.urunAdi.toLowerCase()} gelişimi için uygun aralıktadır.`
        );
      } else {
        iklimGerekceleri.push(
          `! Bölge sıcaklığı (${iklim.yillikOrtalamaSicaklik.toFixed(1)}°C) ideal aralığın (${kriter.sicaklikIdealMin}–${kriter.sicaklikIdealMax}°C) sınırındadır.`
        );
      }

      if (iklim.yillikToplamYagisMm >= kriter.yagisIdealMin) {
        iklimGerekceleri.push(
          `✓ Yıllık yağış (${Math.round(iklim.yillikToplamYagisMm)} mm) ürünün temel su ihtiyacını büyük ölçüde desteklemektedir.`
        );
      } else {
        iklimGerekceleri.push(
          `! Yıllık yağış (${Math.round(iklim.yillikToplamYagisMm)} mm) düşük kaldığı için yaz döneminde düzenli sulama gerekir.`
        );
      }

      iklimGerekceleri.push(
        `! Kesin uygunluk kararı için toprağınızın pH (ideal ${kriter.notlar.idealPhMetni}) ve yapı tahlili gereklidir.`
      );

      return {
        urunAdi: kriter.urunAdi,
        kategori: kriter.kategori,
        tasfiyeDurumu: 'EksikVeri',
        ileSkoru: 0,
        gerekceler: iklimGerekceleri,
        eksikVeriUyarisi: EKSIK_TOPRAK_UYARISI,
      };
    });

    return {
      iklim,
      sonuclar,
      eksikToprakVerisi: true,
      genelUyari: EKSIK_TOPRAK_UYARISI,
    };
  }

  const sonuclar: UrunUygunlukSonucDto[] = kriterListesi.map((kriter) => {
    let toplamPuan = 0;
    let maxPuan = 0;
    let kritikEngel = false;
    const gerekceler: string[] = [];

    // 1. Toprak pH değerlendirmesi (35 puan)
    if (typeof toprak.phDegeri === 'number' && !Number.isNaN(toprak.phDegeri)) {
      maxPuan += 35;
      const ph = toprak.phDegeri;
      if (ph >= kriter.phIdealMin && ph <= kriter.phIdealMax) {
        toplamPuan += 35;
        gerekceler.push(
          `✓ Toprağınızın pH değeri (${ph.toFixed(1)}) ${kriter.urunAdi.toLowerCase()} için tam ideal aralıkta (${kriter.notlar.idealPhMetni}).`
        );
      } else if (ph >= kriter.phToleransMin && ph <= kriter.phToleransMax) {
        toplamPuan += 21;
        gerekceler.push(
          `! pH değeriniz (${ph.toFixed(1)}) kabul edilebilir sınırda; ideal aralık (${kriter.notlar.idealPhMetni}) için kireç veya kükürt desteği gerekebilir.`
        );
      } else {
        toplamPuan += 5;
        kritikEngel = true;
        gerekceler.push(
          `✕ pH değeri (${ph.toFixed(1)}) bu ürün için uygun aralığın (${kriter.phToleransMin}–${kriter.phToleransMax}) dışındadır; besin alımı zorlaşır.`
        );
      }
    } else {
      gerekceler.push('! Toprak pH bilgisi girilmediği için asitlik-alkalilik kontrolü yapılamadı.');
    }

    // 2. Toprağın cinsi / yapısı (25 puan)
    if (toprak.toprakTeksturu && toprak.toprakTeksturu.trim().length > 0) {
      maxPuan += 25;
      const cins = toprak.toprakTeksturu.trim() as ToprakCinsi;
      if (kriter.idealTopraklar.includes(cins)) {
        toplamPuan += 25;
        gerekceler.push(
          `✓ Toprağınızın cinsi (${cins}) kök gelişimi ve su dengesi için en ideal yapıda.`
        );
      } else if (kriter.uygunTopraklar.includes(cins)) {
        toplamPuan += 17;
        gerekceler.push(
          `! ${cins} toprak yapısı ${kriter.urunAdi.toLowerCase()} yetiştiriciliğinde dikkatli sulamayla orta düzeyde uyum sağlar.`
        );
      } else {
        toplamPuan += 6;
        if (cins === 'Killi' && (kriter.urunAdi === 'Kiraz' || kriter.urunAdi === 'Şeftali')) {
          kritikEngel = true;
        }
        gerekceler.push(
          `✕ ${cins} toprak yapısı ${kriter.urunAdi.toLowerCase()} için zorlayıcıdır. ${kriter.notlar.toprakOnerisi}`
        );
      }
    } else {
      gerekceler.push('! Toprak cinsi seçilmediği için su tutma ve drenaj uyumu değerlendirilemedi.');
    }

    // 3. Organik madde oranı (15 puan)
    if (
      typeof toprak.organikMaddeYuzdesi === 'number' &&
      !Number.isNaN(toprak.organikMaddeYuzdesi)
    ) {
      maxPuan += 15;
      const om = toprak.organikMaddeYuzdesi;
      if (om >= kriter.idealOrganikMadde) {
        toplamPuan += 15;
        gerekceler.push(
          `✓ Organik madde oranınız (%${om.toFixed(1)}) toprağın verimliliği ve besin tutumu için çok iyi seviyede.`
        );
      } else if (om >= kriter.minOrganikMadde) {
        toplamPuan += 10;
        gerekceler.push(
          `! Organik madde oranı (%${om.toFixed(1)}) orta düzeyde; yanmış ahır gübresi veya kompost ile güçlendirilebilir.`
        );
      } else {
        toplamPuan += 4;
        gerekceler.push(
          `! Organik madde (%${om.toFixed(1)}) düşük kalıyor; ekim/dikim öncesi toprağı organik gübre ile beslemek gerekir.`
        );
      }
    } else {
      gerekceler.push('! Organik madde yüzdesi girilmedi.');
    }

    // 4. İklim uyumu: sıcaklık, yağış ve don riski (25 puan)
    maxPuan += 25;
    let iklimPuani = 0;

    if (
      iklim.yillikOrtalamaSicaklik >= kriter.sicaklikIdealMin &&
      iklim.yillikOrtalamaSicaklik <= kriter.sicaklikIdealMax
    ) {
      iklimPuani += 13;
      gerekceler.push(
        `✓ Bölgenizin sıcaklık ortalaması (${iklim.yillikOrtalamaSicaklik.toFixed(1)}°C) yetişme isteğiyle örtüşüyor.`
      );
    } else {
      iklimPuani += 6;
      gerekceler.push(
        `! Yıllık ortalama sıcaklık (${iklim.yillikOrtalamaSicaklik.toFixed(1)}°C) ürünün en sevdiği aralığın (${kriter.sicaklikIdealMin}–${kriter.sicaklikIdealMax}°C) biraz dışında.`
      );
    }

    if (
      iklim.yillikToplamYagisMm >= kriter.yagisIdealMin &&
      iklim.yillikToplamYagisMm <= kriter.yagisIdealMax
    ) {
      iklimPuani += 7;
    } else if (iklim.yillikToplamYagisMm < kriter.yagisIdealMin) {
      iklimPuani += 4;
      gerekceler.push(
        `! Yıllık yağış (${Math.round(iklim.yillikToplamYagisMm)} mm) nedeniyle yaz sezonunda damla sulama planlanmalıdır.`
      );
    } else {
      iklimPuani += 5;
    }

    const donRiski = iklim.donRiski ?? 'Düşük';
    if (donRiski === 'Yüksek' && kriter.donHassasiyeti === 'Yüksek') {
      iklimPuani += 1;
      gerekceler.push(
        `! Bölgenizde don riski yüksek olduğu için fide dikimi geç ilkbahara bırakılmalıdır.`
      );
    } else {
      iklimPuani += 5;
    }

    toplamPuan += iklimPuani;

    const ileSkoru = maxPuan > 0 ? Math.round((toplamPuan / maxPuan) * 100) : 0;

    let tasfiyeDurumu: TasfiyeDurumu;
    if (kritikEngel && ileSkoru < 70) {
      tasfiyeDurumu = ileSkoru >= 50 ? 'Orta' : 'Düşük';
    } else if (ileSkoru >= 76 && !kritikEngel) {
      tasfiyeDurumu = 'Yuksek';
    } else if (ileSkoru >= 50) {
      tasfiyeDurumu = 'Orta';
    } else {
      tasfiyeDurumu = 'Düşük';
    }

    return {
      urunAdi: kriter.urunAdi,
      kategori: kriter.kategori,
      tasfiyeDurumu,
      ileSkoru,
      gerekceler,
    };
  });

  const siralamaAgirligi: Record<TasfiyeDurumu, number> = {
    Yuksek: 3,
    Orta: 2,
    Düşük: 1,
    EksikVeri: 0,
  };

  sonuclar.sort((a, b) => {
    const durumFarki =
      siralamaAgirligi[b.tasfiyeDurumu] - siralamaAgirligi[a.tasfiyeDurumu];
    if (durumFarki !== 0) {
      return durumFarki;
    }
    return b.ileSkoru - a.ileSkoru;
  });

  return {
    iklim,
    sonuclar,
    eksikToprakVerisi: false,
  };
}
