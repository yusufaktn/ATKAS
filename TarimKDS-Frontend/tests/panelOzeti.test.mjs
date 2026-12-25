import test from 'node:test';
import assert from 'node:assert/strict';
import { panelOzeti } from '../src/services/panelOzeti.ts';

test('panel beş sezonu getirir ve aynı tarlayı iki kez toplamaz', async () => {
  const signal = new AbortController().signal;
  const listele = async (id, yil, iptal) => {
    assert.equal(iptal, signal);
    return { hasatKg: 25, kayitlar: [
      { id: 1, tur: 'hasat', miktar: 25, birimFiyati: null },
      { id: 2, tur: 'gider', kategori: 'Gübre', miktar: 2, birimFiyati: id },
      { id: 3, tur: 'gelir', miktar: 1, birimFiyati: yil },
    ] };
  };
  const panel = await panelOzeti(3, 2026, [3,4,4], new Map(), signal, listele);
  assert.equal(panel.book.hasatKg, 25);
  assert.equal(panel.book.kayitlar.length, 2);
  assert.equal(panel.past[0].fert, 6);
  assert.deepEqual(panel.past.map(s=>s.year), [2026,2025,2024,2023,2022]);
  assert.equal(panel.all.net, 2026*2-14);
});

test('defter erişim hatası boş veri olarak sunulmaz', async () => {
  await assert.rejects(panelOzeti(1,2026,[1],new Map(),new AbortController().signal,
    async () => { throw Error('Erişim reddedildi'); }), /Erişim reddedildi/);
});
