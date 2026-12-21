// ATKAS_PRO_9
// ATKAS_DEFTER_62
import {useEffect,useState,useMemo} from 'react';
import type {ParselDto,DegerlendirmeYanitiDto} from './types/tarim.ts';
import {AtkasDefterService} from './services/apiServices.ts';
import {ATKAS_URUN_ADLARI} from './engine/atkasOnDegerlendirme.ts';
import {fiyatlar,tohumlar,tedarik,tl,nfmt,toplam,borsaUrl,tmoUrl} from './atkasEkonomi.ts';
const inp='mt-1 w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm';
const btn='rounded-lg bg-[#1E4620] px-4 py-2.5 font-semibold text-white disabled:opacity-40';
const box='rounded-xl border border-[#DCE1D6] bg-white p-4';
const giderler=['Mazot','Tohum / fide / fidan','Gübre','Bitki koruma','Sulama / elektrik','Kira','İşçilik','Makine / bakım','Hasat','Nakliye','Sigorta','Diğer'];
const gelirler=['Ürün satışı','Saman / yan ürün','Destekleme','Diğer gelir'];
type Row={id:string;tur:'gider'|'gelir';kategori:string;tarih:string;miktar:number;birim:string;fiyat:number;not:string};
type Defter={mulkiyet:string;urun:string;hasatKg:number|null;tamamlandi:boolean;kayitlar:Row[];rev:number};
const now=()=>new Date().getFullYear();
const date=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
function Num({ad,value,set}:{ad:string;value:string;set:(s:string)=>void}){return <label className="block text-sm font-semibold">{ad}<input className={inp} type="number" min="0" step="any" value={value} onChange={e=>set(e.target.value)}/></label>}
export function UrunEkonomi({parsel,sonuc}:{parsel:ParselDto;sonuc:DegerlendirmeYanitiDto|null}){
 const area=Number(parsel.alanDekar)||0;const crops=[...new Set([...sonuc?.sonuclar.map(s=>s.urunAdi)??[],...ATKAS_URUN_ADLARI])];
 const [rows,setRows]=useState<{urun:string;verim:string;fiyat:string;maliyet:string}[]>([]);
 const add=()=>setRows(r=>[...r,{urun:crops[0]||'Buğday',verim:'',fiyat:'',maliyet:''}]);
 const update=(i:number,p:Partial<typeof rows[number]>)=>setRows(r=>r.map((v,j)=>i===j?{...v,...p}:v));
 const valid=rows.map((r,i)=>({...r,i,net:Number(r.verim)*Number(r.fiyat)-Number(r.maliyet),ok:[r.verim,r.fiyat,r.maliyet].every(v=>v.trim()!==''&&Number.isFinite(Number(v))&&Number(v)>=0)&&Number(r.verim)>0&&Number(r.fiyat)>0})).filter(r=>r.ok).sort((a,b)=>b.net-a.net);
 return <div className="space-y-4 v10finance v10module"><section className={box}><h2 className="text-xl font-bold">2025 satış fiyatları ve tohumluk</h2><p className="text-sm text-gray-600">Geçmiş referanslar, güncel teklif veya garanti değildir. ÇTB il geneli, Lapseki parsel fiyatı değildir.</p><div className="grid gap-3 mt-3 sm:grid-cols-2 lg:grid-cols-3">{crops.map(u=>{const f=fiyatlar[u],t=tohumlar[u];return <article key={u} className={box}><h3 className="font-bold">{u}</h3><p className="text-sm">2025: {f?<a href={f.url} target="_blank" rel="noreferrer" className="underline">{tl(f.fiyat)}/kg · {f.aciklama}</a>:'Doğrulanmış fiyat eklenmedi'}</p><p className="mt-2 text-sm">{t?<a href={t.url} target="_blank" rel="noreferrer" className="underline">{t.min}–{t.max} kg/da {area>0?`· ${nfmt(t.min*area)}–${nfmt(t.max*area)} kg/tarla`:''} · {t.aciklama}</a>:'Çeşit ve ekim/dikim yöntemi için veri gerekli; fidan/fide adet ile hesaplanır.'}</p></article>})}</div><p className="mt-3 text-sm"><a className="underline" href={tmoUrl} target="_blank" rel="noreferrer">TMO 2025 2. grup alım fiyatı: buğday 13,50 TL/kg, arpa 11,00 TL/kg (destek hariç).</a> · <a className="underline" href={borsaUrl} target="_blank" rel="noreferrer">ÇTB yıllık bülteni</a></p></section><section className={box}><h2 className="text-xl font-bold">Gelecek sezon maliyet ve kâr karşılaştırması</h2><p className="text-sm text-gray-600">Kendi beklenen satılabilir veriminizi, satış fiyatınızı ve tüm maliyetinizi girin. Çok yıllık bahçelerde tesis maliyeti ve verimsiz yıllar ayrıca değerlendirilmelidir.</p><button className={btn+' mt-3'} onClick={add}>Ürün senaryosu ekle</button>{rows.map((r,i)=><div key={i} className="mt-3 grid gap-2 rounded-lg border p-3 sm:grid-cols-2 lg:grid-cols-5"><label className="text-sm">Ürün<select className={inp} value={r.urun} onChange={e=>update(i,{urun:e.target.value,fiyat:''})}>{crops.map(u=><option key={u}>{u}</option>)}</select></label><Num ad="Satılabilir verim kg/da" value={r.verim} set={v=>update(i,{verim:v})}/><Num ad="Satış fiyatı TL/kg" value={r.fiyat} set={v=>update(i,{fiyat:v})}/><Num ad="Tüm maliyet TL/da" value={r.maliyet} set={v=>update(i,{maliyet:v})}/><div className="flex flex-col gap-2 justify-end">{fiyatlar[r.urun]&&<button className="underline text-sm" onClick={()=>update(i,{fiyat:String(fiyatlar[r.urun].fiyat)})}>2025 fiyatını kullan</button>}<button className="text-red-700 text-sm" onClick={()=>setRows(v=>v.filter((_,j)=>j!==i))}>Kaldır</button></div></div>)}{valid.length>0&&<div className="mt-4 space-y-2">{valid.map((r,i)=><div key={r.i} className="rounded-lg bg-gray-100 p-3"><strong>{i+1}. {r.urun} · {tl(r.net)}/da</strong> {area>0&&`· ${tl(r.net*area)} tarla toplamı`}<p className="text-sm">Başabaş fiyatı {tl(Number(r.maliyet)/Number(r.verim))}/kg · verim ve fiyat %20 düşerse net {tl(Number(r.verim)*Number(r.fiyat)*0.64-Number(r.maliyet))}/da</p></div>)}</div>}<p className="mt-2 text-sm">Sıralama yalnızca girilen ekonomik varsayımlara göredir; agronomik olarak elenen ürünleri uygun yapmaz.</p></section><section className={box}><h2 className="text-xl font-bold">Lapseki tedarik noktaları</h2><p className="text-sm">16.12.2026 kamuya açık işletme kayıtları. Yetki, açık olma durumu, sertifikalı çeşit ve stok telefonla doğrulanmalıdır.</p>{tedarik.map(([ad,adres,not])=><div key={ad} className="mt-2 border-t pt-2"><strong>{ad}</strong><p className="text-sm">{adres} · {not}</p><a className="text-sm underline" href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(ad+' '+adres+' Çanakkale')} target="_blank" rel="noreferrer">Haritada bul</a></div>)}</section></div>
}
const writing=new Map<string,Promise<boolean>>();
export async function settle9(id:number,year:number){await Promise.resolve();const job=writing.get(id+'/'+year);if(job&&!(await job))throw Error('Son defter düzenlemesi kaydedilemedi. Defteri kontrol edin.');}
const failures=new Map<string,string>();
async function readLedger(id:number,y:number){
 const key=id+'/'+y;
 const pending=writing.get(key);
 if(pending)await pending;
 return AtkasDefterService.oku(id,y);
}
function ledgerSession(id:number,year:number,display:(d:Defter)=>void,status:(msg:string)=>void,dirty:(b:boolean)=>void,busy:(b:boolean)=>void){
 const key=id+'/'+year;
 let draft:Defter|null=null,live=true,timer:ReturnType<typeof setTimeout>|undefined;
 let active:Promise<boolean>|null=null;
 function cancel(){clearTimeout(timer);timer=undefined}
 function flush(message='Sezon bilgileri kaydedildi.'):Promise<boolean>{
  cancel();
  if(active)return active;
  if(!draft)return Promise.resolve(true);
  if(writing.has(key)){if(live)status('Başka bir kayıt sürüyor. Defteri yeniden açın.');return Promise.resolve(false)}
  if(live){busy(true);status('Kaydediliyor…')}
  const task=Promise.resolve().then(async()=>{
   try{
    while(draft){
     const sent:Defter=draft;
     const x:Defter=await AtkasDefterService.yaz(id,year,sent);
     if(x.rev!==sent.rev+1||x.urun!==sent.urun.trim()||x.hasatKg!==sent.hasatKg||x.mulkiyet!==sent.mulkiyet||x.tamamlandi!==sent.tamamlandi||x.kayitlar.length!==sent.kayitlar.length||sent.kayitlar.some((r,i)=>r.id!==x.kayitlar[i]?.id))throw Error('Sunucudaki bilgiler eşleşmedi. Defteri yeniden açın.');
     if(draft===sent){draft=null;if(live)display(x)}
     else {draft={...draft,rev:x.rev};if(live)display(draft)}
    }
    failures.delete(key);
    if(live){dirty(false);status(message)}
    return true;
   }catch(e){
    const msg='Kayıt doğrulanamadı. '+(e instanceof Error?e.message:String(e));
    failures.set(key,msg);
    if(live)status(msg);
    return false;
   }finally{active=null;writing.delete(key);if(live)busy(false)}
  });
  active=task;writing.set(key,task);return task
 }
 return {
  mount(){live=true},
  leave(){live=false;if(timer!==undefined)void flush()},
  warning(){return failures.get(key)},
  edit(base:Defter,p:Partial<Defter>){
   draft={...(draft??base),...p};display(draft);dirty(true);cancel();
   if(!active){status('Değişiklikler kaydedilecek…');timer=setTimeout(()=>void flush(),650)}
  },
  flush,
  async commit(base:Defter,next:Defter,message:string){
   if(active)return false;
   const before=draft;
   draft=next;
   const ok=await flush(message);
   if(!ok){draft=before;if(live){dirty(!!before);display(before??base)}}
   return ok
  }
 }
}
export function AtkasMuhasebe({parsel,onKayitlar,initYear,onYear}:{parsel:ParselDto;onKayitlar:()=>void;initYear?:number;onYear?:(n:number)=>void}){
 const [year,setYear]=useState(initYear??now());useEffect(()=>{onYear?.(year)},[year,onYear]);const [d,setD]=useState<Defter|null>(null);const [prev,setPrev]=useState<Defter|null>(null);const [error,setError]=useState('');const [busy,setBusy]=useState(false);const [dirty,setDirty]=useState(false);
 const [tur,setTur]=useState<'gider'|'gelir'>('gider');const [kategori,setKategori]=useState(giderler[0]);const [tarih,setTarih]=useState(date());const [miktar,setMiktar]=useState('');const [birim,setBirim]=useState('litre');const [fiyat,setFiyat]=useState('');const [not,setNot]=useState('');
 const id=parsel.id;const area=Number(parsel.alanDekar)||0;
 const session=useMemo(()=>ledgerSession(typeof id==='number'?id:-1,year,setD,setError,setDirty,setBusy),[id,year]);
 useEffect(()=>{session.mount();let live=true;setBusy(false);setD(null);setPrev(null);setDirty(false);setError('');if(typeof id!=='number')return;readLedger(id,year).then(x=>{if(live){setD(x);setError(session.warning()||"")}}).catch(e=>{if(live)setError(String(e.message||e))});readLedger(id,year-1).then(x=>{if(live)setPrev(x)}).catch(()=>{});return()=>{live=false;session.leave()};},[id,year,session]);
 useEffect(()=>{if(!dirty&&!busy)return;const f=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',f);return()=>window.removeEventListener('beforeunload',f);},[dirty,busy]);
 const change=(p:Partial<Defter>)=>{if(d)session.edit(d,p)};
 const save=(next?:Defter,message='Defter kaydedildi.')=>next&&d?session.commit(d,next,message):session.flush(message);
 if(typeof id!=='number')return <section className={box}><h2 className="font-bold">Önce kayıtlı bir tarla seçin</h2><button className={btn+' mt-3'} onClick={onKayitlar}>Kayıtlı tarlalar</button></section>;
 const sums=toplam(d?.kayitlar||[]),last=prev?toplam(prev.kayitlar):null;
 return <section className="space-y-4 v10finance v10module"><div className={box}><h2 className="text-xl font-bold">Tarla muhasebe defteri · {parsel.parselAdi}</h2><p className="text-sm">Her tarla ve üretim yılı için ayrı defter. Üretim yılı önceki takvim yılındaki ekim masrafını da içerebilir. Yalnız gerçekleşen işlemleri girin.</p><label className="mt-3 block max-w-xs">Üretim yılı<select className={inp} value={year} disabled={busy} onChange={e=>{const y=Number(e.target.value);void session.flush().then(ok=>{if(ok){setD(null);setYear(y)}});}}>{Array.from({length:12},(_,i)=>now()+1-i).map(y=><option key={y}>{y}</option>)}</select></label>{error&&<p role="status" className="mt-2 text-sm font-semibold">{error}</p>}</div>{d&&<><fieldset className="space-y-4 v10finance v10module"><div className={box+' grid gap-3 sm:grid-cols-3'}><label>Mülkiyet<select className={inp} value={d.mulkiyet} onChange={e=>change({mulkiyet:e.target.value})}><option value="belirtilmedi">Belirtilmedi</option><option value="kendi">Kendi arazim</option><option value="kira">Kiralık</option><option value="ortak">Ortak / ortakçılık</option></select></label><label>Bu sezonun ürünü<input className={inp} value={d.urun} maxLength={120} onChange={e=>change({urun:e.target.value})}/></label><Num ad="Toplam hasat (kg)" value={d.hasatKg===null?'':String(d.hasatKg)} set={v=>change({hasatKg:v===''?null:Number(v)})}/><label className="sm:col-span-3"><input type="checkbox" checked={d.tamamlandi} onChange={e=>change({tamamlandi:e.target.checked})}/> Sezonun tüm gelir ve giderlerini girdim.</label>
 <div className="sm:col-span-3 flex flex-wrap gap-3 items-center">
 <button type="button" disabled={busy||!dirty} className={btn} onClick={()=>void save()}>{busy?'Kaydediliyor…':dirty?'Şimdi kaydet':'Sezon bilgileri güncel'}</button>
 <button className="rounded-lg border p-2 text-red-800" type="button" disabled={busy||(!d.urun&&d.hasatKg===null)} onClick={()=>{if(window.confirm('Bu yılın ürün adı ve toplam hasat miktarı temizlensin mi? Gelir ve giderler korunur.')){change({urun:'',hasatKg:null});void session.flush('Ürün ve hasat temizlendi.')}}}>Ürün ve hasadı temizle</button>
 <span className="text-sm">Değişiklikler otomatik kaydedilir. Hasat henüz belli değilse boş bırakın.</span>
 </div></div><fieldset disabled={busy} className="space-y-4 v10finance v10module"><div className="grid gap-3 sm:grid-cols-3">{[['Gelir',sums.gelir],['Gider',sums.gider],['Kayıtlı net sonuç',sums.net]].map(([k,v])=><div className={box} key={k}><p>{k}</p><strong className="text-2xl">{tl(Number(v))}</strong>{area>0&&<p className="text-sm">{tl(Number(v)/area)}/da</p>}</div>)}</div><div className={box}><h3 className="font-bold">Yeni işlem</h3><p className="text-sm">İşlemi kaydettiğinizde tutar deftere eklenir.</p><form className="mt-3 grid gap-3 sm:grid-cols-3" onSubmit={e=>{e.preventDefault();const m=Number(miktar),f=Number(fiyat);if(!miktar||!fiyat||!Number.isFinite(m)||!Number.isFinite(f)||m<=0||f<=0||!tarih){setError('Miktar, fiyat ve tarih girin.');return;}void save({...d,kayitlar:[...d.kayitlar,{id:crypto.randomUUID(),tur,kategori,tarih,miktar:m,birim,fiyat:f,not}],tamamlandi:false},'İşlem kaydedildi.').then(ok=>{if(ok){setMiktar('');setFiyat('');setNot('')}});}}><label>İşlem türü<select className={inp} value={tur} onChange={e=>{const t=e.target.value as Row['tur'];setTur(t);setKategori(t==='gider'?giderler[0]:gelirler[0]);setBirim(t==='gelir'?'kg':'litre');}}><option value="gider">Gider</option><option value="gelir">Gelir</option></select></label><label>Kategori<select className={inp} value={kategori} onChange={e=>setKategori(e.target.value)}>{(tur==='gider'?giderler:gelirler).map(k=><option key={k}>{k}</option>)}</select></label><label>Tarih<input className={inp} type="date" required value={tarih} onChange={e=>setTarih(e.target.value)}/></label><Num ad="Miktar (tek tutar için 1)" value={miktar} set={setMiktar}/><label>Birim<select className={inp} value={birim} onChange={e=>setBirim(e.target.value)}>{['kg','litre','adet','dönüm','saat','toplam'].map(x=><option key={x}>{x}</option>)}</select></label><Num ad="Birim fiyatı (TL)" value={fiyat} set={setFiyat}/><label className="sm:col-span-2">Açıklama<input className={inp} maxLength={300} value={not} onChange={e=>setNot(e.target.value)}/></label><button className={btn} type="submit">İşlemi kaydet</button></form></div><div className={box}><h3 className="font-bold">Gelir ve gider hareketleri</h3>{d.kayitlar.length===0?<p>Henüz işlem yok.</p>:<div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr>{['Tarih','Tür','Kategori','Miktar','Birim fiyat','Tutar','Açıklama',''].map((x,i)=><th key={i} className="p-2">{x}</th>)}</tr></thead><tbody>{[...d.kayitlar].sort((a,b)=>a.tarih.localeCompare(b.tarih)).map(r=><tr key={r.id} className="border-t"><td className="p-2">{r.tarih}</td><td>{r.tur}</td><td>{r.kategori}</td><td>{nfmt(r.miktar)} {r.birim}</td><td>{tl(r.fiyat)}</td><td>{tl(r.miktar*r.fiyat)}</td><td>{r.not}</td><td><button className="text-red-700 p-2" onClick={()=>{if(window.confirm(r.tarih+' · '+r.kategori+' · '+tl(r.miktar*r.fiyat)+' kalıcı olarak silinsin mi?'+(dirty?' Diğer defter değişiklikleri de kaydedilecek.':'')))void save({...d,kayitlar:d.kayitlar.filter(x=>x.id!==r.id),tamamlandi:false},'İşlem silindi.');}}>Sil</button></td></tr>)}</tbody></table></div>}</div></fieldset></fieldset>{error&&<p role="status" className="font-semibold">{error}</p>}<button className={btn} disabled={busy||!dirty} onClick={()=>void save()}>{busy?'Kaydediliyor…':dirty?'Defteri kaydet':'Defter güncel'}</button><div className={box}><h3 className="font-bold">Geçen sezon ({year-1}) ve gelecek yıl</h3>{prev?.kayitlar.length&&last?<p>{prev.urun||'Ürün belirtilmedi'} · gelir {tl(last.gelir)} · gider {tl(last.gider)} · net {tl(last.net)} · {prev.tamamlandi?'Sezon tamamlandı':'Kayıtlar eksik olabilir'}</p>:<p>Geçen sezona ait kayıt bulunamadı.</p>}{d.hasatKg!==null&&d.hasatKg>0&&<p>Hasat başına kayıtlı maliyet: {tl(sums.gider/d.hasatKg)}/kg</p>}<p className="text-sm mt-2">{!d.tamamlandi?'Sezon tamamlanmadı: net sonuç ara bakiyedir.':sums.net>0?'Kayıtlı sonuç pozitif; gelecek sezon güncel fiyat, verim, münavebe ve maliyetle yeniden hesaplanmalı.':'Kayıtlı sonuç kârlı değil; gider ve verim nedenlerini inceleyin.'} Kendi işçiliği, amortisman ve arazi fırsat maliyeti kaydedilmemişse gerçek ekonomik kâr farklıdır.</p></div></>}</section>
}

// ATKAS_V10_VISUAL
