import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ekimPlani,uyduKontrol} from '../src/engine/ekimPlani.ts';
import {LAPSEKI_URUN_KRITERLERI} from '../src/data/lapsekiVerileri.ts';
const ham = {iklim:{donRiski:'Orta'},sonuclar:[{urunAdi:'Şeftali',tasfiyeDurumu:'Yuksek',ileSkoru:99,gerekceler:[]}],eksikToprakVerisi:true};
const hesapla = (t,simdi='2026-11')=>ekimPlani({},t,ham,LAPSEKI_URUN_KRITERLERI,simdi);
const kuru = {araziKullanimi:'tarla',sulanabilir:false,oncekiUrun:'Buğday, Arpa'};
test('sulamasız tahıl tarlasında yüksek şeftali puanı ve sulu sebzeler elenir',()=>{
  for(let i=1;i<=12;i++){
    const r=hesapla(kuru,'2026-'+String(i).padStart(2,'0'));
    assert.ok(r.sonuclar.length>0);
    assert.ok(!r.sonuclar.some(x=>['Domates','Şeftali','Biber','Üzüm','Mısır (silajlık)'].includes(x.urunAdi)));
  }
  assert.ok(['Fiğ','Yem bezelyesi'].includes(hesapla(kuru).plan.ilkAday));
});
test('sulama olsa bile yıllık ürün alanı bahçeye çevrilmez',()=>{
  const r=hesapla({sulanabilir:true,ekiliUrun:'BUGDAY',ekimDonemi:'2027-05'});
  assert.ok(!r.sonuclar.some(x=>x.urunAdi==='Şeftali'));
  assert.match(r.plan.donem,/Mayıs 2027/);
  assert.notEqual(r.plan.ilkAday,'Buğday');
});
test('kışın gelecek dönem, nisanda ayçiçeği gösterilir',()=>{
  const r=hesapla(kuru,'2026-12');
  assert.equal(r.plan.ilkAday,'Ayçiçeği');
  assert.match(r.plan.aciklama,/Nisan 2027/);
  assert.equal(r.plan.bekle,true);
  assert.equal(hesapla({...kuru,ekimDonemi:'2027-04'}).plan.ilkAday,'Ayçiçeği');
});
test('mevcut kiraz bahçesi korunur, sulama yoksa yeni tesis önerilmez',()=>{
  const t={araziKullanimi:'bahce',ekiliUrun:'Kiraz',sulanabilir:true};
  assert.deepEqual(hesapla(t).sonuclar.map(u=>u.urunAdi),['Kiraz']);
  assert.equal(hesapla({...t,sulanabilir:false}).sonuclar.length,0);
});
test('mevcut bahçede bakım ayı yeni fidan dikim ayına kaymaz',()=>{
  const aylikOrtalamalar=Array.from({length:12},(_,i)=>({ay:i+1,sicaklik:10,yagisMm:30,donluGun:0}));
  const r=ekimPlani({},{araziKullanimi:'bahce',ekiliUrun:'Kiraz',sulanabilir:true},
    {...ham,iklim:{aylikOrtalamalar}},LAPSEKI_URUN_KRITERLERI,'2027-04');
  assert.match(r.sonuclar[0].gerekceler.join(' '),/Nisan ortalaması/);
});
test('eksik veya çelişkili beyan kesin öneri üretmez',()=>{
  for(const t of [{},{araziKullanimi:'diger'},{araziKullanimi:'bahce',ekiliUrun:'Arpa'}])
    assert.equal(hesapla(t).sonuclar.length,0);
});
test('yüksek ECe bilinmeyen ürün eşiğini avantaj yapmaz',()=>{
  assert.equal(hesapla({...kuru,ecDegeri:10,ecYontemi:'ece'}).plan.ilkAday,undefined);
});
test('güncel ve yoğun yeşillikte yeni ekimden önce saha kontrolü istenir',()=>{
  const g={ndvi:.75,kapsama:90,tarih:'2026-11-10'};
  assert.equal(uyduKontrol(g,'2026-11-12',false).dur,true);
  assert.equal(uyduKontrol({...g,ndvi:.12},'2026-11-12',false).dur,false);
  assert.equal(uyduKontrol({...g,ndvi:.12},'2026-12-12',false).dur,true);
  assert.equal(uyduKontrol({...g,ndvi:.12,kapsama:20},'2026-11-12',false).dur,true);
});
