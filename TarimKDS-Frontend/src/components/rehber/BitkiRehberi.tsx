import {useEffect, useMemo, useRef, useState} from 'react';
import {ArrowLeft, ArrowRight, Images, Search, X} from 'lucide-react';
import logo from '../../assets/ana-sayfa/logo.webp';
import './bitkiRehberi.css';

const alanlar = {
  hastalik: ['Hastalıklar', 'Hastalık, belirti veya bitki ara', 'Görüldüğü bitkiler'],
  zararli: ['Zararlılar', 'Zararlı, zarar şekli veya bitki ara', 'Konukçu bitkiler'],
  yabanci_ot: ['Yabancı otlar', 'Ot, yaprak özelliği veya ürün ara', 'Görüldüğü üretim alanları'],
  bitki_besleme: ['Bitki besleme', 'Besin elementi, belirti veya dönem ara', 'Örnek ürünler'],
};
type Alan = keyof typeof alanlar;
type Kayit = {
  ad: string;
  latin?: string;
  grup?: string;
  bitkiler: string[];
  tanim: string[];
  fotolar: string[];
  konukcu?: string;
  not?: string;
  kalsiyum?: boolean;
  bayramic?: boolean;
  bugday?: boolean;
  kayseri?: boolean;
  duzce?: boolean;
};

const klasor = '/src/assets/rehber/';
const resim = (kod:string)=>klasor+'fotograf/'+kod+'.webp';
const sade = (s:string)=>s.toLocaleLowerCase('tr').normalize('NFD')
  .replace(/\p{M}/gu,'').replaceAll('ı','i').replace(/[^a-z0-9]+/g,' ').trim();
const uyari = (alan:Alan)=>alan==='bitki_besleme'
  ? 'Benzer belirtiler kök hasarı veya su stresinden de kaynaklanabilir. Gübreleme öncesi toprak ve yaprak analizlerini değerlendirin.'
  : 'Görseller tanımaya yardımcı olur. Kesin teşhis ve mücadele kararı için ziraat mühendisine danışın.';

function Gorsel({kayit, sira=0}:{kayit:Kayit; sira?:number}) {
  const [hata,setHata]=useState(false);
  if(hata) return <span className="br-eksik">Fotoğraf yüklenemedi</span>;
  return <img src={resim(kayit.fotolar[sira])} alt={kayit.ad+' · '+(sira+1)} loading="lazy" onError={()=>setHata(true)}/>;
}

export type RehberKaydi=Kayit;
export type RehberAlani=Alan;

