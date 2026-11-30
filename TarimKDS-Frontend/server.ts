import fs from 'fs';
import path from 'path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };
import {
  LAPSEKI_URUN_KRITERLERI,
  ORNEK_LAPSEKI_PARSELLERI,
  enYakinBolgeyiBul,
} from './src/data/lapsekiVerileri.ts';
import {
  VARSAYILAN_HAFTALIK_TREND,
  VARSAYILAN_LAPSEKI_IKLIMI,
  urunUygunluguHesapla,
} from './src/engine/uygunlukMotoru.ts';
import type {
  DegerlendirmeIstegiDto,
  HaftalikIklimNoktasi,
  IklimOzetiDto,
  KullaniciProfilDto,
  KullaniciRolu,
  MuhendisIncelemeDto,
  MuhendisIncelemeDurumu,
  ParselDto,
  UrunKriteriDto,
} from './src/types/tarim.ts';

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), '.data');
const PARSELLER_FILE = path.join(DATA_DIR, 'parseller.json');
const KULLANICILAR_FILE = path.join(DATA_DIR, 'kullanicilar.json');
const KRITERLER_FILE = path.join(DATA_DIR, 'urun-kriterleri.json');

const BASLANGIC_ADMIN_EPOSTA = 'atkas.web@gmail.com';

const ORNEK_KULLANICILAR: KullaniciProfilDto[] = [
  {
    id: 'usr-admin-1',
    adSoyad: 'ATKAS Sistem Yöneticisi',
    eposta: BASLANGIC_ADMIN_EPOSTA,
    rol: 'admin',
    aktif: true,
    sonGirisTarihi: '2026-11-30',
  },
  {
    id: 'usr-muh-1',
    adSoyad: 'Zir. Müh. Burcu İleri',
    eposta: 'ziraat.lapseki@atkas.org',
    rol: 'ziraat_muhendisi',
    aktif: true,
    sonGirisTarihi: '2026-11-29',
  },
  {
    id: 'usr-ciftci-1',
    adSoyad: 'Mehmet Yılmaz (Umurbey)',
    eposta: 'ciftci.umurbey@atkas.org',
    rol: 'ciftci',
    aktif: true,
    sonGirisTarihi: '2026-11-28',
  },
];

const iklimOnbellegi = new Map<string, { veri: IklimOzetiDto; zaman: number }>();
const ONBELLEK_SURESI_MS = 1000 * 60 * 60 * 6; // 6 saat

const TURKCE_GUNLER = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const TURKCE_AYLAR = [
  'Oca',
  'Şub',
  'Mar',
  'Nis',
  'May',
  'Haz',
  'Tem',
  'Ağu',
  'Eyl',
  'Eki',
  'Kas',
  'Ara',
];

function turkceGunEtiketi(isoTarih: string): { gun: string; tarih: string } {
  const parts = isoTarih.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return { gun: isoTarih, tarih: isoTarih };
  }
  const [yil, ay, gunNo] = parts;
  const dt = new Date(Date.UTC(yil, ay - 1, gunNo));
  return {
    gun: TURKCE_GUNLER[dt.getUTCDay()] ?? isoTarih,
    tarih: `${gunNo} ${TURKCE_AYLAR[ay - 1] ?? ''}`.trim(),
  };
}

function veriDiziniHazirla() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function jsonOku<T>(dosya: string, varsayilan: T[]): T[] {
  try {
    veriDiziniHazirla();
    if (!fs.existsSync(dosya)) {
      fs.writeFileSync(dosya, JSON.stringify(varsayilan, null, 2), 'utf-8');
      return [...varsayilan];
    }
    const raw = fs.readFileSync(dosya, 'utf-8');
    const parsed = JSON.parse(raw) as T[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...varsayilan];
  } catch {
    return [...varsayilan];
  }
}

