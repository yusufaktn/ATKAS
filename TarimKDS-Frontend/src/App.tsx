import { useEffect, useState } from 'react';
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
import { PanelParselleri } from './components/paneller/PanelParselleri.tsx';
import { ZiraatMuhendisiPaneli } from './components/paneller/ZiraatMuhendisiPaneli.tsx';
import { RehberPaneli } from './components/rehber/RehberPaneli.tsx';
import { useMobilKlavye } from './hooks/useMobilKlavye.ts';
import { useOturum } from './hooks/useOturum.ts';
import { useTarlaCalismaAlani } from './hooks/useTarlaCalismaAlani.ts';
import { AdminService, ZiraatService } from './services/apiServices.ts';
import type { ParselDto } from './types/tarim.ts';

export default function App() {
  const [haritaSecili, setHaritaSecili] = useState(false);
  const [aktifAdim, setAktifAdim] = useState<1 | 2 | 3>(1);
  const [mobilSekme, setMobilSekme] = useState<MobilSekme>('harita');
  const [cekmeceAcik, setCekmeceAcik] = useState(false);

  const klavyeAcik = useMobilKlavye();
  const {
    kullanici,
    oturumKontrolEdiliyor,
    setKullanici,
    girisModalAcik,
    setGirisModalAcik,
    cikisYap,
  } = useOturum();

  const rolGorunumu = kullanici?.rol === 'admin' ? 'admin'
    : kullanici?.rol === 'ziraat_muhendisi' ? 'ziraat' : 'harita';
  const aktifGorunum = haritaSecili ? 'harita' : rolGorunumu;
  const haritaGorunumAktif = !oturumKontrolEdiliyor && aktifGorunum === 'harita';
  const alan = useTarlaCalismaAlani(haritaGorunumAktif);
  const { parselleriYenile } = alan;
  const oturumlu = Boolean(kullanici);

  useEffect(() => {
    if (haritaGorunumAktif) void parselleriYenile(oturumlu);
  }, [haritaGorunumAktif, kullanici?.id, oturumlu, parselleriYenile]);

  function handleParselSec(parsel: ParselDto, haritaOdakli = false) {
    setHaritaSecili(true);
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
    if (hedef !== 'harita' && hedef !== rolGorunumu) return;
    if (hedef !== 'harita') {
      setCekmeceAcik(false);
      alan.setCizimIstegiTetik(0);
    }
    setHaritaSecili(hedef === 'harita');
  }

  async function handleCikisYap() {
    await cikisYap();
    alan.cizimTemizlendi();
    alan.setAktifToprak({ tahlilYok: true });
    setCekmeceAcik(false);
    alan.setCizimIstegiTetik(0);
    setHaritaSecili(false);
  }

  if (oturumKontrolEdiliyor) {
    return (
      <main className="grid h-[100dvh] place-items-center bg-[#F5F6F3]" role="status">
        Oturum kontrol ediliyor…
      </main>
    );
  }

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

      {haritaGorunumAktif && (
        <TarlaHaritasi
          kayitliParseller={alan.kayitliParseller}
          aktifPoligon={alan.aktifPoligon}
          aktifAlanDekar={alan.aktifParsel.alanDekar}
          bolgeAdi={alan.aktifParsel.koyMahalle || alan.seciliBolge}
          iklim={alan.aktifIklim}
          iklimYukleniyor={alan.iklimYukleniyor}
          toprak={alan.aktifToprak}
          sonuc={alan.sonuc}
          mobildeHaritaAktif={mobilSekme === 'harita'}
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
      )}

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

      {aktifGorunum === 'ziraat' && kullanici?.rol === 'ziraat_muhendisi' && (
        <PanelParselleri key={`ziraat-${kullanici.id}`} listele={ZiraatService.parselleriGetir}>
          {(parseller, guncelle) => (
            <ZiraatMuhendisiPaneli
              parseller={parseller}
              urunKriterleri={alan.urunKriterleri}
              onParselGuncellendi={(parsel) => {
                guncelle(parsel);
                alan.parselIncelemeGuncelle(parsel);
              }}
              onHaritadaGoster={(parsel) => handleParselSec(parsel, true)}
            />
          )}
        </PanelParselleri>
      )}

      {aktifGorunum === 'admin' && kullanici?.rol === 'admin' && (
        <PanelParselleri key={`admin-${kullanici.id}`} listele={AdminService.parselleriGetir}>
          {(parseller) => (
            <AdminPaneli
              parseller={parseller}
              urunKriterleri={alan.urunKriterleri}
              aktifKullaniciId={kullanici.id}
              onKriterGuncellendi={(yeniListe) => {
                alan.setUrunKriterleri(yeniListe);
                alan.setSonuc(null);
              }}
            />
          )}
        </PanelParselleri>
      )}

      {haritaGorunumAktif && !klavyeAcik && (
        <MobilAltGezinti
          aktifSekme={mobilSekme}
          sonucVarMi={Boolean(alan.sonuc)}
          onSekmeDegistir={handleMobilSekmeDegistir}
        />
      )}

      <KayitliTarlalarCekmecesi
        acik={cekmeceAcik && haritaGorunumAktif}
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
          setHaritaSecili(false);
          setCekmeceAcik(false);
          alan.setCizimIstegiTetik(0);
        }}
        onCikisYap={handleCikisYap}
        onPanelAc={handleGorunumDegistir}
      />
    </main>
  );
}
