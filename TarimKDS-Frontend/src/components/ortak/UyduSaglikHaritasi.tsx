import {useEffect,useMemo,useRef,useState} from 'react';
import L from 'leaflet';
import type {ParselDto} from '../../types/tarim.ts';
import {ring} from '../../Maps9.tsx';
import {konum,gostergeler,kontrolNoktalari,type Izgara,type Indeks} from './uyduHucreleri.ts';

const sayi=(n:number)=>n.toLocaleString('tr-TR',{maximumFractionDigits:3});
const gun=(d:string)=>d.slice(0,10).split('-').reverse().join('.');
export function UyduSaglikHaritasi({parsel,grids}:{parsel:ParselDto;grids:Izgara[]}){
  const [indeks,sec]=useState<Indeks>('NDVI'),[tarih,tarihSec]=useState(0);
  const host=useRef<HTMLDivElement>(null);
  const fark=tarih===2;
  const secili=grids[tarih]??grids[0];
  const onceki=useMemo(()=>new Map(grids[1]?.cells.map(h=>[konum(h),h])),[grids]);
  const ortak=useMemo(()=>grids[0]?.cells.filter(h=>onceki.has(konum(h)))??[],[grids,onceki]);
  const g=gostergeler[indeks];
  const renkler=fark?['#a7402d','#ded8bc','#176c68']:g.renk;
  const noktalar=useMemo(()=>kontrolNoktalari(grids[0]?.cells??[],grids[1]?.cells??[]),[grids]);
  useEffect(()=>{
    if(!host.current||!secili)return;
    const sinir=ring(parsel);
    if(!sinir.length)return;
    const map=L.map(host.current,{scrollWheelZoom:false,preferCanvas:true,maxZoom:20});
    const polygon=L.polygon(sinir,{color:'#213e31',fillOpacity:0,weight:2}).addTo(map);
    map.fitBounds(polygon.getBounds(),{padding:[22,22],maxZoom:18});
    // Each marker shows the actual centre of a valid 20 m cell.
    for(const h of fark?ortak:secili.cells){
      const v=fark?h[g.sutun]-onceki.get(konum(h))![g.sutun]:h[g.sutun];
      const seviye=fark?(v<=-0.08?0:v>=0.08?2:1):g.esikler.filter(e=>v>=e).length;
      L.circle([h[0],h[1]],{radius:10,stroke:false,fillColor:renkler[seviye],fillOpacity:0.95})
        .bindTooltip(indeks+(fark?' değişimi · ':' · ')+sayi(v)).addTo(map);
    }
    if(tarih!==1)noktalar.forEach((n,i)=>{
      L.marker([n.h[0],n.h[1]],{icon:L.divIcon({className:'',html:'<b style="display:grid;place-items:center;background:#182f39;color:white;border:2px solid white;border-radius:100%;width:26px;height:26px">'+(i+1)+'</b>',iconSize:[26,26]})})
        .bindPopup(n.su?'Kök çevresindeki nemi ve sulama dağılımını kontrol edin.':'Bitki sıklığını ve sıra boşluklarını kontrol edin.').addTo(map);
    });
    const ro=new ResizeObserver(()=>map.invalidateSize());ro.observe(host.current);
    return ()=>{ro.disconnect();map.remove()};
  },[secili,parsel.poligonKoordinatJson,indeks,g,noktalar,tarih,ortak,onceki]);
  if(!secili)return <p>Harita için kullanılabilir hücre alınamadı.</p>;
  return <section className="my-4 rounded-xl border p-4"><h4 className="text-lg font-bold">Tarla sağlık haritası</h4>
    <div className="my-3 flex flex-wrap gap-2">{(Object.keys(gostergeler) as Indeks[]).map(k=><button type="button" key={k} aria-pressed={indeks===k} className={'rounded-lg border p-2 '+(indeks===k?'bg-green-900 text-white':'bg-white')} onClick={()=>sec(k)}>{gostergeler[k].ad} · {k}</button>)}</div>
    <label>Görüntü tarihi <select className="max-w-full rounded border p-2" value={tarih} onChange={e=>tarihSec(+e.target.value)}>{grids.map((r,i)=><option key={r.date} value={i}>{gun(r.date)} · {i?'önceki':'son görüntü'}</option>)}{ortak.length>0&&<option value={2}>İki tarih arasındaki değişim</option>}</select></label>
    {ortak.length>0 && <div className="mt-3 rounded-lg bg-green-50 p-3">
      <b>{indeks} · Aynı {ortak.length} hücrede değişim</b>
      <p>{gun(grids[1].date)} → {gun(grids[0].date)}</p>
      <p>{sayi(ortak.reduce((sum,h)=>sum+onceki.get(konum(h))![g.sutun],0)/ortak.length)} → {sayi(ortak.reduce((sum,h)=>sum+h[g.sutun],0)/ortak.length)}</p>
      <button type="button" className="mt-2 rounded-lg border border-green-800 px-3 py-2" onClick={()=>tarihSec(fark?0:2)}>
        {fark?'Son görüntüye dön':'Değişimi haritada göster'}
      </button>
    </div>}
    <div ref={host} className="relative z-0 my-3 h-80 rounded-xl bg-stone-100" aria-label={g.ad+' haritası'}/>
    <div className="flex flex-wrap gap-3 text-sm">{renkler.map((renk,i)=><span key={renk}><i style={{background:renk}} className="mr-1 inline-block size-3 rounded-sm"/>{fark?['En az 0,08 düşüş','Küçük fark','En az 0,08 artış'][i]:i===0?'< '+sayi(g.esikler[0]):i===3?'≥ '+sayi(g.esikler[2]):sayi(g.esikler[i-1])+' – '+sayi(g.esikler[i])}</span>)}</div>
    <p className="my-2">{fark && "Yalnızca iki tarihte de açık olan yerler karşılaştırıldı. "}{g.bilgi}</p><small>Her renkli nokta 20 m’lik bir ölçüm hücresini gösterir. Boş bölgelerde kullanılabilir ölçüm yoktur. Renk aralıkları haritayı okumak içindir.</small>
    {!ortak.length&&<p className="mt-2">Nem düşüşünü değerlendirmek için iki görüntüde de ölçülebilen ortak noktalar gerekiyor.</p>}
    <h4 className="mt-4 font-bold">Son görüntüde saha kontrolü · {gun(grids[0].date)}</h4>
    {noktalar.length===0?<p>Bu görüntüde belirlenen karşılaştırma eşiklerini aşan kontrol noktası bulunmadı.</p>:<ol className="mt-2 space-y-2">{noktalar.map((n,i)=><li key={i} className="rounded-lg bg-stone-50 p-2"><b>{i+1}. {n.zayif?'Tarla geneline göre seyrek örtü':''}{n.zayif&&n.su?' · ':''}{n.su?'Su stresi şüphesi':''}</b><br/>{n.zayif?'NDVI '+sayi(n.h[2])+'. Sırada boşluk, geç çıkış veya hasat izi arayın. ':''}{n.su?'Aynı noktada NDMI '+sayi(n.dusus)+' düştü. Bitki ve toprak nemini yerinde kontrol edin. ':''}<br/><a className="underline" href={'https://www.google.com/maps/search/?api=1&query='+n.h[0]+','+n.h[1]} target="_blank" rel="noreferrer">{n.h[0].toFixed(5)}° K, {n.h[1].toFixed(5)}° D · Yol tarifinde aç</a></li>)}</ol>}
    <details className="mt-2 text-sm"><summary>Kontrol noktaları nasıl seçildi?</summary>NDVI tarlanın en düşük beşte birlik dilimindeyse ve ortanca değerden en az 0,08 düşükse seyrek örtü işaretlenir. NDVI en az 0,25 olan hücrelerde önceki açık görüntüye göre NDMI en az 0,08 düşerse nem kontrolü önerilir. Bunlar inceleme önceliği için kullanılan eşiklerdir. Birbirinden en az 50 m uzakta en fazla dört nokta gösterilir.</details>
  </section>;
}
