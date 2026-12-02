import { useCallback, useEffect, useRef, useState } from 'react';
import {
  LAPSEKI_BOLGELERI,
  LAPSEKI_URUN_KRITERLERI,
  ORNEK_LAPSEKI_PARSELLERI,
} from '../data/lapsekiVerileri.ts';
import { VARSAYILAN_LAPSEKI_IKLIMI } from '../engine/uygunlukMotoru.ts';
import {
  AnalizService,
  IklimService,
  ParselService,
} from '../services/apiServices.ts';
import type {
  DegerlendirmeYanitiDto,
  IklimOzetiDto,
  LapsekiBolge,
  ParselDto,
  ToprakAnaliziDto,
  UrunKriteriDto,
} from '../types/tarim.ts';
import { parselPoligonuCoz } from '../utils/haritaGeometri.ts';

export interface HaritaCizimSonucu {
  merkezEnlem: number;
  merkezBoylam: number;
  poligonKoordinatJson: string;
  alanDekar: number;
  koyMahalle: string;
}

export function useTarlaCalismaAlani(haritaAktif: boolean) {
  const baslangicParsel = ORNEK_LAPSEKI_PARSELLERI[0];

  const [kayitliParseller, setKayitliParseller] = useState<ParselDto[]>(
    ORNEK_LAPSEKI_PARSELLERI
  );
  const [urunKriterleri, setUrunKriterleri] = useState<UrunKriteriDto[]>(
    LAPSEKI_URUN_KRITERLERI
  );
  const [seciliBolge, setSeciliBolge] = useState<string>('Umurbey');
  const [aktifParsel, setAktifParsel] = useState<ParselDto>(baslangicParsel);
  const [aktifToprak, setAktifToprak] = useState<ToprakAnaliziDto>(
    baslangicParsel.toprak ?? {
      phDegeri: 6.6,
      organikMaddeYuzdesi: 2.7,
      toprakTeksturu: 'Tınlı',
      tahlilYok: false,
    }
  );
  const [aktifPoligon, setAktifPoligon] = useState<Array<[number, number]> | null>(
    () => parselPoligonuCoz(baslangicParsel.poligonKoordinatJson)
  );
  const [aktifIklim, setAktifIklim] = useState<IklimOzetiDto>(
    VARSAYILAN_LAPSEKI_IKLIMI
  );
  const [iklimYukleniyor, setIklimYukleniyor] = useState(false);
  const [odakKonum, setOdakKonum] = useState<{
    enlem: number;
    boylam: number;
    zoom: number;
    tetik: number;
  } | null>(null);
  const [cizimIstegiTetik, setCizimIstegiTetik] = useState(0);
  const [sonuc, setSonuc] = useState<DegerlendirmeYanitiDto | null>(null);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [kaydedildiMesaji, setKaydedildiMesaji] = useState<string | null>(null);
  const iklimIstegi = useRef(0);

  const bolgeIkliminiGuncelle = useCallback(
    async (enlem: number, boylam: number) => {
      const istek = ++iklimIstegi.current;
      setIklimYukleniyor(true);
      try {
        const yeniIklim = await IklimService.getir(enlem, boylam);
        if (istek === iklimIstegi.current) setAktifIklim(yeniIklim);
        return yeniIklim;
      } finally {
        if (istek === iklimIstegi.current) setIklimYukleniyor(false);
      }
    },
    []
  );

  const parselListeIstegi = useRef(0);
  const parselleriYenile = useCallback(async (oturumlu: boolean) => {
    const istek = ++parselListeIstegi.current;
    setKayitliParseller(ORNEK_LAPSEKI_PARSELLERI);
    const liste = await ParselService.listele(oturumlu);
    if (istek === parselListeIstegi.current) setKayitliParseller(liste);
  }, []);

  useEffect(() => {
    AnalizService.urunKriterleriniGetir().then((liste) => {
      if (liste.length > 0) setUrunKriterleri(liste);
    });
  }, []);

  useEffect(() => {
    if (!haritaAktif || iklimIstegi.current > 0) return;
    void bolgeIkliminiGuncelle(
      baslangicParsel.merkezEnlem,
      baslangicParsel.merkezBoylam
    );
  }, [haritaAktif, baslangicParsel.merkezEnlem, baslangicParsel.merkezBoylam, bolgeIkliminiGuncelle]);

  const analizCalistir = useCallback(
    async (parsel: ParselDto, toprak: ToprakAnaliziDto) => {
      setYukleniyor(true);
      setKaydedildiMesaji(null);
      try {
        const iklim = await bolgeIkliminiGuncelle(
          parsel.merkezEnlem,
          parsel.merkezBoylam
        );
        const degerlendirme = await AnalizService.degerlendir(
          parsel,
          toprak,
          iklim,
          urunKriterleri
        );
        setSonuc(degerlendirme);
      } finally {
        setYukleniyor(false);
      }
    },
    [bolgeIkliminiGuncelle, urunKriterleri]
  );

  const bolgeSec = useCallback(
    (bolge: LapsekiBolge) => {
      setSeciliBolge(bolge.ad);
      setOdakKonum({
        enlem: bolge.enlem,
        boylam: bolge.boylam,
        zoom: bolge.yaklasimSeviyesi,
        tetik: Date.now(),
      });
      void bolgeIkliminiGuncelle(bolge.enlem, bolge.boylam);
    },
    [bolgeIkliminiGuncelle]
  );

  const cizimTamamlandi = useCallback(
    (cizim: HaritaCizimSonucu) => {
      const noktalar = parselPoligonuCoz(cizim.poligonKoordinatJson);
      setAktifPoligon(noktalar);
      setSeciliBolge(cizim.koyMahalle);
      setSonuc(null);
      setKaydedildiMesaji(null);

      setAktifParsel((prev) => ({
        ...prev,
        id: undefined,
        ornekMi: false,
        muhendisIncelemesi: null,
        parselAdi:
          prev.parselAdi && !prev.ornekMi
            ? prev.parselAdi
            : `${cizim.koyMahalle} Tarlam`,
        koyMahalle: cizim.koyMahalle,
        merkezEnlem: cizim.merkezEnlem,
        merkezBoylam: cizim.merkezBoylam,
        poligonKoordinatJson: cizim.poligonKoordinatJson,
        alanDekar: cizim.alanDekar,
      }));

      void bolgeIkliminiGuncelle(cizim.merkezEnlem, cizim.merkezBoylam);
    },
    [bolgeIkliminiGuncelle]
  );

  const cizimTemizlendi = useCallback(() => {
    setAktifPoligon(null);
    setSonuc(null);
    setKaydedildiMesaji(null);
    const merkezBolge =
      LAPSEKI_BOLGELERI.find((b) => b.ad === seciliBolge) ?? LAPSEKI_BOLGELERI[0];
    setAktifParsel({
      parselAdi: '',
      koyMahalle: merkezBolge.ad,
      merkezEnlem: merkezBolge.enlem,
      merkezBoylam: merkezBolge.boylam,
      poligonKoordinatJson: '[]',
      alanDekar: undefined,
    });
  }, [seciliBolge]);

  const parselSec = useCallback(
    (parsel: ParselDto) => {
      const poligon = parselPoligonuCoz(parsel.poligonKoordinatJson);
      const toprakVerisi: ToprakAnaliziDto = parsel.toprak ?? {
        phDegeri: null,
        organikMaddeYuzdesi: null,
        toprakTeksturu: null,
        tahlilYok: true,
      };

      setAktifParsel(parsel);
      setAktifToprak(toprakVerisi);
      setAktifPoligon(poligon);
      setSeciliBolge(parsel.koyMahalle || 'Lapseki Merkez');
      setKaydedildiMesaji(null);
      setOdakKonum({
        enlem: parsel.merkezEnlem,
        boylam: parsel.merkezBoylam,
        zoom: 16,
        tetik: Date.now(),
      });
      void analizCalistir(parsel, toprakVerisi);
    },
    [analizCalistir]
  );

  const tarlaKaydet = useCallback(async () => {
    const kaydedilecek: ParselDto = {
      ...aktifParsel,
      id: aktifParsel.ornekMi ? undefined : aktifParsel.id,
      parselAdi:
        aktifParsel.parselAdi.trim() ||
        `${aktifParsel.koyMahalle || 'Lapseki'} Tarlam`,
      toprak: aktifToprak,
      ornekMi: false,
    };

    let kayit: ParselDto;
    try {
      kayit = await ParselService.kaydet(kaydedilecek);
    } catch (error) {
      setKaydedildiMesaji(error instanceof Error ? error.message : 'Tarla kaydedilemedi.');
      return;
    }
    setAktifParsel(kayit);
    setKayitliParseller((prev) => [
      kayit,
      ...prev.filter((item) => item.id !== kayit.id),
    ]);
    setKaydedildiMesaji(
      'Tarlanız "Kayıtlı Tarlalarım" listesine başarıyla eklendi.'
    );
  }, [aktifParsel, aktifToprak]);

  const parselSil = useCallback(async (id: number) => {
    try {
      await ParselService.sil(id);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Tarla silinemedi.');
      return;
    }
    setKayitliParseller((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const parselIncelemeGuncelle = useCallback((guncelParsel: ParselDto) => {
    setKayitliParseller((prev) =>
      prev.map((p) => (p.id === guncelParsel.id ? guncelParsel : p))
    );
    setAktifParsel((prev) => (prev.id === guncelParsel.id ? guncelParsel : prev));
  }, []);

  return {
    kayitliParseller,
    urunKriterleri,
    setUrunKriterleri,
    seciliBolge,
    setSeciliBolge,
    aktifParsel,
    setAktifParsel,
    aktifToprak,
    setAktifToprak,
    aktifPoligon,
    aktifIklim,
    iklimYukleniyor,
    odakKonum,
    cizimIstegiTetik,
    setCizimIstegiTetik,
    sonuc,
    setSonuc,
    yukleniyor,
    kaydedildiMesaji,
    parselleriYenile,
    analizCalistir,
    bolgeSec,
    cizimTamamlandi,
    cizimTemizlendi,
    parselSec,
    tarlaKaydet,
    parselSil,
    parselIncelemeGuncelle,
  };
}
