import type {ParselDto, ToprakAnaliziDto, TakvimIslemi} from '../types/tarim.ts';
import type {Task} from '../logic9.ts';
import {bugun, ikizHesapla, takip} from './tarlaIkizi.ts';
import {bitkiAdi} from './tarlaKatalogu.ts';
import {sade} from '../components/saglik/inceleme.ts';

export type Is = Task & {
  grup:string; aciklama:string; durum:TakvimIslemi['durum']; ilkTarih:string;
  kaynak:'Beyan'|'Tahmin'|'Kişisel'|'Düzenlendi';
};
export function ekle(tarih:string, gun:number) {
  return new Date(Date.parse(tarih)+gun*86400000).toISOString().slice(0,10);
}
export const fark=(a:string,b:string)=>(Date.parse(a)-Date.parse(b))/86400000;

// Açık alanda saha kontrolünü planlamak için yaklaşık günler. FAO 56 tablo 11
// kapsamındaki ürünlerde toplam süreyi tarla ikizinden al. Çiçek ve çıkış için
// verilen günler gözlem hatırlatıcısıdır, parselde evre ölçümü değildir.
type Profil=[sure:number,cikis:number,cicek:number,belirti:string,hasat:string];
const tane='Başak ve tane nemini kontrol edin. Uygunluğu ölçmeden biçime başlamayın.';
const ot='Biçim zamanını kullanım amacına, gelişime ve kurutma koşullarına göre kontrol edin.';
const sebze='İrilik, renk ve sertliği çeşidin pazar olgunluğuyla karşılaştırın. Toplama günlerini ayrıca ekleyin.';
const tarla:Record<string,Profil>={
  bugday:[135,10,85,'Pas çizgileri, külleme ve septorya lekeleri',tane],
  arpa:[135,9,78,'Ağ biçimli lekeler ve pas',tane],
  tritikale:[145,10,90,'Pas ve yaprak lekeleri',tane],
  yulaf:[140,10,90,'Taçlı pas ve yaprak renk değişimi',tane],
  kanola:[235,7,175,'Kök boğazı ve gövde lekeleri','Kapsülleri açıp tohum rengi, nem ve dökülme riskini kontrol edin.'],
  fig:[185,12,155,'Yaprak lekesi ve pas',ot],
  'yem bezelyesi':[175,10,145,'Külleme ve kök boğazı lezyonları',ot],
  'italyan cimi':[175,9,0,'Pas ve seyrek çıkış',ot],
  yonca:[85,8,72,'Yaprak lekeleri ve kök çürüklüğü',ot],
  sorgum:[115,7,75,'Yaprak yanıklığı ve gövde çürüklüğü',ot],
  aycicegi:[130,10,67,'Mildiyö ve tabla çürüklüğü','Tabla arkası ve dane nemini kontrol edin.'],
  misir:[150,9,75,'Yaprak yanıklığı ve koçan çürüklüğü','Dane nemini ve koçan olgunluğunu ölçün.'],
  domates:[145,7,32,'Mildiyö ve yaprak lekeleri',sebze],
  biber:[150,8,40,'Kök boğazı çürüklüğü ve solgunluk',sebze],
  patlican:[150,8,40,'Solgunluk ve yaprak lekeleri',sebze],
  kavun:[120,8,42,'Külleme ve mildiyö',sebze],
  karpuz:[110,9,45,'Solgunluk ve yaprak lekeleri',sebze],
  hiyar:[95,6,32,'Külleme ve mildiyö',sebze],
  marul:[75,7,0,'Mildiyö ve dip çürümesi','Baş sıkılığını ve yaprak iriliğini kontrol edin.'],
  ispanak:[60,9,0,'Mildiyö ve yaprak lekeleri','Sapa kalkmadan önce yaprak boyunu kontrol edin.'],
  sogan:[150,13,0,'Mildiyö ve boyun çürüklüğü','Yaprak yatmasını ve boyun kurumasını kontrol edin.'],
  fasulye:[110,9,43,'Antraknoz ve pas','Bakla rengi ile dane nemini kontrol edin.'],
  bezelye:[100,10,53,'Külleme ve yaprak lekesi','Bakla dolgunluğunu kontrol edin.'],
  nohut:[115,13,55,'Antraknoz ve solgunluk','Baklaların kurumasını ve tane nemini kontrol edin.'],
  patates:[135,20,50,'Mildiyö ve yaprak lekeleri','Örnek yumrularda kabuk olgunluğu ve iriliği kontrol edin.'],
};
// Marmara için ay düzeyinde gözlem başlangıçları. Çeşit, rakım ve
// tomurcuk durumuna göre düzenlenir. İlk yıllarda verim varsayılmaz.
type Bahce=[budama:number,cicek:number,hasat:number,ilkUrunYasi:number,belirti:string];
const bahceler:Record<string,Bahce>={
  seftali:[2,3,6,2,'Yaprak kıvırcıklığı ve çiçek yanıklığı'],
  nektarin:[2,3,6,2,'Yaprak kıvırcıklığı ve meyve çürüklüğü'],
  kiraz:[7,4,5,3,'Çiçek yanıklığı ve zamklanma'],
  erik:[2,3,5,2,'Şarka belirtileri ve çiçek yanıklığı'],
  elma:[2,4,8,2,'Karaleke ve külleme'],
  armut:[2,4,8,3,'Ateş yanıklığı ve karaleke'],
  ayva:[2,4,9,3,'Ateş yanıklığı ve meyve lekeleri'],
  'trabzon hurmasi':[3,5,10,3,'Yaprak lekeleri ve meyve dökümü'],
  ceviz:[3,4,9,4,'Antraknoz ve bakteriyel yanıklık'],
  uzum:[2,5,8,2,'Mildiyö ve külleme'],
  zeytin:[3,5,10,3,'Halkalı leke ve dal kurumaları'],
  badem:[2,3,8,3,'Çiçek yanıklığı ve yaprak lekeleri'],
  kayisi:[2,3,6,3,'Çiçek yanıklığı ve zamklanma'],
  visne:[7,4,6,3,'Çiçek yanıklığı ve yaprak lekeleri'],
  findik:[11,1,8,3,'Külleme ve dal kurumaları'],
  nar:[3,5,10,3,'Meyve lekeleri ve çürüme'],
};
export function profil(t:ToprakAnaliziDto, simdi=bugun()) {
  const ad=t.ekiliUrun?.trim()||'', kod=bitkiAdi(ad), isim=sade(ad);
  const ikiz=ikizHesapla(t,undefined,simdi);
  if(!takip(t)||!t.ekimTarihi||!ikiz)return;
  const ekim=t.ekimTarihi;
  const bahce=Object.hasOwn(bahceler,kod)?bahceler[kod]:null;
  const tip=isim==='yem bezelyesi'?isim:kod;
  const tarlaTipi=Object.hasOwn(tarla,tip)?tarla[tip]:null;
  const fide=['domates','biber','patlican','marul'].includes(kod);
  return {ad,kod,tip,isim,ekim,bahce,tarlaTipi,fide,toplam:ikiz.toplam};
}

