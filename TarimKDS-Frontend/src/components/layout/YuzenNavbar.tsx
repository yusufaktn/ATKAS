import {
  BookmarkCheck,
  LogIn,
  LogOut,
  Map as MapIcon,
  ShieldCheck,
  Sprout,
  UserCheck,
} from 'lucide-react';
import { useState } from 'react';
import { LAPSEKI_BOLGELERI } from '../../data/lapsekiVerileri.ts';
import type { KullaniciProfilDto, LapsekiBolge } from '../../types/tarim.ts';

export type AktifGorunum = 'harita' | 'ziraat' | 'admin';

interface YuzenNavbarProps {
  seciliBolge: string;
  kayitliSayisi: number;
  mobildeBolgeGoster: boolean;
  aktifGorunum: AktifGorunum;
  kullanici: KullaniciProfilDto | null;
  onBolgeSec: (bolge: LapsekiBolge) => void;
  onCekmeceAc: () => void;
  onGorunumDegistir: (gorunum: AktifGorunum) => void;
  onPanel: () => void;
  onAnaSayfa: () => void;
  onGirisAc: () => void;
  onCikisYap: () => void;
}

function kisaRolEtiketi(rol: KullaniciProfilDto['rol']): string {
  switch (rol) {
    case 'admin':
      return 'Admin';
    case 'ziraat_muhendisi':
      return 'Zir. Müh.';
    case 'ciftci':
    default:
      return 'Çiftçi';
  }
}

