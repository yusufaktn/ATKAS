import { useEffect, useState } from 'react';
import { kategoriler, makineler, makineAra, type Makine } from '../../data/makineler.ts';
import { fotografBul, kaynakAdresi } from '../../services/makineFotografi.ts';
import MakineCizimi from './MakineCizimi.tsx';
import './makineKatalogu.css';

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
          <img className="w-full rounded-lg" alt="Wikimedia Commons arama sonucu" src={sonuc.resim}
            onError={() => setSonuc(null)} />
          <figcaption>
            <a className="underline" href={sonuc.kaynak} target="_blank" rel="noreferrer">
              {sonuc.yazar} · {sonuc.lisans}
            </a>
          </figcaption>
        </>
      ) : <p role="status">{sonuc === null ? 'Fotoğraf bulunamadı.' : 'Fotoğraf aranıyor…'}</p>}
      <a className="underline" href={kaynakAdresi(terim)} target="_blank" rel="noreferrer">
        Wikimedia Commons üzerinde ara ↗
      </a>
    </figure>
  );
}

const adet = kategoriler.map(k => makineler.filter(m => m.kategori === k).length);

function MakineKarti({ makine: m }: { makine: Makine }) {
  const [foto, goster] = useState(false);
  return <article className="mk-kart">
    <MakineCizimi makine={m}/>
    {m.akis && <ol className="mk-akis" aria-label="Çalışma sırası">
      {m.akis.map(asama=><li key={asama}>{asama}</li>)}
    </ol>}
    <div className="mk-metin">
      <h4>{m.ad}</h4>
      <p>{m.amac}</p>
      <div className="mk-parca">{m.parca}</div>
      <p>{m.kullanim}</p>
      {m.ornek && <div className="mk-ornek"><b>Sahada ne anlama gelir?</b>{m.ornek}</div>}
      <div className="mk-foto">
        <button type="button" aria-expanded={foto} onClick={()=>goster(!foto)}>
          {foto?'Fotoğrafı kapat':'Temsili fotoğraf ara'} <span aria-hidden="true">{foto?'−':'+'}</span>
        </button>
        {foto && <Fotograf terim={m.ara}/>}
      </div>
    </div>
  </article>;
}

export default function MakineKatalogu() {
  const [sorgu, setSorgu] = useState('');
  const [kategori, sec] = useState('');
  const sonuc = makineAra(sorgu,kategori);
  function temizle() {
    sec('');
    setSorgu('');
  }
  return <div className="mk">
    <div className="mk-ust">
      <div>
        <h2>Makine rehberi</h2>
        <p>{kategoriler.length} kategori · {makineler.length} ekipman</p>
      </div>
      <input type="search" aria-label="Makine ara" placeholder="Makine veya kullanım amacı ara"
        value={sorgu} onChange={e=>setSorgu(e.target.value)}/>
    </div>
    <div className="mk-gruplar" role="group" aria-label="Makine kategorisi">
      {kategoriler.map((k,i)=><button type="button" key={k} aria-pressed={k===kategori}
        onClick={()=>sec(k===kategori?'':k)}>{k}<span>{adet[i]}</span></button>)}
    </div>
    <div className="mk-durum">
      <span role="status">{sonuc.length ? sonuc.length+' ekipman gösteriliyor' : 'Eşleşme yok. Başka bir ad veya kategori deneyin.'}</span>
      {(kategori||sorgu)&&<button type="button" onClick={temizle}>Tümünü göster</button>}
    </div>
    <div className="mk-bilgi">Çizimler çalışma ilkesini gösterir. Turuncu parçalar ve oklar hareketi, mavi çizgiler su veya veri akışını izlemeye yardımcı olur.</div>
    {kategoriler.map((k,i)=>{
      const grup=sonuc.filter(m=>m.kategori===k);
      if(!grup.length)return null;
      return <section key={k} className="mk-bolum">
        <div className="mk-baslik"><span>{String(i+1).padStart(2,'0')}</span><h3>{k}</h3>
          <a href="#ak-makineler">Kategoriler ↑</a>
        </div>
        {k==='Akıllı tarım' && <p>Çizimleri soldan sağa okuyun. 1, 2 ve 3 numaralı adımlar hangi verinin alındığını, nasıl işlendiğini ve makinenin ne yaptığını gösterir.</p>}
        <div className="mk-izgara">{grup.map(m=><MakineKarti key={m.id} makine={m}/>)}</div>
      </section>;
    })}
    <details className="mk-kaynak">
      <summary>Teknik kaynaklar ve görseller</summary>
      <p>Şemalar ATKAS için çizildi ve ölçekli değildir. İsteğe bağlı fotoğraflar Wikimedia Commons arama sonuçlarıdır. Model ve donanım farklı olabilir.</p>
      <a target="_blank" rel="noreferrer" href="https://tarimmakinalari.cu.edu.tr/storage/Serdar%20%C3%B6ztekin%20ders%20notu/Tarmek2%20hasat%20harman.pdf">Çukurova Üniversitesi · Hasat ve harman</a>
      <a target="_blank" rel="noreferrer" href="https://extension.psu.edu/planter-and-drill-maintenance">Penn State · Ekim düzenleri</a>
      <a target="_blank" rel="noreferrer" href="https://www.aef-online.org/aef-tour/">AEF · ISOBUS işlevleri</a>
      <a target="_blank" rel="noreferrer" href="https://extension.okstate.edu/fact-sheets/selecting-the-proper-gps-guidance-system-for-your-operation">Oklahoma State · GPS ve RTK</a>
      <a target="_blank" rel="noreferrer" href="https://www.deere.com/en-us/products-solutions/sprayers-and-applicators/see-spray-select/">John Deere · Kameralı püskürtme örneği</a>
      <a target="_blank" rel="noreferrer" href="https://extension.umn.edu/natural-resources/conservation/agricultural-soil-and-water/irrigation/soil-moisture-sensors-for-irrigation-scheduling">Minnesota Üniversitesi · Nem sensörleri</a>
    </details>
  </div>;
}