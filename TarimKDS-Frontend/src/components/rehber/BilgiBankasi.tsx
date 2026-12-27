import { useState } from 'react';
import { bilgiAra, bilgiler } from '../../data/bilgiBankasi.ts';

const kategoriler = {
  ilac: 'Bitki koruma ürünleri',
  tohum: 'Tohum',
  gubre: 'Gübre',
  hastalik: 'Hastalık',
  zararli: 'Zararlı',
  bitki_besleme: 'Bitki besleme',
};
const bitkiler = [...new Set(bilgiler.flatMap(b => b.bitkiler))].sort((a, b) => a.localeCompare(b, 'tr'));

export default function BilgiBankasi() {
  const [sorgu, setSorgu] = useState('');
  const [kategori, setKategori] = useState('');
  const [bitki, setBitki] = useState('');
  const sonuc = bilgiAra(sorgu, kategori, bitki);
  return (
    <div className="space-y-3">
      <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
        Arşiv bilgilerinin güncelliği doğrulanmadı. Uygulama öncesinde güncel ruhsatı ve etiketi uzmanla kontrol edin.
      </p>
      <input type="search" aria-label="Bilgi bankasında ara" value={sorgu}
        className="w-full rounded-lg border p-3" placeholder="Ürün, bitki veya kaynak"
        onChange={e => setSorgu(e.target.value)} />
      <select aria-label="Bilgi kategorisi" value={kategori} onChange={e => setKategori(e.target.value)}
        className="w-full rounded-lg border p-3">
        <option value="">Tüm kategoriler</option>
        {Object.entries(kategoriler).map(([id, ad]) => <option key={id} value={id}>{ad}</option>)}
      </select>
      <select aria-label="Bitki" value={bitki} onChange={e => setBitki(e.target.value)}
        className="w-full rounded-lg border p-3">
        <option value="">Tüm bitkiler</option>
        {bitkiler.map(ad => <option key={ad}>{ad}</option>)}
      </select>
      <p role="status">{sonuc.length ? sonuc.length + ' kayıt' : 'Eşleşen kayıt yok.'}</p>
      {sonuc.map(b => (
        <article key={b.ad} className="space-y-2 rounded-xl border border-green-900/15 bg-white p-4">
          <h3 className="text-lg font-bold">{b.ad}</h3>
          {b.bitkiler.length > 0 && <p>{b.bitkiler.join(', ')}</p>}
          {b.etkenMadde && <p>{b.firma} · {b.etkenMadde}</p>}
          {b.kategori !== 'ilac' && <p>{b.not}</p>}
          <a className="block underline" href={b.kaynakUrl} target="_blank" rel="noreferrer">{b.kaynak} ↗</a>
          {b.bkuUrl && (
            <a className="block underline" href={b.bkuUrl} target="_blank" rel="noreferrer">Bakanlık kaydı ↗</a>
          )}
        </article>
      ))}
    </div>
  );
}
