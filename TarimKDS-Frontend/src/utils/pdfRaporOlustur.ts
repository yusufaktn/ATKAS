import { ikizHesapla, takip, tarlaKodu } from '../engine/tarlaIkizi.ts';
import { onInceleme, puanVar } from '../engine/onInceleme.ts';
import { alanMetni } from './haritaGeometri.ts';
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import type { Content, TDocumentDefinitions } from 'pdfmake/interfaces';
import { gubrelemeOnerileriOlustur } from '../engine/gubrelemeMotoru.ts';
import type {
  DegerlendirmeYanitiDto,
  ParselDto,
  TasfiyeDurumu,
  ToprakAnaliziDto,
} from '../types/tarim.ts';

const pdfMakeMotoru =
  (pdfMake as unknown as { default?: typeof pdfMake }).default ?? pdfMake;
const vfsKaynagi =
  (
    pdfFonts as unknown as {
      default?: Record<string, string>;
      pdfMake?: { vfs?: Record<string, string> };
      vfs?: Record<string, string>;
    }
  ).default ??
  (pdfFonts as unknown as { pdfMake?: { vfs?: Record<string, string> } }).pdfMake
    ?.vfs ??
  (pdfFonts as unknown as { vfs?: Record<string, string> }).vfs ??
  (pdfFonts as unknown as Record<string, string>);

if (typeof pdfMakeMotoru.addVirtualFileSystem === 'function') {
  pdfMakeMotoru.addVirtualFileSystem(vfsKaynagi);
}

function durumEtiketi(durum: TasfiyeDurumu): {
  metin: string;
  renk: string;
  dolgu: string;
} {
  switch (durum) {
    case 'Yuksek':
      return { metin: 'Çok Uygun', renk: '#1D4018', dolgu: '#EBF3E4' };
    case 'Orta':
      return { metin: 'Orta Uygun', renk: '#7C4A03', dolgu: '#FBF3DC' };
    case 'Düşük':
      return { metin: 'Uygun Değil', renk: '#8A241A', dolgu: '#FBEAE7' };
    case 'EksikVeri':
    default:
      return { metin: 'Tahlil Gerekli', renk: '#78350F', dolgu: '#FEF6DC' };
  }
}

function phYorumuGetir(ph?: number | null): string {
  if (typeof ph !== 'number' || Number.isNaN(ph)) return 'Belirtilmedi';
  if (ph < 5.8) return `${ph.toFixed(1)} (Asitli)`;
  if (ph <= 7.2) return `${ph.toFixed(1)} (İdeal / Nötr)`;
  if (ph <= 7.7) return `${ph.toFixed(1)} (Hafif Kireçli)`;
  return `${ph.toFixed(1)} (Yüksek Kireçli)`;
}

function organikMaddeYorumuGetir(om?: number | null): string {
  if (typeof om !== 'number' || Number.isNaN(om)) return 'Belirtilmedi';
  if (om < 1.8) return `%${om.toFixed(1)} (Düşük)`;
  if (om < 2.8) return `%${om.toFixed(1)} (Orta)`;
  return `%${om.toFixed(1)} (Zengin)`;
}

function dosyaAdiGuvenli(ad: string): string {
  const temiz = ad
    .normalize('NFC')
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return temiz || 'lapseki-tarla';
}

