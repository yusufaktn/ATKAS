import type {ToprakAnaliziDto} from '../types/tarim.ts';
import {sade, urun} from '../components/saglik/inceleme.ts';
import {ikizHesapla} from './tarlaIkizi.ts';
import type {MakineId} from '../data/makineler.ts';
import type {RehberKaydi, RehberAlani} from '../components/rehber/BitkiRehberi.tsx';
import type {KatalogVerisi} from '../components/rehber/UrunKatalogu.tsx';

const adlar: Record<string,string>={
  'ekmeklik bugday':'bugday','makarnalik bugday':'bugday','kislik bugday':'bugday',
  'bugday ekmeklik':'bugday','bugday makarnalik':'bugday','yazlik bugday':'bugday',
  'silajlik misir':'misir','silaj misir':'misir','misir danelik':'misir','dane misir':'misir',
  'danelik misir':'misir','tane misir':'misir','misir dane':'misir','misir silaj':'misir',
  'domates sofralik':'domates','domates salcalik':'domates','salcalik domates':'domates',
  'sofralik domates':'domates','sanayi domatesi':'domates','biber kapya':'biber','kapya biber':'biber',
  'aycicegi yaglik':'aycicegi','yaglik aycicegi':'aycicegi','ay cicegi':'aycicegi',
  'yulaf yesil ot':'yulaf','yonca yesil ot':'yonca','kuru fasulye':'fasulye','kuru sogan':'sogan',
  'triticale':'tritikale','kolza':'kanola','asma':'uzum','yem bezelyesi':'bezelye',
  'cennet elmasi':'trabzon hurmasi',
};
export function bitkiAdi(ad:string) {
  const kod=urun(ad);
  return Object.hasOwn(adlar,kod)?adlar[kod]:kod;
}
const tahil=['bugday','arpa','yulaf','cavdar','tritikale'];
const meyve=['seftali','nektarin','kiraz','erik','elma','armut','ayva','zeytin','ceviz','badem','findik','trabzon hurmasi','kayisi','visne','nar'];
export const bahceMi=(ad:string)=>meyve.includes(bitkiAdi(ad))||bitkiAdi(ad)==='uzum';
const oncelik=[
  'Buğday pas hastalıkları','Tahıl küllemesi','Buğdayda septorya yaprak lekesi',
  'Süne','Kımıl','Ekin kambur böceği','Yabani hardal','Yabani yulaf',
].map(sade);

// Rehberde ürün etiketi eksik olan kayıtların ek kaynakları.
export const ekKaynaklar: {alan:RehberAlani;bitki:string;adlar:string[];url:string;bilgi?:string}[]=[
  {alan:'hastalik',bitki:'erik',adlar:['Sert çekirdeklilerde şarka virüsü'],
    url:'https://www.tarimorman.gov.tr/GKGM/Belgeler/Uretici_Bilgi_Kosesi/Brosurler/Sarka_Virusu_Liflet.pdf#page=2'},
  {alan:'hastalik',bitki:'yulaf',adlar:['Arpa sarı cücelik virüsü'],
    url:'https://www.tarimorman.gov.tr/TAGEM/Belgeler/Entegre/Bu%C4%9Fday%20Entegre%20M%C3%BCcadele%20Teknik%20Talimat%C4%B1.pdf#page=69',
    bilgi:'Yulafta yapraklar kırmızıya veya mora dönebilir. Bu renk değişimi tek başına teşhis için yeterli değildir.'},
  {alan:'hastalik',bitki:'yonca',adlar:['Yonca yaprak lekesi'],
    url:'https://ipm.ucanr.edu/agriculture/alfalfa/common-leaf-spot/',
    bilgi:'Serin ve nemli havalarda yapraklarda küçük, yuvarlak, koyu kahverengi lekeler oluşabilir.'},
  {alan:'yabanci_ot',bitki:'karpuz',adlar:['Topalak','Sarı topalak','Kırmızı köklü horoz ibiği kızıl bacak'],
    url:'https://content.ces.ncsu.edu/weed-control-in-watermelon'},
  {alan:'yabanci_ot',bitki:'biber',adlar:['Topalak','Sarı topalak','Semiz otu','Horoz ibiği'],
    url:'https://openscholar.uga.edu/nanna/record/23868/files/B1309.pdf#page=38'},
];

export function rehberSec(kayitlar:RehberKaydi[],alan:RehberAlani,ad:string){
  const bitki=bitkiAdi(ad);
  const ek=ekKaynaklar.find(x=>x.alan===alan && x.bitki===bitki);
  const tekil=new Map<string,{kayit:RehberKaydi;puan:number;etiket:string}>();
  if(!bitki)return [];
  for(const kayit of kayitlar){
    const baslik=sade(kayit.ad);
    const turler=kayit.bitkiler.map(bitkiAdi);
    let etiket='';
    if(!turler.includes(bitki)){
      if(ek?.adlar.includes(kayit.ad)) etiket='Ek kaynak';
      else if(alan==='bitki_besleme' && kayit.grup==='Besin elementleri' && !kayit.kalsiyum)
        etiket='Genel besin rehberi';
      else if(tahil.includes(bitki) && turler.includes('hububat')) etiket='Hububat';
      else if(meyve.includes(bitki) && alan==='yabanci_ot' && turler.includes('meyve bahceleri')) etiket='Meyve bahçeleri';
      else if(bitki==='nektarin' && turler.includes('seftali') && alan!=='bitki_besleme') etiket='Şeftali grubu';
      else continue;
    }
    const sira=bitki==='bugday'?oncelik.indexOf(baslik):-1;
    const puan=(etiket?50:0)+(sira>=0?sira:baslik.includes(bitki)?12:20);
    const anahtar=baslik.startsWith('ekin kambur bocegi ')?'ekin kambur bocegi':baslik;
    if(!tekil.has(anahtar) || tekil.get(anahtar)!.puan>puan)tekil.set(anahtar,{kayit:etiket==='Ek kaynak'?{...kayit,bitkiler:[ad,...kayit.bitkiler]}:kayit,puan,etiket});
  }
  return [...tekil.values()].sort((a,b)=>a.puan-b.puan);
}

