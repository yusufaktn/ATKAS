import type { ToprakAnaliziDto as Toprak } from '../types/tarim.ts';

export const tarlaKodu = (id?: number) => id ? 'ATK-'+String(id).padStart(6,'0') : 'TASLAK';
export const bugun = () => new Date(Date.now() + 3 * 3600000).toISOString().slice(0,10);
export const takip = (t: Toprak) => t.uretimAmaci === 'ekili' || (!t.uretimAmaci && !!t.ekiliUrun?.trim());
export const gozlemSifirla = { bitkiSagligi:null, hastalikRiski:null, gozlemTarihi:null };

export function amacSec(t: Toprak, amac: 'ekili' | 'oneri'): Partial<Toprak> {
  if (amac === 'ekili') return {uretimAmaci:amac, ekimDonemi:null,
    araziKullanimi:t.araziKullanimi === 'nadas' || t.araziKullanimi === 'diger' ? null : t.araziKullanimi};
  return {uretimAmaci:amac, ekiliUrun:null, ekiliYil:null, ekimTarihi:null,
    beklenenVerim:null, ...gozlemSifirla};
}

function gecerli(tarih: string, son: string) {
  const ms = Date.parse(tarih);
  return tarih >= '1000-01-01' && tarih <= son && Number.isFinite(ms)
    && new Date(ms).toISOString().slice(0,10) === tarih;
}

export function ekimHatasi(t: Toprak, son=bugun()) {
  if (t.uretimAmaci !== 'ekili') return '';
  if (!t.ekiliUrun?.trim()) return 'Tarlada yetişen ürünü yazın.';
  if (!t.ekimTarihi || !gecerli(t.ekimTarihi,son)) return 'Gerçek ekim veya dikim tarihini girin. Gelecek bir tarih seçilemez.';
  const v = t.beklenenVerim;
  if (v != null && (!Number.isFinite(v) || v <= 0 || v > 1000000)) return 'Beklenen verimi kg/da olarak kontrol edin.';
  if ((t.bitkiSagligi || t.hastalikRiski) &&
    (!t.gozlemTarihi || !gecerli(t.gozlemTarihi,son) || t.gozlemTarihi < t.ekimTarihi))
    return 'Gözlem tarihi ekim ile bugün arasında olmalı.';
  return '';
}

// FAO 56, tablo 11. Başlangıç, gelişme, orta ve son dönem süreleri (gün).
const sureler: Record<string,number[]> = {
  'domates':[30,40,45,30], 'ayçiçeği':[25,35,45,25], 'kavun':[25,35,40,20],
  'mısır (danelik)':[30,40,50,30], 'bezelye':[20,30,35,15], 'marul':[20,30,15,10],
  'kuru fasulye':[20,30,40,20], 'kuru soğan':[15,25,70,40], 'ıspanak':[20,20,15,5],
};
// TÜİK MEDAS 2025, Köyümüz Lapseki derlemesi. Alan (da) ve üretim (ton).
export const ilce: Record<string,[number,number]> = {
  'Buğday':[35223,12421], 'Arpa':[18065,5504], 'Ayçiçeği (yağlık)':[10518,2804],
  'Mısır (silajlık)':[4050,24030], 'Şeftali':[27000,61899], 'Nektarin':[9960,20573],
  'Kiraz':[5150,2460], 'Erik':[2020,2713], 'Ayva':[285,1627], 'Ceviz':[4200,1913],
  'Trabzon hurması':[4500,2493], 'Kavun':[650,1950], 'Karpuz':[510,1785],
  'Domates (sofralık)':[3501,27729], 'Domates (salçalık)':[400,2747],
  'Biber (kapya)':[1520,5700], 'Yulaf (yeşil ot)':[21000,73500], 'Yonca (yeşil ot)':[3310,18702],
};
const norm = (ad:string) => ad.trim().toLocaleLowerCase('tr-TR').replace(/\s+/g,' ');

export function ikizHesapla(t:Toprak, alan?:number, son=bugun()) {
  const urun = norm(t.ekiliUrun || '');
  if (!takip(t) || !urun || !t.ekimTarihi || !gecerli(t.ekimTarihi,son) || ekimHatasi(t,son)) return null;
  const gun = (Date.parse(son)-Date.parse(t.ekimTarihi))/86400000;
  const ay = Number(t.ekimTarihi.slice(5,7));
  const tahil = ['buğday','arpa','yulaf'].includes(urun);
  const ad = urun.replace(/ \((sofralık|salçalık|yağlık)\)$/,'');
  const sure = tahil ? (ay >= 9 || ay <= 1 ? (urun==='buğday' ? [30,140,40,30] : [40,60,60,40])
    : [20,25,60,30]) : Object.hasOwn(sureler,ad) ? sureler[ad] : null;
  const toplam = sure?.reduce((x,y)=>x+y) ?? null;
  let kalan = gun;
  const i = sure?.findIndex(s => (kalan -= s) < 0);
  const evre = i == null ? null : i < 0 ? 'Takvim süresi aşıldı' :
    ['Başlangıç','Bitki gelişimi','Sezon ortası','Son dönem'][i];
  const kayit = Object.entries(ilce).find(([ad])=>norm(ad)===urun)?.[1];
  const ortalama = kayit ? kayit[1]*1000/kayit[0] : null;
  const verim = t.beklenenVerim ?? null;
  const uretim = (v:number|null) => v && alan && alan>0 && Number.isFinite(alan*v) ? alan*v : null;
  return {gun,evre,toplam,ortalama,verim,uretim:uretim(verim),ilceUretim:uretim(ortalama)};
}
