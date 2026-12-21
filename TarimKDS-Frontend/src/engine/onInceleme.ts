import type { DegerlendirmeYanitiDto, ToprakAnaliziDto, UrunUygunlukSonucDto } from '../types/tarim.ts';

export function puanVar(sonuc: DegerlendirmeYanitiDto, urun: UrunUygunlukSonucDto) {
  return !sonuc.eksikToprakVerisi && urun.tasfiyeDurumu !== 'EksikVeri' &&
    Number.isFinite(urun.ileSkoru) && urun.ileSkoru >= 0 && urun.ileSkoru <= 100;
}

export function ilkHesaplanan(sonuc: DegerlendirmeYanitiDto) {
  return sonuc.sonuclar.find(urun => puanVar(sonuc, urun)) ?? null;
}

export function onInceleme(toprak: ToprakAnaliziDto) {
  const yontem = { ece: 'ECe', '25': 'EC (1:2,5)', '5': 'EC (1:5)', yok: 'EC (yöntem bilinmiyor)' };
  const ec = toprak.tahlilYok || toprak.ecDegeri == null ? 'ölçülmedi' : toprak.ecDegeri.toLocaleString('tr') + ' dS/m';
  const sulama = toprak.sulanabilir == null ? 'belirtilmedi' : toprak.sulanabilir ? 'var' : 'yok';
  return [
    'Ön inceleme (puana dahil edilmez)',
    yontem[toprak.ecYontemi ?? 'yok'] + ' ' + ec,
    'Sulama ' + sulama,
    'Ekili ürün ' + (toprak.ekiliUrun?.trim() || 'belirtilmedi') + (toprak.ekiliYil ? ' (' + toprak.ekiliYil + ')' : ''),
    'Önceki ürün ' + (toprak.oncekiUrun?.trim() || 'belirtilmedi'),
  ].join(' · ');
}
