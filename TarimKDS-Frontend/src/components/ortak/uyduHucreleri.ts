export type Hucre=[number,number,number,number,number];
export type Izgara={date:string;cells:Hucre[]};
export const gostergeler={
  NDVI:{sutun:2,ad:'Yeşil örtü',esikler:[0.2,0.4,0.6],renk:['#ac532b','#daa542','#a4bc5e','#267144'],bilgi:'Düşük değerlerde toprak daha görünür olabilir. Çıkış sıklığını ve sıra boşluklarını kontrol edin.'},
  NDRE:{sutun:3,ad:'Yaprak yeşilliği',esikler:[0.1,0.25,0.4],renk:['#a25d46','#deb779','#93bc82','#226956'],bilgi:'Düşük değerler yaprak rengi veya örtü sıklığıyla ilişkili olabilir. Aynı çeşidin yaprak rengini karşılaştırın.'},
  NDMI:{sutun:4,ad:'Bitkide su göstergesi',esikler:[0,0.15,0.35],renk:['#a16a37','#dfc28c','#80b7bf','#276b8b'],bilgi:'Düşüş bitkide su azalmasına işaret edebilir. Açık toprak, hasat ve gelişim dönemi de değeri etkiler. Kök çevresindeki nemi kontrol edin.'}
} as const;
export type Indeks=keyof typeof gostergeler;
export const konum=(h:Hucre)=>h[0]+','+h[1];
export function kontrolNoktalari(simdi:Hucre[],once:Hucre[]){
  if(simdi.length<5)return [];
  const eski=new Map(once.map(h=>[konum(h),h]));
  const sirali=simdi.map(h=>h[2]).sort((a,b)=>a-b);
  const alt=sirali[Math.floor((sirali.length-1)*0.2)],orta=sirali[Math.floor(sirali.length/2)];
  const adaylar=simdi.map(h=>{
    const ilk=eski.get(konum(h));
    const dusus=ilk ? ilk[4]-h[4] : 0;
    const zayif=h[2]<=alt && orta-h[2]>=0.08;
    const su=dusus>=0.08 && h[2]>=0.25;
    return {h,zayif,su,dusus,puan:Math.max(zayif?orta-h[2]:0,su?dusus:0)};
  }).filter(n=>n.zayif||n.su).sort((a,b)=>b.puan-a.puan);
  const secilen:typeof adaylar=[];
  for(const n of adaylar){
    if(secilen.every(v=>Math.hypot((n.h[0]-v.h[0])*111320,(n.h[1]-v.h[1])*111320*Math.cos(n.h[0]*Math.PI/180))>=50))secilen.push(n);
    if(secilen.length===4)break;
  }
  return secilen;
}
