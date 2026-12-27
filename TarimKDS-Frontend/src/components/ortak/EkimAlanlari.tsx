import { UretimSecimi } from './UretimSecimi.tsx';
import { takip } from '../../engine/tarlaIkizi.ts';
import type { ToprakAnaliziDto } from '../../types/tarim.ts';
import { buAy, ayAdi } from '../../engine/ekimPlani.ts';

export function EkimAlanlari({toprak,degistir}: {
  toprak: ToprakAnaliziDto;
  degistir: (v:Partial<ToprakAnaliziDto>) => void;
}) {
  const bas = buAy();
  const donem = toprak.ekimDonemi || '';
  const stil = 'mt-1 block w-full rounded-lg border border-stone-300 bg-white p-2';
  return <div className="mb-4 space-y-3 text-sm">
    <UretimSecimi toprak={toprak} degistir={degistir}/>
    <label className="block font-semibold">Arazi kullanımı
      <select className={stil} value={toprak.araziKullanimi??''}
        onChange={e=>degistir({araziKullanimi:(e.target.value||null) as ToprakAnaliziDto['araziKullanimi']})}>
        <option value="">Ürün geçmişinden belirle</option>
        <option value="tarla">Tarla · tahıl, yem veya sebze</option>
        <option value="bahce">Meyve bahçesi / bağ</option>
        {!takip(toprak) && <><option value="nadas">Nadas</option>
        <option value="diger">Tarım dışı</option></>}
      </select>
    </label>
    {!takip(toprak) && <label className="block font-semibold">Planlanan ekim veya dikim
      <select className={stil} value={donem} onChange={e=>degistir({ekimDonemi:e.target.value||null})}>
        <option value="">Güncel ay · {ayAdi(bas)}</option>
        {donem && donem<bas && <option value={donem}>{ayAdi(donem)} geçti · güncel ay kullanılır</option>}
        {Array.from({length:24},(_,i)=>{
          const [y,m]=bas.split('-').map(Number);
          const tarih=new Date(Date.UTC(y,m-1+i,1)).toISOString().slice(0,7);
          return <option key={tarih} value={tarih}>{ayAdi(tarih)}</option>;
        })}
      </select>
    </label>}
  </div>;
}
