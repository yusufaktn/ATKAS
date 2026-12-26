import { useRef, useState } from 'react';
import { kategoriler, makineler, makineAra, type Makine } from '../../data/makineler.ts';
import MakineCizimi from './MakineCizimi.tsx';
import './makineKatalogu.css';

const sayfalar = import.meta.glob<string>('../../data/makine-gorselleri/*.jpg', {
  eager: true, query: '?url', import: 'default'
});

// Her dosyada iki sütun ve üç satır var. Kenarlardan küçük bir pay bırak.
function Gorsel({ makine, hata }: { makine: Makine; hata: () => void }) {
  const [dosya, hucre] = makine.gorsel;
  return <span className="mk-gorsel">
    <img loading="lazy" decoding="async" alt={makine.ad + ' · Temsili görsel'}
      src={sayfalar['../../data/makine-gorselleri/'+dosya+'.jpg']}
      style={{left: (-1-102*(hucre%2))+'%', top: (-1-102*Math.floor(hucre/2))+'%'}}
      onError={hata}/>
  </span>;
}

const adet = kategoriler.map(k => makineler.filter(m => m.kategori === k).length);

function MakineKarti({ makine: m }: { makine: Makine }) {
  const [sema, setSema] = useState(false);
  const [hata, setHata] = useState(false);
  const pencere = useRef<HTMLDialogElement>(null);
  const gorsel = <Gorsel makine={m} hata={()=>setHata(true)}/>;
  return <article className="mk-kart">
    {sema || hata ? <MakineCizimi makine={m}/> :
      <button className="mk-buyut" type="button" aria-label={m.ad + ' görselini büyüt'}
        onClick={()=>pencere.current?.showModal()}>
        {gorsel}
        <span className="mk-etiket">Büyüt ↗</span>
      </button>}
    <dialog ref={pencere} className="mk-modal" aria-label={m.ad}>
      <form method="dialog"><strong>{m.ad}</strong><button type="submit">Kapat ×</button></form>
      {gorsel}
      <p>Yapay zekâ ile hazırlanmış temsili görsel</p>
    </dialog>
    {m.akis && <ol className="mk-akis" aria-label="Çalışma sırası">
      {m.akis.map(asama=><li key={asama}>{asama}</li>)}
    </ol>}
    <div className="mk-metin">
      <h4>{m.ad}</h4>
      <p>{m.amac}</p>
      <div className="mk-parca">{m.parca}</div>
      <p>{m.kullanim}</p>
      {m.ornek && <div className="mk-ornek"><b>Sahada ne anlama gelir?</b>{m.ornek}</div>}
      {!hata && <div className="mk-foto">
        <button type="button" onClick={()=>setSema(!sema)}>
          {sema?'Makine görselini göster':'Teknik çizimi göster'}
        </button>
      </div>}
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
        <p>{kategoriler.length} kategori · {makineler.length} ekipman · Görseller yapay zekâ ile hazırlanmıştır.</p>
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
      <p>Şemalar ATKAS için çizildi ve ölçekli değildir. Görseller temsilidir. Belirli bir marka veya modeli göstermez.</p>
      <a target="_blank" rel="noreferrer" href="https://tarimmakinalari.cu.edu.tr/storage/Serdar%20%C3%B6ztekin%20ders%20notu/Tarmek2%20hasat%20harman.pdf">Çukurova Üniversitesi · Hasat ve harman</a>
      <a target="_blank" rel="noreferrer" href="https://extension.psu.edu/planter-and-drill-maintenance">Penn State · Ekim düzenleri</a>
      <a target="_blank" rel="noreferrer" href="https://www.aef-online.org/aef-tour/">AEF · ISOBUS işlevleri</a>
      <a target="_blank" rel="noreferrer" href="https://extension.okstate.edu/fact-sheets/selecting-the-proper-gps-guidance-system-for-your-operation">Oklahoma State · GPS ve RTK</a>
      <a target="_blank" rel="noreferrer" href="https://www.deere.com/en-us/products-solutions/sprayers-and-applicators/see-spray-select/">John Deere · Kameralı püskürtme örneği</a>
      <a target="_blank" rel="noreferrer" href="https://extension.umn.edu/natural-resources/conservation/agricultural-soil-and-water/irrigation/soil-moisture-sensors-for-irrigation-scheduling">Minnesota Üniversitesi · Nem sensörleri</a>
    </details>
  </div>;
}