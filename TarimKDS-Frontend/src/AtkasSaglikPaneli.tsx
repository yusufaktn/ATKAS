import {Camera} from 'lucide-react';
import {alanlar, belirtiler, fotografYolu, sade, uygun, urun, type Kart, type Rehber, type Sonuc} from './components/saglik/inceleme.ts';
import {UzmanKatalogu} from './components/saglik/UzmanKatalogu.tsx';
import './components/saglik/bitkiSagligi.css';
import {useState,useEffect,useMemo,useRef} from 'react';
import type {ParselDto} from './types/tarim.ts';
import {ATKAS_URUN_ADLARI} from './engine/atkasOnDegerlendirme.ts';
import {AtkasSaglikService} from './services/apiServices.ts';
type Eslesme={bitki:string;hedef:string;bkuUrl?:string;etiketUrl?:string};
export type KatalogV4Kayit={urunId?:number;kategori:string;ad:string;bitkiler:string[];kaynakUrl:string;kaynak:string;not?:string;etkenMadde?:string;firma?:string;ruhsatNo?:string;dogrulamaTarihi?:string;gorselUrl?:string;bkuUrl?:string;eslesmeler?:Eslesme[]};
type Gozlem={id:string;tarih:string;bitki:string;not:string;foto:string};
export const https=(s:unknown):s is string=>{try{return typeof s==='string'&&new URL(s).protocol==='https:';}catch{return false;}};
export function KatalogGorsel({kayit:k}:{kayit:KatalogV4Kayit}){const [hata,setHata]=useState(false);useEffect(()=>setHata(false),[k.gorselUrl]);return <div className="mb-3 flex h-40 items-center justify-center rounded-xl bg-[#F5F6F3] overflow-hidden">{(https(k.gorselUrl)||/^\/src\/assets\/katalog\/urunler\/[a-f0-9]{20}\.webp$/.test(k.gorselUrl??''))&&!hata?<img loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-contain" alt={k.ad+' katalog görseli'} src={k.gorselUrl} onError={()=>setHata(true)}/>:<span className="text-sm text-[#58635A]">Görsel mevcut değil</span>}</div>}
export function KatalogAyrinti({kayit:k}:{kayit:KatalogV4Kayit}){return <div className="mt-3 space-y-2 text-xs">{k.kategori==='ilac'&&<p className="rounded-lg bg-amber-50 p-2 text-amber-900">Bilgi kartı; uygulama önerisi veya reçete değildir. Güncel ruhsat ve etiket, bitki-zararlı eşleşmesi ve reçete gerekliliği uzman tarafından kontrol edilmeli.</p>}{(k.eslesmeler||[]).map((e,i)=><div key={i} className="rounded-lg border p-2">{e.bitki} · {e.hedef} {https(e.bkuUrl)&&<a className="underline" href={e.bkuUrl} target="_blank" rel="noreferrer">BKÜ eşleşme kaydı ↗</a>} {https(e.etiketUrl)&&<a className="underline" href={e.etiketUrl} target="_blank" rel="noreferrer">Firma etiketi ↗</a>}</div>)}{https(k.bkuUrl)&&<a className="block underline" href={k.bkuUrl} target="_blank" rel="noreferrer">Bakanlık ruhsat bilgisi ↗</a>}</div>}
async function fotograf(f:File):Promise<string>{if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>20*1024*1024)throw Error('20 MB altında JPG, PNG veya WebP seçin.');const u=URL.createObjectURL(f);try{const img=new Image();img.src=u;await img.decode();const c=document.createElement('canvas');const ctx=c.getContext('2d');if(!ctx)throw Error('Görsel işlenemedi.');for(const size of [1000,850,700,550,400]){const scale=Math.min(1,size/Math.max(img.width,img.height));c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);for(const q of [.85,.72,.6,.45]){const data=c.toDataURL('image/jpeg',q);if(data.length<=82000)return data;}}throw Error('Fotoğraf sıkıştırılamadı.');}finally{URL.revokeObjectURL(u);}}
const tarim='https://canakkale.tarimorman.gov.tr/Menu/40/Lapseki-Ilce-Mudurlugu';

async function rehberYukle(signal:AbortSignal):Promise<Rehber>{
  const [dizin,...bolumler]=await Promise.all(['saglik/dizin',...Object.keys(alanlar).map(a=>'rehber/'+a)].map(async yol=>{
    const r=await fetch('/src/assets/'+yol+'.json',{signal});
    if(!r.ok)throw Error();
    return r.json();
  }));
  const kartlar=bolumler.flatMap((bolum,i)=>bolum.map((k:Kart)=>({...k,alan:Object.keys(alanlar)[i]})));
  return {kartlar:[...kartlar,...dizin.ek],etiket:dizin.etiket};
}

function Karsilastir({k,foto=k.fotolar[0]}:{k:Kart;foto?:string}){
  return <article className="bs-kart">
    <img alt={k.ad} src={fotografYolu(foto)} loading="lazy"/>
    <div><small>{alanlar[k.alan]}</small><h4>{k.ad}</h4>{k.latin&&<i>{k.latin}</i>}
      <p>{k.tanim[0]}</p>
      {k.not&&<p><b>Bakılacak işaretler</b> · {k.not}</p>}
      {k.tanim.length>1&&<details><summary>Ayırt edici özellikler</summary>{k.tanim.slice(1).map(t=><p key={t}>{t}</p>)}</details>}
      {k.kaynak&&<small><a target="_blank" rel="noreferrer" href={k.kaynak}>PlantVillage · Hughes ve Salathé</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a></small>}
      {k.kalsiyum&&<small><a href="https://commons.wikimedia.org/wiki/File:Blossom_end_rot.JPG" target="_blank" rel="noreferrer">A13ean · Boyut ve biçim değiştirildi</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a></small>}
    </div>
  </article>;
}

function GozlemSec({rehber,bitki,secim,sec}:{rehber:Rehber;bitki:string;secim?:Kart;sec:(k?:Kart)=>void}){
  const [sorgu,ara]=useState('');
  const [tur,degistir]=useState('');
  const [adet,goster]=useState(8);
  const [sadece,sinirla]=useState(false);
  const dizin=useMemo(()=>rehber.kartlar.map(k=>({k,metin:sade([k.ad,k.ad.toLocaleLowerCase('tr').replace(/ğ[ıiuü](?!\p{L})/gu,'k'),k.latin,...k.bitkiler,...k.tanim].join(' '))})),[rehber]);
  const q=sade(sorgu);
  const bulunan=dizin.filter(({k,metin})=>(!tur||tur===k.alan)&&(!sadece||uygun(k,bitki))&&q.split(' ').every(w=>metin.includes(w)));
  const puan=(k:Kart)=>Number(uygun(k,bitki))+Number(sade(k.ad).includes(q))*2;
  bulunan.sort((a,b)=>puan(b.k)-puan(a.k));
  return <>
    <details className="bs-secim">
      <summary>{secim?secim.ad+' · Değiştir':'Fotoğraflı rehberden seç'} · {rehber.kartlar.length} kayıt</summary>
      <div className="bs-ikili">
        <label>İsim veya belirti<input type="search" placeholder="Örn. yaprak biti, sararma" value={sorgu} onChange={e=>{ara(e.target.value);goster(8)}}/></label>
        <label>Gözlem türü<select value={tur} onChange={e=>{degistir(e.target.value);goster(8)}}>
          <option value="">Tüm kayıtlar</option>{Object.entries(alanlar).map(([a,ad])=><option key={a} value={a}>{ad}</option>)}
        </select></label>
      </div>
      {bitki&&<label className="bs-onay"><input type="checkbox" checked={sadece} onChange={e=>{sinirla(e.target.checked);goster(8)}}/>Yalnızca {bitki} ile eşleşenler</label>}
      <p>{bulunan.length} kayıt</p>
      <div className="bs-liste">{bulunan.slice(0,adet).map(({k},i)=>
        <button key={i} type="button" aria-pressed={secim===k} onClick={e=>{sec(k);e.currentTarget.closest('details')!.open=false}}>
          <img src={fotografYolu(k.fotolar[0])} alt="" loading="lazy"/>
          <span><b>{k.ad}</b><small>{alanlar[k.alan]} · {k.bitkiler.slice(0,3).join(', ')||'Genel kayıt'}</small></span>
        </button>)}</div>
      {bulunan.length>adet&&<button className="bs-link" onClick={()=>goster(adet+16)}>Daha fazla göster</button>}
    </details>
    {secim&&<>
      <button className="bs-link" onClick={()=>sec()}>Gözlem seçimini kaldır</button>
      {bitki&&!uygun(secim,bitki)&&<p className="bs-uyari">Bu kartta {bitki} eşleşmesi yok. Gözleminiz tek başına teşhis sayılmaz.</p>}
      <Karsilastir k={secim}/>
    </>}
  </>;
}

function Degerlendirme({sonuc}:{sonuc:Sonuc}){
  const baslik={saglikli:'Sağlıklı görünüyor',sorun:'Olası sorunlar bulundu',belirsiz:'Kesin ayrım yapılamadı'};
  return <section className="bs-kutu bs-sonuc" aria-live="polite">
    <small>YAPAY ZEKÂ · FOTOĞRAFIN ÖN İNCELEMESİ</small>
    <h3>{baslik[sonuc.durum]}</h3>
    <p>{sonuc.aciklama}</p>
    {!!sonuc.adaylar.length&&<>
      <h4>{sonuc.durum==='belirsiz'?'Yalnızca benzer örnekler':'Benzerliğe göre olasılıklar'}</h4>
      <div className="bs-adaylar">{sonuc.adaylar.map(({kart,foto},i)=><Karsilastir key={i} k={kart} foto={foto}/>)}</div>
    </>}
    <h4>Besin eksikliği olabilir mi?</h4>
    <p>{sonuc.besin.length?'Karşılaştırılacak belirtiler var. Sararma kök sorunu veya su stresinden de kaynaklanabilir.':'Fotoğraftan belirli bir besin eksikliği ayırt edilemedi.'} Gübreleme kararı için toprak ve yaprak analizi yaptırın.</p>
    {sonuc.besin.filter(k=>!sonuc.adaylar.some(a=>a.kart===k)).map((k,i)=><Karsilastir key={i} k={k}/>)}
    <p className="bs-uyari">Fotoğraftan kesin tanı konulamaz. Belirtiler yayılıyorsa veya ilaç düşünüyorsanız ziraat mühendisine danışın. <a href={tarim} target="_blank" rel="noreferrer">Lapseki İlçe Tarım ↗</a></p>
  </section>;
}
export function AtkasBitkiSagligi({parsel,kayitlar}:{parsel:ParselDto;kayitlar:KatalogV4Kayit[]}){
  const id=parsel.ornekMi?undefined:parsel.id;
  const [gecmis,sakla]=useState<Gozlem[]>();
  const [bitki,urunSec]=useState(parsel.ekiliUrun||'');
  const [not,yaz]=useState('');
  const [gozlem,isaretle]=useState<string[]>([]);
  const [secim,sec]=useState<Kart>();
  const [foto,goster]=useState('');
  const [busy,bekle]=useState('');
  const [mesaj,bildir]=useState('');
  const [arsiv,arsivMesaji]=useState('');
  const [sonuc,sonuclandir]=useState<Sonuc>();
  const [rehber,yukle]=useState<Rehber>();
  const [hata,setHata]=useState(false);
  const [tekrar,dene]=useState(0);
  const [katalogBitkileri,setKatalogBitkileri]=useState<string[]>([]);
  const [kayitId,kayitSec]=useState('');
  const [oturum,sifirla]=useState(0);
  const sira=useRef(0);
  const otomatik=useRef(false);
  const sonucAlani=useRef<HTMLDivElement>(null);

  useEffect(()=>{
    const iptal=new AbortController();
    setHata(false);
    fetch('/src/assets/saglik/hedefler.json',{signal:iptal.signal}).then(r=>r.json()).then(v=>{
      if(!iptal.signal.aborted)setKatalogBitkileri(Object.keys(v).filter(k=>k!=='Genel Zararlılar'));
    }).catch(()=>{});
    rehberYukle(iptal.signal).then(v=>{if(!iptal.signal.aborted)yukle(v)})
      .catch(()=>{if(!iptal.signal.aborted)setHata(true)});
    return ()=>iptal.abort();
  },[tekrar]);
  useEffect(()=>{
    let acik=true;
    if(id!=null)AtkasSaglikService.oku(id).then(d=>{
      if(!Array.isArray(d))throw Error();
      if(acik)sakla(d);
    }).catch(()=>{if(acik)arsivMesaji('Bu sunucuda tarla arşivine erişilemiyor. Fotoğrafı kaydetmeden inceleyebilirsiniz.')});
    return ()=>{acik=false;sira.current++};
  },[id]);
  useEffect(()=>{if(sonuc)sonucAlani.current?.scrollIntoView({block:'start'})},[sonuc]);
  const bitkiler=useMemo(()=>Array.from(new Set([...ATKAS_URUN_ADLARI,parsel.ekiliUrun,...katalogBitkileri,
    ...rehber?.kartlar.flatMap(k=>k.bitkiler)??[],...rehber?.etiket.filter(t=>t.startsWith('+')).map(t=>t.slice(1))??[],
  ].filter((s):s is string=>!!s))).sort((a,b)=>a.localeCompare(b,'tr')),[rehber,parsel.ekiliUrun,katalogBitkileri]);
  function temizle(){
    sira.current++;sonuclandir(undefined);bildir('');bekle('');sifirla(i=>i+1);
  }
  function yeni(){
    otomatik.current=false;temizle();goster('');sec(undefined);isaretle([]);yaz('');kayitSec('');
  }
  async function yuklenen(f:File){
    if(foto)yeni();else temizle();
    otomatik.current=false;
    const is=sira.current;
    bekle('Fotoğraf hazırlanıyor…');
    try{
      const veri=await fotograf(f);
      if(sira.current===is){otomatik.current=true;goster(veri)}
    }catch(e){
      if(sira.current===is)bildir(e instanceof Error&&e.name==='Error'?e.message:'Dosya açılamadı. Net bir JPEG, PNG veya WebP fotoğrafı seçin.');
    }finally{if(sira.current===is)bekle('')}
  }
  useEffect(()=>{
    if(otomatik.current&&foto&&bitki&&rehber&&!busy){
      otomatik.current=false;
      void incele();
    }
  },[foto,bitki,rehber,busy]);
  async function incele(){
    if(!foto||!bitki||!rehber)return;
    temizle();
    const is=sira.current;
    bekle('Fotoğraf cihazınızda inceleniyor. İlk açılışta model indiriliyor…');
    try{
      const model=await import('./components/saglik/model.ts');
      const sonuc=await model.incele(foto,bitki,rehber,gozlem,secim);
      if(is===sira.current)sonuclandir(sonuc);
    }catch(e){
      if(import.meta.env.DEV)console.error(e instanceof Error?e.message:'Model çalıştırılamadı');
      if(is===sira.current)bildir('İnceleme çalışmadı. Bağlantınızı kontrol edip güncel bir tarayıcıda tekrar deneyin. Fotoğraftan sonuç üretilmedi.');
    }finally{if(is===sira.current)bekle('')}
  }
  async function kaydet(){
    if(!gecmis||id==null||!bitki||!foto)return;
    bekle('Kaydediliyor…');
    try{
      const aciklama=[...gozlem,secim?.ad,not].filter(Boolean).join(' — ');
      if(aciklama.length>1000)throw Error('Gözlem notunu kısaltın.');
      const g=await AtkasSaglikService.ekle(id,{bitki,not:aciklama,foto});
      sakla([g,...gecmis]);kayitSec(g.id);arsivMesaji('Tarlaya kaydedildi.');
    }catch(e){arsivMesaji(e instanceof Error?e.message:'Fotoğraf kaydedilemedi.')}
    finally{bekle('')}
  }
  async function sil(g:Gozlem){
    if(!gecmis||id==null||!window.confirm('Bu fotoğraf silinsin mi?'))return;
    bekle('Siliniyor…');
    try{await AtkasSaglikService.sil(id,g.id);sakla(gecmis.filter(x=>x.id!==g.id));if(kayitId===g.id)yeni();arsivMesaji('Kayıt silindi.')}
    catch{arsivMesaji('Kayıt silinemedi.')}finally{bekle('')}
  }
  const desteksiz=bitki&&rehber&&!rehber.etiket.some(t=>t.startsWith('+')&&urun(t.slice(1))===urun(bitki));
  const engelli=!!busy||!!mesaj||!!foto&&!sonuc||!!sonuc&&(sonuc.durum!=='sorun'||sonuc.adaylar[0]?.kart.alan==='bitki_besleme')||!!sonuc?.besin.length||!!(sonuc?.adaylar[0]&&!uygun(sonuc.adaylar[0].kart,bitki))||secim?.alan==='bitki_besleme'||!!(secim&&sonuc&&secim!==sonuc.adaylar[0]?.kart);
  const ipucu=sonuc?.adaylar[0]?.kart??(bitki&&secim&&uygun(secim,bitki)?secim:undefined);
  return <div className="bs">
    <header><h2>Bitki sağlığı ve fotoğraf incelemesi</h2>
      <p>Ürünü seçin, bitkinin net bir fotoğrafını çekin. Fotoğraf yüklenince inceleme cihazınızda otomatik başlar. Fotoğrafınız analiz için dışarı gönderilmez.</p>
    </header>
    <div className="bs-sutun">
      <section className="bs-kutu">
        <h3>1. Bitkinizi gösterin</h3>
        <label>Tarladaki ürün<select value={bitki} disabled={!!busy} onChange={e=>{
          temizle();urunSec(e.target.value);sec(undefined);isaretle([]);kayitSec('');
        }}><option value="">Ürün seçin</option>{bitkiler.map(b=><option key={b}>{b}</option>)}</select></label>
        {desteksiz&&<small>Bu ürün için sağlıklı yaprak örneği yok. Görüntüyü sorun örnekleriyle karşılaştırabilirsiniz.</small>}
        <div className="bs-foto">{foto?<img src={foto} alt="İncelenecek fotoğraf"/>:<>
          <Camera size={35}/><b>Yaprak veya sorunlu bölge</b>
          <span>Gün ışığında, net ve yakından çekin. Kadrajda tek bitki olsun.</span></>}</div>
        <div className="bs-ikili">
          {['Fotoğraf yükle','Kamera ile çek'].map((ad,i)=><label className="bs-dosya" key={ad}>{ad}
            <input type="file" disabled={!!busy} accept="image/jpeg,image/png,image/webp" capture={i?'environment':undefined}
              onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void yuklenen(f)}}/>
          </label>)}
        </div>
        <small>JPG, PNG veya WebP · En fazla 20 MB</small>
        {busy&&<p role="status">{busy}</p>}
        {foto&&!bitki&&<p className="bs-uyari">İncelemeyi başlatmak için tarladaki ürünü seçin.</p>}
        {foto&&<button className="bs-link" onClick={yeni} disabled={!!busy}>Fotoğrafı kaldır</button>}
      </section>
      <section className="bs-kutu">
        <h3>2. Ne fark ettiniz?</h3>
        <p>Hastalığın adını bilmeniz gerekmez. Yaprağın iki yüzüne bakın. Gördüğünüz işaretleri seçebilir veya rehberde arayabilirsiniz. Sonra fotoğrafı yeniden inceleyin.</p>
        <fieldset disabled={!!busy}>
          <div className="bs-isaret">{belirtiler.map(b=><button key={b} aria-pressed={gozlem.includes(b)}
            onClick={()=>{temizle();isaretle(gozlem.includes(b)?gozlem.filter(t=>t!==b):[...gozlem,b])}}>{b}</button>)}</div>
          {rehber?<GozlemSec key={bitki} rehber={rehber} bitki={bitki} secim={secim} sec={k=>{temizle();sec(k)}}/>:
            hata?<p role="alert">Rehber açılamadı. <button className="bs-link" onClick={()=>dene(tekrar+1)}>Tekrar dene</button></p>:<p>Rehber yükleniyor…</p>}
          <label>Uzmana notunuz · İsteğe bağlı<textarea value={not} maxLength={750} onChange={e=>yaz(e.target.value)} rows={2}
            placeholder="Ne zaman başladı? Hangi yapraklarda, kaç bitkide var?"/></label>
        </fieldset>
      </section>
    </div>
    <div className="bs-kutu bs-baslat">
      <div><b>{bitki||'Ürün seçin'} · {foto?'Fotoğraf hazır':'Fotoğraf bekleniyor'}</b>
        <p>İlk kullanımda yaklaşık 38 MB indirme gerekir. Fotoğrafı tarlaya kaydetmek gerekmez.</p>
      </div>
      <button className="bs-ana" disabled={!foto||!bitki||!!busy||!rehber} onClick={incele}>{sonuc?'Yeniden incele':'Fotoğrafı incele'}</button>
    </div>
    {mesaj&&<p className="bs-uyari" role="alert">{mesaj}</p>}
    <div ref={sonucAlani}>{sonuc&&<Degerlendirme sonuc={sonuc}/>}</div>
    <UzmanKatalogu key={oturum+'-'+!!sonuc} bitki={bitki} kayitlar={kayitlar} engelli={engelli} ipucu={ipucu}/>
    {id!=null&&<section className="bs-kutu">
      <h3>Tarla gözlem defteri</h3>
      {arsiv&&<p role="status">{arsiv}</p>}
      {gecmis&&<>
        <button className="bs-link" disabled={!!busy||!!kayitId||!bitki||!foto} onClick={kaydet}>Fotoğrafı ve notu tarlaya kaydet</button>
        {gecmis.map(g=><div className="bs-gecmis" key={g.id}>
          <img src={g.foto} alt={g.bitki}/>
          <button disabled={!!busy} onClick={()=>{yeni();kayitSec(g.id);goster(g.foto);urunSec(g.bitki);yaz(g.not)}}>
            <b>{g.bitki}</b> · {new Date(g.tarih).toLocaleDateString('tr-TR')}<p>{g.not}</p></button>
          <button disabled={!!busy} onClick={()=>void sil(g)}>Sil</button></div>)}
      </>}
    </section>}
    <p>Görsel karşılaştırma · DINOv2 ve ATKAS rehberleri · <a href="https://github.com/spMohanty/PlantVillage-Dataset" target="_blank" rel="noreferrer">PlantVillage</a></p>
  </div>;
}
