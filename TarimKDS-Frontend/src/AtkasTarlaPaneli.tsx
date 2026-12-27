import {TarlaKatalogu} from './components/ortak/TarlaKatalogu.tsx';
import { TarlaIkizi } from './components/ortak/TarlaIkizi.tsx';
import { takip } from './engine/tarlaIkizi.ts';
import BitkiRehberi from './components/rehber/BitkiRehberi.tsx';
import UrunKatalogu from './components/rehber/UrunKatalogu.tsx';
import { EkimOnerisi } from './components/ortak/EkimOnerisi.tsx';
// ATKAS_PRO_9
// ATKAS_TOPRAK_V8
// ATKAS_UYDU_V5
// ATKAS_BITKI_SAGLIGI_V4
// ATKAS_EKONOMI_V3
// ATKAS_GUVENILIR_PILOT_V2
// ATKAS_CBS_V1
import { useEffect, useState } from 'react';
import {Panel8,type Uygula8} from './Panel8.tsx';
import {ekimPlani} from './engine/ekimPlani.ts';
import {LAPSEKI_URUN_KRITERLERI} from './data/lapsekiVerileri.ts';
import { AtkasMuhasebe,UrunEkonomi } from './AtkasEkonomiPaneli.tsx';
import {AtkasBitkiSagligi,KatalogGorsel,KatalogAyrinti, type KatalogV4Kayit} from './AtkasSaglikPaneli.tsx';
import {AtkasUyduPaneli} from './AtkasUyduPaneli.tsx';
import { BesinDongusuGrafigi } from './components/ortak/BesinDongusuGrafigi.tsx';
import type { ParselDto, ToprakAnaliziDto, IklimOzetiDto, DegerlendirmeYanitiDto } from './types/tarim.ts';

