import {EkimAlanlari} from './components/ortak/EkimAlanlari.tsx';
import {useState} from 'react';
import type {ParselDto,ToprakAnaliziDto} from './types/tarim.ts';
import {TarlaKosullari} from './components/rehber/AtkasTarlaKosullari.tsx';
import {deger8,osu,fao} from './Toprak8.ts';
import {TOPRAK_CINSLERI} from './data/lapsekiVerileri.ts';
const inp='mt-1 block w-full rounded-lg border border-[#c8d9c6] bg-white p-2.5 text-base text-[#173625]';
export function Ec8({t,set}:{t:ToprakAnaliziDto;set:(v:Partial<ToprakAnaliziDto>)=>void}){
 const [unit,U]=useState(1);
 return <div className="rounded-xl border border-[#dce5d9] bg-white p-4 text-sm">
 <label className="font-bold">Toprak EC · Tuzluluk göstergesi
 <input className={inp} type="number" step="any" min="0" inputMode="decimal" disabled={!!t.tahlilYok} value={t.ecDegeri==null?'':Number((t.ecDegeri*unit).toPrecision(12))} onChange={e=>set({ecDegeri:e.target.value===''?null:Number(e.target.value)/unit,tahlilYok:false})} placeholder="Bilmiyorsanız boş bırakın"/></label>
 <label className="mt-2 block">Rapor birimi<select className={inp} disabled={!!t.tahlilYok} value={unit} onChange={e=>U(Number(e.target.value))}><option value="1">dS/m veya mS/cm</option><option value="1000">µS/cm</option></select></label>
 <label className="mt-2 block">Ölçüm yöntemi<select disabled={!!t.tahlilYok} className={inp} value={t.ecYontemi||'yok'} onChange={e=>set({ecYontemi:e.target.value as ToprakAnaliziDto['ecYontemi']})}><option value="yok">Bilmiyorum / diğer</option><option value="ece">ECe · Doygunluk ekstraktı</option><option value="25">Toprak / su 1:2,5</option><option value="5">Toprak / su 1:5</option></select></label>
 <p className="mt-2 text-xs">Önce birimi seçin. Birim değişirse sayı dönüştürülür. Toprak raporunu kullanın. Sulama suyu EC değerini girmeyin. Ürünlerin tuz eşiği yalnız ECe ile karşılaştırılır.</p></div>
}
export function Kaynak8({p,t}:{p:ParselDto;t:ToprakAnaliziDto}){
 const {r,bilgi,hasPh,hasEc}=deger8(p,t);
 return <div className="my-3 rounded-xl bg-[#eff6e8] p-4 text-sm text-[#203d28]">
 <b>{hasPh||hasEc?'Girdiğiniz tahlil öncelikli':r?'Bölgesel örneklere göre ön değerlendirme':'Lapseki ürün listesi • Toprak karşılaştırması yok'}</b>
 <p className="my-2">{bilgi}</p>
 {r?<p>Yer adına göre eşleşti. {r.not} Örnekler bütün bölgeyi temsil etmeyebilir. <a className="underline" href={r.url} target="_blank" rel="noreferrer">Araştırmayı aç ↗</a></p>:<p>{p.koyMahalle||'Seçilen yer'} için doğrulanmış bölgesel pH ve EC aralığı bulunamadı. Başka bir köyün ölçümleri kullanılmadı.</p>}
 <details className="mt-2"><summary className="cursor-pointer font-bold">Ürünler nasıl sıralanıyor?</summary><p>Sulama durumu önceliği etkiler. Geçmiş ürünler münavebe kontrolü için gösterilir. Bilinen pH aralığı ve karşılaştırılabilir tuzluluk ölçümüyle riskler ayrıca kontrol edilir. Bilinmeyen değerler uygun sayılmaz. Hava, don ve su miktarı için sahada kontrol gerekir.</p><a className="underline" href={osu} target="_blank" rel="noreferrer">OSU pH rehberi ↗</a> · <a href={fao} className="underline" target="_blank" rel="noreferrer">FAO tuzluluk tablosu ↗</a></details></div>
}
export type Uygula8=(p:ParselDto,t:ToprakAnaliziDto,save:boolean)=>Promise<void>;
export function Panel8({parsel,toprak,uygula,busy}:{parsel:ParselDto;toprak:ToprakAnaliziDto;uygula:Uygula8;busy:boolean}){
 const [p,P]=useState<ParselDto>({...parsel,
   sulamaDurumu:toprak.sulanabilir==null?'bilinmiyor':toprak.sulanabilir?'var':'yok',
   ekiliUrun:toprak.ekiliUrun??'', ekiliYil:toprak.ekiliYil??(toprak.ekiliUrun?new Date().getFullYear():undefined), gecmisUrun:toprak.oncekiUrun??''}),
   [t,T]=useState<ToprakAnaliziDto>({...toprak,tahlilYok:false}),[msg,M]=useState(''),[wait,W]=useState(false);
 const reset=()=>{M('Değişiklikleri ürün listesine yansıtmak için aşağıdaki düğmeyi kullanın.')};
 const set=(v:Partial<ToprakAnaliziDto>)=>{T(x=>({...x,...v}));reset()};
 const update=(v:Partial<ParselDto>)=>{P(x=>({...x,...v}));reset()};
 const saved=typeof p.id==='number'&&!p.ornekMi;
 async function run(){
 if(wait||busy)return;
 const x={...t,sulanabilir:p.sulamaDurumu==='var'?true:p.sulamaDurumu==='yok'?false:null,
   ekiliUrun:p.ekiliUrun?.trim()||null,ekiliYil:p.ekiliUrun?.trim()?p.ekiliYil:null,
   oncekiUrun:p.gecmisUrun?.trim()||null,tahlilYok:t.phDegeri==null&&t.ecDegeri==null&&t.organikMaddeYuzdesi==null&&!t.toprakTeksturu};
 if(p.ekiliUrun?.trim()&&(!p.ekiliYil||p.ekiliYil<2000||p.ekiliYil>new Date().getFullYear()+1||!Number.isInteger(p.ekiliYil))){M('Üretim yılını kontrol edin.');return}
 if((x.phDegeri!=null&&(!Number.isFinite(x.phDegeri)||x.phDegeri<0||x.phDegeri>14))||(x.ecDegeri!=null&&(!Number.isFinite(x.ecDegeri)||x.ecDegeri<0))||(x.organikMaddeYuzdesi!=null&&(!Number.isFinite(x.organikMaddeYuzdesi)||x.organikMaddeYuzdesi<0||x.organikMaddeYuzdesi>100))){M('pH 0–14, organik madde 0–100 arasında olmalı. EC negatif olamaz.');return}
 W(true);M('Bilgiler kontrol ediliyor…');
 try{await uygula(p,x,saved);M(saved?'Tarla bilgileri kaydedildi. Ürün listesi güncellendi.':'Ön değerlendirme güncellendi. Kalıcı kayıt için haritadan tarlayı kaydedin.')}catch(e){M(e instanceof Error?e.message:'İşlem tamamlanamadı.')}finally{W(false)}
 }
 return <section className="my-4 rounded-2xl border border-[#cedbc9] bg-white p-4 text-sm sm:p-6">
 <h2 className="text-xl font-bold text-[#174526]">Arazi ve ürün doğrulaması</h2>
 <p className="mt-2">Bildiğiniz bilgileri girin. Çiftçi beyanı resmî arazi onayı sağlamaz.</p>
 <p className="mt-1 font-semibold">Arazi kaydı · {parsel.araziDurumu==='onayli'?'Tarım katmanında':'Taslak / doğrulanmadı'}</p>
 <Kaynak8 p={parsel} t={toprak}/>
 <a href="#ak8-sonuc" className="inline-block rounded-lg border border-green-800 px-4 py-2 font-bold text-green-900">Yeni bilgi girmeden ürünleri gör ↓</a>
 <fieldset disabled={wait||busy} className="mt-4 min-w-0">
 <EkimAlanlari toprak={t} degistir={set}/>
 <div className="grid gap-4 lg:grid-cols-2"><TarlaKosullari parsel={p} onChange={update}/>
 <div className="space-y-3"><label className="block font-bold">Toprak pH değeri<input className={inp} type="number" inputMode="decimal" step="any" min="0" max="14" value={t.phDegeri??''} placeholder="Raporda yazan pH" onChange={e=>set({phDegeri:e.target.value===''?null:Number(e.target.value)})}/></label>
 <Ec8 t={t} set={set}/>
 <label className="block">Organik madde (%)<input className={inp} type="number" step="any" min="0" max="100" value={t.organikMaddeYuzdesi??''} onChange={e=>set({organikMaddeYuzdesi:e.target.value===''?null:Number(e.target.value)})}/></label>
 <label className="block">Toprak yapısı<select className={inp} value={t.toprakTeksturu||''} onChange={e=>set({toprakTeksturu:e.target.value||null})}><option value="">Bilmiyorum</option>{TOPRAK_CINSLERI.map(x=><option key={x.deger} value={x.deger}>{x.baslik}</option>)}</select></label></div></div>
 <button type="button" onClick={()=>void run()} className="mt-4 rounded-xl bg-[#174526] px-5 py-3 font-bold text-white disabled:opacity-50">{wait?'Güncelleniyor…':saved?'Kaydet ve ürünleri güncelle':'Ön değerlendirmeyi güncelle'}</button>
 </fieldset><p role="status" className="mt-2 font-semibold">{msg}</p>
 </section>
}
