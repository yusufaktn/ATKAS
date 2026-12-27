const emulator = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1';
const api = 'http://127.0.0.1:5081/api';
const hesaplar = [
  { eposta: 'admin@atkas.invalid', ad: 'Test Yönetici', rol: 'admin' },
  { eposta: 'muhendis@atkas.invalid', ad: 'Test Mühendis', rol: 'ziraat_muhendisi' },
  { eposta: 'ciftci@atkas.invalid', ad: 'Test Çiftçi', rol: 'ciftci' },
];

async function istek(url, method, veri, token) {
  const headers = {};
  if (veri) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const yanit = await fetch(url, { method, headers, body: veri ? JSON.stringify(veri) : undefined });
  if (!yanit.ok) throw new Error(`${method} ${new URL(url).pathname}: HTTP ${yanit.status}`);
  return yanit.json();
}

async function emulatorOturumu(hesap) {
  const googleKimligi = JSON.stringify({
    sub: hesap.rol,
    email: hesap.eposta,
    email_verified: true,
    name: hesap.ad,
  });
  const postBody = new URLSearchParams({ providerId: 'google.com', id_token: googleKimligi });
  const sonuc = await istek(`${emulator}/accounts:signInWithIdp?key=demo-atkas`, 'POST', {
    requestUri: 'http://127.0.0.1:5174',
    returnSecureToken: true,
    postBody: postBody.toString(),
  });
  return sonuc.idToken;
}

const yonetici = await emulatorOturumu(hesaplar[0]);
const adminProfil = await istek(`${api}/auth/oturum`, 'POST', null, yonetici);
if (adminProfil.rol !== 'admin') throw new Error('ATKAS test yönetici hesabı doğrulanamadı.');
const mevcutHesaplar = await istek(`${api}/admin/kullanicilar`, 'GET', null, yonetici);

for (const hesap of hesaplar) {
  const mevcut = mevcutHesaplar.find((profil) => profil.eposta === hesap.eposta);
  if (mevcut && !mevcut.aktif) {
    await istek(`${api}/admin/kullanicilar/${mevcut.id}/durum`, 'PUT', { aktif: true }, yonetici);
  }
  const token = await emulatorOturumu(hesap);
  let profil = await istek(`${api}/auth/oturum`, 'POST', null, token);
  if (profil.rol !== hesap.rol) {
    profil = await istek(`${api}/admin/kullanicilar/${profil.id}/rol`, 'PUT', { rol: hesap.rol }, yonetici);
  }
  console.log(`${hesap.eposta} — ${profil.rol}`);
}
