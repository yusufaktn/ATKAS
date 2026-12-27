// Yalnızca yerel AtkasTest profili ve demo-atkas Auth emülatörü içindir.
import assert from 'node:assert/strict';

const api = 'http://127.0.0.1:5081/api';
const auth = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1';

async function oturum(ad) {
  const kimlik = { sub: ad, email: ad + '@atkas.invalid', email_verified: true, name: ad };
  const postBody = new URLSearchParams({ providerId: 'google.com', id_token: JSON.stringify(kimlik) });
  const r = await fetch(auth + '/accounts:signInWithIdp?key=demo-atkas', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requestUri: 'http://127.0.0.1:5174', returnSecureToken: true, postBody: String(postBody) }),
  });
  assert.equal(r.status, 200, 'Emülatör oturumu açılamadı');
  const { idToken } = await r.json();
  assert.ok(idToken);
  return idToken;
}

async function istek(token, method, yol, beklenen, veri) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  const yanit = await fetch(api + yol, { method, headers, body: JSON.stringify(veri), redirect: 'error' });
  assert.equal(yanit.status, beklenen, method + ' ' + yol + ' HTTP ' + yanit.status + ' beklenen ' + beklenen);
  if (yanit.ok && yanit.status !== 204) return yanit.json();
}

const sahip = await oturum('takvim-sahibi');
const diger = await oturum('takvim-diger');
const tarla = await istek(sahip, 'POST', '/parseller', 201, {
  parselAdi: 'Takvim kabul testi', merkezEnlem: 40.34, merkezBoylam: 26.68,
  poligonKoordinatJson: '[[40.34,26.68],[40.341,26.68],[40.34,26.681]]',
  toprak: { tahlilYok: true, uretimAmaci: 'ekili', ekiliUrun: 'Buğday', ekimTarihi: '2024-11-10' },
});
const yol = '/parseller/' + tarla.id;
const takvim = yol + '/takvim';
const defter = yol + '/defter/2025';
const tarih = '2025-04-01';
const plan = { surum: 0, hatirlatmaGun: 3, islemler: [{ id: 'el-test', baslik: 'Kontrol', tarih, durum: 'bitti' }] };
const gider = { tarih, tur: 'gider', kategori: 'Yakıt', miktar: 2, birim: 'litre', birimFiyati: 40 };
const sorgu = { id: tarla.id, sensor: 's2', start: tarih, end: '2025-04-10', onay: true };
try {
  await istek(null, 'PUT', takvim, 401, plan);
  await istek(diger, 'PUT', takvim, 403, plan);
  await istek(diger, 'GET', defter, 403);
  await istek(diger, 'POST', '/atkas-uydu/analiz', 404, sorgu);
  await istek(sahip, 'POST', '/atkas-uydu/analiz', 400, { ...sorgu, onay: false });
  // Çalıştırıcıyı özellikle bulunmayan bir yola ayarlayan izole test profili.
  if (process.env.ATKAS_PYTHON === 'atkas-test-islemci-yok.exe') {
    await istek(sahip, 'POST', '/atkas-uydu/analiz', 503, sorgu);
  }
  await istek(sahip, 'PUT', takvim, 400, { ...plan, hatirlatmaGun: 2 });
  const [kayit] = await Promise.all([
    istek(sahip, 'PUT', takvim, 200, plan),
    istek(sahip, 'POST', defter, 201, gider),
  ]);
  assert.equal(kayit.surum, 1);
  await istek(sahip, 'PUT', takvim, 409, plan);
  await istek(sahip, 'DELETE', yol, 409);
  const liste = await istek(sahip, 'GET', '/parseller', 200);
  const tekrar = liste.find(p => p.id === tarla.id);
  assert.deepEqual(tekrar.takvim, kayit);
  assert.equal(tekrar.takvim.islemler[0].durum, 'bitti');
  assert.equal(tekrar.toprak.ekimTarihi, '2024-11-10');
  assert.equal((await istek(sahip, 'GET', defter, 200)).gider, 80);
  assert.equal((await istek(sahip, 'GET', yol + '/defter/2026', 200)).gider, 0);
  assert.ok(!(await istek(diger, 'GET', '/parseller', 200)).some(p => p.id === tarla.id));
} finally {
  const { kayitlar } = await istek(sahip, 'GET', defter, 200);
  for (const satir of kayitlar) await istek(sahip, 'DELETE', defter + '/' + satir.id, 204);
  await istek(sahip, 'DELETE', yol, 200);
}
console.log('İki hesap, uydu izni, takvim ve gider eş zamanlı kaydı, sürüm ve silme kontrolleri geçti.');
