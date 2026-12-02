import { onAuthStateChanged } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { auth } from '../firebase.ts';
import { AuthService } from '../services/apiServices.ts';
import type { KullaniciProfilDto } from '../types/tarim.ts';

export function useOturum() {
  const [kullanici, setKullanici] = useState<KullaniciProfilDto | null>(null);
  const [girisModalAcik, setGirisModalAcik] = useState(false);
  const [oturumKontrolEdiliyor, setOturumKontrolEdiliyor] = useState(true);

  useEffect(() => {
    let etkin = true;
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        setKullanici(null);
        setOturumKontrolEdiliyor(false);
        return;
      }

      AuthService.oturumProfiliniGetir().then((profil) => {
        if (!etkin || auth.currentUser !== firebaseUser) return;
        setKullanici(profil);
        setOturumKontrolEdiliyor(false);
      });
    });

    return () => {
      etkin = false;
      unsubscribe();
    };
  }, []);

  const cikisYap = useCallback(async () => {
    await AuthService.cikisYap();
    setKullanici(null);
  }, []);

  return {
    kullanici,
    oturumKontrolEdiliyor,
    setKullanici,
    girisModalAcik,
    setGirisModalAcik,
    cikisYap,
  };
}
