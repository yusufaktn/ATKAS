import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {donemSec,makineSec,rehberSec,tohumSec} from '../src/engine/tarlaKatalogu.ts';

const oku=yol=>JSON.parse(readFileSync(new URL('../src/assets/'+yol+'.json',import.meta.url),'utf8'));
const tohum=oku('katalog/tohum');
const adlar=(alan,ad)=>rehberSec(oku('rehber/'+alan),alan,ad).map(k=>k.kayit.ad);

test('Buğday rehberinde ürünün kendi kartları ve tekil öncelikli belirtiler gelir',()=>{
  assert.deepEqual(adlar('hastalik','BUĞDAY').slice(0,3),['Buğday pas hastalıkları','Tahıl küllemesi','Buğdayda septorya yaprak lekesi']);
  assert.deepEqual(adlar('zararli','Ekmeklik Buğday').slice(0,3),['Süne','Kımıl','Ekin kambur böceği']);
  assert.deepEqual(adlar('yabanci_ot','bugday').slice(0,2),['Yabani hardal','Yabani yulaf']);
  assert.deepEqual(adlar('bitki_besleme','Buğday').slice(0,3),['Azot (N)','Fosfor (P)','Potasyum (K)']);
  assert.ok(!adlar('hastalik','Şeftali').includes('Buğday pas hastalıkları'));
  assert.deepEqual(adlar('hastalik',''),[]);
});

test('Ek kaynaklar yalnız ilgili bitki ve bölümde görünür',()=>{
  assert.ok(adlar('hastalik','Erik').includes('Sert çekirdeklilerde şarka virüsü'));
  assert.ok(adlar('hastalik','Yulaf (yeşil ot)').includes('Arpa sarı cücelik virüsü'));
  assert.ok(adlar('yabanci_ot','Biber (kapya)').includes('Sarı topalak'));
  assert.ok(!adlar('yabanci_ot','Buğday').includes('Sarı topalak'));
  assert.ok(!adlar('hastalik','Karpuz').includes('Sert çekirdeklilerde şarka virüsü'));
});

test('Marmara bilgisi bulunan tohumlar öne çıkar, silajlık ve danelik mısır ayrılır',()=>{
  const liste=tohumSec(tohum,'Buğday');
  assert.ok(liste[0].bolgesel);
  assert.ok(liste.some(x=>x.u.ad==='MİDAS'&&x.bolgesel));
  const silaj=tohumSec(tohum,'Mısır (silajlık)');
  const dane=tohumSec(tohum,'Mısır (danelik)');
  assert.ok(silaj.length && dane.length);
  assert.ok(silaj.every(x=>x.u.gruplar.some(i=>tohum.dizin[i].ad==='Silaj Mısır')));
  assert.ok(dane.every(x=>x.u.gruplar.some(i=>tohum.dizin[i].ad==='Tane Mısır')));
  assert.equal(tohumSec(tohum,'Şeftali').length,0);
});

test('Makineler plan, güncel aşama, ürün ve sulama durumuna uyar',()=>{
  const t={uretimAmaci:'ekili',ekimTarihi:'2025-11-01',ekiliUrun:'Buğday'};
  assert.equal(donemSec({},true),0);
  assert.equal(donemSec(t,false,'2025-12-01'),1);
  assert.equal(donemSec(t,false,'2026-06-15'),2);
  assert.ok(makineSec('Buğday',0).includes('drill'));
  assert.ok(makineSec('Buğday',2).includes('walker'));
  assert.ok(!makineSec('Buğday',1,false).includes('sprinkler'));
  assert.ok(makineSec('Mısır (silajlık)',2).includes('silage'));
  assert.ok(makineSec('Mısır (danelik)',2).includes('cornhead'));
  assert.ok(!makineSec('Şeftali',2).includes('walker'));
});
