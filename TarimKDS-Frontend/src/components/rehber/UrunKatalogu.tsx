import {useEffect, useMemo, useRef, useState} from 'react';
import {ArrowLeft, ChevronRight, Search, X} from 'lucide-react';
import {KatalogAyrinti, type KatalogV4Kayit} from '../../AtkasSaglikPaneli.tsx';
import logo from '../../assets/ana-sayfa/logo.webp';
import './urunKatalogu.css';

type Alan = 'ilac'|'tohum'|'gubre';
type Tur = 'firma'|'kategori'|'bitki'|'etken'|'zararli';
type Grup = {tur:Tur; ad:string; resim?:string; belgeler?:{ad:string;dosya:string}[]};
type Urun = {id:number; ad:string; gruplar:number[]; resim?:string; bitkiler?:string[]; etiket?:string};
type Veri = {dizin:Grup[]; urunler:Urun[]};
const bku = 'https://bku.tarimorman.gov.tr/';
const klasor = '/src/assets/katalog/';
const adlar = {ilac:'Zirai ilaç',tohum:'Tohum',gubre:'Gübre'};
const secenekler = {firma:'Firmalar',kategori:'Kategoriler',bitki:'Bitkiye göre',etken:'Etken madde',zararli:'Zararlıya göre',hepsi:'Tüm ürünler'};
const sade = (s:string)=>s.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ı','i').replace(/[^a-z0-9]+/g,' ').trim();
const yerel = (g:Grup)=>g.resim ? klasor+g.resim+'.jpg' : undefined;

function Simge({grup}:{grup:Grup}) {
  return <span className="uk-simge">{grup.resim
    ? <img src={yerel(grup)} alt="" loading="lazy"/>
    : <span>{grup.ad.split(' ').map(w=>w[0]).join('').slice(0,3).toLocaleUpperCase('tr-TR')}</span>}
  </span>;
}

function Fotograf({u,firma}:{u:Urun;firma:Grup}) {
  const [eksik, hata] = useState(false);
  const paket = u.resim && !eksik;
  return <span className="uk-paket">
    {paket ? <img src={klasor+'urunler/'+u.resim} alt={u.ad}
      referrerPolicy="no-referrer" loading="lazy" onError={()=>hata(true)}/> :
      <><Simge grup={firma}/><small>Ürün görseli yok</small></>}
  </span>;
}

type Hucre = {metin:string; baslik?:boolean; satir?:number; sutun?:number};
type Bolum = string | Hucre[][] | {resim:string};

function UrunBilgileri({alan,id}:{alan:Alan;id:number}) {
  const [bilgiler,yukle]=useState<Bolum[]>();
  const [hata,setHata]=useState(false);
  const [deneme,dene]=useState(0);
  useEffect(()=>{
    const iptal=new AbortController();
    setHata(false);
    fetch(klasor+'detay/'+alan+'-'+Math.floor(id/100)+'.json',{signal:iptal.signal})
      .then(async r=>{
        if(!r.ok) throw Error();
        const veri=await r.json();
        if(!Array.isArray(veri[id])) throw Error();
        if(!iptal.signal.aborted) yukle(veri[id]);
      })
      .catch(()=>{if(!iptal.signal.aborted) setHata(true)});
    return ()=>iptal.abort();
  },[alan,id,deneme]);
  if(hata) return <p role="alert">Ayrıntılar yüklenemedi. <button type="button" onClick={()=>dene(deneme+1)}>Tekrar dene</button></p>;
  if(!bilgiler) return <p role="status">Ürün bilgileri yükleniyor…</p>;
  if(!bilgiler.length) return <p>Bu ürün için ek açıklama bulunmuyor.</p>;
  return <section className="uk-bilgi">
    <h4>Ürün bilgileri</h4>
    {bilgiler.map((bolum,i)=>{
      if(typeof bolum==='string') return <p key={i}>{bolum}</p>;
      if(!Array.isArray(bolum)) return <img key={i} src={klasor+'urunler/'+bolum.resim} loading="lazy" alt="Ek ürün bilgisi"/>;
      return <div className="uk-tablo" tabIndex={0} key={i}>
        <table><tbody>{bolum.map((satir,j)=><tr key={j}>
          {satir.map((hucre,k)=>{
            const Alan=hucre.baslik?'th':'td';
            return <Alan key={k} rowSpan={hucre.satir} colSpan={hucre.sutun}>{hucre.metin}</Alan>;
          })}
        </tr>)}</tbody></table>
      </div>;
    })}
  </section>;
}

export type KatalogVerisi=Veri;

