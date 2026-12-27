import type { DegerlendirmeYanitiDto, ParselDto, ToprakAnaliziDto, UrunKriteriDto } from '../types/tarim.ts';
import { atkasOnDegerlendir } from './atkasOnDegerlendirme.ts';
import { deger8, esik, ideal } from '../Toprak8.ts';

// Marmara için açık alan ön planlama ayları. Çeşit, rakım ve o yılın hava koşulları ayrıca doğrulanır.
const takvim: Record<string, number[]> = {
  Buğday: [10,11], Arpa: [10,11], Tritikale: [10,11], Yulaf: [10,11],
  Kanola: [9,10], Fiğ: [10,11], 'Yem bezelyesi': [10,11], 'İtalyan çimi': [9,10],
  Ayçiçeği: [4], 'Mısır (silajlık)': [4,5,6], Sorgum: [5], Yonca: [3,4,9],
  Domates: [5], Biber: [5], Kavun: [5], Karpuz: [5],
};
const bahce = ['Şeftali','Nektarin','Kiraz','Erik','Elma','Ayva','Trabzon hurması','Ceviz','Üzüm','Zeytin'];
const kuru = new Set(['Buğday','Arpa','Yulaf','Tritikale','Fiğ','Yem bezelyesi','Kanola','Ayçiçeği']);
const aileler = [
  ['Buğday','Arpa','Tritikale','Yulaf','Mısır (silajlık)','Sorgum','İtalyan çimi'],
  ['Fiğ','Yem bezelyesi','Yonca'], ['Domates','Biber'], ['Kavun','Karpuz'],
];
const sade = (s: string) => s.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ı','i');
const urunler = [...Object.keys(takvim), ...bahce];
// Lapseki için yayımlanmış 2025 üretim tablosu ve ÇOMÜ ilçe çalışmasında görülenler.
const ilcedeKayitli = new Set(['Şeftali','Nektarin','Kiraz','Erik','Ayva','Trabzon hurması','Ceviz',
  'Buğday','Arpa','Tritikale','Kanola','Fiğ','Yem bezelyesi','Ayçiçeği','Mısır (silajlık)',
  'Sorgum','Domates','Biber','Kavun','Karpuz','Yonca','İtalyan çimi']);

export function ekimPencereleri(urunler: string[], hedef: string) {
  const ay = Number(hedef.slice(5));
  return Array.from({length:12},(_,i)=>({
    donem:ayAdi(hedef,i),
    urunler:urunler.filter(ad=>takvim[ad]?.includes((ay-1+i)%12+1)),
  })).filter(d=>d.urunler.length);
}
function tani(s: string) {
  const kelimeler = sade(s).split(/[^a-z]+/);
  return urunler.find(u => sade(u) === sade(s.trim()) || kelimeler.includes(sade(u.split(' (')[0])));
}
export function buAy() {
  return new Date(Date.now()+10800000).toISOString().slice(0,7);
}

// Bunlar ürün sınıflandırma eşikleri değil, yerinde kontrol için ihtiyatlı arayüz kurallarıdır.
export function uyduKontrol(g: {tarih:string; ndvi:number; kapsama:number}, bugun:string, bahce:boolean) {
  const yas=(Date.parse(bugun)-Date.parse(g.tarih))/86400000;
  if(!Number.isFinite(yas) || yas<0 || yas>14 || !Number.isFinite(g.kapsama) || g.kapsama<70 ||
    !Number.isFinite(g.ndvi) || Math.abs(g.ndvi)>1)
    return {dur:true,mesaj:'Son 14 gün ve en az %70 kapsama koşulu sağlanmadı. Güncel bitki örtüsünü yerinde doğrulayın.'};
  if(bahce) return {dur:false,mesaj:'Bahçede yeşillik mevsime bağlıdır. Tür değişimi veya söküm kararı bu görüntüden çıkarılamaz.'};
  if(g.ndvi>=0.4) return {dur:true,mesaj:'Yeşil örtü olabilir. Mevcut ürün, yabancı ot ve hasat durumunu kontrol etmeden yeni ekime başlamayın.'};
  return {dur:false,mesaj:'Yeşillik sınırlı görünüyor. Bu değer tarlanın boş veya ekime hazır olduğunu kanıtlamaz.'};
}
export function ayAdi(donem: string, fark = 0) {
  const [yil,ay] = donem.split('-').map(Number);
  return new Date(yil,ay-1+fark,1).toLocaleDateString('tr-TR',{month:'long',year:'numeric'});
}

