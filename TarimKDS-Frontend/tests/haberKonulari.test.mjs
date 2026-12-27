import test from 'node:test';
import assert from 'node:assert/strict';
import {haberKaresi} from '../src/data/haberKonulari.ts';

test('Haberin ürün veya risk konusu genel tarım ifadelerinden önce gelir',()=>{
  assert.equal(haberKaresi('Chestnuts are a hit for farmers'),27);
  assert.equal(haberKaresi('Çiftçilere zirai don uyarısı'),35);
  assert.equal(haberKaresi('Dairy farmers receive subsidies'),7);
  assert.equal(haberKaresi('Kadın çiftçiye hibe desteği'),24);
  assert.equal(haberKaresi('New techniques','Patates ekiminde yeni teknikler'),34);
  assert.equal(haberKaresi('Tahıl fiyatları',null,[3]),0);
});
