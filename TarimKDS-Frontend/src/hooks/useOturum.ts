import { onIdTokenChanged, type User } from 'firebase/auth';
import { useCallback, useEffect, useRef, useState } from 'react';
import { auth } from '../firebase.ts';
import { AuthService, OturumHatasi, oturumYanitiniDinle, tekrarGirisMesaji } from '../services/apiServices.ts';
import type { KullaniciProfilDto } from '../types/tarim.ts';

type Oturum =
  | { durum: 'kontrol' }
  | { durum: 'misafir'; mesaj?: string }
  | { durum: 'acik'; profil: KullaniciProfilDto; mesaj?: string }
  | { durum: 'baglanti' | 'cikisHatasi'; mesaj: string };

export function useOturum() {
  const [oturum, setOturum] = useState<Oturum>({ durum: 'kontrol' });
  const [oturumUid, setOturumUid] = useState<string | null>(null);
  const [girisModalAcik, setGirisModalAcik] = useState(false);
  const izlenenKullanici = useRef<User | null>(null);
  const kapananOturum = useRef<User | null>(null);
  const yetkiKontrolu = useRef<User | null>(null);
  const profilIstegi = useRef(0);

  const oturumuKapat = useCallback(async (kullanici: User, mesaj?: string) => {
    if (auth.currentUser !== kullanici || kapananOturum.current === kullanici) return;
    kapananOturum.current = kullanici;
    profilIstegi.current += 1;
    try {
      await AuthService.cikisYap();
      if (auth.currentUser) return;
      setOturumUid(null);
      setOturum({ durum: 'misafir', mesaj });
      setGirisModalAcik(Boolean(mesaj));
    } catch {
      if (auth.currentUser === kullanici) {
        setOturum({ durum: 'cikisHatasi', mesaj: 'Oturum kapatılamadı. Tekrar deneyin.' });
      }
    } finally {
      if (kapananOturum.current === kullanici) kapananOturum.current = null;
    }
  }, []);

  const profiliYenile = useCallback(async (kullanici: User, yetkiReddedildi = false) => {
    if (auth.currentUser !== kullanici || kapananOturum.current === kullanici || yetkiKontrolu.current === kullanici) return;
    if (yetkiReddedildi) yetkiKontrolu.current = kullanici;
    const istek = ++profilIstegi.current;
    const gecerli = () => auth.currentUser === kullanici && istek === profilIstegi.current;
    try {
      const profil = await AuthService.oturumProfiliniGetir(kullanici, yetkiReddedildi);
      if (!gecerli()) return;
      setOturum((onceki) => {
        if (!profil) return { durum: 'misafir' };
        const rolDegisti = onceki.durum === 'acik' && onceki.profil.rol !== profil.rol;
        return { durum: 'acik', profil, mesaj: rolDegisti ? 'Hesap yetkiniz güncellendi.' : undefined };
      });
    } catch (error) {
      if (!gecerli()) return;
      if (error instanceof OturumHatasi && error.durum !== 'baglanti') {
        await oturumuKapat(kullanici, error.message);
      } else {
        setOturum({ durum: 'baglanti', mesaj: 'Oturum doğrulanamadı. Bağlantınızı kontrol edip tekrar deneyin.' });
      }
    } finally {
      if (yetkiReddedildi && yetkiKontrolu.current === kullanici) yetkiKontrolu.current = null;
    }
  }, [oturumuKapat]);

  useEffect(() => {
    const tokenDinlemeyiBirak = onIdTokenChanged(auth, (kullanici) => {
      if (auth.currentUser !== kullanici) return;
      const onceki = izlenenKullanici.current;
      izlenenKullanici.current = kullanici;
      setOturumUid(kullanici?.uid ?? null);

      if (!kullanici) {
        profilIstegi.current += 1;
        if (kapananOturum.current) return;
        const oturumSonaErdi = Boolean(onceki?.emailVerified);
        setOturum((mevcut) => mevcut.durum === 'misafir' ? mevcut : {
          durum: 'misafir', mesaj: oturumSonaErdi ? tekrarGirisMesaji : undefined,
        });
        if (oturumSonaErdi) setGirisModalAcik(true);
        return;
      }

      if (onceki && onceki.uid !== kullanici.uid) setOturum({ durum: 'kontrol' });
      void profiliYenile(kullanici);
    });

    const apiDinlemeyiBirak = oturumYanitiniDinle((kullanici, durum) => {
      if (durum === 401) void oturumuKapat(kullanici, tekrarGirisMesaji);
      else void profiliYenile(kullanici, true);
    });

    function sekmeGorunurluguDegisti() {
      const kullanici = auth.currentUser;
      if (document.visibilityState === 'visible' && kullanici?.emailVerified) void profiliYenile(kullanici);
    }
    document.addEventListener('visibilitychange', sekmeGorunurluguDegisti);

    return () => {
      profilIstegi.current += 1;
      tokenDinlemeyiBirak();
      apiDinlemeyiBirak();
      document.removeEventListener('visibilitychange', sekmeGorunurluguDegisti);
    };
  }, [oturumuKapat, profiliYenile]);

  const oturumuTekrarDene = useCallback(async () => {
    const kullanici = auth.currentUser;
    if (!kullanici) return;
    setGirisModalAcik(false);
    setOturum({ durum: 'kontrol' });
    await profiliYenile(kullanici);
  }, [profiliYenile]);

  const cikisYap = useCallback(async () => {
    const kullanici = auth.currentUser;
    if (kullanici) await oturumuKapat(kullanici);
  }, [oturumuKapat]);

  return {
    oturum,
    oturumUid,
    kullanici: oturum.durum === 'acik' ? oturum.profil : null,
    girisModalAcik,
    setGirisModalAcik,
    oturumuTekrarDene,
    cikisYap,
  };
}
