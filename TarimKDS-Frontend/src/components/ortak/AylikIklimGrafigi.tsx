import { useState } from 'react';
import type { IklimOzetiDto } from '../../types/tarim.ts';
import './aylikIklim.css';

const aylar = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const sayi = (n: number) => n.toLocaleString('tr-TR', { maximumFractionDigits: 1 });
const seriler = [
  { alan: 'yagisMm', ad: 'Aylık yağış', birim: 'mm', renk: '#176ca0', zirve: 'En yağışlı' },
  { alan: 'sicaklik', ad: 'Ortalama sıcaklık', birim: '°C', renk: '#b64b19', zirve: 'En sıcak' },
  { alan: 'donluGun', ad: 'Donlu gün', birim: 'gün', renk: '#6450ae', zirve: 'En çok don' },
] as const;

export function AylikIklimGrafigi({ iklim, konum }: { iklim: IklimOzetiDto; konum: string }) {
  const [secim, sec] = useState(new Date().getMonth());
  const veri = iklim.aylikOrtalamalar;
  if (!veri || veri.length !== 12) return (
    <div className="iklim-kart" role="status">
      {konum} için aylık arşiv alınamadı. Yıllık değerler Lapseki bölgesel referansıdır.
    </div>
  );
  const donAylari = aylar.filter((_, i) => veri[i].donluGun > 0);
  return (
    <div className="iklim-kart" role="group" aria-label="Parselin aylık iklimi">
      <strong style={{fontSize: 16}}>Aylık iklim · {konum}</strong>
      <div>Open-Meteo · {iklim.donemAciklamasi}</div>
      <div className="iklim-yil">
        <span>Yıllık yağış <b>{sayi(iklim.yillikToplamYagisMm)} mm</b></span>
        <span>Ort. sıcaklık <b>{sayi(iklim.yillikOrtalamaSicaklik)} °C</b></span>
        <span>Mart–nisan don riski <b>{iklim.donRiski}</b></span>
      </div>
      <div className="iklim-seriler">
        {seriler.map(({ alan, ad, birim, renk, zirve }) => {
          const degerler = veri.map(v => v[alan]);
          const tepe = Math.max(...degerler);
          const taban = Math.min(0, ...degerler);
          const aralik = Math.max(0, tepe) - taban || 1;
          const y = (n: number) => 86 - 78 * (n - taban) / aralik;
          const enYuksek = aylar.filter((_, i) => degerler[i] === tepe);
          return <div key={alan} className="iklim-seri">
            <div className="iklim-baslik">
              <b>{ad}</b>
              <strong style={{color: renk}}>{aylar[secim]} · {sayi(degerler[secim])} {birim}</strong>
            </div>
            <svg viewBox="0 0 288 110" width="100%" aria-hidden="true" style={{cursor: 'pointer'}}
              onClick={e => {
                const kutu = e.currentTarget.getBoundingClientRect();
                sec(Math.max(0, Math.min(11, Math.floor(12 * (e.clientX - kutu.left) / kutu.width))));
              }}>
              <rect x={24 * secim} width="24" height="109" rx="5" fill={renk} opacity=".1"/>
              {[8,47,86].map(h => <path key={h} d={`M0 ${h}H288`} stroke="#e4eae7" strokeDasharray="3 3"/>)}
              <path d={`M0 ${y(0)}H288`} stroke="#aebfb8"/>
              {alan === 'sicaklik' && <polyline fill="none" stroke={renk} strokeWidth="2.5"
                points={degerler.map((v,i) => `${i*24+12},${y(v)}`).join(' ')} />}
              {degerler.map((v,i) => <g key={i}>
                {alan === 'sicaklik'
                  ? <circle cx={i*24+12} cy={y(v)} r={i===secim ? 5 : 3} fill={renk}/>
                  : <rect x={i*24+5} y={y(v)} width="14" height={y(0)-y(v)} rx="3"
                      fill={renk} opacity={v===tepe || i===secim ? 1 : .55}/>}
                <text x={i*24+12} y="102" textAnchor="middle" fontSize="10" fill="#324e43"
                  fontWeight={i===secim ? 800 : 500}>{aylar[i].slice(0,3)}</text>
              </g>)}
            </svg>
            <div>{enYuksek.length===12 ? 'Her ay' : zirve + ' · ' + enYuksek.join(', ')} <b>({sayi(tepe)} {birim})</b></div>
          </div>;
        })}
      </div>
      <div className="iklim-sec">
        <span>Ayı incele</span>
        <input type="range" aria-label="Grafiklerde gösterilen ay" aria-valuetext={aylar[secim]}
          min="0" max="11" value={secim} onChange={e=>sec(Number(e.target.value))}/>
        <b>{aylar[secim]}</b>
      </div>
      <div><b>{donAylari.length ? 'Don görülen aylar · ' + donAylari.join(', ') : 'Bu dönemde don görülmedi.'}</b></div>
      <div>Donlu gün sayısı, en düşük sıcaklığın 0 °C veya altına indiği günlerin beş yıllık aylık ortalamasıdır. Geçmiş değerler bu yılın tahminini göstermez.</div>
    </div>
  );
}
