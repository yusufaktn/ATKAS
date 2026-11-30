export function parselPoligonuCoz(jsonStr: string): Array<[number, number]> | null {
  try {
    const parsed = JSON.parse(jsonStr) as Array<[number, number]>;
    return Array.isArray(parsed) && parsed.length >= 3 ? parsed : null;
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
