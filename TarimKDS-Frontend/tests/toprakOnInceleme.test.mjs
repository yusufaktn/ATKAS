import test from 'node:test';
import assert from 'node:assert/strict';
import { urunUygunluguHesapla, VARSAYILAN_LAPSEKI_IKLIMI } from '../src/engine/uygunlukMotoru.ts';
import { LAPSEKI_URUN_KRITERLERI } from '../src/data/lapsekiVerileri.ts';
import { ilkHesaplanan, puanVar, onInceleme } from '../src/engine/onInceleme.ts';

const toprak = { phDegeri: 7, organikMaddeYuzdesi: 3, toprakTeksturu: 'Tınlı' };
const ek = { ecDegeri: 1, ecYontemi: 'ece', sulanabilir: true, oncekiUrun: 'Buğday' };
const hesapla = veri => urunUygunluguHesapla({}, veri, VARSAYILAN_LAPSEKI_IKLIMI, LAPSEKI_URUN_KRITERLERI);

test('ön inceleme puanları değiştirmez', () => {
  const sonuc = hesapla({ ...toprak, ...ek });
  assert.deepEqual(sonuc, hesapla(toprak));
  assert.ok(ilkHesaplanan(sonuc).ileSkoru > 0);
  assert.match(onInceleme(ek), /1 dS\/m/);
});

test('tahlil yokken ECe ve sulama puan üretmez', () => {
  assert.equal(ilkHesaplanan(hesapla({ ...ek, tahlilYok: true })), null);
  assert.equal(ilkHesaplanan({ eksikToprakVerisi: false, sonuclar: [{ tasfiyeDurumu: 'EksikVeri', ileSkoru: 0 }] }), null);
  assert.equal(puanVar({ eksikToprakVerisi: false }, { tasfiyeDurumu: 'Düşük', ileSkoru: 0 }), true);
});

test('farklı EC yöntemleri ECe olarak sunulmaz', () => {
  assert.match(onInceleme({ ...ek, ecYontemi: '25' }), /EC \(1:2,5\)/);
  assert.doesNotMatch(onInceleme({ ...ek, tahlilYok: true }), /1 dS/);
});