export function Ayrinti({alan,u,dizin,kapat,not}:{alan:Alan;u:Urun;dizin:Grup[];kapat:()=>void;not?:KatalogV4Kayit}) {
  const pencere = useRef<HTMLDialogElement>(null);
  const gruplar = u.gruplar.map(i=>dizin[i]);
  const firma = gruplar.find(g=>g.tur==='firma')!;
  const liste = (tur:Tur)=>gruplar.filter(g=>g.tur===tur).map(g=>g.ad).join(', ');
  useEffect(()=>{
    const el=pencere.current!;
    el.showModal();
    return ()=>el.close();
  },[]);
  return <dialog ref={pencere} className="uk-dialog" aria-labelledby="uk-ad" onCancel={kapat}>
    <div className="uk-ust"><img src={logo} alt="ATKAS"/><b>{adlar[alan]} · {firma.ad}</b>
      <button type="button" onClick={kapat} aria-label="Ürünü kapat"><X size={22}/></button>
    </div>
    <div className="uk-ic">
      <div className="uk-detay">
        <Fotograf u={u} firma={firma}/>
        <div><h3 id="uk-ad">{u.ad}</h3>
          {liste('kategori') && <p>{liste('kategori')}</p>}
          {liste('etken') && <p><b>Etken madde</b> · {liste('etken')}</p>}
          {u.bitkiler?.length ? <p><b>Bitkiler</b> · {u.bitkiler.join(', ')}</p> : null}
          {liste('zararli') && <p><b>Zararlı organizmalar</b> · {liste('zararli')}</p>}
          {not && <><KatalogAyrinti kayit={not}/>{not.not}</>}
        </div>
      </div>
      {alan==='ilac' && <p className="uk-uyari">Arşivdeki bitki ve zararlı listeleri tek başına kullanım izni göstermez. Uygulama öncesinde güncel ruhsatı, etiketi ve bitki–zararlı eşleşmesini kontrol edin. <a href={bku} target="_blank" rel="noreferrer">BKÜ sorgusu ↗</a></p>}
      {u.etiket?.startsWith('https://') && <a className="uk-etiket" href={u.etiket} target="_blank" rel="noreferrer">Üretici etiketi ↗</a>}
      <UrunBilgileri alan={alan} id={u.id}/>
    </div>
  </dialog>;
}

export default function UrunKatalogu({alan,notlar}:{alan:Alan;notlar:KatalogV4Kayit[]}) {
  const [veri,setVeri]=useState<Veri>();
  const [hata,setHata]=useState(false);
  const [deneme,dene]=useState(0);
  useEffect(()=>{
    const iptal=new AbortController();
    setHata(false);
    fetch(klasor+alan+'.json',{signal:iptal.signal}).then(async r=>{
      if(!r.ok) throw Error();
      const data=await r.json();
      if(!data.dizin?.length || !data.urunler?.length) throw Error();
      if(!iptal.signal.aborted)setVeri({...data,urunler:data.urunler.sort((a:Urun,b:Urun)=>b.id-a.id)});
    }).catch(()=>{if(!iptal.signal.aborted)setHata(true)});
    return ()=>iptal.abort();
  },[alan,deneme]);
  if (hata) return <p role="alert">Katalog yüklenemedi. <button onClick={()=>dene(deneme+1)}>Tekrar dene</button></p>;
  if (!veri) return <p role="status">Firma ve ürünler yükleniyor…</p>;
  return <Katalog alan={alan} veri={veri} notlar={notlar}/>;
}

