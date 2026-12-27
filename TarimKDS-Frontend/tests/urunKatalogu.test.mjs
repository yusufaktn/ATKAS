import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';

const klasor = new URL('../src/assets/katalog/',import.meta.url);
const yukle = alan => JSON.parse(readFileSync(new URL(alan+'.json',klasor),'utf8'));
const adetler = {ilac:[31,2315],tohum:[43,2954],gubre:[44,2541]};

const resimler = new Set(readdirSync(new URL('urunler/',klasor)));
function yerelGorsel(dosya) {
  assert.match(dosya,/^[a-f0-9]{20}\.webp$/);
  assert.ok(resimler.has(dosya),dosya);
}

for (const [alan,[firmalar,adet]] of Object.entries(adetler)) {
  test(alan+' kataloğunda her kayıt tekil, firma ve resim bağlantıları geçerli',()=>{
    const {dizin,urunler}=yukle(alan);
    assert.equal(dizin.filter(g=>g.tur==='firma').length,firmalar);
    assert.equal(urunler.length,adet);
    assert.equal(new Set(urunler.map(u=>u.id)).size,adet);
    const detaylar=new Map();
    for (const g of dizin) {
      for(const belge of g.belgeler??[]) {
        assert.match(belge.dosya,/^[a-z-]+\.pdf$/);
        assert.equal(readFileSync(new URL(belge.dosya,klasor)).subarray(0,5).toString(),"%PDF-");
      }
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
      if (u.resim) yerelGorsel(u.resim);
      const grup=Math.floor(u.id/100);
      if (!detaylar.has(grup)) detaylar.set(grup,yukle('detay/'+alan+'-'+grup));
      const bilgi=detaylar.get(grup)[u.id];
      assert.ok(Array.isArray(bilgi),u.ad);
      assert.doesNotMatch(JSON.stringify(bilgi),/https?:\/\/|<iframe/i);
      for (const bolum of bilgi) if (bolum.resim) yerelGorsel(bolum.resim);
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

test('Bilgi bankasındaki ilaçlar yerel ürün kimliğini ve BKÜ sayfasını kullanır',()=>{
  const {kayitlar}=JSON.parse(readFileSync(new URL('../public/atkas-bilgi-bankasi.json',import.meta.url),'utf8'));
  const {urunler}=yukle('ilac');
  const ilaclar=kayitlar.filter(k=>k.urunId);
  assert.equal(ilaclar.length,3);
  for(const kayit of ilaclar){
    assert.equal(new URL(kayit.kaynakUrl).hostname,'bku.tarimorman.gov.tr');
    const urun=urunler.find(u=>u.id===kayit.urunId);
    assert.ok(urun);
    if(kayit.gorselUrl) assert.equal(kayit.gorselUrl,'/src/assets/katalog/urunler/'+urun.resim);
  }
});
