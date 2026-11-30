import type { LapsekiBolge, ParselDto, ToprakCinsi } from '../types/tarim.ts';

export const LAPSEKI_BOLGELERI: LapsekiBolge[] = [
  {
    ad: 'Lapseki Merkez',
    kisaAciklama: 'Kıyı ovası ve meyve bahçeleri',
    enlem: 40.3442,
    boylam: 26.6856,
    yaklasimSeviyesi: 14,
    iklimNotu: 'Deniz etkisiyle ılıman kışlar ve verimli kıyı iklimi',
  },
  {
    ad: 'Çardak',
    kisaAciklama: 'Boğaz kıyısı ve şeftali bahçeleri',
    enlem: 40.3772,
    boylam: 26.7169,
    yaklasimSeviyesi: 14,
    iklimNotu: 'Rüzgar alan, nem dengesi yüksek kıyı kuşağı',
  },
  {
    ad: 'Umurbey',
    kisaAciklama: 'Şeftali ve sebze üretim havzası',
    enlem: 40.2819,
    boylam: 26.5978,
    yaklasimSeviyesi: 14,
    iklimNotu: 'Alüvyal ova toprakları ve sıcak yaz gelişim dönemi',
  },
  {
    ad: 'Suluca',
    kisaAciklama: 'Bağcılık ve iç yamaç tarlaları',
    enlem: 40.3086,
    boylam: 26.6525,
    yaklasimSeviyesi: 14,
    iklimNotu: 'Güneşlenme süresi yüksek hafif eğimli yamaçlar',
  },
  {
    ad: 'Kangırlı',
    kisaAciklama: 'İç kesim kiraz ve meyve bahçeleri',
    enlem: 40.3547,
    boylam: 26.7686,
    yaklasimSeviyesi: 14,
    iklimNotu: 'Serin kış soğuklama süresi güçlü iç vadi kesimi',
  },
];

export const TOPRAK_CINSLERI: {
  deger: ToprakCinsi;
  baslik: string;
  aciklama: string;
}[] = [
  {
    deger: 'Tınlı',
    baslik: 'Tınlı',
    aciklama: 'Kum, kil ve mil dengeli; suyu ve havayı en iyi tutan yapı',
  },
  {
    deger: 'Kumlu-Tınlı',
    baslik: 'Kumlu-Tınlı',
    aciklama: 'Hafif, kolay işlenen ve suyu hızlı süzen geçirgen yapı',
  },
  {
    deger: 'Killi-Tınlı',
    baslik: 'Killi-Tınlı',
    aciklama: 'Besin maddesini ve nemi uzun süre tutan orta ağır yapı',
  },
  {
    deger: 'Kumlu',
    baslik: 'Kumlu',
    aciklama: 'Çok gevşek, suyu çabuk sızdıran hafif yapı',
  },
  {
    deger: 'Killi',
    baslik: 'Killi',
    aciklama: 'Suyu fazla tutan, kuruyunca sertleşen ağır toprak yapısı',
  },
];

