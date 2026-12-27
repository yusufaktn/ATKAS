import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makineler, kategoriler, makineAra } from '../src/data/makineler.ts';

test('her ekipmanın ayrı çizimi, açıklaması ve yerel görseli var',()=>{
  const kaynak = readFileSync(new URL('../src/components/rehber/MakineCizimi.tsx',import.meta.url),'utf8');
  const kimlikler = Array.from(kaynak.matchAll(/case '([a-z]+)':/g), eslesme=>eslesme[1]);
  assert.deepEqual(kimlikler.sort(), makineler.map(m=>m.id).sort());
  assert.equal(new Set(makineler.map(m=>m.ad)).size, makineler.length);
  const konumlar = new Set();
  for (const {gorsel:[dosya,hucre]} of makineler) {
    assert.ok(Number.isInteger(hucre) && hucre>=0 && hucre<6);
    konumlar.add(dosya+'-'+hucre);
    const jpg = readFileSync(new URL('../src/data/makine-gorselleri/'+dosya+'.jpg',import.meta.url));
    assert.equal(jpg.readUInt16BE(0),0xffd8);
  }
  assert.equal(konumlar.size,makineler.length);
  assert.ok(makineler.every(m=>m.parca && m.kullanim && m.amac));
});
test('kategori sırası, kapsamı ve akıllı tarım açıklamaları',()=>{
  assert.equal(kategoriler.length,10);
  assert.equal(kategoriler.at(-1),'Akıllı tarım');
  const enAz=[10,8,6,6,12,8,8,6,6,10];
  kategoriler.forEach((k,i)=>assert.ok(makineAra('',k).length>=enAz[i],k));
  assert.ok(makineAra('','Akıllı tarım').every(m=>m.akis.length===3 && m.ornek));
});
test('ad, kullanım ve Türkçe yazım çeşitleri aranır',()=>{
  assert.equal(makineAra(' MAKARASI ', 'Sulama')[0].ad,'Sulama makarası');
  assert.equal(makineAra('doner kulakli','')[0].id,'reverse');
  assert.equal(makineAra('biçer döver','Hasat').filter(m=>m.ad.endsWith('biçerdöver')).length,3);
  assert.equal(makineAra('hassas ekim makinası','Akıllı tarım')[0].id,'smartseed');
  assert.deepEqual(makineAra('pulluk','Sulama'),[]);
});
