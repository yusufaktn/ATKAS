import { ChevronDown, Leaf } from 'lucide-react';
import { useId, useState } from 'react';
import { besinDongusuVerisiOlustur } from '../../engine/gubrelemeMotoru.ts';
import type { DegerlendirmeYanitiDto, ToprakAnaliziDto } from '../../types/tarim.ts';

interface BesinTakvimiProps {
  toprak: ToprakAnaliziDto;
  sonuc?: DegerlendirmeYanitiDto | null;
  haritaYuzenMod?: boolean;
}

const BESINLER = [
  { alan: 'azot', ad: 'Azot', aciklama: 'Yaprak ve sürgün gelişimini destekler.' },
  { alan: 'fosfor', ad: 'Fosfor', aciklama: 'Kök gelişimini destekler.' },
  { alan: 'potasyum', ad: 'Potasyum', aciklama: 'Meyve gelişimini destekler.' },
] as const;

export function BesinTakvimi({ toprak, sonuc, haritaYuzenMod = false }: BesinTakvimiProps) {
  const [acik, setAcik] = useState(false);
  const icerikId = useId();
  const { hedefUrun, eksikVeri, donemler } = besinDongusuVerisiOlustur(toprak, sonuc);

  return (
    <section className={haritaYuzenMod
      ? 'gis-panel pointer-events-auto w-full overflow-hidden rounded-2xl md:w-[270px] lg:w-[310px] xl:w-[344px]'
      : 'overflow-hidden rounded-xl border border-[#E0E4DA] bg-[#FFFFFF]'}
    >
      <button
        type="button"
        onClick={() => setAcik(!acik)}
        aria-expanded={acik}
        aria-controls={icerikId}
        className="flex min-h-[48px] w-full cursor-pointer items-center gap-2.5 px-3.5 py-2.5 text-left transition-colors hover:bg-[#F5F6F3] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#1E4620]"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ECF6EC] text-[#1E4620]">
          <Leaf className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="font-display block text-sm font-bold text-[#1C261D]">Bitki Besleme Takvimi</span>
          <span className="block text-xs text-[#58635A]">
            {hedefUrun ? `Ürün örneği: ${hedefUrun}` : 'Mevsime göre öne çıkan besinler'}
          </span>
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-[#58635A] ${acik ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      <div id={icerikId} hidden={!acik} className="border-t border-[#ECEFE9] px-3.5 py-3">
        <ol className="divide-y divide-[#ECEFE9]">
          {donemler.map((donem) => {
            const enYuksek = Math.max(donem.azot, donem.fosfor, donem.potasyum);
            const oneCikanlar = BESINLER.filter(({ alan }) => donem[alan] === enYuksek);

            return (
              <li key={donem.donem} className="py-2 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-display text-[13px] font-bold text-[#1C261D]">{donem.donem}</span>
                  <span className="rounded-md bg-[#ECF6EC] px-2 py-0.5 text-xs font-semibold text-[#1E4620]">
                    {oneCikanlar.map(({ ad }) => ad).join(' ve ')}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-snug text-[#434E45]">
                  {oneCikanlar.map(({ aciklama }) => aciklama).join(' ')}
                </p>
              </li>
            );
          })}
        </ol>
        <p className="mt-3 rounded-lg bg-[#F5F6F3] px-3 py-2 text-xs leading-relaxed text-[#434E45]">
          {eksikVeri ? 'Toprak tahlili girilmediği için genel bir takvim gösteriliyor. ' : ''}
          Gübre türünü ve miktarını toprak tahliline göre belirleyin.
        </p>
      </div>
    </section>
  );
}
