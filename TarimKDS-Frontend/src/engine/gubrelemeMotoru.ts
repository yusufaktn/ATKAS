// ATKAS_GUVENILIR_PILOT_V2
import type { DegerlendirmeYanitiDto, ToprakAnaliziDto } from '../types/tarim.ts';

export interface GubrelemeTavsiyesi {
  baslik: string;
  donem: string;
  uygulama: string;
}

export interface BesinDongusuNoktasi {
  donem: string;
  kisaEtiket: string;
  azot: number;
  fosfor: number;
  potasyum: number;
  odakNotu: string;
}

export interface BesinDongusuOzeti {
  hedefUrun: string;
  eksikVeri: boolean;
  ozetNotu: string;
  donemler: BesinDongusuNoktasi[];
}

function sinirla(deger: number): number {
  return Math.round(Math.min(100, Math.max(10, deger)));
}

export function besinDongusuVerisiOlustur(
  toprak: ToprakAnaliziDto,
  sonuc?: DegerlendirmeYanitiDto | null
): BesinDongusuOzeti {
  const tahlilEksik =
    Boolean(toprak.tahlilYok) ||
    ((toprak.phDegeri === null || toprak.phDegeri === undefined) &&
      (toprak.organikMaddeYuzdesi === null ||
        toprak.organikMaddeYuzdesi === undefined) &&
      (!toprak.toprakTeksturu || toprak.toprakTeksturu.trim() === ''));

  const enUygun = sonuc?.sonuclar.find((u) => u.tasfiyeDurumu !== 'EksikVeri');
  const hedefUrun = enUygun?.urunAdi ?? 'Genel Bahçe / Tarla';

  // Baz dönemsel ihtiyaç profili (0-100 ölçeği)
  let sonbahar = { n: 20, p: 58, k: 34 };
  let ilkbahar = { n: 78, p: 52, k: 44 };
  let cicek = { n: 66, p: 42, k: 72 };
  let yaz = { n: 36, p: 24, k: 86 };

  // Ürün bazlı uyarlama
  if (hedefUrun === 'Fasulye') {
    ilkbahar.n = 42;
    cicek.n = 35;
    yaz.n = 20;
    sonbahar.p = 68;
    ilkbahar.p = 64;
  } else if (hedefUrun === 'Kiraz') {
    ilkbahar.n = 82;
    cicek.k = 68;
    yaz = { n: 44, p: 28, k: 74 };
  } else if (hedefUrun === 'Üzüm') {
    sonbahar.k = 42;
    cicek.k = 80;
    yaz.k = 92;
  } else if (hedefUrun === 'Domates' || hedefUrun === 'Biber') {
    ilkbahar = { n: 74, p: 66, k: 48 };
    cicek = { n: 68, p: 46, k: 78 };
    yaz = { n: 52, p: 28, k: 90 };
  }

  const notParcalari: string[] = [];

  if (!tahlilEksik) {
    if (typeof toprak.organikMaddeYuzdesi === 'number') {
      if (toprak.organikMaddeYuzdesi < 2.0) {
        sonbahar.p += 16;
        sonbahar.n += 14;
        ilkbahar.n += 10;
        notParcalari.push(
          `Düşük organik madde (%${toprak.organikMaddeYuzdesi.toFixed(1)}) nedeniyle sonbahar taban ve erken bahar azot desteği artırıldı`
        );
      } else if (toprak.organikMaddeYuzdesi >= 3.0) {
        sonbahar.n -= 6;
        ilkbahar.n -= 8;
        notParcalari.push(
          `Zengin organik madde (%${toprak.organikMaddeYuzdesi.toFixed(1)}) azot ihtiyacını dengeliyor`
        );
      }
    }

    if (typeof toprak.phDegeri === 'number') {
      if (toprak.phDegeri > 7.4) {
        sonbahar.p += 14;
        ilkbahar.p += 12;
        notParcalari.push(
          `Yüksek pH (${toprak.phDegeri.toFixed(1)}) fosfor bağlanmasını artırdığı için taban P ve mikro element desteği öne çıkarıldı`
        );
      } else if (toprak.phDegeri < 6.0) {
        sonbahar.p += 12;
        cicek.k += 6;
        notParcalari.push(
          `Asidik pH (${toprak.phDegeri.toFixed(1)}) için sonbaharda kireç/fosfor dengelemesi planlandı`
        );
      }
    }

    const cins = toprak.toprakTeksturu?.trim();
    if (cins === 'Kumlu' || cins === 'Kumlu-Tınlı') {
      sonbahar.n = Math.max(12, sonbahar.n - 8);
      ilkbahar.n -= 10;
      cicek.n += 12;
      yaz.n += 16;
      yaz.k += 6;
      notParcalari.push(
        `${cins} toprakta yıkanmayı önlemek için azot yaz dönemine bölünerek dağıtıldı`
      );
    } else if (cins === 'Killi' || cins === 'Killi-Tınlı') {
      sonbahar.p += 8;
      sonbahar.k += 8;
      ilkbahar.n += 4;
      notParcalari.push(
        `${cins} yapı besini tuttuğundan taban uygulaması güçlendirildi`
      );
    }
  }

  const ozetNotu = tahlilEksik
    ? 'Toprak tahlili girilmediği için Lapseki genel mevsimsel besin eğrisi gösterilmektedir; tahlil girince eğri tarlanıza göre uyarlanır.'
    : notParcalari.length > 0
      ? `${notParcalari.join('. ')}.`
      : `pH ve organik madde dengeli olduğu için ${hedefUrun} adına standart mevsimsel NPK döngüsü önerilmektedir.`;

  return {
    hedefUrun,
    eksikVeri: tahlilEksik,
    ozetNotu,
    donemler: [
      {
        donem: 'Sonbahar (Taban)',
        kisaEtiket: 'Sonbahar',
        azot: sinirla(sonbahar.n),
        fosfor: sinirla(sonbahar.p),
        potasyum: sinirla(sonbahar.k),
        odakNotu: 'Organik madde, taban fosforu ve pH dengeleme',
      },
      {
        donem: 'Erken İlkbahar',
        kisaEtiket: 'İlkbahar',
        azot: sinirla(ilkbahar.n),
        fosfor: sinirla(ilkbahar.p),
        potasyum: sinirla(ilkbahar.k),
        odakNotu: 'Uyanış, sürgün ve kök gelişimi için azot ağırlıklı destek',
      },
      {
        donem: 'Çiçek / Tutum',
        kisaEtiket: 'Çiçeklenme',
        azot: sinirla(cicek.n),
        fosfor: sinirla(cicek.p),
        potasyum: sinirla(cicek.k),
        odakNotu: 'Çiçek tutumu, kalsiyum/bor ve dengeli N-K geçişi',
      },
      {
        donem: 'Yaz / Büyütme',
        kisaEtiket: 'Yaz / Hasat',
        azot: sinirla(yaz.n),
        fosfor: sinirla(yaz.p),
        potasyum: sinirla(yaz.k),
        odakNotu: 'Meyve iriliği, renk ve şeker kalitesi için potasyum odağı',
      },
    ],
  };
}