export function Detay({alan,kayit:k,kapat}:{alan:Alan;kayit:Kayit;kapat:()=>void}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const [sira,goster]=useState(0);
  const adet=k.fotolar.length;
  const ilerle=(yon:number)=>goster(i=>(i+yon+adet)%adet);
  useEffect(()=>{
    const el=dialog.current!;
    el.showModal();
    return ()=>el.close();
  },[]);
  return <dialog className="uk-dialog br-dialog" ref={dialog} aria-labelledby="br-ad" onCancel={kapat}
    onKeyDown={e=>{if(e.key==='ArrowRight') ilerle(1); if(e.key==='ArrowLeft') ilerle(-1)}}>
    <div className="uk-ust">
      <img src={logo} alt="ATKAS"/><b>{alanlar[alan][0]}</b>
      <button type="button" aria-label="Ayrıntıyı kapat" onClick={kapat}><X size={20}/></button>
    </div>
    <div className="br-detay">
      <div className="br-galeri">
        <div className="br-buyuk"><Gorsel key={sira} kayit={k} sira={sira}/></div>
        {adet>1 && <div className="br-gecis">
          <button type="button" aria-label="Önceki fotoğraf" onClick={()=>ilerle(-1)}><ArrowLeft size={19}/></button>
          <span aria-live="polite">{sira+1} / {adet}</span>
          <button type="button" aria-label="Sonraki fotoğraf" onClick={()=>ilerle(1)}><ArrowRight size={19}/></button>
        </div>}
        {k.kalsiyum && <small><a href="https://commons.wikimedia.org/wiki/File:Blossom_end_rot.JPG" target="_blank" rel="noreferrer">Fotoğraf · A13ean</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a> · Boyut ve biçim değiştirildi.</small>}
      </div>
      <div className="br-metin">
        <h3 id="br-ad">{k.ad}</h3>
        {k.latin && <i>{k.latin}</i>}
        {k.grup && <p className="br-grup">{k.grup}</p>}
        <h4>{alanlar[alan][2]}</h4>
        {k.bitkiler.length>0 ? <div className="br-bitkiler">{k.bitkiler.map(b=><span key={b}>{b}</span>)}</div>
          : !k.konukcu && <p>{alan==='bitki_besleme'?'Birçok kültür bitkisi için geçerlidir.':'Bu kayıtta belirli bir ürün bilgisi bulunmuyor.'}</p>}
        {k.konukcu && <p>{k.konukcu}</p>}
        <h4>{alan==='bitki_besleme'?'Tanım ve gözlem':'Tanım ve ayırt edici özellikler'}</h4>
        {k.tanim.map(p=><p key={p}>{p}</p>)}
        {k.not && <aside><strong>Tarlada kontrol</strong><p>{k.not}</p></aside>}
        {k.bayramic && <p><a href="https://dergipark.org.tr/tr/pub/comuagri/article/537306" target="_blank" rel="noreferrer">Çanakkale · Bayramiç elma bahçeleri araştırması ↗</a></p>}
        {k.kayseri && <p><a href="https://dergipark.org.tr/tr/download/article-file/182863" target="_blank" rel="noreferrer">Kayseri · Elma bahçeleri araştırması ↗</a></p>}
        {k.duzce && <p><a href="https://dergipark.org.tr/tr/download/article-file/4083730" target="_blank" rel="noreferrer">Düzce · Fındık bahçeleri araştırması ↗</a></p>}
        {k.bugday && <p><a href="https://dergipark.org.tr/tr/download/article-file/395051" target="_blank" rel="noreferrer">Diyarbakır · Buğday tarlaları araştırması ↗</a></p>}
        {alan==='bitki_besleme' && k.grup==='Besin elementleri' && !k.kalsiyum && <p><a href="https://www.extension.arizona.edu/publication/guide-symptoms-plant-nutrient-deficiencies" target="_blank" rel="noreferrer">Arizona Üniversitesi · Besin noksanlığı belirtileri ↗</a></p>}
        {k.kalsiyum && <a href="https://extension.umn.edu/garden-and-home/yard-and-garden/yard-and-garden-problems/tomato-disorders" target="_blank" rel="noreferrer">Minnesota Üniversitesi · Domateste fizyolojik bozukluklar ↗</a>}
      </div>
    </div>
    <p className="uk-uyari">{uyari(alan)}</p>
  </dialog>;
}

