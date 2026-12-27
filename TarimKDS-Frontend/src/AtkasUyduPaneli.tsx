import { UyduSaglikHaritasi } from './components/ortak/UyduSaglikHaritasi.tsx';
import type { Izgara } from './components/ortak/uyduHucreleri.ts';
import type {Shot} from './logic9.ts';
import {Geo9,ring} from './Maps9.tsx';
import { useEkimGozlemi } from './components/ortak/EkimOnerisi.tsx';
// ATKAS_PRO_9
// ATKAS_V6_1
import {useState,useEffect,useRef} from 'react';
import type {ParselDto} from './types/tarim.ts';
import {AtkasUyduService} from './services/apiServices.ts';
type Row={date:string;id:string;values:Record<string,number>;coverage:number;pixels:number;quality?:Record<string,{coverage:number;pixels:number}>};
type Result={grids?:Izgara[];name:string;collection:string;scope:string;scale:number;source:string;rows:Row[];notes:string[];image?:string;imageDate?:string};
const sensors=[['s2','Sentinel-2','Bitki gelişimi · NDVI, NDMI, NDRE, EVI, BSI','20 m ortak analiz ızgarası'],['s1','Sentinel-1','Radar · VV / VH','20 m analiz ızgarası'],['s3','Sentinel-3','Yüzey sıcaklığı · SLSTR L2','1 km · bölgesel'],['ls','Landsat 8–9','NDVI ve yüzey sıcaklığı','30 m / termal ~100 m'],['smap','SMAP','Yüzey toprak nemi','9 km ölçüm / 11 km model · bölgesel'],['modis','MODIS Terra','NDVI / EVI · 16 günlük','250 m · bölgesel'],['modist','MODIS Terra','Yüzey sıcaklığı · 8 günlük','1 km · bölgesel']];
const labels:Record<string,string>={NDVI:'Bitki yeşillik indeksi (NDVI)',NDMI:'Bitki su içeriği göstergesi (NDMI)',NDRE:'Kırmızı kenar indeksi (NDRE)',EVI:'Gelişmiş bitki örtüsü indeksi (EVI)',BSI:'Çıplak zemin indeksi (BSI)',VV:'Radar VV (dB)',VH:'Radar VH (dB)',LST_C:'Yüzey sıcaklığı (°C)',LST_belirsizlik_K:'Ölçüm belirsizliği (K)',Nem_m3_m3:'Yüzey toprak nemi (m³/m³)'};
const fmt=(x:number)=>x.toLocaleString('tr-TR',{maximumFractionDigits:3});
const date=(d:string)=>d.slice(0,10).split('-').reverse().join('.');
const box='rounded-2xl border border-[#DCE1D6] bg-white p-4 sm:p-6';const btn='rounded-xl bg-[#1E4620] px-4 py-3 font-bold text-white disabled:opacity-50';
const today=()=>new Date().toISOString().slice(0,10);const before=(days:number)=>new Date(Date.now()-days*86400000).toISOString().slice(0,10);
function explain(k:string,v:number):[string,string]{
 switch(k){
 case 'NDVI':return [v< -1||v>1?'Değer beklenen aralığın dışında':v<.2?'Yeşil örtü zayıf görünüyor':v<=.5?'Yeşillik var, örtü seyrek olabilir':'Yeşil örtü daha yoğun görünüyor','Bu, görüntüdeki ortalama yeşilliktir. Yeni ekimde veya hasattan sonra düşük değer normal olabilir. Bitkiler sıraları kapattıysa seyrek kalan yerleri yürüyerek kontrol edin.']
 case 'NDMI':return ['Bitkideki suyun izi','Değer düşerse yapraklardaki su azalmış olabilir. Açık toprak da sonucu etkiler. Sulamadan önce kök çevresindeki nemi kontrol edin.']
 case 'NDRE':return ['Yaprakların yeşil rengi','Değer düşerse yapraklarda sararma var mı bakın. Olgunlaşma da rengi değiştirir. Azot ihtiyacı bu sayıdan hesaplanamaz.']
 case 'EVI':return ['Bitki örtüsünün gelişimi','Yükseliş daha fazla yeşil örtüyle ilişkili olabilir. Özellikle sık bitkilerde gelişimi izlemeye yarar. Hasat ve biçim sonrası düşüş beklenebilir.']
 case 'BSI':return ['Toprak ne kadar açıkta?','Değer yükselirse daha fazla toprak görünür hale gelmiş olabilir. Sıra aralarını ve boş kalan yerleri kontrol edin.']
 case 'VH':return ['Bitki yapısından dönen radar sinyali','Yaprak ve sapların yapısı değiştikçe sinyal değişebilir. Biçim, yağış ve ekim tarihleriyle karşılaştırın.']
 case 'VV':return ['Yüzeyden dönen radar sinyali','Yağmur ve toprak işleme bu değeri değiştirebilir. Tek başına toprağın ne kadar ıslak olduğunu göstermez.']
 case 'LST_C':return ['Yüzey yaklaşık '+fmt(v)+' °C','Uydu, toprağın ve bitki örtüsünün yüzeyini ölçer. Hava sıcaklığı farklı olabilir. Don kararı için yerel hava tahminini de kontrol edin.']
 case 'LST_belirsizlik_K':return ['Sıcaklık ölçümündeki belirsizlik yaklaşık '+fmt(v)+' °C','Sayı büyüdükçe küçük sıcaklık farklarını yorumlamak zorlaşır. Bu değer kesin hata sınırı vermez.']
 case 'Nem_m3_m3':return [v>=0&&v<=1?'Bölgede 100 litre yüzey toprağında yaklaşık '+fmt(v*100)+' litre su':'Nem değeri beklenen aralığın dışında','Tarlanızdaki köklerin ulaşabildiği su farklı olabilir. Sulama kararı için tarlada nemi kontrol edin.']
 default:return [labels[k]||k,'Bu gösterge için açıklama bulunamadı.']
 }
}
function Reading({k,v,data}:{k:string;v:number;data:Result}){
 if(!Number.isFinite(v))return <p>{labels[k]||k} için ölçüm yok.</p>
 const r=data.rows[0],q=r.quality?.[k]??r;
 const prev=data.rows.find(x=>x.date.slice(0,10)<r.date.slice(0,10)&&Number.isFinite(x.values[k]));
 const [title,body]=explain(k,v);
 const unit=k==='LST_C'?' °C':k==='LST_belirsizlik_K'?' K':k==='Nem_m3_m3'?' m³/m³':k==='VV'||k==='VH'?' dB':'';
 const change=prev?Number((v-prev.values[k]).toFixed(3)):0;
 return <article className="rounded-xl border border-[#DCE1D6] bg-white p-4 text-sm">
 <small className="font-semibold text-[#28774D]">{data.scope==='Parsel'?'Tarla':data.collection.includes('SPL4SMGP')?'Bölgesel model tahmini':'Bölgesel ortalama'} · {k}</small>
 <h4 className="my-2 text-lg font-bold text-[#1E4620]">{title}</h4>
 <strong className="text-lg">{fmt(v)}{unit}</strong>
 <p>{body}</p>
 <p className="my-3 rounded-lg bg-green-50 p-2">{prev&&k!=='LST_belirsizlik_K'?date(prev.date)+' tarihine göre değer '+(change===0?'aynı görünüyor.':fmt(Math.abs(change))+unit+(change>0?' arttı.':' azaldı.')):prev?'Belirsizliği sıcaklıkla birlikte okuyun.':'Değişimi görmek için önceki bir ölçüm gerekiyor.'}</p>
 <p>{q.pixels} görüntü hücresi kullanıldı. {q.coverage===100?'Hesaba katılan hücrelerin tamamı kullanılabildi.':'Hücrelerin %'+fmt(q.coverage)+' kadarı kullanılabildi. Eksik alanlar sonucu etkileyebilir.'} {q.pixels<10?'Az sayıda hücre var. Küçük farklılıklar gözden kaçabilir.':''}</p>
 <details className="mt-3"><summary className="cursor-pointer font-semibold">Ölçüm ayrıntıları</summary>{labels[k]||k} · {fmt(v)}{unit}<br/>Kapsama %{fmt(q.coverage)}{prev&&<p>Önceki ölçüm {fmt(prev.values[k])}{unit} · kapsama %{fmt(prev.quality?.[k]?.coverage??prev.coverage)}</p>}</details>
 </article>
}