function jsonYaz<T>(dosya: string, veri: T[]): void {
  try {
    veriDiziniHazirla();
    fs.writeFileSync(dosya, JSON.stringify(veri, null, 2), 'utf-8');
  } catch (err) {
    console.error('Veri dosyası yazılamadı:', err);
  }
}

const parselleriOku = () => jsonOku<ParselDto>(PARSELLER_FILE, ORNEK_LAPSEKI_PARSELLERI);
const parselleriYaz = (liste: ParselDto[]) => jsonYaz(PARSELLER_FILE, liste);

const kullanicilariOku = () =>
  jsonOku<KullaniciProfilDto>(KULLANICILAR_FILE, ORNEK_KULLANICILAR);
const kullanicilariYaz = (liste: KullaniciProfilDto[]) =>
  jsonYaz(KULLANICILAR_FILE, liste);

const kriterleriOku = () =>
  jsonOku<UrunKriteriDto>(KRITERLER_FILE, LAPSEKI_URUN_KRITERLERI);
const kriterleriYaz = (liste: UrunKriteriDto[]) => jsonYaz(KRITERLER_FILE, liste);

interface DogrulanmisKullanici {
  uid: string;
  eposta: string;
  adSoyad: string;
  fotoUrl?: string | null;
  profil: KullaniciProfilDto;
}

interface YetkiliIstek extends Request {
  kullanici?: DogrulanmisKullanici;
}

async function firebaseTokenDogrula(
  idToken: string
): Promise<{
  uid: string;
  eposta: string;
  adSoyad: string;
  fotoUrl?: string | null;
} | null> {
  if (!idToken || idToken.length < 20 || !firebaseConfig.apiKey) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(
        firebaseConfig.apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
        signal: controller.signal,
      }
    );
    if (!res.ok) return null;

    const json = (await res.json()) as {
      users?: Array<{
        localId?: string;
        email?: string;
        emailVerified?: boolean;
        displayName?: string;
        photoUrl?: string;
      }>;
    };

    const user = json.users?.[0];
    if (!user || !user.localId || !user.email || !user.emailVerified) {
      return null;
    }

    return {
      uid: user.localId,
      eposta: user.email.toLowerCase(),
      adSoyad: user.displayName?.trim() || user.email.split('@')[0],
      fotoUrl: user.photoUrl ?? null,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function kullaniciyiBulVeyaOlustur(kimlik: {
  uid: string;
  eposta: string;
  adSoyad: string;
  fotoUrl?: string | null;
}): KullaniciProfilDto {
  const liste = kullanicilariOku();
  const bugun = new Date().toISOString().slice(0, 10);
  const indeks = liste.findIndex(
    (k) => k.eposta.toLowerCase() === kimlik.eposta.toLowerCase()
  );

  if (indeks >= 0) {
    const mevcut = liste[indeks];
    const guncel: KullaniciProfilDto = {
      ...mevcut,
      firebaseUid: kimlik.uid,
      adSoyad: kimlik.adSoyad || mevcut.adSoyad,
      fotoUrl: kimlik.fotoUrl ?? mevcut.fotoUrl ?? null,
      rol:
        kimlik.eposta.toLowerCase() === BASLANGIC_ADMIN_EPOSTA
          ? 'admin'
          : mevcut.rol,
      sonGirisTarihi: bugun,
    };
    liste[indeks] = guncel;
    kullanicilariYaz(liste);
    return guncel;
  }

  const yeni: KullaniciProfilDto = {
    id: `usr-${Date.now()}`,
    firebaseUid: kimlik.uid,
    adSoyad: kimlik.adSoyad,
    eposta: kimlik.eposta.toLowerCase(),
    fotoUrl: kimlik.fotoUrl ?? null,
    rol:
      kimlik.eposta.toLowerCase() === BASLANGIC_ADMIN_EPOSTA ? 'admin' : 'ciftci',
    aktif: true,
    sonGirisTarihi: bugun,
  };
  kullanicilariYaz([yeni, ...liste]);
  return yeni;
}

async function opsiyonelKullaniciCoz(req: YetkiliIstek): Promise<DogrulanmisKullanici | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const kimlik = await firebaseTokenDogrula(token);
  if (!kimlik) return null;
  const profil = kullaniciyiBulVeyaOlustur(kimlik);
  return { ...kimlik, profil };
}

