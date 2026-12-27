import {useState} from 'react';
import {CalendarDays,ChevronLeft,ChevronRight,Bell,Download,Sprout,Check,Plus} from 'lucide-react';
import {amacSec,ekimHatasi,gozlemSifirla,takip} from '../../engine/tarlaIkizi.ts';
import {ekle,profil,takvim,type Is} from '../../engine/uretimTakvimi.ts';
import {iCal} from '../../engine/takvimDosyasi.ts';
import type {Bildirimler} from '../../hooks/useTakvimBildirimleri.ts';
import type {ParselDto,ToprakAnaliziDto,TakvimVerisi,TakvimIslemi} from '../../types/tarim.ts';
import {tr,type Weather,type Book} from '../../logic9.ts';
import {urunler} from './UretimSecimi.tsx';
import {IsGideri} from '../../Season9.tsx';
import './uretimTakvimi.css';

export type TakvimBaglantisi={
  bildirim:Bildirimler;
  takvimKaydet:(id:number,veri:TakvimVerisi)=>Promise<void>;
  ekimKaydet:(p:ParselDto,t:ToprakAnaliziDto)=>Promise<void>;
};
type Props=TakvimBaglantisi & {
  p:ParselDto; yil:number; hedef?:string; git:(tarih:string)=>void; isler:Is[]; hava?:Weather; kilit:boolean;
  defter?:Book; gider:(b:Book)=>Promise<boolean>; calistir:(is:()=>Promise<void>)=>Promise<boolean>;
};
const aylar=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const ayNo=(d:string)=>Number(d.slice(5,7))-1;
const tarihEtiketi=(d:string)=>Number(d.slice(8))+' '+aylar[ayNo(d)];

export function BildirimKutusu({bildirim:b,git}:{bildirim:Bildirimler;git:(p:ParselDto,tarih:string)=>void}){
  if(!b.liste.length)return null;
  return <section className="ut-bildirim" aria-label="Yaklaşan işlemler">
    <h2><Bell size={19}/> Yaklaşan işler · {b.liste.length}</h2>
    <div className="a9chips">{b.liste.slice(0,4).map(({p,is})=>
      <button key={p.id+'-'+is.id} onClick={()=>git(p,is.date)}>
        <b>{is.date===b.tarih?'Bugün':tarihEtiketi(is.date)}</b> · {p.parselAdi} · {is.title} →
      </button>)}</div>
    {b.liste.length>4&&<details><summary>Diğer {b.liste.length-4} işi göster</summary>
      {b.liste.slice(4).map(({p,is})=><button key={p.id+'-'+is.id} onClick={()=>git(p,is.date)}>
        {tr(is.date)} · {p.parselAdi} · {is.title}</button>)}</details>}
  </section>
}

function EkimFormu({p,ekimKaydet,calistir,bildirim}:{p:ParselDto}&Pick<Props,'ekimKaydet'|'calistir'|'bildirim'>){
  const t=p.toprak??{};
  const [ad,urun]=useState(takip(t)?t.ekiliUrun??'':'');
  const [tarih,sec]=useState(t.ekimTarihi??'');
  const [su,sula]=useState(t.sulanabilir==null?'':t.sulanabilir?'var':'yok');
  const degisti=ad.trim()!==t.ekiliUrun||tarih!==t.ekimTarihi;
  const yeni={...t,...amacSec(t,'ekili'),ekiliUrun:ad.trim(),ekimTarihi:tarih,ekiliYil:+tarih.slice(0,4),
    sulanabilir:su===''?null:su==='var',...(degisti?{...gozlemSifirla,beklenenVerim:null}:{})};
  const hata=ekimHatasi(yeni,bildirim.tarih);
  return <details open={!t.ekimTarihi} className="ut-form"><summary><Sprout size={18}/> {t.ekimTarihi?'Ürün ve tarihi düzenle':'Ürün ve ekim tarihi gir'}</summary>
    <form onSubmit={async e=>{
      e.preventDefault();
      if(hata)return;
      if(degisti&&t.ekiliUrun&&!confirm('Ekili ürün kaydı değişecek. Önceki gözlem ve verim beklentisi temizlenecek. Devam edilsin mi?'))return;
      await calistir(()=>ekimKaydet(p,yeni));
    }}>
      <label>Ekili ürün<input list="ut-urun" value={ad} placeholder="Örn. Buğday" required maxLength={100} onChange={e=>urun(e.target.value)}/></label>
      <datalist id="ut-urun">{urunler.map(x=><option key={x} value={x}/>)}</datalist>
      <label>Ekim veya dikim tarihi<input required type="date" min="1000-01-01" max={bildirim.tarih} value={tarih} onChange={e=>sec(e.target.value)}/></label>
      <label>Sulama imkânı<select value={su} onChange={e=>sula(e.target.value)}>
        <option value="">Bilinmiyor</option><option value="yok">Kuru tarım</option><option value="var">Var</option>
      </select></label>
      <button className="primary" disabled={!!hata}>Tarlaya kaydet</button>
    </form>
    <p>{hata||'Kayıt tarla özetini ve ürün kataloğunu da günceller.'}</p>
  </details>;
}

