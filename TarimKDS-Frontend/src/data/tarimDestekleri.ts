// Her yeni yıl için resmî kaynaklarıyla ayrı bir kayıt eklenir.
// Tarife satırları TARSİM ekindeki tehlike bölgesi sütunlarıyla aynı sıradadır.
export const bolgeler = 'ABCDEFGHIJKLMNOPRSTUVYZ'.split('');
export interface Yil {
  destekKaynak:string;
  destekler:[string,number][];
  primKaynak:string;
  oranlar:{genel:number; don:number; koy:number};
  tarife?:{kaynak:string; urunler:Record<string,number[]>};
}
export type Yillar = Partial<Record<number,Yil>>;

function resmi(adres:string) {
  return typeof adres==='string' && /^https:\/\/(www\.)?(tarimorman|tarsim|resmigazete)\.gov\.tr\//.test(adres);
}

export function yillariDogrula(veri:Yillar):Yillar {
  for (const [yil,d] of Object.entries(veri)) {
    if (!/^\d{4}$/.test(yil) || !d || !resmi(d.destekKaynak) || !resmi(d.primKaynak)
      || !d.destekler.length || !d.destekler.every(([ad,t])=>typeof ad==='string' && Number.isFinite(t) && t>=0)
      || ![d.oranlar.koy,d.oranlar.don,d.oranlar.genel].every(n=>Number.isFinite(n) && n>=0 && n<=100)
      || (d.tarife && (!resmi(d.tarife.kaynak) || !Object.values(d.tarife.urunler).every(
        row=>row.length===bolgeler.length && row.every(n=>Number.isFinite(n) && n>0 && n<=100)
      )))) throw Error('Yıllık destek verisi geçersiz.');
  }
  if (!Object.keys(veri).length) throw Error('Destek listesi boş.');
  return veri;
}

export function primPaylari(brut:number, oran:number) {
  const kurus = Math.round(brut*100);
  const devlet = Math.round(kurus*oran/100);
  return {toplam:kurus/100, devlet:devlet/100, uretici:(kurus-devlet)/100};
}
