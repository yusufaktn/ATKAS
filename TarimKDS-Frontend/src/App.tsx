import { useCallback, useState } from 'react';
import { KayitliTarlalarCekmecesi } from './components/harita/KayitliTarlalarCekmecesi.tsx';
import { TarlaHaritasi } from './components/harita/TarlaHaritasi.tsx';
import {
  MobilAltGezinti,
  type MobilSekme,
} from './components/layout/MobilAltGezinti.tsx';
import {
  YuzenNavbar,
  type AktifGorunum,
} from './components/layout/YuzenNavbar.tsx';
import { AdminPaneli } from './components/paneller/AdminPaneli.tsx';
import { GirisModal } from './components/paneller/GirisModal.tsx';
import { ZiraatMuhendisiPaneli } from './components/paneller/ZiraatMuhendisiPaneli.tsx';
import { RehberPaneli } from './components/rehber/RehberPaneli.tsx';
import { useMobilKlavye } from './hooks/useMobilKlavye.ts';
import { useOturum } from './hooks/useOturum.ts';
import { useTarlaCalismaAlani } from './hooks/useTarlaCalismaAlani.ts';
import type { KullaniciProfilDto, ParselDto } from './types/tarim.ts';

export default function App() {
  const [aktifGorunum, setAktifGorunum] = useState<AktifGorunum>('harita');
  const [aktifAdim, setAktifAdim] = useState<1 | 2 | 3>(1);
  const [mobilSekme, setMobilSekme] = useState<MobilSekme>('harita');
  const [cekmeceAcik, setCekmeceAcik] = useState(false);

  const klavyeAcik = useMobilKlavye();
  const alan = useTarlaCalismaAlani();
  const { yetkiliParselleriYenile } = alan;

  const handleYetkiliGiris = useCallback(
    (profil: KullaniciProfilDto) => {
      void yetkiliParselleriYenile(profil.rol);
    },
    [yetkiliParselleriYenile]
  );

  const {
    kullanici,
    setKullanici,
    girisModalAcik,
    setGirisModalAcik,
    cikisYap,
  } = useOturum(handleYetkiliGiris);

  function handleParselSec(parsel: ParselDto, haritaOdakli = false) {
    setAktifGorunum('harita');
    setAktifAdim(3);
    setMobilSekme(haritaOdakli ? 'harita' : 'sonuclar');
    alan.parselSec(parsel);
  }

  function handleAdimDegistir(adim: 1 | 2 | 3) {
    setAktifAdim(adim);
    setMobilSekme(adim === 3 ? 'sonuclar' : 'giris');
  }

  function handleMobilSekmeDegistir(sekme: MobilSekme) {
    setMobilSekme(sekme);
    if (sekme === 'giris' && aktifAdim === 3) {
      setAktifAdim(1);
    } else if (sekme === 'sonuclar') {
      setAktifAdim(3);
      if (!alan.sonuc && !alan.yukleniyor) {
        void alan.analizCalistir(alan.aktifParsel, alan.aktifToprak);
      }
    }
  }

  function handleGorunumDegistir(hedef: AktifGorunum) {
    if (
      hedef === 'ziraat' &&
      kullanici?.rol !== 'ziraat_muhendisi' &&
      kullanici?.rol !== 'admin'
    ) {
      setGirisModalAcik(true);
      return;
    }
    if (hedef === 'admin' && kullanici?.rol !== 'admin') {
      setGirisModalAcik(true);
      return;
    }
    setAktifGorunum(hedef);
  }

  async function handleCikisYap() {
    await cikisYap();
    alan.cizimTemizlendi();
    await yetkiliParselleriYenile();
    setAktifGorunum('harita');
  }

  const haritaGorunumAktif = aktifGorunum === 'harita';

  return (
    <main className="relative h-[100dvh] w-screen overflow-hidden bg-[#F5F6F3]">
      <YuzenNavbar
        seciliBolge={alan.seciliBolge}
        kayitliSayisi={alan.kayitliParseller.length}
        mobildeBolgeGoster={haritaGorunumAktif && mobilSekme === 'harita'}
        aktifGorunum={aktifGorunum}
        kullanici={kullanici}
        onBolgeSec={alan.bolgeSec}
        onCekmeceAc={() => setCekmeceAcik(true)}
        onGorunumDegistir={handleGorunumDegistir}
        onGirisAc={() => setGirisModalAcik(true)}
        onCikisYap={() => void handleCikisYap()}
      />

      <TarlaHaritasi
        kayitliParseller={alan.kayitliParseller}
        aktifPoligon={alan.aktifPoligon}
        aktifAlanDekar={alan.aktifParsel.alanDekar}
        bolgeAdi={alan.aktifParsel.koyMahalle || alan.seciliBolge}
        iklim={alan.aktifIklim}
        iklimYukleniyor={alan.iklimYukleniyor}
        toprak={alan.aktifToprak}
        sonuc={alan.sonuc}
        mobildeHaritaAktif={haritaGorunumAktif && mobilSekme === 'harita'}
        odakKonum={alan.odakKonum}
        cizimIstegiTetik={alan.cizimIstegiTetik}
        onCizimTamamlandi={alan.cizimTamamlandi}
        onCizimTemizlendi={alan.cizimTemizlendi}
        onKayitliParselTiklandi={(parsel) => handleParselSec(parsel)}
        onMobildeDevamEt={() => {
          setAktifAdim(2);
          setMobilSekme('giris');
        }}
      />

      {haritaGorunumAktif && (
        <RehberPaneli
          aktifAdim={aktifAdim}
          mobilSekme={mobilSekme}
          klavyeAcik={klavyeAcik}
          onAdimDegistir={handleAdimDegistir}
          parsel={alan.aktifParsel}
          toprak={alan.aktifToprak}
          cizimVarMi={Boolean(alan.aktifPoligon && alan.aktifPoligon.length >= 3)}
          sonuc={alan.sonuc}
          yukleniyor={alan.yukleniyor}
          kaydedildiMesaji={alan.kaydedildiMesaji}
          onParselGuncelle={(guncel) => {
            alan.setAktifParsel((prev) => ({ ...prev, ...guncel }));
            if (guncel.koyMahalle) {
              alan.setSeciliBolge(guncel.koyMahalle);
            }
            alan.setSonuc(null);
          }}
          onToprakGuncelle={(guncel) => {
            alan.setAktifToprak((prev) => ({ ...prev, ...guncel }));
            alan.setSonuc(null);
          }}
          onCizimeBasla={() => {
            setMobilSekme('harita');
            alan.setCizimIstegiTetik((n) => n + 1);
          }}
          onAnalizBaslat={() => {
            setAktifAdim(3);
            setMobilSekme('sonuclar');
            void alan.analizCalistir(alan.aktifParsel, alan.aktifToprak);
          }}
          onTarlaKaydet={() => {
            if (!kullanici) setGirisModalAcik(true);
            else void alan.tarlaKaydet();
          }}
        />
      )}

      {aktifGorunum === 'ziraat' &&
        (kullanici?.rol === 'ziraat_muhendisi' || kullanici?.rol === 'admin') && (
          <ZiraatMuhendisiPaneli
            parseller={alan.kayitliParseller}
            urunKriterleri={alan.urunKriterleri}
            onParselGuncellendi={alan.parselIncelemeGuncelle}
            onHaritadaGoster={(parsel) => handleParselSec(parsel, true)}
          />
        )}

      {aktifGorunum === 'admin' && kullanici?.rol === 'admin' && (
        <AdminPaneli
          parseller={alan.kayitliParseller}
          urunKriterleri={alan.urunKriterleri}
          aktifKullaniciId={kullanici.id}
          onKriterGuncellendi={(yeniListe) => {
            alan.setUrunKriterleri(yeniListe);
            alan.setSonuc(null);
          }}
        />
      )}

      {haritaGorunumAktif && !klavyeAcik && (
        <MobilAltGezinti
          aktifSekme={mobilSekme}
          sonucVarMi={Boolean(alan.sonuc)}
          onSekmeDegistir={handleMobilSekmeDegistir}
        />
      )}

      <KayitliTarlalarCekmecesi
        acik={cekmeceAcik}
        parseller={alan.kayitliParseller}
        seciliParselId={alan.aktifParsel.id}
        onKapat={() => setCekmeceAcik(false)}
        onParselSec={(parsel) => handleParselSec(parsel)}
        onParselSil={(id) => void alan.parselSil(id)}
      />

      <GirisModal
        acik={girisModalAcik}
        kullanici={kullanici}
        onKapat={() => setGirisModalAcik(false)}
        onGirisBasarili={(profil) => {
          setKullanici(profil);
          handleYetkiliGiris(profil);
          if (profil.rol === 'admin') {
            setAktifGorunum('admin');
          } else if (profil.rol === 'ziraat_muhendisi') {
            setAktifGorunum('ziraat');
          }
        }}
        onCikisYap={handleCikisYap}
        onPanelAc={handleGorunumDegistir}
      />
    </main>
  );
}
