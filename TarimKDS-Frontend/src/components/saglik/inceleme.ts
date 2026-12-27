export const alanlar={hastalik:'Hastalık',zararli:'Zararlı',yabanci_ot:'Yabancı ot',bitki_besleme:'Bitki besleme'};
export type Kart={
  ad:string; alan:keyof typeof alanlar; bitkiler:string[]; fotolar:string[];
  tanim:string[]; latin?:string; grup?:string; not?:string; kaynak?:string; kalsiyum?:boolean;
};
export const sade=(x:string)=>x.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replaceAll('ı','i').replace(/[^a-z0-9]+/g,' ').trim();
export const urun=(x:string)=>({'misir silajlik':'misir',bag:'uzum',salatalik:'hiyar',turuncgiller:'narenciye'}[sade(x)]??sade(x));
export const uygun=(k:Kart,bitki:string)=>k.bitkiler.some(b=>urun(b)===urun(bitki));
export const fotografYolu=(id:string)=>id.startsWith('pv-')?'/src/assets/saglik/'+id+'.jpg':'/src/assets/rehber/fotograf/'+id+'.webp';
export type Rehber={kartlar:Kart[]; etiket:string[]};
export type Durum='belirsiz'|'saglikli'|'sorun';
export type Sonuc={durum:Durum; aciklama:string; adaylar:{kart:Kart;foto:string}[];besin:Kart[]};
export const belirtiler=[
  'Yaprak sarardı','Damarlar yeşil, araları sarı','Kahverengi veya siyah lekeler',
  'Beyaz un gibi tabaka','Turuncu toz veya kabarcık','Yaprak kıvrıldı','Kenarları kurudu',
  'Delikler veya kemirme','Böcek, ağ veya yapışkanlık','Solma veya gelişme geriliği',
  'Meyvede çürüme','Tarlada farklı bir ot var',
];

export function goruntuKontrol(p:Uint8ClampedArray,en:number){
  let toplam=0,kare=0,netlik=0,yesil=0;
  const gri=new Float32Array(p.length/4);
  for(let i=0;i<gri.length;i++){
    const r=p[i*4],g=p[i*4+1],b=p[i*4+2];
    const a=(r+2*g+b)/4;
    gri[i]=a;toplam+=a;kare+=a*a;
    if(g>r*1.05&&g>b*1.12&&g>40)yesil++;
    if(i>en&&i<gri.length-en&&i%en>1){
      const j=i-en;
      if(j>=en)netlik+=Math.abs(4*gri[j]-gri[j-1]-gri[j+1]-gri[j-en]-a);
    }
  }
  const n=gri.length,ortalama=toplam/n;
  const uygun=ortalama>24&&ortalama<238&&kare/n-ortalama**2>100&&netlik/n>2.1;
  return {uygun,yesil:yesil/n};
}

export function benzerlikler(ozellik:Float32Array,dizin:Int8Array){
  const boy=384;
  if(ozellik.length!==boy||dizin.length%boy)throw Error('Görsel dizini okunamadı.');
  const norm=Math.hypot(...ozellik);
  const puan=new Float32Array(dizin.length/boy);
  for(let i=0;i<puan.length;i++){
    let dot=0,uzunluk=0;
    for(let j=0;j<boy;j++){
      const n=dizin[i*boy+j];dot+=n*ozellik[j];uzunluk+=n*n;
    }
    puan[i]=dot/(norm*Math.sqrt(uzunluk)||1);
  }
  return puan;
}

