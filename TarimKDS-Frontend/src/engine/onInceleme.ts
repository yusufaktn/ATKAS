import type { DegerlendirmeYanitiDto, ToprakAnaliziDto, UrunUygunlukSonucDto } from '../types/tarim.ts';

export function puanVar(sonuc: DegerlendirmeYanitiDto, urun: UrunUygunlukSonucDto) {
  return !sonuc.eksikToprakVerisi && urun.tasfiyeDurumu !== 'EksikVeri' &&
    Number.isFinite(urun.ileSkoru) && urun.ileSkoru >= 0 && urun.ileSkoru <= 100;
}

export function ilkHesaplanan(sonuc: DegerlendirmeYanitiDto) {
  return sonuc.sonuclar.find(urun => puanVar(sonuc, urun)) ?? null;
}

export function onInceleme(toprak: ToprakAnaliziDto) {
  const ec = toprak.eceDsM == null ? 'ölçülmedi' : toprak.eceDsM.toLocaleString('tr') + ' dS/m';
  const sulama = toprak.sulanabilir == null ? 'belirtilmedi' : toprak.sulanabilir ? 'var' : 'yok';
  return [
    'Ön inceleme (puana dahil edilmez)',
    'ECe ' + ec,
    'Sulama ' + sulama,
    'Önceki ürün ' + (toprak.oncekiUrun?.trim() || 'belirtilmedi'),
  ].join(' · ');
}
