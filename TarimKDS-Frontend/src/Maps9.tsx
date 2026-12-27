import L from 'leaflet';
import {useEffect,useRef,useState} from 'react';
import type {ParselDto} from './types/tarim.ts';
import {tr,nfmt,type Shot} from './logic9.ts';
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
