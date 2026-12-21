// ATKAS_GUVENILIR_PILOT_V2
// ATKAS_CBS_ONIZLEME_V1
// ATKAS_CBS_V1
import L from 'leaflet';
import 'leaflet-draw';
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
import { alanMetrekareHesapla } from '../../utils/haritaGeometri.ts';
import { BesinDongusuGrafigi } from '../ortak/BesinDongusuGrafigi.tsx';
import { HaftalikIklimGrafigi } from './HaftalikIklimGrafigi.tsx';

interface TarlaHaritasiProps {
  kayitliParseller: ParselDto[];
  aktifPoligon: Array<[number, number]> | null;
  aktifAlanDekar?: number;
  bolgeAdi: string;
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
  bolgeAdi,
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
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cizimAraciRef = useRef<any>(null);

  const [cizimModu, setCizimModu] = useState(false);
  const [noktaSayisi, setNoktaSayisi] = useState(0);
  const [uyduGorunumu, setUyduGorunumu] = useState(false);

  const onCizimTamamlandiRef = useRef(onCizimTamamlandi);
  onCizimTamamlandiRef.current = onCizimTamamlandi;

  const onParselTiklandiRef = useRef(onKayitliParselTiklandi);
  onParselTiklandiRef.current = onKayitliParselTiklandi;

  useEffect(() => {
    if (!haritaKapsayiciRef.current || mapRef.current) return;

    const map = L.map(haritaKapsayiciRef.current, {
      center: [40.3442, 26.6856],
      zoom: 13,
      zoomControl: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap katkıcıları',
      maxZoom: 19,
    }).addTo(map);

    const uydu = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Uydu Altlığı &copy; Esri',
        maxZoom: 19,
      }
    );

    const kayitliKatman = L.layerGroup().addTo(map);
    const aktifKatman = L.layerGroup().addTo(map);

    mapRef.current = map;
    osmKatmanRef.current = osm;
    uyduKatmanRef.current = uydu;
    kayitliKatmanRef.current = kayitliKatman;
    aktifKatmanRef.current = aktifKatman;

