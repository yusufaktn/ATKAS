import {
  AlertCircle,
  Loader2,
  LogIn,
  LogOut,
  ShieldCheck,
  Sprout,
  UserCheck,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { AuthService } from '../../services/apiServices.ts';
import type { KullaniciProfilDto, KullaniciRolu } from '../../types/tarim.ts';

interface GirisModalProps {
  acik: boolean;
  kullanici: KullaniciProfilDto | null;
  onKapat: () => void;
  onGirisBasarili: (profil: KullaniciProfilDto) => void;
  onCikisYap: () => Promise<void>;
  onPanelAc: (gorunum: 'harita' | 'ziraat' | 'admin') => void;
}

export function rolEtiketiGetir(rol: KullaniciRolu): string {
  switch (rol) {
    case 'admin':
      return 'Sistem Yöneticisi (Admin)';
    case 'ziraat_muhendisi':
      return 'Ziraat Mühendisi';
    case 'ciftci':
    default:
      return 'Çiftçi / Üretici';
  }
}

export function GirisModal({
  acik,
  kullanici,
  onKapat,
  onGirisBasarili,
  onCikisYap,
  onPanelAc,
}: GirisModalProps) {
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  if (!acik) return null;

  async function handleGoogleGiris() {
    setYukleniyor(true);
    setHata(null);
    try {
      const profil = await AuthService.googleIleGirisYap();
      onGirisBasarili(profil);
      onKapat();
    } catch (err) {
      const kodVeyaMesaj = err instanceof Error ? err.message : String(err);
      if (kodVeyaMesaj.includes('auth/popup-closed-by-user')) {
        setHata('Giriş penceresi kapatıldı. Devam etmek için tekrar deneyin.');
      } else if (kodVeyaMesaj.includes('auth/popup-blocked')) {
        setHata('Tarayıcı açılır pencereyi engelledi. Lütfen açılır pencerelere izin verin.');
      } else if (kodVeyaMesaj.includes('auth/unauthorized-domain')) {
        setHata('Bu adres Firebase’de yetkili değil. Firebase Authentication ayarlarında alan adını ekleyin.');
      } else if (kodVeyaMesaj.includes('auth/operation-not-allowed')) {
        setHata('Google girişi Firebase Authentication ayarlarında etkin değil.');
      } else if (kodVeyaMesaj.includes('auth/network-request-failed')) {
        setHata('Ağ bağlantısı kurulamadı. İnternet bağlantınızı kontrol edin.');
      } else {
        setHata(kodVeyaMesaj || 'Giriş sırasında bir sorun oluştu.');
      }
    } finally {
      setYukleniyor(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="giris-modal-baslik"
      onClick={onKapat}
      className="fixed inset-0 z-[1200] flex items-center justify-center bg-[#1C261D]/40 p-4 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-xl border border-[#E0E4DA] bg-[#FFFFFF] shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-[#E0E4DA] bg-[#F5F6F3] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ECF6EC] text-[#1E4620]">
              <UserCheck className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="giris-modal-baslik"
                className="font-display text-base font-bold text-[#1C261D]"
              >
                {kullanici ? 'Hesap ve Yetki Bilgileri' : 'ATKAS Hesabına Giriş Yap'}
              </h2>
              <p className="text-xs text-[#58635A]">
                Firebase Kimlik Doğrulama ile güvenli oturum
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onKapat}
            aria-label="Pencereyi kapat"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E0E4DA] bg-[#FFFFFF] text-[#1C261D] transition-colors hover:bg-[#ECEFE9]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {kullanici ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-xl border border-[#E0E4DA] bg-[#F5F6F3] p-3.5">
                {kullanici.fotoUrl ? (
                  <img
                    src={kullanici.fotoUrl}
                    alt={kullanici.adSoyad}
                    referrerPolicy="no-referrer"
                    className="h-11 w-11 rounded-lg border border-[#E0E4DA] object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#1E4620] font-display text-base font-bold text-[#FFFFFF]">
                    {kullanici.adSoyad.slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-display truncate text-sm font-bold text-[#1C261D]">
                    {kullanici.adSoyad}
                  </p>
                  <p className="truncate text-xs text-[#58635A]">{kullanici.eposta}</p>
                  <p className="mt-1 text-xs font-semibold text-[#175923]">
                    {rolEtiketiGetir(kullanici.rol)}
                  </p>
                </div>
              </div>

              {(kullanici.rol === 'ziraat_muhendisi' || kullanici.rol === 'admin') && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      onPanelAc('ziraat');
                      onKapat();
                    }}
                    className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#1E4620] bg-[#FFFFFF] px-3 text-xs font-semibold text-[#1E4620] transition-colors hover:bg-[#ECF6EC]"
                  >
                    <Sprout className="h-4 w-4 text-[#C2591A]" aria-hidden="true" />
                    Mühendis Paneli
                  </button>
                  {kullanici.rol === 'admin' && (
                    <button
                      type="button"
                      onClick={() => {
                        onPanelAc('admin');
                        onKapat();
                      }}
                      className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1E4620] px-3 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#153317]"
                    >
                      <ShieldCheck className="h-4 w-4 text-[#F3D792]" aria-hidden="true" />
                      Admin Paneli
                    </button>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={async () => {
                  await onCikisYap();
                  onKapat();
                }}
                className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#F2C4BE] bg-[#FDF0EE] px-4 text-sm font-semibold text-[#9E2A1F] transition-colors hover:bg-[#F9DFDC]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Çıkış Yap
              </button>
            </div>
          ) : (
            <>
              <p className="text-sm leading-relaxed text-[#58635A]">
                Tarlalarınızı hesabınıza bağlamak veya yetkili{' '}
                <strong className="text-[#1C261D]">Ziraat Mühendisi</strong> ve{' '}
                <strong className="text-[#1C261D]">Admin</strong> panellerine erişmek
                için Google hesabınızla oturum açın.
              </p>

              <div className="divide-y divide-[#ECEFE9] rounded-xl border border-[#E0E4DA] bg-[#F5F6F3] text-xs">
                <div className="flex items-baseline gap-2 px-3.5 py-2.5">
                  <span className="shrink-0 font-semibold text-[#175923]">Çiftçi:</span>
                  <span className="text-[#58635A]">
                    Tarla sınırlarını kaydedebilir ve mühendis görüşünü görebilir.
                  </span>
                </div>
                <div className="flex items-baseline gap-2 px-3.5 py-2.5">
                  <span className="shrink-0 font-semibold text-[#C2591A]">
                    Ziraat Mühendisi:
                  </span>
                  <span className="text-[#58635A]">
                    Parselleri inceleyip saha görüşü ve ürün tavsiyesi ekler.
                  </span>
                </div>
                <div className="flex items-baseline gap-2 px-3.5 py-2.5">
                  <span className="shrink-0 font-semibold text-[#1C261D]">Admin:</span>
                  <span className="text-[#58635A]">
                    Kullanıcı yetkilerini ve ürün ekolojik eşiklerini yönetir.
                  </span>
                </div>
              </div>

              {hata && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-[#F2C4BE] bg-[#FDF0EE] p-3 text-xs font-medium text-[#9E2A1F]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{hata}</span>
                </div>
              )}

              <button
                type="button"
                disabled={yukleniyor}
                onClick={() => void handleGoogleGiris()}
                className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg bg-[#1E4620] px-5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#153317] disabled:cursor-wait disabled:opacity-75"
              >
                {yukleniyor ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Giriş Doğrulanıyor...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4 text-[#F3D792]" aria-hidden="true" />
                    <span>Google ile Giriş Yap</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
