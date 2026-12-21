import test from 'node:test';
import assert from 'node:assert/strict';
import { bilgiAra, bilgiler } from '../src/data/bilgiBankasi.ts';

test('kaynaklar HTTPS adresli, kayıtlar eksiksiz', () => {
  assert.equal(bilgiler.length, 13);
  assert.ok(bilgiler.every(b => b.kaynak && new URL(b.kaynakUrl).protocol === 'https:'));
});

test('bitki, ad ve kategori birlikte aranır', () => {
  assert.equal(bilgiAra(' SARI ', 'hastalik', 'Buğday')[0].ad, 'Sarı pas');
  assert.deepEqual(bilgiAra('sarı', 'tohum', 'Buğday'), []);
  assert.equal(bilgiAra('', '', '').length, 13);
});