    let cizimSira = 0;
    let kapandi = false;
    const sinirKatmani = L.layerGroup().addTo(map);
    let yerler: Array<{ad:string;enlem:number;boylam:number}> = [];
    const durum = map.attributionControl;
    const araziOrtusu = L.tileLayer.wms('https://titiler.terrascope.be/wms',{layers:'WORLDCOVER_2021_MAP',format:'image/png',transparent:true,version:'1.1.1',opacity:0.55,attribution:'© ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium'});
    L.control.layers({}, {'Arazi örtüsü · 2021 (ön inceleme)':araziOrtusu},{position:'bottomleft',collapsed:true}).addTo(map);
    durum.addAttribution('Lapseki pilotu · sınır verisi yükleniyor');
    fetch('/api/atkas-cbs').then(r=>{if(!r.ok)throw Error();return r.json();}).then(d=>{
      if(kapandi)return;
      durum.removeAttribution('Lapseki pilotu · sınır verisi yükleniyor');
      yerler=Array.isArray(d.yerler)?d.yerler:[];
      if(d.sinir){const katman=L.geoJSON(d.sinir,{interactive:false,style:{color:'#DC2626',weight:3,fill:false,opacity:1}}).addTo(sinirKatmani);if(map.getZoom()===13)map.fitBounds(katman.getBounds(),{padding:[30,30]});durum.addAttribution('İlçe sınırı: © OpenStreetMap katkıcıları / Topografya (ODbL; yaklaşık)');}
      else durum.addAttribution('Lapseki sınırı yüklenmedi');
      durum.addAttribution(d.tarimHazir?'Tarım katmanı yüklü · çizimler denetleniyor':'Tarım niteliği doğrulanmadı · Taslak kayıt açık');
    }).catch(()=>{if(!kapandi)durum.addAttribution('CBS bağlantısı kurulamadı · kayıt kapalı');});
    map.on(L.Draw.Event.DRAWSTART,()=>{cizimSira++;});
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    map.on(L.Draw.Event.CREATED, async (event: any) => {
      const sira=++cizimSira;
      const layer = event.layer as L.Polygon;
      const latLngsRaw = layer.getLatLngs();
      const ring = (Array.isArray(latLngsRaw[0]) ? latLngsRaw[0] : latLngsRaw) as L.LatLng[];
      const noktalar: Array<[number, number]> = ring.map((pt) => [
        Number(pt.lat.toFixed(6)),
        Number(pt.lng.toFixed(6)),
      ]);

      let kontrol;
      try { const cevap=await fetch('/api/atkas-cbs/dogrula',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({poligonKoordinatJson:JSON.stringify(noktalar)})});kontrol=await cevap.json();if(!cevap.ok||!kontrol.ok)throw Error(kontrol.hata||'Tarla doğrulanamadı.'); }
      catch(e){if(!kapandi&&sira===cizimSira){setCizimModu(false);setNoktaSayisi(0);cizimAraciRef.current=null;window.alert(e instanceof Error?e.message:'Arazi doğrulanamadı.');}return;}
      if(kapandi||sira!==cizimSira)return;
      if (kontrol.onizleme && !window.confirm('Bu alanın tarım niteliği doğrulanmadı. Kendi listenize yalnızca TASLAK olarak kaydedebilirsiniz. Devam edilsin mi?')) {
        setCizimModu(false);setNoktaSayisi(0);cizimAraciRef.current=null;return;
      }
      const alanDekar=Number(kontrol.alanDekar);
      const merkezEnlem=Number(kontrol.enlem),merkezBoylam=Number(kontrol.boylam);
      const yakin=[...yerler].sort((a,b)=>Math.hypot(a.enlem-merkezEnlem,(a.boylam-merkezBoylam)*0.76)-Math.hypot(b.enlem-merkezEnlem,(b.boylam-merkezBoylam)*0.76))[0];
      const koyMahalle=yakin?.ad||'Lapseki';

      setCizimModu(false);
      setNoktaSayisi(0);
      cizimAraciRef.current = null;

      onCizimTamamlandiRef.current({
        merkezEnlem,
        merkezBoylam,
        poligonKoordinatJson: JSON.stringify(noktalar),
        alanDekar,
        koyMahalle,
      });
    });

    map.on(L.Draw.Event.DRAWVERTEX, () => {
      setNoktaSayisi((prev) => prev + 1);
    });

    map.on(L.Draw.Event.DRAWSTOP, () => {
      setCizimModu(false);
      setNoktaSayisi(0);
    });

    return () => {
      if (cizimAraciRef.current) {
        try {
          cizimAraciRef.current.disable();
        } catch {
          // yoksay
        }
      }
      kapandi=true;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (mobildeHaritaAktif && mapRef.current) {
      setTimeout(() => {
        mapRef.current?.invalidateSize();
      }, 60);
    }
  }, [mobildeHaritaAktif]);

  useEffect(() => {
    const map = mapRef.current;
    const osm = osmKatmanRef.current;
    const uydu = uyduKatmanRef.current;
    if (!map || !osm || !uydu) return;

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
        const noktalar = JSON.parse(parsel.poligonKoordinatJson) as Array<[number, number]>;
        if (!Array.isArray(noktalar) || noktalar.length < 3) continue;

        const poly = L.polygon(noktalar, {
          color: '#1E4620',
          weight: 2,
          dashArray: '5 4',
          fillColor: '#1E4620',
          fillOpacity: 0.12,
        });

        poly.bindTooltip(
          `${parsel.parselAdi}${parsel.alanDekar ? ` · ${parsel.alanDekar.toFixed(1)} Dönüm` : ''}`,
          { direction: 'top', sticky: true }
        );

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

    if (!aktifPoligon || aktifPoligon.length < 3) return;

    const poly = L.polygon(aktifPoligon, {
      color: '#C2591A',
      weight: 3,
      fillColor: '#E07A33',
      fillOpacity: 0.25,
    }).addTo(group);

    const hesaplananDekar =
      typeof aktifAlanDekar === 'number'
        ? aktifAlanDekar
        : Number((alanMetrekareHesapla(aktifPoligon) / 1000).toFixed(1));

    poly
      .bindTooltip(`${hesaplananDekar.toFixed(1)} Dönüm`, {
        permanent: true,
        direction: 'top',
        offset: [0, -10],
        className: 'parcel-area-tooltip',
      })
      .openTooltip();
  }, [aktifPoligon, aktifAlanDekar]);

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
    const map = mapRef.current;
    if (!map) return;

    if (cizimAraciRef.current) {
      try {
        cizimAraciRef.current.disable();
      } catch {
        // yoksay
      }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const DrawPolygon = (L as any).Draw.Polygon;
    const drawer = new DrawPolygon(map, {
      allowIntersection: false,
      showArea: false,
      shapeOptions: {
        color: '#C2591A',
        weight: 3,
        fillColor: '#E07A33',
        fillOpacity: 0.25,
      },
    });

    drawer.enable();
    cizimAraciRef.current = drawer;
    setNoktaSayisi(0);
    setCizimModu(true);
  }

  function cizimiIptalEt() {
    if (cizimAraciRef.current) {
      try {
        cizimAraciRef.current.disable();
      } catch {
        // yoksay
      }
      cizimAraciRef.current = null;
    }
    setCizimModu(false);
    setNoktaSayisi(0);
  }

  function sonNoktayiSil() {
    if (
      cizimAraciRef.current &&
      typeof cizimAraciRef.current.deleteLastVertex === 'function'
    ) {
      cizimAraciRef.current.deleteLastVertex();
      setNoktaSayisi((prev) => Math.max(0, prev - 1));
    }
  }

  function cizimiTamamlaButonla() {
    if (
      cizimAraciRef.current &&
      typeof cizimAraciRef.current.completeShape === 'function'
    ) {
      cizimAraciRef.current.completeShape();
    }
  }

  function temizle() {
    cizimiIptalEt();
    onCizimTemizlendi();
  }

  const cizimVar = Boolean(aktifPoligon && aktifPoligon.length >= 3);

  return (
    <div className="relative h-full w-full">
      <div
        ref={haritaKapsayiciRef}
        className="h-full w-full"
        aria-label="Lapseki tarla sınırı çizim haritası"
      />

      {/* MASAÜSTÜ: Harita Sağ Üstü Haftalık İklim ve Besin Döngüsü Grafikleri */}
      <div className="pointer-events-none fixed top-4 right-4 z-[905] hidden md:flex md:flex-col md:items-end md:gap-2">
        <HaftalikIklimGrafigi
          bolgeAdi={bolgeAdi}
          iklim={iklim}
          yukleniyor={iklimYukleniyor}
        />
        <BesinDongusuGrafigi alanDekar={aktifAlanDekar} toprak={toprak} sonuc={sonuc} haritaYuzenMod />
      </div>

      {/* MOBİL: Harita Sekmesi Aktifken Açılır/Kapanır Besin Döngüsü ve İklim Grafikleri */}
      {mobildeHaritaAktif && !cizimModu && (
        <div className="pointer-events-none fixed right-3 bottom-[calc(8.25rem+env(safe-area-inset-bottom))] left-3 z-[905] flex flex-col gap-1.5 md:hidden">
          <BesinDongusuGrafigi alanDekar={aktifAlanDekar} toprak={toprak} sonuc={sonuc} haritaYuzenMod />
          <HaftalikIklimGrafigi
            bolgeAdi={bolgeAdi}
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
          } gis-panel pointer-events-auto fixed top-[calc(7.25rem+env(safe-area-inset-top))] right-3 left-3 z-[920] mx-auto max-w-xl flex-col items-center justify-between gap-2.5 rounded-2xl px-4 py-3 text-center sm:flex-row sm:text-left md:top-4 md:right-auto md:left-[454px] lg:top-[72px] lg:left-[498px]`}
        >
          <div className="text-xs leading-relaxed text-[#1C261D]">
            <strong className="font-display font-bold">Tarla Sınırı Çiziliyor:</strong>{' '}
            Haritada köşelere tek tek dokunun; bitirmek için ilk noktaya tıklayın.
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
            {noktaSayisi >= 3 && (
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
      <div className="pointer-events-auto fixed right-16 bottom-6 z-[900] hidden items-center gap-2 md:flex">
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
            <span>Tarla Sınırını Çiz</span>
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

        {cizimVar && (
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
        <div className="pointer-events-auto fixed right-3 bottom-[calc(4.35rem+env(safe-area-inset-bottom))] left-3 z-[905] flex items-center gap-1.5 md:hidden">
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
              className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#C2591A] px-3.5 text-xs font-semibold whitespace-nowrap text-[#FFFFFF] shadow-sm"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              <span>{cizimVar ? 'Yeniden Çiz' : 'Tarla Sınırını Çiz'}</span>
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
