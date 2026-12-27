import {useState} from 'react';
import {tl,nfmt,tr,day,compare,num,rotation,type Season,type Task,type Book} from './logic9.ts';
import type {UrunUygunlukSonucDto as Crop} from './types/tarim.ts';
export function Past({rows,area}:{rows:Season[];area:number}){
 return <section><h2>Üretim geçmişi ve münavebe</h2><p>Son beş üretim yılı · {rotation(rows)}</p>
 <div className="a9scroll"><table><thead><tr>{['Sezon','Ürün','Hasat','kg/dönüm','Gelir','Gider','Fark','Durum'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r.year}><td>{r.year}</td><td>{r.crop||'—'}</td><td>{r.kg==null?'—':nfmt(r.kg)+' kg'}</td><td>{r.kg==null||!(area>0)?'—':nfmt(r.kg/area)}</td><td>{r.count?tl(r.gelir):'—'}</td><td>{r.count?tl(r.gider):'—'}</td><td>{r.count?tl(r.net):'—'}</td><td>{r.closed?'Kapalı':r.count?'Açık':'İşlem yok'}</td></tr>)}</tbody></table></div><p>Kaynak, seçilen tarlanın muhasebe defteridir. Verim hesabı bugünkü alanla yapılır. Kayıt dışı maliyetler düşülmedi.</p></section>
}
export function IsGideri({b,t,save}:{b:Book;t:Task;save:(b:Book)=>Promise<boolean>}){
 const [kind,K]=useState('Diğer'),[cost,C]=useState(''),[chosen,H]=useState('');
 const linked=b.kayitlar.find(x=>x.id==='plan-'+t.id || (x.tur==='gider' && x.not===t.title && x.tarih===t.date));
 return <div className="a9chips">
 {linked?<b>Defterde · {tl(linked.miktar*linked.fiyat)}</b>:t.done&&<button onClick={()=>{H(chosen===t.id?'':t.id);C('');K('Diğer')}}>Gideri deftere işle</button>}
 {chosen===t.id&&!linked&&t.done&&<div><label>Gerçekleşen gider (TL)<input inputMode="decimal" value={cost} onChange={e=>C(e.target.value)}/></label><label>Kategori<select value={kind} onChange={e=>K(e.target.value)}>{['Mazot','Gübre','Sulama / elektrik','İşçilik','Tohum / fide / fidan','Hasat','Diğer'].map(x=><option key={x}>{x}</option>)}</select></label>
 <button className="primary" disabled={!(num(cost)>0&&num(cost)<=1e8)||t.date>day()} onClick={async()=>{if(confirm(tr(t.date)+' • '+kind+' • '+tl(num(cost))+' gider olarak eklensin mi?')&&await save({...b,tamamlandi:false,kayitlar:[...b.kayitlar,{id:'plan-'+t.id,tur:'gider',kategori:kind,tarih:t.date,miktar:1,birim:'toplam',fiyat:num(cost),not:t.title}]}))H('')}}>Gideri onayla</button><p>İşin tarihi kullanılır. Gelecek tarihe gider girilmez.</p></div>}
 </div>
}
export type Scenario={name:string;y:string;p:string;c:string};
export function Compare({list,rows,set,area}:{list:Crop[];rows:Scenario[];set:(s:Scenario[])=>void;area:number}){
 const lines=rows.map(r=>compare(num(r.y),num(r.p),num(r.c),area));
 const ready=lines.filter(Boolean).length,unique=new Set(rows.map(r=>r.name)).size===rows.length;
 const best=Math.max(...lines.map(x=>x?.net??-Infinity));
 return <section><h2>Ürünleri karşılaştır</h2><p>Her ürün için kendi sezon tahmininizi girin. Satışa uygun verimi ve kira dahil tüm maliyetleri aynı yıl için kullanın. Bu hesap geçicidir.</p>
 {!unique&&<p className="a9warn">Karşılaştırma için farklı ürünler seçin.</p>}
 <div className="a9three">{rows.map((r,i)=>{
 const x=lines[i],ad=list.find(c=>c.urunAdi===r.name);
 const update=(patch:Partial<Scenario>)=>set(rows.map((s,j)=>j===i?{...s,...patch}:s));
 return <article key={i}><label>Ürün<select value={r.name} onChange={e=>update({name:e.target.value,y:'',p:'',c:''})}>{list.map(u=><option key={u.urunAdi}>{u.urunAdi}</option>)}</select></label>
 <p><b>{ad?.eksikVeriUyarisi}</b> · {ad?.kategori}</p><details><summary>Toprak, su ve riskler</summary>{ad?.gerekceler.map(g=><p key={g}>{g}</p>)}</details>
 {(['y','p','c'] as const).map((k,j)=><label key={k}>{['Verim (kg/dönüm)','Satış (TL/kg)','Maliyet (TL/dönüm)'][j]}<input inputMode="decimal" value={r[k]} onChange={e=>update({[k]:e.target.value})}/></label>)}
 {x?<div className="a9result"><b>{tl(x.net)} / dönüm</b><p>Gelir {tl(x.gross)} / dönüm<br/>Tarla neti {tl(x.total)}<br/>Başabaş {tl(x.breakEven)} / kg<br/>Fiyat %10 düşerse {tl(x.weak)} / dönüm</p>{unique&&ready===rows.length&&best===x.net&&<strong>{best>0?'En yüksek tahmini net':'En iyi senaryoda bile kâr yok'}</strong>}</div>:<p>Verim pozitif, maliyet ve fiyat sıfır veya üzeri olmalı.</p>}</article>
 })}</div>
 <button onClick={()=>set(rows.length===3?rows.slice(0,2):[...rows,{name:list.find(c=>!rows.some(x=>x.name===c.urunAdi))?.urunAdi||'',y:'',p:'',c:''}])}>{rows.length===3?'İki ürüne dön':'Üçüncü ürün ekle'}</button></section>
}
