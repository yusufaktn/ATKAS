import { tarlaKodu } from '../../engine/tarlaIkizi.ts';
import { alanMetni } from '../../utils/haritaGeometri.ts';
import { ArrowUpRight, Trash2, X } from 'lucide-react';
import type { ParselDto } from '../../types/tarim.ts';

interface KayitliTarlalarCekmecesiProps {
  acik: boolean;
  parseller: ParselDto[];
  seciliParselId?: number;
  onKapat: () => void;
  onParselSec: (parsel: ParselDto) => void;
  onParselSil: (id: number) => void;
}

export function KayitliTarlalarCekmecesi({
  acik,
  parseller,
  seciliParselId,
  onKapat,
  onParselSec,
  onParselSil,
}: KayitliTarlalarCekmecesiProps) {
  if (!acik) return null;

  return (
    <div
      className="fixed inset-0 z-[1100] flex justify-end bg-[#1C261D]/30 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cekmece-baslik"
      onClick={onKapat}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-[#E0E4DA] bg-[#F5F6F3] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E0E4DA] bg-[#FFFFFF] px-5 py-4">
          <div>
            <h2
              id="cekmece-baslik"
              className="font-display text-lg font-bold text-[#1C261D]"
            >
              Kayıtlı Tarlalarım
            </h2>
            <p className="mt-0.5 text-xs text-[#58635A]">
              Lapseki pilot parselleri ve kaydettiğiniz tarlalar
            </p>
          </div>
          <button
            type="button"
            onClick={onKapat}
            aria-label="Kayıtlı tarlalar penceresini kapat"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E0E4DA] bg-[#F5F6F3] text-[#1C261D] transition-colors hover:bg-[#ECEFE9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="field-scroll flex-1 space-y-2.5 overflow-y-auto overscroll-y-contain p-4">
          {parseller.length === 0 ? (
            <div className="rounded-xl border border-[#E0E4DA] bg-[#FFFFFF] p-8 text-center">
              <p className="font-display text-sm font-bold text-[#1C261D]">
                Henüz kayıtlı tarlanız yok.
              </p>
              <p className="mt-1 text-xs text-[#58635A]">
                Harita üzerinde sınır çizip sonuçları aldıktan sonra tarlanızı buraya
                kaydedebilirsiniz.
              </p>
            </div>
          ) : (
            parseller.map((parsel) => {
              const secili = parsel.id === seciliParselId;
              const tahlilVar =
                parsel.toprak &&
                !parsel.toprak.tahlilYok &&
                (parsel.toprak.phDegeri !== null ||
                  parsel.toprak.toprakTeksturu !== null);

              return (
                <div
                  key={parsel.id ?? parsel.parselAdi}
                  className={`rounded-xl border p-4 transition-colors ${
                    secili
                      ? 'border-[#1E4620] bg-[#ECF6EC]/65'
                      : 'border-[#E0E4DA] bg-[#FFFFFF]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-base font-bold text-[#1C261D]">
                        {parsel.parselAdi}
                      </h3>
                      {!parsel.ornekMi && <p className="break-words text-xs font-bold text-green-800">
                        {tarlaKodu(parsel.id)}{parsel.toprak?.ekiliUrun && ' · '+parsel.toprak.ekiliUrun}
                      </p>}
                      <p className="mt-0.5 text-xs font-medium text-[#58635A]">
                        {parsel.koyMahalle || 'Lapseki'}
                        {typeof parsel.alanDekar === 'number'
                          ? ` · ${alanMetni(parsel.alanDekar)}`
                          : ''}
                        {parsel.ornekMi ? ' · Örnek Tarla' : ''}
                      </p>

                      <p className="mt-2 text-xs text-[#434E45]">
                        {tahlilVar ? (
                          <>
                            pH{' '}
                            <strong className="font-metric text-[#1C261D]">
                              {parsel.toprak?.phDegeri ?? '—'}
                            </strong>{' '}
                            · Org. Madde{' '}
                            <strong className="font-metric text-[#1C261D]">
                              {parsel.toprak?.organikMaddeYuzdesi
                                ? `%${parsel.toprak.organikMaddeYuzdesi}`
                                : '—'}
                            </strong>{' '}
                            · {parsel.toprak?.toprakTeksturu || '—'}
                          </>
                        ) : (
                          'Toprak tahlili girilmemiş'
                        )}
                      </p>
                    </div>

                    {!parsel.ornekMi && typeof parsel.id === 'number' && (
                      <button
                        type="button"
                        onClick={() => onParselSil(parsel.id!)}
                        aria-label={`${parsel.parselAdi} kaydını sil`}
                        className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#9E2A1F] transition-colors hover:bg-[#FDF0EE]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => {
                        onParselSec(parsel);
                        onKapat();
                      }}
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#1E4620] px-3.5 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#153317]"
                    >
                      <span>Tarla dijital ikizini aç</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
