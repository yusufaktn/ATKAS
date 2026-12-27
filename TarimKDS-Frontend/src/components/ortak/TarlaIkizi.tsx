import { Fingerprint } from 'lucide-react';
import type { ParselDto, ToprakAnaliziDto } from '../../types/tarim.ts';
import { ikizHesapla, takip, tarlaKodu } from '../../engine/tarlaIkizi.ts';
import { risk, saglik } from './UretimSecimi.tsx';

const sayi = (n:number) => n.toLocaleString('tr-TR',{maximumFractionDigits:2});
const tarih = (s:string) => s.split('-').reverse().join('.');
function satir(ad:string, deger:string) {
  return <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 py-1">
    <dt className="text-stone-600">{ad}</dt>
    <dd className="max-w-full font-bold text-green-950 [overflow-wrap:anywhere]">{deger}</dd>
  </div>;
}
export function TarlaIkizi({parsel:p,toprak:t}:{parsel:ParselDto;toprak:ToprakAnaliziDto}) {
  const h = ikizHesapla(t,p.alanDekar);
  const ekili = takip(t);
  const olcum = !t.tahlilYok && (t.phDegeri!=null || t.ecDegeri!=null || t.organikMaddeYuzdesi!=null);
  return <div className="@container my-3 overflow-hidden rounded-2xl border border-[#cfdccc] bg-white text-[13px] leading-5" aria-label="Tarla dijital ikizi">
    <div className="flex items-center gap-3 bg-[#153e31] px-4 py-3 text-white">
      <Fingerprint className="shrink-0 text-[#e4d598]" size={28}/>
      <div className="min-w-0"><div className="text-[11px] font-bold tracking-wide text-[#e4d598]">TARLA DİJİTAL İKİZİ · {p.ornekMi?'ÖRNEK':tarlaKodu(p.id)}</div>
        <div className="text-lg font-bold [overflow-wrap:anywhere]">{p.parselAdi || 'Yeni tarla'}</div></div>
    </div>
    <div className="grid gap-3 p-3 @2xl:grid-cols-2 @4xl:grid-cols-3">
      <div className="min-w-0">
        <strong className="text-green-800">Harita ve ölçümler</strong>
        <dl>{satir('Konum',p.koyMahalle ? (p.koyMahalle.startsWith('Lapseki') ? p.koyMahalle : 'Lapseki / '+p.koyMahalle) : 'Konum belirtilmedi')}
          {satir('Alan · harita',p.alanDekar ? p.alanDekar.toLocaleString('tr-TR',{maximumFractionDigits:4})+' da' : 'Alan yok')}
          {olcum && t.phDegeri!=null && satir('Toprak pH',sayi(t.phDegeri))}
          {olcum && t.organikMaddeYuzdesi!=null && satir('Organik madde','%'+sayi(t.organikMaddeYuzdesi))}
          {olcum && t.ecDegeri!=null && satir('EC',sayi(t.ecDegeri)+' dS/m')}
        </dl>
        <div className="text-xs text-stone-500">{olcum?'Girilen tahlil değerleri':'Toprak ölçümü girilmedi.'}</div>
      </div>
      <div className="min-w-0">
        <strong className="text-green-800">Çiftçi beyanı {t.gozlemTarihi?'· Gözlem '+tarih(t.gozlemTarihi):''}</strong>
        <dl>{satir('Ekili ürün',t.ekiliUrun || (t.uretimAmaci==='oneri'?'Ekim planlanıyor':'Belirtilmedi'))}
          {ekili && satir('Ekim / dikim',t.ekimTarihi ? tarih(t.ekimTarihi) : t.ekiliYil ? 'Yalnızca yıl · '+t.ekiliYil : 'Tarih yok')}
          {!ekili && t.ekimDonemi && satir('Planlanan ay',tarih(t.ekimDonemi))}
          {satir('Sulama',t.sulanabilir==null?'Belirtilmedi':t.sulanabilir?'Sulanabilir':'Kuru tarım')}
          {ekili && satir('Bitki sağlığı',t.bitkiSagligi?saglik[t.bitkiSagligi]:'Gözlem yok')}
          {ekili && satir('Hastalık riski',t.hastalikRiski?risk[t.hastalikRiski]:'Değerlendirilmedi')}
        </dl>
      </div>
      <div className="min-w-0 rounded-xl bg-[#f6f6e9] p-3 @2xl:col-span-2 @4xl:col-span-1">
        <strong className="text-[#785219]">{ekili?'Tahmin ve hesaplama':'Ürün planlama'}</strong>
        {!ekili ? <div>Ürün seçip ekim tarihini girdiğinizde gelişim takibi açılır.</div> :
        !h ? <div>Gelişim hesabı için ürün ve ekim tarihini tamamlayın.</div> : <>
          <dl>{satir('Ekimden beri',sayi(h.gun)+' gün')}
            {satir('Gelişim dönemi',h.evre || 'Takvim yok')}
            {satir('Beklenen verim',h.verim ? sayi(h.verim)+' kg/da' : 'Girilmedi')}
            {satir('Tahmini toplam üretim',h.uretim ? sayi(h.uretim)+' kg' : '—')}
          </dl>
          {h.verim && <div className="text-xs text-stone-600">Verim beklentiniz × haritadaki tam alan</div>}
          {h.toplam && <div className="mt-2 text-xs text-stone-600"><a href="https://www.fao.org/4/x0490e/x0490e0b.htm" target="_blank" rel="noreferrer" className="underline">FAO 56 · Tablo 11</a> · {h.toplam} günlük örnek takvim. Hava ve çeşide göre dönem değişebilir.</div>}
          {h.ortalama!=null && <div className="mt-2 border-t border-stone-300 pt-2 text-xs">
            <a href="https://koyumuz.com.tr/ilce/canakkale/lapseki" target="_blank" rel="noreferrer" className="font-bold underline">Lapseki 2025 · TÜİK ilçe ortalaması</a>
            <div className="my-1">{sayi(h.ortalama)} kg/da {h.ilceUretim && '· Bu alanda yaklaşık '+sayi(h.ilceUretim)+' kg'}</div>
            Yalnızca karşılaştırma içindir. Parselin gerçek verimi farklı olabilir.
          </div>}
        </>}
      </div>
    </div>
  </div>;
}
