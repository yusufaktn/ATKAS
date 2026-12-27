import {createContext,lazy,Suspense,useContext,useState,type ReactNode} from 'react';
import type {ParselDto,ToprakAnaliziDto,DegerlendirmeYanitiDto} from '../../types/tarim.ts';
import {takip} from '../../engine/tarlaIkizi.ts';

const KatalogIcerigi=lazy(()=>import('./TarlaKatalogIcerigi.tsx'));
type Secim={anahtar:string;urun:string};
const Onizleme=createContext<{secim?:Secim;sec:(v:Secim)=>void}>({sec:()=>{}});

export function KatalogOnizlemesi({children}:{children:ReactNode}){
  const [secim,sec]=useState<Secim>();
  return <Onizleme.Provider value={{secim,sec}}>{children}</Onizleme.Provider>;
}

type Props={parsel:ParselDto;toprak:ToprakAnaliziDto;sonuc?:DegerlendirmeYanitiDto};
export function TarlaKatalogu({parsel,toprak,sonuc}:Props){
  const {secim,sec}=useContext(Onizleme);
  const ekili=takip(toprak)?toprak.ekiliUrun?.trim():'';
  const adaylar=sonuc?.sonuclar.filter(x=>!x.ekimKisiti && x.tasfiyeDurumu!=='Düşük').map(x=>x.urunAdi)??[];
  const anahtar=JSON.stringify([parsel.sahipEposta,parsel.id,parsel.poligonKoordinatJson,
    toprak.ekimDonemi,toprak.araziKullanimi,toprak.sulanabilir]);
  const plan=secim?.anahtar===anahtar && adaylar.includes(secim.urun)?secim.urun:'';
  const urun=ekili||plan;
  if(!ekili && (!adaylar.length || takip(toprak)))return null;
  return <>
    {!ekili&&<label className="my-3 block rounded-xl border border-green-200 bg-white p-3 text-sm font-bold text-green-950">
      Ekmeyi düşündüğünüz ürün
      <select className="mt-2 block w-full rounded-lg border border-green-800 bg-white p-2" value={plan}
        onChange={e=>sec({anahtar,urun:e.target.value})}>
        <option value="">Önerilerden ürün seçin</option>
        {adaylar.map(ad=><option key={ad} value={ad}>{ad}</option>)}
      </select>
      <small className="mt-1 block font-normal">Seçim kataloğu önizler. Ekim yaptığınızda ürünü ve tarihi tarla bilgilerine kaydedin.</small>
    </label>}
    {urun&&<Suspense fallback={<p role="status">Ürün kataloğu açılıyor…</p>}>
      <KatalogIcerigi key={JSON.stringify([anahtar,urun,!!ekili,toprak.ekimTarihi])}
        urun={urun} plan={!ekili} toprak={toprak}/>
    </Suspense>}
  </>;
}
