import L from 'leaflet';
import { useEffect, useState, type RefObject } from 'react';
import { enYakinBolgeyiBul } from '../../data/lapsekiVerileri.ts';
import type { HaritaCizimSonucu } from '../../hooks/useTarlaCalismaAlani.ts';
import { alanMetrekareHesapla, merkezHesapla, sinirHatasi, type Nokta } from '../../utils/haritaGeometri.ts';

function koordinat(p: L.LatLng): Nokta {
  return [Number(p.lat.toFixed(6)), Number(p.lng.toFixed(6))];
}

export function useSinirCizimi(
  mapRef: RefObject<L.Map | null>,
  tamamlandi: (sonuc: HaritaCizimSonucu) => void,
) {
  const [taslak, setTaslak] = useState<Nokta[] | null>(null);
  const cizimModu = taslak !== null;
  const noktalar = taslak ?? [];
  const hata = sinirHatasi(noktalar);
  const alan = alanMetrekareHesapla(noktalar);
  const bitebilir = !hata && noktalar.length >= 3 && alan >= 1;

  function bitir() {
    if (!bitebilir) return;
    const [merkezEnlem, merkezBoylam] = merkezHesapla(noktalar);
    setTaslak(null);
    tamamlandi({
      merkezEnlem, merkezBoylam,
      poligonKoordinatJson: JSON.stringify(noktalar),
      alanDekar: Math.round(alan) / 1000,
      koyMahalle: enYakinBolgeyiBul(merkezEnlem, merkezBoylam),
    });
  }

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !cizimModu) return;
    const ekle = (e: L.LeafletMouseEvent) => {
      setTaslak(eski => eski && [...eski, koordinat(e.latlng)]);
    };
    const tus = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTaslak(null);
    };
    map.doubleClickZoom.disable();
    map.on('click', ekle);
    document.addEventListener('keydown', tus);
    return () => {
      map.off('click', ekle);
      if (mapRef.current) map.doubleClickZoom.enable();
      document.removeEventListener('keydown', tus);
    };
  }, [mapRef, cizimModu]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !taslak) return;
    const grup = L.layerGroup().addTo(map);
    const stil = { color: hata ? '#b42318' : '#c2591a', weight: 3, interactive: false };
    const sinir = taslak.length >= 3 ? L.polygon(taslak, stil) : L.polyline(taslak, stil);
    sinir.addTo(grup);
    taslak.forEach((p, i) => {
      const baslangic = i === 0 && bitebilir;
      const marker = L.marker(p, {
        draggable: true, autoPan: true,
        title: baslangic ? 'Sınırı tamamla' : 'Köşe ' + (i + 1),
        icon: L.divIcon({
          className: 'tarla-kose', iconSize: [32, 32],
          html: '<span>' + (i + 1) + '</span>',
        }),
      }).addTo(grup);
      if (baslangic) marker.on('click', bitir);
      const tasi = () => taslak.map((nokta, j) => i === j ? koordinat(marker.getLatLng()) : nokta);
      marker.on('drag', () => sinir.setLatLngs(tasi()));
      marker.on('dragend', () => setTaslak(tasi()));
    });
    return () => { grup.remove(); };
  }, [mapRef, taslak, hata, bitebilir, tamamlandi]);

  return {
    cizimModu, noktaSayisi: noktalar.length, alan, hata, bitebilir,
    cizimiBaslat: (ilk: Nokta[]) => setTaslak(eski => eski ?? ilk),
    cizimiIptalEt: () => setTaslak(null),
    sonNoktayiSil: () => setTaslak(eski => eski && eski.slice(0, -1)),
    cizimiTamamlaButonla: bitir,
  };
}
