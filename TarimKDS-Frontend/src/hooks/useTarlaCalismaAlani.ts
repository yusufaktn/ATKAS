import { useCallback, useEffect, useRef, useState } from 'react';
import {
  LAPSEKI_BOLGELERI,
  LAPSEKI_URUN_KRITERLERI,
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
  const merkez = LAPSEKI_BOLGELERI.find(b => b.ad === 'Umurbey') ?? LAPSEKI_BOLGELERI[0];
  const [kayitliParseller, setKayitliParseller] = useState<ParselDto[]>([]);
  const [urunKriterleri, setUrunKriterleri] = useState<UrunKriteriDto[]>(
    LAPSEKI_URUN_KRITERLERI
  );
  const [seciliBolge, setSeciliBolge] = useState<string>(merkez.ad);
  const [aktifParsel, setAktifParsel] = useState<ParselDto>({
    parselAdi: '',
    koyMahalle: merkez.ad,
    merkezEnlem: merkez.enlem,
    merkezBoylam: merkez.boylam,
    poligonKoordinatJson: '[]',
  });
  const [aktifToprak, setAktifToprak] = useState<ToprakAnaliziDto>({ tahlilYok: true });
  const [aktifPoligon, setAktifPoligon] = useState<Array<[number, number]> | null>(null);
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
  const [analizHatasi, setAnalizHatasi] = useState<string | null>(null);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [kaydedildiMesaji, setKaydedildiMesaji] = useState<string | null>(null);
  const iklimIstegi = useRef(0);
  const analizIstegi = useRef(0);

  const analiziTemizle = useCallback(() => {
    analizIstegi.current += 1;
    setSonuc(null);
    setAnalizHatasi(null);
    setYukleniyor(false);
  }, []);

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
  const parselListesiniTemizle = useCallback(() => {
    parselListeIstegi.current += 1;
    setKayitliParseller([]);
  }, []);
  const parselleriYenile = useCallback(async (oturumlu: boolean) => {
    const istek = ++parselListeIstegi.current;
    setKayitliParseller([]);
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
      merkez.enlem,
      merkez.boylam
    );
  }, [haritaAktif, merkez.enlem, merkez.boylam, bolgeIkliminiGuncelle]);

  const analizCalistir = useCallback(
    async (parsel: ParselDto, toprak: ToprakAnaliziDto) => {
      const istek = ++analizIstegi.current;
      setSonuc(null);
      setAnalizHatasi(null);
      setYukleniyor(true);
      setKaydedildiMesaji(null);
      try {
        const iklim = await bolgeIkliminiGuncelle(
          parsel.merkezEnlem,
          parsel.merkezBoylam
        );
        if (istek !== analizIstegi.current) return;
        const degerlendirme = await AnalizService.degerlendir(
          parsel,
          toprak,
          iklim,
          urunKriterleri
        );
        if (istek === analizIstegi.current) setSonuc(degerlendirme);
      } catch (error) {
        if (istek === analizIstegi.current) {
          setAnalizHatasi(error instanceof Error ? error.message : 'Analiz tamamlanamadı.');
        }
      } finally {
        if (istek === analizIstegi.current) setYukleniyor(false);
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

  const parselGuncelle = useCallback((guncelleme: Partial<ParselDto>) => {
    const koyMahalle = guncelleme.koyMahalle;
    if (koyMahalle && !aktifPoligon) {
      const bolge = LAPSEKI_BOLGELERI.find((yer) => yer.ad === koyMahalle) ?? LAPSEKI_BOLGELERI[0];
      setAktifParsel((prev) => ({
        ...prev,
        ...guncelleme,
        merkezEnlem: bolge.enlem,
        merkezBoylam: bolge.boylam,
      }));
      bolgeSec({ ...bolge, ad: koyMahalle });
    } else {
      setAktifParsel((prev) => ({ ...prev, ...guncelleme }));
      if (koyMahalle) setSeciliBolge(koyMahalle);
    }
    analiziTemizle();
    setKaydedildiMesaji(null);
  }, [aktifPoligon, analiziTemizle, bolgeSec]);

  const kayitliParselAcik = aktifParsel.id != null || aktifParsel.ornekMi === true;

  const cizimTamamlandi = useCallback(
    (cizim: HaritaCizimSonucu) => {
      const noktalar = parselPoligonuCoz(cizim.poligonKoordinatJson);
      setCizimIstegiTetik(0);
      setAktifPoligon(noktalar);
      setSeciliBolge(cizim.koyMahalle);
      analiziTemizle();
      setKaydedildiMesaji(null);
      if (kayitliParselAcik) setAktifToprak({ tahlilYok: true });

      setAktifParsel((prev) => ({
        ...(kayitliParselAcik ? {} : prev),
        parselAdi:
          prev.parselAdi && !kayitliParselAcik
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
    [analiziTemizle, bolgeIkliminiGuncelle, kayitliParselAcik]
  );

  const cizimTemizlendi = useCallback(() => {
    setAktifPoligon(null);
    analiziTemizle();
    setKaydedildiMesaji(null);
    if (kayitliParselAcik) setAktifToprak({ tahlilYok: true });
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
    bolgeSec(merkezBolge);
  }, [analiziTemizle, bolgeSec, kayitliParselAcik, seciliBolge]);

  const parselSec = useCallback(
    (parsel: ParselDto) => {
      const poligon = parselPoligonuCoz(parsel.poligonKoordinatJson);
      const toprakVerisi: ToprakAnaliziDto = parsel.toprak ?? {
        phDegeri: null,
        organikMaddeYuzdesi: null,
        toprakTeksturu: null,
        tahlilYok: true,
      };

      setCizimIstegiTetik(0);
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

  const tarlaKaydet = useCallback(async (parsel = aktifParsel, toprak = aktifToprak) => {
    if (aktifParsel.ornekMi) return;
    const kaydedilecek: ParselDto = {
      ...parsel,
      toprak,
      ornekMi: false,
    };

    let kayit: ParselDto;
    try {
      kayit = await ParselService.kaydet(kaydedilecek);
    } catch (error) {
      setKaydedildiMesaji(error instanceof Error ? error.message : 'Tarla kaydedilemedi.');
      return false;
    }
    setAktifParsel(kayit);
    setKayitliParseller((prev) => [
      kayit,
      ...prev.filter((item) => item.id !== kayit.id),
    ]);
    setKaydedildiMesaji(
      'Tarlanız "Kayıtlı Tarlalarım" listesine başarıyla eklendi.'
    );
    return true;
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

  const takvimKaydet = useCallback(async (id:number, veri:NonNullable<ParselDto['takvim']>) => {
    const takvim = await ParselService.takvimKaydet(id,veri);
    const uygula=(p:ParselDto)=>p.id===id && (p.takvim?.surum??0)<takvim.surum ? {...p,takvim} : p;
    setKayitliParseller(prev=>prev.map(uygula));
    setAktifParsel(uygula);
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
    aktifParsel,
    kayitliParselAcik,
    parselGuncelle,
    aktifToprak,
    setAktifToprak,
    aktifPoligon,
    aktifIklim,
    iklimYukleniyor,
    odakKonum,
    cizimIstegiTetik,
    setCizimIstegiTetik,
    sonuc,
    analizHatasi,
    analiziTemizle,
    yukleniyor,
    kaydedildiMesaji,
    parselListesiniTemizle,
    parselleriYenile,
    analizCalistir,
    bolgeSec,
    cizimTamamlandi,
    cizimTemizlendi,
    parselSec,
    tarlaKaydet,
    parselSil,
    takvimKaydet,
    parselIncelemeGuncelle,
  };
}
