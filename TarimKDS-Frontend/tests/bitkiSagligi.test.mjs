import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {alanlar,benzerlikler,degerlendir,goruntuKontrol,urun} from '../src/components/saglik/inceleme.ts';

const assets=new URL('../src/assets/',import.meta.url);
const oku=path=>JSON.parse(readFileSync(new URL(path,assets),'utf8'));
const {ek,etiket}=oku('saglik/dizin.json');
const kartlar=Object.keys(alanlar).flatMap(alan=>oku('rehber/'+alan+'.json').map(k=>({...k,alan}))).concat(ek);
const r={etiket,kartlar};
const v=new Int8Array(readFileSync(new URL('saglik/vektor.bin',assets)));

test('Fotoğraf dizini tüm rehber fotoğraflarıyla tutarlı',()=>{
  assert.equal(v.length,etiket.length*384);
  const beklenen=new Set(kartlar.flatMap(k=>k.fotolar));
  assert.deepEqual(new Set(etiket.filter(x=>!x.startsWith('+'))),beklenen);
  for(const k of ek)assert.ok(existsSync(new URL('saglik/'+k.fotolar[0]+'.jpg',assets)));
  assert.equal(urun('Mısır (silajlık)'),urun('Mısır'));
  assert.equal(urun('Bağ'),urun('Üzüm'));
});

test('Görüntü benzerliği doğru ürün ve fotoğrafa bağlı, sonuç diğer tarlaya taşınmaz',()=>{
  const k=kartlar.find(k=>k.latin==='Taphrina deformans');
  const i=etiket.indexOf(k.fotolar[0])*384;
  const p=benzerlikler(new Float32Array(v.slice(i,i+384)),v);
  const a=degerlendir(r,p,'Şeftali',.2,[]);
  assert.equal(a.durum,'sorun');
  assert.equal(a.adaylar[0].kart,k);
  assert.equal(degerlendir(r,p,'Buğday',.2,[]).durum,'belirsiz');
});

test('Sağlıklı görünüm için birden fazla örnek, doğru bitki ve çelişkisiz gözlem gerekir',()=>{
  const p=Float32Array.from(etiket,x=>x==='+Domates'?.85:.3);
  assert.equal(degerlendir(r,p,'Domates',.3,[]).durum,'saglikli');
  assert.equal(degerlendir(r,p,'Domates',.01,[]).durum,'belirsiz');
  assert.equal(degerlendir(r,p,'Arpa',.4,[]).durum,'belirsiz');
  const s=degerlendir(r,p,'Domates',.3,['Damarlar yeşil, araları sarı']);
  assert.equal(s.durum,'belirsiz');
  assert.ok(s.besin.some(k=>k.ad==='Demir (Fe)'));
});

test('Boş fotoğraflar ve birbirine yakın iki olasılık tanıya dönüşmez',()=>{
  const piksel=new Uint8ClampedArray(224*224*4);
  for(const ton of [0,120,255])assert.equal(goruntuKontrol(piksel.fill(ton),224).uygun,false);
  const p=new Float32Array(etiket.length);
  const ks=kartlar.filter(k=>k.bitkiler.includes('Domates')).slice(0,2);
  p[etiket.indexOf(ks[0].fotolar[0])]=.86;
  p[etiket.indexOf(ks[1].fotolar[0])]=.85;
  const s=degerlendir(r,p,'Domates',.2,[]);
  assert.equal(s.durum,'belirsiz');
  assert.equal(s.adaylar.length,2);
});

test('Uzman kataloğunda ürün ile hedef aynı satıra bağlı, doz ve uygulama bilgisi aktarılmıyor',()=>{
  const h=oku('saglik/hedefler.json');
  assert.ok(h['Şeftali'].some(t=>/Taphrina deformans/i.test(t.ad)));
  assert.ok(h['Buğday'].some(t=>/sarı pas/i.test(t.ad)&&t.ids.includes(759)));
  assert.ok(h['Şeftali'].some(t=>t.ids.includes(2193)&&/dut kabuklu/i.test(t.ad)));
  assert.ok(!h['Kiraz'].some(t=>/Taphrina deformans/i.test(t.ad)));
  const ids=new Set(oku('katalog/ilac.json').urunler.map(u=>u.id));
  for(const t of Object.values(h).flat()){
    assert.ok(t.ids.length&&t.ids.every(id=>ids.has(id)));
    assert.doesNotMatch(t.ad,/\d|doz|hasat|uygula/i);
  }
});
