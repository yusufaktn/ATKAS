import { ChevronDown, ChevronUp, Leaf } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  besinDongusuVerisiOlustur,
  type BesinDongusuNoktasi,
} from '../../engine/gubrelemeMotoru.ts';
import type { DegerlendirmeYanitiDto, ToprakAnaliziDto } from '../../types/tarim.ts';

interface BesinDongusuGrafigiProps {
  toprak: ToprakAnaliziDto;
  sonuc?: DegerlendirmeYanitiDto | null;
  varsayilanAcik?: boolean;
  haritaYuzenMod?: boolean;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload?: BesinDongusuNoktasi;
  }>;
}

function BesinIpucu({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const veri = payload[0]?.payload;
  if (!veri) return null;

  return (
    <div className="max-w-[220px] rounded-xl border border-[#E0E4DA] bg-[#FFFFFF] px-3 py-2.5 text-xs shadow-lg">
      <p className="font-display font-bold text-[#1C261D]">{veri.donem}</p>
      <div className="font-metric mt-1.5 space-y-1">
        <p className="flex items-center justify-between gap-4 font-semibold text-[#1E4620]">
          <span>Azot (N)</span>
          <span>%{veri.azot}</span>
        </p>
        <p className="flex items-center justify-between gap-4 font-semibold text-[#C2591A]">
          <span>Fosfor (P)</span>
          <span>%{veri.fosfor}</span>
        </p>
        <p className="flex items-center justify-between gap-4 font-semibold text-[#2B5B84]">
          <span>Potasyum (K)</span>
          <span>%{veri.potasyum}</span>
        </p>
      </div>
      <p className="mt-1.5 border-t border-[#ECEFE9] pt-1.5 text-[11px] leading-snug text-[#58635A]">
        {veri.odakNotu}
      </p>
    </div>
  );
}

export function BesinDongusuGrafigi({
  toprak,
  sonuc,
  varsayilanAcik = false,
  haritaYuzenMod = false,
}: BesinDongusuGrafigiProps) {
  const [acik, setAcik] = useState(varsayilanAcik);
  const gid = useId().replace(/:/g, '');
  const azotId = `azot-${gid}`;
  const fosforId = `fosfor-${gid}`;
  const potasyumId = `potasyum-${gid}`;

  const besinVerisi = useMemo(
    () => besinDongusuVerisiOlustur(toprak, sonuc),
    [toprak, sonuc]
  );

  const kapsayiciSinif = haritaYuzenMod
    ? 'gis-panel pointer-events-auto w-full overflow-hidden rounded-2xl transition-all duration-150 md:w-[270px] lg:w-[310px] xl:w-[344px]'
    : 'overflow-hidden rounded-xl border border-[#E0E4DA] bg-[#FFFFFF]';

  return (
    <div className={kapsayiciSinif}>
      <button
        type="button"
        onClick={() => setAcik((v) => !v)}
        aria-expanded={acik}
        className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-[#F5F6F3]"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#ECF6EC] text-[#1E4620]">
            <Leaf className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-display truncate text-[13px] font-bold text-[#1C261D]">
                Besin Döngüsü
              </span>
              <span aria-hidden="true" className="text-[#848E85]">
                ·
              </span>
              <span className="truncate text-xs font-semibold text-[#1E4620]">
                {besinVerisi.hedefUrun}
              </span>
            </div>
            <p className="truncate text-[11px] text-[#58635A]">
              {acik
                ? 'Dönemsel N-P-K gübreleme yoğunluğu'
                : 'Dönemsel gübreleme grafiğini aç'}
            </p>
          </div>
        </div>

        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#58635A]">
          {acik ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
        </span>
      </button>

      {acik && (
        <div className="border-t border-[#ECEFE9] px-3.5 pt-3 pb-3.5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 text-[#1E4620]">
              <span className="inline-block h-2 w-2 rounded-full bg-[#1E4620]" />
              Azot (N)
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#C2591A]">
              <span className="inline-block h-2 w-2 rounded-full bg-[#C2591A]" />
              Fosfor (P)
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#2B5B84]">
              <span className="inline-block h-2 w-2 rounded-full bg-[#2B5B84]" />
              Potasyum (K)
            </span>
          </div>

          <div className="h-[156px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={besinVerisi.donemler}
                margin={{ top: 6, right: 6, left: -22, bottom: 0 }}
              >
                <defs>
                  <linearGradient id={azotId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1E4620" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#1E4620" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id={fosforId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C2591A" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#C2591A" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id={potasyumId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2B5B84" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#2B5B84" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="#ECEFE9"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="kisaEtiket"
                  tick={{ fill: '#58635A', fontSize: 11 }}
                  axisLine={{ stroke: '#E0E4DA' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#58635A', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `%${v}`}
                />
                <Tooltip content={<BesinIpucu />} />
                <Area
                  type="monotone"
                  dataKey="azot"
                  stroke="#1E4620"
                  strokeWidth={2}
                  fill={`url(#${azotId})`}
                  dot={{ r: 2.5, fill: '#FFFFFF', stroke: '#1E4620', strokeWidth: 1.8 }}
                  activeDot={{ r: 4, fill: '#1E4620' }}
                />
                <Area
                  type="monotone"
                  dataKey="fosfor"
                  stroke="#C2591A"
                  strokeWidth={2}
                  fill={`url(#${fosforId})`}
                  dot={{ r: 2.5, fill: '#FFFFFF', stroke: '#C2591A', strokeWidth: 1.8 }}
                  activeDot={{ r: 4, fill: '#C2591A' }}
                />
                <Area
                  type="monotone"
                  dataKey="potasyum"
                  stroke="#2B5B84"
                  strokeWidth={2}
                  fill={`url(#${potasyumId})`}
                  dot={{ r: 2.5, fill: '#FFFFFF', stroke: '#2B5B84', strokeWidth: 1.8 }}
                  activeDot={{ r: 4, fill: '#2B5B84' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <p className="mt-2.5 rounded-lg bg-[#F5F6F3] px-3 py-2 text-[11.5px] leading-relaxed text-[#434E45]">
            {besinVerisi.ozetNotu}
          </p>
        </div>
      )}
    </div>
  );
}