function Katalog({alan,veri,notlar}:{alan:Alan;veri:Veri;notlar:KatalogV4Kayit[]}) {
  const {dizin,urunler}=veri;
  const [tur,gec]=useState<Tur|'hepsi'>('firma');
  const [grup,sec]=useState<number>();
  const [firma,filtrele]=useState<number>();
  const [sorgu,ara]=useState('');
  const [adet,artir]=useState(24);
  const [aktif,incele]=useState<Urun>();
  const bas = useRef<HTMLElement>(null);
  const ana = grup===undefined ? undefined : dizin[grup];
  const kelime=sade(sorgu);
  const {indeks,sayilar}=useMemo(()=>{
    const sayilar=dizin.map(()=>0);
    const indeks=urunler.map(u=>{
      u.gruplar.forEach(i=>sayilar[i]++);
      return sade([u.ad,...u.gruplar.map(i=>dizin[i].ad),...u.bitkiler??[]].join(' '));
    });
    return {indeks,sayilar};
  },[dizin,urunler]);
  const satirlar=dizin.map((g,i)=>({...g,i})).filter(g=>g.tur===tur && sade(g.ad).includes(kelime));
  const urunGoster=tur==='hepsi'||ana!==undefined;
  const liste=urunGoster ? urunler.filter((u,i)=>(grup===undefined||u.gruplar.includes(grup)) &&
    kelime.split(' ').every(k=>indeks[i].includes(k))) : [];
  const mevcutFirmalar=new Set(liste.map(u=>u.gruplar[0]));
  const sonuc=firma===undefined ? liste : liste.filter(u=>u.gruplar.includes(firma));
  const satir=tur==='etken'||tur==='zararli';
  function git(t:typeof tur,i?:number) {
    gec(t);sec(i);filtrele(undefined);ara('');artir(24);
    bas.current?.scrollIntoView({block:'start'});
  }
  return <section ref={bas} className="uk">
    <div className="uk-baslik">
      <h2>{adlar[alan]} katalogları</h2>
      <span>{dizin.filter(g=>g.tur==='firma').length} firma · {urunler.length.toLocaleString('tr-TR')} ürün</span>
    </div>
    <div className="uk-tabs">
      {(Object.keys(secenekler) as (keyof typeof secenekler)[]).filter(t=>alan==='ilac'||['firma','kategori','hepsi'].includes(t)).map(t=>
        <button type="button" key={t} aria-pressed={tur===t} onClick={()=>git(t)}>{secenekler[t]}</button>)}
    </div>
    {ana && <div className="uk-yol"><button type="button" onClick={()=>git(tur)}><ArrowLeft size={17}/>{secenekler[tur]}</button>
      <strong>{ana.ad}</strong>
      {ana.belgeler?.map(doc=><a key={doc.dosya} href={klasor+doc.dosya} target="_blank" rel="noreferrer">{doc.ad} (PDF) ↗</a>)}
    </div>}
    <label className="uk-ara"><Search size={18}/>
      <input type="search" value={sorgu} onChange={e=>{ara(e.target.value);artir(24);filtrele(undefined)}}
        placeholder={urunGoster?'Ürün veya firma ara':tur==='firma'?'Firma adı ara':'Listede ara'} aria-label="Katalogda ara"/>
    </label>
    {urunGoster && tur!=='firma' && mevcutFirmalar.size>1 && <div className="uk-serit">
      {[undefined,...mevcutFirmalar].map(i=><button key={i??'all'} type="button" aria-pressed={firma===i} onClick={()=>{filtrele(i);artir(24)}}>
        {i!==undefined && <Simge grup={dizin[i]}/>}{i===undefined?'Tüm firmalar':dizin[i].ad}
      </button>)}
    </div>}
    <p role="status">{urunGoster?sonuc.length+' ürün':satirlar.length+' kayıt'}</p>
    {!urunGoster ? <>
      <div className={satir?'uk-liste':'uk-gruplar '+(tur==='firma'?'uk-firmalar':'')}>
        {satirlar.map(g=><button type="button" key={g.i} onClick={()=>git(tur,g.i)}>
          {!satir && <Simge grup={g}/>}<span>{g.ad}</span><small>{sayilar[g.i]} ürün</small>
          {satir && <ChevronRight size={16}/>}
        </button>)}
      </div>
      {kelime && <button className="uk-devam" type="button" onClick={()=>{gec('hepsi');artir(24)}}>“{sorgu}” için tüm ürünlerde ara</button>}
    </> : <>
      {!sonuc.length && <p>{kelime?'Aramaya uygun ürün bulunamadı.':'Bu seçim için kayıtlı ürün bulunamadı.'}</p>}
      <div className="uk-urunler">
        {sonuc.slice(0,adet).map(u=><button type="button" key={u.id} onClick={()=>incele(u)}>
          <Fotograf u={u} firma={dizin[u.gruplar[0]]}/>
          <strong>{u.ad}</strong><small>{dizin[u.gruplar[0]].ad}</small>
        </button>)}
      </div>
      {adet<sonuc.length && <button className="uk-devam" type="button" onClick={()=>artir(adet+24)}>Daha fazla ürün göster</button>}
    </>}
    <footer>ATKAS · 26 Aralık 2026 katalog arşivi.
      {alan==='ilac' && <> Katalog reçete değildir. <a href={bku} target="_blank" rel="noreferrer">Güncel BKÜ kaydı ↗</a></>}
    </footer>
    {aktif && <Ayrinti alan={alan} u={aktif} dizin={dizin} kapat={()=>incele(undefined)}
      not={notlar.find(n=>n.kategori===alan && n.urunId===aktif.id)}/>}
  </section>;
}
