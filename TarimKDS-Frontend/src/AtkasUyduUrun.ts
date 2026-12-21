// ATKAS_PRO_9
import fs from 'node:fs';
import path from 'node:path';
import {area,booleanValid,difference,featureCollection,polygon} from '@turf/turf';
import type {ParselDto, UyduUrunDto} from './types/tarim.ts';
// Only consume a supplied, evaluated, season-specific classified layer. No visual guess from base map.
export function uyduUrunAra(p:ParselDto):UyduUrunDto|undefined {
  try {
    const yil=p.ekiliYil||new Date().getFullYear(); if(!Number.isInteger(yil)||yil<2000||yil>new Date().getFullYear()+1)return;
    const dir=path.resolve(process.cwd(),'.data','atkas-cbs');
    const meta=JSON.parse(fs.readFileSync(path.join(dir,`urun-${yil}-kaynak.json`),'utf8'));
    if(meta.yil!==yil||meta.dogrulamaYapildi!==true||typeof meta.kaynak!=='string'||!meta.kaynak.trim()||typeof meta.tarih!=='string'||!meta.tarih.trim())return;
    const fc=JSON.parse(fs.readFileSync(path.join(dir,`urun-${yil}.geojson`),'utf8'));
    if(fc.type!=='FeatureCollection'||!Array.isArray(fc.features))return;
    const pts=JSON.parse(p.poligonKoordinatJson);if(!Array.isArray(pts)||pts.length<3||pts.length>2000||!pts.every(v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)))return;
    const ring=pts.map(v=>[v[1],v[0]]);if(ring[0][0]!==ring.at(-1)![0]||ring[0][1]!==ring.at(-1)![1])ring.push([...ring[0]]);
    const poly=polygon([ring]);if(!booleanValid(poly)||area(poly)<1)return;
    const hits=new Set<string>();
    for(const f of fc.features){if(!['Polygon','MultiPolygon'].includes(f.geometry?.type)||typeof f.properties?.urun!=='string'||!f.properties.urun.trim()||!booleanValid(f))continue;const dis=difference(featureCollection([poly,f]));if(!dis||area(dis)<0.001)hits.add(f.properties.urun.trim());}
    if(hits.size===1)return {urun:[...hits][0],yil,kaynak:meta.kaynak,tarih:meta.tarih};
  }catch{/* missing or unusable layer means unknown */}
}