type Kategori = 'ilac' | 'gubre' | 'tohum' | 'hastalik' | 'zararli' | 'yabanci_ot' | 'bitki_besleme';
type Kayit = KatalogV4Kayit & {kategori:Kategori};
const kategoriler: { id: Kategori; ad: string }[] = [
  {id:'ilac',ad:'Zirai ilaçlar'}, {id:'gubre',ad:'Gübreler'}, {id:'tohum',ad:'Tohumlar'}, {id:'hastalik',ad:'Hastalıklar'}, {id:'zararli',ad:'Zararlılar'}, {id:'yabanci_ot',ad:'Yabancı otlar'}, {id:'bitki_besleme',ad:'Bitki besleme'}
];
const norm = (s: string) => s.trim().toLocaleLowerCase('tr-TR');
const guvenliUrl = (s: unknown): s is string => { try { return typeof s === 'string' && new URL(s).protocol === 'https:'; } catch { return false; } };
function kayitMi(x: unknown): x is Kayit {
  if (!x || typeof x !== 'object') return false;
  const r = x as Record<string, unknown>;
  return kategoriler.some(k=>k.id===r.kategori) && typeof r.ad==='string' && !!r.ad.trim() && typeof r.kaynak==='string' && !!r.kaynak.trim() && guvenliUrl(r.kaynakUrl) && (r.urunId===undefined || Number.isInteger(r.urunId)) && Array.isArray(r.bitkiler) && r.bitkiler.every(b=>typeof b==='string') && ['not','etkenMadde','firma','ruhsatNo','dogrulamaTarihi','gorselUrl','bkuUrl'].every(k=>r[k]===undefined || typeof r[k]==='string') && (r.eslesmeler===undefined || (Array.isArray(r.eslesmeler) && r.eslesmeler.every((e:unknown)=>{if(!e||typeof e!=='object')return false;const a=e as Record<string,unknown>;return typeof a.bitki==='string'&&typeof a.hedef==='string'&&(a.bkuUrl===undefined||guvenliUrl(a.bkuUrl))&&(a.etiketUrl===undefined||guvenliUrl(a.etiketUrl));})));
}
import {Pro9,type Hub9} from './Pro9.tsx';
interface Props {
  hub9:Hub9;
  parsel: ParselDto; toprak: ToprakAnaliziDto; iklim: IklimOzetiDto; sonuc: DegerlendirmeYanitiDto | null; yukleniyor: boolean; kayitMesaji: string | null;
  onHarita: () => void; onKayitlar: () => void; onAnaliz: () => void; uygula8: Uygula8; onCikis: () => void;
}
const button = 'rounded-xl border border-[#DCE1D6] bg-white px-4 py-2.5 text-sm font-bold text-[#1E4620] hover:bg-[#E8EFE4] disabled:opacity-50';
const card = 'rounded-2xl border border-[#DCE1D6] bg-white p-5';
export function AtkasTarlaPaneli({hub9,parsel,toprak,iklim,sonuc:uzak8,uygula8,yukleniyor,kayitMesaji,onHarita,onKayitlar,onAnaliz,onCikis}: Props) {
  const [sezon9,setSezon9]=useState(()=>new Date(Date.now()+10800000).getUTCFullYear());
  const [sekme,setSekme] = useState<'merkez'|'ozet'|'ekonomi'|'muhasebe'|'saglik'|'uydu'|Kategori>('merkez');
  const [arama,setArama] = useState('');
  const [bitki,setBitki] = useState('');
  const [kayitlar,setKayitlar] = useState<Kayit[]>([]);
  const [durum,setDurum] = useState('Katalog yükleniyor…');
  useEffect(()=>{ const controller = new AbortController();
    fetch('/atkas-bilgi-bankasi.json', {signal:controller.signal,cache:'no-store'}).then(async r=>{if(!r.ok) throw Error('Dosya bulunamadı');return r.json();}).then((d:unknown)=>{
      if(!d || typeof d!=='object' || !('kayitlar' in d) || !Array.isArray(d.kayitlar) || !d.kayitlar.every(kayitMi)) throw Error('Katalog biçimi geçersiz');
      setKayitlar(d.kayitlar);setDurum(d.kayitlar.length ? `${d.kayitlar.length} katalog kaydı yüklendi.` : 'Henüz katalog kaydı aktarılmadı.');
    }).catch(()=>{if(!controller.signal.aborted)setDurum('Katalog okunamadı. Veri dosyasını kontrol edin.');});return ()=>controller.abort();},[]);
  parsel={...parsel,toprak,kullanim8:toprak.araziKullanimi??'',sulamaDurumu:toprak.sulanabilir==null?'bilinmiyor':toprak.sulanabilir?'var':'yok',
    ekiliUrun:toprak.ekiliUrun??'',ekiliYil:toprak.ekiliYil??undefined,gecmisUrun:toprak.oncekiUrun??''};
  const sonuc=uzak8??ekimPlani(parsel,toprak,{iklim,sonuclar:[],eksikToprakVerisi:true},LAPSEKI_URUN_KRITERLERI);
  const sonuclar = yukleniyor ? [] : (sonuc?.sonuclar ?? []);
  const bitkiler = Array.from(new Set([...sonuclar.map(s=>s.urunAdi),...kayitlar.flatMap(k=>k.bitkiler)])).sort((a,b)=>a.localeCompare(b,'tr'));
  const filtreli = kayitlar.filter(k=>k.kategori===sekme && (!bitki||(!k.bitkiler.length&&['gubre','bitki_besleme'].includes(k.kategori))||k.bitkiler.some(b=>norm(b)===norm(bitki))) && (!arama||norm([k.ad,k.firma,k.etkenMadde,k.ruhsatNo,...k.bitkiler,...(k.eslesmeler||[]).map(e=>e.hedef)].filter(Boolean).join(' ')).includes(norm(arama))));
  const goster = (v: unknown, birim='') => v===null||v===undefined||v==='' ? 'Veri yok' : `${v}${birim}`;
  const rehber = sekme==='hastalik'||sekme==='zararli'||sekme==='yabanci_ot'||sekme==='bitki_besleme' ? sekme : null;
  const katalog = sekme==='ilac'||sekme==='gubre'||sekme==='tohum' ? sekme : null;
  if(sekme==='merkez')return <Pro9 {...hub9} initYear={sezon9} setYear={setSezon9} p={parsel} r={sonuc} busy={yukleniyor} map={onHarita} logout={onCikis} open={s=>setSekme(s)}/>;
  return <div className="h-[100dvh] overflow-y-auto bg-[#F5F6F3] text-[#1C261D]">
    <header className="border-b border-[#DCE1D6] bg-white"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8"><div><div className="text-2xl font-black tracking-tight text-[#1E4620]"><span style={{display:"inline-block",width:124,height:27,position:"relative",overflow:"hidden",verticalAlign:"middle",background:"#fff",borderRadius:4}}><img alt="ATKAS" src="/ak7/logo.webp" style={{position:"absolute",width:"145%",maxWidth:"none",height:"auto",left:"-22.5%",top:"-292%"}} /></span></div><div className="text-xs text-[#58635A]">Topraktan Teknolojiye</div></div><div className="flex flex-wrap gap-2"><button className={button} onClick={()=>setSekme('merkez')}>Kontrol paneli</button><button className={button} onClick={onKayitlar}>Kayıtlı tarlalar</button><button className={button} onClick={onHarita}>Haritayı aç</button><button className={button} onClick={onCikis}>{hub9.guest?'Ana sayfa':'Çıkış yap'}</button></div></div></header>
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-8">
      <section className="rounded-3xl bg-[#1E4620] p-6 text-white sm:p-8"><p className="text-xs font-bold uppercase tracking-widest text-[#F3D792]">Tarla yönetim paneli</p><h1 className="mt-2 text-3xl font-black">{parsel.parselAdi || 'Seçili tarla'}</h1><p className="mt-2 text-white/80">{parsel.koyMahalle || 'Konum belirtilmedi'} · {goster(parsel.alanDekar,' da')} · {parsel.ornekMi ? 'Örnek parsel' : parsel.id!=null ? 'Kayıtlı parsel' : 'Henüz kaydedilmemiş'}</p>{kayitMesaji && <p role="status" className="mt-3 text-sm text-[#F3D792]">{kayitMesaji}</p>}</section>
      <nav aria-label="Tarla modülleri" className="my-5 flex flex-wrap gap-2">{[{id:'ozet' as const,ad:'Tarla özeti ve uygun ürünler'},{id:'ekonomi' as const,ad:'Tohum, fiyat ve kâr planı'},{id:'muhasebe' as const,ad:'Muhasebe defteri'},{id:'saglik' as const,ad:'Bitki sağlığı · Fotoğraf'},{id:'uydu' as const,ad:'Uydu izleme · V5'},...kategoriler].map(k=><button key={k.id} type="button" aria-pressed={sekme===k.id} onClick={()=>{setSekme(k.id);setArama('');setBitki('');}} className={sekme===k.id?'rounded-xl bg-[#1E4620] px-4 py-2.5 text-sm font-bold text-white':button}>{k.ad}</button>)}</nav>
      {sekme==='uydu'? <AtkasUyduPaneli key={JSON.stringify([parsel.id,parsel.poligonKoordinatJson])} parsel={parsel}/>:sekme==='saglik'? <AtkasBitkiSagligi key={String(parsel.id)} parsel={parsel} kayitlar={kayitlar}/>:sekme==='muhasebe'? <AtkasMuhasebe initYear={sezon9} onYear={setSezon9} key={String(parsel.id)} parsel={parsel} onKayitlar={onKayitlar}/>:sekme==='ekonomi'? <UrunEkonomi parsel={parsel} sonuc={sonuc}/>:sekme==='ozet'? <><TarlaIkizi parsel={parsel} toprak={toprak}/>{takip(toprak)&&<TarlaKatalogu parsel={parsel} toprak={toprak}/>}<Panel8 key={JSON.stringify([parsel.id,parsel.poligonKoordinatJson])} parsel={parsel} toprak={toprak} uygula={uygula8} busy={yukleniyor}/>{sonuc.uyduUrun&&<p>Uydu ürün tahmini · {sonuc.uyduUrun.urun} ({sonuc.uyduUrun.yil}) · {sonuc.uyduUrun.kaynak}</p>}{!takip(toprak) && <BesinDongusuGrafigi toprak={toprak} sonuc={sonuc} alanDekar={parsel.alanDekar} />}<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{[['Toprak pH',toprak.tahlilYok?'Tahlil yok':goster(toprak.phDegeri)],['Toprak EC',toprak.tahlilYok?'Tahlil yok':goster(toprak.ecDegeri,' dS/m')],['Organik madde',toprak.tahlilYok?'Tahlil yok':goster(toprak.organikMaddeYuzdesi,' %')],['Yıllık ort. sıcaklık',goster(iklim.yillikOrtalamaSicaklik,' °C')],['Yıllık yağış',goster(iklim.yillikToplamYagisMm,' mm')]].map(([ad,deger])=><div key={ad} className={card}><p className="text-sm text-[#58635A]">{ad}</p><p className="mt-2 text-xl font-bold">{deger}</p></div>)}</div>
      <p className="mt-3 text-xs text-[#58635A]">İklim kaynağı: {iklim.veriKaynagi || 'Mevcut ATKAS iklim verisi; kaynak ayrıntısı belirtilmemiş'}. {iklim.donemAciklamasi}</p>
      {!takip(toprak) && <>{!yukleniyor && <EkimOnerisi key={parsel.id} parsel={parsel} sonuc={sonuc}/>}
      <section id="ak8-sonuc" className={'mt-5 '+card}><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Tarlan için ürün uygunluğu</h2><button className={button} disabled={yukleniyor} onClick={onAnaliz}>{yukleniyor?'Analiz sürüyor…':'Kayıtlı verileri analiz et'}</button></div><p className="mt-2 text-sm text-[#58635A]">Su imkânı ve toprak verilerine göre ön inceleme. Her ürünün altında sıralama gerekçesini bulabilirsiniz.</p>{!yukleniyor && sonuc?.genelUyari && <p className="mt-3 rounded-xl bg-[#FFF4D8] p-3 text-sm">{sonuc.genelUyari}</p>}{!yukleniyor && sonuc?.eksikToprakVerisi && <p className="mt-2 text-sm text-[#8B4618]">Kesin karar için parsel verileri ve yerel kriterler doğrulanmalıdır.</p>}
      {yukleniyor?<p role="status" className="mt-4">Analiz hesaplanıyor…</p>:sonuclar.length===0?<p className="mt-4 text-sm">Ürün listesi için arazi durumunu kontrol edin.</p>:<div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{sonuclar.map((s,i)=><article key={`${s.urunAdi}-${i}`} className="rounded-xl border border-[#DCE1D6] p-4"><div className="flex items-start justify-between gap-2"><h3 className="font-bold">{s.urunAdi}</h3><span className="font-bold text-[#1E4620]">{s.tasfiyeDurumu==='EksikVeri'?'Ön inceleme':goster(s.ileSkoru)+' / 100'}</span></div><p className="mt-1 text-sm">{s.kategori} · {s.tasfiyeDurumu==='EksikVeri'?'Doğrulama gerekli':s.tasfiyeDurumu}</p>{s.eksikVeriUyarisi&&<p className="mt-2 text-xs text-[#8B4618]">{s.eksikVeriUyarisi}</p>}<ul className="mt-3 list-disc space-y-1 pl-4 text-sm text-[#58635A]">{s.gerekceler.map((g,j)=><li key={j}>{g}</li>)}</ul><button className={'mt-3 '+button} onClick={()=>{setBitki(s.urunAdi);setArama('');setSekme('ilac');}}>Bu bitkinin bilgi bankası</button></article>)}</div>}</section></>}</>:<>
      {sekme==='ilac' && (takip(toprak)?<TarlaKatalogu parsel={parsel} toprak={toprak}/>:parsel.id && !yukleniyor?<EkimOnerisi key={parsel.id} parsel={parsel} sonuc={sonuc}/>:null)}
      {rehber && <BitkiRehberi key={rehber} alan={rehber}/>}
      {katalog && <UrunKatalogu key={katalog} alan={katalog} notlar={kayitlar}/>}
      <details className={'uk-ek mt-4 '+card} key={'ek-'+sekme}>
      <summary className="font-bold">ATKAS bilgi bankasındaki ek kayıtlar</summary>
      <section className="mt-3"><h2 className="text-xl font-bold">{kategoriler.find(k=>k.id===sekme)?.ad}</h2><p className="mt-2 text-sm text-[#58635A]">{durum} Katalog kayıtları otomatik tarla reçetesi değildir.</p><div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-sm font-semibold">Katalogda ara<input value={arama} onChange={e=>setArama(e.target.value)} placeholder="Ürün, firma veya etken madde" className="mt-1 block w-full rounded-xl border border-[#DCE1D6] p-3" /></label><label className="text-sm font-semibold">Bitkiye göre filtrele<select value={bitki} onChange={e=>setBitki(e.target.value)} className="mt-1 block w-full rounded-xl border border-[#DCE1D6] p-3"><option value="">Tüm bitkiler</option>{bitkiler.map(b=><option key={b} value={b}>{b}</option>)}</select></label></div>
      <div className="mt-4 rounded-xl bg-[#F5F6F3] p-4 text-sm"><p className="font-bold">Kaynaklar</p><div className="mt-2 flex flex-wrap gap-4"><a className="font-semibold text-[#1E4620] underline" target="_blank" rel="noreferrer" href="https://bku.tarimorman.gov.tr/">Bakanlık BKÜ ruhsat sorgusu ↗</a></div><p className="mt-2">Bitki koruma ürünlerini kullanmadan önce güncel ruhsat, bitki-zararlı eşleşmesi ve etiket kontrolü yapılmalıdır. Gübre planı için toprak analizi ve uzman değerlendirmesi gerekir.</p></div>
      {!filtreli.length?<p className="mt-5 text-sm">Bu filtreye uygun aktarılmış kayıt yok.</p>:<div className="mt-4 grid gap-3 sm:grid-cols-2">{filtreli.map((k,i)=><article className="rounded-xl border border-[#DCE1D6] p-4" key={`${k.ad}-${i}`}><KatalogGorsel key={k.ad} kayit={k}/><h3 className="font-bold">{k.ad}</h3><KatalogAyrinti kayit={k}/><p className="mt-1 text-sm">{[k.firma,k.etkenMadde].filter(Boolean).join(' · ')}</p><p className="mt-2 text-sm">Bitkiler: {k.bitkiler.join(', ')||'Belirtilmemiş'}</p>{k.ruhsatNo&&<p className="text-sm">Beyan edilen ruhsat: {k.ruhsatNo}</p>}{k.dogrulamaTarihi&&<p className="text-xs">Kaynakta belirtilen kontrol: {k.dogrulamaTarihi}</p>}{k.not&&<p className="mt-2 text-sm">{k.not}</p>}<a target="_blank" rel="noreferrer" href={k.kaynakUrl} className="mt-2 inline-block text-sm font-bold text-[#1E4620] underline">{k.kaynak} ↗</a></article>)}</div>}</section></details></>}
      <footer className="py-6 text-center text-xs text-[#58635A]">ATKAS · Tarla yönetimi / Geliştirme sürümü</footer>
    </main></div>;
}
