import { useEffect, useState } from 'react';
import { SinirService } from '../../services/apiServices.ts';
import type { SinirDurumu } from '../../types/tarim.ts';

const mesajlar: Record<SinirDurumu, string> = {
  Iceride: 'Çizimin tamamı Lapseki sınırı içinde.',
  Disarida: 'Çizim Lapseki dışına taşıyor. Kaydetmeden önce sınırı düzeltin.',
  Gecersiz: 'Geçersiz çizim. Köşeleri kontrol edin.',
  KatmanYok: 'Sınır katmanı yok. Çizim doğrulanmadı.',
  CizimYok: 'Henüz bir sınır çizilmedi.',
};

export function SinirBilgisi({ poligon }: { poligon: string }) {
  const [mesaj, setMesaj] = useState('Sınır kontrol ediliyor…');
  useEffect(() => {
    const istek = new AbortController();
    const sure = setTimeout(() => istek.abort(), 8000);
    SinirService.dogrula(poligon, istek.signal)
      .then(durum => setMesaj(mesajlar[durum] ?? 'Sınır doğrulanamadı.'))
      .catch(() => setMesaj('CBS servisine ulaşılamadı. Çizim doğrulanmadı.'))
      .finally(() => clearTimeout(sure));
    return () => {
      clearTimeout(sure);
      istek.abort();
    };
  }, [poligon]);
  return <p role="status" className="rounded-xl bg-stone-100 p-3">{mesaj}</p>;
}