// Üretici açıklamasında Marmara için yetiştirme veya ekim bilgisi bulunan çeşitler.
const marmara=new Set([2256,1412,1408,1407,1406,1403,1399,1398,1395,1393,1392,1423,1422,1427,1917,1577,1529,1519,1514,1513,690]);
export function tohumSec(veri:KatalogVerisi,ad:string){
  const bitki=bitkiAdi(ad),tam=sade(ad);
  const silaj=tam.includes('silaj');
  function eslesir(k:string){
    const grup=sade(k);
    if(bitki==='misir'){
      if(silaj)return grup==='silaj misir';
      if(/dane|tane/.test(tam))return grup==='tane misir';
    }
    if(bitki==='domates'){
      if(/sanayi|salcalik/.test(tam))return grup==='sanayi domatesi';
      if(tam.includes('sofralik'))return grup==='sofralik domates';
      return grup!=='domates anaclari' && /\bdomatesi?$/.test(grup);
    }
    if(bitki==='biber')return tam.includes('kapya')?grup==='kapya biber':/\bbiberi?$/.test(grup);
    if(tam==='yem bezelyesi'||tam==='kuru fasulye'||tam==='ekmeklik bugday')return grup===tam;
    return bitkiAdi(k)===bitki;
  }
  return veri.urunler.filter(u=>u.gruplar.some(i=>{
    const grup=veri.dizin[i];
    return grup?.tur==='kategori' && eslesir(grup.ad);
  })).map(u=>({u,bolgesel:marmara.has(u.id)}))
      .sort((a,b)=>Number(b.bolgesel)-Number(a.bolgesel)||a.u.ad.localeCompare(b.u.ad,'tr'));
}

export const asamalar=['Ekim / dikim','Bakım ve takip','Hasat'] as const;
export function donemSec(toprak:ToprakAnaliziDto,plan:boolean,bugun?:string){
  if(plan)return 0;
  const hesap=ikizHesapla(toprak,undefined,bugun);
  if(hesap?.gun===0)return 0;
  if(hesap?.evre==='Son dönem')return 2;
  return 1;
}
export function makineSec(ad:string,asama:number,sulama?:boolean|null):MakineId[]{
  const bitki=bitkiAdi(ad);
  const yem=['yonca','fig','italyan cimi','sorgum'].includes(bitki)||/yesil ot|yem bezelyesi/.test(sade(ad));
  const bag=bitki==='uzum';
  const bahce=bahceMi(ad);
  if(asama===0){
    if(bahce)return ['auger','rtk','wagon'];
    if(tahil.includes(bitki)||yem||bitki==='kanola')return ['drill','notill','gps'];
    if(bitki==='patates')return ['potatoplant','rtk','wagon'];
    if(['domates','biber','patlican','marul','hiyar','kavun','karpuz'].includes(bitki))return ['seedling','mulch','tray'];
    if(['aycicegi','misir','pancar','seker pancari','pamuk','soya'].includes(bitki))return ['vacuum','smartseed','rtk'];
    return ['gps','rtk','wagon'];
  }
  if(asama===2){
    if(bag)return ['grape','wagon'];
    if(bahce)return ['platform','wagon'];
    if(yem)return ['mower','rake','round'];
    if(bitki==='misir')return sade(ad).includes('silaj')?['silage','chopper','wagon']:['cornhead','axial','grain'];
    if(bitki==='aycicegi')return ['sunhead','walker','grain'];
    if(tahil.includes(bitki)||bitki==='kanola')return ['walker','axial','yield','grain'];
    if(bitki==='patates')return ['potatodig','wagon'];
    if(bitki==='sogan')return ['onion','wagon'];
    if(bitki==='seker pancari')return ['beet','wagon'];
    if(bitki==='pamuk')return ['cotton','wagon'];
    if(/salcalik|sanayi/.test(sade(ad))&&bitki==='domates')return ['tomato','wagon'];
    return ['wagon','loader'];
  }
  const bakim:MakineId[]=bag?['leaf','intervine','trap']:bahce?['prune','shred','trap']:
    tahil.includes(bitki)||yem?['drone','double','vra']:['drone','gps'];
  if(['misir','aycicegi','patates','pamuk','seker pancari'].includes(bitki))bakim.push('hoe','band');
  if(sulama===true)bakim.push('soil',bahce||bag?'drip':'sprinkler');
  return bakim;
}
