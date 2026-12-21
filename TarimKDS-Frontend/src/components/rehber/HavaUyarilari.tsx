import { useEffect, useState } from 'react';
import { IklimService } from '../../services/apiServices.ts';
import type { TahminSonucu } from '../../types/tarim.ts';

const mesajlar = {
  Eski: 'Tahmin güncel değil.',
  Eksik: 'Tahmin eksik. Uyarılar hesaplanmadı.',
  Ulasilamiyor: 'Tahmin servisine ulaşılamadı.',
};

export function HavaUyarilari({ lat, lng }: { lat: number; lng: number }) {
  const [deneme, setDeneme] = useState(0);
  const [sonuc, setSonuc] = useState<TahminSonucu>();
  useEffect(() => {
    if (!deneme) return;
    const istek = new AbortController();
    const sure = setTimeout(() => istek.abort(), 9000);
    IklimService.tahmin(lat, lng, istek.signal)
      .then(setSonuc)
      .catch(() => setSonuc({ durum: 'Ulasilamiyor', gunler: [] }))
      .finally(() => clearTimeout(sure));
    return () => {
      clearTimeout(sure);
      istek.abort();
    };
  }, [lat, lng, deneme]);

  return (
    <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-4">
      <h3 className="font-bold">7 günlük hava tahmini</h3>
      <button type="button" className="cursor-pointer rounded-lg bg-green-900 px-4 py-3 text-white"
        disabled={deneme > 0 && !sonuc} onClick={() => {
          setSonuc(undefined);
          setDeneme(n => n + 1);
        }}>
        {!deneme ? 'Tahmini getir' : sonuc ? 'Yenile' : 'Alınıyor…'}
      </button>
      {sonuc && sonuc.durum !== 'Guncel' && <p role="status">{mesajlar[sonuc.durum]}</p>}
      {sonuc?.durum === 'Guncel' && sonuc.gunler.map(g => (
        <div key={g.tarih} className="border-t border-stone-200 pt-2 text-sm">
          <strong>{g.tarih}</strong> · {g.enDusuk} / {g.enYuksek} °C
          <p>{g.yagisMm} mm yağış · Hamle {g.hamleKmh} km/sa · ET₀ {g.et0Mm} mm</p>
          <p className="font-medium text-amber-900">{g.uyarilar.join(' · ')}</p>
        </div>
      ))}
      <p className="text-sm">Open-Meteo · İstanbul saati · Konum, tahmin istendiğinde sağlayıcıya gönderilir.</p>
    </section>
  );
}