export default function BitkiRehberi({alan}:{alan:Alan}) {
  const [kayitlar,ata]=useState<Kayit[]>([]);
  const [hata,setHata]=useState(false);
  const [deneme,dene]=useState(0);
  const [arama,ara]=useState('');
  const [bitki,sec]=useState('');
  const [limit,goster]=useState(24);
  const [aktif,ac]=useState<Kayit>();
  useEffect(()=>{
    const iptal=new AbortController();
    setHata(false);
    fetch(klasor+alan+'.json',{signal:iptal.signal}).then(async r=>{
      if(!r.ok) throw Error();
      const veri=await r.json();
      if(!Array.isArray(veri)||!veri.length) throw Error();
      if(!iptal.signal.aborted) ata(veri);
    }).catch(()=>{if(!iptal.signal.aborted)setHata(true)});
    return ()=>iptal.abort();
  },[alan,deneme]);
  const {indeks,bitkiler}=useMemo(()=>{
    const bitkiler=[...new Set(kayitlar.flatMap(k=>k.bitkiler))].sort((a,b)=>a.localeCompare(b,'tr'));
    const indeks=kayitlar.map(k=>sade([k.ad,k.ad.toLocaleLowerCase('tr').replace(/ğ[ıiuü](?!\p{L})/gu,'k'),k.latin,k.grup,k.bayramic?'Çanakkale Bayramiç':'',k.bugday?'Diyarbakır':'',k.duzce?'Düzce':'',k.kayseri?'Kayseri':'',...k.bitkiler,k.konukcu,k.not,...k.tanim,
      k.bitkiler.includes('Üzüm')?'bağ asma':'',k.bitkiler.includes('Hıyar')?'salatalık':''].join(' ')));
    return {indeks,bitkiler};
  },[kayitlar]);
  if(hata) return <p role="alert">Rehber yüklenemedi. <button className="underline" type="button" onClick={()=>dene(deneme+1)}>Tekrar dene</button></p>;
  if(!kayitlar.length) return <p role="status">Rehber yükleniyor…</p>;
  const sorgu=sade(arama);
  const kelimeler=sorgu.split(' ');
  const sonuc=kayitlar.filter((k,i)=>(!bitki||k.bitkiler.includes(bitki)) && kelimeler.every(w=>indeks[i].includes(w)));
  if(sorgu) sonuc.sort((a,b)=>Number(sade(b.ad).startsWith(sorgu))-Number(sade(a.ad).startsWith(sorgu)));
  const [ad,ipucu]=alanlar[alan];
  return <section className="uk br" aria-label={ad}>
    <div className="uk-baslik"><h2>{ad}</h2><span>{kayitlar.length} kayıt · {bitkiler.length} ürün ve ürün grubu</span></div>
    <div className="br-filtre">
      <label className="uk-ara"><Search size={18}/><input type="search" placeholder={ipucu} aria-label="Rehberde ara"
        value={arama} onChange={e=>{ara(e.target.value);goster(24)}}/></label>
      <select aria-label="Ürüne göre filtrele" value={bitki} onChange={e=>{sec(e.target.value);goster(24)}}>
        <option value="">Tüm ürünler</option>{bitkiler.map(b=><option key={b}>{b}</option>)}
      </select>
    </div>
    <div className="br-durum"><span role="status">{sonuc.length ? sonuc.length+' kayıt bulundu':'Bu aramaya uygun kayıt bulunamadı.'}</span>
      {(arama||bitki) && <button type="button" onClick={()=>{ara('');sec('');goster(24)}}>Filtreleri temizle</button>}
    </div>
    <div className="br-kartlar">{sonuc.slice(0,limit).map((k,i)=>
      <button type="button" key={k.fotolar[0]+i} onClick={()=>ac(k)}>
        <span className="br-resim"><Gorsel kayit={k}/>
          {k.fotolar.length>1 && <span><Images size={14}/> {k.fotolar.length}</span>}
        </span>
        <span className="br-yazi">
          <strong>{k.ad}</strong>
          {k.latin && <i>{k.latin}</i>}
          <span className="br-ozet">{k.tanim[0]}</span>
          <span className="br-alt"><span>{k.bitkiler.slice(0,3).join(' · ')||k.grup||'Genel bilgi'}{k.bitkiler.length>3?' +'+(k.bitkiler.length-3):''}</span><ArrowRight size={17}/></span>
        </span>
      </button>)}</div>
    {sonuc.length>limit && <button type="button" className="uk-devam" onClick={()=>goster(limit+24)}>Daha fazla göster</button>}
    <footer>{uyari(alan)}</footer>
    {aktif && <Detay kayit={aktif} alan={alan} kapat={()=>ac(undefined)}/>}
  </section>;
}
