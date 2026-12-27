import type {Is} from './uretimTakvimi.ts';
import type {ParselDto} from '../types/tarim.ts';

// RFC 5545. Türkiye saati 09.00, UTC 06.00. Metin alanlarına satır eklenemez.
function temiz(s:string){
  return s.replace(/([\\;,])/g,'\\$1').replace(/\r\n|\r|\n/g,'\\n');
}
function katla(s:string){
  let boy=0, sonuc='';
  for(const c of s){
    const n=new TextEncoder().encode(c).length;
    if(boy+n>75){sonuc+='\r\n ';boy=1}
    boy+=n;
    sonuc+=c;
  }
  return sonuc;
}
export function iCal(p:ParselDto,isler:Is[],simdi:string){
  const once=p.takvim?.hatirlatmaGun??3;
  const damga=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
  const satir=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ATKAS//Uretim Takvimi//TR','CALSCALE:GREGORIAN'];
  for(const i of isler){
    if(i.done||i.date<simdi)continue;
    satir.push('BEGIN:VEVENT','UID:'+p.id+'-'+encodeURIComponent(i.id)+'@atkas',
      'DTSTAMP:'+damga,'DTSTART:'+i.date.replaceAll('-','')+'T060000Z','DURATION:PT30M',
      'SUMMARY:'+temiz([p.parselAdi,i.crop,i.title].filter(Boolean).join(' · ')),
      'DESCRIPTION:'+temiz(i.aciklama),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+temiz(i.title),
      'TRIGGER:'+(once?'-P'+once+'D':'PT0S'),'END:VALARM','END:VEVENT');
  }
  return [...satir,'END:VCALENDAR',''].map(katla).join('\r\n');
}
