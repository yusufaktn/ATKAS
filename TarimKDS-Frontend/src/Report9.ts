import type {ParselDto,DegerlendirmeYanitiDto} from './types/tarim.ts';
import {ring,ndtext} from './Maps9.tsx';
import {day,tr,bookText,rotation,alerts,nfmt,tl,compare,num,type Weather,type Snapshot,type Shot} from './logic9.ts';
import type {Scenario} from './Season9.tsx';
import {deger8} from './Toprak8.ts';
import type {Content,TDocumentDefinitions} from 'pdfmake/interfaces';
async function logo(){
 const im=new Image();im.src='/ak7/logo.webp';await im.decode();
 const c=document.createElement('canvas');c.width=330;c.height=220;c.getContext('2d')!.drawImage(im,0,0,330,220);return c.toDataURL()
}
function outline(p:ParselDto){
 const pts=ring(p),c=document.createElement('canvas');c.width=520;c.height=315;
 const ctx=c.getContext('2d')!;ctx.fillStyle='#f1f5ed';ctx.fillRect(0,0,c.width,c.height);
 const X=pts.map(q=>q[1]*Math.cos(p.merkezEnlem*Math.PI/180)),Y=pts.map(q=>q[0]);
 const left=Math.min(...X),right=Math.max(...X),low=Math.min(...Y),top=Math.max(...Y),scale=Math.min(460/(right-left),255/(top-low));
 if(!Number.isFinite(scale)||!pts.length)throw Error('Parsel geometrisi eksik.');
 ctx.beginPath();pts.forEach((_,i)=>ctx.lineTo(260+(X[i]-(left+right)/2)*scale,157-((Y[i]-(low+top)/2)*scale)));ctx.closePath();ctx.fillStyle='#b3d577';ctx.fill();ctx.strokeStyle='#10543e';ctx.lineWidth=4;ctx.stroke();ctx.font='bold 20px Arial';ctx.fillStyle='#10543e';ctx.fillText('K ↑',15,28);return c.toDataURL()
}
export async function report(p:ParselDto,data:Snapshot,r:DegerlendirmeYanitiDto,w:Weather|undefined,s:Shot|undefined,rows:Scenario[],water:string){
 const pdf=(await import('pdfmake/build/pdfmake')).default,fonts=(await import('pdfmake/build/vfs_fonts')).default;
 pdf.addVirtualFileSystem(fonts as unknown as Record<string,string>);
 const h=(text:string):Content=>({text,color:'#165739',bold:true,fontSize:15,margin:[0,12,0,5]});
 const past=data.past,t=p.toprak||{},current=past[0];
 const body:Content[]=[{columns:[{image:await logo(),width:96},{stack:[{text:'Tarla raporu • '+current.year,fontSize:23,bold:true,color:'#143e30'},{text:p.parselAdi+'  /  '+p.koyMahalle+'  /  '+p.alanDekar+' dönüm',fontSize:13},'Oluşturma '+tr(day())+'  ·  '+(p.araziDurumu==='onayli'?'Tarım katmanında':'Taslak tarla')]}]},
 h('Parsel ve bitki örtüsü'),{columns:[{image:outline(p),width:220},s?.image?{image:s.image,fit:[225,148]}:{text:'Bu oturumda renkli görüntü alınmadı. Rapor öncesinde Yeşillik haritası bölümünü kullanabilirsiniz.'}],columnGap:16},
 'Solda sınır krokisi • Kadastro belgesi değildir. '+(s?.image?'Sağda Sentinel-2. Kırmızıdan yeşile bitki örtüsü artar. Boş alanlar değerlendirme dışıdır.':''),
 ndtext(s),h('Toprak ve kullanım'),deger8(p,t).bilgi,'Sulama '+(p.sulamaDurumu||'bilinmiyor')+' · Doku '+(t.toprakTeksturu||'—')+' · Organik madde % '+(t.organikMaddeYuzdesi??'—')+' · Ekili ürün '+(p.ekiliUrun||'—'),
 h('Sezon defteri'),bookText(current),{table:{headerRows:1,widths:['auto','*','auto','auto','auto','auto'],body:[['Yıl','Ürün','Hasat kg','Gelir TL','Gider TL','Net TL'],...past.map(x=>[x.year,x.crop||'—',x.kg??'—',...[x.gelir,x.gider,x.net].map(n=>x.count?nfmt(n):'—')])]},layout:'lightHorizontalLines'},rotation(past),
 {text:'Saha kontrolleri ve sezon planı',pageBreak:'before',fontSize:20,bold:true,color:'#165739'},h('Sulama senaryosu'),water||'Bu oturumda sulama hesabı yapılmadı.',h('Hava ve saha kontrolleri'),...(w?['Open-Meteo • '+new Date(w.at).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'}),...alerts(w),...(alerts(w).length?[]:['Uyarı eşiği aşılmadı.'])]:['Güncel hava verisi alınmadı.']),
 h('Sıradaki işler'),...(data.book.plan9?.some(t=>!t.done)?data.book.plan9.filter(t=>!t.done).sort((a,b)=>a.date.localeCompare(b.date)).map(t=>tr(t.date)+' • '+t.title):['Açık iş yok.']),
 {text:'Ürün ön değerlendirmesi',pageBreak:'before',fontSize:20,bold:true,color:'#165739'},r.genelUyari||'',
 ...rows.flatMap(x=>{const a=compare(num(x.y),num(x.p),num(x.c),Number(p.alanDekar));return a?[x.name+' • Çiftçi senaryosu, '+x.y+' kg/da × '+x.p+' TL/kg − '+x.c+' TL/da = '+tl(a.net)+'/da']:[]}),
 ...r.sonuclar.slice(0,6).map(x=>({unbreakable:true,stack:[h(x.urunAdi+' • '+(x.eksikVeriUyarisi||'Ön inceleme')),...x.gerekceler.slice(0,2)]})),
 h('Kayıtlı mühendis görüşü'),p.muhendisIncelemesi?.gorusNotu||'Kayıtlı görüş bulunmuyor.',
 h('Kaynaklar ve sınırlar'),'ATKAS parsel ve muhasebe kayıtları • FAO 56, FAO tuzluluk tabloları ve OSU pH rehberi. '+(deger8(p,t).r?.url||'')+' '+(w?'Hava: open-meteo.com. ':'')+(s?'Sentinel-2 SR Harmonized / Google Earth Engine. ':'')+'Bu rapor saha kontrolü veya uzman onayı yerine geçmez.'];
 const doc:TDocumentDefinitions={pageSize:'A4',pageMargins:[38,40,38,46],defaultStyle:{fontSize:10,lineHeight:1.27},content:body,footer:(i,n)=>({text:'ATKAS     /     '+i+' • '+n,alignment:'right',margin:[0,8,36,0],fontSize:9})};
 await pdf.createPdf(doc).download('ATKAS-tarla-'+p.id+'-'+current.year+'.pdf')
}