function Trend({rows,metric}:{rows:Row[];metric:string}){const data=rows.filter(r=>Number.isFinite(r.values[metric])).slice().reverse();if(data.length<2)return <p className="text-sm">Karşılaştırma için en az iki geçerli gözlem gerekli.</p>;
 const t=data.map(r=>Date.parse(r.date)),v=data.map(r=>r.values[metric]);const min=Math.min(...v),max=Math.max(...v),pad=Math.max((max-min)*.12,.005);const lo=min-pad,hi=max+pad;const x=(i:number)=>42+(t[i]-t[0])/Math.max(1,t.at(-1)!-t[0])*510;const y=(i:number)=>18+(hi-v[i])/(hi-lo)*135;
 return <><svg role="img" aria-label={labels[metric]+' zaman serisi'} viewBox="0 0 590 190" className="w-full max-h-72"><path d="M42 15V155H560" stroke="#9CA3AF" fill="none"/><text x="4" y="20" fontSize="11" fill="#58635A">{fmt(hi)}</text><text x="4" y="154" fontSize="11" fill="#58635A">{fmt(lo)}</text><polyline points={data.map((_,i)=>`${x(i)},${y(i)}`).join(' ')} fill="none" stroke="#28774D" strokeWidth="2.5"/>{data.map((r,i)=><circle key={r.id+i} cx={x(i)} cy={y(i)} r="4" fill="#28774D"><title>{date(r.date)}: {fmt(v[i])}</title></circle>)}<text x="42" y="176" fontSize="11" fill="#58635A">{date(data[0].date)}</text><text x="560" y="176" textAnchor="end" fontSize="11" fill="#58635A">{date(data.at(-1)!.date)}</text></svg><p className="text-xs text-[#58635A]">Son iki gözlem arasındaki fark · {fmt(v.at(-1)!-v.at(-2)!)}. Değişim tek başına stres veya kuraklık kanıtı değildir.</p></>;
}

