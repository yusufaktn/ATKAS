import {useTakvimBildirimleri} from './hooks/useTakvimBildirimleri.ts';
import { ekimHatasi } from './engine/tarlaIkizi.ts';
import { useMemo, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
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
import type { KullaniciRolu, ParselDto } from './types/tarim.ts';

import { baslangicGorunumu } from './utils/baslangicGorunumu.ts';

const AnaSayfa = lazy(() => import('./Anasayfa.tsx').then(m => ({default:m.Anasayfa})));

const TarlaPaneli = lazy(() => import('./AtkasTarlaPaneli.tsx').then(m => ({default:m.AtkasTarlaPaneli})));

export default function App() {
  const [panelAcik, setPanelAcik] = useState(true);
  const [misafirHaritada, setMisafirHaritada] = useState(false);
  const [haritaSecili, setHaritaSecili] = useState(false);
  const [aktifAdim, setAktifAdim] = useState<1 | 2 | 3>(1);
  const [mobilSekme, setMobilSekme] = useState<MobilSekme>('harita');
  const [cekmeceAcik, setCekmeceAcik] = useState(false);
  const oncekiOturum = useRef<{ uid: string | null; rol?: KullaniciRolu }>({ uid: null });

  const klavyeAcik = useMobilKlavye();
  const {
    oturum,
    oturumUid,
    kullanici,
    girisModalAcik,
    setGirisModalAcik,
    oturumuTekrarDene,
    cikisYap,
  } = useOturum();

  const rolGorunumu = baslangicGorunumu(kullanici?.rol, misafirHaritada);
  const aktifGorunum = haritaSecili ? 'harita' : rolGorunumu;
  const oturumHazir = oturum.durum === 'acik' || oturum.durum === 'misafir';
  const haritaGorunumAktif = oturumHazir && aktifGorunum === 'harita';
  const alan = useTarlaCalismaAlani(haritaGorunumAktif);
  const { cizimTemizlendi, parselListesiniTemizle, parselleriYenile, setAktifToprak, setCizimIstegiTetik } = alan;
  const oturumlu = Boolean(kullanici);
  const rol = kullanici?.rol;
  const tarlalar=useMemo(()=>alan.kayitliParseller.filter(p =>
    kullanici && !p.ornekMi && p.sahipEposta?.toLowerCase()===kullanici.eposta.toLowerCase()
  ),[alan.kayitliParseller,kullanici]);
  const bildirim=useTakvimBildirimleri(rol==='ciftci'?oturumUid:null,tarlalar);

  useLayoutEffect(() => {
    const onceki = oncekiOturum.current;
    const ayniHesap = onceki.uid === oturumUid;
    oncekiOturum.current = { uid: oturumUid, rol: rol ?? (ayniHesap ? onceki.rol : undefined) };
    const yetkiliPanelDegisti = ayniHesap && rol && rol !== onceki.rol &&
      (onceki.rol === 'admin' || onceki.rol === 'ziraat_muhendisi');
    if (onceki.uid === null || (ayniHesap && !yetkiliPanelDegisti)) return;

    setMisafirHaritada(false);
    cizimTemizlendi();
    parselListesiniTemizle();
    setAktifToprak({ tahlilYok: true });
    setCekmeceAcik(false);
    setCizimIstegiTetik(0);
    setPanelAcik(true);
    setHaritaSecili(false);
    setAktifAdim(1);
    setMobilSekme('harita');
  }, [oturumUid, rol, cizimTemizlendi, parselListesiniTemizle, setAktifToprak, setCizimIstegiTetik]);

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
    if (adim===3 && ekimHatasi(alan.aktifToprak)) adim=2;
    setAktifAdim(adim);
    setMobilSekme(adim === 3 ? 'sonuclar' : 'giris');
    if (adim === 3 && alan.aktifPoligon && !alan.sonuc && !alan.yukleniyor) {
      void alan.analizCalistir(alan.aktifParsel, alan.aktifToprak);
    }
  }

  function handleMobilSekmeDegistir(sekme: MobilSekme) {
    if (sekme==='sonuclar' && ekimHatasi(alan.aktifToprak)) return handleAdimDegistir(2);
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

  if (oturum.durum === 'kontrol') {
    return (
      <main className="grid h-[100dvh] place-items-center bg-[#F5F6F3]" role="status">
        Oturum kontrol ediliyor…
      </main>
    );
  }

  if (oturum.durum === 'baglanti' || oturum.durum === 'cikisHatasi') {
    return (
      <main className="grid h-[100dvh] place-items-center bg-[#F5F6F3] px-4">
        <section className="w-full max-w-md space-y-4 rounded-xl border border-[#E0E4DA] bg-white p-5" aria-labelledby="oturum-uyarisi">
          <h1 id="oturum-uyarisi" className="font-display text-lg font-bold text-[#1C261D]">ATKAS oturumu</h1>
          <p role="alert" className="text-sm text-[#434E45]">{oturum.mesaj}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => void (oturum.durum === 'baglanti' ? oturumuTekrarDene() : cikisYap())}
              className="min-h-11 cursor-pointer rounded-lg bg-[#1E4620] px-4 text-sm font-semibold text-white">
              Tekrar dene
            </button>
            {oturum.durum === 'baglanti' && (
              <button type="button" onClick={() => void cikisYap()}
                className="min-h-11 cursor-pointer rounded-lg border border-[#D4D9CE] px-4 text-sm font-semibold text-[#1C261D]">
                Oturumu kapat
              </button>
            )}
          </div>
        </section>
      </main>
    );
  }

  const girisPenceresi = (
    <GirisModal
      acik={girisModalAcik}
      kullanici={kullanici}
      oturumMesaji={oturum.durum === 'misafir' ? oturum.mesaj : undefined}
      onKapat={() => setGirisModalAcik(false)}
      onGirisBasarili={() => {
        setPanelAcik(true);
        setHaritaSecili(false);
        setCekmeceAcik(false);
        alan.setCizimIstegiTetik(0);
      }}
      onCikisYap={cikisYap}
      onPanelAc={handleGorunumDegistir}
    />
  );

  if (aktifGorunum === 'ana') {
    return (
      <>
        <Suspense fallback={<p role="status">Ana sayfa yükleniyor…</p>}>
          <AnaSayfa oturumVar={oturumlu} onGiris={() => setGirisModalAcik(true)} onHarita={() => { setPanelAcik(false); setMisafirHaritada(true); }} onPanel={() => { setPanelAcik(true); setMisafirHaritada(true); }} />
        </Suspense>
        {girisPenceresi}
      </>
    );
  }

  if (panelAcik && haritaGorunumAktif && (!kullanici || rol === 'ciftci')) {
    return <Suspense fallback={<p role="status">Kontrol paneli yükleniyor…</p>}>
      <TarlaPaneli
        hub9={{
          guest: !kullanici,
          name: kullanici?.adSoyad || 'Misafir',
          fields:tarlalar, bildirim, takvimKaydet:alan.takvimKaydet,
          ekimKaydet:async(p,t)=>{
            if(!await alan.tarlaKaydet(p,t))throw new Error('Ürün kaydedilemedi. Tarla bilgilerini ve bağlantıyı kontrol edin.');
            alan.setAktifToprak(t);
            await alan.analizCalistir(p,t);
          },
          choose: p => handleParselSec(p, true),
        }}
        parsel={alan.aktifParsel} toprak={alan.aktifToprak} iklim={alan.aktifIklim}
        sonuc={alan.sonuc} yukleniyor={alan.yukleniyor} kayitMesaji={alan.kaydedildiMesaji}
        uygula8={async (p,t,save) => {
          if (save && !kullanici) { setGirisModalAcik(true); throw Error('Kayıt için giriş yapın.'); }
          alan.parselGuncelle(p);
          alan.setAktifToprak(t);
          await alan.analizCalistir(p,t);
          if (save && !await alan.tarlaKaydet(p,t)) throw Error('Tarla bilgileri kaydedilemedi.');
        }}
        onAnaliz={() => void alan.analizCalistir(alan.aktifParsel, alan.aktifToprak)}
        onHarita={() => setPanelAcik(false)}
        onKayitlar={() => { setPanelAcik(false); setCekmeceAcik(true); }}
        onCikis={() => { if (kullanici) void cikisYap(); else setMisafirHaritada(false); }}
      />
      {girisPenceresi}
    </Suspense>;
  }

  return (
    <main className="relative h-[100dvh] w-screen overflow-hidden bg-[#F5F6F3]">
      <YuzenNavbar
        onPanel={() => setPanelAcik(true)}
        seciliBolge={alan.seciliBolge}
        kayitliSayisi={alan.kayitliParseller.length}
        mobildeBolgeGoster={haritaGorunumAktif && mobilSekme === 'harita'}
        aktifGorunum={aktifGorunum}
        kullanici={kullanici}
        onAnaSayfa={() => setMisafirHaritada(false)}
        onBolgeSec={alan.bolgeSec}
        onCekmeceAc={() => setCekmeceAcik(true)}
        onGorunumDegistir={handleGorunumDegistir}
        onGirisAc={() => setGirisModalAcik(true)}
        onCikisYap={() => void cikisYap()}
      />

      {haritaGorunumAktif && (
        <TarlaHaritasi
          key={oturumUid ?? "misafir"}
          kayitliParseller={alan.kayitliParseller}
          aktifPoligon={alan.aktifPoligon}
          aktifAlanDekar={alan.aktifParsel.alanDekar}
          kayitliParselAcik={alan.kayitliParselAcik}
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
          analizHatasi={alan.analizHatasi}
          kaydedildiMesaji={alan.kaydedildiMesaji}
          onParselGuncelle={alan.parselGuncelle}
          onKendiTarlamaGec={() => {
            alan.cizimTemizlendi();
            handleAdimDegistir(1);
          }}
          onToprakGuncelle={(guncel) => {
            alan.setAktifToprak((prev) => ({ ...prev, ...guncel }));
            alan.analiziTemizle();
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
            else void alan.tarlaKaydet().then(ok => { if (ok && rol === 'ciftci') setPanelAcik(true); });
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
                alan.analiziTemizle();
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

      {girisPenceresi}
      {oturum.durum === 'acik' && oturum.mesaj && (
        <p role="status" className="pointer-events-none fixed right-4 bottom-20 z-[975] rounded-lg border border-[#B8DFB9] bg-[#ECF6EC] px-4 py-2 text-sm font-semibold text-[#1E4620] md:bottom-16">
          {oturum.mesaj}
        </p>
      )}
    </main>
  );
}