export function UretimTakvimi(props:Props){
  const {p,yil,isler,hava,bildirim:b,calistir,takvimKaydet}=props;
  const t=p.toprak??{}, simdi=b.tarih;
  const bilgi=profil(t,simdi);
  const veri=p.takvim??{surum:0,hatirlatmaGun:3,islemler:[]};
  const sonraki=bilgi?.tarlaTipi&&+bilgi.ekim.slice(0,4)===yil&&bilgi.kod!=='yonca'
    ?takvim(p,yil+1,simdi).filter(i=>i.kaynak!=='Kişisel'):[];
  const donem=[...isler,...sonraki];
  const onemli=donem.filter(i=>!['Hastalık','Sulama','Kişisel'].includes(i.grup));
  const acik=isler.filter(i=>!i.done&&i.date>=simdi);
  const [ay,aySec]=useState(()=>ayNo(props.hedef??acik[0]?.date??isler.at(-1)?.date??(yil===+simdi.slice(0,4)?simdi:yil+'-01-01')));
  const [filtre,suz]=useState('Ay');
  const [gun,gunSec]=useState(props.hedef??'');
  const [tur,turSec]=useState('');
  const [ad,adYaz]=useState('');
  const ayBas=yil+'-'+String(ay+1).padStart(2,'0')+'-01';
  const [tarih,tarihYaz]=useState(yil===+simdi.slice(0,4)?simdi:ayBas);
  const bas=(new Date(ayBas).getUTCDay()+6)%7;
  const sayi=new Date(Date.UTC(yil,ay+1,0)).getUTCDate();
  const liste=isler.filter(i=>(!tur||i.grup===tur)&&(
    filtre==='Ay'?gun?i.date===gun:ayNo(i.date)===ay:
    filtre==='Sıradakiler'?!i.done&&i.date>=simdi:
    filtre==='Geçenler'?!i.done&&i.date<simdi:
    filtre==='Bitenler'?i.done:true));
  const degistir=(a:number,d='')=>{aySec(a);gunSec(d);suz('Ay');turSec('')};
  const kaydet=(islemler:TakvimIslemi[],hatirlatmaGun=veri.hatirlatmaGun)=>
    calistir(()=>takvimKaydet(p.id!,{...veri,islemler,hatirlatmaGun}));
  async function duzenle(i:Is,durum:TakvimIslemi['durum']|'sil',d=i.date){
    const diger=veri.islemler.filter(o=>o.id!==i.id);
    if(durum!=='sil'&&(i.kaynak==='Kişisel'||durum!=='acik'||d!==i.ilkTarih))
      diger.push({id:i.id,tarih:d,durum,...(i.kaynak==='Kişisel'?{baslik:i.title,urun:i.crop}:{})});
    if(await kaydet(diger)&&d!==i.date)degistir(ayNo(d),d);
  }
  function indir(){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([iCal(p,donem,simdi)],{type:'text/calendar;charset=utf-8'}));
    a.download='ATKAS-'+p.id+'-'+yil+'.ics';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  }
  const ekim=bilgi?.ekim;
  return <fieldset disabled={props.kilit} className="ut">
    <section className="ut-ust">
      <div className="a9line"><h2><CalendarDays size={24}/> Üretim takvimi · {yil}</h2>
        <button disabled={!donem.some(i=>!i.done&&i.date>=simdi)} onClick={indir}><Download size={16}/> Takvimi indir (.ics)</button></div>
      <h3>{p.parselAdi} · {bilgi?.ad||'Ekim kaydı bekleniyor'}</h3>
      {bilgi&&<p>{bilgi.fide?'Fide dikimi':bilgi.bahce?'Dikim':'Ekim'} · {tr(bilgi.ekim)}　{t.sulanabilir===true?'Sulu tarım':t.sulanabilir===false?'Kuru tarım':'Sulama belirtilmedi'}
        {!t.tahlilYok&&t.toprakTeksturu?' · '+t.toprakTeksturu:''}</p>}
      <EkimFormu key={JSON.stringify([p.id,t.ekimTarihi,t.ekiliUrun,t.sulanabilir])} {...props}/>
      {!bilgi?<p>Yalnızca gerçekleşen ekimi kaydedin. Boş tarlanın ürün önerileri Genel bakış’ta. Planladığınız işler için aşağıdan kişisel görev ekleyebilirsiniz.</p>:
        !bilgi.bahce&&!bilgi.tarlaTipi?<p>Bu ürün için dönem bilgisi yok. Tarihleri kişisel iş olarak ekleyebilirsiniz.</p>:
        <p>İşlemler yaklaşık kontrol tarihleridir. Çeşit ve hava koşullarına göre günleri değiştirin.
          {bilgi.bahce?' Genç bahçelerde hasat öngörülmez.':''}
          {t.sulanabilir!==true?' Sulama kontrolü yalnızca sulama imkânı olan parsellerde eklenir.':''}
          {' '}<a href="https://www.fao.org/4/x0490e/x0490e0b.htm" target="_blank" rel="noreferrer">FAO dönem rehberi ↗</a></p>}
      {onemli.length>0&&<div className="ut-evreler" aria-label="Üretim aşamaları">
        {onemli.map(i=><button key={i.id} onClick={()=>+i.date.slice(0,4)===yil?degistir(ayNo(i.date),i.date):props.git(i.date)}>
          <small>{i.grup}</small><b>{tr(i.date)}</b>
        </button>)}
      </div>}
      {sonraki.length>0&&<p>Bu üretim dönemi {yil+1} yılına uzanıyor. Tarihe dokunarak ilgili aya geçebilirsiniz. İndirilen dosyaya sonraki yılın bu ürüne ait işleri de eklenir.</p>}
      <div className="ut-uyari">
        <label>Bu tarla için hatırlat<select value={veri.hatirlatmaGun} onChange={e=>void kaydet(veri.islemler,+e.target.value)}>
          {[0,1,3,7].map(n=><option key={n} value={n}>{n?n+' gün önceden':'Aynı gün'}</option>)}</select></label>
        <button onClick={()=>void b.degistir()} aria-pressed={b.acik}><Bell size={17}/>{b.acik?'Cihaz bildirimlerini kapat':'Cihaz bildirimlerini aç'}</button>
      </div>
      <p role="status">{b.hata||'ATKAS açıkken tüm tarlaların yaklaşan işleri bildirilir. Kapalıyken de hatırlatma almak için dosyayı telefon takviminize aktarın. Değişiklikler otomatik eşitlenmez.'}</p>
    </section>
    <div className="ut-ana">
      <div>
        <section>
          <div className="a9line">
            <button aria-label="Önceki ay" disabled={!ay} onClick={()=>degistir(ay-1)}><ChevronLeft size={18}/></button>
            <h2>{aylar[ay]} {yil}</h2>
            <button aria-label="Sonraki ay" disabled={ay===11} onClick={()=>degistir(ay+1)}><ChevronRight size={18}/></button>
          </div>
          <div className="ut-ay">{['Pt','Sa','Ça','Pe','Cu','Ct','Pz'].map(x=><span key={x}>{x}</span>)}
            {Array.from({length:sayi},(_,i)=>{
              const d=ekle(ayBas,i),gunluk=isler.filter(o=>o.date===d);
              return <button key={d} style={i===0?{gridColumnStart:bas+1}:undefined}
                aria-label={tarihEtiketi(d)+' · '+gunluk.length+' iş'} aria-current={d===simdi?'date':undefined}
                aria-pressed={gun===d&&filtre==='Ay'} onClick={()=>{degistir(ay,gun===d?'':d);tarihYaz(d)}}>
                {i+1}{gunluk.length>0&&<i className={gunluk.every(x=>x.done)?'bitti':''}/>}</button>;
            })}
          </div>
          <p>Turuncu nokta açık işi, yeşil nokta kapanmış işi gösterir. Liste için güne dokunun.</p>
          <button onClick={()=>degistir(ay)}>Ayın tamamı</button>
        </section>
        <section><h2>Kişisel iş ekle</h2>
          <form onSubmit={async e=>{
            e.preventDefault();
            if(!ad.trim()||!tarih)return;
            if(isler.some(i=>i.date===tarih&&i.title===ad.trim())&&!confirm('Bu iş zaten var. Tekrar eklensin mi?'))return;
            if(await kaydet([...veri.islemler,{id:'el-'+crypto.randomUUID(),baslik:ad.trim(),tarih,durum:'acik',urun:t.ekiliUrun}])){
              adYaz('');degistir(ayNo(tarih),tarih);
            }
          }}>
            <label>Yapılacak iş<input required maxLength={120} placeholder="Örn. Toprak örneği al" value={ad} onChange={e=>adYaz(e.target.value)}/></label>
            <label>Tarih<input required type="date" min={yil+'-01-01'} max={yil+'-12-31'} value={tarih} onChange={e=>tarihYaz(e.target.value)}/></label>
            <button className="primary" disabled={!ad.trim()}><Plus size={16}/> Takvime ekle</button>
          </form>
        </section>
      </div>
      <section className="ut-liste">
        <div className="a9line"><h2>{filtre==='Ay'?gun?tarihEtiketi(gun):aylar[ay]:filtre} · {liste.length} iş</h2>
          <select aria-label="İş türü" value={tur} onChange={e=>turSec(e.target.value)}>
            <option value="">Tüm iş türleri</option>{[...new Set(isler.map(i=>i.grup))].map(g=><option key={g}>{g}</option>)}
          </select>
        </div>
        <div className="a9chips">{['Ay','Sıradakiler','Geçenler','Bitenler','Tüm yıl'].map(f=>
          <button aria-pressed={filtre===f} key={f} onClick={()=>{suz(f);gunSec('')}}>{f}</button>)}</div>
        {!liste.length&&<p>Bu seçimde iş yok. Başka bir ay veya sezon seçebilir, kendi işinizi ekleyebilirsiniz.</p>}
        {liste.map(i=>{
          const havaGun=hava?.days.find(g=>g.date===i.date);
          const risk=havaGun&&(havaGun.low<=0||havaGun.storm||havaGun.hail);
          const bagli=props.defter?.kayitlar.some(x=>x.tur==='gider'&&x.not===i.title&&x.tarih===i.date);
          const durum=i.durum==='bitti'?'Tamamlandı':i.durum==='atla'?'Atlandı':i.date===simdi?'Bugün':i.date<simdi?'Tarih geçti':i.date<=ekle(simdi,veri.hatirlatmaGun)?'Yaklaşıyor':'Planlandı';
          return <article key={i.id} className="ut-is">
            <time dateTime={i.date}><strong>{+i.date.slice(8)}</strong>{aylar[ayNo(i.date)].slice(0,3)}</time>
            <div>
              <small>{i.grup} · {i.kaynak} · <b>{durum}</b></small>
              <h3>{i.title}</h3><p>{i.aciklama}{i.kaynak==='Kişisel'&&i.crop?' · '+i.crop:''}</p>
              {i.kaynak==='Düzenlendi'&&<p>İlk tahmin · {tr(i.ilkTarih)}</p>}
              {havaGun&&<p className={risk?'a9warn':''}>Hava tahmini · {havaGun.low}–{havaGun.high} °C · {havaGun.rain} mm yağış. {risk?'Don veya fırtına riskini kontrol edin.':''}</p>}
              {i.kaynak!=='Beyan'&&!bagli&&<div className="a9chips">
                {i.done?<button onClick={()=>void duzenle(i,'acik')}>Yeniden aç</button>:<>
                  {i.date<=simdi&&<button className="primary" onClick={()=>void duzenle(i,'bitti')}><Check size={15}/> Tamamla</button>}
                  <details><summary>Tarihi değiştir</summary><form onSubmit={e=>{
                    e.preventDefault();void duzenle(i,'acik',String(new FormData(e.currentTarget).get('tarih')));
                  }}><input aria-label="Yeni tarih" name="tarih" type="date" required defaultValue={i.date}
                    min={i.kaynak!=='Kişisel'&&ekim&&ekim>yil+'-01-01'?ekim:yil+'-01-01'} max={yil+'-12-31'}/>
                    <button>Kaydet</button></form></details>
                  <button onClick={()=>void duzenle(i,'atla')}>Atla</button>
                </>}
                {i.kaynak==='Kişisel'&&<button onClick={()=>{if(confirm('Bu kişisel iş silinsin mi?'))void duzenle(i,'sil')}}>Sil</button>}
              </div>}
              {props.defter&&i.durum==='bitti'&&<IsGideri b={props.defter} t={i} save={props.gider}/>}
            </div>
          </article>
        })}
      </section>
    </div>
  </fieldset>;
}
