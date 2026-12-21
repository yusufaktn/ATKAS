export function parselPoligonuCoz(jsonStr: string): Array<[number, number]> | null {
  try {
    const parsed = JSON.parse(jsonStr) as Array<[number, number]>;
    return Array.isArray(parsed) && parsed.length >= 3 && parsed.every(gecerliNokta) ? parsed : null;
  } catch {
    return null;
  }
}

export function alanMetrekareHesapla(noktalar: Array<[number, number]>): number {
  if (noktalar.length < 3) return 0;
  const R = 6378137;
  const rad = Math.PI / 180;
  let toplam = 0;

  for (let i = 0; i < noktalar.length; i++) {
    const [lat1, lon1] = noktalar[i];
    const [lat2, lon2] = noktalar[(i + 1) % noktalar.length];
    toplam +=
      (lon2 - lon1) *
      rad *
      (2 + Math.sin(lat1 * rad) + Math.sin(lat2 * rad));
  }

  return Math.abs((toplam * R * R) / 2);
}

export function merkezHesapla(noktalar: Array<[number, number]>): [number, number] {
  if (noktalar.length === 0) return [40.3442, 26.6856];
  let latToplam = 0;
  let lngToplam = 0;
  for (const [lat, lng] of noktalar) {
    latToplam += lat;
    lngToplam += lng;
  }
  return [
    Number((latToplam / noktalar.length).toFixed(6)),
    Number((lngToplam / noktalar.length).toFixed(6)),
  ];
}

export type Nokta = [number, number];

function gecerliNokta(p: unknown): p is Nokta {
  return Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)
    && Math.abs(p[0]) <= 85 && Math.abs(p[1]) <= 180;
}

// Altı basamağa yuvarlanmış koordinatlarda doğrusal noktaları da denetle.
function yon(a: Nokta, b: Nokta, c: Nokta) {
  const fark = (x: number, y: number) => Math.round((x - y) * 1e6);
  return Math.sign(fark(b[0], a[0]) * fark(c[1], a[1]) - fark(b[1], a[1]) * fark(c[0], a[0]));
}

function kesisiyor(a: Nokta, b: Nokta, c: Nokta, d: Nokta) {
  for (const i of [0, 1]) {
    if (Math.max(a[i], b[i]) < Math.min(c[i], d[i]) ||
        Math.max(c[i], d[i]) < Math.min(a[i], b[i])) return false;
  }
  return yon(a, b, c) * yon(a, b, d) <= 0 && yon(c, d, a) * yon(c, d, b) <= 0;
}

export function sinirHatasi(noktalar: Nokta[]) {
  const n = noktalar.length;
  if (!noktalar.every(gecerliNokta)) return 'Geçersiz konumu geri alın.';
  if (new Set(noktalar.map(String)).size !== n) return 'Üst üste gelen köşeleri ayırın.';
  if (n < 3) return null;
  for (let i = 0; i < n; i++) {
    const a = noktalar[i], b = noktalar[(i + 1) % n], c = noktalar[(i + 2) % n];
    if (yon(a, b, c) === 0 && (a[0]-b[0])*(c[0]-b[0]) + (a[1]-b[1])*(c[1]-b[1]) >= 0)
      return 'Aynı çizgi üzerindeki köşeleri ayırın.';
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      if (kesisiyor(a, b, noktalar[j], noktalar[(j + 1) % n]))
        return 'Sınırlar kesişiyor. Köşeleri sürükleyerek düzeltin.';
    }
  }
  return null;
}

export function alanMetni(dekar: number) {
  return dekar < 1
    ? Math.round(dekar * 1000).toLocaleString('tr-TR') + ' m²'
    : dekar.toLocaleString('tr-TR', { maximumFractionDigits: 3 }) + ' dönüm';
}
