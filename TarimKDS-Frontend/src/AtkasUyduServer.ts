// ATKAS_PRO_9
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {area,booleanValid,kinks,polygon} from '@turf/turf';
const allowed=new Set(['s2','s1','s3','ls','smap','modis','modist']);
const cache=new Map<string,{until:number,value:unknown}>();
let running=0;
export function uyduDurum(){return {earthEngine:!!process.env.ATKAS_EE_PROJECT, sentinel3:!!(process.env.ATKAS_CDSE_CLIENT_ID&&process.env.ATKAS_CDSE_CLIENT_SECRET)};}
export async function uyduAnaliz(owner:string,poligon:string,body:unknown){
 const b=body as Record<string,unknown>|null;
 if(!b||b.onay!==true||typeof b.sensor!=='string'||!allowed.has(b.sensor)||typeof b.start!=='string'||typeof b.end!=='string')throw Error('Uydu, tarih ve dış veri servisine gönderim onayı gerekli.');
 const day=(s:string)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Tarih geçersiz.');const n=Date.parse(s+'T00:00:00Z');if(!Number.isFinite(n)||new Date(n).toISOString().slice(0,10)!==s)throw Error('Tarih geçersiz.');return n;};
 const a=day(b.start),z=day(b.end),tomorrow=Date.parse(new Date().toISOString().slice(0,10)+'T00:00:00Z')+86400000;
 if(z<=a||z-a>90*86400000||z>tomorrow||a<Date.parse('2013-01-01'))throw Error('En fazla 90 günlük geçerli bir tarih aralığı seçin. Bitiş tarihi hariçtir.');
 if(b.sensor==='s3'&&z-a>31*86400000)throw Error('Sentinel-3 için en fazla 31 günlük dönem seçin.');
 const p=JSON.parse(poligon);if(!Array.isArray(p)||p.length<3||p.length>2000||!p.every(x=>Array.isArray(x)&&x.length===2&&x.every(Number.isFinite)&&Math.abs(x[0])<=90&&Math.abs(x[1])<=180))throw Error('Geçerli tarla poligonu gerekli.');
 const coords=p.map(x=>[x[1],x[0]]);if(coords[0][0]!==coords.at(-1)![0]||coords[0][1]!==coords.at(-1)![1])coords.push([...coords[0]]);
 const g=polygon([coords]);if(!booleanValid(g)||kinks(g).features.length||area(g)<100||area(g)>5000000)throw Error('Uydu analizi için 0,1–5000 dekar arasında geçerli bir poligon seçin.');
 const input={sensor:b.sensor,start:b.start,end:b.end,coords};
 const key=createHash('sha256').update(JSON.stringify([owner.toLowerCase(),input])).digest('hex');const hit=cache.get(key);if(hit&&hit.until>Date.now())return hit.value;
 if(running>=2)throw Error('Uydu analiz servisi meşgul. Biraz sonra yeniden deneyin.');
 if(b.sensor==='s3'?!uyduDurum().sentinel3:!uyduDurum().earthEngine)throw Error(b.sensor==='s3'?'Copernicus Sentinel-3 erişim bilgileri ayarlı değil.':'Google Earth Engine proje ve yetkilendirme ayarları gerekli.');
 running++;
 try{
  const result=await new Promise<any>((resolve,reject)=>{
   const custom=process.env.ATKAS_PYTHON?.trim();const win=process.platform==='win32';const command=custom||(win?'py':'python3');
   const args=[...(!custom&&win?['-3']:[]),path.resolve(process.cwd(),'scripts','atkas_uydu.py')];
   const cp=spawn(command,args,{windowsHide:true,stdio:['pipe','pipe','pipe'],env:{...process.env,PYTHONIOENCODING:'utf-8'}});
   let stdout='',settled=false;
   const finish=(error?:Error,value?:unknown)=>{if(settled)return;settled=true;clearTimeout(timer);if(error)reject(error);else resolve(value);};
   const timer=setTimeout(()=>{cp.kill();finish(Error('Uydu sorgusu zaman aşımına uğradı. Daha kısa tarih aralığı ile deneyin.'));},180000);
   cp.stdout.setEncoding('utf8');cp.stdout.on('data',x=>{stdout+=x;if(stdout.length>3000000){cp.kill();finish(Error('Uydu yanıtı çok büyük.'));}});cp.stderr.resume();
   cp.on('error',()=>finish(Error('Python başlatılamadı. Python 3 ve earthengine-api kurulumu gerekli.')));
   cp.stdin.on('error',()=>{});cp.on('close',code=>{if(settled)return;try{const d=JSON.parse(stdout);if(code!==0||!d.ok)throw Error(typeof d.error==='string'?d.error:'Uydu sorgusu başarısız.');finish(undefined,d.data);}catch(e){finish(Error(e instanceof SyntaxError?'Uydu servisinden geçerli yanıt alınamadı.':e instanceof Error?e.message:'Uydu sorgusu başarısız.'));}});
   cp.stdin.end(JSON.stringify(input));
  });
  if(cache.size>=30)cache.delete(cache.keys().next().value!);cache.set(key,{until:Date.now()+30*60000,value:result});return result;
 } finally{running--;}
}