export function takvim(p:ParselDto, yil:number, simdi=bugun()):Is[] {
  const t=p.toprak??{}, profilim=profil(t,simdi);
  const isler:Is[]=[];
  const degisim=new Map(p.takvim?.islemler.map(i=>[i.id,i]));
  for(const i of degisim.values()){
    if(!i.baslik||!i.id.startsWith('el-')||+i.tarih.slice(0,4)!==yil)continue;
    isler.push({id:i.id,grup:'Kişisel',kaynak:'Kişisel',title:i.baslik,crop:i.urun||'',date:i.tarih,
      ilkTarih:i.tarih,done:i.durum!=='acik',durum:i.durum,aciklama:'Takvime kendiniz eklediniz.'});
  }
  if(profilim){
    const {ad,kod,tip,isim,ekim,bahce,tarlaTipi,fide,toplam}=profilim;
    const anahtar='oto-'+ekim+'-'+isim+'-';
    const yas=yil-Number(ekim.slice(0,4));
    function yaz(ana:string,tarih:string,grup:string,title:string,aciklama:string){
      if(tarih<ekim)return;
      const id=anahtar+ana;
      const kayit=ana==='ekim'?undefined:degisim.get(id);
      const date=kayit?.tarih??tarih;
      if(+date.slice(0,4)!==yil)return;
      const durum=ana==='ekim'?'bitti':kayit?.durum??'acik';
      isler.push({id,date,title,grup,crop:ad,aciklama,ilkTarih:tarih,done:durum!=='acik',durum,
        kaynak:ana==='ekim'?'Beyan':date===tarih?'Tahmin':'Düzenlendi'});
    }
    yaz('ekim',ekim,'Ekim ve dikim',bahce?'Fidan dikimi':fide?'Fide dikimi':'Ekim','Tarla bilgilerinde kaydettiğiniz tarih.');
    const kum=!t.tahlilYok&&/kum/.test(sade(t.toprakTeksturu??''));
    const kil=!t.tahlilYok&&/kil/.test(sade(t.toprakTeksturu??''));
    const risk=t.hastalikRiski==='yuksek'||t.bitkiSagligi==='belirti'||t.bitkiSagligi==='zayif';
    const besin=t.tahlilYok||t.phDegeri==null?'Güncel toprak tahlili için örnekleme planlayın.':
      'Kayıtlı pH '+t.phDegeri.toLocaleString('tr-TR')+'. Tahlil sonuçlarını ve önceki uygulamaları inceleyin.';
    function izle(bas:string,son:string,belirti:string){
      const kontrol=(ilk:string,aralik:number,fn:(gun:string)=>void)=>{
        for(let gun=ilk;gun<=son;gun=ekle(gun,aralik))fn(gun);
      };
      kontrol(bas,14,gun=>yaz('saglik-'+gun,gun,'Hastalık','Hastalık kontrolü',
        belirti+' için farklı noktalardaki bitkileri karşılaştırın. Şüpheli belirtileri fotoğraflayıp ziraat mühendisine gösterin.'));

      if(t.sulanabilir===true)kontrol(bas,kum?5:7,gun=>yaz('su-'+gun,gun,'Sulama','Sulama ihtiyacını kontrol edin',
        (kum?'Kumlu toprak daha çabuk kuruyabilir. ':kil?'Killi toprakta su birikimini de kontrol edin. ':'')+
        'Kök derinliğindeki nemi ve beklenen yağışı kontrol edin. Sadece tarih geldi diye sulama yapmayın.'));
    }
    if(risk&&t.gozlemTarihi&&t.gozlemTarihi>=ekim&&t.gozlemTarihi<=simdi){
      for(const gun of [1,4,8]){
        const tarih=ekle(t.gozlemTarihi,gun);
        yaz('risk-'+tarih,tarih,'Hastalık','Riskli alanı yeniden inceleyin','Kaydettiğiniz gözlem nedeniyle ek kontrol. Belirtiler yayılıyorsa uzman desteği alın.');
      }
    }
    if(bahce&&yas>=0){
      const [budama,cicek,hasat,yasSiniri,belirti]=bahce;
      const ay=(n:number)=>yil+'-'+String(n).padStart(2,'0')+'-01';
      if(yas<=1)yaz('tutma',ekle(ekim,14),'Çıkış ve gelişim','Fidan tutumunu kontrol edin','Kök çevresini, hereği ve sürgünleri inceleyin.');
      if(yas>0)yaz('budama-'+yil,ay(budama),'Budama','Budama zamanını değerlendirin',
        'Ağacın yaşı, türü ve gelişimine göre şekil veya ürün budamasını uzmanla planlayın. Yağış ve don riskini kontrol edin.');
      yaz('besin-'+yil,ay(3),'Gübreleme','Bahçe besleme planını gözden geçirin',besin+' Yaprak analizi ve ağaç yaşını dikkate alın.');
      if(yas>0)yaz('cicek-'+yil,ay(cicek),'Çiçeklenme','Çiçek ve don kontrolü','Tomurcukları ve çiçekleri kontrol edin. Çiçeklenme başlamışsa yerel don tahminini izleyin.');
      if(yas>=yasSiniri)yaz('hasat-'+yil,ay(hasat),'Hasat','Meyve olgunluğunu izleyin','Çeşidin erkenciliğine ve meyve tutumuna bakın. Bu ay, ilk olgunluk kontrolü içindir.');
      izle(ekim>ay(3)?ekim:ay(3),ay(11),belirti);
    }else if(tarlaTipi){
      const [normal,cikis,cicek,belirti,hasat]=tarlaTipi;
      const ay=+ekim.slice(5,7), kis=ay>=9||ay===1;
      const kislik=kis&&['bugday','arpa','tritikale','yulaf'].includes(kod);
      const silaj=kod==='misir'&&isim.includes('silaj');
      const bicim=isim.includes('yesil ot');
      const baharYemi=!kis&&['fig','yem bezelyesi','italyan cimi','kanola'].includes(tip);
      const gun=silaj?115:baharYemi?(kod==='kanola'?125:90):bicim&&kod==='yulaf'?(kis?170:90):toplam??(kislik?215:normal);
      const tarih=(n:number)=>ekle(ekim,n);
      yaz('cikis',tarih(cikis),'Çıkış ve gelişim',fide?'Fide tutumu':'Çimlenme ve çıkış',
        fide?'Solmuş veya tutmamış fideleri ve kök çevresindeki nemi kontrol edin.':'Farklı sıralarda çıkan bitkileri sayın. Boşlukları, toprak kaymağını ve nemi inceleyin.');
      yaz('besin',tarih(cikis+12),'Gübreleme','Gübreleme ihtiyacını değerlendirin',besin+' Uygulama ve doz kararını ziraat mühendisiyle verin.');
      if(kislik)yaz('ust',tarih(gun-85),'Gübreleme','Üst gübreleme kontrolü','Kardeşlenme ve sapa kalkmayı, yağışı ve analiz sonuçlarını birlikte değerlendirin.');
      if(cicek&&!bicim)yaz('cicek',tarih(kislik?gun-50:baharYemi?gun-30:cicek),'Çiçeklenme',kislik?'Başaklanma ve çiçek kontrolü':'Çiçeklenme kontrolü',
        'İlk çiçekleri ve gelişim farklılıklarını not edin. Su stresi ve sıcaklık riskini izleyin.');
      yaz('hasat',tarih(gun),'Hasat',silaj?'Silaj olgunluğu':bicim||hasat===ot?'Biçim kontrolü':'Hasat olgunluğu kontrolü',
        silaj?'Tüm bitkinin kuru maddesini ve dane süt çizgisini kontrol edin.':bicim?ot:hasat);
      if(kod==='yonca'){
        const ilk=ekim>yil+'-04-01'?ekim:yil+'-04-01';
        if(yas>=0)izle(ilk,yil+'-10-15',belirti);
        for(let i=0;i<5;i++){
          const d=ekle(yil+'-05-01',i*35);
          if(d>tarih(gun+25))yaz('bicim-'+d,d,'Hasat','Yeniden biçim kontrolü',ot);
        }
      }else if(kis&&['bugday','arpa','yulaf','tritikale','kanola','fig','yem bezelyesi','italyan cimi'].includes(kod)&&ay>=9){
        izle(tarih(cikis),ekim.slice(0,4)+'-12-15',belirti);
        const mart=(+ekim.slice(0,4)+1)+'-03-01';
        izle(mart,tarih(gun-5),belirti);
        for(const d of ['01','02']){
          const tarihKis=mart.slice(0,5)+d+'-10';
          if(tarihKis<tarih(gun))yaz('kis-'+d,tarihKis,'Hastalık','Kışın bitki kontrolü','Don zararı, su birikimi ve yapraklardaki lekeleri inceleyin.');
        }
      }else izle(tarih(cikis),tarih(gun-5),belirti);
    }
  }
  return isler.sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title,'tr'));
}

export function yaklasan(parseller:ParselDto[], simdi=bugun()){
  const yil=+simdi.slice(0,4);
  return parseller.flatMap(p=>{
    if(!p.id||p.ornekMi)return [];
    const son=ekle(simdi,p.takvim?.hatirlatmaGun??3);
    const liste=takvim(p,yil,simdi);
    if(+son.slice(0,4)>yil)liste.push(...takvim(p,yil+1,simdi));
    return liste.filter(i=>!i.done&&i.date>=simdi&&i.date<=son).map(is=>({p,is}));
  }).sort((a,b)=>a.is.date.localeCompare(b.is.date));
}
