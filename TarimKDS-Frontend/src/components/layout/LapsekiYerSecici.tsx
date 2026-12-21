import { useEffect, useState } from 'react';
import type { LapsekiBolge } from '../../types/tarim.ts';
const adlar = ['Lapseki Merkez','Çardak','Umurbey','Cumhuriyet','Dalyan','Gazi Süleyman Paşa','Gaziyakupbey','Tekke','Umurbey Merkez','Adatepe','Akçaalan','Alpagut','Balcılar','Beybaş','Beyçayırı','Beypınarı','Çamyurt','Çataltepe','Çavuşköy','Dereköy','Dişbudak','Doğandere','Dumanlı','Ecialan','Gökköy','Güreci','Hacıgelen','Hacıömerler','Harmancık','İlyasköy','Kangırlı','Karamusalar','Karaömerler','Kemiklialan','Kırcalar','Kızıldam','Kocabaşlar','Kocaveli','Mecidiye','Nusretiye','Şahinli','Şevketiye','Sındal','Subaşı','Suluca','Taştepe','Üçpınar','Yaylalar','Yenice'];
const norm = (s:string) => s.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/ı/g,'i').replace(/[^a-z0-9]/g,'');
export function LapsekiYerSecici({onBolgeSec,seciliBolge}:{onBolgeSec:(b:LapsekiBolge)=>void;seciliBolge:string}) {
  const [yerler,setYerler] = useState<LapsekiBolge[]>([]);
  const [arama,setArama] = useState('');
  const [secim,setSecim] = useState('');
  const [durum,setDurum] = useState('Konumlar yükleniyor…');
  useEffect(()=>{let aktif=true; fetch('/api/atkas-cbs').then(r=>{if(!r.ok)throw Error();return r.json();}).then(d=>{if(aktif){setYerler(Array.isArray(d.yerler)?d.yerler:[]);setDurum('');}}).catch(()=>{if(aktif)setDurum('Konum verisi alınamadı.');});return()=>{aktif=false;};},[]);
  const filtre = norm(arama).replace(/^lapseki/,'');
  const liste = adlar.filter(a=>norm(a).includes(filtre));
  function git(ad:string) {setSecim(ad);const yer=yerler.find(y=>norm(y.ad)===norm(ad));if(!yer){setDurum('Bu yerleşimin doğrulanmış harita konumu bulunmuyor.');return;}setDurum('');onBolgeSec(yer);}
  return <div className="flex min-w-0 w-full flex-wrap items-center gap-1 text-xs"><input aria-label="Lapseki köyü ara" className="min-w-0 w-28 rounded-lg border bg-white px-2 py-2" placeholder="Köy / belde ara" value={arama} onChange={e=>{setArama(e.target.value);setSecim('');}} onKeyDown={e=>{if(e.key==='Enter'&&liste.length===1){e.preventDefault();git(liste[0]);}}}/><select aria-label="Yerleşim seç" value={secim} onChange={e=>git(e.target.value)} className="min-w-0 flex-1 rounded-lg border bg-white px-2 py-2"><option value="">{seciliBolge || 'Yerleşim seç'}</option>{liste.map(a=><option key={a} value={a}>{a}{yerler.some(y=>norm(y.ad)===norm(a))?'':' (konum yok)'}</option>)}</select>{durum&&<span role="status" className="w-full text-[#9E2A1F]">{durum}</span>}</div>;
}
