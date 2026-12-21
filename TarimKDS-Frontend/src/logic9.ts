import {toplam,tl,nfmt} from './atkasEkonomi.ts';
export {toplam,tl,nfmt};
export type Task={id:string;title:string;date:string;done:boolean;crop:string};
export type Entry={id:string;tur:'gelir'|'gider';kategori:string;tarih:string;miktar:number;birim:string;fiyat:number;not:string};
export type Book={urun:string;hasatKg:number|null;tamamlandi:boolean;kayitlar:Entry[];plan9?:Task[];rev:number;mulkiyet:string};
export type Season={year:number;crop:string;kg:number|null;count:number;closed:boolean;gelir:number;gider:number;net:number;fert:number};
export type Snapshot={book:Book;past:Season[];all:{count:number;gelir:number;gider:number;net:number;open:number}};
export const day=(delta=0)=>new Date(Date.now()+10800000+86400000*delta).toISOString().slice(0,10);
export const yearNow=()=>Number(day().slice(0,4));
export const tr=(d:string)=>d.slice(0,10).split('-').reverse().join('.');
export function season(b:Book,year:number):Season{
 return {year,crop:b.urun,kg:b.hasatKg,count:b.kayitlar.length,closed:b.tamamlandi,...toplam(b.kayitlar),fert:toplam(b.kayitlar.filter(x=>x.kategori==='Gübre')).gider}
}
export function rotation(rows:Season[]){
 const families:Record<string,string>={buğday:'tahıl',arpa:'tahıl',yulaf:'tahıl',tritikale:'tahıl',mısır:'tahıl','mısır (silajlık)':'tahıl',sorgum:'tahıl',domates:'patlıcangil',patates:'patlıcangil',biber:'patlıcangil',patlıcan:'patlıcangil',nohut:'baklagil',mercimek:'baklagil',fasulye:'baklagil',fiğ:'baklagil',bezelye:'baklagil','yem bezelyesi':'baklagil',yonca:'baklagil',kavun:'kabakgil',karpuz:'kabakgil',kabak:'kabakgil'};
 const names=rows.filter(x=>x.crop.trim()).sort((a,b)=>b.year-a.year);
 if(!names.length)return 'Geçmiş için muhasebe defterinde üretim yılı ve ürünü kaydedin.';
 const a=names[0],b=names[1],crop=a.crop.trim().toLocaleLowerCase('tr-TR'),f=families[crop];
 if(['üzüm','zeytin','şeftali','nektarin','kiraz','erik','elma','armut','ceviz','ayva','trabzon hurması','yonca'].includes(crop))return 'Çok yıllık üretim. Yıllık ürün rotasyonu yerine yıllar arası verimi ve hastalık kayıtlarını karşılaştırın.';
 if(!b||a.year!==b.year+1)return 'Birbirini izleyen iki üretim yılının ürün bilgisini girin. Boş yıllar için ekim varsayılmadı.';
 const prev=b.crop.trim().toLocaleLowerCase('tr-TR');
 if(!f||!families[prev])return 'Bitki grubu eşleşmedi. Ürün adını ve birden fazla ekim varsa sırasını uzmanla kontrol edin.';
 return a.year+' ve '+b.year+' • '+(families[prev]===f?'Aynı gruptan ürünler art arda kaydedildi ('+f+'). Ortak hastalıkları ve gelecek sezon farklı bir bitki grubunu uzmanla değerlendirin.':'Farklı gruplar kaydedildi. Bu tek başına uygun münavebeyi doğrulamaz.');
}
export type WeatherDay={date:string;low:number;high:number;rain:number;gust:number;et:number;code:number;humid:number;storm:boolean;hail:boolean};
export type Weather={days:WeatherDay[];past:WeatherDay[];at:number;temp:number|null};
export function parseWeather(v:any):Weather{
 const d=v?.daily,h=v?.hourly;
 if(!Array.isArray(d?.time)||!Array.isArray(h?.time))throw Error('Hava verisi alınamadı.');
 const rows:WeatherDay[]=d.time.map((date:string,i:number)=>{
  const [low,high,rain,gust,et,code]=['temperature_2m_min','temperature_2m_max','precipitation_sum','wind_gusts_10m_max','et0_fao_evapotranspiration','weather_code'].map(k=>d[k]?.[i]);
  const idx=h.time.map((x:string,j:number)=>x.startsWith(date)?j:-1).filter((j:number)=>j>=0);
  if(![low,high,rain,gust,et,code].every(Number.isFinite)||et<0||rain<0||idx.length!==24||!idx.every((j:number)=>Number.isFinite(h.relative_humidity_2m?.[j])&&Number.isFinite(h.weather_code?.[j])))throw Error('Eksik hava verisi. Uyarılar ve su hesabı durduruldu.');
  const codes=[code,...idx.map((j:number)=>h.weather_code[j])];
  return {date,low,high,rain,gust,et,code,humid:idx.filter((j:number)=>h.relative_humidity_2m[j]>=90).length,storm:codes.some(x=>x>=95),hail:codes.some(x=>x===96||x===99)};
 });
 if(rows.length!==14||rows.some((x,i)=>x.date!==day(i-7)))throw Error('Tahmin tarihleri yenilenmeli.');
 return {days:rows.slice(7),past:rows.slice(0,7),at:Date.now(),temp:Number.isFinite(v.current?.temperature_2m)?v.current.temperature_2m:null}
}
export const sum=(rows:WeatherDay[],k:'rain'|'et')=>rows.reduce((n,x)=>n+x[k],0);
export function alerts(w:Weather){
 const items:string[]=[];
 for(const x of w.days){
 const a:string[]=[];
 if(x.low<=2)a.push('Don riski • gece en düşük '+nfmt(x.low)+' °C. Özellikle çiçeklenmede yerel tahmini kontrol edin.');
 if(x.high>=35)a.push('Sıcaklık '+nfmt(x.high)+' °C. Bitkide su stresi olup olmadığına bakın.');
 if(x.gust>=50)a.push('Rüzgâr hamlesi '+nfmt(x.gust)+' km/sa. Örtü ve destekleri kontrol edin.');
 if(x.rain>=25)a.push('Yoğun yağış '+nfmt(x.rain)+' mm. Drenajı kontrol edin.');
 if(x.hail)a.push('Gök gürültülü fırtına ve dolu sinyali. MGM uyarısını izleyin.');
 else if(x.storm)a.push('Gök gürültülü fırtına olasılığı. Dolu bilgisi kesinleşmedi.');
 if(x.humid>=8&&x.rain>0)a.push('Yağış ve en az 8 saat yüksek nem. Yapraklarda belirti kontrolü yapın. Hastalık tanısı değildir.');
 if(a.length)items.push(tr(x.date)+' · '+a.join(' '));
 }
 if(sum(w.past,'rain')<5&&sum(w.past,'et')>=20)items.push('Son 7 gün az yağış ve yüksek su kaybı sinyali. Toprağın kök derinliğindeki nemini kontrol edin. Bu bir kuraklık ilanı değildir.');
 return items;
}
export const kc:Record<string,(number|null)[]>={'Buğday • kışlık, donmamış toprak':[.7,1.15,null],'Arpa':[.3,1.15,.25],'Yulaf':[.3,1.15,.25],'Domates':[.6,1.15,null],'Biber • dolmalık':[.6,1.05,.9],'Üzüm • sofralık':[.3,.85,.45],'Üzüm • şaraplık':[.3,.70,.45],'Mısır • dane':[.3,1.2,null]};
export function irrigation(et:number,k:number,rain:number,storage:number,eff:number,area:number,flow:number){
 if(![et,k,rain,storage,eff,area,flow].every(Number.isFinite)||et<0||k<=0||k>3||rain<0||storage<0||eff<=0||eff>100||area<=0||flow<=0)return null;
 const etc=et*k,net=Math.max(0,etc-rain-storage),gross=net*100/eff,m3=gross*area,hours=m3/flow;
 return [etc,net,gross,m3,hours].every(Number.isFinite)?{etc,net,gross,m3,hours}:null;
}
export function compare(y:number,p:number,c:number,area:number){
 if(![y,p,c,area].every(Number.isFinite)||y<=0||p<0||c<0||area<=0)return null;
 const gross=y*p,net=gross-c;
 return Number.isFinite(gross*area)&&Number.isFinite(net*area)?{gross,net,total:net*area,breakEven:c/y,weak:gross*.9-c}:null
}
export type Shot={image:string;date:string;avg:number;cover:number;prev?:number;prevDate?:string};
export const err=(e:unknown)=>e instanceof Error?e.message:'İşlem tamamlanamadı.';
export const num=(s:string)=>s.trim()===''?NaN:Number(s.replace(',','.'));
export const bookText=(s:Season)=>s.count?('Gelir '+tl(s.gelir)+' · Gider '+tl(s.gider)+' · Fark '+tl(s.net)+(s.closed?' (kapatılmış sezon)':' (ara bakiye)')):'İşlem kaydı bulunamadı.';
