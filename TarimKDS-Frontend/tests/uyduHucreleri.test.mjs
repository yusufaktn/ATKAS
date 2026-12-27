import test from 'node:test';
import assert from 'node:assert/strict';
import {kontrolNoktalari} from '../src/components/ortak/uyduHucreleri.ts';

const cells=Array.from({length:8},(_,i)=>[40+i*.001,26,.61,.32,.2]);

test('Su stresi için aynı konumun önceki su göstergesi ve yeterli yeşil örtü gerekir',()=>{
  const eski=cells.map(h=>[...h]);
  eski[3][4]=.31;
  const bulgu=kontrolNoktalari(cells,eski.reverse());
  assert.equal(bulgu.length,1);
  assert.equal(bulgu[0].su,true);
  assert.equal(bulgu[0].h,cells[3]);
  assert.deepEqual(kontrolNoktalari(cells,[]),[]);
  assert.deepEqual(kontrolNoktalari(cells,eski.map(h=>[h[0],27,...h.slice(2)])),[]);
});

test('Seyrek örtü, komşu noktalar ve açık toprak birlikte değerlendirilir',()=>{
  const yeni=cells.map(h=>[...h]);
  yeni[0][2]=.1;
  yeni[0][4]=-.4;
  yeni[1][2]=.2;
  yeni[1][0]=40.0002;
  const n=kontrolNoktalari(yeni,cells);
  assert.equal(n.length,1);
  assert.equal(n[0].zayif,true);
  assert.equal(n[0].su,false);
  assert.deepEqual(kontrolNoktalari(yeni.slice(0,4),cells),[]);
});
