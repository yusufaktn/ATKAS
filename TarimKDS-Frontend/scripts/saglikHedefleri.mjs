import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const assets=fileURLToPath(new URL('../src/assets/',import.meta.url));
const read=path=>JSON.parse(readFileSync(assets+path,'utf8'));
const {urunler}=read('katalog/ilac.json');
const detay=Object.assign({},...readdirSync(assets+'katalog/detay')
  .filter(f=>f.startsWith('ilac-')).map(f=>read('katalog/detay/'+f)));
const duz=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replaceAll('ı','i').replace(/[^a-z0-9]+/g,' ').trim();
const temiz=s=>s.normalize('NFC').replace(/\s+/g,' ').trim();

// Bitki ve hedef bağımsız dizinlerden birleştirilmez. Aynı satır veya açık bir rowspan gerekir.
export function satirlar(tablo){
  const [baslik,...veri]=tablo;
  if(!/^bitki( adi)?$/.test(duz(baslik[0]?.metin||'')) ||
    !/zararli|etmen|hastalik|yabanci ot/.test(duz(baslik[1]?.metin||'')))return [];
  let kalan=0, bitki='';
  const sonuc=[];
  for(const row of veri){
    const hedef=row[kalan ? 0 : 1];
    if(!kalan){
      bitki=temiz(row[0]?.metin||'');
      kalan=row[0]?.satir||1;
      if(row[0]?.sutun || /[*\/,;]| ve | hariç/i.test(bitki))bitki='';
    }
    kalan--;
    if(!bitki||!hedef||hedef.sutun) continue;
    const ham=hedef.metin.replace(/\n\s*\(/g,' (');
    for(const metin of ham.split(/(?<=\))\s*\n/)){
      const ad=temiz(metin);
      if(ad.length<4||ad.length>115||/[\d%/*=<>]|ilaç|doz|gün|uygula|hasat|bkü|etiket|dekar|l[tT] su/i.test(ad))continue;
      if(/\).*\(/.test(ad)||!/^\p{L}/u.test(ad)||!/[çğıöşüa-zA-Z]/.test(ad)||/\([^)]*$/.test(ad))continue;
      sonuc.push({bitki,ad});
    }
  }
  return sonuc;
}

const indeks={};
for(const u of urunler){
  if(!u.etiket&&![759,2193,375].includes(u.id))continue;
  const bitkiler=new Map(u.bitkiler?.map(b=>[duz(b),b]));
  for(const tablo of detay[u.id].filter(Array.isArray)){
    for(const {bitki,ad} of satirlar(tablo)){
      const k=duz(bitki);
      const urun=bitkiler.get(k)||bitkiler.get(k.replace(/ (sera|tarla|acik alan)$/,''));
      if(!urun)continue;
      const grup=indeks[urun]??={};
      const anahtar=k+'|'+duz(ad);
      const kayit=grup[anahtar]??={bitki,ad,ids:[]};
      if(!kayit.ids.includes(u.id))kayit.ids.push(u.id);
    }
  }
}
const sonuc=Object.fromEntries(Object.entries(indeks).map(([b,o])=>[b,Object.values(o).sort((a,c)=>a.ad.localeCompare(c.ad,'tr'))]));
writeFileSync(assets+'saglik/hedefler.json',JSON.stringify(sonuc,null,0)+'\n');