export interface UrunKriteri {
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

export const LAPSEKI_URUN_KRITERLERI: UrunKriteri[] = [
  {
    urunAdi: 'Şeftali',
    kategori: 'Meyve Bahçesi',
    phIdealMin: 6.0,
    phIdealMax: 7.0,
    phToleransMin: 5.5,
    phToleransMax: 7.6,
    minOrganikMadde: 1.5,
    idealOrganikMadde: 2.5,
    idealTopraklar: ['Tınlı', 'Kumlu-Tınlı'],
    uygunTopraklar: ['Killi-Tınlı'],
    sicaklikIdealMin: 13.0,
    sicaklikIdealMax: 17.5,
    yagisIdealMin: 480,
    yagisIdealMax: 850,
    donHassasiyeti: 'Orta',
    notlar: {
      idealPhMetni: '6.0 – 7.0',
      toprakOnerisi: 'Suyu iyi süzen tınlı ve kumlu-tınlı toprakları sever; durgun sudan hoşlanmaz.',
      iklimOzeti: 'Lapseki kıyı ve ova iklimi şeftalide renk ve tat gelişimi için oldukça elverişlidir.',
    },
  },
  {
    urunAdi: 'Kiraz',
    kategori: 'Meyve Bahçesi',
    phIdealMin: 6.0,
    phIdealMax: 7.2,
    phToleransMin: 5.6,
    phToleransMax: 7.7,
    minOrganikMadde: 1.8,
    idealOrganikMadde: 2.5,
    idealTopraklar: ['Tınlı', 'Kumlu-Tınlı'],
    uygunTopraklar: ['Killi-Tınlı'],
    sicaklikIdealMin: 11.5,
    sicaklikIdealMax: 16.5,
    yagisIdealMin: 500,
    yagisIdealMax: 900,
    donHassasiyeti: 'Orta',
    notlar: {
      idealPhMetni: '6.0 – 7.2',
      toprakOnerisi: 'Derin, havalanması iyi toprak ister; ağır killi ve taban suyu tutan alanlarda kök sorunu yaşanabilir.',
      iklimOzeti: 'Kış soğuklama isteğini karşılayan ılıman ve hafif serin yamaçlar verimi artırır.',
    },
  },
  {
    urunAdi: 'Üzüm',
    kategori: 'Bağcılık',
    phIdealMin: 6.0,
    phIdealMax: 7.6,
    phToleransMin: 5.5,
    phToleransMax: 8.2,
    minOrganikMadde: 1.2,
    idealOrganikMadde: 2.0,
    idealTopraklar: ['Kumlu-Tınlı', 'Tınlı'],
    uygunTopraklar: ['Kumlu', 'Killi-Tınlı'],
    sicaklikIdealMin: 13.5,
    sicaklikIdealMax: 19.0,
    yagisIdealMin: 380,
    yagisIdealMax: 750,
    donHassasiyeti: 'Düşük',
    notlar: {
      idealPhMetni: '6.0 – 7.6',
      toprakOnerisi: 'Hafif kireçli ve geçirgen topraklara iyi uyum sağlar; kıraç arazilerde dahi tutunabilir.',
      iklimOzeti: 'Bol güneşlenme ve rüzgarlı yamaçlar salkım sağlığını ve şeker oranını destekler.',
    },
  },
  {
    urunAdi: 'Domates',
    kategori: 'Sebze Üretimi',
    phIdealMin: 6.0,
    phIdealMax: 6.8,
    phToleransMin: 5.5,
    phToleransMax: 7.5,
    minOrganikMadde: 2.0,
    idealOrganikMadde: 3.0,
    idealTopraklar: ['Tınlı', 'Kumlu-Tınlı'],
    uygunTopraklar: ['Killi-Tınlı'],
    sicaklikIdealMin: 14.0,
    sicaklikIdealMax: 20.5,
    yagisIdealMin: 450,
    yagisIdealMax: 800,
    donHassasiyeti: 'Yüksek',
    notlar: {
      idealPhMetni: '6.0 – 6.8',
      toprakOnerisi: 'Organik maddece zengin, nem tutan fakat su biriktirmeyen tınlı topraklarda yüksek verim verir.',
      iklimOzeti: 'İlkbahar son donlarından sonra sıcak yaz dönemi meyve tutumu için uygundur.',
    },
  },
  {
    urunAdi: 'Biber',
    kategori: 'Sebze Üretimi',
    phIdealMin: 6.0,
    phIdealMax: 7.0,
    phToleransMin: 5.5,
    phToleransMax: 7.5,
    minOrganikMadde: 2.0,
    idealOrganikMadde: 3.0,
    idealTopraklar: ['Tınlı', 'Kumlu-Tınlı'],
    uygunTopraklar: ['Killi-Tınlı'],
    sicaklikIdealMin: 14.5,
    sicaklikIdealMax: 21.0,
    yagisIdealMin: 450,
    yagisIdealMax: 800,
    donHassasiyeti: 'Yüksek',
    notlar: {
      idealPhMetni: '6.0 – 7.0',
      toprakOnerisi: 'Çabuk ısınan, yumuşak ve organik maddesi yüksek topraklarda kök gelişimi hızlanır.',
      iklimOzeti: 'Sıcaklık isteği yüksektir; don riskinin düşük olduğu dönemlerde dikim yapılmalıdır.',
    },
  },
  {
    urunAdi: 'Fasulye',
    kategori: 'Sebze / Baklagil',
    phIdealMin: 6.0,
    phIdealMax: 7.0,
    phToleransMin: 5.6,
    phToleransMax: 7.5,
    minOrganikMadde: 1.5,
    idealOrganikMadde: 2.5,
    idealTopraklar: ['Tınlı', 'Kumlu-Tınlı'],
    uygunTopraklar: ['Killi-Tınlı'],
    sicaklikIdealMin: 13.5,
    sicaklikIdealMax: 19.5,
    yagisIdealMin: 450,
    yagisIdealMax: 820,
    donHassasiyeti: 'Yüksek',
    notlar: {
      idealPhMetni: '6.0 – 7.0',
      toprakOnerisi: 'Kaymak tabakası bağlamayan, hafif ve havadar topraklarda çıkış ve bakla tutumu sağlıklıdır.',
      iklimOzeti: 'Ilıman sıcaklıklar ve düzenli sulama ile Lapseki ovasında iyi gelişim gösterir.',
    },
  },
];

export const ORNEK_LAPSEKI_PARSELLERI: ParselDto[] = [
  {
    id: 1,
    parselAdi: 'Umurbey Ovası Şeftali Parseli',
    koyMahalle: 'Umurbey',
    merkezEnlem: 40.2855,
    merkezBoylam: 26.6012,
    alanDekar: 18.4,
    poligonKoordinatJson: JSON.stringify([
      [40.2862, 26.6001],
      [40.2864, 26.6022],
      [40.2848, 26.6023],
      [40.2846, 26.6002],
    ]),
    toprak: {
      phDegeri: 6.6,
      organikMaddeYuzdesi: 2.7,
      toprakTeksturu: 'Tınlı',
      tahlilYok: false,
    },
    ornekMi: true,
    kayitTarihi: '2026-03-14',
    muhendisIncelemesi: {
      parselId: 1,
      muhendisAdSoyad: 'Zir. Müh. Burcu İleri',
      muhendisEposta: 'ziraat.lapseki@atkas.org',
      durum: 'Onaylandi',
      oncelikliUrun: 'Şeftali',
      gorusNotu:
        'Umurbey ovası tınlı yapısı ve 6.6 pH değeri şeftali ve domates için çok elverişli. İlkbahar öncesi dekara 1.5 ton yanmış çiftlik gübresi önerilir.',
      guncellemeTarihi: '2026-03-20',
    },
  },
  {
    id: 2,
    parselAdi: 'Çardak Kıyı Altı Bahçesi',
    koyMahalle: 'Çardak',
    merkezEnlem: 40.3738,
    merkezBoylam: 26.7124,
    alanDekar: 11.2,
    poligonKoordinatJson: JSON.stringify([
      [40.3744, 26.7115],
      [40.3746, 26.7133],
      [40.3732, 26.7134],
      [40.3730, 26.7116],
    ]),
    toprak: {
      phDegeri: 6.9,
      organikMaddeYuzdesi: 2.2,
      toprakTeksturu: 'Kumlu-Tınlı',
      tahlilYok: false,
    },
    ornekMi: true,
    kayitTarihi: '2026-03-16',
  },
  {
    id: 3,
    parselAdi: 'Kangırlı Yamaç Kirazlığı',
    koyMahalle: 'Kangırlı',
    merkezEnlem: 40.3518,
    merkezBoylam: 26.7642,
    alanDekar: 14.8,
    poligonKoordinatJson: JSON.stringify([
      [40.3525, 26.7632],
      [40.3527, 26.7652],
      [40.3511, 26.7653],
      [40.3509, 26.7633],
    ]),
    toprak: {
      phDegeri: 6.4,
      organikMaddeYuzdesi: 2.8,
      toprakTeksturu: 'Tınlı',
      tahlilYok: false,
    },
    ornekMi: true,
    kayitTarihi: '2026-03-19',
  },
  {
    id: 4,
    parselAdi: 'Suluca Sırtları Bağ Arazisi',
    koyMahalle: 'Suluca',
    merkezEnlem: 40.3112,
    merkezBoylam: 26.6564,
    alanDekar: 22.5,
    poligonKoordinatJson: JSON.stringify([
      [40.3120, 26.6552],
      [40.3122, 26.6576],
      [40.3104, 26.6577],
      [40.3102, 26.6553],
    ]),
    toprak: {
      phDegeri: 7.7,
      organikMaddeYuzdesi: 1.6,
      toprakTeksturu: 'Kumlu-Tınlı',
      tahlilYok: false,
    },
    ornekMi: true,
    kayitTarihi: '2026-03-22',
  },
  {
    id: 5,
    parselAdi: 'Lapseki Merkez Dere Kenarı Tarla',
    koyMahalle: 'Lapseki Merkez',
    merkezEnlem: 40.3396,
    merkezBoylam: 26.6928,
    alanDekar: 9.6,
    poligonKoordinatJson: JSON.stringify([
      [40.3402, 26.6920],
      [40.3403, 26.6936],
      [40.3390, 26.6937],
      [40.3389, 26.6921],
    ]),
    toprak: {
      phDegeri: 7.4,
      organikMaddeYuzdesi: 1.9,
      toprakTeksturu: 'Killi',
      tahlilYok: false,
    },
    ornekMi: true,
    kayitTarihi: '2026-03-25',
  },
  {
    id: 6,
    parselAdi: 'Çardak Yolu Üstü (Tahlilsiz Örnek)',
    koyMahalle: 'Çardak',
    merkezEnlem: 40.3694,
    merkezBoylam: 26.7245,
    alanDekar: 12.4,
    poligonKoordinatJson: JSON.stringify([
      [40.3701, 26.7235],
      [40.3702, 26.7255],
      [40.3687, 26.7256],
      [40.3686, 26.7236],
    ]),
    toprak: {
      phDegeri: null,
      organikMaddeYuzdesi: null,
      toprakTeksturu: null,
      tahlilYok: true,
    },
    ornekMi: true,
    kayitTarihi: '2026-03-28',
  },
];

export function enYakinBolgeyiBul(enlem: number, boylam: number): string {
  let enYakin = LAPSEKI_BOLGELERI[0];
  let minMesafe = Number.POSITIVE_INFINITY;

  for (const bolge of LAPSEKI_BOLGELERI) {
    const dLat = enlem - bolge.enlem;
    const dLng = boylam - bolge.boylam;
    const mesafe = dLat * dLat + dLng * dLng;
    if (mesafe < minMesafe) {
      minMesafe = mesafe;
      enYakin = bolge;
    }
  }

  return enYakin.ad;
}