function requireRole(roller: KullaniciRolu[]) {
  return async (req: YetkiliIstek, res: Response, next: NextFunction) => {
    const kullanici = await opsiyonelKullaniciCoz(req);
    if (!kullanici) {
      res.status(401).json({ hata: 'Bu işlem için giriş yapmanız gerekiyor.' });
      return;
    }
    if (!kullanici.profil.aktif) {
      res.status(403).json({ hata: 'Hesabınız yönetici tarafından pasif hale getirilmiş.' });
      return;
    }
    if (!roller.includes(kullanici.profil.rol)) {
      res.status(403).json({ hata: 'Bu alana erişim yetkiniz bulunmuyor.' });
      return;
    }
    req.kullanici = kullanici;
    next();
  };
}

async function haftalikTrendGetir(
  enlem: number,
  boylam: number
): Promise<HaftalikIklimNoktasi[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);
  try {
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.searchParams.set('latitude', enlem.toFixed(4));
    url.searchParams.set('longitude', boylam.toFixed(4));
    url.searchParams.set('daily', 'temperature_2m_mean,precipitation_sum');
    url.searchParams.set('past_days', '6');
    url.searchParams.set('forecast_days', '1');
    url.searchParams.set('timezone', 'Europe/Istanbul');

    const res = await fetch(url.toString(), { signal: controller.signal });
    if (!res.ok) throw new Error('Haftalik veri hatasi');

    const json = (await res.json()) as {
      daily?: {
        time?: string[];
        temperature_2m_mean?: Array<number | null>;
        precipitation_sum?: Array<number | null>;
      };
    };

    const times = json.daily?.time ?? [];
    const temps = json.daily?.temperature_2m_mean ?? [];
    const precs = json.daily?.precipitation_sum ?? [];

    const noktalar: HaftalikIklimNoktasi[] = [];
    for (let i = 0; i < times.length; i++) {
      const t = temps[i];
      const p = precs[i];
      if (typeof t !== 'number' || Number.isNaN(t)) continue;
      const etiket = turkceGunEtiketi(times[i]);
      noktalar.push({
        gun: etiket.gun,
        tarih: etiket.tarih,
        sicaklik: Number(t.toFixed(1)),
        yagis: typeof p === 'number' && !Number.isNaN(p) ? Number(p.toFixed(1)) : 0,
      });
    }

    return noktalar.length >= 4 ? noktalar : [...VARSAYILAN_HAFTALIK_TREND];
  } catch {
    return [...VARSAYILAN_HAFTALIK_TREND];
  } finally {
    clearTimeout(timeout);
  }
}

