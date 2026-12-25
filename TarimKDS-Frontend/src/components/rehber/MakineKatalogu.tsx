import { useEffect, useState } from 'react';
import { makineler, makineAra } from '../../data/makineler.ts';
import { fotografBul, kaynakAdresi } from '../../services/makineFotografi.ts';

const kategoriler = [...new Set(makineler.map(m => m.kategori))];

function Fotograf({ terim }: { terim: string }) {
  const [sonuc, setSonuc] = useState<Awaited<ReturnType<typeof fotografBul>>>();
  useEffect(() => {
    const istek = new AbortController();
    const sure = setTimeout(() => istek.abort(), 8000);
    fotografBul(terim, istek.signal)
      .then(setSonuc)
      .catch(() => setSonuc(null))
      .finally(() => clearTimeout(sure));
    return () => {
      clearTimeout(sure);
      istek.abort();
    };
  }, [terim]);

  return (
    <figure className="mt-2 text-sm">
      {sonuc ? (
        <>
          <img className="w-full rounded-lg" alt="Temsili arama sonucu" src={sonuc.resim}
            onError={() => setSonuc(null)} />
          <figcaption>
            <a className="underline" href={sonuc.kaynak} target="_blank" rel="noreferrer">
              {sonuc.yazar} · {sonuc.lisans}
            </a>
          </figcaption>
        </>
      ) : <p role="status">{sonuc === null ? 'Fotoğraf bulunamadı.' : 'Aranıyor…'}</p>}
      <a className="underline" href={kaynakAdresi(terim)} target="_blank" rel="noreferrer">
        Wikimedia Commons üzerinde ara ↗
      </a>
    </figure>
  );
}

function MakineKarti({ makine }: { makine: typeof makineler[number] }) {
  const [terim, setTerim] = useState('');
  return (
    <article className="min-w-0 space-y-2 rounded-xl border border-green-900/15 bg-white p-4">
      <h3 className="text-lg font-bold">{makine.ad}</h3>
      <p className="text-sm text-green-800">{makine.turler}</p>
      <p>{makine.amac}</p>
      <p>{makine.kullanim}</p>
      <select aria-label={makine.ad + ' için temsili fotoğraf'} className="w-full rounded-lg border p-2"
        value={terim} onChange={e => setTerim(e.target.value)}>
        <option value="">Temsili fotoğraf ara</option>
        {makine.fotografAramalari.map((ad, i) => (
          <option key={ad} value={ad}>{makine.turler.split(', ')[i] ?? ad}</option>
        ))}
      </select>
      {terim && <Fotograf key={terim} terim={terim} />}
    </article>
  );
}

export default function MakineKatalogu() {
  const [sorgu, setSorgu] = useState('');
  const [kategori, setKategori] = useState('');
  const sonuc = makineAra(sorgu, kategori);
  return (
    <div className="mt-5 grid gap-4 sm:grid-cols-2">
      <input className="w-full rounded-lg border p-3" type="search" aria-label="Makine ara"
        placeholder="Makine veya kullanım amacı" value={sorgu} onChange={e => setSorgu(e.target.value)} />
      <select className="w-full rounded-lg border p-3" aria-label="Makine kategorisi"
        value={kategori} onChange={e => setKategori(e.target.value)}>
        <option value="">Tüm kategoriler</option>
        {kategoriler.map(ad => <option key={ad}>{ad}</option>)}
      </select>
      <p className="sm:col-span-2" role="status">{sonuc.length ? sonuc.length + ' makine' : 'Eşleşen makine yok.'}</p>
      <div className="grid gap-4 sm:col-span-2 sm:grid-cols-2 lg:grid-cols-3">
        {sonuc.map(m => <MakineKarti key={m.ad} makine={m} />)}
      </div>
    </div>
  );
}
