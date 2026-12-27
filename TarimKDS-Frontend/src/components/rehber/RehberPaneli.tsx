import type { FocusEvent } from 'react';
import type {
  DegerlendirmeYanitiDto,
  ParselDto,
  ToprakAnaliziDto,
} from '../../types/tarim.ts';
import type { MobilSekme } from '../layout/MobilAltGezinti.tsx';
import { AdimAnalizSonuclari } from './AdimAnalizSonuclari.tsx';
import { AdimTarlaYeri } from './AdimTarlaYeri.tsx';
import { AdimToprakTahlili } from './AdimToprakTahlili.tsx';

interface RehberPaneliProps {
  aktifAdim: 1 | 2 | 3;
  mobilSekme: MobilSekme;
  klavyeAcik: boolean;
  onAdimDegistir: (adim: 1 | 2 | 3) => void;
  parsel: ParselDto;
  toprak: ToprakAnaliziDto;
  cizimVarMi: boolean;
  sonuc: DegerlendirmeYanitiDto | null;
  yukleniyor: boolean;
  analizHatasi: string | null;
  kaydedildiMesaji: string | null;
  onParselGuncelle: (guncelleme: Partial<ParselDto>) => void;
  onKendiTarlamaGec: () => void;
  onToprakGuncelle: (guncelleme: Partial<ToprakAnaliziDto>) => void;
  onCizimeBasla: () => void;
  onAnalizBaslat: () => void;
  onTarlaKaydet: () => void;
}

export function RehberPaneli({
  aktifAdim,
  mobilSekme,
  klavyeAcik,
  onAdimDegistir,
  parsel,
  toprak,
  cizimVarMi,
  sonuc,
  yukleniyor,
  analizHatasi,
  kaydedildiMesaji,
  onParselGuncelle,
  onKendiTarlamaGec,
  onToprakGuncelle,
  onCizimeBasla,
  onAnalizBaslat,
  onTarlaKaydet,
}: RehberPaneliProps) {
  const mobildeGizli = mobilSekme === 'harita';

  const adim1Gorunur =
    (mobilSekme === 'giris' && aktifAdim !== 2) || aktifAdim === 1;
  const adim2Gorunur =
    (mobilSekme === 'giris' && aktifAdim === 2) || aktifAdim === 2;
  const adim3Gorunur = mobilSekme === 'sonuclar' || aktifAdim === 3;

  function odakKaydir(e: FocusEvent<HTMLInputElement>) {
    const el = e.currentTarget;
    window.setTimeout(() => {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 180);
  }

  return (
    <section
      aria-label="Adım adım tarla değerlendirme rehberi"
      className={`pointer-events-auto fixed inset-x-0 top-[calc(3.25rem+env(safe-area-inset-top))] z-[910] flex-col overflow-hidden bg-[#F5F6F3] ${
        klavyeAcik
          ? 'bottom-[env(safe-area-inset-bottom)]'
          : 'bottom-[calc(3.75rem+env(safe-area-inset-bottom))]'
      } md:inset-x-auto md:top-4 md:bottom-4 md:left-[110px] md:flex md:w-[330px] lg:w-[376px] md:rounded-2xl md:border md:border-[#DCE1D6] md:shadow-[0_12px_32px_-8px_rgba(28,38,29,0.16)] ${
        mobildeGizli ? 'hidden md:flex' : 'flex'
      }`}
    >
      {/* Üst Numaralı Adım Göstergesi */}
      <div
        className={`shrink-0 border-b border-[#E0E4DA] bg-[#FFFFFF] px-3 py-2.5 md:px-4 ${
          mobilSekme === 'sonuclar' ? 'hidden md:block' : 'block'
        }`}
      >
        <div className="grid grid-cols-2 gap-1.5 md:grid-cols-3">
          {[
            { no: 1 as const, baslik: 'Tarla Yeri' },
            { no: 2 as const, baslik: 'Ürün / Toprak' },
            { no: 3 as const, baslik: 'Sonuçlar', sadeceMasaustu: true },
          ].map((adim) => {
            const aktif = aktifAdim === adim.no;
            return (
              <button
                key={adim.no}
                type="button"
                onClick={() => onAdimDegistir(adim.no)}
                className={`flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-lg px-2.5 text-xs whitespace-nowrap transition-colors ${
                  adim.sadeceMasaustu ? 'hidden md:flex' : 'flex'
                } ${
                  aktif
                    ? 'bg-[#ECF6EC] font-semibold text-[#1E4620]'
                    : 'font-medium text-[#58635A] hover:bg-[#F5F6F3] hover:text-[#1C261D]'
                }`}
              >
                <span
                  className={`font-metric flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    aktif
                      ? 'bg-[#1E4620] text-[#FFFFFF]'
                      : 'bg-[#E5E9E0] text-[#58635A]'
                  }`}
                >
                  {adim.no}
                </span>
                <span className="font-display">{adim.baslik}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Kaydırılabilir İçerik */}
      <div key={String(parsel.id)+'-'+aktifAdim} className="field-scroll min-h-0 flex-1 overflow-y-auto overscroll-y-contain scroll-pb-28 px-4 py-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] md:px-5 md:py-5 md:pb-6">
        {adim1Gorunur && mobilSekme !== 'sonuclar' && (
          <AdimTarlaYeri
            parsel={parsel}
            cizimVarMi={cizimVarMi}
            onParselGuncelle={onParselGuncelle}
            onKendiTarlamaGec={onKendiTarlamaGec}
            onCizimeBasla={onCizimeBasla}
            onDevamEt={() => onAdimDegistir(2)}
            onInputFocus={odakKaydir}
          />
        )}

        {adim2Gorunur && mobilSekme !== 'sonuclar' && (
          <AdimToprakTahlili
            toprak={toprak}
            onToprakGuncelle={onToprakGuncelle}
            onGeri={() => onAdimDegistir(1)}
            onAnalizBaslat={onAnalizBaslat}
            onInputFocus={odakKaydir}
          />
        )}

        {adim3Gorunur && mobilSekme !== 'giris' && (
          <AdimAnalizSonuclari
            parsel={parsel}
            toprak={toprak}
            sonuc={sonuc}
            yukleniyor={yukleniyor}
            analizHatasi={analizHatasi}
            kaydedildiMesaji={kaydedildiMesaji}
            onBilgiDuzenle={() => onAdimDegistir(2)}
            onAnalizBaslat={onAnalizBaslat}
            onTarlaKaydet={onTarlaKaydet}
            onKendiTarlamaGec={onKendiTarlamaGec}
          />
        )}
      </div>
    </section>
  );
}
