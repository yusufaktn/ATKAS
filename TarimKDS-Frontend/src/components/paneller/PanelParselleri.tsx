import { useEffect, useState, type ReactNode } from 'react';
import type { ParselDto } from '../../types/tarim.ts';

interface PanelParselleriProps {
  listele: () => Promise<ParselDto[]>;
  children: (parseller: ParselDto[], guncelle: (parsel: ParselDto) => void) => ReactNode;
}

export function PanelParselleri({ listele, children }: PanelParselleriProps) {
  const [parseller, setParseller] = useState<ParselDto[] | null>(null);
  const [hata, setHata] = useState('');
  const [deneme, setDeneme] = useState(0);

  useEffect(() => {
    let etkin = true;
    listele()
      .then((liste) => { if (etkin) setParseller(liste); })
      .catch((error: unknown) => {
        if (etkin) setHata(error instanceof Error ? error.message : 'Parseller yüklenemedi.');
      });
    return () => { etkin = false; };
  }, [listele, deneme]);

  if (parseller) {
    return children(parseller, (parsel) =>
      setParseller((liste) => liste?.map((p) => p.id === parsel.id ? parsel : p) ?? null)
    );
  }

  return (
    <section className="absolute inset-0 grid place-content-center gap-3 px-6 text-center">
      <p role={hata ? 'alert' : 'status'}>{hata || 'Parseller yükleniyor…'}</p>
      {hata && (
        <button type="button" className="rounded-lg bg-[#1E4620] px-4 py-2 text-white"
          onClick={() => { setHata(''); setDeneme((sayi) => sayi + 1); }}>
          Tekrar dene
        </button>
      )}
    </section>
  );
}