const ertesiGun=(tarih:string)=>new Date(Date.parse(tarih)+86400000).toISOString().slice(0,10);

export function AtkasUyduPaneli({parsel,onShot}:{parsel:ParselDto;onShot?:(shot:Shot)=>void}){
  const gozlem=useEkimGozlemi(parsel);
  const [sensor,setSensor]=useState('s2');
  const [start,setStart]=useState(()=>before(44));
  const [end,setEnd]=useState(today);
  const [consent,setConsent]=useState(false);
  const [busy,setBusy]=useState(false);
  const [err,setErr]=useState('');
  const [result,setResult]=useState<Result|null>(null);
  const [metric,setMetric]=useState('NDVI');
  const request=useRef<AbortController|null>(null);
  useEffect(()=>()=>request.current?.abort(),[]);
  const drawn=!!parsel.id && !parsel.ornekMi && ring(parsel).length>=3;
  const maxDays=sensor==='s2'?366:sensor==='s3'?31:90;
  const days=1+(Date.parse(end)-Date.parse(start))/86400000;
  const valid=days>=1 && days<=maxDays && end<=today() && start>='2013-01-01';
  const cropStart=parsel.toprak?.ekimTarihi;
  const seasonStart=cropStart && cropStart>=before(365) && cropStart<=today()?cropStart:before(365);
  function reset(){
    setResult(null);
    setErr('');
  }
  function period(from:string){
    setStart(from);
    setEnd(today());
    reset();
  }
  async function run(){
    if(request.current||!consent||!drawn||!valid)return;
    const ctrl=new AbortController();
    request.current=ctrl;
    setBusy(true);
    reset();
    try{
      const r:Result=await AtkasUyduService.analiz({
        id:parsel.id,sensor,start,end:ertesiGun(end),onay:true
      },ctrl.signal);
      if(ctrl.signal.aborted)return;
      setResult(r);
      setMetric(Object.keys(r.rows[0]?.values||{})[0]||'NDVI');
      if(sensor==='s2' && gozlem.aktar(r.rows)){
        const [last,prev]=r.rows.filter(row=>Number.isFinite(row.values.NDVI));
        onShot?.({date:last.date,avg:last.values.NDVI,cover:last.coverage,
          prev:prev?.values.NDVI,prevDate:prev?.date,
          image:r.imageDate===last.date && r.image?.startsWith('data:image/png;base64,')?r.image:''});
      }
    }catch(e){
      if(!ctrl.signal.aborted)setErr(e instanceof Error?e.message:'Uydu verisi alınamadı.');
    }finally{
      request.current=null;
      if(!ctrl.signal.aborted)setBusy(false);
    }
  }
  const latest=result?.rows[0];
  const metrics=Array.from(new Set(result?.rows.flatMap(r=>Object.keys(r.values))||[]));
  const rows=result?.rows.filter(r=>Number.isFinite(r.values[metric]))??[];
  return <div className="uydu-izleme space-y-4 text-sm">
    <section className={box}>
      <h2 className="text-2xl font-bold text-green-950">Uydu ile tarla sağlığı</h2>
      <p className="my-2">{parsel.parselAdi||'Tarla seçin'}{parsel.alanDekar?' · '+fmt(parsel.alanDekar)+' da':''}{parsel.toprak?.ekiliUrun?' · '+parsel.toprak.ekiliUrun:''}</p>
      {!drawn&&<p className="rounded-lg bg-amber-50 p-3">Önce giriş yapıp haritadan sınırı çizilmiş bir tarlayı kaydedin veya kayıtlı tarlanızı seçin.</p>}
      <fieldset className="min-w-0" disabled={busy}>
        <div className="my-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {sensors.map(([key,name,desc,size])=>
            <button type="button" key={key} data-uydu-secim aria-pressed={sensor===key} onClick={()=>{
              if(sensor===key)return;
              setSensor(key);
              setConsent(false);
              period(before(key==='s3'?14:44));
            }} className={'rounded-xl border p-3 text-left '+(sensor===key?'border-green-700 bg-green-50':'border-stone-200')}>
              <b>{name}</b><span className="block">{desc}</span><small>{size}</small>
            </button>)}
        </div>
        {sensor==='s2'&&<div className="mb-3 flex flex-wrap gap-2">
          <button className="rounded-lg border p-2" onClick={()=>period(before(44))}>Son 45 gün</button>
          <button className="rounded-lg border p-2" onClick={()=>period(seasonStart)}>{seasonStart===cropStart?'Ekimden bugüne':'Son bir yıl'}</button>
        </div>}
        <div className="grid gap-3 sm:grid-cols-2">
          <label>Başlangıç<input className="mt-1 block w-full min-w-0 rounded-lg border p-2" type="date" value={start} max={end} min="2013-01-01" onChange={e=>{setStart(e.target.value);reset()}}/></label>
          <label>Son gün dahil<input className="mt-1 block w-full min-w-0 rounded-lg border p-2" type="date" value={end} max={today()} min={start} onChange={e=>{setEnd(e.target.value);reset()}}/></label>
        </div>
        {!valid&&<p role="alert">Bugüne kadar en fazla {maxDays} günlük bir dönem seçin.</p>}
        <label className="my-4 flex items-start gap-2"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/>
          {sensor==='s3'?'Sıcaklık sorgusu için yaklaşık konum ve tarihlerin Copernicus veya Microsoft Planetary Computer ile paylaşılmasına izin veriyorum.':'Seçili tarla sınırının ve tarihlerin Google Earth Engine ile paylaşılmasına izin veriyorum.'}
        </label>
        <button disabled={!valid||!drawn||!consent||busy} className={btn+" primary"} onClick={()=>void run()}>{busy?'Görüntüler inceleniyor…':'Uydu verisini getir'}</button>
      </fieldset>
      {busy&&<p role="status">Görüntü kalitesi ve kapsama hesaplanıyor.</p>}
      {err&&<p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-red-800">{err}</p>}
    </section>
    {result&&<section className={box}>
      <h3 className="text-xl font-bold">{result.name} · {result.rows.length} geçerli gözlem</h3>
      <p>{result.scope} · {result.scale} m · <a className="underline" href={result.source} target="_blank" rel="noreferrer">Veri kaynağı</a></p>
      {!latest?<p className="my-3 rounded-lg bg-amber-50 p-3">Bu dönemde yeterli kalitede ölçüm bulunamadı. Tarihleri genişletin veya başka dönem seçin.</p>:<>
        <p className="mt-3 font-bold">Son geçerli gözlem · {date(latest.date)} UTC</p>
        {sensor==='s2' && (result.grids?.length ?
          <UyduSaglikHaritasi parsel={parsel} grids={result.grids}/> :
          <div><p>Hücre ayrıntıları alınamadı. {result.image?'Son NDVI görüntüsü kırmızıdan yeşile doğru artan bitki örtüsünü gösterir.':'Tarla ortalamaları aşağıda.'}</p>
            {result.image&&<Geo9 p={parsel} shot={{image:result.image,date:latest.date,avg:latest.values.NDVI,cover:latest.coverage}}/>}</div>)}
        <div className="my-4 rounded-xl bg-stone-50 p-3">
          <h4 className="font-bold">{sensor==='s2'?'Sezon boyunca gelişim':'Gözlem dönemi boyunca değişim'}</h4>
          <label>Gösterge<select className="my-2 block w-full max-w-md rounded-lg border bg-white p-2" value={metric} onChange={e=>setMetric(e.target.value)}>
            {metrics.map(k=><option key={k} value={k}>{labels[k]||k}</option>)}
          </select></label>
          <Trend rows={result.rows} metric={metric}/>
          <p className="mt-2 text-xs">Noktalar geçerli gözlemleri gösterir. Çizgiler iki ölçüm arasındaki genel yönü gösterir. Kapsama, kullanılabilen hücrelerin oranıdır.</p>
          <details className="mt-2"><summary>Gün gün ölçümler</summary>
            <div className="overflow-x-auto"><table className="w-full text-left"><thead><tr><th>Tarih</th><th>{labels[metric]}</th><th>Kapsama</th><th>Hücre</th></tr></thead>
              <tbody>{rows.map(r=><tr key={r.date}><td>{date(r.date)}</td><td>{fmt(r.values[metric])}</td><td>%{fmt(r.quality?.[metric]?.coverage??r.coverage)}</td><td>{r.quality?.[metric]?.pixels??r.pixels}</td></tr>)}</tbody>
            </table></div>
          </details>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{metrics.map(k=>{
          const records=result.rows.filter(r=>Number.isFinite(r.values[k]));
          return <div key={k}><b>{date(records[0].date)}</b><Reading k={k} v={records[0].values[k]} data={{...result,rows:records}}/></div>;
        })}</div>
      </>}
      <div className="mt-3 space-y-2 rounded-lg bg-stone-50 p-3">{result.notes.map(n=><p key={n}>{n}</p>)}</div>
    </section>}
  </div>;
}