export function degerlendir(rehber:Rehber,puan:Float32Array,bitki:string,yesil:number,gozlem:string[],secim?:Kart):Sonuc{
  const {kartlar,etiket}=rehber;
  if(etiket.length!==puan.length)throw Error('Görsel dizini ile rehber eşleşmedi.');
  const enIyi=new Map<string,number>();
  const saglikli:number[]=[];
  let genel=0;
  etiket.forEach((id,i)=>{
    const p=puan[i];genel=Math.max(genel,p);
    if(id.startsWith('+')){
      if(urun(id.slice(1))===urun(bitki))saglikli.push(p);
    }else enIyi.set(id,Math.max(enIyi.get(id)??0,p));
  });
  saglikli.sort((a,b)=>b-a);
  const otAraniyor=secim?.alan==='yabanci_ot'||gozlem.includes('Tarlada farklı bir ot var');
  const adaylar=kartlar.filter(k=>uygun(k,bitki)||(otAraniyor&&k.alan==='yabanci_ot')||(k.alan==='bitki_besleme'&&k.grup==='Besin elementleri'))
    .map(kart=>{
      const foto=kart.fotolar.reduce((a,b)=>(enIyi.get(b)??0)>(enIyi.get(a)??0)?b:a);
      return {kart,foto,puan:enIyi.get(foto)??0};
    }).sort((a,b)=>b.puan-a.puan);
  const iyi=saglikli[0]??0,ilk=adaylar[0]?.puan??0;
  // Bunlar görsel benzerlik eşikleri. Hastalık olasılığı veya saha doğruluğu değildir.
  const yakin=Math.max(iyi,ilk)>=genel-.085;
  const netSaglik=yakin&&iyi>=.74&&(saglikli[1]??0)>.69&&iyi>ilk+.018&&yesil>.10;
  const yakinRakip=adaylar.find(x=>x.kart.ad!==adaylar[0]?.kart.ad);
  const karisik=!!yakinRakip&&ilk-yakinRakip.puan<.032;
  const sorun=yakin&&!karisik&&ilk>=.65&&ilk>iyi+.025;
  const durum:Durum=netSaglik&&!secim&&!gozlem.length?'saglikli':sorun?'sorun':'belirsiz';
  let aciklama='Güvenilir ayrım yapılamadı. Yaprağın önünü ve arkasını gün ışığında, yakından ve net çekin. Ürün seçimini kontrol edin.';
  if(durum==='saglikli')aciklama='Fotoğraf sağlıklı yaprak örneklerine daha çok benziyor. Görüntüde belirgin bir sorun seçilmiyor. Gizli veya erken dönem sorunlar gözden kaçabilir.';
  else if(netSaglik)aciklama='Fotoğraf sağlıklı örneklere benziyor ancak belirti bildirdiniz. Sorunlu kısmı yakından çekip uzmana gösterin.';
  else if(yakin&&karisik&&ilk>=.65)aciklama='Birden fazla örnek birbirine çok yakın. Bu fotoğraftan nedeni ayırt edemiyorum. Yaprağın iki yüzünü ve bitkinin tamamını uzmana gösterin.';
  else if(durum==='sorun')aciklama='Fotoğraf aşağıdaki örneklere benziyor. Bitkinizdeki işaretlerle karşılaştırın. Sıralama görsel benzerliğe dayanır.';
  if(!saglikli.length)aciklama+=' Bu ürün için sağlıklı yaprak referansı yok. Sağlık durumu doğrulanamaz.';
  const besin=adaylar.filter(x=>x.kart.alan==='bitki_besleme'&&x.kart.grup==='Besin elementleri');
  const secilen=sade(gozlem.join(' '));
  const ipucu=/damarlar/.test(secilen)?['Demir','Magnezyum']:/sarar/.test(secilen)?['Azot','Demir']:/kenarlari/.test(secilen)?['Potasyum']:[];
  const besinKartlari=ipucu.length?ipucu.flatMap(s=>besin.filter(x=>x.kart.ad.startsWith(s)).map(x=>x.kart)):
    besin.filter(x=>durum==='sorun'&&x.puan>=Math.max(.63,ilk-.065)).map(x=>x.kart);
  return {durum,aciklama,adaylar:netSaglik||!yakin?[]:adaylar.filter(x=>x.puan>=Math.max(.61,ilk-.115)).slice(0,3),
    besin:[...new Set([...(secim?.alan==='bitki_besleme'?[secim]:[]),...besinKartlari])].slice(0,2)};
}