export function YuzenNavbar({
  seciliBolge,
  kayitliSayisi,
  mobildeBolgeGoster,
  aktifGorunum,
  kullanici,
  onBolgeSec,
  onCekmeceAc,
  onGorunumDegistir,
  onPanel,
  onAnaSayfa,
  onGirisAc,
  onCikisYap,
}: YuzenNavbarProps) {
  const [logoHata, setLogoHata] = useState(false);

  const muhendisMi = kullanici?.rol === 'ziraat_muhendisi';
  const adminMi = kullanici?.rol === 'admin';

  return (
    <>
      {/* MASAÜSTÜ: Solda Yüzen Dikey Navbar */}
      <aside
        aria-label="Ana gezinme çubuğu"
        className="gis-panel fixed top-4 bottom-4 left-4 z-[950] hidden w-[84px] flex-col items-center justify-between rounded-2xl py-3.5 backdrop-blur-md md:flex"
      >
        {/* Üst: Logo ve Marka */}
        <div className="flex w-full flex-col items-center gap-3 px-2">
          <button
            type="button"
            onClick={kullanici ? () => onGorunumDegistir('harita') : onAnaSayfa}
            className="flex w-full cursor-pointer flex-col items-center gap-1 rounded-xl py-1 transition-colors hover:bg-[#F5F6F3]"
            title={kullanici ? "Haritaya dön" : "Ana sayfaya dön"}
          >
            <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-[#E0E4DA] bg-[#FFFFFF]">
              {!logoHata ? (
                <img
                  src="/src/assets/ana-sayfa/logo.webp"
                  alt="ATKAS Logosu"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoHata(true)}
                  className="h-full w-full object-contain p-1"
                />
              ) : (
                <Sprout className="h-5 w-5 text-[#1E4620]" aria-hidden="true" />
              )}
            </span>
            <span className="font-display text-xs font-extrabold tracking-tight text-[#1C261D]">
              ATKAS
            </span>
          </button>

          <div className="h-px w-10 bg-[#E6EAE1]" />

          {/* Orta: Birincil Gezinme */}
          <nav className="flex w-full flex-col items-center gap-1.5">
            {(!kullanici || kullanici.rol === 'ciftci') && <button type="button" className="rounded-lg px-2 py-2 text-xs font-bold text-green-900" onClick={onPanel}>Kontrol paneli</button>}
            <button
              type="button"
              onClick={() => onGorunumDegistir('harita')}
              className={`flex w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2.5 text-center transition-colors ${
                aktifGorunum === 'harita'
                  ? 'bg-[#1E4620] text-[#FFFFFF] shadow-sm'
                  : 'text-[#58635A] hover:bg-[#F5F6F3] hover:text-[#1C261D]'
              }`}
            >
              <MapIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="font-display text-[11px] font-semibold leading-none whitespace-nowrap">
                Harita
              </span>
            </button>

            {aktifGorunum === 'harita' && <button
              type="button"
              onClick={onCekmeceAc}
              className="relative flex w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2.5 text-center text-[#58635A] transition-colors hover:bg-[#F5F6F3] hover:text-[#1C261D]"
            >
              <div className="relative">
                <BookmarkCheck className="h-5 w-5 text-[#C2591A]" aria-hidden="true" />
                <span className="font-metric absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#1E4620] px-1 text-[10px] font-bold text-[#FFFFFF]">
                  {kayitliSayisi}
                </span>
              </div>
              <span className="font-display text-[11px] font-semibold leading-none whitespace-nowrap text-[#1C261D]">
                Tarlalar
              </span>
            </button>}

            {muhendisMi && (
              <button
                type="button"
                onClick={() => onGorunumDegistir('ziraat')}
                className={`flex w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2.5 text-center transition-colors ${
                  aktifGorunum === 'ziraat'
                    ? 'bg-[#1E4620] text-[#FFFFFF] shadow-sm'
                    : 'text-[#58635A] hover:bg-[#F5F6F3] hover:text-[#1C261D]'
                }`}
              >
                <Sprout className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="font-display text-[11px] font-semibold leading-none whitespace-nowrap">
                  Mühendis
                </span>
              </button>
            )}

            {adminMi && (
              <button
                type="button"
                onClick={() => onGorunumDegistir('admin')}
                className={`flex w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2.5 text-center transition-colors ${
                  aktifGorunum === 'admin'
                    ? 'bg-[#1E4620] text-[#FFFFFF] shadow-sm'
                    : 'text-[#58635A] hover:bg-[#F5F6F3] hover:text-[#1C261D]'
                }`}
              >
                <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="font-display text-[11px] font-semibold leading-none whitespace-nowrap">
                  Admin
                </span>
              </button>
            )}
          </nav>
        </div>

        {/* Alt: Kullanıcı & Giriş/Çıkış */}
        <div className="flex w-full flex-col items-center gap-1.5 px-2">
          <div className="mb-1 h-px w-10 bg-[#E6EAE1]" />
          {kullanici ? (
            <>
              <button
                type="button"
                onClick={onGirisAc}
                title={`${kullanici.adSoyad} (${kisaRolEtiketi(kullanici.rol)})`}
                className="flex w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-[#B8DFB9] bg-[#ECF6EC] px-1.5 py-2 text-center text-[#175923] transition-colors hover:bg-[#DFEFDF]"
              >
                <UserCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="font-display w-full truncate text-[10px] font-bold leading-none">
                  {kisaRolEtiketi(kullanici.rol)}
                </span>
              </button>
              <button
                type="button"
                onClick={onCikisYap}
                title="Çıkış Yap"
                className="flex w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-[#F2C4BE] bg-[#FDF0EE] px-1.5 py-2 text-center text-[#9E2A1F] transition-colors hover:bg-[#F9DFDC]"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="font-display text-[10px] font-semibold leading-none whitespace-nowrap">
                  Çıkış
                </span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onGirisAc}
              className="flex w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-xl bg-[#1E4620] px-1.5 py-2.5 text-center text-[#FFFFFF] transition-colors hover:bg-[#153317]"
            >
              <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="font-display text-[11px] font-semibold leading-none whitespace-nowrap">
                Giriş
              </span>
            </button>
          )}
        </div>
      </aside>

      {/* MASAÜSTÜ: Harita Üzerinde Yüzen Lapseki Köy Seçici Şeridi */}
      {aktifGorunum === 'harita' && (
        <nav
          aria-label="Lapseki köyleri hızlı yakınlaştırma"
          className="gis-panel no-scrollbar fixed top-4 left-[498px] z-[905] hidden max-w-[calc(100vw-860px)] items-center gap-1 overflow-x-auto rounded-2xl p-1.5 backdrop-blur-md lg:flex"
        >
          {LAPSEKI_BOLGELERI.map((bolge) => {
            const aktif = seciliBolge === bolge.ad;
            return (
              <button
                key={bolge.ad}
                type="button"
                onClick={() => onBolgeSec(bolge)}
                className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  aktif
                    ? 'bg-[#1E4620] text-[#FFFFFF]'
                    : 'text-[#58635A] hover:bg-[#F5F6F3] hover:text-[#1C261D]'
                }`}
              >
                {bolge.ad}
              </button>
            );
          })}
        </nav>
      )}

      {/* MOBİL: Kompakt Üst Çubuk */}
      <header className="fixed top-0 right-0 left-0 z-[950] border-b border-[#E0E4DA] bg-[#FFFFFF]/95 backdrop-blur-md md:hidden">
        <div className="flex min-h-[calc(3.25rem+env(safe-area-inset-top))] items-center justify-between gap-2 px-3 pt-[env(safe-area-inset-top)]">
          <button
            type="button"
            onClick={kullanici ? () => onGorunumDegistir('harita') : onAnaSayfa}
            className="flex min-w-0 shrink-0 cursor-pointer items-center gap-2 text-left"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E0E4DA] bg-[#FFFFFF]">
              {!logoHata ? (
                <img
                  src="/src/assets/ana-sayfa/logo.webp"
                  alt="ATKAS Logosu"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoHata(true)}
                  className="h-full w-full object-contain p-0.5"
                />
              ) : (
                <Sprout className="h-4 w-4 text-[#1E4620]" aria-hidden="true" />
              )}
            </span>
            <span className="font-display text-base font-extrabold tracking-tight text-[#1C261D]">
              ATKAS
            </span>
          </button>

          <div className="flex shrink-0 items-center gap-1.5">
            {aktifGorunum === 'harita' && (
              <button
                type="button"
                onClick={onCekmeceAc}
                className="flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E0E4DA] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-[#1C261D]"
              >
                <BookmarkCheck className="h-4 w-4 text-[#C2591A]" aria-hidden="true" />
                <span>Tarlalar</span>
                <span className="font-metric text-[#58635A]">({kayitliSayisi})</span>
              </button>
            )}

            {kullanici ? (
              <button
                type="button"
                onClick={onGirisAc}
                className="flex min-h-[38px] cursor-pointer items-center gap-1 rounded-lg border border-[#B8DFB9] bg-[#ECF6EC] px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-[#175923]"
              >
                <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{kisaRolEtiketi(kullanici.rol)}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onGirisAc}
                className="flex min-h-[38px] cursor-pointer items-center gap-1 rounded-lg bg-[#1E4620] px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-[#FFFFFF]"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Giriş</span>
              </button>
            )}
          </div>
        </div>

        {(muhendisMi || adminMi) && (
          <div className="no-scrollbar flex items-center justify-between gap-2 overflow-x-auto border-t border-[#E8EBE4] bg-[#F5F6F3] px-3 py-1.5">
            <div className="flex items-center gap-1">
              {(!kullanici || kullanici.rol === 'ciftci') && <button type="button" className="rounded-lg px-2 py-2 text-xs font-bold text-green-900" onClick={onPanel}>Kontrol paneli</button>}
            <button
                type="button"
                onClick={() => onGorunumDegistir('harita')}
                className={`min-h-[34px] shrink-0 cursor-pointer rounded-md px-2.5 text-xs font-semibold whitespace-nowrap ${
                  aktifGorunum === 'harita'
                    ? 'bg-[#1E4620] text-[#FFFFFF]'
                    : 'text-[#1C261D]'
                }`}
              >
                Harita
              </button>
              {muhendisMi && <button
                type="button"
                onClick={() => onGorunumDegistir('ziraat')}
                className={`min-h-[34px] shrink-0 cursor-pointer rounded-md px-2.5 text-xs font-semibold whitespace-nowrap ${
                  aktifGorunum === 'ziraat'
                    ? 'bg-[#1E4620] text-[#FFFFFF]'
                    : 'text-[#1C261D]'
                }`}
              >
                Mühendis
              </button>}
              {adminMi && (
                <button
                  type="button"
                  onClick={() => onGorunumDegistir('admin')}
                  className={`min-h-[34px] shrink-0 cursor-pointer rounded-md px-2.5 text-xs font-semibold whitespace-nowrap ${
                    aktifGorunum === 'admin'
                      ? 'bg-[#1E4620] text-[#FFFFFF]'
                      : 'text-[#1C261D]'
                  }`}
                >
                  Admin
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={onCikisYap}
              className="min-h-[34px] shrink-0 cursor-pointer rounded-md px-2 text-xs font-semibold whitespace-nowrap text-[#9E2A1F]"
            >
              Çıkış Yap
            </button>
          </div>
        )}

        {aktifGorunum === 'harita' && mobildeBolgeGoster && (
          <nav
            aria-label="Lapseki köyleri hızlı yakınlaştırma"
            className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-[#E8EBE4] bg-[#FFFFFF] px-3 py-1.5"
          >
            {LAPSEKI_BOLGELERI.map((bolge) => {
              const aktif = seciliBolge === bolge.ad;
              return (
                <button
                  key={bolge.ad}
                  type="button"
                  onClick={() => onBolgeSec(bolge)}
                  className={`min-h-[34px] shrink-0 cursor-pointer rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                    aktif
                      ? 'bg-[#1E4620] text-[#FFFFFF]'
                      : 'bg-[#F5F6F3] text-[#58635A] hover:text-[#1C261D]'
                  }`}
                >
                  {bolge.ad}
                </button>
              );
            })}
          </nav>
        )}
      </header>
    </>
  );
}