function urunOzelGubrelemeNotu(urunAdi: string): GubrelemeTavsiyesi {
  switch (urunAdi) {
    case 'Şeftali':
      return {
        baslik: 'Şeftali Bahçesi Özel Besleme',
        donem: 'Çiçeklenme Sonrası ve Meyve Büyütme',
        uygulama:
          'Bahar uyanışında azotlu destek, meyve tutumundan hasada kadar potasyum ve kalsiyum ağırlıklı damla gübreleme meyve iriliğini ve rengini artırır.',
      };
    case 'Kiraz':
      return {
        baslik: 'Kiraz Bahçesi Özel Besleme',
        donem: 'Tomurcuk Kabarması ve Hasat Sonrası',
        uygulama:
          'Çiçeklenme öncesi yapraktan bor ve çinko desteği meyve tutumunu güçlendirir; hasat sonrası azot-potasyum desteği gelecek yılın gözlerini besler.',
      };
    case 'Üzüm':
      return {
        baslik: 'Bağ / Üzüm Özel Besleme',
        donem: 'Sürgün Başlangıcı ve Ben Düşme',
        uygulama:
          'Sürgün döneminde dengeli kompoze, ben düşme döneminde ise potasyum ve magnezyum ağırlıklı besleme salkım kalitesini ve şeker oranını yükseltir.',
      };
    case 'Domates':
      return {
        baslik: 'Domates Özel Besleme',
        donem: 'Şaşırtma, Çiçeklenme ve Meyve Dönemi',
        uygulama:
          'Dikim sonrası fosforlu kök geliştirici, çiçeklenmeden itibaren kalsiyum nitrat ve potasyum destekli damla gübreleme çiçek burnu çürüklüğünü önler.',
      };
    case 'Biber':
      return {
        baslik: 'Biber Özel Besleme',
        donem: 'Fide Tutumu ve Toplama Araları',
        uygulama:
          'Fide tutumunda dengeli NPK, her hasat dalgasından sonra düzenli azot-potasyum takviyesi yeni çiçek ve meyve devamlılığını sağlar.',
      };
    case 'Fasulye':
    default:
      return {
        baslik: `${urunAdi} Özel Besleme`,
        donem: 'Ekim Öncesi ve Çiçeklenme Başlangıcı',
        uygulama:
          'Ekimle birlikte fosfor ağırlıklı taban gübresi (ör. DAP) kök ve nodül gelişimini destekler; aşırı azottan kaçınılmalıdır.',
      };
  }
}

export function gubrelemeOnerileriOlustur(_toprak:ToprakAnaliziDto,_sonuc?:DegerlendirmeYanitiDto|null):GubrelemeTavsiyesi[]{ return [{baslik:'Gübre dozu hesaplanmadı',donem:'Toprak analizi ve uzman planı',uygulama:'Ürün, hedef verim, topraktaki alınabilir besin miktarları ve sulama koşulları doğrulanmadan gübre miktarı önerilmez. NPK bölümüne uzmanınızın belirlediği kg/dekar dozunu girerek toplam miktarı hesaplayabilirsiniz.'}]; }
