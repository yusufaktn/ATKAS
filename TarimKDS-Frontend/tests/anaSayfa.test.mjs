import test from 'node:test';
import assert from 'node:assert/strict';
import { baslangicGorunumu } from '../src/utils/baslangicGorunumu.ts';

test('misafir ana sayfadan haritaya geçebilir', () => {
  assert.equal(baslangicGorunumu(undefined, false), 'ana');
  assert.equal(baslangicGorunumu(undefined, true), 'harita');
});

test('misafirin seçimi girişte yetkili paneli geçersiz kılmaz', () => {
  for (const secim of [false, true]) {
    assert.equal(baslangicGorunumu('admin', secim), 'admin');
    assert.equal(baslangicGorunumu('ziraat_muhendisi', secim), 'ziraat');
    assert.equal(baslangicGorunumu('ciftci', secim), 'harita');
  }
});
