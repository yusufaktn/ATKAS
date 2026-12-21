import type {ParselDto,ToprakAnaliziDto} from './types/tarim.ts';
export const fao='https://www.fao.org/4/y4263e/y4263e0e.htm';
export const osu='https://extension.oregonstate.edu/catalog/ec-1657-living-land-managing-soil-ph';
export const esik:Record<string,number>={'Buğday':6,'Arpa':8,'Tritikale':6.1,'Sorgum':6.8,'Ayçiçeği':4.8,'Yonca':2,'Mısır (silajlık)':1.8,'Şeftali':1.7,'Üzüm':1.5,'Domates':2.5,'Biber':1.5};
export const ideal:Record<string,[number,number]>={'Buğday':[6,7],'Arpa':[5.5,7],'Mısır (silajlık)':[5.8,6.8],'Yonca':[6.5,7.5]};
export const fmt8=(x:number)=>x.toLocaleString('tr-TR',{maximumFractionDigits:5});
export function bolge8(p:ParselDto){
 const n=(p.koyMahalle||'').trim().toLocaleLowerCase('tr-TR').replace(/\s+(köyü|beldesi|mahallesi|mah\.)$/,'');
 if(['umurbey','umurbey merkez'].includes(n))return {ad:'Umurbey Ovası',ph:[7.19,7.91],ec:[.17225,.612],not:'2025 yayını · 13 Trabzon hurması bahçesi, 0–20 cm. Toprak ve su oranı 1:2,5. Araştırmada bu örneklerde tuzluluk sorunu bildirilmemiş.',url:'https://dergipark.org.tr/tr/download/article-file/5462177'};
 if(['suluca','kocaveli'].includes(n))return {ad:'Suluca–Kocaveli hattı',ph:[7.72,7.80],ec:[.23,.24],not:'2021 yayını · Çizelge 1, işlenmiş üst katmanlar. Profil 1 (0–21 cm) ve 3 (0–12 cm). EC yöntemi ECe olarak doğrulanamadı.',url:'https://dergipark.org.tr/tr/download/article-file/1603666'};
 return null;
}
export function deger8(p:ParselDto,t:ToprakAnaliziDto){
 const r=bolge8(p),ph=t.tahlilYok?null:t.phDegeri,ec=t.tahlilYok?null:t.ecDegeri;
 const hasPh=typeof ph==='number'&&Number.isFinite(ph)&&ph>=0&&ph<=14;
 const hasEc=typeof ec==='number'&&Number.isFinite(ec)&&ec>=0;
 const ece=hasEc&&t.ecYontemi==='ece'?ec:null;
 const range=hasPh?[ph,ph]:r?.ph;
 const kaynak=hasPh?'Tahlil pH':r?'Yöre örnekleri pH':'pH bilinmiyor';
 const bilgi=(hasPh?'Tarlanın pH değeri '+fmt8(ph):r?r.ad+' örneklerinde pH '+r.ph.map(fmt8).join('–')+' (bölgesel ön eleme)':'Bu yer için pH kaynağı yok')+'. '+(hasEc?'Girilen EC '+fmt8(ec)+' dS/m'+(ece!==null?' (ECe).':' • Yöntem ECe olmadığı veya bilinmediği için tuz eşiği uygulanmadı.'):r?'Yöre örneklerinde EC '+r.ec.map(fmt8).join('–')+' dS/m. Örnekler parsel ölçümü sayılmaz. ECe karşılaştırması yapılmadı.':'EC bilinmiyor. Tuzluluk değerlendirilmedi.');
 return {r,range,hasPh,hasEc,ece,kaynak,bilgi}
}
