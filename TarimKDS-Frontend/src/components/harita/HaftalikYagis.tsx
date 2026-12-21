import { ChevronDown, CloudRain } from 'lucide-react';
import { useId, useState } from 'react';
import { VARSAYILAN_HAFTALIK_TREND } from '../../engine/uygunlukMotoru.ts';
import type { IklimOzetiDto } from '../../types/tarim.ts';

interface HaftalikYagisProps {
  iklim: IklimOzetiDto | null;
  yukleniyor?: boolean;
  mobilMod?: boolean;
}

const sayiBicimi = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 });

export function HaftalikYagis({ iklim, yukleniyor = false, mobilMod = false }: HaftalikYagisProps) {
  const [acik, setAcik] = useState(!mobilMod);
  const icerikId = useId();
  const gunler = iklim?.haftalikTrend ?? [];
  // Günlük veri gelmediğinde API ve istemci aynı Lapseki örnek haftasını kullanır.
  const ornekHafta = gunler.length === VARSAYILAN_HAFTALIK_TREND.length && gunler.every((gun, sira) => {
    const ornek = VARSAYILAN_HAFTALIK_TREND[sira];
    return gun.tarih === ornek.tarih && gun.yagis === ornek.yagis && gun.sicaklik === ornek.sicaklik;
  });
  const toplamYagis = gunler.reduce((toplam, gun) => toplam + gun.yagis, 0);
  const enYuksekYagis = Math.max(0, ...gunler.map(({ yagis }) => yagis));
  const ilkTarih = gunler[0]?.tarih;
  const sonTarih = gunler.at(-1)?.tarih;
  const donem = ornekHafta ? 'Lapseki örnek verisi' : ilkTarih === sonTarih ? ilkTarih : `${ilkTarih} – ${sonTarih}`;

  return (
    <section className={`gis-panel pointer-events-auto overflow-hidden rounded-2xl ${
      mobilMod ? 'w-full' : 'w-[270px] lg:w-[310px] xl:w-[344px]'
    }`}>
      <button
        type="button"
        onClick={() => setAcik(!acik)}
        aria-expanded={acik}
        aria-controls={icerikId}
        className="flex min-h-[48px] w-full cursor-pointer items-center gap-2.5 px-3.5 py-2.5 text-left transition-colors hover:bg-[#F5F6F3] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#1E4620]"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF3FA] text-[#285D83]">
          <CloudRain className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="font-display block text-sm font-bold text-[#1C261D]">Haftalık Yağış</span>
          <span className="block text-xs text-[#58635A]">
            {yukleniyor ? 'Yağış bilgisi alınıyor…' : gunler.length === 0 ? 'Günlük yağış bilgisi yok' : donem}
          </span>
        </span>
        {!yukleniyor && gunler.length > 0 && (
          <span className="shrink-0 text-right">
            <span className="block text-[11px] text-[#58635A]">Toplam yağış</span>
            <span className="font-metric block whitespace-nowrap text-sm font-bold text-[#285D83]">
              {sayiBicimi.format(toplamYagis)} mm
            </span>
          </span>
        )}
        <ChevronDown className={`h-4 w-4 shrink-0 text-[#58635A] ${acik ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      <div id={icerikId} hidden={!acik} className="border-t border-[#ECEFE9] px-3.5 py-2.5">
        {yukleniyor ? (
          <p role="status" className="text-xs text-[#58635A]">Günlük değerler yükleniyor.</p>
        ) : gunler.length === 0 ? (
          <p className="text-xs text-[#58635A]">Bu konum için günlük değerler henüz alınamadı.</p>
        ) : (
          <>
            <table className="w-full table-fixed text-xs">
              <caption className="sr-only">Gün gün yağış ve ortalama sıcaklık</caption>
              <thead className="text-[#58635A]">
                <tr>
                  <th scope="col" className="w-[33%] pb-1 text-left font-medium">Gün</th>
                  <th scope="col" className="pb-1 pr-2 text-left font-medium">Yağış</th>
                  <th scope="col" className="w-[27%] pb-1 text-right font-medium">Sıcaklık</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEFE9]">
                {gunler.map((gun) => (
                  <tr key={`${gun.gun}-${gun.tarih}`}>
                    <th scope="row" className="py-1.5 text-left font-medium text-[#1C261D]">
                      {gun.tarih}{' '}
                      <span className="text-[11px] font-normal text-[#58635A]">{gun.gun}</span>
                    </th>
                    <td className="py-1.5 pr-2">
                      {gun.yagis > 0 ? (
                        <>
                          <span className="font-metric font-semibold text-[#285D83]">{sayiBicimi.format(gun.yagis)} mm</span>
                          <div aria-hidden="true" className="mt-1 h-1 rounded-full bg-[#EAF3FA]">
                            <div className="h-full rounded-full bg-[#477EA6]" style={{ width: `${gun.yagis / enYuksekYagis * 100}%` }} />
                          </div>
                        </>
                      ) : <span className="text-[#58635A]">Yağış yok</span>}
                    </td>
                    <td className="font-metric whitespace-nowrap py-1.5 text-right text-[#434E45]">
                      {sayiBicimi.format(gun.sicaklik)} °C
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 rounded-lg bg-[#EAF3FA] px-2.5 py-1.5 text-xs leading-snug text-[#285D83]">
              1 mm yağış, metrekareye 1 litre su demektir.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
