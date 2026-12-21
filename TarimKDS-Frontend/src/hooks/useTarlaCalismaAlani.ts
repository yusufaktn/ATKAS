// ATKAS_TOPRAK_V8
// ATKAS_GUVENILIR_PILOT_V2
// ATKAS_CBS_V1
import { useCallback, useEffect, useState } from 'react';
import {
  LAPSEKI_BOLGELERI,
  LAPSEKI_URUN_KRITERLERI,
} from '../data/lapsekiVerileri.ts';
import { VARSAYILAN_LAPSEKI_IKLIMI } from '../engine/uygunlukMotoru.ts';
import {
  AnalizService,
  IklimService,
  ParselService,
  ZiraatService,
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

export function useTarlaCalismaAlani() {
  const baslangicParsel: ParselDto = { parselAdi:'', koyMahalle:'Lapseki Merkez', merkezEnlem:40.3442, merkezBoylam:26.6856, poligonKoordinatJson:'[]' };
  const [kayitliParseller, setKayitliParseller] = useState<ParselDto[]>([]);
  const [yetkiliParseller, setYetkiliParseller] = useState<ParselDto[]>([]);
  const [urunKriterleri, setUrunKriterleri] = useState<UrunKriteriDto[]>(
    LAPSEKI_URUN_KRITERLERI
  );
  const [seciliBolge, setSeciliBolge] = useState<string>('Lapseki Merkez');
  const [aktifParsel, setAktifParsel] = useState<ParselDto>(baslangicParsel);
  const [aktifToprak, setAktifToprak] = useState<ToprakAnaliziDto>(
    { phDegeri:null, organikMaddeYuzdesi:null, toprakTeksturu:null, tahlilYok:true }
  );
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
  const [yukleniyor, setYukleniyor] = useState(false);
  const [kaydedildiMesaji, setKaydedildiMesaji] = useState<string | null>(null);

  const bolgeIkliminiGuncelle = useCallback(
    async (enlem: number, boylam: number) => {
      setIklimYukleniyor(true);
      try {
        const yeniIklim = await IklimService.getir(enlem, boylam);
        setAktifIklim(yeniIklim);
        return yeniIklim;
      } finally {
        setIklimYukleniyor(false);
      }
    },
    []
  );

  useEffect(() => {
    AnalizService.urunKriterleriniGetir().then((liste) => {
      if (liste.length > 0) setUrunKriterleri(liste);
    });
    void bolgeIkliminiGuncelle(
      baslangicParsel.merkezEnlem,
      baslangicParsel.merkezBoylam
    );
  }, [baslangicParsel.merkezEnlem, baslangicParsel.merkezBoylam, bolgeIkliminiGuncelle]);

  const yetkiliParselleriYenile = useCallback(() => {
    ZiraatService.parselleriGetir()
      .then((liste) => {
        setYetkiliParseller(liste.filter(p=>!p.ornekMi));
      })
      .catch(() => {
        // Yetki veya ağ hatasında mevcut listeyle devam et
      });
  }, []);

  const kayitlariYenile = useCallback((eposta: string | null) => {
    let aktif=true;
    setKayitliParseller([]); setYetkiliParseller([]);
    setAktifParsel({parselAdi:'',koyMahalle:'Lapseki Merkez',merkezEnlem:40.3442,merkezBoylam:26.6856,poligonKoordinatJson:'[]'});
    setAktifPoligon(null); setSonuc(null); setKaydedildiMesaji(null);
    setAktifToprak({phDegeri:null,organikMaddeYuzdesi:null,toprakTeksturu:null,tahlilYok:true});
    if(eposta) ParselService.listele().then(l=>{if(aktif)setKayitliParseller(l.filter(p=>p.sahipEposta?.toLowerCase()===eposta.toLowerCase()));}).catch(()=>{if(aktif)setKayitliParseller([]);});
    return ()=>{aktif=false;};
  },[]);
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
      setAktifToprak({phDegeri:null,organikMaddeYuzdesi:null,toprakTeksturu:null,tahlilYok:true});
      setSeciliBolge(cizim.koyMahalle);
      setSonuc(null);
      setKaydedildiMesaji(null);

      setAktifParsel((prev) => ({
        ...prev,
        id: undefined, kullanim8:undefined,
        araziDurumu: undefined, sulamaDurumu: undefined, ekiliUrun: undefined, ekiliYil: undefined, gecmisUrun: undefined, toprak: undefined,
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
      parselAdi:
        aktifParsel.parselAdi.trim() ||
        `${aktifParsel.koyMahalle || 'Lapseki'} Tarlam`,
      toprak: aktifToprak,
      ornekMi: false,
    };

    const kayit = await ParselService.kaydet(kaydedilecek);
    setAktifParsel(kayit);
    setKayitliParseller((prev) => [
      kayit,
      ...prev.filter((item) => item.id !== kayit.id),
    ]);
    setKaydedildiMesaji(
      'Tarlanız "Kayıtlı Tarlalarım" listesine eklendi. Taslak ibaresi, arazi niteliğinin doğrulanmadığını belirtir.'
    );
  }, [aktifParsel, aktifToprak]);

  const kosulKaydet8 = async(p:ParselDto,t:ToprakAnaliziDto,save:boolean)=>{
    let g:ParselDto={...p,toprak:t};
    if(save){
      if(typeof p.id!=='number'||p.id!==aktifParsel.id)throw Error('Önce kayıtlı tarlayı seçin.');
      g=await ParselService.kaydet(g);
      if(g.id!==p.id||g.toprak?.ecDegeri!== (t.ecDegeri??null)||g.toprak?.phDegeri!=t.phDegeri||g.sulamaDurumu!==(p.sulamaDurumu||'bilinmiyor')||(g.ekiliUrun||'')!==(p.ekiliUrun||'').trim())throw Error('Kaydı doğrulayamadım. Tarlayı tekrar açıp kontrol edin.');
      setKayitliParseller(l=>[g,...l.filter(x=>x.id!==g.id)]);
    }
    setAktifParsel(g);setAktifToprak(g.toprak??t);setSonuc(null);
    try{await analizCalistir(g,g.toprak??t)}catch{throw Error((save?'Tarla kaydedildi. ':'')+'Güncel analiz alınamadı. Yerel ön inceleme gösteriliyor.')}
  };
  const parselSil = useCallback(async (id: number) => {
    try { await ParselService.sil(id); } catch(e) { window.alert(e instanceof Error ? e.message : 'Tarla silinemedi.'); return; }
    setKayitliParseller((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const parselIncelemeGuncelle = useCallback((guncelParsel: ParselDto) => {
    setYetkiliParseller(prev=>prev.map(p=>p.id===guncelParsel.id?guncelParsel:p));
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
    yetkiliParselleriYenile,
    yetkiliParseller,
    kayitlariYenile,
    analizCalistir,
    bolgeSec,
    cizimTamamlandi,
    cizimTemizlendi,
    parselSec,
    tarlaKaydet,
    kosulKaydet8,
    parselSil,
    parselIncelemeGuncelle,
  };
}
