import { useEffect, useState } from 'react';
import { haberleriGetir, type HaberAkisi, type HaberBulteni } from '../services/apiServices.ts';
import DestekRehberi from './DestekRehberi.tsx';
import './tarimHaberleri.css';

const gun = 86_400_000;
const tarih = new Intl.DateTimeFormat('tr-TR', {
  timeZone:'Europe/Istanbul', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'
});

function Akis({ ad, akis, hata, simdi }: {
  ad:string; akis?:HaberAkisi; hata:boolean; simdi:number
}) {
  const [adet, setAdet] = useState(4);
  const [donem, setDonem] = useState('tumu');
  const haberler = akis?.haberler.filter(h=>{
    const yas = simdi - Date.parse(h.tarih);
    if (donem==='hafta') return yas < 7*gun;
    return yas <= 14*gun && (donem!=='eski' || yas >= 7*gun);
  }) ?? [];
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
      <a className="th-haber" key={h.url} href={h.url} target="_blank" rel="noopener noreferrer">
        <small><time dateTime={h.tarih}>{tarih.format(new Date(h.tarih))}</time> · {h.kaynak}</small>
        <strong>{h.baslik} ↗</strong>
      </a>)}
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
  return <section className="wrap section" id="ak-haber">
    <div className="th-satir">
      <h2>Tarımdan haberler</h2>
      <a className="link" href="https://www.tarimorman.gov.tr/Sayfalar/Arsiv.aspx?Liste=Haber" target="_blank" rel="noopener noreferrer">Bakanlık haberleri ↗</a>
    </div>
    <p>Google Haberler üzerinden derlenir. Kaynaklar her dakika kontrol edilir. Saatler Türkiye saatidir.</p>
    <div className="th-grid">
      <Akis ad="Türkiye" akis={veri?.turkiye} hata={hata} simdi={simdi}/>
      <Akis ad="Dünya · İngilizce" akis={veri?.dunya} hata={hata} simdi={simdi}/>
    </div>
    <DestekRehberi simdi={simdi}/>
  </section>;
}