async function logoDataUrlGetir(): Promise<string | null> {
  try {
    const res = await fetch(
      '/assets/aistudio/WhatsApp_Image_2026-11-29_at_21.11.21_247e7942.jpeg'
    );
    if (!res.ok || !res.headers.get('content-type')?.startsWith('image/')) return null;
    const blob = await res.blob();
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function gerekceMetniTemizle(madde: string): string {
  return madde
    .replace(/^✓\s*/, 'Uygun: ')
    .replace(/^!\s*/, 'Dikkat: ')
    .replace(/^✕\s*/, 'Uygun Değil: ');
}

export async function tarlaRaporuPdfIndir(params: {
  parsel: ParselDto;
  toprak: ToprakAnaliziDto;
  sonuc: DegerlendirmeYanitiDto;
}): Promise<void> {
  const { parsel, toprak, sonuc } = params;
  const ikiz = ikizHesapla(toprak, parsel.alanDekar);
  const ekili = takip(toprak);
  const takipBilgisi: Content[] = ekili ? [
    {text:'Tarla dijital ikizi · '+ tarlaKodu(parsel.id), bold:true, margin:[0,12,0,5]},
    {text:'Ekili ürün (beyan) · '+toprak.ekiliUrun+' · '+(toprak.ekimTarihi || toprak.ekiliYil || 'Tarih yok')},
    {text:ikiz ? 'Ekimden beri '+ikiz.gun+' gün · '+(ikiz.evre ? 'FAO 56 takvim tahmini · '+ikiz.evre : 'Dönem tahmini yok') : 'Tam ekim tarihi girilmedi.'},
    {text:ikiz?.verim ? 'Verim beklentiniz · '+ikiz.verim.toLocaleString('tr-TR')+' kg/da'+
      (ikiz.uretim?' · Tahmini üretim '+ikiz.uretim.toLocaleString('tr-TR',{maximumFractionDigits:2})+' kg':'') : 'Verim beklentisi girilmedi.'},
  ] : [];
  const logoDataUrl = await logoDataUrlGetir();
  const bugun = new Date().toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const gubrelemeListesi = gubrelemeOnerileriOlustur(toprak, sonuc);
  const tarlaBasligi = parsel.parselAdi?.trim() || 'Seçili Lapseki Tarlası';
  const koyAdi = parsel.koyMahalle?.trim() || 'Lapseki';
  const raporAlani =
    typeof parsel.alanDekar === 'number'
      ? alanMetni(parsel.alanDekar)
      : 'Ölçülmedi';

  const ustBaslikIcerigi: Content = {
    columns: [
      ...(logoDataUrl
        ? [
            {
              image: logoDataUrl,
              width: 46,
              margin: [0, 0, 10, 0] as [number, number, number, number],
            },
          ]
        : []),
      {
        width: '*',
        stack: [
          {
            text: 'ATKAS · LAPSEKİ TARLA ANALİZ VE GÜBRELEME RAPORU',
            style: 'kicker',
          },
          {
            text: tarlaBasligi,
            style: 'docTitle',
            margin: [0, 2, 0, 2],
          },
          {
            text: `${koyAdi} · ${raporAlani} · Rapor Tarihi: ${bugun}`,
            style: 'subtitle',
          },
        ],
      },
    ],
    margin: [0, 0, 0, 12],
  };

  const tabloSiniri = {
    hLineWidth: () => 0.75,
    vLineWidth: () => 0.75,
    hLineColor: () => '#DCD9CF',
    vLineColor: () => '#DCD9CF',
    paddingLeft: () => 8,
    paddingRight: () => 8,
    paddingTop: () => 6,
    paddingBottom: () => 6,
  };

  const bilgiGridi: Content = {
    columns: [
      {
        width: '49%',
        table: {
          widths: ['42%', '58%'],
          body: [
            [
              {
                text: 'TOPRAK TAHLİL ÖZETİ',
                colSpan: 2,
                style: 'tableHeader',
                fillColor: '#1B2E1E',
              },
              {},
            ],
            [
              { text: 'Toprak pH', style: 'cellLabel' },
              {
                text: toprak.tahlilYok
                  ? 'Tahlil Raporu Yok'
                  : phYorumuGetir(toprak.phDegeri),
                style: 'cellValue',
              },
            ],
            [
              { text: 'Organik Madde', style: 'cellLabel' },
              {
                text: toprak.tahlilYok
                  ? 'Tahlil Raporu Yok'
                  : organikMaddeYorumuGetir(toprak.organikMaddeYuzdesi),
                style: 'cellValue',
              },
            ],
            [
              { text: 'Toprağın Cinsi', style: 'cellLabel' },
              {
                text: toprak.tahlilYok
                  ? 'Belirtilmedi'
                  : toprak.toprakTeksturu || 'Belirtilmedi',
                style: 'cellValue',
              },
            ],
          ],
        },
        layout: tabloSiniri,
      },
      { width: '2%', text: '' },
      {
        width: '49%',
        table: {
          widths: ['50%', '50%'],
          body: [
            [
              {
                text: 'BÖLGESEL İKLİM ÖZETİ',
                colSpan: 2,
                style: 'tableHeader',
                fillColor: '#9A4D16',
              },
              {},
            ],
            [
              { text: 'Yıllık Ort. Sıcaklık', style: 'cellLabel' },
              {
                text: `${sonuc.iklim.yillikOrtalamaSicaklik.toFixed(1)} °C`,
                style: 'cellValue',
              },
            ],
            [
              { text: 'Yıllık Toplam Yağış', style: 'cellLabel' },
              {
                text: `${Math.round(sonuc.iklim.yillikToplamYagisMm)} mm`,
                style: 'cellValue',
              },
            ],
            [
              { text: 'İlkbahar Don Riski', style: 'cellLabel' },
              {
                text: sonuc.iklim.donRiski || 'Düşük',
                style: 'cellValue',
              },
            ],
          ],
        },
        layout: tabloSiniri,
      },
    ],
    margin: [0, 0, 0, 14],
  };

  const eksikVeriKutusu: Content[] = sonuc.eksikToprakVerisi
    ? [
        {
          table: {
            widths: ['*'],
            body: [
              [
                {
                  stack: [
                    {
                      text: 'KESİN ÜRÜN VE GÜBRE REÇETESİ İÇİN TOPRAK ANALİZİ GEREKLİDİR',
                      bold: true,
                      fontSize: 9.5,
                      color: '#78350F',
                      margin: [0, 0, 0, 3],
                    },
                    {
                      text: sonuc.genelUyari || '',
                      fontSize: 9,
                      color: '#78350F',
                      lineHeight: 1.35,
                    },
                  ],
                  fillColor: '#FEF6DC',
                },
              ],
            ],
          },
          layout: {
            hLineWidth: () => 0.75,
            vLineWidth: () => 0.75,
            hLineColor: () => '#E5C97B',
            vLineColor: () => '#E5C97B',
            paddingLeft: () => 10,
            paddingRight: () => 10,
            paddingTop: () => 8,
            paddingBottom: () => 8,
          },
          margin: [0, 0, 0, 14],
        },
      ]
    : [];

  const muhendisKutusu: Content[] = parsel.muhendisIncelemesi
    ? [
        {
          text: 'ZİRAAT MÜHENDİSİ SAHA GÖRÜŞÜ',
          style: 'sectionHeading',
        },
        {
          table: {
            widths: ['*'],
            body: [
              [
                {
                  stack: [
                    {
                      text: `${parsel.muhendisIncelemesi.muhendisAdSoyad} · ${
                        parsel.muhendisIncelemesi.durum === 'Onaylandi'
                          ? 'Onaylı Değerlendirme'
                          : parsel.muhendisIncelemesi.durum === 'TahlilTekrari'
                            ? 'Tahlil Tekrarı Önerildi'
                            : 'İncelemede'
                      }${
                        parsel.muhendisIncelemesi.oncelikliUrun
                          ? ` · Öncelikli Ürün: ${parsel.muhendisIncelemesi.oncelikliUrun}`
                          : ''
                      }`,
                      bold: true,
                      fontSize: 9.5,
                      color: '#1D4018',
                      margin: [0, 0, 0, 4],
                    },
                    {
                      text: parsel.muhendisIncelemesi.gorusNotu,
                      fontSize: 9.5,
                      color: '#1B2E1E',
                      lineHeight: 1.4,
                    },
                    {
                      text: `Değerlendirme Tarihi: ${parsel.muhendisIncelemesi.guncellemeTarihi}`,
                      fontSize: 8,
                      color: '#575B50',
                      margin: [0, 4, 0, 0],
                    },
                  ],
                  fillColor: '#EBF3E4',
                },
              ],
            ],
          },
          layout: {
            hLineWidth: () => 0.75,
            vLineWidth: () => 0.75,
            hLineColor: () => '#C5DDB0',
            vLineColor: () => '#C5DDB0',
            paddingLeft: () => 10,
            paddingRight: () => 10,
            paddingTop: () => 8,
            paddingBottom: () => 8,
          },
          margin: [0, 0, 0, 14],
        },
      ]
    : [];

  const gubrelemeTablosu: Content = {
    stack: [
      {
        text: 'ÖNERİLEN GÜBRELEME VE TOPRAK BAKIM PROGRAMI',
        style: 'sectionHeading',
      },
      {
        table: {
          headerRows: 1,
          widths: ['26%', '22%', '52%'],
          body: [
            [
              { text: 'Uygulama Başlığı', style: 'tableHeader', fillColor: '#1B2E1E' },
              { text: 'Önerilen Dönem', style: 'tableHeader', fillColor: '#1B2E1E' },
              { text: 'Uygulama Tavsiyesi', style: 'tableHeader', fillColor: '#1B2E1E' },
            ],
            ...gubrelemeListesi.map((item, idx) => [
              {
                text: item.baslik,
                bold: true,
                fontSize: 9,
                color: '#1B2E1E',
                fillColor: idx % 2 === 0 ? '#FFFFFF' : '#F6F5F0',
              },
              {
                text: item.donem,
                fontSize: 8.5,
                color: '#9A4D16',
                bold: true,
                fillColor: idx % 2 === 0 ? '#FFFFFF' : '#F6F5F0',
              },
              {
                text: item.uygulama,
                fontSize: 9,
                color: '#1B2E1E',
                lineHeight: 1.35,
                fillColor: idx % 2 === 0 ? '#FFFFFF' : '#F6F5F0',
              },
            ]),
          ],
        },
        layout: tabloSiniri,
        margin: [0, 0, 0, 14],
      },
    ],
  };

  const urunTablosu: Content = {
    stack: [
      {
        text: 'ÜRÜN UYGUNLUK DEĞERLENDİRME SONUÇLARI',
        style: 'sectionHeading',
      },
      {
        table: {
          headerRows: 1,
          widths: ['18%', '19%', '11%', '52%'],
          body: [
            [
              { text: 'Ürün', style: 'tableHeader', fillColor: '#1B2E1E' },
              { text: 'Durum', style: 'tableHeader', fillColor: '#1B2E1E' },
              {
                text: 'Puan',
                style: 'tableHeader',
                alignment: 'center',
                fillColor: '#1B2E1E',
              },
              {
                text: 'Değerlendirme Gerekçeleri',
                style: 'tableHeader',
                fillColor: '#1B2E1E',
              },
            ],
            ...sonuc.sonuclar.map((urun) => {
              const rozet = durumEtiketi(urun.tasfiyeDurumu);
              return [
                {
                  stack: [
                    { text: urun.urunAdi, bold: true, fontSize: 9.5, color: '#1B2E1E' },
                    { text: urun.kategori, fontSize: 8, color: '#575B50' },
                  ],
                  fillColor: '#FFFFFF',
                },
                {
                  text: rozet.metin,
                  bold: true,
                  fontSize: 8.5,
                  color: rozet.renk,
                  fillColor: rozet.dolgu,
                },
                {
                  text: !puanVar(sonuc, urun) ? '—' : `${urun.ileSkoru}/100`,
                  bold: true,
                  fontSize: 9,
                  alignment: 'center' as const,
                  color: '#1B2E1E',
                  fillColor: '#FFFFFF',
                },
                {
                  ul: urun.gerekceler.map(gerekceMetniTemizle),
                  fontSize: 8.5,
                  color: '#1B2E1E',
                  lineHeight: 1.3,
                  fillColor: '#FFFFFF',
                },
              ];
            }),
          ],
        },
        layout: tabloSiniri,
      },
    ],
  };

  const belgeTanimi: TDocumentDefinitions = {
    pageSize: 'A4',
    pageMargins: [32, 32, 32, 42],
    info: {
      title: `ATKAS Tarla Analiz Raporu - ${tarlaBasligi}`,
      author: 'ATKAS Lapseki Akıllı Tarım Karar Destek Sistemi',
      subject: 'Tarla Toprak, İklim, Gübreleme ve Ürün Uygunluk Raporu',
    },
    content: [
      ustBaslikIcerigi,
      {
        canvas: [
          {
            type: 'line',
            x1: 0,
            y1: 0,
            x2: 531,
            y2: 0,
            lineWidth: 1.5,
            lineColor: '#1B2E1E',
          },
        ],
        margin: [0, 0, 0, 14],
      },
      bilgiGridi,
      { text: [sonuc.hesapKaynak, onInceleme(toprak)].filter(Boolean).join(' · '), fontSize: 9 },
      ...(!ekili && sonuc.plan ? [{ text: sonuc.plan.donem + ' · ' + sonuc.plan.aciklama, fontSize: 9 }] : []),
      ...eksikVeriKutusu,
      ...muhendisKutusu,
      ...(ekili ? takipBilgisi : [gubrelemeTablosu, urunTablosu]),
    ],
    footer: (currentPage: number, pageCount: number) => ({
      columns: [
        {
          text: `ATKAS · Lapseki Tarım Karar Destek Sistemi (${sonuc.iklim.veriKaynagi || 'Open-Meteo'})`,
          fontSize: 8,
          color: '#575B50',
          margin: [32, 10, 0, 0],
        },
        {
          text: `Sayfa ${currentPage} / ${pageCount}`,
          fontSize: 8,
          color: '#575B50',
          alignment: 'right',
          margin: [0, 10, 32, 0],
        },
      ],
    }),
    styles: {
      kicker: {
        fontSize: 8.5,
        bold: true,
        color: '#9A4D16',
        characterSpacing: 0.6,
      },
      docTitle: {
        fontSize: 17,
        bold: true,
        color: '#1B2E1E',
      },
      subtitle: {
        fontSize: 9.5,
        color: '#575B50',
      },
      sectionHeading: {
        fontSize: 10.5,
        bold: true,
        color: '#1B2E1E',
        margin: [0, 2, 0, 6],
        characterSpacing: 0.3,
      },
      tableHeader: {
        fontSize: 8.5,
        bold: true,
        color: '#FFFFFF',
      },
      cellLabel: {
        fontSize: 8.5,
        bold: true,
        color: '#575B50',
        fillColor: '#F6F5F0',
      },
      cellValue: {
        fontSize: 9,
        bold: true,
        color: '#1B2E1E',
        fillColor: '#FFFFFF',
      },
    },
    defaultStyle: {
      font: 'Roboto',
    },
  };

  const dosyaAdi = `atkas-${dosyaAdiGuvenli(tarlaBasligi)}-rapor.pdf`;
  await pdfMakeMotoru.createPdf(belgeTanimi).download(dosyaAdi);
}
