import { useEffect, useState } from 'react';
import { bolgeler, primPaylari, yillariDogrula, type Yil, type Yillar } from '../data/tarimDestekleri.ts';

const tl = (n:number)=> n.toLocaleString('tr-TR',{maximumFractionDigits:2})+' TL';
const yuzde = (n:number)=> '%'+n.toLocaleString('tr-TR',{minimumFractionDigits:2});

function Sigorta({yil,veri}:{yil:number; veri:Yil}) {
  const {tarife,oranlar,primKaynak} = veri;
  const [tur,setTur] = useState<'genel'|'don'|'koy'>('koy');
  const [urun,setUrun] = useState(Object.keys(tarife?.urunler ?? {})[0]);
  const [bolge,setBolge] = useState('');
  const [bedel,setBedel] = useState('10000');
  const [prim,setPrim] = useState('');
  const satir = tur==='koy' ? tarife?.urunler[urun] : undefined;
  const fiyatlar = satir && (bolge ? [satir[bolgeler.indexOf(bolge)]] : [satir[0],satir.at(-1)!]);
  const tutar = Number(satir ? bedel : prim);
  const sonuc = (fiyatlar ?? [100]).map(f=>primPaylari(tutar*f/100,oranlar[tur]));
  const aralik = (alan:keyof typeof sonuc[number])=>sonuc.map(s=>tl(s[alan])).join(' – ');
  return <article className="th-sigorta">
    <div className="th-satir">
      <h3>TARSİM · {yil} ürün sigortası</h3>
      <a href={primKaynak} target="_blank" rel="noreferrer">Resmî prim destekleri ↗</a>
    </div>
    <p>Devletin prim desteği genel bitkisel ürün sigortasında %{oranlar.genel}, köy bazlı verim sigortasında %{oranlar.koy}, kapsamdaki ürünlerin don riski priminde %{oranlar.don} oranındadır.</p>
    <div className="th-alanlar">
      <label>Teminat
        <select value={tur} onChange={e=>{setTur(e.target.value as typeof tur);setPrim('')}}>
          <option value="koy">Köy bazlı verim</option>
          <option value="genel">Bitkisel ürün · genel</option>
          <option value="don">Don riski</option>
        </select>
      </label>
      {satir && <>
        <label>Ürün<select value={urun} onChange={e=>setUrun(e.target.value)}>
          {Object.keys(tarife!.urunler).map(ad=><option key={ad}>{ad}</option>)}
        </select></label>
        <label>Tehlike bölgesi<select value={bolge} onChange={e=>setBolge(e.target.value)}>
          <option value="">Tüm bölgeler</option>
          {bolgeler.map(b=><option key={b}>{b}</option>)}
        </select></label>
      </>}
      <label>{satir?'Sigorta bedeli (TL)':tur==='don'?'Sadece don primi (TL)':'Brüt prim (TL)'}
        <input type="number" min="0.01" step="0.01" placeholder="Tekliften girin" value={satir?bedel:prim}
          onChange={e=>(satir?setBedel:setPrim)(e.target.value)}/>
      </label>
    </div>
    {satir && <p>Tarife {fiyatlar!.map(yuzde).join(' – ')} · Kuru tarımda sigorta bedeli, köy ortalama verimi (kg/da) × birim fiyat (TL/kg) × alan (da) ile bulunur. Tehlike bölgesini acentenizden öğrenebilirsiniz. <a href={tarife!.kaynak} target="_blank" rel="noreferrer">TARSİM tarifesi ↗</a></p>}
    {!satir && <p>{tur==='koy' && 'Bu yıl için ürün tarifesi henüz doğrulanmadı. '}Teklifteki devlet desteği düşülmeden önceki primi girin.</p>}
    {Number.isFinite(tutar) && tutar>=0.01 && tutar<=1e12 ?
      <div className="th-sonuc" aria-live="polite">
        <div>Örnek toplam prim<strong>{aralik('toplam')}</strong></div>
        <div>Devlet katkısı<strong>{aralik('devlet')}</strong></div>
        <div>Çiftçinin payı<strong>{aralik('uretici')}</strong></div>
      </div> : <p>Hesaplamak için geçerli bir tutar girin.</p>}
    <small>Bu hesap bilgilendirme amaçlıdır. İndirim ve ek primler hariçtir. Kesin prim poliçede belirlenir. Hasar ödemesi, teminat koşullarına ve hasar tespitine bağlıdır. <a href="https://www.tarsim.gov.tr/subPage/bitkisel-urun-sigortasi" target="_blank" rel="noreferrer">TARSİM koşulları ↗</a></small>
  </article>;
}

export default function DestekRehberi({simdi}:{simdi:number}) {
  const buYil = Number(new Intl.DateTimeFormat('tr-TR',{timeZone:'Europe/Istanbul',year:'numeric'}).format(simdi));
  const [secim,sec] = useState<number>();
  const yil = secim ?? buYil;
  const [yillar,setYillar] = useState<Yillar>({});
  const [hata,setHata] = useState(false);
  useEffect(()=>{
    const kontrol = new AbortController();
    async function guncelle() {
      try {
        // Vite bu dosyayı aynı adreste dist dizinine de kopyalar.
        const yanit = await fetch('/src/assets/ana-sayfa/destekler.json',{
          cache:'no-cache', signal:AbortSignal.any([kontrol.signal, AbortSignal.timeout(12000)])
        });
        if (!yanit.ok) throw Error('Destek tablosuna ulaşılamadı.');
        setYillar(yillariDogrula(await yanit.json()));
        setHata(false);
      } catch {
        if (!kontrol.signal.aborted) setHata(true);
      }
    }
    void guncelle();
    const saat = setInterval(guncelle, 3_600_000);
    return ()=>{kontrol.abort(); clearInterval(saat)};
  },[]);
  const veri = yillar[yil];
  const liste = [...new Set([...Object.keys(yillar).map(Number),buYil,buYil+1])].sort();
  return <div className="th-rehber">
    <div className="th-satir">
      <h2>Tarımsal desteklemeler</h2>
      <label>Üretim yılı <select value={yil} onChange={e=>sec(Number(e.target.value))}>
        {liste.map(y=><option key={y}>{y}</option>)}
      </select></label>
    </div>
    {hata && <p role="status">Yıllık veriler yenilenemedi. Resmî kaynakları kontrol edin.</p>}
    {!hata && !Object.keys(yillar).length ? <p>Destek tutarları yükleniyor…</p> : veri ? <>
      <p>{yil} için temel destek ve planlı üretim desteğinin toplamı. Her iki desteğin koşullarını sağlayan üreticiler içindir.</p>
      <div className="th-grid">
        {veri.destekler.map(([ad,tutar])=><div className="th-tutar" key={ad}>{ad}<strong>{tl(tutar)}/da</strong></div>)}
      </div>
      <small>Bakanlığın duyurusundaki yuvarlanmış tutarlardır. ÇKS kaydınızı, ürün ve havza uygunluğunuzu ilçe müdürlüğünden kontrol edin. <a href={veri.destekKaynak} target="_blank" rel="noreferrer">Bakanlık duyurusu ↗</a></small>
      <Sigorta key={yil} yil={yil} veri={veri}/>
    </> : <p>{yil} destek ve sigorta tutarları henüz doğrulanmadı. <a href="https://www.tarimorman.gov.tr/" target="_blank" rel="noreferrer">Bakanlık ↗</a> · <a href="https://www.tarsim.gov.tr/" target="_blank" rel="noreferrer">TARSİM ↗</a></p>}
  </div>;
}
