// ATKAS_PRO_9
// ATKAS_DEFTER_62
import {useState} from 'react';
import type {ParselDto,DegerlendirmeYanitiDto} from './types/tarim.ts';
import {SezonDefteri} from './components/rehber/TarlaDefteri.tsx';
import {ATKAS_URUN_ADLARI} from './engine/atkasOnDegerlendirme.ts';
import {fiyatlar,tohumlar,tedarik,tl,nfmt,borsaUrl,tmoUrl} from './atkasEkonomi.ts';
const inp='mt-1 w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm';
const btn='rounded-lg bg-[#1E4620] px-4 py-2.5 font-semibold text-white disabled:opacity-40';
const box='rounded-xl border border-[#DCE1D6] bg-white p-4';
function Num({ad,value,set}:{ad:string;value:string;set:(s:string)=>void}){return <label className="block text-sm font-semibold">{ad}<input className={inp} type="number" min="0" step="any" value={value} onChange={e=>set(e.target.value)}/></label>}
export function UrunEkonomi({parsel,sonuc}:{parsel:ParselDto;sonuc:DegerlendirmeYanitiDto|null}){
 const area=Number(parsel.alanDekar)||0;const crops=[...new Set([...sonuc?.sonuclar.map(s=>s.urunAdi)??[],...ATKAS_URUN_ADLARI])];
 const [rows,setRows]=useState<{urun:string;verim:string;fiyat:string;maliyet:string}[]>([]);
 const add=()=>setRows(r=>[...r,{urun:crops[0]||'Buğday',verim:'',fiyat:'',maliyet:''}]);
 const update=(i:number,p:Partial<typeof rows[number]>)=>setRows(r=>r.map((v,j)=>i===j?{...v,...p}:v));
 const valid=rows.map((r,i)=>({...r,i,net:Number(r.verim)*Number(r.fiyat)-Number(r.maliyet),ok:[r.verim,r.fiyat,r.maliyet].every(v=>v.trim()!==''&&Number.isFinite(Number(v))&&Number(v)>=0)&&Number(r.verim)>0&&Number(r.fiyat)>0})).filter(r=>r.ok).sort((a,b)=>b.net-a.net);
 return <div className="space-y-4"><section className={box}><h2 className="text-xl font-bold">2025 satış fiyatları ve tohumluk</h2><p className="text-sm text-gray-600">Geçmiş referanslar, güncel teklif veya garanti değildir. ÇTB il geneli, Lapseki parsel fiyatı değildir.</p><div className="grid gap-3 mt-3 sm:grid-cols-2 lg:grid-cols-3">{crops.map(u=>{const f=fiyatlar[u],t=tohumlar[u];return <article key={u} className={box}><h3 className="font-bold">{u}</h3><p className="text-sm">2025: {f?<a href={f.url} target="_blank" rel="noreferrer" className="underline">{tl(f.fiyat)}/kg · {f.aciklama}</a>:'Doğrulanmış fiyat eklenmedi'}</p><p className="mt-2 text-sm">{t?<a href={t.url} target="_blank" rel="noreferrer" className="underline">{t.min}–{t.max} kg/da {area>0?`· ${nfmt(t.min*area)}–${nfmt(t.max*area)} kg/tarla`:''} · {t.aciklama}</a>:'Çeşit ve ekim/dikim yöntemi için veri gerekli; fidan/fide adet ile hesaplanır.'}</p></article>})}</div><p className="mt-3 text-sm"><a className="underline" href={tmoUrl} target="_blank" rel="noreferrer">TMO 2025 2. grup alım fiyatı: buğday 13,50 TL/kg, arpa 11,00 TL/kg (destek hariç).</a> · <a className="underline" href={borsaUrl} target="_blank" rel="noreferrer">ÇTB yıllık bülteni</a></p></section><section className={box}><h2 className="text-xl font-bold">Gelecek sezon maliyet ve kâr karşılaştırması</h2><p className="text-sm text-gray-600">Kendi beklenen satılabilir veriminizi, satış fiyatınızı ve tüm maliyetinizi girin. Çok yıllık bahçelerde tesis maliyeti ve verimsiz yıllar ayrıca değerlendirilmelidir.</p><button className={btn+' mt-3'} onClick={add}>Ürün senaryosu ekle</button>{rows.map((r,i)=><div key={i} className="mt-3 grid gap-2 rounded-lg border p-3 sm:grid-cols-2 lg:grid-cols-5"><label className="text-sm">Ürün<select className={inp} value={r.urun} onChange={e=>update(i,{urun:e.target.value,fiyat:''})}>{crops.map(u=><option key={u}>{u}</option>)}</select></label><Num ad="Satılabilir verim kg/da" value={r.verim} set={v=>update(i,{verim:v})}/><Num ad="Satış fiyatı TL/kg" value={r.fiyat} set={v=>update(i,{fiyat:v})}/><Num ad="Tüm maliyet TL/da" value={r.maliyet} set={v=>update(i,{maliyet:v})}/><div className="flex flex-col gap-2 justify-end">{fiyatlar[r.urun]&&<button className="underline text-sm" onClick={()=>update(i,{fiyat:String(fiyatlar[r.urun].fiyat)})}>2025 fiyatını kullan</button>}<button className="text-red-700 text-sm" onClick={()=>setRows(v=>v.filter((_,j)=>j!==i))}>Kaldır</button></div></div>)}{valid.length>0&&<div className="mt-4 space-y-2">{valid.map((r,i)=><div key={r.i} className="rounded-lg bg-gray-100 p-3"><strong>{i+1}. {r.urun} · {tl(r.net)}/da</strong> {area>0&&`· ${tl(r.net*area)} tarla toplamı`}<p className="text-sm">Başabaş fiyatı {tl(Number(r.maliyet)/Number(r.verim))}/kg · verim ve fiyat %20 düşerse net {tl(Number(r.verim)*Number(r.fiyat)*0.64-Number(r.maliyet))}/da</p></div>)}</div>}<p className="mt-2 text-sm">Sıralama yalnızca girilen ekonomik varsayımlara göredir; agronomik olarak elenen ürünleri uygun yapmaz.</p></section><section className={box}><h2 className="text-xl font-bold">Lapseki tedarik noktaları</h2><p className="text-sm">16.12.2026 kamuya açık işletme kayıtları. Yetki, açık olma durumu, sertifikalı çeşit ve stok telefonla doğrulanmalıdır.</p>{tedarik.map(([ad,adres,not])=><div key={ad} className="mt-2 border-t pt-2"><strong>{ad}</strong><p className="text-sm">{adres} · {not}</p><a className="text-sm underline" href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(ad+' '+adres+' Çanakkale')} target="_blank" rel="noreferrer">Haritada bul</a></div>)}</section></div>
}

export function AtkasMuhasebe({parsel,onKayitlar,initYear,onYear}:{
 parsel:ParselDto;onKayitlar:()=>void;initYear:number;onYear:(year:number)=>void
}){
 if(!parsel.id || parsel.ornekMi) return <button className={btn} onClick={onKayitlar}>Kayıtlı tarla seçin</button>;
 return <section className={box}>
   <h2 className="text-xl font-bold">Tarla defteri · {parsel.parselAdi}</h2>
   <div className="my-3 flex justify-between">
     <button disabled={initYear<=1000} onClick={()=>onYear(initYear-1)}>← Önceki yıl</button>
     <strong>{initYear}</strong>
     <button disabled={initYear>=9999} onClick={()=>onYear(initYear+1)}>Sonraki yıl →</button>
   </div>
   <SezonDefteri key={initYear} parselId={parsel.id} yil={initYear}/>
 </section>
}
