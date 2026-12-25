import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { tarlaDefteri } from '../../services/apiServices.ts';
import type { DefterIstegi, DefterOzeti } from '../../types/tarim.ts';

const para = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' });
const alan = 'block w-full rounded-lg border border-stone-300 bg-white p-2';

export function TarlaDefteri({ parselId }: { parselId: number }) {
  const [acik, setAcik] = useState(false);
  const [yil, setYil] = useState(new Date().getFullYear());

  return (
    <details className="rounded-xl border border-stone-200 bg-white p-4" onToggle={e => setAcik(e.currentTarget.open)}>
      <summary className="cursor-pointer font-bold">Tarla defteri</summary>
      <div className="my-3 flex justify-between">
        <button type="button" disabled={yil <= 1000} onClick={() => setYil(yil - 1)}>← Önceki yıl</button>
        <strong>{yil}</strong>
        <button type="button" disabled={yil >= 9999} onClick={() => setYil(yil + 1)}>Sonraki yıl →</button>
      </div>
      {acik && <SezonDefteri key={yil} parselId={parselId} yil={yil} />}
    </details>
  );
}

export function SezonDefteri({ parselId, yil }: { parselId: number; yil: number }) {
  const servis = useMemo(() => tarlaDefteri(parselId, yil), [parselId, yil]);
  const [ozet, setOzet] = useState<DefterOzeti>();
  const [hata, setHata] = useState('');
  const [surum, setSurum] = useState(0);
  const [bekliyor, setBekliyor] = useState(false);
  const [tur, setTur] = useState<DefterIstegi['tur']>('gider');

  useEffect(() => {
    const kontrol = new AbortController();
    servis.listele(kontrol.signal)
      .then(veri => { if (!kontrol.signal.aborted) setOzet(veri); })
      .catch(e => { if (!kontrol.signal.aborted) setHata(e.message); });
    return () => kontrol.abort();
  }, [servis, surum]);

  function yenile() {
    setHata('');
    setOzet(undefined);
    setSurum(n => n + 1);
  }

  async function uygula(islem: () => Promise<void>) {
    if (bekliyor) return;
    setBekliyor(true);
    setHata('');
    try {
      await islem();
      yenile();
    } catch (e) {
      setHata(e instanceof Error ? e.message : 'İşlem tamamlanamadı.');
    } finally {
      setBekliyor(false);
    }
  }

  function ekle(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const veri = new FormData(e.currentTarget);
    void uygula(() => servis.ekle({
      tur,
      tarih: String(veri.get('tarih')),
      kategori: String(veri.get('kategori')),
      miktar: Number(veri.get('miktar')),
      birim: tur === 'hasat' ? 'kg' : String(veri.get('birim')),
      birimFiyati: tur === 'hasat' ? null : Number(veri.get('fiyat')),
      not: String(veri.get('not') ?? ''),
    }));
  }

  return (
    <div className="space-y-3">
      {hata && <p role="alert">{hata}</p>}
      {!ozet && !hata && <p role="status">Defter okunuyor…</p>}
      <button className="underline" type="button" disabled={bekliyor} onClick={yenile}>Kayıtları yenile</button>
      {ozet && (
        <>
          <p>Gelir {para.format(ozet.gelir)} · Gider {para.format(ozet.gider)} · Hasat {ozet.hasatKg} kg</p>
          <form onSubmit={ekle}>
            <fieldset className="space-y-2" disabled={bekliyor}>
              <label className="block">İşlem
                <select className={alan} value={tur} onChange={e => setTur(e.target.value as DefterIstegi['tur'])}>
                  <option value="gider">Gider</option>
                  <option value="gelir">Gelir</option>
                  <option value="hasat">Hasat</option>
                </select>
              </label>
              <label className="block">Tarih
                <input className={alan} required type="date" name="tarih" min={yil + '-01-01'} max={yil + '-12-31'} />
              </label>
              <label className="block">Kategori veya ürün
                <input className={alan} required name="kategori" maxLength={80} />
              </label>
              <label className="block">Miktar {tur === 'hasat' && '(kg)'}
                <input className={alan} name="miktar" required type="number" min="0.001" step="0.001" max="100000000" />
              </label>
              {tur !== 'hasat' && (
                <>
                  <label className="block">Birim
                    <select className={alan} name="birim">
                      {['kg', 'litre', 'adet', 'dönüm', 'saat', 'toplam'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <label className="block">Birim fiyatı (TL)
                    <input className={alan} name="fiyat" required type="number" min="0.01" step="0.01" max="100000000" />
                  </label>
                </>
              )}
              <label className="block">Not<input className={alan} name="not" maxLength={300} /></label>
              <button type="submit" className="rounded-lg bg-green-900 px-4 py-3 text-white">Kayıt ekle</button>
            </fieldset>
          </form>
          {!ozet.kayitlar.length && <p>Bu yıl için kayıt yok.</p>}
          {ozet.kayitlar.map(k => (
            <article key={k.id} className="border-t border-stone-200 pt-3 text-sm break-words">
              <strong>{k.tarih} · {k.tur} · {k.kategori}</strong>
              <p>{k.miktar} {k.birim} {k.tutar != null && '· ' + para.format(k.tutar)}</p>
              <p>{k.not}</p>
              <button className="text-red-800 underline" type="button" disabled={bekliyor} onClick={() => {
                if (window.confirm(k.kategori + ' kaydı silinsin mi?')) void uygula(() => servis.sil(k.id));
              }}>Kaydı sil</button>
            </article>
          ))}
        </>
      )}
    </div>
  );
}
