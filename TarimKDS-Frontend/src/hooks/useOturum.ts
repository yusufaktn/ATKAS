import { onAuthStateChanged } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { auth } from '../firebase.ts';
import { AuthService } from '../services/apiServices.ts';
import type { KullaniciProfilDto } from '../types/tarim.ts';

export function useOturum(onYetkiliGiris?: (profil: KullaniciProfilDto) => void) {
  const [kullanici, setKullanici] = useState<KullaniciProfilDto | null>(null);
  const [girisModalAcik, setGirisModalAcik] = useState(false);

  useEffect(() => {
    let etkin = true;
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        setKullanici(null);
        return;
      }

      AuthService.oturumProfiliniGetir().then((profil) => {
        if (!etkin || auth.currentUser !== firebaseUser) return;
        if (profil) {
          setKullanici(profil);
          onYetkiliGiris?.(profil);
        } else {
          setKullanici(null);
        }
      });
    });

    return () => {
      etkin = false;
      unsubscribe();
    };
  }, [onYetkiliGiris]);

  const cikisYap = useCallback(async () => {
    await AuthService.cikisYap();
    setKullanici(null);
  }, []);

  return {
    kullanici,
    setKullanici,
    girisModalAcik,
    setGirisModalAcik,
    cikisYap,
  };
}
