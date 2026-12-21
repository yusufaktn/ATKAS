// ATKAS_CBS_ONIZLEME_V1
import fs from 'node:fs';
import path from 'node:path';
import { area, bbox, booleanValid, difference, featureCollection, kinks, pointOnFeature, polygon } from '@turf/turf';
import type { Feature, Polygon, MultiPolygon } from 'geojson';
type Poly = Feature<Polygon | MultiPolygon>;
const dir = path.resolve(process.cwd(), '.data', 'atkas-cbs');
function oku(ad: string): any { try { return JSON.parse(fs.readFileSync(path.join(dir, ad), 'utf8')); } catch { return null; } }
function poligonMu(f: any): f is Poly { return f?.type === 'Feature' && ['Polygon','MultiPolygon'].includes(f.geometry?.type); }
const sinirHam = oku('lapseki-sinir.geojson');
const sinir = poligonMu(sinirHam) ? sinirHam : null;
const yerler = oku('lapseki-yerlesimler.json');
const tarim = oku('onayli-tarim.geojson');
const meta = oku('onayli-tarim-kaynak.json');
// Bu katman yalnızca kurum tarafından doğrulanmış NET tarım poligonlarını içermeli;
// binalar, orman, yol, su vb. boşluklar veri hazırlanırken çıkarılmalıdır.
let adaylar: {f:Poly;kutu:ReturnType<typeof bbox>}[] = [];
try { if(meta?.kaynak && meta?.veriTarihi && meta?.netTarim === true && meta?.kullanimOnayli === true && tarim?.type === 'FeatureCollection' && Array.isArray(tarim.features) && tarim.features.length && tarim.features.every(poligonMu)) { adaylar=(tarim.features as Poly[]).map(f=>({f,kutu:bbox(f)})); if(adaylar.some(a=>!a.kutu.every(Number.isFinite))) adaylar=[]; } } catch { adaylar=[]; }
const tarimHazir=adaylar.length>0;
export function cbsBilgi() {
  return { sinir, yerler: Array.isArray(yerler) ? yerler : [], tarimHazir, kaynak: '© OpenStreetMap katkıcıları / Topografya (ODbL); yaklaşık ilçe sınırı', tarimKaynak: tarimHazir ? String(meta.kaynak) : null };
}
export function araziDogrula(json: unknown, sadeceOnizleme = false): { ok: true; alanDekar: number; enlem: number; boylam: number; onizleme?: boolean } | { ok: false; hata: string } {
  const red = (hata: string) => ({ ok: false as const, hata });
  if (!sinir) return red('Lapseki sınır verisi yüklenmedi. Çizim kabul edilemez.');
  try {
    const pts = typeof json === 'string' ? JSON.parse(json) : null;
    if (!Array.isArray(pts) || pts.length < 3 || pts.length > 2000 || !pts.every(p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite) && p[0] >= -90 && p[0] <= 90 && p[1] >= -180 && p[1] <= 180)) return red('Geçerli bir tarla sınırı çiziniz.');
    const ring = pts.map(p => [p[1], p[0]]);
    if (ring[0][0] !== ring.at(-1)![0] || ring[0][1] !== ring.at(-1)![1]) ring.push([...ring[0]]);
    const cizim = polygon([ring]);
    if (!booleanValid(cizim) || kinks(cizim).features.length || area(cizim) < 1) return red('Tarla çizimi geçersiz veya çok küçük.');
    const dis = difference(featureCollection([cizim, sinir]));
    if (dis && area(dis) > 0.000001) return red('Tarla tamamen Lapseki sınırı içinde olmalıdır.');
    if (!tarimHazir) {
      if (!sadeceOnizleme) return red('Bu alan önizlemedir. Kalıcı tarla kaydı için onaylı net tarım arazisi verisi gerekli.');
      const [boylam,enlem] = pointOnFeature(cizim).geometry.coordinates;
      return { ok: true, alanDekar: Math.round(area(cizim)/10)/100, enlem, boylam, onizleme: true };
    }
    const b = bbox(cizim);
    // Tüm çizim tek bir doğrulanmış tarım poligonunda kalmalı. Bitişik parseller ayrı çizilebilir.
    const uygun = adaylar.some(({f,kutu}) => {
      if (b[0]<kutu[0] || b[1]<kutu[1] || b[2]>kutu[2] || b[3]>kutu[3]) return false;
      if (!booleanValid(f)) return false;
      const kalan = difference(featureCollection([cizim,f]));
      return !kalan || area(kalan) <= 0.000001;
    });
    if (!uygun) return red('Çizim tamamen doğrulanmış tek bir tarım alanında kalmalıdır. Tarım dışı veya doğrulanmamış bölüm var.');
    const [boylam,enlem] = pointOnFeature(cizim).geometry.coordinates;
    return { ok: true, alanDekar: Math.round(area(cizim)/10)/100, enlem, boylam };
  } catch { return red('Coğrafi veri kontrolü tamamlanamadı. Çizim kabul edilmedi.'); }
}
