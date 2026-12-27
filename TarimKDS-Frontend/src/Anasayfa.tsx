// ATKAS_PRO_9
// ATKAS_ANA_V7
import {lazy, Suspense, useState, useEffect} from 'react';
const MakineKatalogu = lazy(() => import('./components/rehber/MakineKatalogu.tsx'));
import './atkas-ana7.css';
import TarimHaberleri from './components/TarimHaberleri.tsx';
export function Anasayfa({oturumVar,onGiris,onPanel,onHarita}:{onPanel:()=>void;onHarita:()=>void;oturumVar:boolean;onGiris:()=>void}){
const [makinelerAcik, setMakinelerAcik] = useState(false);
const [pdfDurum, setPdfDurum] = useState<'hazir'|'bekle'|'hata'>('hazir');
async function indir() {
  setPdfDurum('bekle');
  try {
    const { katalogIndir } = await import('./components/rehber/katalogPdf.ts');
    await katalogIndir();
    setPdfDurum('hazir');
  } catch {
    setPdfDurum('hata');
  }
}
useEffect(()=>{
  function kataloguAc() {
    if (window.location.hash !== '#ak-makineler') return;
    setMakinelerAcik(true);
    document.getElementById('ak-makineler')?.scrollIntoView();
  }
  kataloguAc();
  window.addEventListener('hashchange', kataloguAc);
  return () => window.removeEventListener('hashchange', kataloguAc);
},[]);
const [uzman,sec]=useState(false);
return (<div className="ak7" id="ak-bas">
<header><div className="wrap head"><a className="word" href="#ak-bas" aria-label="ATKAS ana sayfa"><img src="/ak7/logo.webp" alt="ATKAS"/></a>
<nav aria-label="Ana menü"><button onClick={onPanel}>Kontrol paneli</button><button onClick={onHarita}>Harita</button><a href="#ak-haber">Tarımdan Haberler</a><a href="#ak-makineler" onClick={()=>setMakinelerAcik(true)}>Tarım makineleri</a><a href="#ak-biz">Hakkımızda</a><a href="#ak-kilavuz">Nasıl Kullanılır?</a></nav>
<button className="login mini" type="button" onClick={onGiris}>{oturumVar?"Sisteme geç":"Giriş yap"} <span aria-hidden="true">↗︎</span></button>
</div></header>
<main>
<section className="hero">
<div className="land"></div><div className="veil"></div>
<div className="heroBody"><h1><img src="/ak7/logo.webp" alt="ATKAS – Akıllı Tarım Karar Destek Sistemi"/></h1>
<button className="login cta" type="button" onClick={onGiris}>{oturumVar?"Sisteme geç":"Sisteme giriş"} <span aria-hidden="true">→</span></button>
</div></section>
<TarimHaberleri/>
<section id="ak-makineler" className="wrap section">
  <div className="katalog-indir">
    <button type="button" onClick={indir} disabled={pdfDurum==='bekle'} title="Tüm kategorileri A4 biçiminde indir">
      {pdfDurum==='bekle' ? 'PDF hazırlanıyor…' : '↓ PDF olarak indir'}
    </button>
  </div>
  {pdfDurum==='hata' && <p role="alert">Katalog indirilemedi. Lütfen tekrar deneyin.</p>}
  <details open={makinelerAcik} onToggle={e=>setMakinelerAcik(e.currentTarget.open)}>
    <summary className="cursor-pointer rounded-2xl bg-[#edf4eb] px-6 py-5 text-xl font-bold text-[#0b472c]">
      Tarım makineleri kataloğu
    </summary>
    {makinelerAcik && <Suspense fallback={<p role="status">Katalog yükleniyor…</p>}>
      <MakineKatalogu />
    </Suspense>}
  </details>
</section>
<section className="about" id="ak-biz"><div className="wrap section">
<div><small>HAKKIMIZDA</small><h2>Topraktan Teknolojiye</h2><p>ATKAS, Lapseki’de üreticilerle tarım uzmanlarının aynı tarla üzerinden konuşabilmesi için geliştirilen bir karar destek sistemidir. Haritadaki parseli, uydu gözlemlerini ve sezon defterini bir araya getirir.</p></div>
<div><h3>Misyonumuz</h3><p>Çiftçinin tarlasında neyin değiştiğini görmesini, masraflarını takip etmesini ve uzmanına doğru soruları sormasını kolaylaştırmak.</p>
<h3>Vizyonumuz</h3><p>Lapseki’de edindiğimiz deneyimi Türkiye’nin farklı bölgelerine taşıyarak her üreticinin kendi arazisine uygun kararlar almasına yardımcı olmak.</p></div>
</div></section>
<section id="ak-kilavuz" className="wrap section">
<h2>ATKAS nasıl kullanılır?</h2>
<div className="tabs" role="group" aria-label="Kullanım rehberi seçin"><button type="button" aria-pressed={!uzman} onClick={()=>sec(false)}>Çiftçiyim</button><button type="button" aria-pressed={uzman} onClick={()=>sec(true)}>Ziraat mühendisi veya uzmanım</button></div>
<div className="guide" hidden={uzman}>
<div className="scene"><img loading="lazy" src="/ak7/ova.webp" alt="Tarlasını inceleyen üretici"/></div>
<ol><li><h3>Tarlanı kaydet</h3><p>Giriş yap, Lapseki’de köyünü ara. Haritada tarlanın sınırını çiz, adını ve sulama durumunu ekleyip kaydet.</p></li>
<li><h3>Gelişimi karşılaştır</h3><p>Kayıtlı tarlanın uydu ekranını aç. İki farklı tarihteki yeşilliği karşılaştır. Seyrek görünen yerleri tarlada kontrol et.</p></li>
<li><h3>Sezonun hesabını tut</h3><p>Muhasebe defterinden üretim yılını seç. Tohum, mazot ve gübre giderlerini yaz. Hasat miktarını ve satış gelirini ayrı gir.</p></li></ol></div>
<div className="guide" hidden={!uzman}>
<div className="scene"><img loading="lazy" src="/ak7/h2.webp" alt="Sahada incelenen toprak"/></div>
<ol><li><h3>Parseli üreticiyle doğrulayın</h3><p>Üreticiyle birlikte kayıtlı tarlayı açın. Sınır, sulama imkânı, önceki ürün ve toprak tahlilini gözden geçirin.</p></li>
<li><h3>Uydu verisini sahayla karşılaştırın</h3><p>Görüntü tarihini ve kapsama oranını inceleyin. Yeşillik değişimini ürünün gelişim dönemi ve sahadaki belirtilerle birlikte yorumlayın.</p></li>
<li><h3>Önerinin gerekçesini paylaşın</h3><p>Ürün seçeneklerini ve maliyetleri üreticiyle karşılaştırın. Fotoğraf analizini ön değerlendirme olarak kullanın. Gübre hesabına yalnızca doğrulanmış dozu girin.</p></li></ol></div>
</section>
</main>
<footer><div className="wrap"><a className="word" href="#ak-bas" aria-label="ATKAS"><img src="/ak7/logo.webp" alt="ATKAS"/></a><a href="#ak-bas">Başa dön ↑</a></div></footer>
</div>
);}
