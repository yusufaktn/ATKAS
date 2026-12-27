import {useEffect,useState,type ReactNode} from 'react';
import {Bug,ChevronDown,Leaf,Microscope,Sprout,Tractor,Wheat,type LucideIcon} from 'lucide-react';
import {Detay,type RehberKaydi,type RehberAlani} from '../rehber/BitkiRehberi.tsx';
import {Ayrinti,type KatalogVerisi} from '../rehber/UrunKatalogu.tsx';
import {MakineKarti} from '../rehber/MakineKatalogu.tsx';
import {makineler} from '../../data/makineler.ts';
import type {ToprakAnaliziDto} from '../../types/tarim.ts';
import {asamalar,bahceMi,bitkiAdi,donemSec,ekKaynaklar,makineSec,rehberSec,tohumSec} from '../../engine/tarlaKatalogu.ts';
import {ikizHesapla} from '../../engine/tarlaIkizi.ts';
import './tarlaKatalogu.css';

function useDosya<T>(yol:string){
  const [veri,yukle]=useState<T>();
  const [hata,hataYaz]=useState(false);
  const [deneme,dene]=useState(0);
  useEffect(()=>{
    const iptal=new AbortController();
    hataYaz(false);
    fetch('/src/assets/'+yol+'.json',{signal:iptal.signal})
      .then(async r=>{
        if(!r.ok)throw Error();
        const sonuc=await r.json();
        if(!iptal.signal.aborted)yukle(sonuc);
      }).catch(()=>{if(!iptal.signal.aborted)hataYaz(true)});
    return ()=>iptal.abort();
  },[yol,deneme]);
  const durum=hata?<button type="button" onClick={()=>dene(d=>d+1)}>Yüklenemedi · Tekrar dene</button>:<span role="status">Yükleniyor…</span>;
  return {veri,durum};
}

type BolumProps={ad:string;simge:LucideIcon;ozet:string;children:ReactNode};
function Bolum({ad,simge:Simge,ozet,children}:BolumProps){
  const [acik,ac]=useState(false);
  return <details className="tk-bolum" onToggle={e=>ac(e.currentTarget.open)}>
    <summary>
      <Simge size={19}/><strong>{ad}</strong><ChevronDown size={17}/>
      <span>{ozet}</span>
    </summary>
    {acik&&<div className="tk-icerik">{children}</div>}
  </details>;
}

const baslik:Record<RehberAlani,[string,LucideIcon]>={
  hastalik:['Hastalıklar',Microscope],zararli:['Zararlılar',Bug],
  yabanci_ot:['Yabancı otlar',Leaf],bitki_besleme:['Bitki besleme',Sprout],
};
function kartAdi(k:RehberKaydi){
  if(k.ad==='Buğday pas hastalıkları')return 'Sarı pas ve diğer paslar';
  return k.ad;
}
function Rehber({alan,urun}:{alan:RehberAlani;urun:string}){
  const {veri,durum}=useDosya<RehberKaydi[]>('rehber/'+alan);
  const [aktif,ac]=useState<RehberKaydi>();
  const [limit,artir]=useState(6);
  const [ad,simge]=baslik[alan];
  if(!veri)return <div className="tk-durum"><b>{ad}</b>{durum}</div>;
  const kayitlar=rehberSec(veri,alan,urun);
  const ek=ekKaynaklar.find(x=>x.alan===alan && x.bitki===bitkiAdi(urun));
  const ozet=kayitlar.slice(0,3).map(x=>kartAdi(x.kayit)).join(' · ')||ek?.adlar.join(' · ');
  if(!ozet)return <div className="tk-durum"><b>{ad}</b>Bu ürüne ait doğrulanmış kayıt yok.</div>;
  return <Bolum ad={ad} simge={simge} ozet={ozet}>
    {ek&&<p>{ek.bilgi} <a href={ek.url} target="_blank" rel="noreferrer">Kaynak · {urun} ↗</a></p>}
    {alan==='bitki_besleme'&&<p>Eksiklik belirtilerini karşılaştırın. Gübreleme kararında tahlil sonuçlarını kullanın.</p>}
    {kayitlar.slice(0,limit).map(({kayit:k,etiket})=>
      <button type="button" className="tk-kayit" key={k.ad} onClick={()=>ac(k)}>
        <img alt="" loading="lazy" src={'/src/assets/rehber/fotograf/'+k.fotolar[0]+'.webp'}/>
        <span><b>{kartAdi(k)}</b><small>{etiket||k.latin||k.grup||'Görseller ve tanım'}</small></span>
      </button>)}
    {limit<kayitlar.length&&<button type="button" className="tk-devam" onClick={()=>artir(n=>n+12)}>Daha fazla göster · {kayitlar.length-limit} kayıt</button>}
    {aktif&&<Detay alan={alan} kayit={aktif} kapat={()=>ac(undefined)}/>}
  </Bolum>;
}

