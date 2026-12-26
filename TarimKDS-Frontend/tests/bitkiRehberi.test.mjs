import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';

const klasor=new URL('../src/assets/rehber/',import.meta.url);
const resimler=new Set(readdirSync(new URL('fotograf/',klasor)));
const alanlar={hastalik:300,zararli:500,yabanci_ot:180,bitki_besleme:40};
const veri=alan=>JSON.parse(readFileSync(new URL(alan+'.json',klasor),'utf8'));

for(const [alan,altSinir] of Object.entries(alanlar)){
  test(alan+' rehberinde açıklamalar ve yerel fotoğraflar mevcut',()=>{
    const kartlar=veri(alan);
    assert.ok(kartlar.length>=altSinir);
    for(const k of kartlar){
      assert.ok(k.ad.trim() && k.tanim.length && k.tanim.every(s=>s.trim()),k.ad);
      assert.doesNotMatch(JSON.stringify(k),/https?:|[<>]/i);
      assert.ok(k.fotolar.length,k.ad);
      assert.equal(k.fotolar.length,new Set(k.fotolar).size,k.ad);
      assert.equal(k.bitkiler.length,new Set(k.bitkiler).size,k.ad);
      for(const kod of k.fotolar){
        assert.match(kod,/^[a-f0-9]{18}$/);
        assert.ok(resimler.has(kod+'.webp'),k.ad);
      }
    }
  });
}

test('Ürünler doğru rehberde ve bilimsel ad ile eşleştirilmiş',()=>{
  const eslesir=(alan,ad,bitki)=>veri(alan).some(k=>k.latin===ad&&k.bitkiler.includes(bitki));
  assert.ok(eslesir('hastalik','Taphrina deformans','Şeftali'));
  assert.ok(eslesir('zararli','Myzus persicae','Şeftali'));
  assert.ok(!eslesir('hastalik','Myzus persicae','Şeftali'));
  assert.ok(eslesir('zararli','Rhagoletis cerasi','Kiraz'));
  assert.ok(eslesir('yabanci_ot','Sinapis arvensis','Buğday'));
  const yerel=veri('yabanci_ot').filter(k=>k.bayramic);
  assert.equal(yerel.length,3);
  assert.ok(yerel.every(k=>k.bitkiler.includes('Elma')));
  const besin=veri('bitki_besleme');
  assert.ok(besin.some(k=>k.kalsiyum&&k.bitkiler.includes('Domates')));
  assert.ok(besin.some(k=>k.ad==='Demir (Fe)'&&k.bitkiler.includes('Şeftali')));
});
