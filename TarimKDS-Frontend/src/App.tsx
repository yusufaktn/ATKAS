// ATKAS_PRO_9
// ATKAS_TOPRAK_V8
// ATKAS_CBS_V1
import { useCallback, useEffect, useState } from 'react';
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

import { Anasayfa } from './Anasayfa.tsx';

import { AtkasTarlaPaneli } from './AtkasTarlaPaneli.tsx';
export default function App() {
  const [tarlaPaneliAcik, setTarlaPaneliAcik] = useState(false);
  const [anasayfaAcik, setAnasayfaAcik] = useState(true);
  const [aktifGorunum, setAktifGorunum] = useState<AktifGorunum>('harita');
  const [aktifAdim, setAktifAdim] = useState<1 | 2 | 3>(1);
  const [mobilSekme, setMobilSekme] = useState<MobilSekme>('harita');
  const [cekmeceAcik, setCekmeceAcik] = useState(false);

  const klavyeAcik = useMobilKlavye();
  const alan = useTarlaCalismaAlani();
  const { yetkiliParselleriYenile } = alan;

  const handleYetkiliGiris = useCallback(
    (profil: KullaniciProfilDto) => {
      if (profil.rol === 'ziraat_muhendisi' || profil.rol === 'admin') {
        yetkiliParselleriYenile();
      }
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
  const { kayitlariYenile } = alan;
  useEffect(()=>{
    const iptal = kayitlariYenile(kullanici?.eposta ?? null);
    if(kullanici?.rol === 'admin' || kullanici?.rol === 'ziraat_muhendisi') yetkiliParselleriYenile();
    return iptal;
  },[kullanici?.eposta,kullanici?.rol,kayitlariYenile,yetkiliParselleriYenile]);

  function handleParselSec(parsel: ParselDto, haritaOdakli = false) {
    setAktifGorunum('harita');
    setAktifAdim(3);
    setMobilSekme(haritaOdakli ? 'harita' : 'sonuclar');
    alan.setSonuc(null);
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
    setTarlaPaneliAcik(false);
    setAnasayfaAcik(true);
    setAktifGorunum('harita');
  }

  if (anasayfaAcik || !kullanici) {
    return (
      <>
        <Anasayfa
          oturumVar={Boolean(kullanici)}
          onGiris={() => {
            if (kullanici) {
              setAktifGorunum('harita');
              setTarlaPaneliAcik(kullanici.rol==='ciftci');
              setAnasayfaAcik(false);
            } else {
              setGirisModalAcik(true);
            }
          }}
        />
        <GirisModal
          acik={girisModalAcik}
          kullanici={kullanici}
          onKapat={() => setGirisModalAcik(false)}
          onGirisBasarili={(profil) => {
            setKullanici(profil);
            setTarlaPaneliAcik(profil.rol==='ciftci');
            setAktifGorunum('harita');
            setAnasayfaAcik(false);
            setGirisModalAcik(false);
          }}
          onCikisYap={handleCikisYap}
          onPanelAc={handleGorunumDegistir}
        />
      </>
    );
  }
  const haritaGorunumAktif = aktifGorunum === 'harita';
  if (kullanici && haritaGorunumAktif && tarlaPaneliAcik) {
    return <AtkasTarlaPaneli
      key={JSON.stringify([kullanici.id,alan.aktifParsel.id,alan.aktifParsel.poligonKoordinatJson])}
      hub9={{name:kullanici.adSoyad||'Üretici',fields:alan.kayitliParseller.filter(f=>!f.ornekMi&&f.sahipEposta?.toLowerCase()===kullanici.eposta.toLowerCase()),choose:f=>handleParselSec(f,true)}}
      uygula8={alan.kosulKaydet8}
      parsel={alan.aktifParsel} toprak={alan.aktifToprak} iklim={alan.aktifIklim}
      sonuc={alan.sonuc} yukleniyor={alan.yukleniyor} kayitMesaji={alan.kaydedildiMesaji}
      onHarita={() => setTarlaPaneliAcik(false)}
      onKayitlar={() => { setTarlaPaneliAcik(false); setCekmeceAcik(true); }}
      onAnaliz={() => { void alan.analizCalistir(alan.aktifParsel, alan.aktifToprak).catch(() => window.alert('Analiz tamamlanamadi.')); }}
      onCikis={() => void handleCikisYap()}
    />;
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

      {haritaGorunumAktif && kullanici && (
        <button type="button" onClick={() => setTarlaPaneliAcik(true)}
          className="fixed bottom-[calc(9.75rem+env(safe-area-inset-bottom))] right-4 z-[920] rounded-xl bg-[#1E4620] px-4 py-3 text-sm font-bold text-white shadow-lg md:bottom-[6.5rem]">
          Haritayı kapat · Tarla paneli
        </button>
      )}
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
            void alan.tarlaKaydet().then(() => { if (kullanici) setTarlaPaneliAcik(true); })
              .catch((e) => window.alert(e instanceof Error ? e.message : 'Tarla kaydedilemedi.'));
          }}
        />
      )}

      {aktifGorunum === 'ziraat' &&
        (kullanici?.rol === 'ziraat_muhendisi' || kullanici?.rol === 'admin') && (
          <ZiraatMuhendisiPaneli
            parseller={alan.yetkiliParseller}
            urunKriterleri={alan.urunKriterleri}
            onParselGuncellendi={alan.parselIncelemeGuncelle}
            onHaritadaGoster={(parsel) => handleParselSec(parsel, true)}
          />
        )}

      {aktifGorunum === 'admin' && kullanici?.rol === 'admin' && (
        <AdminPaneli
          parseller={alan.yetkiliParseller}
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
