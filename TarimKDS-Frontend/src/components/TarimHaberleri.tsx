import { useEffect, useState } from 'react';
import { haberleriGetir, type HaberAkisi, type HaberBulteni } from '../services/apiServices.ts';
import DestekRehberi from './DestekRehberi.tsx';
import { haberKaresi } from '../data/haberKonulari.ts';
import './tarimHaberleri.css';

const gun = 86_400_000;
const tarih = new Intl.DateTimeFormat('tr-TR', {
  timeZone:'Europe/Istanbul', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'
});

const dosyalar = import.meta.glob<string>('../data/haber-gorselleri/*.jpg', {
  eager:true, query:'?url', import:'default'
});

type Haber = HaberAkisi['haberler'][number] & {kare:number; bolum:string};

function kartlar(akis:HaberAkisi|undefined, bolum:string, simdi:number):Haber[] {
  const onceki:number[] = [];
  return (akis?.haberler ?? []).filter(h=>simdi-Date.parse(h.tarih)<=14*gun).map(h=>{
    const kare = haberKaresi(h.baslik,h.turkce,onceki.slice(-3));
    onceki.push(kare);
    return {...h,kare,bolum};
  });
}

function Fotograf({kare}:{kare:number}) {
  const dosya = 20+Math.floor(kare/6);
  const hucre = kare%6;
  return <span className="th-resim">
    <span className="th-fotograf" aria-hidden="true" style={{
      backgroundImage:'url("'+dosyalar['../data/haber-gorselleri/'+dosya+'.jpg']+'")',
      backgroundPosition:(hucre%2 ? '99%' : '1%')+' '+[0.5,50,99.5][Math.floor(hucre/2)]+'%'
    }}/>
    <span className="th-etiket">Temsili görsel</span>
  </span>;
}

function Manset({haberler}:{haberler:Haber[]}) {
  const [sira,sec] = useState(0);
  const [durdu,durdur] = useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [uzerinde,beklet] = useState(false);
  const adet = haberler.length;
  const aktif = sira%adet;
  const h = haberler[aktif];
  useEffect(()=>{
    if (adet<2 || durdu || uzerinde) return;
    const zaman = setInterval(()=>sec(i=>(i+1)%adet),8000);
    return ()=>clearInterval(zaman);
  },[adet,durdu,uzerinde]);
  if (!h) return null;
  return <div className="th-manset" role="region" aria-label="Günün manşetleri"
    onMouseEnter={()=>beklet(true)} onMouseLeave={()=>beklet(false)}>
    <a href={h.url} target="_blank" rel="noreferrer" onFocus={()=>durdur(true)}>
      <Fotograf key={h.url} kare={h.kare}/>
      <div className="th-spot" key={'spot'+h.url}>
        <span className="th-rozet">{h.bolum}</span>
        <span>{tarih.format(new Date(h.tarih))} · {h.kaynak}</span>
        <strong>{h.turkce || h.baslik}</strong>
        <span>{h.turkce?'Otomatik çeviri · ':''}Kaynağında oku ↗</span>
      </div>
    </a>
    {adet>1 && <div className="th-kumanda">
      <b>Manşetler</b>
      {haberler.map((haber,i)=><button key={haber.url} type="button" aria-current={aktif===i}
        aria-label={(i+1)+'. manşet'} onClick={()=>{sec(i);durdur(true)}}>{i+1}</button>)}
      <button type="button" className="th-dur" onClick={()=>durdur(!durdu)}>
        {durdu?'Başlat':'Duraklat'}
      </button>
    </div>}
  </div>;
}