async function openMeteoIklimGetir(enlem: number, boylam: number): Promise<IklimOzetiDto> {
  const anahtar = `${enlem.toFixed(2)},${boylam.toFixed(2)}`;
  const kayit = iklimOnbellegi.get(anahtar);
  if (kayit && Date.now() - kayit.zaman < ONBELLEK_SURESI_MS) {
    return kayit.veri;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5500);

  try {
    const archiveUrl = new URL('https://archive-api.open-meteo.com/v1/archive');
    archiveUrl.searchParams.set('latitude', enlem.toFixed(4));
    archiveUrl.searchParams.set('longitude', boylam.toFixed(4));
    archiveUrl.searchParams.set('start_date', '2021-01-01');
    archiveUrl.searchParams.set('end_date', '2025-12-31');
    archiveUrl.searchParams.set('daily', 'temperature_2m_mean,temperature_2m_min,precipitation_sum');
    archiveUrl.searchParams.set('timezone', 'Europe/Istanbul');

    const [archiveRes, haftalikTrend] = await Promise.all([
      fetch(archiveUrl.toString(), { signal: controller.signal }),
      haftalikTrendGetir(enlem, boylam),
    ]);

    if (!archiveRes.ok) {
      throw new Error(`Open-Meteo yanit hatasi: ${archiveRes.status}`);
    }

    const json = (await archiveRes.json()) as {
      daily?: {
        time?: string[];
        temperature_2m_mean?: Array<number | null>;
        temperature_2m_min?: Array<number | null>;
        precipitation_sum?: Array<number | null>;
      };
    };

    const times = json.daily?.time ?? [];
    const means = json.daily?.temperature_2m_mean ?? [];
    const mins = json.daily?.temperature_2m_min ?? [];
    const precs = json.daily?.precipitation_sum ?? [];

    if (times.length === 0) {
      throw new Error('Open-Meteo bos veri dondu');
    }

    let sicaklikToplam = 0;
    let sicaklikSayac = 0;
    let minToplam = 0;
    let minSayac = 0;
    let yagisToplam = 0;
    let ilkbaharDonGunSayisi = 0;

    for (let i = 0; i < times.length; i++) {
      const tMean = means[i];
      const tMin = mins[i];
      const prec = precs[i];
      const tarih = times[i];

      if (typeof tMean === 'number' && !Number.isNaN(tMean)) {
        sicaklikToplam += tMean;
        sicaklikSayac++;
      }
      if (typeof tMin === 'number' && !Number.isNaN(tMin)) {
        minToplam += tMin;
        minSayac++;
        const ay = tarih ? Number(tarih.slice(5, 7)) : 0;
        if ((ay === 3 || ay === 4) && tMin <= 0) {
          ilkbaharDonGunSayisi++;
        }
      }
      if (typeof prec === 'number' && !Number.isNaN(prec)) {
        yagisToplam += prec;
      }
    }

    const yilSayisi = Math.max(1, times.length / 365.25);
    const yillikOrtalamaSicaklik = Number((sicaklikToplam / Math.max(1, sicaklikSayac)).toFixed(1));
    const minimumSicaklikOrtalamasi = Number((minToplam / Math.max(1, minSayac)).toFixed(1));
    const yillikToplamYagisMm = Math.round(yagisToplam / yilSayisi);
    const yillikIlkbaharDonGunu = ilkbaharDonGunSayisi / yilSayisi;

    let donRiski: 'Düşük' | 'Orta' | 'Yüksek' = 'Düşük';
    if (yillikIlkbaharDonGunu >= 6) {
      donRiski = 'Yüksek';
    } else if (yillikIlkbaharDonGunu >= 2.5) {
      donRiski = 'Orta';
    }

    const sonuc: IklimOzetiDto = {
      yillikOrtalamaSicaklik,
      minimumSicaklikOrtalamasi,
      yillikToplamYagisMm,
      donRiski,
      veriKaynagi: 'Open-Meteo Tarihsel İklim Servisi',
      donemAciklamasi: '2021–2025 (5 yıllık tarla konumu ortalaması)',
      haftalikTrend,
    };

    iklimOnbellegi.set(anahtar, { veri: sonuc, zaman: Date.now() });
    return sonuc;
  } catch {
    const haftalikTrend = await haftalikTrendGetir(enlem, boylam);
    return { ...VARSAYILAN_LAPSEKI_IKLIMI, haftalikTrend };
  } finally {
    clearTimeout(timeout);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, servis: 'ATKAS Lapseki API' });
  });

  // --- KİMLİK DOĞRULAMA & OTURUM ---
  app.post('/api/auth/oturum', async (req: YetkiliIstek, res: Response) => {
    const kullanici = await opsiyonelKullaniciCoz(req);
    if (!kullanici) {
      res.status(401).json({ hata: 'Geçerli bir Firebase oturum anahtarı bulunamadı.' });
      return;
    }
    if (!kullanici.profil.aktif) {
      res.status(403).json({ hata: 'Hesabınız şu anda pasif durumda.' });
      return;
    }
    res.json(kullanici.profil);
  });

  // --- PARSELLER & DEĞERLENDİRME ---
  app.get('/api/parseller', (_req, res) => {
    res.json(parselleriOku());
  });

  app.post('/api/parseller', async (req: YetkiliIstek, res: Response) => {
    const kullanici = await opsiyonelKullaniciCoz(req);
    const body = req.body as Partial<ParselDto>;
    if (
      !body ||
      typeof body.parselAdi !== 'string' ||
      body.parselAdi.trim().length === 0 ||
      body.parselAdi.trim().length > 120 ||
      typeof body.merkezEnlem !== 'number' ||
      typeof body.merkezBoylam !== 'number'
    ) {
      res.status(400).json({ hata: 'Geçerli bir tarla adı ve konum bilgisi zorunludur.' });
      return;
    }

    const mevcutlar = parselleriOku();
    const yeniId =
      typeof body.id === 'number'
        ? body.id
        : mevcutlar.reduce((max, item) => Math.max(max, item.id ?? 0), 0) + 1;

    const koyMahalle =
      body.koyMahalle && body.koyMahalle.trim().length > 0
        ? body.koyMahalle.trim().slice(0, 80)
        : enYakinBolgeyiBul(body.merkezEnlem, body.merkezBoylam);

    const onceki = mevcutlar.find((p) => p.id === yeniId);

    const yeniParsel: ParselDto = {
      id: yeniId,
      parselAdi: body.parselAdi.trim(),
      koyMahalle,
      merkezEnlem: body.merkezEnlem,
      merkezBoylam: body.merkezBoylam,
      poligonKoordinatJson: body.poligonKoordinatJson || '[]',
      alanDekar: body.alanDekar,
      toprak: body.toprak,
      ornekMi: false,
      kayitTarihi: new Date().toISOString().slice(0, 10),
      sahipEposta: kullanici?.eposta ?? onceki?.sahipEposta ?? null,
      muhendisIncelemesi: onceki?.muhendisIncelemesi ?? null,
    };

    const guncellenen = [yeniParsel, ...mevcutlar.filter((p) => p.id !== yeniId)];
    parselleriYaz(guncellenen);
    res.status(201).json(yeniParsel);
  });

  app.delete('/api/parseller/:id', (req, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ hata: 'Geçersiz tarla numarası.' });
      return;
    }
    const mevcutlar = parselleriOku();
    const hedef = mevcutlar.find((p) => p.id === id);
    if (!hedef) {
      res.status(404).json({ hata: 'Tarla bulunamadı.' });
      return;
    }
    parselleriYaz(mevcutlar.filter((p) => p.id !== id));
    res.json({ silinenId: id });
  });

  app.get('/api/iklim', async (req, res) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      res.json(VARSAYILAN_LAPSEKI_IKLIMI);
      return;
    }
    const iklim = await openMeteoIklimGetir(lat, lng);
    res.json(iklim);
  });

  app.get('/api/urun-kriterleri', (_req, res) => {
    res.json(kriterleriOku());
  });

  app.post('/api/analiz/degerlendir', async (req, res) => {
    const istek = req.body as Partial<DegerlendirmeIstegiDto>;
    if (!istek || !istek.parsel || !istek.toprak) {
      res.status(400).json({ hata: 'Tarla ve toprak bilgileri eksik.' });
      return;
    }

    const iklim =
      istek.iklim ??
      (await openMeteoIklimGetir(
        istek.parsel.merkezEnlem,
        istek.parsel.merkezBoylam
      ));

    const kriterler = kriterleriOku();
    const yanit = urunUygunluguHesapla(istek.parsel, istek.toprak, iklim, kriterler);
    res.json(yanit);
  });

  // --- ZİRAAT MÜHENDİSİ PANELİ ROTLARI ---
  app.get(
    '/api/ziraat/parseller',
    requireRole(['ziraat_muhendisi', 'admin']),
    (_req, res) => {
      res.json(parselleriOku());
    }
  );

  app.post(
    '/api/ziraat/incelemeler',
    requireRole(['ziraat_muhendisi', 'admin']),
    (req: YetkiliIstek, res: Response) => {
      const body = req.body as {
        parselId?: number;
        durum?: MuhendisIncelemeDurumu;
        oncelikliUrun?: string | null;
        gorusNotu?: string;
      };

      const gecerliDurumlar: MuhendisIncelemeDurumu[] = [
        'Beklemede',
        'Onaylandi',
        'TahlilTekrari',
      ];

      if (
        typeof body.parselId !== 'number' ||
        !body.durum ||
        !gecerliDurumlar.includes(body.durum) ||
        typeof body.gorusNotu !== 'string' ||
        body.gorusNotu.trim().length === 0 ||
        body.gorusNotu.trim().length > 1000
      ) {
        res.status(400).json({ hata: 'Geçerli inceleme durumu ve görüş notu giriniz.' });
        return;
      }

      const parseller = parselleriOku();
      const idx = parseller.findIndex((p) => p.id === body.parselId);
      if (idx < 0) {
        res.status(404).json({ hata: 'İncelenecek tarla bulunamadı.' });
        return;
      }

      const inceleme: MuhendisIncelemeDto = {
        parselId: body.parselId,
        muhendisAdSoyad: req.kullanici!.profil.adSoyad,
        muhendisEposta: req.kullanici!.profil.eposta,
        durum: body.durum,
        oncelikliUrun: body.oncelikliUrun?.trim() || null,
        gorusNotu: body.gorusNotu.trim(),
        guncellemeTarihi: new Date().toISOString().slice(0, 10),
      };

      parseller[idx] = { ...parseller[idx], muhendisIncelemesi: inceleme };
      parselleriYaz(parseller);
      res.json(parseller[idx]);
    }
  );

  // --- ADMİN PANELİ ROTLARI ---
  app.get('/api/admin/kullanicilar', requireRole(['admin']), (_req, res) => {
    res.json(kullanicilariOku());
  });

  app.post('/api/admin/kullanicilar', requireRole(['admin']), (req, res) => {
    const body = req.body as {
      eposta?: string;
      adSoyad?: string;
      rol?: KullaniciRolu;
    };
    const gecerliRoller: KullaniciRolu[] = ['ciftci', 'ziraat_muhendisi', 'admin'];

    if (
      typeof body.eposta !== 'string' ||
      !body.eposta.includes('@') ||
      body.eposta.length > 160 ||
      typeof body.adSoyad !== 'string' ||
      body.adSoyad.trim().length < 2 ||
      body.adSoyad.trim().length > 120 ||
      !body.rol ||
      !gecerliRoller.includes(body.rol)
    ) {
      res.status(400).json({ hata: 'Geçerli ad soyad, e-posta ve rol seçiniz.' });
      return;
    }

    const eposta = body.eposta.trim().toLowerCase();
    const liste = kullanicilariOku();
    if (liste.some((k) => k.eposta.toLowerCase() === eposta)) {
      res.status(409).json({ hata: 'Bu e-posta adresi sistemde zaten kayıtlı.' });
      return;
    }

    const yeni: KullaniciProfilDto = {
      id: `usr-${Date.now()}`,
      adSoyad: body.adSoyad.trim(),
      eposta,
      rol: body.rol,
      aktif: true,
    };

    kullanicilariYaz([yeni, ...liste]);
    res.status(201).json(yeni);
  });

  app.put('/api/admin/kullanicilar/:id/rol', requireRole(['admin']), (req, res) => {
    const id = req.params.id;
    const body = req.body as { rol?: KullaniciRolu };
    const gecerliRoller: KullaniciRolu[] = ['ciftci', 'ziraat_muhendisi', 'admin'];
    if (!body.rol || !gecerliRoller.includes(body.rol)) {
      res.status(400).json({ hata: 'Geçersiz rol seçimi.' });
      return;
    }

    const liste = kullanicilariOku();
    const idx = liste.findIndex((k) => k.id === id);
    if (idx < 0) {
      res.status(404).json({ hata: 'Kullanıcı bulunamadı.' });
      return;
    }

    if (liste[idx].eposta.toLowerCase() === BASLANGIC_ADMIN_EPOSTA && body.rol !== 'admin') {
      res.status(400).json({ hata: 'Ana yönetici rolü değiştirilemez.' });
      return;
    }

    liste[idx] = { ...liste[idx], rol: body.rol };
    kullanicilariYaz(liste);
    res.json(liste[idx]);
  });

  app.put('/api/admin/kullanicilar/:id/durum', requireRole(['admin']), (req, res) => {
    const id = req.params.id;
    const body = req.body as { aktif?: boolean };
    if (typeof body.aktif !== 'boolean') {
      res.status(400).json({ hata: 'Geçersiz durum değeri.' });
      return;
    }

    const liste = kullanicilariOku();
    const idx = liste.findIndex((k) => k.id === id);
    if (idx < 0) {
      res.status(404).json({ hata: 'Kullanıcı bulunamadı.' });
      return;
    }

    if (liste[idx].eposta.toLowerCase() === BASLANGIC_ADMIN_EPOSTA && !body.aktif) {
      res.status(400).json({ hata: 'Ana yönetici hesabı pasif yapılamaz.' });
      return;
    }

    liste[idx] = { ...liste[idx], aktif: body.aktif };
    kullanicilariYaz(liste);
    res.json(liste[idx]);
  });

  app.put(
    '/api/admin/urun-kriterleri/:urunAdi',
    requireRole(['admin']),
    (req, res) => {
      const urunAdi = decodeURIComponent(req.params.urunAdi);
      const body = req.body as Partial<UrunKriteriDto>;
      const liste = kriterleriOku();
      const idx = liste.findIndex((u) => u.urunAdi === urunAdi);
      if (idx < 0) {
        res.status(404).json({ hata: 'Ürün bulunamadı.' });
        return;
      }

      const mevcut = liste[idx];
      const guncel: UrunKriteriDto = {
        ...mevcut,
        phIdealMin:
          typeof body.phIdealMin === 'number' ? body.phIdealMin : mevcut.phIdealMin,
        phIdealMax:
          typeof body.phIdealMax === 'number' ? body.phIdealMax : mevcut.phIdealMax,
        minOrganikMadde:
          typeof body.minOrganikMadde === 'number'
            ? body.minOrganikMadde
            : mevcut.minOrganikMadde,
        sicaklikIdealMin:
          typeof body.sicaklikIdealMin === 'number'
            ? body.sicaklikIdealMin
            : mevcut.sicaklikIdealMin,
        sicaklikIdealMax:
          typeof body.sicaklikIdealMax === 'number'
            ? body.sicaklikIdealMax
            : mevcut.sicaklikIdealMax,
        yagisIdealMin:
          typeof body.yagisIdealMin === 'number'
            ? body.yagisIdealMin
            : mevcut.yagisIdealMin,
        yagisIdealMax:
          typeof body.yagisIdealMax === 'number'
            ? body.yagisIdealMax
            : mevcut.yagisIdealMax,
        notlar: {
          ...mevcut.notlar,
          idealPhMetni: `${(typeof body.phIdealMin === 'number'
            ? body.phIdealMin
            : mevcut.phIdealMin
          ).toFixed(1)} – ${(typeof body.phIdealMax === 'number'
            ? body.phIdealMax
            : mevcut.phIdealMax
          ).toFixed(1)}`,
        },
      };

      liste[idx] = guncel;
      kriterleriYaz(liste);
      res.json(guncel);
    }
  );

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ATKAS Lapseki sunucusu http://localhost:${PORT} uzerinde calisiyor.`);
  });
}

startServer().catch((err) => {
  console.error('Sunucu baslatma hatasi:', err);
  process.exit(1);
});
