import { Sprout, Wheat } from 'lucide-react';
import type { ToprakAnaliziDto as Toprak } from '../../types/tarim.ts';
import { ATKAS_URUN_ADLARI } from '../../engine/atkasOnDegerlendirme.ts';
import { amacSec, bugun, ekimHatasi, gozlemSifirla, ilce, takip } from '../../engine/tarlaIkizi.ts';

export const urunler = [...new Set([...ATKAS_URUN_ADLARI, ...Object.keys(ilce), 'Mısır (danelik)', 'Kuru fasulye', 'Kuru soğan','Marul','Bezelye','Ispanak'])].sort((a,b)=>a.localeCompare(b,'tr'));
const stil = 'mt-1 block min-h-11 min-w-0 w-full rounded-lg border border-stone-300 bg-white p-2 font-normal';
export const saglik = {iyi:'İyi', belirti:'Belirti var', zayif:'Zayıf'};
export const risk = {dusuk:'Düşük', orta:'Orta', yuksek:'Yüksek'};

export function UretimSecimi({toprak:t, degistir}:{
  toprak:Toprak; degistir:(x:Partial<Toprak>)=>void;
}) {
  const ekili = takip(t);
  const hata = ekimHatasi(t);
  const secim = (amac:'ekili'|'oneri', ad:string, bilgi:string) => {
    const aktif = amac === 'ekili' ? ekili : t.uretimAmaci === amac;
    const Icon = amac === 'ekili' ? Wheat : Sprout;
    return <button type="button" aria-pressed={aktif} onClick={()=>degistir(amacSec(t,amac))}
      className={'flex w-full items-center gap-3 rounded-xl border p-3 text-left '+(aktif?'border-green-800 bg-green-50 text-green-950':'border-stone-200 bg-white hover:bg-stone-50')}>
      <Icon className="shrink-0 text-green-800" size={21}/>
      <span className="grow"><strong className="block">{ad}</strong><span className="text-xs text-stone-600">{bilgi}</span></span>
      <span className={'size-4 shrink-0 rounded-full '+(aktif?'border-[5px] border-green-800':'border border-stone-400')}/>
    </button>;
  };
  function gozlem(x:Partial<Toprak>) {
    const yeni = {...t,...x};
    degistir({...x,gozlemTarihi:yeni.bitkiSagligi || yeni.hastalikRiski ? t.gozlemTarihi || bugun() : null});
  }
  return <fieldset className="mb-4 min-w-0 space-y-2 text-sm">
    <legend className="font-bold text-green-950">Tarlanızda şu an ürün var mı?</legend>
    {secim('oneri','Ürün önerisi istiyorum','Ne ekeceğime arazi ve ekim ayına göre karar vereceğim.')}
    {secim('ekili','Ürün ekili','Mevcut ürünün gelişimini ve üretimini takip edeceğim.')}
    {ekili && <div className="space-y-3 rounded-xl border border-green-100 bg-white p-3">
      <label className="block font-semibold">Ekili ürün
        <input className={stil} list="ikiz-urunler" required maxLength={100} placeholder="Ürün yazın veya seçin"
          value={t.ekiliUrun??''} onChange={e=>degistir({...amacSec(t,'ekili'),ekiliUrun:e.target.value,
            beklenenVerim:null,...gozlemSifirla})}/>
      </label>
      <datalist id="ikiz-urunler">{urunler.map(ad=><option key={ad} value={ad}/>)}</datalist>
      <label className="block font-semibold">Ekim veya dikim tarihi
        <input type="date" required min="1000-01-01" max={bugun()} className={stil} value={t.ekimTarihi??''}
          onChange={e=>degistir({...amacSec(t,'ekili'),ekimTarihi:e.target.value||null,
            ekiliYil:e.target.value ? Number(e.target.value.slice(0,4)) : null})}/>
      </label>
      {!t.uretimAmaci && <p className="text-xs">Önceki kayıtta {t.ekiliYil ? 'yalnızca '+t.ekiliYil+' yılı var' : 'tarih yok'}. Dönem hesabı için tam tarihi girin.</p>}
      <label className="block font-semibold">Beklediğiniz verim (kg/da)
        <input type="number" inputMode="decimal" min="0" max="1000000" step="any" className={stil}
          placeholder="İsteğe bağlı" value={t.beklenenVerim??''}
          onChange={e=>degistir({...amacSec(t,'ekili'),beklenenVerim:e.target.value ? e.target.valueAsNumber : null})}/>
      </label>
      <details open={!!(t.bitkiSagligi || t.hastalikRiski)}>
        <summary className="cursor-pointer font-bold text-green-900">Sağlık ve risk gözlemi ekle</summary>
        <p className="my-2 text-xs">Kendi gözleminizi ve varsa uzmanınızın risk değerlendirmesini yazın. Bilmediğiniz alanları boş bırakın.</p>
        <label className="block">Bitki sağlığı<select className={stil} value={t.bitkiSagligi??''}
          onChange={e=>gozlem({...amacSec(t,'ekili'),bitkiSagligi:(e.target.value||null) as Toprak['bitkiSagligi']})}>
          <option value="">Gözlem yok</option>{Object.entries(saglik).map(([k,v])=><option key={k} value={k}>{v}</option>)}
        </select></label>
        <label className="mt-2 block">Hastalık riski<select className={stil} value={t.hastalikRiski??''}
          onChange={e=>gozlem({...amacSec(t,'ekili'),hastalikRiski:(e.target.value||null) as Toprak['hastalikRiski']})}>
          <option value="">Değerlendirilmedi</option>{Object.entries(risk).map(([k,v])=><option key={k} value={k}>{v}</option>)}
        </select></label>
        {(t.bitkiSagligi || t.hastalikRiski) && <label className="mt-2 block">Gözlem tarihi
          <input className={stil} type="date" min={t.ekimTarihi??undefined} max={bugun()} value={t.gozlemTarihi??''}
            onChange={e=>degistir({gozlemTarihi:e.target.value||null})}/>
        </label>}
      </details>
      {hata && <p role="status" className="text-xs font-semibold text-amber-900">{hata}</p>}
    </div>}
  </fieldset>;
}
