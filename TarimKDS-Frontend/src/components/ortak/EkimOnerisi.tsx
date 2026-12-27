import {TarlaKatalogu} from './TarlaKatalogu.tsx';
import { createContext, useContext, useState, type ReactNode } from 'react';
import type { ParselDto, DegerlendirmeYanitiDto } from '../../types/tarim.ts';
import { AtkasUyduService } from '../../services/apiServices.ts';
import { day, type Shot } from '../../logic9.ts';
import { ekimPencereleri, uyduKontrol } from '../../engine/ekimPlani.ts';

type Gozlem = { anahtar: string; tarih: string; ndvi: number; kapsama: number };
type Satir = {date: string; values: {NDVI?: number}; coverage: number; quality?: {NDVI?: {coverage: number}}};
const Gozlemler = createContext<{son?:Gozlem; kaydet:(g:Gozlem)=>void}>({kaydet:()=>{}});

export function EkimGozlemleri({children}:{children:ReactNode}) {
  const [son,kaydet] = useState<Gozlem>();
  return <Gozlemler.Provider value={{son,kaydet}}>{children}</Gozlemler.Provider>;
}

export function useEkimGozlemi(p: ParselDto) {
  const {son,kaydet} = useContext(Gozlemler);
  const anahtar = JSON.stringify([p.sahipEposta,p.id,p.poligonKoordinatJson]);
  const gozlem = p.id && son?.anahtar===anahtar ? son : undefined;
  function ekle(s: Shot) {
    if(p.id) kaydet({anahtar,tarih:s.date.slice(0,10),ndvi:s.avg,kapsama:s.cover});
  }
  function aktar(rows: Satir[]) {
    const r = rows.filter(v=>Number.isFinite(v.values.NDVI)).sort((a,b)=>b.date.localeCompare(a.date))[0];
    if (!r) return false;
    ekle({date:r.date,avg:r.values.NDVI!,cover:r.quality?.NDVI?.coverage??r.coverage,image:''});
    return true;
  }
  return {gozlem,ekle,aktar};
}

export function EkimOnerisi({parsel,sonuc}:{parsel:ParselDto;sonuc:DegerlendirmeYanitiDto}) {
  const {gozlem,aktar}=useEkimGozlemi(parsel);
  const [bekle,setBekle]=useState(false);
  const [hata,setHata]=useState('');
  const plan=sonuc.plan;
  if(!plan)return null;
  const kontrol=gozlem && uyduKontrol(gozlem,day(),plan.bahce);
  const takvim = !plan.bahce && plan.hedef ? ekimPencereleri(
    sonuc.sonuclar.filter(s=>!s.ekimKisiti).map(s=>s.urunAdi),plan.hedef
  ) : [];
  async function sorgula() {
    setBekle(true);
    setHata('');
    try {
      const veri=await AtkasUyduService.analiz({id:parsel.id,sensor:'s2',start:day(-29),end:day(1),onay:true});
      if(!aktar(veri.rows))setHata('Kullanılabilir NDVI gözlemi yok. Araziyi yerinde kontrol edin.');
    } catch(e) {setHata(e instanceof Error?e.message:'Görüntü alınamadı.')}
    finally {setBekle(false);}
  }
  return <div className="my-4 space-y-2 rounded-2xl border border-[#cbded3] bg-[#f3faf5] p-4 text-sm text-[#264638]">
    <div className="font-semibold">Lapseki · {plan.donem}</div>
    <div className="text-lg font-bold" role="status">
      {kontrol?.dur ? 'Ekim kararını saha kontrolüne kadar bekletin' :
       !plan.ilkAday ? 'Önce koşulları doğrulayın' :
        (plan.bekle ? 'Planlama adayı' : 'İlk incelenecek aday')+' · '+plan.ilkAday}
    </div>
    {plan.ilkAday && !kontrol?.dur && <div>{sonuc.sonuclar[0]?.gerekceler.slice(0,2).join(' ')}</div>}
    <div>{plan.aciklama}</div>
    <TarlaKatalogu parsel={parsel} toprak={parsel.toprak??{}} sonuc={sonuc}/>
    {takvim.length>0 && <details className="rounded-xl bg-white p-3">
      <summary className="cursor-pointer font-semibold">Önümüzdeki 12 ayın ekim seçenekleri</summary>
      <div className="my-2 text-xs">Açık alanda yaklaşık ekim ve fide dikim ayları. Hasatla çakışan dönemleri eleyin.</div>
      {takvim.map(ay=><div className="grid grid-cols-[6rem_1fr] gap-2 border-t border-stone-100 py-2 text-xs" key={ay.donem}>
        <b>{ay.donem}</b><span>{ay.urunler.join(', ')}</span>
      </div>)}
    </details>}
    <div className="border-t border-[#cbded3] pt-2">
      {gozlem && kontrol ? <>
        <b>Sentinel-2 · {gozlem.tarih} · NDVI {gozlem.ndvi.toFixed(2)} · %{gozlem.kapsama} kapsama</b>
        <div>{kontrol.mesaj}</div>
      </> : 'Uydu kontrolü yapılmadı. Ürün geçmişi için tarla beyanı kullanılır.'}
      {parsel.id && !parsel.ornekMi ? <div className="mt-2">
        <div className="text-xs">Sorgulamada kayıtlı tarla sınırı Earth Engine’e gönderilir. Son 30 günün yeşilliği ürün türünü doğrulamaz.</div>
        <button type="button" className="mt-2 rounded-lg border border-green-800 bg-white px-3 py-2 font-semibold"
          disabled={bekle} onClick={()=>void sorgula()}>{bekle?'Görüntü aranıyor…':'Onayla ve uyduyla kontrol et'}</button>
      </div> : <div>Uydu kontrolü için tarlayı kaydedin.</div>}
      {hata && <div role="alert" className="text-red-800">{hata}</div>}
    </div>
    <details className="text-xs">
      <summary className="cursor-pointer font-semibold">Bölgesel kaynaklar ve sınırlar</summary>
      <div className="mt-2">Aylar yaklaşık açık alan dönemleridir. Çeşit, toprak tavı, don ve su yeterliliğini ekimden önce kontrol edin. Sıralama kâr tahmini değildir.</div>
      <div className="mt-2 flex flex-wrap gap-3 underline">
        <a href="https://acikerisim.comu.edu.tr/bitstreams/1da1bccb-c3ee-45f3-8033-3ee886607ff3/download#page=47" target="_blank" rel="noreferrer">ÇOMÜ · Lapseki</a>
        <a href="https://koyumuz.com.tr/ilce/canakkale/lapseki" target="_blank" rel="noreferrer">İlçe üretim tablosu</a>
        <a href="https://arastirma.tarimorman.gov.tr/koyunculuk/Menu/79/Bitkisel-Uretim" target="_blank" rel="noreferrer">Tahıl ve yem bitkileri</a>
        <a href="https://arastirma.tarimorman.gov.tr/ttae/Sayfalar/Detay.aspx?SayfaId=56" target="_blank" rel="noreferrer">Ayçiçeği</a>
        <a href="https://www.tarimorman.gov.tr/TAGEM/Belgeler/yayin/Tu%CC%88rkiyede%20Sulanan%20Bitkilerin%20Bitki%20Su%20Tu%CC%88ketimleri.pdf#page=46" target="_blank" rel="noreferrer">TAGEM · Marmara</a>
      </div>
    </details>
  </div>;
}
