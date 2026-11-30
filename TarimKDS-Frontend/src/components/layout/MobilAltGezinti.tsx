import { ClipboardList, Map as MapIcon, Sprout } from 'lucide-react';

export type MobilSekme = 'harita' | 'giris' | 'sonuclar';

interface MobilAltGezintiProps {
  aktifSekme: MobilSekme;
  sonucVarMi: boolean;
  onSekmeDegistir: (sekme: MobilSekme) => void;
}

export function MobilAltGezinti({
  aktifSekme,
  sonucVarMi,
  onSekmeDegistir,
}: MobilAltGezintiProps) {
  const sekmeler: Array<{
    id: MobilSekme;
    etiket: string;
    Ikon: typeof MapIcon;
  }> = [
    { id: 'harita', etiket: 'Harita', Ikon: MapIcon },
    { id: 'giris', etiket: 'Tarla & Toprak', Ikon: ClipboardList },
    { id: 'sonuclar', etiket: 'Sonuçlar', Ikon: Sprout },
  ];

  return (
    <nav
      aria-label="Mobil uygulama gezinme çubuğu"
      className="fixed right-0 bottom-0 left-0 z-[970] grid min-h-[calc(3.75rem+env(safe-area-inset-bottom))] grid-cols-3 border-t border-[#E0E4DA] bg-[#FFFFFF]/96 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      {sekmeler.map((sekme) => {
        const aktif = aktifSekme === sekme.id;
        const SekmeIkon = sekme.Ikon;
        return (
          <button
            key={sekme.id}
            type="button"
            onClick={() => onSekmeDegistir(sekme.id)}
            className={`relative flex min-h-[54px] cursor-pointer flex-col items-center justify-center gap-1 px-2 transition-colors active:bg-[#ECEFE9] ${
              aktif ? 'text-[#1E4620]' : 'text-[#58635A]'
            }`}
          >
            {aktif && (
              <span
                aria-hidden="true"
                className="absolute top-0 right-5 left-5 h-[2.5px] rounded-b-full bg-[#1E4620]"
              />
            )}
            <SekmeIkon
              className={`h-5 w-5 ${aktif ? 'text-[#1E4620]' : 'text-[#58635A]'}`}
              aria-hidden="true"
            />
            <span
              className={`font-display text-[11px] whitespace-nowrap ${
                aktif ? 'font-bold text-[#1E4620]' : 'font-medium text-[#58635A]'
              }`}
            >
              {sekme.etiket}
              {sekme.id === 'sonuclar' && sonucVarMi ? ' ✓' : ''}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
