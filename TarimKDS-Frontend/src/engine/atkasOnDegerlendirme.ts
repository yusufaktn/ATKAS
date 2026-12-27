// ATKAS_TOPRAK_V8
// ATKAS_EKONOMI_V3
import type { DegerlendirmeYanitiDto, IklimOzetiDto, ParselDto, ToprakAnaliziDto, UrunKriteriDto, UrunUygunlukSonucDto } from '../types/tarim.ts';
// Local crop catalogue is a starting list, not an exhaustive or parcel-level inventory.
const groups = [
  { kategori:'Kuru tarım / kışlık adaylar', su:'kuru', adlar:['Buğday','Arpa','Yulaf','Tritikale','Kanola','Fiğ','Yem bezelyesi'] },
  { kategori:'Tarla bitkileri / su dengesi gerekli', su:'kosullu', adlar:['Ayçiçeği','İtalyan çimi','Sorgum'] },
  { kategori:'Sulu üretim öncelikli', su:'sulu', adlar:['Mısır (silajlık)','Yonca','Domates','Biber','Kavun','Karpuz','Şeftali','Nektarin','Kiraz','Erik','Elma','Ayva','Trabzon hurması','Ceviz'] },
  { kategori:'Çok yıllık / arazi ve çeşit incelemesi', su:'kosullu', adlar:['Üzüm','Zeytin'] },
] as const;
export const ATKAS_URUN_ADLARI = groups.flatMap(g=>[...g.adlar]);
export const ATKAS_KAYNAK = 'Lapseki 2025 ilçe ürünleri (TÜİK MEDAS verilerinin Köyümüz derlemesi), ÇOMÜ Lapseki araştırması ve mevcut ATKAS kataloğu. İlçe üretimi parsel uygunluğu kanıtı değildir.';
import {deger8,fmt8,esik,ideal} from '../Toprak8.ts';
export function atkasOnDegerlendir(parsel:ParselDto, toprak:ToprakAnaliziDto, iklim:IklimOzetiDto, kriterler:UrunKriteriDto[]):DegerlendirmeYanitiDto {
  const norm = (s:string)=>s.trim().toLocaleLowerCase('tr-TR');
  const su = parsel.sulamaDurumu === 'yok' ? 'yok' : parsel.sulamaDurumu === 'var' ? 'var' : 'bilinmiyor';
  const adaylar: {ad:string;kategori:string;su:string}[] = groups.flatMap(g=>g.adlar.map(ad=>({ad,kategori:g.kategori,su:g.su})));
  for(const k of kriterler) if(!adaylar.some(a=>norm(a.ad)===norm(k.urunAdi))) adaylar.push({ad:k.urunAdi,kategori:k.kategori,su:'bilinmiyor'});
  const bilgi=deger8(parsel,toprak);
  if(parsel.kullanim8==='diger')return {iklim,sonuclar:[],eksikToprakVerisi:true,genelUyari:'Tarım dışı alan seçildiği için ürün önerisi kapalı.'};
  const tamToprak = bilgi.ece!==null && !toprak.tahlilYok && typeof toprak.phDegeri==='number' && Number.isFinite(toprak.phDegeri) && toprak.phDegeri>=0 && toprak.phDegeri<=14 && typeof toprak.organikMaddeYuzdesi==='number' && Number.isFinite(toprak.organikMaddeYuzdesi) && toprak.organikMaddeYuzdesi>=0 && toprak.organikMaddeYuzdesi<=100 && !!toprak.toprakTeksturu;
  const sonuclar = adaylar.map(a=>{
    const k = kriterler.find(k=>norm(k.urunAdi)===norm(a.ad));
    const gerekceler:string[]=[];
    let oncelik=2; let etiket='Koşullar araştırılmalı';
    if(su==='yok' && a.su==='kuru') {oncelik=0;etiket='Kuru tarımda incelenecek aday';gerekceler.push('Kışlık üretim yağıştan yararlanabilir. Lapseki kuru tarımında tahıl ve yem bitkileri yetiştirilir; mevsimsel yağış ve toprak su tutma kapasitesi ayrıca incelenmeli.');}
    else if(su==='yok' && a.su==='sulu') {oncelik=4;etiket='Sulama olmadan öncelikli değil';gerekceler.push('Su kaynağı yok olarak bildirildi. Bu ürünün ticari üretimi için güvenilir su temini araştırılmadan öneri verilmez.');}
    else if(su==='bilinmiyor') {oncelik=2;gerekceler.push('Sulama imkânı bilinmiyor; ürünün su ihtiyacı karşılanabiliyor mu belirlenemedi.');}
    else if(a.su==='kosullu') {oncelik=2;etiket='Su dengesi ve çeşit incelenmeli';gerekceler.push('Çeşit, yetiştirme dönemi, toprak derinliği ve yağış dağılımı belirleyicidir.');}
    else if(su==='var') {oncelik=1;etiket=a.su==='kuru'?'Kışlık üretim adayı':a.su==='sulu'?'Sulama ile incelenecek aday':'Su ihtiyacı araştırılmalı';gerekceler.push(a.su==='kuru'?'Kışlık yağışlardan yararlanabilir; sulama destekleyici olabilir.':'Sulama var (beyan); ürünün dönemlik su ihtiyacını karşılayacak miktar ve kalite kontrol edilmeli.');}
    else gerekceler.push('Sulama ihtiyacı için doğrulanmış yerel ürün kriteri gerekli.');
    if(parsel.gecmisUrun && norm(parsel.gecmisUrun).split(/[,;\/]+/).map(x=>x.trim()).includes(norm(a.ad))) {gerekceler.push('Önceki üretim olarak çiftçi beyanında yer alıyor; bu tek başına gelecek sezon uygunluğunu kanıtlamaz. Münavebe ve hastalık riski incelenmeli.'); }
    const {range,hasPh,ece,kaynak}=bilgi;
    const limit=esik[a.ad];
    const aralik=ideal[a.ad]??(k&&Number.isFinite(k.phToleransMin)&&Number.isFinite(k.phToleransMax)&&k.phToleransMin<=k.phToleransMax?[k.phToleransMin,k.phToleransMax]:undefined);
    let etki=0;
    if(range&&aralik){
      const [lo,hi]=aralik;
      const ic=range[0]>=lo&&range[1]<=hi;
      const dis=range[1]<lo||range[0]>hi;
      gerekceler.push(kaynak+' '+(hasPh?fmt8(range[0]):range.map(fmt8).join('–'))+'. '+(ideal[a.ad]?'OSU ideal aralığı ':'ATKAS taslak aralığı ')+fmt8(lo)+'–'+fmt8(hi)+'. '+(ic?'Aralık içinde.':dis?'Aralık dışında. Ekime engel olduğu tek başına söylenemez.':'Örneklerin bir kısmı aralık dışında olabilir.'));
      etki=ic?-2:dis?2:-1;
      if(hasPh&&dis&&oncelik<4){oncelik=3;etiket='pH için uzman görüşü alın'}
    } else if(range) gerekceler.push('Bu ürün için pH aralığı tanımlı değil. Karşılaştırma yapılmadı.');
    if(ece!==null&&typeof limit==='number'){
      const risk=ece>limit;
      gerekceler.unshift('Toprak ECe '+fmt8(ece)+' dS/m. FAO '+(a.ad==='Üzüm'?'sürgün gelişimi için ':'')+'referans eşiği '+fmt8(limit)+' dS/m. '+(risk?'Tuzluluk gelişimi sınırlayabilir.':'Eşik aşılmadı. Çeşit ve gelişim dönemi sonucu değiştirebilir.'));
      if(risk){oncelik=Math.max(oncelik,3);etki+=4;etiket=oncelik===4?'Sulama ve tuzluluk riski':'Tuzluluk riski'}
      else etki-=1;
    }else if(ece!==null)gerekceler.push('Bu ürün için karşılaştırılabilir tuzluluk eşiği eklenmedi.');
    if(su==='bilinmiyor'&&a.su==='sulu'&&oncelik===2){etiket='Önce sulama imkânını kontrol edin';etki+=8}
    if(su==='bilinmiyor'&&a.su==='kuru'&&oncelik===2){etiket='Kışlık ürün adayı • Yağışı kontrol edin';etki-=6}
    if(oncelik===4&&etiket!=='Sulama ve tuzluluk riski')etiket='Su kaynağı olmadan öncelikli değil';
    if(parsel.ekiliUrun&&norm(parsel.ekiliUrun)===norm(a.ad))gerekceler.push('Ekili olduğunu bildirdiniz. Yeniden ekmeden önce ürün rotasyonunu değerlendirin.');
    if(parsel.araziDurumu!=='onayli')gerekceler.push('Arazi niteliği resmî olarak doğrulanmadı. Bu liste ekim izni vermez.');
    oncelik=oncelik*30+etki;
    if(!tamToprak)gerekceler.push('Tahlil veya karşılaştırılabilir ECe eksik. Ekime karar vermeden önce toprağı kontrol edin.');
    gerekceler.push('Mevsimlik su bilançosu, don, eğim, toprak derinliği ve tuzluluk doğrulanmadan ekim kararı verilmemeli.');
    if(!k&&!ideal[a.ad]&&esik[a.ad]===undefined)gerekceler.push('Bu ürün için yerel nicel uygunluk kriteri henüz eklenmedi.');
    const sonuc:UrunUygunlukSonucDto={urunAdi:a.ad,kategori:a.kategori,tasfiyeDurumu:'EksikVeri',ileSkoru:0,gerekceler,eksikVeriUyarisi:etiket};return {oncelik,sonuc};
  }).sort((a,b)=>a.oncelik-b.oncelik||a.sonuc.urunAdi.localeCompare(b.sonuc.urunAdi,'tr')).map(x=>x.sonuc);
  return {iklim,sonuclar,eksikToprakVerisi:!tamToprak,genelUyari:bilgi.bilgi+' Bu liste bir ön elemedir; yüzde, verim garantisi veya kesin ekim tavsiyesi değildir. '+ATKAS_KAYNAK};
}
