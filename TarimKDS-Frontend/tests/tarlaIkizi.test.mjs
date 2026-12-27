import test from 'node:test';
import assert from 'node:assert/strict';
import {amacSec,ekimHatasi,ikizHesapla,takip} from '../src/engine/tarlaIkizi.ts';

const t={uretimAmaci:'ekili',ekiliUrun:'Buğday',ekimTarihi:'2025-11-01',beklenenVerim:450};
const son='2026-01-01';

test('Kışlık ekim yılbaşında kaybolmaz, alan ve beyan ile toplam hesaplanır',()=>{
  const h=ikizHesapla(t,25,son);
  assert.equal(h.gun,61);
  assert.equal(h.evre,'Bitki gelişimi');
  assert.equal(h.uretim,11250);
  assert.notEqual(h.verim,h.ortalama);
  assert.equal(ikizHesapla(t,25,'2026-07-01').evre,'Takvim süresi aşıldı');
  assert.equal(ikizHesapla({...t,ekiliUrun:'Domates'},5,son).toplam,145);
});
test('Eksik alan, bilinmeyen takvim ve eski kayıtlar için sonuç uydurulmaz',()=>{
  assert.equal(ikizHesapla(t,null,son).uretim,null);
  const h=ikizHesapla({...t,ekiliUrun:'Şeftali',beklenenVerim:null},25,son);
  assert.equal(h.evre,null);
  assert.equal(h.uretim,null);
  assert.ok(h.ilceUretim>0);
  assert.equal(ikizHesapla({ekiliUrun:'Arpa',ekiliYil:2024},25,son),null);
});
test('Öneriye geçiş eski gözlemi ve verimi temizler, sulamayı korur',()=>{
  const once={...t,sulanabilir:false,bitkiSagligi:'iyi',gozlemTarihi:son,hastalikRiski:'orta'};
  const yeni={...once,...amacSec(once,'oneri')};
  assert.equal(takip(yeni),false);
  assert.equal(yeni.sulanabilir,false);
  for (const k of ['ekiliUrun','ekimTarihi','beklenenVerim','bitkiSagligi','gozlemTarihi','hastalikRiski']) assert.equal(yeni[k],null);
  assert.equal(amacSec({ekimDonemi:'2027-01'},'ekili').ekimDonemi,null);
});
test('Eksik ürün, geçersiz tarih, negatif verim ve ekim öncesi gözlem engellenir',()=>{
  for(const v of [{ekiliUrun:' '},{ekimTarihi:null},{ekimTarihi:'2026-01-02'},{ekimTarihi:'2025-02-29'},
    {beklenenVerim:-1},{bitkiSagligi:'iyi',gozlemTarihi:'2025-10-30'}]) assert.ok(ekimHatasi({...t,...v},son));
  assert.equal(ekimHatasi(t,son),'');
});
