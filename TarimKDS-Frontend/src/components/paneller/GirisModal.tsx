import {
  LogOut,
  ShieldCheck,
  Sprout,
  UserCheck,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import logo from '../../assets/ana-sayfa/logo.webp';
import './hesap.css';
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
  if (!acik) return null;
  if (!kullanici) return <HesapFormu onKapat={onKapat} onGirisBasarili={onGirisBasarili} oturumMesaji={oturumMesaji}/>;
  return (
    <div role="dialog"
      aria-modal="true"
      aria-labelledby="giris-modal-baslik"
      onClick={onKapat}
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
                Hesap ve Yetki Bilgileri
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
                  {kullanici.firmaAdi && <p className="text-xs">{kullanici.firmaAdi} · {kullanici.telefon}</p>}
                  {kullanici.muhendisTalebi && <p className="text-xs">Mühendis yetkisi onay bekliyor.</p>}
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
      </div>
    </div>
  );
}

function HesapFormu({onKapat, onGirisBasarili, oturumMesaji}:
  Pick<GirisModalProps, 'onKapat'|'onGirisBasarili'|'oturumMesaji'>) {
  const [kayit, setKayit] = useState(!oturumMesaji);
  const [eposta, setEposta] = useState('');
  const [meslek, setMeslek] = useState<'ciftci'|'ziraat_muhendisi'>();
  const [bekle, setBekle] = useState(false);
  const [hata, setHata] = useState(oturumMesaji ?? '');
  const [bilgi, setBilgi] = useState('');
  const pencere = useRef<HTMLDialogElement>(null);
  const email = useRef<HTMLInputElement>(null);

  useEffect(()=>{
    const el = pencere.current!;
    el.showModal();
    return ()=>el.close();
  },[]);

  function degistir() {
    setKayit(!kayit);
    setHata('');
    setBilgi('');
    setMeslek(undefined);
    pencere.current?.scrollTo(0,0);
  }

  async function baslat(islem:'google'|'sifirla'|'eposta', veri?:FormData) {
    if (bekle || (islem==='sifirla' && !email.current?.reportValidity())) return;
    setHata('');
    setBilgi('');
    setBekle(true);
    let olustu = false;
    try {
      if (islem==='sifirla') {
        await AuthService.sifreSifirlamaGonder(eposta);
        setBilgi('Bu adrese bağlı bir hesap varsa şifre sıfırlama bağlantısı gönderildi.');
        return;
      }
      const alan = (ad:string)=>String(veri?.get(ad) ?? '');
      const sifre = alan('password');
      if (kayit && veri) {
        const firmaAdi = alan('organization').trim();
        const adSoyad = alan('name').trim();
        const telefon = alan('tel').replace(/[\s().-]/g,'');
        if (!meslek) throw Error('Çiftçi veya ziraat mühendisi seçeneğini işaretleyin.');
        if (firmaAdi.length<2 || adSoyad.length<2) throw Error('Firma adınızı ve ad soyadınızı kontrol edin.');
        if (!/^\+?\d{10,15}$/.test(telefon)) throw Error('Telefon numarasını alan kodu ile girin.');
        if (!sifre.trim()) throw Error('Şifre yalnızca boşluklardan oluşamaz.');
        if (sifre!==alan('tekrar')) throw Error('Şifreler eşleşmiyor. İki alana da aynı şifreyi girin.');
        await AuthService.kaydol({firmaAdi, adSoyad, telefon, eposta:eposta.trim(), sifre, meslek});
        olustu = true;
        setKayit(false);
      }
      const profil = islem==='google' ? await AuthService.googleIleGirisYap()
        : await AuthService.epostaIleGirisYap(eposta,sifre);
      if (profil) {
        onGirisBasarili();
        onKapat();
      } else {
        setBilgi((olustu ? 'Hesabınız oluşturuldu. ' : '')+
          'E-postanıza gönderilen bağlantıyı açarak adresinizi doğrulayın. Ardından şifrenizle giriş yapın.');
      }
    } catch (err) {
      setHata(olustu ? 'Hesabınız oluşturuldu. Doğrulama için giriş yapmayı tekrar deneyin. '+girisHatasiniAcikla(err)
        : err instanceof TypeError ? 'Kayıt sunucusuna ulaşılamadı. Lütfen tekrar deneyin.' : girisHatasiniAcikla(err));
    } finally {
      setBekle(false);
    }
  }

  function gonder(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void baslat('eposta',new FormData(e.currentTarget));
  }

  return <dialog className="hesap-ekrani" ref={pencere} aria-labelledby="hesap-baslik"
    onCancel={e=>{e.preventDefault();if(!bekle) onKapat()}}>
    <div className="hesap-kutu">
      <button className="hesap-kapat" type="button" onClick={onKapat} disabled={bekle} aria-label="Pencereyi kapat"><X size={20}/></button>
      <aside className="hesap-kapak">
        <img alt="ATKAS" src={logo}/>
        <div>
          <h2>{kayit?'Siz de ATKASlı olun':'ATKAS’a hoş geldiniz'}</h2>
          <p>Tarlalarınızı, hava uyarılarını ve uydu görüntülerini tek yerden takip edin.</p>
        </div>
      </aside>
      <div className="hesap-icerik">
        <h1 id="hesap-baslik">{kayit?'Firmanı ekle':'Giriş yap'}</h1>
        <p>{kayit?'Çiftliğiniz veya firmanız için bir hesap oluşturun.':'Kayıtlı e-posta adresiniz ve şifrenizle devam edin.'}</p>
        <form key={kayit?'kayit':'giris'} onSubmit={gonder}>
          <fieldset disabled={bekle}>
            {kayit && <>
              <fieldset className="hesap-roller">
                <legend>Mesleğiniz</legend>
                <label><input type="radio" name="meslek" required value="ciftci" checked={meslek==='ciftci'} onChange={()=>setMeslek('ciftci')}/>Çiftçi</label>
                <label><input type="radio" name="meslek" required value="ziraat_muhendisi" checked={meslek==='ziraat_muhendisi'} onChange={()=>setMeslek('ziraat_muhendisi')}/>Ziraat mühendisi</label>
              </fieldset>
              {meslek==='ziraat_muhendisi' && <small>Yönetici talebinizi onaylayana kadar çiftçi panelini kullanabilirsiniz.</small>}
              <label>Firma / çiftlik adı<input required name="organization" autoComplete="organization" minLength={2} maxLength={140} placeholder="Örnek Çiftliği"/></label>
              <div className="hesap-satir">
                <label>Ad soyad<input name="name" autoComplete="name" required minLength={2} maxLength={120} placeholder="Adınız ve soyadınız"/></label>
                <label>Telefon numarası<input name="tel" autoComplete="tel" type="tel" required maxLength={24} placeholder="05xx xxx xx xx"/></label>
              </div>
            </>}
            <label>E-posta<input ref={email} name="email" type="email" autoComplete={kayit?'email':'username'} maxLength={160}
              placeholder="ornek@eposta.com" required value={eposta} onChange={e=>setEposta(e.target.value)}/></label>
            <div className={kayit?'hesap-satir':''}>
              <label>Şifre<input name="password" type="password" required autoComplete={kayit?'new-password':'current-password'}
                minLength={kayit?8:undefined} maxLength={kayit?128:undefined} placeholder={kayit?'En az 8 karakter':'Şifreniz'}/></label>
              {kayit && <label>Şifre tekrar<input name="tekrar" type="password" autoComplete="new-password" required maxLength={128} placeholder="Şifreyi tekrar girin"/></label>}
            </div>
            {kayit ? <small>Hesabınızı açtıktan sonra e-posta adresinizi doğrulamanız gerekir.</small> :
              <button type="button" className="hesap-link" onClick={()=>void baslat('sifirla')}>Şifremi unuttum</button>}
            {hata && <p role="alert">{hata}</p>}
            {bilgi && <p role="status">{bilgi}</p>}
            <button type="submit" className="hesap-ana">{bekle?'Lütfen bekleyin…':kayit?'Hesabımı oluştur':'Giriş yap'}</button>
            {!kayit && <button type="button" className="hesap-google" onClick={()=>void baslat('google')}>Google ile giriş yap</button>}
          </fieldset>
        </form>
        <div className="hesap-alt">{kayit?'Zaten kayıtlı mısınız?':'Henüz hesabınız yok mu?'}{' '}
          <button type="button" className="hesap-link" disabled={bekle} onClick={degistir}>{kayit?'Giriş yap':'Kayıt ol'}</button>
        </div>
      </div>
    </div>
  </dialog>;
}
