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
import { useRef, useState } from 'react';
import { AuthService } from '../../services/apiServices.ts';
import type { KullaniciProfilDto, KullaniciRolu } from '../../types/tarim.ts';

interface GirisModalProps {
  acik: boolean;
  kullanici: KullaniciProfilDto | null;
  oturumMesaji?: string;
  onKapat: () => void;
  onGirisBasarili: () => void;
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

function girisHatasiniAcikla(error: unknown): string {
  switch ((error as { code?: string })?.code) {
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-posta veya şifre hatalı.';
    case 'auth/invalid-email':
      return 'Geçerli bir e-posta adresi girin.';
    case 'auth/user-disabled':
      return 'Bu hesap etkin değil.';
    case 'auth/popup-closed-by-user':
      return 'Giriş penceresi kapatıldı. Tekrar deneyin.';
    case 'auth/popup-blocked':
      return 'Tarayıcı giriş penceresini engelledi. Açılır pencerelere izin verin.';
    case 'auth/unauthorized-domain':
      return 'Bu adres Firebase Authentication’da yetkili değil.';
    case 'auth/operation-not-allowed':
    case 'auth/password-login-disabled':
      return 'Bu giriş yöntemi Firebase Authentication’da etkin değil.';
    case 'auth/network-request-failed':
      return 'Ağ bağlantısı kurulamadı.';
    case 'auth/too-many-requests':
      return 'Çok fazla deneme yapıldı. Bir süre sonra tekrar deneyin.';
    default:
      return error instanceof Error ? error.message : 'İşlem tamamlanamadı.';
  }
}

export function GirisModal({
  acik,
  kullanici,
  oturumMesaji,
  onKapat,
  onGirisBasarili,
  onCikisYap,
  onPanelAc,
}: GirisModalProps) {
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [bilgi, setBilgi] = useState<string | null>(null);
  const [eposta, setEposta] = useState('');
  const [sifre, setSifre] = useState('');
  const epostaAlani = useRef<HTMLInputElement>(null);

  if (!acik) return null;

  function kapat() {
    setSifre('');
    setHata(null);
    setBilgi(null);
    onKapat();
  }

  async function handleGiris(girisYap: () => Promise<KullaniciProfilDto | null>) {
    if (yukleniyor) return;
    setYukleniyor(true);
    setHata(null);
    setBilgi(null);
    try {
      const profil = await girisYap();
      setSifre('');
      if (profil) {
        onGirisBasarili();
        kapat();
      } else {
        setBilgi('Doğrulama bağlantısı e-postanıza gönderildi. Bağlantıyı açıp tekrar giriş yapın.');
      }
    } catch (error) {
      setHata(girisHatasiniAcikla(error));
    } finally {
      setYukleniyor(false);
    }
  }

  async function handleSifreSifirla() {
    if (yukleniyor || !epostaAlani.current?.reportValidity()) return;
    setYukleniyor(true);
    setHata(null);
    setBilgi(null);
    try {
      await AuthService.sifreSifirlamaGonder(eposta);
      setBilgi('Bu adrese bağlı bir hesap varsa şifre sıfırlama bağlantısı gönderildi.');
    } catch (error) {
      setHata(girisHatasiniAcikla(error));
    } finally {
      setYukleniyor(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="giris-modal-baslik"
      onClick={() => { if (!yukleniyor) kapat(); }}
      className="fixed inset-0 z-[1200] flex items-center justify-center bg-[#1C261D]/40 p-4 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-xl border border-[#E0E4DA] bg-[#FFFFFF] shadow-xl"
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
            disabled={yukleniyor}
            onClick={kapat}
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
                <div className="grid gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onPanelAc(kullanici.rol === 'admin' ? 'admin' : 'ziraat');
                      onKapat();
                    }}
                    className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#1E4620] bg-[#FFFFFF] px-3 text-xs font-semibold text-[#1E4620] transition-colors hover:bg-[#ECF6EC]"
                  >
                    {kullanici.rol === 'admin' ? (
                      <><ShieldCheck className="h-4 w-4 text-[#C2591A]" aria-hidden="true" /> Admin Paneli</>
                    ) : (
                      <><Sprout className="h-4 w-4 text-[#C2591A]" aria-hidden="true" /> Mühendis Paneli</>
                    )}
                  </button>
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
              {(hata || oturumMesaji) && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-[#F2C4BE] bg-[#FDF0EE] p-3 text-xs font-medium text-[#9E2A1F]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{hata || oturumMesaji}</span>
                </div>
              )}

              {bilgi && (
                <p role="status" className="rounded-lg border border-[#B8DFB9] bg-[#ECF6EC] p-3 text-sm text-[#175923]">
                  {bilgi}
                </p>
              )}

              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleGiris(() => AuthService.epostaIleGirisYap(eposta, sifre));
                }}
              >
                <p className="text-sm text-[#58635A]">
                  Yöneticinin açtığı hesapla giriş yapın. Google hesabınızla giriş için aşağıdaki Google düğmesini kullanın.
                </p>
                <label className="block space-y-1 text-sm font-semibold text-[#1C261D]">
                  <span>E-posta</span>
                  <input
                    ref={epostaAlani}
                    name="email"
                    placeholder="ornek@eposta.com"
                    type="email"
                    autoComplete="username"
                    required
                    value={eposta}
                    onChange={(e) => setEposta(e.target.value)}
                    className="h-11 w-full rounded-lg border border-[#D4D9CE] px-3 font-normal focus:border-[#1E4620] focus:outline-none"
                  />
                </label>
                <label className="block space-y-1 text-sm font-semibold text-[#1C261D]">
                  <span>Şifre</span>
                  <input
                    type="password"
                    name="password"
                    placeholder="ATKAS şifreniz"
                    autoComplete="current-password"
                    required
                    value={sifre}
                    onChange={(e) => setSifre(e.target.value)}
                    className="h-11 w-full rounded-lg border border-[#D4D9CE] px-3 font-normal focus:border-[#1E4620] focus:outline-none"
                  />
                </label>
                <button
                  type="submit"
                  disabled={yukleniyor}
                  className="min-h-[44px] w-full rounded-lg bg-[#1E4620] px-4 text-sm font-semibold text-white hover:bg-[#153317] disabled:opacity-75"
                >
                  E-posta ve Şifreyle Giriş Yap
                </button>
                <button
                  type="button"
                  disabled={yukleniyor}
                  onClick={() => void handleSifreSifirla()}
                  className="min-h-[36px] px-1 text-sm font-semibold text-[#175923] underline"
                >
                  Şifremi Unuttum
                </button>
              </form>

              <button
                type="button"
                disabled={yukleniyor}
                onClick={() => void handleGiris(AuthService.googleIleGirisYap)}
                className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#D4D9CE] px-4 text-sm font-semibold text-[#1E4620] hover:bg-[#ECF6EC] disabled:opacity-75"
              >
                {yukleniyor ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Giriş Doğrulanıyor...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" aria-hidden="true" />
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
