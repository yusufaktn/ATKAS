import { useEffect, useState } from 'react';

export function useMobilKlavye(): boolean {
  const [klavyeAcik, setKlavyeAcik] = useState(false);

  useEffect(() => {
    const guncelleKlavyeDurumu = () => {
      if (window.innerWidth >= 768) {
        setKlavyeAcik(false);
        return;
      }
      const aktifEl = document.activeElement;
      const yaziAlaniOdakli =
        aktifEl instanceof HTMLInputElement ||
        aktifEl instanceof HTMLTextAreaElement ||
        aktifEl instanceof HTMLSelectElement;
      const gorunumKuculdu =
        window.visualViewport !== null &&
        window.visualViewport.height < window.innerHeight * 0.78;

      setKlavyeAcik(
        Boolean(yaziAlaniOdakli && (gorunumKuculdu || aktifEl?.tagName === 'INPUT'))
      );
    };

    const odaktanCik = () => {
      window.setTimeout(guncelleKlavyeDurumu, 120);
    };

    window.addEventListener('focusin', guncelleKlavyeDurumu);
    window.addEventListener('focusout', odaktanCik);
    window.visualViewport?.addEventListener('resize', guncelleKlavyeDurumu);

    return () => {
      window.removeEventListener('focusin', guncelleKlavyeDurumu);
      window.removeEventListener('focusout', odaktanCik);
      window.visualViewport?.removeEventListener('resize', guncelleKlavyeDurumu);
    };
  }, []);

  return klavyeAcik;
}