export function ekimPlani(p: ParselDto, t: ToprakAnaliziDto, ham: DegerlendirmeYanitiDto,
  kriterler: UrunKriteriDto[], simdi = buAy()): DegerlendirmeYanitiDto {
  const hedef = t.ekimDonemi && t.ekimDonemi >= simdi ? t.ekimDonemi : simdi;
  const ay = Number(hedef.slice(5));
  const donem = ayAdi(hedef);
  const mevcut = tani(t.ekiliUrun ?? '');
  const gecmis = (t.oncekiUrun ?? '').split(/[,;/]+/).map(tani).filter((x): x is string => !!x);
  const son = mevcut ?? gecmis[0];
  const kullanim = t.araziKullanimi || (son ? bahce.includes(son) ? 'bahce' : 'tarla' : null);
  const agac = kullanim === 'bahce';
  const bos = (aciklama: string): DegerlendirmeYanitiDto => ({
    ...ham, sonuclar: [], plan: { donem, aciklama, bahce: agac, bekle: true },
  });
  if (t.uretimAmaci === 'ekili') return bos('Ekili ürün takibi açık. Yeni ekim planlamak için Ürün önerisi istiyorum seçeneğini kullanın.');
  if (kullanim === 'diger') return bos('Tarım dışı alan için ekim önerilmez.');
  if (!kullanim) return bos('Tarla mı, meyve bahçesi mi? Arazi kullanımını veya bilinen son ürünü girin.');
  if (mevcut && bahce.includes(mevcut) !== agac && kullanim !== 'nadas')
    return bos('Ekili ürün ile arazi kullanımı çelişiyor. Öneri için iki bilgiyi kontrol edin.');
  const su = t.sulanabilir === true ? 'var' : t.sulanabilir === false ? 'yok' : 'bilinmiyor';
  const uyumlu = {...p, kullanim8:kullanim, sulamaDurumu:su, ekiliUrun:t.ekiliUrun ?? '', gecmisUrun:t.oncekiUrun ?? ''} as ParselDto;
  const adaylar = atkasOnDegerlendir(uyumlu,t,ham.iklim,kriterler).sonuclar;
  const {hasPh,range,ece} = deger8(p,t);
  const notlar = [
    t.ekimDonemi && t.ekimDonemi < simdi ? 'Kayıtlı dönem geçti, bu ay esas alındı.' : '',
    agac ? 'Mevcut bahçeyi koruyun. Söküm ve yeniden tesis maliyeti hesaplanmadan tür değişikliği önerilmez.'
      : 'Ağaç ve bağ tesisi gerektiren seçenekler dışarıda bırakıldı.',
    su==='var' ? 'Sulama var. Debi ve su kalitesini doğrulayın.' : su==='yok' ? 'Sulama yok. Yalnız kuru tarım adayları incelendi.' : 'Sulama bilinmiyor. Sulu üretim önerisi kapalı.',
    !ham.iklim.aylikOrtalamalar ? 'Parselin aylık iklim verisi alınamadı.' : '',
    !hasPh ? 'Tahlil pH değeri eksik. Liste ön inceleme içindir.' : '',
    !t.araziKullanimi ? 'Kullanım son ürün beyanından çıkarıldı. Tarlada doğrulayın.' : '',
  ];
  const mevcutAgac = agac && son && bahce.includes(son) ? son : null;
  if (agac && su !== 'var') return bos('Bahçe için yeni dikim önerisi yok. Mevcut ağaçları sökmeden önce su kaynağı ve yaz su açığını değerlendirin.');
  if (agac && t.ekiliUrun?.trim() && !mevcut) return bos('Bildirdiğiniz ağaç için karşılaştırılabilir kriter yok. Mevcut bahçeyi değiştirmeden yerinde değerlendirin.');
  const liste = adaylar.flatMap((aday, sira) => {
    const ad = aday.urunAdi;
    if (agac ? !bahce.includes(ad) || (mevcutAgac && ad!==mevcutAgac)
      : !Object.hasOwn(takvim,ad) || (su!=='var' && !kuru.has(ad))) return [];
    const aylar = mevcutAgac ? [ay] : agac ? [11,12,1,2,3] : takvim[ad];
    const fark = Math.min(...aylar.map(a => (a-ay+12)%12));
    const zaman = ayAdi(hedef,fark);
    const hava = ham.iklim.aylikOrtalamalar?.[(ay-1+fark)%12];
    const puan = ham.sonuclar.find(u => u.urunAdi===ad);
    const ayni = !agac && (mevcut===ad || gecmis.includes(ad));
    const aile = !agac && aileler.some(a => a.includes(ad) && son && a.includes(son));
    const tuz = ece!=null && esik[ad]!=null && ece>esik[ad];
    const tuzBelirsiz = ece!=null && esik[ad]==null && adaylar.some(a=>esik[a.urunAdi]!=null && ece>esik[a.urunAdi] && (agac ? bahce.includes(a.urunAdi) : su==='var' ? !!takvim[a.urunAdi] : kuru.has(a.urunAdi)));
    const ph = hasPh && range && ideal[ad] && (range[0]<ideal[ad][0] || range[0]>ideal[ad][1]);
    const don = hava && hava.donluGun>0 && !agac && [4,5,6].includes(hava.ay);
    const risk = Boolean(tuz || ph || don || puan?.tasfiyeDurumu==='Düşük' ||
      (agac && !mevcutAgac && ham.iklim.donRiski==='Yüksek'));
    const zamanNotu = mevcutAgac ? 'Mevcut ağaçların bakımını önceleyin.'
      : (agac ? 'Yeni fidan için tahmini dönem · ' : 'Planlama dönemi · ') + zaman +
        (fark ? '. Seçilen ayda ekim planlamayın.' : '.');
    const gerekceler = [
      zamanNotu,
      ayni ? 'Bu ürün geçmişte var. Üst üste üretim yerine farklı aileyi önceleyin.'
        : aile ? 'Son ürünle aynı ailede. Münavebe avantajı sınırlı.'
        : son && !agac ? son+' sonrasında farklı ürün grubuna geçiş adayı.' : '',
      hava ? 'Geçmiş yıllarda '+zaman.split(' ')[0]+' ortalaması '+hava.sicaklik.toLocaleString('tr-TR')+' °C, '+hava.yagisMm.toLocaleString('tr-TR')+' mm yağış, '+hava.donluGun.toLocaleString('tr-TR')+' donlu gün.' : '',
      tuzBelirsiz ? 'Ölçülen ECe için ürün eşiği bilinmiyor. Tuz toleransını doğrulayın.' : '',
      agac && ham.iklim.donRiski==='Yüksek' ? 'İlkbahar don riski yüksek. Çiçeklenme zamanını kontrol edin.' : '',
      don ? 'Tarihsel don görüldü. Toprak sıcaklığı ve kısa vadeli tahmini doğrulamadan ekmeyin.' : '',
      agac ? 'Çeşit, anaç, çiçeklenme donu ve drenaj için bahçede inceleme gerekir.' : '',
      ad==='Mısır (silajlık)' && hava?.ay===6 ? 'İkinci ürün için önce hasat tarihini ve sulama süresini doğrulayın.' : '',
      ilcedeKayitli.has(ad) ? 'Lapseki üretim kaynaklarında yer alıyor.' : 'İlçe kaydı doğrulanmadı. Bölgesel alternatif olarak değerlendirin.',
      ...aday.gerekceler, ...(puan?.gerekceler ?? []),
    ].filter(Boolean);
    const sonuc = {...(puan ?? aday), gerekceler, ekimKisiti:risk || tuzBelirsiz,
      eksikVeriUyarisi: risk || tuzBelirsiz ? 'Önce kısıtı doğrulayın' : aday.eksikVeriUyarisi};
    return [{sonuc, fark, risk, tuzBelirsiz, yerel:ilcedeKayitli.has(ad), rotasyon:ayni?2:aile?1:0, sira}];
  }).sort((a,b)=>Number(a.risk)-Number(b.risk) || a.fark-b.fark ||
    Number(a.tuzBelirsiz)-Number(b.tuzBelirsiz) || a.rotasyon-b.rotasyon ||
    Number(b.yerel)-Number(a.yerel) || b.sonuc.ileSkoru-a.sonuc.ileSkoru || a.sira-b.sira);
  const ilk = liste[0];
  if (!ilk) return bos('Bu koşullarda doğrulanabilir aday bulunamadı.');
  if (ilk.risk || ilk.tuzBelirsiz) notlar.push('Toprak veya iklim kısıtları doğrulanmadan bir ürün öne çıkarılamıyor.');
  else if (ilk.fark && !mevcutAgac) notlar.push('İlk uygun planlama dönemi '+ayAdi(hedef,ilk.fark)+'.');
  if (mevcut && !agac) notlar.push('Yeni ekim için mevcut ürünün hasadını bekleyin.');
  return {...ham, sonuclar:liste.map(x=>x.sonuc), plan:{
    donem, hedef, aciklama:notlar.filter(Boolean).join(' '), bahce:agac,
    ilkAday:ilk.risk || ilk.tuzBelirsiz ? undefined : ilk.sonuc.urunAdi,
    bekle:!!(ilk.risk || ilk.fark || mevcut || hedef!==simdi),
  }};
}
