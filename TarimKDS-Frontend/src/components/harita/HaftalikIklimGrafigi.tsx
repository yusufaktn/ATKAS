import { ChevronDown, ChevronUp, CloudRain, Thermometer } from 'lucide-react';
import { useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { VARSAYILAN_HAFTALIK_TREND } from '../../engine/uygunlukMotoru.ts';
import type { HaftalikIklimNoktasi, IklimOzetiDto } from '../../types/tarim.ts';

interface HaftalikIklimGrafigiProps {
  bolgeAdi: string;
  iklim: IklimOzetiDto | null;
  yukleniyor?: boolean;
  mobilMod?: boolean;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    value?: number;
    dataKey?: string;
    payload?: HaftalikIklimNoktasi;
  }>;
}

function GrafikIpucu({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const veri = payload[0]?.payload;
  if (!veri) return null;

  return (
    <div className="rounded-lg border border-[#E0E4DA] bg-[#FFFFFF] px-3 py-2 text-xs shadow-md">
      <p className="font-display font-bold text-[#1C261D]">
        {veri.gun} · {veri.tarih}
      </p>
      <div className="font-metric mt-1 space-y-0.5">
        <p className="flex items-center justify-between gap-3 font-semibold text-[#C2591A]">
          <span>Sıcaklık</span>
          <span>{veri.sicaklik.toFixed(1)} °C</span>
        </p>
        <p className="flex items-center justify-between gap-3 font-semibold text-[#1E4620]">
          <span>Yağış</span>
          <span>{veri.yagis.toFixed(1)} mm</span>
        </p>
      </div>
    </div>
  );
}

export function HaftalikIklimGrafigi({
  bolgeAdi,
  iklim,
  yukleniyor = false,
  mobilMod = false,
}: HaftalikIklimGrafigiProps) {
  const [acik, setAcik] = useState(!mobilMod);
  const veri: HaftalikIklimNoktasi[] =
    iklim?.haftalikTrend && iklim.haftalikTrend.length > 0
      ? iklim.haftalikTrend
      : VARSAYILAN_HAFTALIK_TREND;

  const ortSicaklik =
    veri.reduce((acc, item) => acc + item.sicaklik, 0) / Math.max(1, veri.length);
  const toplamYagis = veri.reduce((acc, item) => acc + item.yagis, 0);

  return (
    <div
      className={`gis-panel pointer-events-auto overflow-hidden rounded-2xl transition-opacity duration-150 ${
        mobilMod ? 'w-full' : 'w-[270px] lg:w-[310px] xl:w-[344px]'
      }`}
    >
      <button
        type="button"
        onClick={() => setAcik((v) => !v)}
        aria-expanded={acik}
        className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-[#F5F6F3]"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-display truncate text-[13px] font-bold text-[#1C261D]">
              Haftalık İklim
            </span>
            <span aria-hidden="true" className="text-[#848E85]">
              ·
            </span>
            <span className="truncate text-xs font-semibold text-[#C2591A]">
              {bolgeAdi}
            </span>
          </div>
          <p className="font-metric mt-0.5 text-xs text-[#58635A]">
            {yukleniyor
              ? 'Veri güncelleniyor...'
              : `Ort. ${ortSicaklik.toFixed(1)} °C · Toplam ${toplamYagis.toFixed(1)} mm`}
          </p>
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
        <div className="border-t border-[#ECEFE9] px-3 pt-2.5 pb-3">
          <div className="mb-1.5 flex items-center justify-between px-1 text-[11px] font-medium text-[#58635A]">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-3 bg-[#C2591A]" />
              <Thermometer className="h-3 w-3 text-[#C2591A]" aria-hidden="true" />
              Sıcaklık (°C)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-3 bg-[#1E4620]" />
              <CloudRain className="h-3 w-3 text-[#1E4620]" aria-hidden="true" />
              Yağış (mm)
            </span>
          </div>

          <div className="h-[132px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={veri}
                margin={{ top: 6, right: 2, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  stroke="#ECEFE9"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="gun"
                  tick={{ fill: '#58635A', fontSize: 11 }}
                  axisLine={{ stroke: '#E0E4DA' }}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="temp"
                  tick={{ fill: '#C2591A', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={36}
                  domain={['dataMin - 2', 'dataMax + 2']}
                  tickFormatter={(v: number) => `${Math.round(v)}°`}
                />
                <YAxis
                  yAxisId="rain"
                  orientation="right"
                  tick={{ fill: '#1E4620', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={32}
                  domain={[0, 'dataMax + 4']}
                  tickFormatter={(v: number) => `${Math.round(v)}`}
                />
                <Tooltip content={<GrafikIpucu />} />
                <Line
                  yAxisId="temp"
                  type="monotone"
                  dataKey="sicaklik"
                  stroke="#C2591A"
                  strokeWidth={2.2}
                  dot={{ r: 2.8, fill: '#FFFFFF', stroke: '#C2591A', strokeWidth: 1.8 }}
                  activeDot={{ r: 4, fill: '#C2591A' }}
                />
                <Line
                  yAxisId="rain"
                  type="monotone"
                  dataKey="yagis"
                  stroke="#1E4620"
                  strokeWidth={1.8}
                  strokeDasharray="4 3"
                  dot={{ r: 2.2, fill: '#FFFFFF', stroke: '#1E4620', strokeWidth: 1.6 }}
                  activeDot={{ r: 3.8, fill: '#1E4620' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
