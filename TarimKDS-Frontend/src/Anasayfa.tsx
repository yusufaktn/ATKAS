// ATKAS_PRO_9
// ATKAS_ANA_V7
import {lazy, Suspense, useState, useEffect} from 'react';
const MakineKatalogu = lazy(() => import('./components/rehber/MakineKatalogu.tsx'));
import './atkas-ana7.css';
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
<section className="wrap section" id="ak-haber">
<div className="title"><h2>Tarımdan Haberler</h2><a className="link" href="https://www.tarimorman.gov.tr/Sayfalar/Arsiv.aspx?Liste=Haber" target="_blank" rel="noopener noreferrer">Bakanlık haberleri ↗︎</a></div>
<div className="news">
<a href="https://www.fao.org/asiapacific/news/news-detail/fao-and-thailand-urge-action-to-tackle-soil-compaction-and-protect-food-production/en" target="_blank" rel="noopener noreferrer">
<div className="pic"><img src="/ak7/h2.webp" alt="Avuç içinde toprak ve filiz"/><b>Toprak sağlığı</b></div>
<div className="text"><small>5 Aralık 2026 · FAO</small><h3>Toprağın sıkışması neden önemli?</h3><p>FAO, Dünya Toprak Günü’nde üretimi korumak için toprak sıkışmasını önlemenin yollarını anlattı.</p><strong>Haberi oku (İngilizce) ↗︎</strong></div></a>
<a href="https://www.fao.org/turkiye/news/newsdetails/fao-food-price-index-declines-in-november--led-by-maize-and-sugar-prices/tr" target="_blank" rel="noopener noreferrer">
<div className="pic"><img src="/ak7/h0.webp" alt="Olgun buğday başakları"/><b>Piyasalar</b></div>
<div className="text"><small>4 Aralık 2026 · FAO Türkiye</small><h3>Küresel gıda fiyatları kasımda geriledi</h3><p>Uluslararası piyasalarda mısır ve şeker fiyatlarının düşmesi, FAO Gıda Fiyat Endeksi’ni aşağı çekti.</p><strong>Haberi oku ↗︎</strong></div></a>
<a href="https://canakkale.tarimorman.gov.tr/Haber/852/Canakkalede-Kadin-Ureticilere-Yonelik-Sofralik-Zeytin-Isleme-Teknikleri-Egitimi-Duzenlendi" target="_blank" rel="noopener noreferrer">
<div className="pic"><img src="/ak7/h1.webp" alt="Dalında yeşil zeytinler"/><b>Çanakkale</b></div>
<div className="text"><small>14 Şubat 2026 · Çanakkale İl Tarım ve Orman Müdürlüğü</small><h3>Çanakkale’de sofralık zeytin eğitimi</h3><p>Kadın üreticiler sofralık zeytin işleme tekniklerini ve zeytinyağının besin değerini koruyan saklama yöntemlerini öğrendi.</p><strong>Haberi oku ↗︎</strong></div></a>
</div><small className="caption">Seçilmiş haberler · Görseller temsilidir.</small></section>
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
