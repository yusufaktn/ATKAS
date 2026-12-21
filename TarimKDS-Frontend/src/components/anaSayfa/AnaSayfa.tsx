import { useState } from 'react';
import { haberler } from '../../data/haberler.ts';

const rehber = {
  Üretici: [
    'Haritada köyünüzü bulun ve tarlanızın sınırını çizin.',
    'Varsa toprak tahlilinizi girin. Tahlil yoksa bölgenin iklim bilgilerini inceleyin.',
    'Ürünlerin uygunluk gerekçelerini karşılaştırın. Parselinizi kaydetmek için giriş yapın.',
  ],
  Mühendis: [
    'Mühendis hesabınızla giriş yapın ve yetkili olduğunuz parseli açın.',
    'Sınırları ve tahlil değerlerini üreticiyle doğrulayın.',
    'İklim koşullarını ve ürün önerilerinin gerekçelerini birlikte değerlendirin.',
  ],
};

interface Props {
  onGiris: () => void;
  onHarita: () => void;
}

export default function AnaSayfa({ onGiris, onHarita }: Props) {
  const [rol, setRol] = useState<keyof typeof rehber>('Üretici');

  return (
    <div className="h-dvh overflow-y-auto bg-[#faf9f3] text-[#143f2a]">
      <header className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <img className="h-12 w-32 object-contain" src="/src/assets/ana-sayfa/logo.webp" alt="ATKAS" />
        <nav className="order-last flex w-full justify-between gap-3 font-semibold md:order-none md:w-auto md:gap-8">
          <a href="#haberler">Haberler</a>
          <a href="#hakkimizda">Hakkımızda</a>
          <a href="#rehber">Kullanım rehberi</a>
        </nav>
        <button className="cursor-pointer rounded-full bg-[#17442c] px-6 py-3 font-bold text-white" onClick={onGiris}>
          Giriş yap
        </button>
      </header>
      <main>
        <section className="relative isolate grid min-h-[55dvh] items-center overflow-hidden bg-green-950 text-white">
          <img className="absolute inset-0 -z-20 size-full object-cover" src="/src/assets/ana-sayfa/ova.webp" alt="" />
          <div className="absolute inset-0 -z-10 bg-linear-to-r from-green-950/95 to-green-950/25" />
          <div className="mx-auto w-full max-w-7xl px-6 py-16">
            <p className="font-bold tracking-widest text-lime-200">ÇANAKKALE · LAPSEKİ</p>
            <h1 className="mt-5 max-w-3xl text-4xl leading-tight font-bold md:text-6xl">
              Tarlanızda hangi ürünler yetişebilir?
            </h1>
            <p className="my-6 max-w-lg text-lg">Parselinizi çizin, toprağınız ve bölgenizin iklimi için uygun ürünleri karşılaştırın.</p>
            <button className="cursor-pointer rounded-full bg-lime-200 px-7 py-4 font-bold text-green-950" onClick={onHarita}>
              Haritada dene →
            </button>
          </div>
        </section>
        <div className="mx-auto max-w-7xl space-y-14 px-6 py-14">
          <section id="haberler">
            <h2 className="mb-6 text-3xl font-bold">Tarımdan haberler</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {haberler.map(({ adres, baslik, resim, kaynak }) => (
                <a className="overflow-hidden rounded-2xl bg-white shadow-sm hover:underline" key={adres}
                  href={adres} target="_blank" rel="noopener noreferrer">
                  <img loading="lazy" src={resim} alt="" className="aspect-video w-full object-cover" />
                  <div className="p-5">
                    <p className="text-sm">{kaynak}</p>
                    <h3 className="mt-2 text-xl font-semibold">{baslik} ↗</h3>
                  </div>
                </a>
              ))}
            </div>
            <a className="mt-5 inline-block underline" href="https://www.tarimorman.gov.tr/Sayfalar/Arsiv.aspx?Liste=Haber">
              Bakanlık haber arşivi ↗
            </a>
          </section>
          <section id="hakkimizda" className="rounded-2xl bg-[#17442c] p-8 text-white">
            <h2 className="text-2xl font-bold">ATKAS hakkında</h2>
            <p className="mt-3 max-w-3xl text-lg">Akıllı Tarım Karar Destek Sistemi, Lapseki’de üreticilerin ve ziraat mühendislerinin parsel, toprak ve iklim bilgilerini birlikte değerlendirmesine yardımcı olur.</p>
          </section>
          <section id="rehber">
            <h2 className="text-3xl font-bold">ATKAS nasıl kullanılır?</h2>
            <div className="my-5 flex gap-3">
              {(['Üretici', 'Mühendis'] as const).map((ad) => (
                <button key={ad} aria-pressed={ad === rol} onClick={() => setRol(ad)}
                  className="cursor-pointer rounded-full border px-5 py-3 aria-pressed:bg-green-900 aria-pressed:text-white">
                  {ad}
                </button>
              ))}
            </div>
            <ol className="list-decimal space-y-3 pl-6 text-lg">
              {rehber[rol].map((adim) => <li key={adim}>{adim}</li>)}
            </ol>
          </section>
        </div>
      </main>
    </div>
  );
}
