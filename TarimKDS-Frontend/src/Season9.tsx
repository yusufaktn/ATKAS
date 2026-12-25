import {useState} from 'react';
import {tl,nfmt,tr,day,compare,num,rotation,type Season,type Task,type Book} from './logic9.ts';
import type {UrunUygunlukSonucDto as Crop} from './types/tarim.ts';
export function Past({rows,area}:{rows:Season[];area:number}){
 return <section><h2>Üretim geçmişi ve münavebe</h2><p>Son beş üretim yılı · {rotation(rows)}</p>
 <div className="a9scroll"><table><thead><tr>{['Sezon','Ürün','Hasat','kg/dönüm','Gelir','Gider','Fark','Durum'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r.year}><td>{r.year}</td><td>{r.crop||'—'}</td><td>{r.kg==null?'—':nfmt(r.kg)+' kg'}</td><td>{r.kg==null||!(area>0)?'—':nfmt(r.kg/area)}</td><td>{r.count?tl(r.gelir):'—'}</td><td>{r.count?tl(r.gider):'—'}</td><td>{r.count?tl(r.net):'—'}</td><td>{r.closed?'Kapalı':r.count?'Açık':'İşlem yok'}</td></tr>)}</tbody></table></div><p>Kaynak, seçilen tarlanın muhasebe defteridir. Verim hesabı bugünkü alanla yapılır. Kayıt dışı maliyetler düşülmedi.</p></section>
}
export function Plans({b,crop,year,save,busy}:{b:Book;crop:string;year:number;save:(b:Book)=>Promise<boolean>;busy:boolean}){
 const tasks=b.plan9||[],[title,T]=useState(''),[date,D]=useState(day()),[kind,K]=useState('Diğer'),[cost,C]=useState(''),[chosen,H]=useState('');
 const ordered=[...tasks].sort((a,b)=>Number(a.done)-Number(b.done)||a.date.localeCompare(b.date));
 const put=(t:Task)=>save({...b,plan9:tasks.map(x=>x.id===t.id?t:x)});
 const tree=/şeftali|nektarin|üzüm|zeytin|kiraz|elma|armut|ceviz|hurma|erik|ayva/i.test(crop.toLocaleLowerCase('tr-TR'));
 const choices=tree?['Budama ve göz kontrolü','Çiçeklenmede don kontrolü','Meyve tutumu gözlemi']:['Toprak hazırlığı','Ekim veya dikim','Çıkış ve yabancı ot kontrolü'];
 return <div className="a9split"><section><h2>{year} iş takvimi</h2><p>{crop||'Ürünü sezon defterine ekleyin'} · Ürüne göre hazırlanan işlerden birini seçin ve uygulanacağı tarihi girin.</p>
 <fieldset disabled={busy}><div className="a9chips">{[...choices,'Gübreleme planını kontrol et','Yaprak ve zararlı gözlemi','Sulama kontrolü','Hasat'].map(x=><button key={x} onClick={()=>T(x)}>{x}</button>)}</div>
 <label>Yapılacak iş<input value={title} maxLength={120} onChange={e=>T(e.target.value)}/></label>
 <label>Tarih<input type="date" value={date} min={(year-1)+'-01-01'} max={(year+1)+'-12-31'} onChange={e=>D(e.target.value)}/></label>
 <button className="primary" disabled={!title.trim()||!date||Math.abs(+date.slice(0,4)-year)>1} onClick={async()=>{if(tasks.some(t=>t.title===title.trim()&&t.crop===crop&&t.date===date)&&!confirm('Aynı gün ve iş zaten var. Bir tane daha eklensin mi?'))return;if(await save({...b,plan9:[...tasks,{id:crypto.randomUUID(),title:title.trim(),date,crop,done:false}]}))T('')}}>Takvime ekle</button></fieldset></section>
 <section><h2>İşlerim · {tasks.filter(x=>!x.done).length} açık</h2>{!tasks.length&&<p>Bu sezonda henüz iş planlanmadı.</p>}
 <fieldset disabled={busy}>{ordered.map(t=>{
 const linked=b.kayitlar.find(x=>x.id==='plan-'+t.id || (x.tur==='gider' && x.not===t.title && x.tarih===t.date));
 return <article key={t.id}><label><input type="checkbox" disabled={!!linked||t.date>day()} checked={t.done} onChange={()=>void put({...t,done:!t.done})}/>{t.title}</label><p>{t.crop} · {tr(t.date)} · {t.done?'Tamamlandı':t.date<day()?'Gecikti':t.date===day()?'Bugün':'Planlandı • Tarihi gelince tamamlayın'}</p>
 {!t.done&&<details><summary>Tarihi düzenle</summary><form onSubmit={e=>{e.preventDefault();const date=String(new FormData(e.currentTarget).get('date')||'');if(date)void put({...t,date})}}><input type="date" aria-label="Yeni tarih" required name="date" min={(year-1)+'-01-01'} max={(year+1)+'-12-31'} defaultValue={t.date}/><button type="submit">Tarihi kaydet</button></form></details>}
 <div className="a9chips"><button onClick={()=>{if(confirm('Takvimden silinsin mi? Varsa defterdeki gider korunur.'))void save({...b,plan9:tasks.filter(x=>x.id!==t.id)})}}>Sil</button>
 {linked?<b>Defterde · {tl(linked.miktar*linked.fiyat)}</b>:t.done&&<button onClick={()=>{H(chosen===t.id?'':t.id);C('');K('Diğer')}}>Gideri deftere işle</button>}</div>
 {chosen===t.id&&!linked&&t.done&&<div><label>Gerçekleşen gider (TL)<input inputMode="decimal" value={cost} onChange={e=>C(e.target.value)}/></label><label>Kategori<select value={kind} onChange={e=>K(e.target.value)}>{['Mazot','Gübre','Sulama / elektrik','İşçilik','Tohum / fide / fidan','Hasat','Diğer'].map(x=><option key={x}>{x}</option>)}</select></label>
 <button className="primary" disabled={!(num(cost)>0&&num(cost)<=1e8)||t.date>day()} onClick={async()=>{if(confirm(tr(t.date)+' • '+kind+' • '+tl(num(cost))+' gider olarak eklensin mi?')&&await save({...b,tamamlandi:false,kayitlar:[...b.kayitlar,{id:'plan-'+t.id,tur:'gider',kategori:kind,tarih:t.date,miktar:1,birim:'toplam',fiyat:num(cost),not:t.title}]}))H('')}}>Gideri onayla</button><p>İşin tarihi kullanılır. Gelecek tarihe gider girilmez.</p></div>}</article>})}</fieldset></section></div>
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
