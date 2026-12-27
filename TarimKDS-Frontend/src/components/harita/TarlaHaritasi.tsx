import { tarlaKodu } from '../../engine/tarlaIkizi.ts';
import L from 'leaflet';
import { useSinirCizimi } from './useSinirCizimi.ts';
import {
  ArrowRight,
  Check,
  Eraser,
  Layers,
  Pencil,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { HaritaCizimSonucu } from '../../hooks/useTarlaCalismaAlani.ts';
import type {
  DegerlendirmeYanitiDto,
  IklimOzetiDto,
  ParselDto,
  ToprakAnaliziDto,
} from '../../types/tarim.ts';
import { alanMetni, alanMetrekareHesapla, parselPoligonuCoz } from '../../utils/haritaGeometri.ts';
import { BesinTakvimi } from '../ortak/BesinTakvimi.tsx';
import { HaftalikYagis } from './HaftalikYagis.tsx';

interface TarlaHaritasiProps {
  kayitliParseller: ParselDto[];
  aktifPoligon: Array<[number, number]> | null;
  aktifAlanDekar?: number;
  kayitliParselAcik: boolean;
  iklim: IklimOzetiDto | null;
  iklimYukleniyor: boolean;
  toprak: ToprakAnaliziDto;
  sonuc: DegerlendirmeYanitiDto | null;
  mobildeHaritaAktif: boolean;
  odakKonum: { enlem: number; boylam: number; zoom: number; tetik: number } | null;
  cizimIstegiTetik: number;
  onCizimTamamlandi: (sonuc: HaritaCizimSonucu) => void;
  onCizimTemizlendi: () => void;
  onKayitliParselTiklandi: (parsel: ParselDto) => void;
  onMobildeDevamEt: () => void;
}

export function TarlaHaritasi({
  kayitliParseller,
  aktifPoligon,
  aktifAlanDekar,
  kayitliParselAcik,
  iklim,
  iklimYukleniyor,
  toprak,
  sonuc,
  mobildeHaritaAktif,
  odakKonum,
  cizimIstegiTetik,
  onCizimTamamlandi,
  onCizimTemizlendi,
  onKayitliParselTiklandi,
  onMobildeDevamEt,
}: TarlaHaritasiProps) {
  const haritaKapsayiciRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const kayitliKatmanRef = useRef<L.LayerGroup | null>(null);
  const aktifKatmanRef = useRef<L.LayerGroup | null>(null);
  const osmKatmanRef = useRef<L.TileLayer | null>(null);
  const uyduKatmanRef = useRef<L.TileLayer | null>(null);
  const [katmanHatasi, setKatmanHatasi] = useState(false);
  const { cizimModu, noktaSayisi, alan, hata, bitebilir, cizimiBaslat: taslakAc,
    cizimiIptalEt, sonNoktayiSil, cizimiTamamlaButonla } = useSinirCizimi(mapRef, onCizimTamamlandi);
  const [uyduGorunumu, setUyduGorunumu] = useState(false);

  const onParselTiklandiRef = useRef(onKayitliParselTiklandi);
  onParselTiklandiRef.current = onKayitliParselTiklandi;

  useEffect(() => {
    if (!haritaKapsayiciRef.current || mapRef.current) return;

    const map = L.map(haritaKapsayiciRef.current, {
      center: [40.3442, 26.6856],
      zoom: 13,
      zoomControl: false,
      maxZoom: 22,
    });

    L.control.zoom({ position: 'bottomright', zoomInTitle: 'Yakınlaştır', zoomOutTitle: 'Uzaklaştır' }).addTo(map);

    const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap katkıcıları',
      maxNativeZoom: 19, maxZoom: 22,
    }).addTo(map);

    const uydu = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Uydu Altlığı &copy; Esri',
        maxNativeZoom: 17, maxZoom: 22,
      }
    );

    const kayitliKatman = L.layerGroup().addTo(map);
    const aktifKatman = L.layerGroup().addTo(map);

    mapRef.current = map;
    osmKatmanRef.current = osm;
    uyduKatmanRef.current = uydu;
    kayitliKatmanRef.current = kayitliKatman;
    aktifKatmanRef.current = aktifKatman;

    const hata = (event: L.LeafletEvent) => {
      if (map.hasLayer(event.target)) setKatmanHatasi(true);
    };
    osm.on('tileerror', hata);
    uydu.on('tileerror', hata);
    return () => {
      osm.off('tileerror', hata);
      uydu.off('tileerror', hata);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (mobildeHaritaAktif && mapRef.current) {
      const boyutZamanlayicisi = window.setTimeout(() => {
        mapRef.current?.invalidateSize();
      }, 60);
      return () => window.clearTimeout(boyutZamanlayicisi);
    }
  }, [mobildeHaritaAktif]);

  useEffect(() => {
    const map = mapRef.current;
    const osm = osmKatmanRef.current;
    const uydu = uyduKatmanRef.current;
    if (!map || !osm || !uydu) return;

    setKatmanHatasi(false);
    if (uyduGorunumu) {
      if (map.hasLayer(osm)) map.removeLayer(osm);
      if (!map.hasLayer(uydu)) map.addLayer(uydu);
    } else {
      if (map.hasLayer(uydu)) map.removeLayer(uydu);
      if (!map.hasLayer(osm)) map.addLayer(osm);
    }
  }, [uyduGorunumu]);

  useEffect(() => {
    const group = kayitliKatmanRef.current;
    if (!group) return;
    group.clearLayers();

    for (const parsel of kayitliParseller) {
      try {
        const noktalar = parselPoligonuCoz(parsel.poligonKoordinatJson);
        if (!Array.isArray(noktalar) || noktalar.length < 3) continue;

        const poly = L.polygon(noktalar, {
          color: '#1E4620',
          weight: 2,
          dashArray: '5 4',
          fillColor: '#1E4620',
          fillOpacity: 0.12,
        });

        const etiket = document.createElement('span');
        etiket.textContent = tarlaKodu(parsel.id) + ' · ' + parsel.parselAdi + (parsel.alanDekar ? ' · ' + alanMetni(parsel.alanDekar) : '');
        poly.bindTooltip(etiket, { direction: 'top', sticky: true });

        poly.on('click', () => {
          onParselTiklandiRef.current(parsel);
        });

        poly.addTo(group);
      } catch {
        // Geçersiz poligon JSON'u atla
      }
    }
  }, [kayitliParseller]);

  useEffect(() => {
    const group = aktifKatmanRef.current;
    const map = mapRef.current;
    if (!group || !map) return;
    group.clearLayers();

    if (cizimModu || !aktifPoligon || aktifPoligon.length < 3) return;

    const poly = L.polygon(aktifPoligon, {
      // Vurgunun altındaki kayıtlı parsel tekrar seçilebilsin.
      interactive: false,
      color: '#C2591A',
      weight: 3,
      fillColor: '#E07A33',
      fillOpacity: 0.25,
    }).addTo(group);

    const hesaplananDekar =
      typeof aktifAlanDekar === 'number'
        ? aktifAlanDekar
        : alanMetrekareHesapla(aktifPoligon) / 1000;

    poly
      .bindTooltip(alanMetni(hesaplananDekar), {
        permanent: true,
        direction: 'top',
        offset: [0, -10],
        className: 'parcel-area-tooltip',
      })
      .openTooltip();
  }, [aktifPoligon, aktifAlanDekar, cizimModu]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !odakKonum) return;
    map.flyTo([odakKonum.enlem, odakKonum.boylam], odakKonum.zoom, {
      duration: 0.8,
    });
  }, [odakKonum]);

  useEffect(() => {
    if (cizimIstegiTetik > 0) {
      cizimiBaslat();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cizimIstegiTetik]);

  function cizimiBaslat() {
    taslakAc(kayitliParselAcik ? [] : aktifPoligon ?? []);
  }

  function temizle() {
    cizimiIptalEt();
    onCizimTemizlendi();
  }

  const cizimVar = Boolean(aktifPoligon && aktifPoligon.length >= 3);
  const cizimDugmesiEtiketi = kayitliParselAcik ? 'Yeni Tarla Çiz'
    : cizimVar ? 'Sınırı Düzenle' : 'Tarla Sınırını Çiz';

  return (
    <div className="relative h-full w-full">
      <div
        ref={haritaKapsayiciRef}
        className="isolate h-full w-full"
        data-cizim={cizimModu || undefined}
        aria-label="Lapseki tarla sınırı çizim haritası"
      />

      {katmanHatasi && (
        <button type="button" onClick={() => {
          setKatmanHatasi(false);
          (uyduGorunumu ? uyduKatmanRef : osmKatmanRef).current?.redraw();
        }} className={(mobildeHaritaAktif ? "" : "hidden md:block ") + "fixed bottom-32 right-3 z-[906] rounded-lg bg-amber-50 p-3 text-xs text-amber-950 shadow md:bottom-24 md:right-16"}>
          Görüntü eksik · Tekrar dene
        </button>
      )}
      {!cizimModu && (
        <div className="pointer-events-auto fixed top-4 right-4 z-[905] hidden max-h-[calc(100dvh-8rem)] overflow-y-auto overscroll-contain md:flex md:flex-col md:items-end md:gap-2 [&>section]:shrink-0">
          <HaftalikYagis
            iklim={iklim}
            yukleniyor={iklimYukleniyor}
          />
          <BesinTakvimi toprak={toprak} sonuc={sonuc} haritaYuzenMod />
        </div>
      )}
      {/* Mobil harita kartları */}
      {mobildeHaritaAktif && !cizimModu && (
        <div className="pointer-events-auto fixed right-3 bottom-[calc(8.25rem+env(safe-area-inset-bottom))] left-3 z-[905] flex max-h-[50dvh] flex-col gap-1.5 overflow-y-auto overscroll-contain md:hidden [&>section]:shrink-0">
          <BesinTakvimi toprak={toprak} sonuc={sonuc} haritaYuzenMod />
          <HaftalikYagis
            iklim={iklim}
            yukleniyor={iklimYukleniyor}
            mobilMod
          />
        </div>
      )}

      {/* Çizim modu rehber bandı */}
      {cizimModu && (
        <div
          className={`${
            mobildeHaritaAktif ? 'flex' : 'hidden md:flex'
          } gis-panel pointer-events-auto fixed top-[calc(6.5rem+env(safe-area-inset-top))] right-16 left-3 z-[920] mx-auto max-w-xl flex-col items-center justify-between gap-2.5 rounded-2xl px-4 py-3 text-center sm:flex-row sm:text-left md:top-4 md:right-3 md:left-[454px] lg:top-[72px] lg:left-[498px]`}
        >
          <div aria-live="polite" className="text-xs leading-relaxed text-[#1C261D]">
            <strong className="block">{noktaSayisi} köşe {bitebilir && ' · Yaklaşık ' + Math.round(alan).toLocaleString('tr-TR') + ' m²'}</strong>
            {hata ? <span className="text-red-800">{hata}</span>
              : noktaSayisi < 3 ? 'Haritaya dokunarak en az 3 köşe ekleyin.'
              : !bitebilir ? 'Köşeleri birbirinden uzaklaştırın.'
              : 'Köşeleri sürükleyin veya Bitir’e dokunun.'}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {noktaSayisi > 0 && (
              <button
                type="button"
                onClick={sonNoktayiSil}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E0E4DA] bg-[#F5F6F3] px-3 text-xs font-semibold text-[#1C261D] hover:bg-[#ECEFE9]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Geri Al
              </button>
            )}
            {bitebilir && (
              <button
                type="button"
                onClick={cizimiTamamlaButonla}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#1E4620] px-3.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#153317]"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Bitir
              </button>
            )}
          </div>
        </div>
      )}

      {/* MASAÜSTÜ: Harita Araç Çubuğu */}
      <div className="pointer-events-auto fixed right-16 bottom-6 z-[900] hidden max-w-[calc(100vw-520px)] flex-wrap justify-end items-center lg:max-w-none gap-2 md:flex">
        <button
          type="button"
          onClick={() => setUyduGorunumu((v) => !v)}
          className="gis-panel flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-[#1C261D] transition-colors hover:bg-[#F5F6F3]"
        >
          <Layers className="h-3.5 w-3.5 text-[#C2591A]" aria-hidden="true" />
          <span>{uyduGorunumu ? 'Yol Haritası' : 'Uydu Görüntüsü'}</span>
        </button>

        {!cizimModu ? (
          <button
            type="button"
            onClick={cizimiBaslat}
            className="flex cursor-pointer items-center gap-2 rounded-lg bg-[#C2591A] px-4 py-2 text-xs font-semibold whitespace-nowrap text-[#FFFFFF] shadow-sm transition-colors hover:bg-[#A64A13]"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{cizimDugmesiEtiketi}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={cizimiIptalEt}
            className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#F2C4BE] bg-[#FDF0EE] px-4 py-2 text-xs font-semibold whitespace-nowrap text-[#9E2A1F] transition-colors hover:bg-[#F9DFDC]"
          >
            <span>Çizimi İptal Et</span>
          </button>
        )}

        {cizimVar && !cizimModu && (
          <button
            type="button"
            onClick={temizle}
            className="gis-panel flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-[#9E2A1F] transition-colors hover:bg-[#FDF0EE]"
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Temizle</span>
          </button>
        )}
      </div>

      {/* MOBİL: Alt Harita Kontrol Düğmeleri */}
      {mobildeHaritaAktif && (
        <div className="pointer-events-auto fixed right-3 bottom-[calc(4.35rem+env(safe-area-inset-bottom))] left-3 z-[905] flex flex-wrap items-center gap-1.5 md:hidden">
          <button
            type="button"
            onClick={() => setUyduGorunumu((v) => !v)}
            aria-label={uyduGorunumu ? 'Yol Haritasına Geç' : 'Uydu Görüntüsüne Geç'}
            className="gis-panel flex min-h-[48px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold whitespace-nowrap text-[#1C261D]"
          >
            <Layers className="h-4 w-4 text-[#C2591A]" aria-hidden="true" />
            <span>{uyduGorunumu ? 'Harita' : 'Uydu'}</span>
          </button>

          {!cizimModu ? (
            <button
              type="button"
              onClick={cizimiBaslat}
              className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg bg-[#C2591A] px-1 text-xs font-semibold text-[#FFFFFF] shadow-sm"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              <span>{cizimDugmesiEtiketi}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={cizimiIptalEt}
              className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#F2C4BE] bg-[#FDF0EE] px-3.5 text-xs font-semibold whitespace-nowrap text-[#9E2A1F]"
            >
              <span>Çizimi İptal Et</span>
            </button>
          )}

          {cizimVar && !cizimModu && (
            <>
              <button
                type="button"
                onClick={temizle}
                aria-label="Çizimi Temizle"
                className="gis-panel flex min-h-[48px] min-w-[48px] shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#9E2A1F]"
              >
                <Eraser className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onMobildeDevamEt}
                className="flex min-h-[48px] shrink-0 cursor-pointer items-center justify-center gap-1 rounded-lg bg-[#1E4620] px-3.5 text-xs font-semibold whitespace-nowrap text-[#FFFFFF]"
              >
                <span>Devam</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
