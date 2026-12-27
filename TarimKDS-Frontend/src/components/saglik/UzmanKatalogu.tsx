import {useEffect,useState} from 'react';
import type {KatalogV4Kayit} from '../../AtkasSaglikPaneli.tsx';
import {sade,urun,type Kart} from './inceleme.ts';

type Hedef={bitki:string; ad:string; ids:number[]};
type Ilac={ad:string;id:number;resim?:string;gruplar:number[];etiket?:string};
type Veri={hedefler:Record<string,Hedef[]>;dizin:{ad:string;tur:string}[];urunler:Ilac[]};
const bku='https://bku.tarimorman.gov.tr/';
const link=(s?:string)=>s?.startsWith('https://')?s:undefined;

export function UzmanKatalogu({bitki,kayitlar,ipucu,engelli}:{
  bitki:string;kayitlar:KatalogV4Kayit[];ipucu?:Kart;engelli:boolean;
}){
  const [veri,setVeri]=useState<Veri>();
  const [hata,setHata]=useState(false);
  const [tekrar,yenile]=useState(0);
  const [arama,ara]=useState(ipucu?.latin??'');
  const [hedef,sec]=useState<Hedef>();
  const [onay,onayla]=useState(false);
  const [limit,artir]=useState(6);
  useEffect(()=>{
    if(!bitki||engelli)return;
    const iptal=new AbortController();
    setHata(false);
    Promise.all(['saglik/hedefler','katalog/ilac'].map(async yol=>{
      const r=await fetch('/src/assets/'+yol+'.json',{signal:iptal.signal});
      if(!r.ok)throw Error();
      return r.json();
    })).then(([hedefler,katalog])=>{
      if(!iptal.signal.aborted)setVeri({...katalog,hedefler});
    }).catch(()=>{if(!iptal.signal.aborted)setHata(true)});
    return ()=>iptal.abort();
  },[bitki,engelli,tekrar]);
  const tum=Object.entries(veri?.hedefler??{}).filter(([b])=>sade(bitki)===sade(b)||(urun(bitki)==='uzum'&&urun(b)==='uzum')).flatMap(([,v])=>v);
  const liste=tum.filter(t=>sade(arama).split(' ').every(s=>sade(t.ad+' '+t.bitki).includes(s)));
  const adaylar=onay&&hedef&&veri?veri.urunler.filter(u=>hedef.ids.includes(u.id)).flatMap(u=>{
    const not=kayitlar.find(k=>k.kategori==='ilac'&&k.urunId===u.id);
    const eslesme=not?.eslesmeler?.find(e=>urun(e.bitki)===urun(hedef.bitki)&&
      sade(e.hedef).replaceAll(' ','')===sade(hedef.ad.split('(')[0]).replaceAll(' ',''));
    const etiket=link(eslesme?.etiketUrl)??link(u.etiket);
    const resmi=link(eslesme?.bkuUrl)??(eslesme?link(not?.bkuUrl):undefined);
    if(!etiket&&!resmi)return [];
    return [{u,etiket,resmi,ad:not?.ad??u.ad,firma:veri.dizin[u.gruplar[0]].ad,
      etken:not?.etkenMadde??u.gruplar.map(i=>veri.dizin[i]).filter(d=>d.tur==='etken').map(d=>d.ad).join(', ')}];
  }).sort((a,b)=>a.ad.localeCompare(b.ad,'tr')):[];
  function degistir(t?:Hedef){sec(t);onayla(false);artir(6)}
  return <section className="bs-kutu" id="bs-katalog">
    <h3>Uzmanla görüşülecek ürün kataloğu</h3>
    <p>İlaç gerekliyse önce ziraat mühendisiyle bitkiyi, yetiştirme ortamını ve hedefi doğrulayın. Aynı belirti farklı nedenlerle oluşabilir.</p>
    {!bitki?<p>Yukarıdan tarladaki ürünü seçin.</p>:engelli?
      <p className="bs-uyari">Bu değerlendirmeden ilaç adayı çıkarılamaz. Önce sorunun nedenini uzmana doğrulatın.</p>:
      hata?<p role="alert">Katalog yüklenemedi. <button className="bs-link" onClick={()=>yenile(tekrar+1)}>Tekrar dene</button></p>:
      !veri?<p role="status">Katalog açılıyor…</p>:!tum.length?
      <p>{bitki} için açık bir bitki ve hedef eşleşmesi bulunamadı. Bakanlık kayıtlarını uzmanla inceleyin.</p>:<>
      <div className="bs-ikili">
        <label>Hedef ara · {bitki}<input type="search" value={arama} placeholder="Örn. pas, yaprak biti, mildiyö"
          onChange={e=>{ara(e.target.value);degistir()}}/></label>
        <label>Uzmanla doğruladığınız hedef
          <select value={hedef?liste.indexOf(hedef):''} onChange={e=>degistir(e.target.value===''?undefined:liste[Number(e.target.value)])}>
            <option value="">Hedef seçin ({liste.length})</option>
            {liste.map((t,i)=><option value={i} key={i}>{t.ad} · {t.bitki}</option>)}
          </select>
        </label>
      </div>
      {!liste.length&&<p>Bu aramada hedef bulunamadı. <button className="bs-link" onClick={()=>{ara('');degistir()}}>Tüm hedefleri gör</button></p>}
      {hedef&&<>
        <p className="bs-uyari"><strong>{hedef.bitki} · {hedef.ad}</strong><br/>Katalog arşivinde geçen ürünlerin güncel ruhsatı, uygulama koşulları ve reçete gerekliliği canlı olarak doğrulanmadı. Bu liste reçete veya kullanım talimatı değildir.</p>
        <label className="bs-onay"><input type="checkbox" checked={onay} onChange={e=>onayla(e.target.checked)}/>
          Bu bitki ve hedefi ziraat mühendisiyle doğruladım. Görüşülecek ürün adaylarını göster.</label>
        {onay&&(!adaylar.length?<p>Bu hedef için etiket veya ruhsat bağlantısı bulunan bir aday yok.</p>:<>
          <p>{adaylar.length} aday · Alfabetik sıra</p>
          <div className="bs-ilaclar">{adaylar.slice(0,limit).map(({u,ad,etken,firma,etiket,resmi})=>
            <article key={u.id}>
              {u.resim&&<img src={'/src/assets/katalog/urunler/'+u.resim} loading="lazy" alt={ad}/>}
              <div><b>{ad}</b><p>{firma}</p>{etken&&<p>{etken}</p>}
                {etiket&&<a href={etiket} target="_blank" rel="noreferrer">Üretici etiketi ↗</a>}
                {resmi&&<a href={resmi} target="_blank" rel="noreferrer">Bakanlık kaydı ↗</a>}
              </div>
            </article>)}</div>
          {adaylar.length>limit&&<button className="bs-link" onClick={()=>artir(limit+6)}>Daha fazla ürün göster</button>}
        </>)}
      </>}
    </>}
    <p><a href={bku} target="_blank" rel="noreferrer">Bakanlık BKÜ sorgusu ↗</a> <a href="https://bitkirecete.tarimorman.gov.tr/" target="_blank" rel="noreferrer">B-Reçete ↗</a></p>
  </section>;
}
