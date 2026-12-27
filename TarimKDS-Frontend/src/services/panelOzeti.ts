import type { DefterOzeti } from '../types/tarim.ts';
import { season, type Book, type Snapshot, type Task } from '../logic9.ts';
type Listele = (id: number, yil: number, signal: AbortSignal) => Promise<DefterOzeti>;

export function sezonKitabi(veri: DefterOzeti, plan9: Task[]): Book {
  return {
    urun: '', tamamlandi: false, mulkiyet: '', rev: 0, plan9,
    hasatKg: veri.kayitlar.some(k => k.tur === 'hasat') ? veri.hasatKg : null,
    kayitlar: veri.kayitlar.flatMap(k => k.tur === 'hasat' ? [] : [{
      id: String(k.id), tarih: k.tarih, tur: k.tur, kategori: k.kategori,
      miktar: k.miktar, birim: k.birim, fiyat: k.birimFiyati ?? 0, not: k.not ?? '',
    }]),
  };
}

export async function panelOzeti(id: number, yil: number, ids: number[], planlar: Map<string, Task[]>, signal: AbortSignal, listele: Listele): Promise<Snapshot> {
  const oku = async (tarla: number, sezon: number) => sezonKitabi(
    await listele(tarla, sezon, signal), planlar.get(tarla+'/'+sezon) ?? []
  );
  const [book, ...onceki] = await Promise.all(Array.from({length: 5}, (_, i) => oku(id, yil-i)));
  const past = [book, ...onceki].map((b,i) => season(b, yil-i));
  const all = {count: 0, gelir: 0, gider: 0, net: 0, open: 0};
  for (const tarla of new Set([id,...ids])) {
    const b = tarla === id ? book : await oku(tarla, yil);
    const s = season(b, yil);
    all.count += s.count;
    all.gelir += s.gelir;
    all.gider += s.gider;
    all.net += s.net;
    all.open += b.plan9?.filter(t => !t.done).length ?? 0;
  }
  return {book, past, all};
}
