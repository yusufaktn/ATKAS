import {UretimTakvimi,BildirimKutusu,type TakvimBaglantisi} from './components/ortak/UretimTakvimi.tsx';
import {takvim} from './engine/uretimTakvimi.ts';
import {TarlaKatalogu} from './components/ortak/TarlaKatalogu.tsx';
import { TarlaIkizi } from './components/ortak/TarlaIkizi.tsx';
import { takip } from './engine/tarlaIkizi.ts';
import { EkimOnerisi } from './components/ortak/EkimOnerisi.tsx';
import { AylikIklimGrafigi } from './components/ortak/AylikIklimGrafigi.tsx';
import {useState,useEffect,useRef} from 'react';
import {LayoutDashboard,CalendarDays,CloudSun,Satellite,Droplets,History,ChartColumn,FileDown,MessageCircle,Map,ClipboardList,BookOpen,Leaf,ArrowUpRight,X} from 'lucide-react';
import type {ParselDto,DegerlendirmeYanitiDto} from './types/tarim.ts';
import {panelOzeti} from './services/panelOzeti.ts';
import {tarlaDefteri} from './services/apiServices.ts';
import {day,yearNow,tl,nfmt,tr,rotation,alerts,bookText,err,type Book,type Snapshot,type Shot,type Weather} from './logic9.ts';
import {AtkasUyduPaneli} from './AtkasUyduPaneli.tsx';
import {ndtext,ring} from './Maps9.tsx';
import {Water,WeatherBox,forecast} from './Water9.tsx';
import {Compare,Past,type Scenario} from './Season9.tsx';
import {deger8} from './Toprak8.ts';
import './pro9.css';
export type Hub9=TakvimBaglantisi & {guest?:boolean;initYear?:number;setYear?:(n:number)=>void;fields:ParselDto[];name:string;choose:(p:ParselDto)=>void};
type Props=Hub9 & {p:ParselDto;r:DegerlendirmeYanitiDto;busy:boolean;map:()=>void;logout:()=>void;open:(s:'ozet'|'muhasebe'|'uydu'|'saglik'|'ekonomi'|'ilac')=>void};
const tabs=['Genel bakış','Hava ve uyarılar','Uydu · Tarla sağlığı','Sulama','Geçmiş ve münavebe','Üretim takvimi','Ürün karşılaştır','PDF raporu'];
const icons=[LayoutDashboard,CloudSun,Satellite,Droplets,History,CalendarDays,ChartColumn,FileDown];
const examples=['Geçen yıl ne kazandım?','Gübre giderim ne kadar?','Sıradaki işlerim neler?','Yeşillik nasıl değişti?','Hangi ürünleri inceleyeyim?'];
function intent(q:string){
 const t=q.toLocaleLowerCase('tr-TR');
 const patterns:[RegExp,string][]=[[/sararı|sarar|leke|hastal|ilaç|zararlı|kurudu/,'belirti'],[/geçen (yıl|sene|sezon)|önceki yıl/,'onceki'],[/gübre.*(masraf|gider|para|tutar|harca|maliyet|ödedi)/,'gubre'],[/münavebe|rotasyon|geçmiş/,'rotasyon'],[/kazanç|kazand|harca|gelir|gider|defter|kâr|karım|masraf|bakiye/,'hesap'],[/yağ|don|sıcak|rüzg|uyarı|hava|dolu/,'hava'],[/sula|su ihtiya/,'sulama'],[/uydu|yeşil|ndvi|geliş/,'uydu'],[/takvim|görev|işler|bugün ne/,'takvim'],[/hasat|kaç kilo/,'hasat'],[/toprak|ph|tuz|ec değ/,'toprak'],[/ürün|ekeyim|ekebil|yetiş/,'urun']];
 return patterns.find(([k])=>k.test(t))?.[1]||'bilinmiyor'
}
export function Pro9({bildirim,ekimKaydet,takvimKaydet,guest,initYear,setYear,fields,name,choose,p,r,busy,map,logout,open}:Props){
 const [tab,setTab]=useState(0),[year,Y]=useState(initYear??yearNow()),[water,Share]=useState(''),[d,Data]=useState<Snapshot>(),[loadError,LE]=useState(''),[working,Work]=useState(false),[note,Note]=useState(''),[version,V]=useState(0);
 const [w,W]=useState<Weather>(),[metError,ME]=useState(''),[allow,Allow]=useState(false),[refresh,Refresh]=useState(0),[shot,S]=useState<Shot>();
 const [chat,Chat]=useState(false),[q,Q]=useState(''),[answer,Answer]=useState(''),[asking,Ask]=useState(false);
 const [rows,Rows]=useState<Scenario[]>([]);
 const urunler=r.sonuclar.slice(0,2).map(u=>u.urunAdi).join('|');
 useEffect(()=>{Rows(urunler?urunler.split('|').map(name=>({name,y:'',p:'',c:''})):[])},[urunler,p.id]);
 const id=p.id,owns=typeof id==='number'&&fields.some(x=>x.id===id),area=Number(p.alanDekar)||0;
 useEffect(()=>{S(undefined);W(undefined);Allow(false);Share('');Note('')},[id]);

 const ready=owns&&ring(p).length>=3;
 const root=useRef<HTMLDivElement>(null);
 const go=(t:number)=>{setTab(t);Note('');root.current?.scrollTo(0,0)};
 useEffect(()=>{
  if((p.ornekMi || (!id&&!ring(p).length)) && fields.length && !busy)choose(fields[0])
 },[id,fields,busy,p.ornekMi]);
 const [hedef,hedefSec]=useState<{id?:number;tarih:string}>();
 const goster=(f:ParselDto,tarih:string)=>{
   if(working||busy)return;
   if(f.id!==id)choose(f);
   const y=+tarih.slice(0,4);
   hedefSec({id:f.id,tarih});Y(y);setYear?.(y);go(5);
 };
 const ids=fields.map(f=>f.id).filter((n):n is number=>n!=null).join(',');
 useEffect(()=>{
  Data(undefined);LE('');Answer('');
  if(!owns || !id)return;
  const ctrl=new AbortController();
  panelOzeti(id,year,ids.split(',').map(Number),new globalThis.Map(),ctrl.signal,(n,y,signal)=>tarlaDefteri(n,y).listele(signal))
    .then(v=>{if(!ctrl.signal.aborted)Data(v)})
    .catch(e=>{if(!ctrl.signal.aborted)LE(err(e))});
  return ()=>ctrl.abort();
 },[id,year,version,owns,ids]);
 useEffect(()=>{
  if(!ready||!allow){W(undefined);ME('');return}
  let active=true,ctrl:AbortController|undefined;
  const load=async()=>{ctrl?.abort();ctrl=new AbortController();const c=ctrl;ME('Tahmin alınıyor…');
   try{const data=await forecast(p,AbortSignal.any([c.signal,AbortSignal.timeout(16000)]));if(active&&!c.signal.aborted){W(data);ME('')}}
   catch(e){if(active&&!c.signal.aborted){W(undefined);ME('Tahmin kullanılamıyor. '+err(e))}}};
  void load();const timer=setInterval(()=>void load(),1800000);
  const back=()=>{if(document.visibilityState==='visible')void load()};
  document.addEventListener('visibilitychange',back);
  return()=>{active=false;ctrl?.abort();clearInterval(timer);document.removeEventListener('visibilitychange',back)}
 },[allow,ready,id,refresh,p.merkezEnlem,p.merkezBoylam]);
 const weather=w&&w.days[0]?.date===day()&&Date.now()-w.at<3600000?w:undefined;
 const risks=weather?alerts(weather):[],curr=d?.past[0],book=d?.book;
 const crop=book?.urun||((p.ekiliYil===year || (year===yearNow() && takip(p.toprak??{})))?p.ekiliUrun:'')||'';
 const secili=fields.find(f=>f.id===id)??p;
 const isler=takvim(secili,year,bildirim.tarih);
 const devam=year===+bildirim.tarih.slice(0,4)?takvim(secili,year+1,bildirim.tarih):[];
 const todo=[...isler,...devam].filter(t=>!t.done&&t.date>=bildirim.tarih);
 const calistir=async(is:()=>Promise<void>)=>{
   if(working||!owns)return false;
   Work(true);Note('');
   try{await is();Note('Takvim kaydedildi.');Answer('');return true}
   catch(e){Note(err(e));return false}
   finally{Work(false)}
 };
 const save=async(b:Book)=>{
 if(working||!owns||!d)return false;
 Work(true);Note('');
 try{
   const yeni=b.kayitlar.find(k=>!d.book.kayitlar.some(r=>r.id===k.id));
   if(yeni){
     const {tarih,tur,kategori,miktar,birim,fiyat,not}=yeni;
     await tarlaDefteri(id!,year).ekle({tarih,tur,kategori,miktar,birim,birimFiyati:fiyat,not});
     Note('Gider deftere kaydedildi.');
   }
   V(x=>x+1);Answer('');return true}
 catch(e){Note(err(e)+' Önce kayıtları yenileyin.');return false}
 finally{Work(false)}
 };
 const pdf=async()=>{if(!d||busy)return;Work(true);Note('PDF hazırlanıyor…');try{const {report}=await import('./Report9.ts');await report(p,{...d,book:{...d.book,plan9:todo}},r,weather,shot,rows,water);Note('PDF oluşturuldu. İndirilenler klasörüne bakın.')}catch(e){Note('PDF oluşturulamadı. '+err(e))}finally{Work(false)}};
 const ask=async(question:string)=>{
 if(!d||!curr||!question.trim()||asking)return;Ask(true);Q(question);Answer('');
 let topic=intent(question),mode='Kayıtlardan';
 const replies:Record<string,string>={
 hesap:bookText(curr),onceki:(year-1)+' • '+bookText(d.past[1]),gubre:'Gübre olarak kaydedilen gider '+tl(curr.fert)+'. Eksik kayıtları defterden kontrol edin.',
 hasat:curr.kg==null?'Defterde hasat miktarı yok.':nfmt(curr.kg)+' kg'+(area>0?' • '+nfmt(curr.kg/area)+' kg/dönüm':''),
 uydu:ndtext(shot),hava:weather?(risks.join(' ')||'Seçilen hava eşikleri aşılmadı. MGM uyarılarını kontrol edin.'):'Hava ve uyarılar bölümünden veriyi açın.',
 takvim:todo.slice(0,6).map(t=>tr(t.date)+' '+t.title).join(' • ')||'Açık iş yok.',
 sulama:water||(p.sulamaDurumu==='yok'?'Sulama imkânı yok olarak kayıtlı. Su kaynağını doğrulayın.':'Sulama bölümünden tüketim ve su açığını hesaplayın. Debi, verim ve kök nemi olmadan süre önermiyorum.'),
 urun:r.plan&&!r.plan.ilkAday?r.plan.aciklama:r.sonuclar.length?'İlk incelenecek adaylar • '+r.sonuclar.slice(0,3).map(x=>x.urunAdi+' ('+x.eksikVeriUyarisi+')').join(', ')+'. Bunlar kesin ekim tavsiyesi değildir.':r.genelUyari||'Öneri yok.',
 toprak:deger8(p,p.toprak||{}).bilgi,rotasyon:rotation(d.past),belirti:'Önce ziraat mühendisine danışın. Sulama düzenini, belirtilerin dağılımını ve yaprak altlarını kaydedin. Bitki sağlığı ekranına fotoğraf ekleyin. Bu sohbet tanı veya ilaç reçetesi vermez.'};
 Answer(mode+' · '+p.parselAdi+' · '+year+'\n'+(replies[topic]||'Bu soruyu kayıtlarla yanıtlayamıyorum. Hava, toprak, hasat, ürün, takvim veya gelir gider sorun.'));Ask(false)
 };
 const metric=(title:string,value:string,sub:string)=><article><small>{title}</small><strong>{value}</strong><span>{sub}</span></article>;
 const met=<div className="a9met"><label><input type="checkbox" checked={allow} onChange={e=>Allow(e.target.checked)}/> Hava için yaklaşık tarla konumunu Open-Meteo’ya gönder</label>{allow&&<button onClick={()=>Refresh(x=>x+1)}>Yenile</button>}{metError&&<span role="status">{metError}</span>}</div>;
 const list=<div className="a9actions"><button disabled={working} onClick={()=>open('ozet')}>Tarla özeti ve uygun ürünler</button><button disabled={working} onClick={()=>open('muhasebe')}>Muhasebe defteri</button><button disabled={working} onClick={()=>open('uydu')}>Tüm uydular</button><button disabled={working} onClick={()=>open('saglik')}>Bitki sağlığı ve katalog</button><button disabled={working} onClick={()=>open('ekonomi')}>Tohum ve fiyatlar</button></div>;
 return <div className="ak9" ref={root}>
 <header><div className="a9width"><img src="/ak7/logo.webp" alt="ATKAS"/><style>{`
 .ak9 .a91links{display:grid;grid-template-columns:repeat(6,auto);gap:8px}
 .ak9 .a91links button{min-height:44px}
 .ak9 .a91links button:focus-visible{outline:3px solid #56852a;outline-offset:2px}
 .ak9 .a91links button:disabled{cursor:default}
 @media(max-width:980px){
 .ak9 .a91links{order:3;width:100%;grid-template-columns:repeat(6,minmax(0,1fr));padding-bottom:12px}
 .ak9 .a91links button{padding:7px 4px}
 }
 @media(max-width:650px){.ak9 .a91links{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}}
 @media(max-width:350px){.ak9 .a91links button{font-size:12px;gap:4px}}
 `}</style>
 <div className="a91links" role="group" aria-label="Tarla kısayolları">
 <button onClick={()=>open('uydu')} disabled={working}><Satellite size={17}/> Uydu</button>
 <button onClick={map} disabled={working}><Map size={17}/> Haritayı aç</button>
 <button onClick={()=>open('ozet')} disabled={working||busy||(!owns&&!ring(p).length)}><ClipboardList size={17}/> Tarla özeti</button>
 <button onClick={()=>open('ilac')} disabled={working}><BookOpen size={17}/> Kataloglar</button>
 <button onClick={()=>open('muhasebe')} disabled={working||busy||!owns} title={owns?'Seçili tarlanın muhasebe defteri':'Önce bir tarla kaydedin ve seçin'}><BookOpen size={17}/> Defter</button>
 <button onClick={()=>open('saglik')} disabled={working||busy}><Leaf size={17}/> Bitki sağlığı</button>
 </div><button onClick={logout} disabled={working}>{guest?'Ana sayfa':'Çıkış yap'}</button></div></header>
 <main className="a9width">
 <div className="a9hero"><div><small>{tr(day())} · LAPSEKİ</small><h1>Kontrol paneli · Hoş geldin, {name.split(' ')[0]}</h1><p>{fields.length} kayıtlı tarla · {nfmt(fields.reduce((n,f)=>n+Number(f.alanDekar||0),0))} dönüm</p></div>
 <div className="a9pick"><label>Tarla<select disabled={busy||working||asking} value={owns?id:''} onChange={e=>{const f=fields.find(x=>x.id===+e.target.value);if(f){hedefSec(undefined);choose(f)}}}>{!owns&&<option value="">Tarla seçin</option>}{fields.map(x=><option key={x.id} value={x.id}>{x.parselAdi} · {x.koyMahalle}</option>)}</select></label>
 <label>Sezon<select value={year} disabled={working||asking} onChange={e=>{hedefSec(undefined);Y(+e.target.value);setYear?.(+e.target.value);Rows(rows.map(x=>({...x,p:'',c:'',y:''})));Share('');Data(undefined);Note('');Answer('')}}>{Array.from({length:12},(_,i)=>yearNow()+1-i).map(x=><option key={x}>{x}</option>)}</select></label></div></div>
 {!ready?<section><h2>{fields.length?'Tarla seçin veya haritadan devam edin':'İlk tarlanızı haritadan kaydedin'}</h2><p>Kaydınız yüklendiğinde üretim paneli açılır. Haritada çizdiğiniz alanı kaydetmeden de inceleyebilirsiniz.</p><button className="primary" onClick={map}>Haritaya git →</button><button onClick={()=>open('saglik')}>Kataloğa git</button>{ring(p).length>0&&<button disabled={working} onClick={()=>open('ozet')}>Çizimi incele</button>}</section>:<>
 <nav aria-label="Üretim araçları">{tabs.map((x,i)=>{const Icon=icons[i];return <button key={x} aria-pressed={i===tab} disabled={working} onClick={()=>go(i)}><Icon size={18}/>{x}</button>})}</nav>
 <div className="a9line"><h2>{p.parselAdi} · {nfmt(area)} dönüm</h2><button disabled={working} onClick={()=>{V(x=>x+1);Note('')}}>Kayıtları yenile</button></div>
 {note&&<p role="status" className="a9warn">{note}</p>}
 {[0,4,5,7].includes(tab)&&(loadError?<p className="a9warn">{loadError}</p>:!d?<p role="status">Defterler okunuyor…</p>:null)}
 {tab===0&&<>
 <BildirimKutusu bildirim={bildirim} git={goster}/>
 <TarlaIkizi parsel={p} toprak={p.toprak??{}}/>
 {takip(p.toprak??{}) && <TarlaKatalogu parsel={p} toprak={p.toprak??{}}/>}
 <div className="a9cards">{metric('Tüm tarlalar · '+year,d?.all.count?tl(d.all.gider):'—','Kayıtlı gider')}{metric('Seçili tarla',curr?.count?tl(curr.net):'—',curr?.closed?'Kapalı sezon farkı':'Gelir − gider')}{metric('Sıradaki işler',String(todo.length),devam.length?'Seçili tarla · '+year+'–'+(year+1):'Seçili tarla · '+year)}{metric('Son görüntü',shot?tr(shot.date):'—','Bu oturum • Sentinel-2')}</div>
 {!busy && !takip(p.toprak??{}) && <EkimOnerisi key={id} parsel={p} sonuc={r}/>}
 {busy ? <div role="status">Parsel iklimi yükleniyor…</div> :
   <AylikIklimGrafigi key={id} iklim={r.iklim} konum={p.parselAdi || p.koyMahalle || 'Seçili parsel'} />}
 <div className="a9split"><section><div className="a9line"><h2>Bugün ve önümüzdeki hafta</h2><CloudSun size={28}/></div>
 {weather?<><h3>{weather.temp==null?'':nfmt(weather.temp)+' °C · '}{risks.length} uyarılı gün / dönem</h3><p>{risks[0]||'Uygulama eşikleri aşılmadı.'}</p><p>Open-Meteo · {new Date(weather.at).toLocaleTimeString('tr-TR',{timeZone:'Europe/Istanbul'})}</p></>:<p>Don, yağış, sıcaklık, dolu ve rüzgâr kontrolleri için hava verisini açın.</p>}{met}<button onClick={()=>go(1)}>Haftaya bak <ArrowUpRight size={16}/></button></section>
 <section><h2>Sıradaki işler</h2>{todo.length?todo.slice(0,3).map(t=><button className="ut-sirada" key={t.id} onClick={()=>goster(secili,t.date)}><b>{t.title}</b>{tr(t.date)}</button>):<p>{year} yılında yaklaşan iş yok. Ürün ve ekim tarihini takvimden kaydedebilirsiniz.</p>}<button onClick={()=>go(5)}>Takvimi aç →</button></section></div>
 <section><h2>Tarla araçları</h2>{list}</section>
 <section><h2>Yeşillik takibi</h2><p>{ndtext(shot)}</p>{shot?.prev!=null&&shot.avg-shot.prev<=-.1&&<p className="a9warn">Yeşillik göstergesi en az 0,10 düştü. Bu bir kontrol eşiğidir. Hasat, farklı bulut maskeleri ve tarladaki değişimleri karşılaştırın.</p>}<button onClick={()=>go(2)}>Renkli haritayı aç →</button></section>
 </>}
 {(tab===1||tab===3||tab===5)&&met}
 {tab===1&&(weather?<WeatherBox w={weather}/>:<section>Tahmin yüklendiğinde uyarılar burada görünür. Veri yokluğu risk olmadığı anlamına gelmez.</section>)}
 {tab===2&&<AtkasUyduPaneli key={id} parsel={p} onShot={S}/>}
 <div hidden={tab!==3}><Water key={year} share={Share} p={p} w={weather} crop={crop}/></div>
 {tab===4&&d&&<Past rows={d.past} area={area}/>}
 {tab===5&&<UretimTakvimi key={JSON.stringify([id,year,secili.toprak?.ekiliUrun,secili.toprak?.ekimTarihi])}
   git={d=>goster(secili,d)} hedef={hedef?.id===id&&hedef?.tarih.startsWith(String(year))?hedef.tarih:undefined}
   p={secili} yil={year} isler={isler} hava={weather} kilit={working||busy} defter={book}
   bildirim={bildirim} ekimKaydet={ekimKaydet} takvimKaydet={takvimKaydet} calistir={calistir} gider={save}/>}
 {tab===6&&(r.sonuclar.length>=2&&!busy?<Compare rows={rows} set={Rows} list={r.sonuclar} area={area}/>:<section>Ürün listesi hazır değil. Arazi ve ürün bilgilerini kontrol edin.</section>)}
 {tab===7&&<section><h2>Tarla raporu · {year}</h2><p>Parsel krokisi, toprak ve ürün bilgileri, son beş sezon, uyarılar, takvim ve varsa kayıtlı uzman notu.</p><p>{shot?.image?'Renkli uydu görüntüsü hazır.':'Görüntü eklemek için önce Yeşillik haritasını sorgulayın.'} {water?'Sulama hesabı eklenecek. ':''}{weather?'Hava tahmini hazır.':'Hava verisi eklenmeyecek.'}</p><p>Sezon seçimi defter ve takvimi değiştirir. Toprak, uydu ve hava bölümleri kendi gözlem tarihlerini kullanır.</p><button disabled={!d||busy||working} className="primary" onClick={()=>void pdf()}>PDF indir <FileDown size={17}/></button></section>}
 {tab!==0&&<section>{list}</section>}
 {chat?<aside aria-label="ATKAS asistanı"><div className="a9line"><h2>ATKAS asistanı</h2><button aria-label="Kapat" onClick={()=>Chat(false)}><X size={19}/></button></div><p>{p.parselAdi} · {year}</p><div className="a9chips">{examples.map(x=><button key={x} disabled={!d||asking} onClick={()=>void ask(x)}>{x}</button>)}</div><p role="status" style={{whiteSpace:'pre-line'}}>{asking?'Soru işleniyor…':answer}</p>
 <form onSubmit={e=>{e.preventDefault();void ask(q)}}><label>Sorunuzu yazın<input value={q} maxLength={350} onChange={e=>Q(e.target.value)}/></label>
 <button disabled={!q.trim()||asking||!d} className="primary">Sor</button></form></aside>:<button className="a9float primary" onClick={()=>Chat(true)}><MessageCircle size={19}/> Asistana sor</button>}
 </>}
 </main></div>
}
