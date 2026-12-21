import test from 'node:test';
import assert from 'node:assert/strict';
import { makineler, makineAra } from '../src/data/makineler.ts';

test('26 makinenin adı tekil ve fotoğraf sorgusu var', () => {
  assert.equal(new Set(makineler.map(m => m.ad)).size, 26);
  assert.ok(makineler.every(m => m.fotografAramalari.length > 0));
});

test('Türkçe metin ile kategori birlikte süzülür', () => {
  assert.equal(makineAra(' MAKARASI ', 'Taşıma ve sulama')[0].ad, 'Sulama makarası');
  assert.deepEqual(makineAra('pulluk', 'Taşıma ve sulama'), []);
  assert.equal(makineAra('', '').length, 26);
});
