// ATKAS_PRO_9
import fs from 'node:fs';
import path from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
const folder=path.resolve(process.cwd(),'.data','atkas-defter');
const file=(owner:string,id:number,yil:number)=>path.join(folder,createHash('sha256').update(owner.toLowerCase()).digest('hex'),`${id}-${yil}.json`);
export function defterOku(owner:string,id:number,yil:number){const p=file(owner,id,yil);return fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8')):{mulkiyet:'belirtilmedi',urun:'',hasatKg:null,tamamlandi:false,kayitlar:[],rev:0};}
const num=(v:unknown,max=1e10)=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=max;
export function defterYaz(owner:string,id:number,yil:number,d:any){
 if(!d||!['belirtilmedi','kendi','kira','ortak'].includes(d.mulkiyet)||typeof d.urun!=='string'||d.urun.length>120||!(d.hasatKg===null||num(d.hasatKg))||typeof d.tamamlandi!=='boolean'||!Array.isArray(d.kayitlar)||d.kayitlar.length>2000||!Number.isInteger(d.rev))throw Error('Defter bilgileri geçersiz.');
 const old=defterOku(owner,id,yil);if(d.rev!==old.rev)throw Error('Defter başka bir pencerede değişti. Yeniden açın.');
 const ids=new Set<string>(); const kayitlar=d.kayitlar.map((r:any)=>{if(!r||typeof r.id!=='string'||r.id.length>80||ids.has(r.id)||!['gider','gelir'].includes(r.tur)||typeof r.kategori!=='string'||!r.kategori.trim()||r.kategori.length>80||typeof r.not!=='string'||r.not.length>300||typeof r.tarih!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(r.tarih)||!Number.isFinite(Date.parse(r.tarih))||new Date(r.tarih).toISOString().slice(0,10)!==r.tarih||!num(r.miktar,1e8)||r.miktar<=0||!num(r.fiyat,1e8)||r.fiyat<=0||r.miktar*r.fiyat>1e10||!['kg','litre','adet','dönüm','saat','toplam'].includes(r.birim))throw Error('Hareket bilgileri geçersiz.');ids.add(r.id);return {id:r.id,tur:r.tur,kategori:r.kategori,not:r.not,tarih:r.tarih,miktar:r.miktar,fiyat:r.fiyat,birim:r.birim};});
 const source9=d.plan9??old.plan9??[];
 if(!Array.isArray(source9)||source9.length>500)throw Error('Takvim en fazla 500 kayıt alır.');
 const ids9=new Set<string>();
 const plan9=source9.map((t:any)=>{
 if(!t||typeof t.id!=='string'||!/^[a-zA-Z0-9-]{1,50}$/.test(t.id)||ids9.has(t.id)||typeof t.title!=='string'||!t.title.trim()||t.title.length>120||typeof t.crop!=='string'||t.crop.length>120||typeof t.done!=='boolean'||typeof t.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(t.date)||!Number.isFinite(Date.parse(t.date))||new Date(t.date).toISOString().slice(0,10)!==t.date||Math.abs(Number(t.date.slice(0,4))-yil)>1)throw Error('Takvim kaydını ve üretim yılını kontrol edin.');
 ids9.add(t.id);return {id:t.id,date:t.date,title:t.title.trim(),crop:t.crop.trim(),done:t.done}
 });
 const next={plan9,mulkiyet:d.mulkiyet,urun:d.urun.trim(),hasatKg:d.hasatKg,tamamlandi:d.tamamlandi,kayitlar,rev:old.rev+1};const p=file(owner,id,yil);fs.mkdirSync(path.dirname(p),{recursive:true});const temp=p+'.'+randomUUID()+'.tmp';try{fs.writeFileSync(temp,JSON.stringify(next,null,2),{flag:'wx'});fs.renameSync(temp,p);}finally{if(fs.existsSync(temp))fs.unlinkSync(temp);}return next;
}
