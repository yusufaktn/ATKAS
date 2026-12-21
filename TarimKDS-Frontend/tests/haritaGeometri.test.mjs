import test from 'node:test';
import assert from 'node:assert/strict';
import { alanMetni, alanMetrekareHesapla, parselPoligonuCoz, sinirHatasi } from '../src/utils/haritaGeometri.ts';

const a = [40, 26], b = [40, 26.0001], c = [40.0001, 26.0001], d = [40.0001, 26];

test('100 m² altındaki alanın ölçümü ve birimi korunur', () => {
  const alan = Math.round(alanMetrekareHesapla([a, b, c, d]));
  assert.equal(alan, 95);
  assert.equal(alanMetni(alan / 1000), '95 m²');
  assert.equal(alanMetni(1.245), '1,245 dönüm');
});

test('iki yönde de geçerli ve içbükey sınırlar kabul edilir', () => {
  for (const p of [[a,b,c,d], [d,c,b,a], [a,b,[40.00005,26.00003],c,d]]) {
    assert.equal(sinirHatasi(p), null);
  }
});

test('kapanışta veya çizim sırasında kesişen sınırlar ve çakışan köşeler reddedilir', () => {
  for (const p of [[a,b,d,c], [a,c,b,d], [a,b,c,b], [a,b,[40,26.00005],d]]) {
    assert.ok(sinirHatasi(p));
  }
});

test('bozuk kayıtlar haritaya aktarılmaz', () => {
  for (const json of ['{', '[]', '[null,1,2]', '[[40,26],[40,27],[90,28]]']) {
    assert.equal(parselPoligonuCoz(json), null);
  }
  assert.deepEqual(parselPoligonuCoz(JSON.stringify([a,b,c])), [a,b,c]);
});
