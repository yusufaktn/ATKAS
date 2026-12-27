import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {primPaylari, yillariDogrula, bolgeler} from '../src/data/tarimDestekleri.ts';

const veri = JSON.parse(readFileSync(new URL('../src/assets/ana-sayfa/destekler.json',import.meta.url),'utf8'));

test('Yıl değiştiğinde destek tablosu ve doğrulanmış tarifeler ayrı kalır',()=>{
  const d = yillariDogrula(veri);
  assert.equal(d[2026].destekler[0][1],954);
  assert.equal(d[2027].destekler[0][1],1149);
  assert.equal(d[2027].tarife,undefined);
  assert.equal(d[2026].tarife.urunler.Buğday[bolgeler.indexOf('Z')],24.2);
  const bozuk = structuredClone(veri);
  bozuk[2026].tarife.urunler.Arpa.pop();
  assert.throws(()=>yillariDogrula(bozuk));
  assert.throws(()=>yillariDogrula({2028:{...d[2027],primKaynak:'https://example.org/'}}));
});

test('A bölgesi, 10.000 TL bedelli buğday ve 2027 brüt prim örneği',()=>{
  const {tarife,oranlar} = veri[2026];
  assert.deepEqual(primPaylari(10000*tarife.urunler.Buğday[0]/100,oranlar.koy),
    {toplam:550,devlet:385,uretici:165});
  assert.deepEqual(primPaylari(1000,veri[2027].oranlar.genel),
    {toplam:1000,devlet:500,uretici:500});
});
