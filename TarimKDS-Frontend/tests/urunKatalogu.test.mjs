import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const klasor = new URL('../src/assets/katalog/',import.meta.url);
const yukle = alan => JSON.parse(readFileSync(new URL(alan+'.json',klasor),'utf8'));
const adetler = {ilac:[31,2315],tohum:[43,2954],gubre:[44,2541]};

for (const [alan,[firmalar,adet]] of Object.entries(adetler)) {
  test(alan+' kataloğunda her kayıt tekil, firma ve resim bağlantıları geçerli',()=>{
    const {dizin,urunler}=yukle(alan);
    assert.equal(dizin.filter(g=>g.tur==='firma').length,firmalar);
    assert.equal(urunler.length,adet);
    assert.equal(new Set(urunler.map(u=>u.id)).size,adet);
    for (const g of dizin) {
      assert.ok(g.ad.trim());
      if(g.resim) {
        const jpg=readFileSync(new URL(g.resim+'.jpg',klasor));
        assert.equal(jpg.readUInt16BE(0),0xffd8);
      }
    }
    for (const u of urunler) {
      assert.ok(Number.isInteger(u.id) && u.id>0 && u.ad.trim());
      assert.equal(dizin[u.gruplar[0]].tur,'firma');
      assert.ok(u.gruplar.every(i=>Number.isInteger(i)&&dizin[i]));
      if (u.resim) assert.match(u.resim,/^\d+\.(?:jpe?g|png)$/i);
      if (u.etiket) assert.equal(new URL(u.etiket).protocol,'https:');
    }
  });
}

test('Bitki ve zararlı seçimleri kaynakta görülen ürünleri döndürür',()=>{
  const {dizin,urunler}=yukle('ilac');
  const bul=(tur,ad)=>urunler.filter(u=>u.gruplar.some(i=>dizin[i].tur===tur && dizin[i].ad===ad));
  assert.equal(bul('bitki','Armut').length,370);
  assert.ok(bul('bitki','Armut').some(u=>u.ad==='STOPTECH'));
  const cam=bul('zararli','Cam Otu');
  assert.equal(cam.length,2);
  assert.ok(cam.some(u=>u.id===231 && u.ad.includes('REBELEX')));
  assert.ok(bul('etken','Penoxsulam').some(u=>u.id===231));
});
