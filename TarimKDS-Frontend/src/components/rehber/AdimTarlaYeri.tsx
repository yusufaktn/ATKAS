import { lazy, Suspense, useState } from 'react';
import { alanMetni } from '../../utils/haritaGeometri.ts';
import { ArrowRight, Check, MapPin, Pencil } from 'lucide-react';
import type { FocusEvent } from 'react';
import { LAPSEKI_BOLGELERI } from '../../data/lapsekiVerileri.ts';
import { SinirBilgisi } from './SinirBilgisi.tsx';
import type { ParselDto } from '../../types/tarim.ts';

const MakineKatalogu = lazy(() => import('./MakineKatalogu.tsx'));

interface AdimTarlaYeriProps {
  parsel: ParselDto;
  cizimVarMi: boolean;
  onParselGuncelle: (guncelleme: Partial<ParselDto>) => void;
  onKendiTarlamaGec: () => void;
  onCizimeBasla: () => void;
  onDevamEt: () => void;
  onInputFocus: (e: FocusEvent<HTMLInputElement>) => void;
}

export function AdimTarlaYeri({
  parsel,
  cizimVarMi,
  onParselGuncelle,
  onKendiTarlamaGec,
  onCizimeBasla,
  onDevamEt,
  onInputFocus,
}: AdimTarlaYeriProps) {
  const [acik, setAcik] = useState(false);
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div>
        <h2 className="font-display text-xl font-bold tracking-tight text-[#1C261D]">
          Tarlanızı Belirleyin
        </h2>
        <p className="mt-1 text-[13.5px] leading-relaxed text-[#58635A]">
          Haritada köşelere dokunarak tarlanızı çizin veya kayıtlı tarlalardan birini
          açın.
        </p>
      </div>

      {cizimVarMi && !parsel.ornekMi && (
        <SinirBilgisi key={parsel.poligonKoordinatJson} poligon={parsel.poligonKoordinatJson} />
      )}

      {parsel.ornekMi && (
        <div className="space-y-2.5 rounded-xl border border-[#B8DFB9] bg-[#ECF6EC] p-3.5">
          <p className="font-display text-sm font-bold text-[#1E4620]">Örnek tarla açık</p>
          <p className="text-[13px] leading-relaxed text-[#434E45]">
            Bu tarlanın bilgileri uygulamayı denemek için hazırlandı. Kendi tarlanıza geçince toprak bilgileri boş başlar.
          </p>
          <button type="button" onClick={onKendiTarlamaGec}
            className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1E4620] px-4 text-sm font-semibold text-white hover:bg-[#153317]">
            Kendi Tarlama Geç <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* 1. Tarla Sınırı Durum Kartı */}
      <div className="rounded-xl border border-[#E0E4DA] bg-[#FFFFFF] p-4">
        {cizimVarMi ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#ECF6EC] text-[#1E4620]">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="font-metric text-lg font-bold leading-tight text-[#1C261D]">
                  {parsel.alanDekar ? alanMetni(parsel.alanDekar) : 'Alan belirtilmedi'}
                </p>
                <p className="truncate text-xs text-[#58635A]">
                  {parsel.koyMahalle || 'Lapseki'} · Sınır işaretlendi
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onCizimeBasla}
              className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E0E4DA] bg-[#F5F6F3] px-3 text-xs font-semibold text-[#1C261D] transition-colors hover:bg-[#ECEFE9]"
            >
              <Pencil className="h-3.5 w-3.5 text-[#C2591A]" aria-hidden="true" />
              {parsel.id != null || parsel.ornekMi ? 'Yeni Tarla Çiz' : 'Sınırı Düzenle'}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-[13px] leading-relaxed text-[#58635A]">
              Haritada köşelere dokunup tarlanızı işaretleyin; büyüklüğü ve köy
              bilgisi otomatik hesaplanır.
            </p>
            <button
              type="button"
              onClick={onCizimeBasla}
              className="flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#C2591A] px-4 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#A64A13]"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Haritada Tarla Sınırını Çiz
            </button>
          </div>
        )}
      </div>

      {/* 2. Tarla Adı & Köy Seçimi */}
      <div className="space-y-4 rounded-xl border border-[#E0E4DA] bg-[#FFFFFF] p-4">
        <div>
          <label
            htmlFor="tarla-adi"
            className="font-display block text-sm font-semibold text-[#1C261D]"
          >
            Tarlanızın Adı
          </label>
          <input
            id="tarla-adi"
            type="text"
            enterKeyHint="done"
            onFocus={onInputFocus}
            value={parsel.parselAdi}
            onChange={(e) => onParselGuncelle({ parselAdi: e.target.value })}
            placeholder="Örn: Çardak Yolu Üstü Tarlam"
            className="mt-1.5 h-11 w-full rounded-lg border border-[#D4D9CE] bg-[#F5F6F3]/60 px-3.5 text-sm text-[#1C261D] placeholder:text-[#848E85] focus:border-[#1E4620] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>

        <div className="border-t border-[#ECEFE9] pt-4">
          <p className="font-display text-sm font-semibold text-[#1C261D]">Köy veya Mevki</p>
          <p className="mt-1 text-xs leading-snug text-[#58635A]">
            {cizimVarMi
              ? 'İklim bilgisi, çizdiğiniz sınırın konumuna göre alınır.'
              : 'Sınır çizmeden devam ederseniz seçili köyün iklim bilgisi kullanılır.'}
          </p>

          <div className="mt-2.5 grid grid-cols-2 gap-2">
            {LAPSEKI_BOLGELERI.map((b) => {
              const secili = (parsel.koyMahalle || 'Lapseki Merkez') === b.ad;
              return (
                <button
                  key={b.ad}
                  type="button"
                  aria-pressed={secili}
                  onClick={() => onParselGuncelle({ koyMahalle: b.ad })}
                  className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors ${
                    secili
                      ? 'border-[#1E4620] bg-[#ECF6EC] text-[#1E4620]'
                      : 'border-[#E0E4DA] bg-[#FFFFFF] text-[#1C261D] hover:bg-[#F5F6F3]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold">{b.ad}</p>
                    <p className="truncate text-[11px] text-[#58635A]">
                      {b.kisaAciklama}
                    </p>
                  </div>
                  {secili && (
                    <Check
                      className="h-4 w-4 shrink-0 text-[#1E4620]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}

            <button
              type="button"
              aria-pressed={parsel.koyMahalle === 'Diğer Lapseki Köyü'}
              onClick={() => onParselGuncelle({ koyMahalle: 'Diğer Lapseki Köyü' })}
              className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors ${
                parsel.koyMahalle === 'Diğer Lapseki Köyü'
                  ? 'border-[#1E4620] bg-[#ECF6EC] text-[#1E4620]'
                  : 'border-[#E0E4DA] bg-[#FFFFFF] text-[#1C261D] hover:bg-[#F5F6F3]'
              }`}
            >
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold">Diğer Köy</p>
                <p className="truncate text-[11px] text-[#58635A]">Lapseki Merkez referansı</p>
              </div>
              {parsel.koyMahalle === 'Diğer Lapseki Köyü' && (
                <Check
                  className="h-4 w-4 shrink-0 text-[#1E4620]"
                  aria-hidden="true"
                />
              )}
            </button>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onDevamEt}
        className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1E4620] px-5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#153317]"
      >
        <span>Devam Et: Toprak Bilgileri</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
      <details onToggle={e => setAcik(e.currentTarget.open)}>
        <summary className="cursor-pointer py-3 font-bold text-green-900">Tarım makineleri</summary>
        {acik && (
          <Suspense fallback={<p role="status">Yükleniyor…</p>}>
            <MakineKatalogu />
          </Suspense>
        )}
      </details>
    </div>
  );
}