const lapseki='https://dergipark.org.tr/tr/download/article-file/1397847#page=5';
const bolge:Record<string,[string,string,string]>={
  seftali:['Redhaven, Cresthaven, O’Henry','Lapseki’de yetiştirilen çeşitler',lapseki],
  nektarin:['Venüs, Silver King, Caldesi-2000','Lapseki’de yetiştirilen çeşitler',lapseki],
  kiraz:['0900 Ziraat, Early Burlat, Regina','Lapseki’de yetiştirilen çeşitler',lapseki],
  arpa:['Bornova 92, Şerifehanım 98, Süleymanbey 98','Marmara kıyı kuşağı çeşit denemesi',
    'https://arastirma.tarimorman.gov.tr/bahridagdas/Belgeler/Eski%20Dergiler/2009-2/MAKALE%202%20A.%C4%B0MAMO%C4%9ELU.pdf'],
};
function Cesitler({urun}:{urun:string}){
  const {veri,durum}=useDosya<KatalogVerisi>('katalog/tohum');
  const [aktif,ac]=useState<KatalogVerisi['urunler'][number]>();
  const [limit,artir]=useState(6);
  const ad=bahceMi(urun)?'Fidan ve çeşitler':'Tohumlar';
  if(!veri)return <div className="tk-durum"><b>{ad}</b>{durum}</div>;
  const liste=tohumSec(veri,urun);
  const kod=bitkiAdi(urun);
  const yerel=Object.hasOwn(bolge,kod)?bolge[kod]:undefined;
  const marmara=liste.filter(k=>k.bolgesel);
  const ozet=yerel?.[0]??(marmara.length?'Marmara · ':'Katalog · ')+(marmara.length?marmara:liste).slice(0,3).map(k=>k.u.ad).join(', ');
  if(!yerel&&!liste.length)return <div className="tk-durum"><b>{ad}</b>Bu ürün için kayıtlı çeşit yok.</div>;
  return <Bolum ad={ad} simge={Wheat} ozet={ozet}>
    {yerel&&<p>{yerel[0]}<br/><a href={yerel[2]} target="_blank" rel="noreferrer">{yerel[1]} ↗</a></p>}
    <p>Çeşit seçiminde sulama imkânını, ekim dönemini ve yerel deneme sonuçlarını kontrol edin.</p>
    {liste.slice(0,limit).map(({u,bolgesel})=>
      <button key={u.id} type="button" className="tk-kayit" onClick={()=>ac(u)}>
        {u.resim&&<img alt="" loading="lazy" src={'/src/assets/katalog/urunler/'+u.resim}/>}
        <span><b>{u.ad}</b><small>{bolgesel?'Üretici bilgisinde Marmara geçiyor':'Bölgesel uyumu kontrol edin'} · {veri.dizin[u.gruplar[0]].ad}</small></span>
      </button>)}
    {limit<liste.length&&<button type="button" className="tk-devam" onClick={()=>artir(n=>n+12)}>Diğer çeşitler · {liste.length-limit}</button>}
    {aktif&&<Ayrinti alan="tohum" u={aktif} dizin={veri.dizin} kapat={()=>ac(undefined)}/>}
  </Bolum>;
}

type Props={urun:string;plan:boolean;toprak:ToprakAnaliziDto};
function Ekipman({urun,plan,toprak}:Props){
  const [asama,sec]=useState(()=>donemSec(toprak,plan));
  const ids=makineSec(urun,asama,toprak.sulanabilir);
  const liste=ids.map(id=>makineler.find(m=>m.id===id)!);
  const evre=plan?null:ikizHesapla(toprak)?.evre;
  const ozet=asamalar[asama]+' · '+liste.slice(0,2).map(m=>m.ad).join(', ');
  return <Bolum ad="Makineler" simge={Tractor} ozet={ozet}>
    <label>Üretim aşaması<select value={asama} onChange={e=>sec(+e.target.value)}>
      {asamalar.map((a,i)=><option key={a} value={i}>{a}</option>)}
    </select></label>
    <p>{plan?'Planlanan ekim için hazırlık ekipmanlarıyla başlayın.':evre?'Takvim tahmini · '+evre:'Aşamayı tarladaki duruma göre seçin.'}</p>
    {liste.map(m=><MakineKarti key={m.id} makine={m}/>)}
  </Bolum>;
}

export default function TarlaKatalogIcerigi(props:Props){
  return <div className="tk-panel" role="region" aria-label="Tarlaya özel katalog">
    <h3>{props.urun} · {props.plan?'Katalog önizlemesi':'Tarlaya özel katalog'}</h3>
    <p>Bu üründe görülebilen sorunları fotoğraflarla karşılaştırın. Teşhis için ziraat mühendisine danışın.</p>
    <div className="tk-izgara">
      {(Object.keys(baslik) as RehberAlani[]).map(alan=><Rehber key={alan} alan={alan} urun={props.urun}/>)}
      <Cesitler urun={props.urun}/>
      <Ekipman {...props}/>
    </div>
  </div>;
}
