import {TarlaKatalogu} from '../ortak/TarlaKatalogu.tsx';
import { TarlaIkizi } from '../ortak/TarlaIkizi.tsx';
import { takip, ekimHatasi } from '../../engine/tarlaIkizi.ts';
import { EkimOnerisi } from '../ortak/EkimOnerisi.tsx';
import { AylikIklimGrafigi } from '../ortak/AylikIklimGrafigi.tsx';
import { ilkHesaplanan, onInceleme, puanVar } from '../../engine/onInceleme.ts';
import { alanMetni } from '../../utils/haritaGeometri.ts';
import {
  AlertTriangle,
  Award,
  BookmarkPlus,
  CheckCircle2,
  FileDown,
  Info,
  Loader2,
  RefreshCw,
  Sprout,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { gubrelemeOnerileriOlustur } from '../../engine/gubrelemeMotoru.ts';
import { EKSIK_TOPRAK_UYARISI } from '../../engine/uygunlukMotoru.ts';
import { TarlaDefteri } from './TarlaDefteri.tsx';
import type {
  DegerlendirmeYanitiDto,
  ParselDto,
  TasfiyeDurumu,
  ToprakAnaliziDto,
} from '../../types/tarim.ts';
import { HavaUyarilari } from './HavaUyarilari.tsx';
import { BesinTakvimi } from '../ortak/BesinTakvimi.tsx';

interface AdimAnalizSonuclariProps {
  parsel: ParselDto;
  toprak: ToprakAnaliziDto;
  sonuc: DegerlendirmeYanitiDto | null;
  yukleniyor: boolean;
  analizHatasi: string | null;
  kaydedildiMesaji: string | null;
  onBilgiDuzenle: () => void;
  onAnalizBaslat: () => void;
  onTarlaKaydet: () => void;
  onKendiTarlamaGec: () => void;
}

function durumRozetiBilgisi(durum: TasfiyeDurumu) {
  switch (durum) {
    case 'Yuksek':
      return {
        etiket: 'Çok Uygun',
        sinif: 'bg-[#ECF6EC] text-[#175923] border-[#B8DFB9]',
        barSinif: 'bg-[#1E6F2B]',
        Ikon: CheckCircle2,
      };
    case 'Orta':
      return {
        etiket: 'Orta Uygun',
        sinif: 'bg-[#FEF7E6] text-[#8A5300] border-[#F3D792]',
        barSinif: 'bg-[#D98218]',
        Ikon: AlertTriangle,
      };
    case 'Düşük':
      return {
        etiket: 'Uygun Değil',
        sinif: 'bg-[#FDF0EE] text-[#9E2A1F] border-[#F2C4BE]',
        barSinif: 'bg-[#C43C2F]',
        Ikon: XCircle,
      };
    case 'EksikVeri':
    default:
      return {
        etiket: 'Tahlil Gerekli',
        sinif: 'bg-[#FEF7E6] text-[#8A5300] border-[#F3D792]',
        barSinif: 'bg-[#D98218]',
        Ikon: Info,
      };
  }
}

export function AdimAnalizSonuclari({
  parsel,
  toprak,
  sonuc,
  yukleniyor,
  analizHatasi,
  kaydedildiMesaji,
  onBilgiDuzenle,
  onAnalizBaslat,
  onTarlaKaydet,
  onKendiTarlamaGec,
}: AdimAnalizSonuclariProps) {
  const [pdfOlusturuluyor, setPdfOlusturuluyor] = useState(false);
  const [pdfBilgiMesaji, setPdfBilgiMesaji] = useState<string | null>(null);

  async function handleRaporIndir() {
    if (!sonuc) return;
    setPdfOlusturuluyor(true);
    setPdfBilgiMesaji(null);
    try {
      const { tarlaRaporuPdfIndir } = await import('../../utils/pdfRaporOlustur.ts');
      await tarlaRaporuPdfIndir({ parsel, toprak, sonuc });
      setPdfBilgiMesaji('Tarla analiz raporunuz PDF olarak indirildi.');
    } catch {
      setPdfBilgiMesaji('PDF raporu hazırlanırken bir sorun oluştu.');
    } finally {
      setPdfOlusturuluyor(false);
    }
  }

  const ekili = takip(toprak);
  const hata = !parsel.id && !parsel.ornekMi && !toprak.uretimAmaci && !ekili
    ? 'Ürün önerisini veya ekili ürün takibini seçin.' : ekimHatasi(toprak);
  const enUygunUrun = sonuc ? ilkHesaplanan(sonuc) : null;

  return (
    <div className="mx-auto max-w-lg space-y-4">
      {/* Başlık ve Düzenleme Aksiyonları */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-xl font-bold tracking-tight text-[#1C261D]">
            {ekili?'Ürün takibi':'Değerlendirme Sonuçları'}
          </h2>
          <p className="mt-0.5 truncate text-xs text-[#58635A]">
            {parsel.parselAdi || 'Seçili Tarla'} · {parsel.koyMahalle || 'Lapseki'}
            {parsel.alanDekar ? ` · ${alanMetni(parsel.alanDekar)}` : ''}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            disabled={yukleniyor}
            onClick={onAnalizBaslat}
            title="Sonuçları Yenile"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E0E4DA] bg-[#FFFFFF] text-[#58635A] transition-colors hover:bg-[#ECEFE9] hover:text-[#1C261D] disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${yukleniyor ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            onClick={onBilgiDuzenle}
            className="min-h-[36px] cursor-pointer rounded-lg border border-[#E0E4DA] bg-[#FFFFFF] px-3 text-xs font-semibold text-[#1C261D] transition-colors hover:bg-[#ECEFE9]"
          >
            Düzenle
          </button>
        </div>
      </div>

      <TarlaIkizi parsel={parsel} toprak={toprak}/>
      {hata ? <p role="alert">{hata} Düzenle düğmesiyle bilgileri tamamlayın.</p> : <>
      {!parsel.ornekMi && (
        <button
          type="button"
          onClick={onTarlaKaydet}
          className="flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#1E4620] bg-[#FFFFFF] px-4 text-sm font-semibold text-[#1E4620] transition-colors hover:bg-[#ECF6EC]"
        >
          <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
          <span>{parsel.id != null ? 'Tarla Bilgilerini Kaydet' : 'Bu Tarlayı Kayıtlı Tarlalarıma Ekle'}</span>
        </button>
      )}

      {kaydedildiMesaji && (
        <p
          role="status"
          className="text-center text-xs font-semibold text-[#175923]"
        >
          {kaydedildiMesaji}
        </p>
      )}
      </>}

      {ekili && !hata && <TarlaKatalogu parsel={parsel} toprak={toprak}/>}
      {parsel.ornekMi && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#B8DFB9] bg-[#ECF6EC] px-3 py-2">
          <p className="text-xs font-semibold text-[#1E4620]">Örnek tarla sonuçları</p>
          <button type="button" onClick={onKendiTarlamaGec}
            className="min-h-10 cursor-pointer rounded-lg border border-[#B8DFB9] bg-white px-3 text-xs font-semibold text-[#1E4620] hover:bg-[#F5F6F3]">
            Kendi Tarlama Geç
          </button>
        </div>
      )}

      {parsel.id != null && !parsel.ornekMi && (
        <TarlaDefteri key={parsel.id} parselId={parsel.id} />
      )}

      {analizHatasi && (
        <p role="alert" className="rounded-lg border border-[#F2C4BE] bg-[#FDF0EE] p-3 text-sm text-[#9E2A1F]">
          {analizHatasi}
        </p>
      )}

      {/* Henüz sonuç yoksa hesapla butonu */}
      {!sonuc && !yukleniyor && (
        <button
          type="button"
          onClick={onAnalizBaslat}
          className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1E4620] px-4 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#153317]"
        >
          <Sprout className="h-4 w-4" aria-hidden="true" />
          <span>{parsel.ornekMi ? 'Örnek Analizi Çalıştır' : ekili ? 'Tarla verilerini yenile' : 'Tarlama Uygun Ürünleri Hesapla'}</span>
        </button>
      )}

      {yukleniyor && !sonuc && (
        <div className="space-y-3 py-2">
          <div className="h-20 animate-pulse rounded-xl bg-[#E7EBE3]" />
          <div className="h-28 animate-pulse rounded-xl bg-[#E7EBE3]" />
          <div className="h-28 animate-pulse rounded-xl bg-[#E7EBE3]" />
        </div>
      )}

      {sonuc && !yukleniyor && (
        <div className="space-y-4">
          {!ekili && <p className="rounded-xl bg-stone-100 p-3 text-sm">
            {sonuc.hesapKaynak && <strong>{sonuc.hesapKaynak} hesaplama · </strong>}
            {onInceleme(toprak)}
          </p>}
          {!ekili && <><EkimOnerisi key={parsel.id} parsel={{...parsel,toprak}} sonuc={sonuc}/>
          {/* Odak Öneri Kartı (En Uygun Ürün) */}
          {!sonuc.plan && enUygunUrun && (
            <div className="rounded-xl border border-[#B8DFB9] bg-[#ECF6EC] p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E4620] text-[#FFFFFF]">
                    <Award className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#175923]">
                      {parsel.ornekMi ? 'Örnek Tarla İçin En Uygun Ürün' : 'Tarlanız İçin En Uygun Ürün'}
                    </p>
                    <h3 className="font-display text-lg font-bold text-[#1C261D]">
                      {enUygunUrun.urunAdi}
                    </h3>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-metric text-xl font-bold text-[#1E4620]">
                    {enUygunUrun.ileSkoru}
                    <span className="text-xs font-medium text-[#58635A]">/100</span>
                  </p>
                  <p className="text-[11px] font-semibold text-[#175923]">
                    {enUygunUrun.kategori}
                  </p>
                </div>
              </div>
            </div>
          )}

          </>}
          <AylikIklimGrafigi iklim={sonuc.iklim} konum={parsel.parselAdi || parsel.koyMahalle || 'Seçili parsel'} />
          {!sonuc.iklim.aylikOrtalamalar && (
          <div className="grid grid-cols-3 divide-x divide-[#ECEFE9] rounded-xl border border-[#E0E4DA] bg-[#FFFFFF]">
            <div className="p-3">
              <p className="text-[11px] font-medium text-[#58635A]">Ort. Sıcaklık</p>
              <p className="font-metric mt-0.5 text-base font-bold text-[#1C261D]">
                {sonuc.iklim.yillikOrtalamaSicaklik.toFixed(1)} °C
              </p>
            </div>
            <div className="p-3">
              <p className="text-[11px] font-medium text-[#58635A]">Yıllık Ortalama Yağış</p>
              <p className="font-metric mt-0.5 text-base font-bold text-[#1C261D]">
                {sonuc.iklim.yillikToplamYagisMm.toLocaleString('tr-TR', { maximumFractionDigits: 0 })} mm
              </p>
            </div>
            <div className="p-3">
              <p className="text-[11px] font-medium text-[#58635A]">Mart–nisan don riski</p>
              <p className="font-display mt-0.5 text-base font-bold text-[#1C261D]">
                {sonuc.iklim.donRiski || 'Düşük'}
              </p>
            </div>
          </div>)}

          {parsel.muhendisIncelemesi && (
            <div className="rounded-xl border border-[#B8DFB9] bg-[#FFFFFF] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-sm font-bold text-[#175923]">
                  Ziraat Mühendisi Görüşü
                </span>
                <span className="rounded-md bg-[#ECF6EC] px-2 py-0.5 text-xs font-semibold text-[#175923]">
                  {parsel.muhendisIncelemesi.durum === 'Onaylandi'
                    ? 'Onaylı Öneri'
                    : parsel.muhendisIncelemesi.durum === 'TahlilTekrari'
                      ? 'Tahlil Tekrarı Önerildi'
                      : 'İncelemede'}
                </span>
              </div>
              {parsel.muhendisIncelemesi.oncelikliUrun && (
                <p className="mt-2 text-xs font-semibold text-[#1C261D]">
                  Öncelikli Ürün: {parsel.muhendisIncelemesi.oncelikliUrun}
                </p>
              )}
              <p className="mt-1 text-[13px] leading-relaxed text-[#434E45]">
                {parsel.muhendisIncelemesi.gorusNotu}
              </p>
              <p className="mt-2 text-[11px] text-[#58635A]">
                {parsel.muhendisIncelemesi.muhendisAdSoyad} ·{' '}
                {parsel.muhendisIncelemesi.guncellemeTarihi}
              </p>
            </div>
          )}

          {sonuc.eksikToprakVerisi && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-[#F3D792] bg-[#FEF7E6] p-3.5 text-[#78350F]"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div className="space-y-1 text-xs leading-relaxed">
                <p className="font-bold">Kesin Ürün Önerisi Verilemedi</p>
                <p>{sonuc.genelUyari || EKSIK_TOPRAK_UYARISI}</p>
              </div>
            </div>
          )}

          {!ekili && <>
          {/* Tüm Ürün Karşılaştırmaları */}
          <div className="space-y-2.5">
            <h3 className="font-display text-sm font-bold text-[#1C261D]">
              Ekim dönemleri ve değerlendirme gerekçeleri
            </h3>
            {sonuc.sonuclar.map((urun) => {
              const rozet = durumRozetiBilgisi(urun.tasfiyeDurumu);
              const RozetIkon = rozet.Ikon;
              const skor = Math.max(0, Math.min(100, urun.ileSkoru));
              return (
                <article
                  key={urun.urunAdi}
                  className="rounded-xl border border-[#E0E4DA] bg-[#FFFFFF] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-display text-base font-bold text-[#1C261D]">
                        {urun.urunAdi}
                      </h4>
                      <p className="text-xs text-[#58635A]">{urun.kategori}</p>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold whitespace-nowrap ${rozet.sinif}`}
                    >
                      <RozetIkon className="h-3.5 w-3.5" aria-hidden="true" />
                      {rozet.etiket}
                    </span>
                  </div>

                  {puanVar(sonuc, urun) && (
                    <div className="mt-2.5 flex items-center gap-2.5">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#ECEFE9]">
                        <div
                          className={`h-full rounded-full ${rozet.barSinif}`}
                          style={{ width: `${skor}%` }}
                        />
                      </div>
                      <span className="font-metric text-xs font-bold text-[#1C261D]">
                        {skor}/100
                      </span>
                    </div>
                  )}

                  <ul className="mt-2.5 space-y-1 text-[13px] leading-relaxed text-[#434E45]">
                    {urun.gerekceler.map((madde, idx) => (
                      <li key={idx}>• {madde}</li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>

          <HavaUyarilari key={[parsel.merkezEnlem, parsel.merkezBoylam].join(',')}
            lat={parsel.merkezEnlem} lng={parsel.merkezBoylam} />

          {/* Önerilen Gübreleme Programı */}
          <div className="space-y-2.5 pt-1">
            <h3 className="font-display text-sm font-bold text-[#1C261D]">
              Gübreleme ve Toprak Bakımı
            </h3>
            <BesinTakvimi toprak={toprak} sonuc={sonuc} />
            <ul className="divide-y divide-[#ECEFE9] rounded-xl border border-[#E0E4DA] bg-[#FFFFFF]">
              {gubrelemeOnerileriOlustur(toprak, sonuc).map((gubre) => (
                <li key={gubre.baslik} className="p-3.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-[13px] font-semibold text-[#1C261D]">
                      {gubre.baslik}
                    </p>
                    <span className="text-xs font-semibold text-[#C2591A]">
                      {gubre.donem}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#58635A]">
                    {gubre.uygulama}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          </>}
          {/* Rapor İndir */}
          <div className="space-y-2 pt-2">
            <button
              type="button"
              disabled={pdfOlusturuluyor}
              onClick={() => void handleRaporIndir()}
              className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#C2591A] px-4 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#A64A13] disabled:cursor-wait disabled:opacity-75"
            >
              {pdfOlusturuluyor ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>PDF Raporu Hazırlanıyor...</span>
                </>
              ) : (
                <>
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  <span>Raporu İndir (PDF)</span>
                </>
              )}
            </button>

            {pdfBilgiMesaji && (
              <p
                role="status"
                className="text-center text-xs font-semibold text-[#175923]"
              >
                {pdfBilgiMesaji}
              </p>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
