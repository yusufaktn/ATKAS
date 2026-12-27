// ATKAS_V6_1
import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import type { DegerlendirmeYanitiDto, ToprakAnaliziDto } from '../../types/tarim.ts';
interface Props { toprak: ToprakAnaliziDto; sonuc?: DegerlendirmeYanitiDto|null; varsayilanAcik?: boolean; haritaYuzenMod?: boolean; alanDekar?: number; }
const parse=(s:string)=>/^\d+(?:[.,]\d+)?$/.test(s.trim())?Number(s.replace(',','.')):NaN;
const fmt=(n:number)=>n.toLocaleString('tr-TR',{maximumFractionDigits:4});
const input='mt-1 block w-full min-w-0 rounded-lg border border-[#cddacf] bg-white px-3 py-2 text-base';
const periods=['Ekim / dikim öncesi','Büyüme dönemi','Çiçeklenme','Meyve / ürün gelişimi','Hasat sonrası'];
function Calculator({area}:{area?:number}){
 const [a,A]=useState(''),[period,P]=useState(periods[0]),[mode,M]=useState(0),[dose,D]=useState(['','','']),[bag,B]=useState('');
 const land=a===''?Number(area):parse(a);
 const valid=Number.isFinite(land)&&land>0;
 const product=land*parse(dose[0]),weight=parse(bag);
 const names=mode?['Azot (N)','Fosfor (P₂O₅)','Potasyum (K₂O)']:['Dönüme kaç kg gübre?'];
 return <div className="text-sm text-[#203d2a]">
 <div className="my-3 flex flex-wrap gap-2">{['Gübre ve çuval hesabı','Besin hesabı (NPK)'].map((title,i)=><button key={title} type="button" aria-pressed={mode===i} className={'rounded-lg px-3 py-2 font-bold '+(mode===i?'bg-[#1E4620] text-white':'bg-gray-100')} onClick={()=>{if(mode!==i){M(i);D(['','',''])}}}>{title}</button>)}</div>
 <p className="mb-3">{mode?'Tahlile göre verilen besin miktarlarını kg/dönüm olarak girin. Çuval üzerindeki yüzdeleri buraya yazmayın.':'Ziraat mühendisinin bu dönem için önerdiği hazır gübre miktarını girin. Her gübreyi ayrı hesaplayın.'}</p>
 <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,160px),1fr))',gap:12}}>
 <label>Tarla (dönüm)<input className={input} inputMode="decimal" value={a} placeholder={area?fmt(area):'Alan girin'} onChange={e=>A(e.target.value)}/></label>
 <label>Uygulama dönemi<select className={input} value={period} onChange={e=>{P(e.target.value);D(['','',''])}}>{periods.map(t=><option key={t}>{t}</option>)}</select></label>
 {names.map((name,i)=>{const total=land*parse(dose[i]);return <label key={name}>{name}{mode?' · kg/dönüm':''}<input className={input} inputMode="decimal" value={dose[i]} placeholder="kg / dönüm" onChange={e=>D(dose.map((s,j)=>j===i?e.target.value:s))}/>{dose[i]&&!Number.isFinite(parse(dose[i]))&&<small>Geçerli bir miktar girin.</small>}{!!mode&&valid&&Number.isFinite(total)&&<strong className="block mt-1">Tarlaya {fmt(total)} kg {name}</strong>}</label>})}
 {!mode&&<label>Bir çuval kaç kg?<input className={input} inputMode="decimal" value={bag} onChange={e=>B(e.target.value)} placeholder="İsteğe bağlı"/></label>}
 </div>
 <div role="status" className="my-3 rounded-xl bg-green-50 p-3">{!valid?'Tarla alanını kontrol edin. 1 dönüm = 1 dekar.':mode?'Her besin ayrı hesaplanır. Bu sonuçları toplayıp gübre olarak uygulamayın.':!Number.isFinite(product)?'Tarla alanı × dönüme önerilen miktar = toplam gübre.':<><strong className="text-lg">{fmt(land)} dönüm için toplam {fmt(product)} kg gübre</strong>{bag&&(Number.isFinite(weight)&&weight>0&&Number.isFinite(product/weight)?<p>{fmt(product/weight)} çuval eder. Küsuratı yukarı yuvarlamayın, kalan miktarı tartın.</p>:<p>Çuval ağırlığını kontrol edin.</p>)}</>}</div>
 <details><summary className="cursor-pointer font-semibold">Azot, fosfor ve potasyum ne işe yarar?</summary>
 <div className="mt-2 grid gap-3 sm:grid-cols-3"><p><b>Azot</b> yaprakların ve sürgünlerin büyümesine yardımcı olur.</p><p><b>Fosfor</b> kök gelişimini ve bitkinin enerji kullanımını destekler.</p><p><b>Potasyum</b> bitkinin su dengesine ve ürün kalitesine katkı sağlar.</p></div>
 <p className="mt-2">Örneğin 15-15-15 yazan 100 kg gübrede 15 kg azot, 15 kg P₂O₅ ve 15 kg K₂O karşılığı besin bulunur. Bu sayılar dönüme atılacak miktarı göstermez.</p></details>
 <p className="mt-2 text-xs">Bu hesaplayıcı doz önermez. Toprak tahlili, ürün ve dönem için hazırlanmış gübreleme planını kullanın.</p>
 </div>
}
export function BesinDongusuGrafigi({varsayilanAcik=false,haritaYuzenMod=false,alanDekar}:Props){
 const [open,set]=useState(varsayilanAcik);
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const el=ref.current;if(!el)return;if(open&&!el.open)el.showModal();else if(!open&&el.open)el.close()},[open,haritaYuzenMod]);
 const button=<button type="button" aria-expanded={open} onClick={()=>set(!open)} className="pointer-events-auto rounded-xl border bg-white px-3 py-2 text-sm font-bold text-[#1E4620] shadow-sm">Bitki besleme · Gübre {open?'−':'+'}</button>;
 const content=<Calculator key={String(alanDekar)} area={alanDekar}/>;
 if(!haritaYuzenMod)return <section>{button}{open&&<div className="rounded-xl border bg-white p-4">{content}</div>}</section>;
 return <>{button}{createPortal(<dialog ref={ref} aria-label="Gübre hesabı" onClose={()=>set(false)} onClick={e=>e.stopPropagation()} onPointerDown={e=>e.stopPropagation()} onWheel={e=>e.stopPropagation()} style={{position:'fixed',inset:0,margin:'auto',width:'min(900px,94vw)',maxHeight:'82dvh',overflow:'auto',padding:18,border:0,borderRadius:18,background:'white',pointerEvents:'auto'}} className="shadow-xl backdrop:bg-black/25">
 <div className="flex items-center justify-between gap-3"><b className="text-lg text-[#1E4620]">Bitki besleme</b><button type="button" onClick={()=>set(false)} className="rounded-lg bg-gray-100 px-3 py-2 font-bold">Kapat ×</button></div>{content}</dialog>,document.body)}</>
}