function Akis({ ad, akis, liste, hata, simdi }: {
  ad:string; akis?:HaberAkisi; liste:Haber[]; hata:boolean; simdi:number
}) {
  const [adet, setAdet] = useState(4);
  const [donem, setDonem] = useState('tumu');
  const haberler = liste.filter(h=>{
    const yas = simdi - Date.parse(h.tarih);
    if (donem==='hafta') return yas < 7*gun;
    return yas <= 14*gun && (donem!=='eski' || yas >= 7*gun);
  });
  return <article className="th-akis">
    <div className="th-satir">
      <h3>{ad}</h3>
      <select aria-label={ad+' haber dönemi'} value={donem}
        onChange={e=>{setDonem(e.target.value);setAdet(4)}}>
        <option value="tumu">Son 14 gün</option>
        <option value="hafta">Son 7 gün</option>
        <option value="eski">Önceki 7 gün</option>
      </select>
    </div>
    <small>{akis?.sonBasari && 'Son güncelleme · '+tarih.format(new Date(akis.sonBasari))}</small>
    {(hata || akis?.kesinti) && <p role="status">Kaynağa ulaşılamadı. Otomatik olarak tekrar denenecek.</p>}
    {!akis && !hata && <p>Haberler yükleniyor…</p>}
    {akis && !akis.kesinti && !haberler.length && <p>Bu dönemde haber bulunamadı.</p>}
    {haberler.slice(0,adet).map(h=>
      <div className="th-kart" key={h.url}>
        <a className="th-haber" href={h.url} target="_blank" rel="noopener noreferrer">
          <small><time dateTime={h.tarih}>{tarih.format(new Date(h.tarih))}</time> · {h.kaynak}</small>
          <strong>{h.turkce || h.baslik} ↗</strong>
          <Fotograf kare={h.kare}/>
        </a>
        {h.turkce ? <details>
          <summary>Otomatik çeviri · Özgün başlık</summary>
          <span lang="en">{h.baslik}</span>
        </details> : ad==='Dünya' && <small>Çeviri bekleniyor · Özgün başlık</small>}
      </div>)}
    <div className="th-satir">
      {haberler.length>adet && <button type="button" onClick={()=>setAdet(adet+8)}>Daha fazla haber</button>}
      {adet>4 && <button type="button" onClick={()=>setAdet(4)}>Daralt</button>}
    </div>
  </article>;
}

export default function TarimHaberleri() {
  const [veri,setVeri] = useState<HaberBulteni>();
  const [hata,setHata] = useState(false);
  const [simdi,setSimdi] = useState(Date.now);
  useEffect(()=>{
    const kontrol = new AbortController();
    let bekle: ReturnType<typeof setTimeout>;
    let mesgul = false;
    async function yenile() {
      if (mesgul || kontrol.signal.aborted) return;
      clearTimeout(bekle);
      mesgul = true;
      let sure = 20_000;
      try {
        const sonuc = await haberleriGetir(AbortSignal.any([kontrol.signal, AbortSignal.timeout(15_000)]));
        if (sonuc) setVeri(sonuc);
        else sure = 3000;
        setHata(false);
      } catch {
        if (!kontrol.signal.aborted) setHata(true);
      } finally {
        mesgul = false;
        if (!kontrol.signal.aborted) {
          setSimdi(Date.now());
          bekle = setTimeout(yenile,sure);
        }
      }
    }
    const don = ()=>{if(!document.hidden) void yenile()};
    void yenile();
    document.addEventListener('visibilitychange',don);
    return ()=>{kontrol.abort();clearTimeout(bekle);document.removeEventListener('visibilitychange',don)};
  },[]);
  const tr = kartlar(veri?.turkiye,'Türkiye',simdi);
  const dunya = kartlar(veri?.dunya,'Dünya',simdi);
  const mansetler = [tr[0],dunya[0],tr[1],dunya[1]].filter(Boolean);
  return <section className="wrap section" id="ak-haber">
    <div className="th-satir">
      <h2>Tarımdan haberler</h2>
      <a className="link" href="https://www.tarimorman.gov.tr/Sayfalar/Arsiv.aspx?Liste=Haber" target="_blank" rel="noopener noreferrer">Bakanlık haberleri ↗</a>
    </div>
    <Manset haberler={mansetler}/>
    <small>Google Haberler · Her dakika kontrol edilir · Türkiye saati · Görseller yapay zekâ ile üretilmiştir.</small>
    <div className="th-grid">
      <Akis ad="Türkiye" liste={tr} akis={veri?.turkiye} hata={hata} simdi={simdi}/>
      <Akis ad="Dünya" liste={dunya} akis={veri?.dunya} hata={hata} simdi={simdi}/>
    </div>
    <DestekRehberi simdi={simdi}/>
  </section>;
}
