import L from 'leaflet';
import {useEffect,useRef,useState} from 'react';
import {AtkasUyduService} from './services/apiServices.ts';
import type {ParselDto} from './types/tarim.ts';
import {day,err,tr,nfmt,type Shot} from './logic9.ts';
export function ring(p:ParselDto):[number,number][]{
 try{const v=JSON.parse(p.poligonKoordinatJson);return Array.isArray(v)&&v.length>=3&&v.every(c=>Array.isArray(c)&&c.length===2&&c.every(Number.isFinite))?v:[]}catch{return []}
}
export function Geo9({p,shot}:{p:ParselDto;shot?:Shot}){
 const host=useRef<HTMLDivElement>(null),[opacity,O]=useState(.87);
 const layer=useRef<L.ImageOverlay|null>(null);
 useEffect(()=>{
  const pts=ring(p);if(!host.current||!pts.length)return;
  const m=L.map(host.current,{scrollWheelZoom:false,maxZoom:20});
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxNativeZoom:19,maxZoom:20,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(m);
  const poly=L.polygon(pts,{color:'#16362b',weight:2,fillOpacity:shot?.image?0:.17}).addTo(m);
  m.fitBounds(poly.getBounds(),{padding:[24,24],maxZoom:18});
  if(shot?.image)layer.current=L.imageOverlay(shot.image,poly.getBounds(),{opacity,className:'ak9pixels'}).addTo(m);
  const ro=new ResizeObserver(()=>m.invalidateSize());ro.observe(host.current);
  return ()=>{ro.disconnect();m.remove();layer.current=null}
 },[p.poligonKoordinatJson,shot?.image]);
 return <><div ref={host} className="a9map" aria-label="Seçili tarla ve yeşillik katmanı"/>{shot?.image&&<label>Katman görünürlüğü<input type="range" min={0} max={1} step={.01} value={opacity} onChange={e=>{O(+e.target.value);layer.current?.setOpacity(+e.target.value)}}/></label>}</>
}
export function ndtext(s?:Shot){
 if(!s)return 'Henüz geçerli bir uydu gözlemi yüklenmedi.';
 return tr(s.date)+' • NDVI '+s.avg.toFixed(3).replace('.',',')+' • Kullanılabilir alan örnekleri %'+nfmt(s.cover)+'. '+(s.prev==null?'Karşılaştırma için ikinci görüntü gerekli.':tr(s.prevDate!)+' tarihine göre '+(Math.abs(s.avg-s.prev)<.001?'benzer.':s.avg<s.prev?'yeşillik azalmış. Hasat, biçim ve gelişim dönemini kontrol edin.':'yeşillik artmış.'))+' Bu bir sağlık yüzdesi değildir.'
}
export function Satellite({p,s,set}:{p:ParselDto;s?:Shot;set:(x?:Shot)=>void}){
 const [start,A]=useState(day(-29)),[end,B]=useState(day()),[ok,C]=useState(false),[busy,D]=useState(false),[msg,M]=useState('');
 const mounted=useRef(false);
 useEffect(()=>{mounted.current=true;return ()=>{mounted.current=false}},[]);
 async function run(){
  D(true);M('');set(undefined);
  try{
   const data=await AtkasUyduService.analiz({id:p.id,sensor:'s2',start,end:new Date(Date.parse(end)+86400000).toISOString().slice(0,10),onay:true});
   if(!mounted.current)return;
   const rows=data.rows.filter((x:any)=>Number.isFinite(x.values.NDVI)),r=rows[0],b=rows[1];
   if(!r)throw Error('Yeterli açık görüntü bulunamadı. Tarih aralığını genişletin.');
   const img=data.map9===true&&data.imageDate===r.date&&data.image?.startsWith('data:image/png;base64,')?data.image:'';
   set({image:img,date:r.date,avg:r.values.NDVI,cover:r.quality?.NDVI?.coverage??r.coverage,prev:b?.values.NDVI,prevDate:b?.date});
   if(!img)M('Sayısal sonuç var. Renk katmanı alınamadığı için yalnızca sınır gösteriliyor.');
  }catch(e){M(err(e))}finally{D(false)}
 }
 return <div className="a9split"><section><h2>Sentinel-2 • Yeşillik haritası</h2><Geo9 p={p} shot={s}/>{s?.image&&<div className="a9legend">{['Çok az · <0,2','Seyrek · 0,2–0,4','Orta · 0,4–0,6','Yoğun · ≥0,6'].map((x,i)=><span key={x}><i style={{background:['#b83b35','#e08b35','#ebcc4b','#167745'][i]}}/>{x}</span>)}</div>}<p>{ndtext(s)}</p><p>20 m hücreler. Yakınlaştırma yeni ayrıntı eklemez. Saydam bölgelerde ölçüm yoktur. Renkler yeşillik sınıflarıdır. Kırmızı alan yeni ekim veya açık toprak da olabilir.</p></section>
 <section><h2>Görüntü seç</h2><fieldset disabled={busy}><label>Başlangıç<input type="date" max={end} value={start} onChange={e=>A(e.target.value)}/></label><label>Son gün dahil<input type="date" min={start} max={day()} value={end} onChange={e=>B(e.target.value)}/></label><p>En fazla 90 gün. Son 24 aday görüntü taranır.</p><label><input type="checkbox" checked={ok} onChange={e=>C(e.target.checked)}/> Bu tarla sınırı ve tarihlerin Google Earth Engine’e gönderilmesine izin veriyorum.</label>
 <button className="primary" disabled={!ok||!start||!end||end<start||end>day()||Date.parse(end)-Date.parse(start)>=90*86400000} onClick={()=>void run()}>{busy?'Görüntü işleniyor…':'Son geçerli görüntüyü getir'}</button></fieldset><p role="status">{msg}</p></section></div>
}
