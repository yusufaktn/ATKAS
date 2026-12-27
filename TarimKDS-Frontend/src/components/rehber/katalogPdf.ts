import logoUrl from '../../assets/ana-sayfa/logo.webp';
import type { Content, TDocumentDefinitions } from 'pdfmake/interfaces';
import { kategoriler, makineler, type Makine } from '../../data/makineler.ts';
import { sayfalar } from './makineGorselleri.ts';

const yesil = '#125138';

async function kart(m: Makine, resim: HTMLImageElement): Promise<Content> {
  const [dosya, hucre] = m.gorsel;
  const url = sayfalar['../../data/makine-gorselleri/'+dosya+'.jpg'];
  if (!url) throw Error(m.ad);
  if (resim.getAttribute('src') !== url) {
    resim.src = url;
    await resim.decode();
  }
  // Yalnızca ilgili ekipmanın karesini PDF'ye göm.
  const w = resim.naturalWidth/2, h = resim.naturalHeight/3;
  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = 400;
  canvas.getContext('2d')!.drawImage(resim, (hucre%2)*w+w/102, Math.floor(hucre/2)*h+h/102,
    w*100/102, h*100/102, 0, 0, 600, 400);
  const stack: Content[] = [
    {text:m.ad, bold:true, fontSize:15, color:yesil},
    {text:m.amac, margin:[0,5,0,6]},
    {text:m.parca, bold:true},
    {text:m.kullanim, margin:[0,3,0,0]}
  ];
  if (m.akis) stack.push({text:m.akis.map((a,i)=> (i+1)+'. '+a).join('   /   '), bold:true, color:yesil, margin:[0,8,0,0]});
  if (m.ornek) stack.push({text:m.ornek, margin:[0,7,0,0]});
  return {
    columns:[{image:canvas.toDataURL('image/jpeg',0.88), width:184},{stack}],
    columnGap:16, margin:[0,12,0,12]
  };
}

// pdfmake için ana sayfadaki WebP logoyu bir kez PNG olarak kodla.
async function logoPng() {
  const logo = new Image();
  logo.src = logoUrl;
  await logo.decode();
  const canvas = document.createElement('canvas');
  canvas.width = 504;
  canvas.height = Math.round(canvas.width * logo.naturalHeight / logo.naturalWidth);
  canvas.getContext('2d')!.drawImage(logo, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/png');
}

export async function katalogIndir() {
  const pdf = (await import('pdfmake/build/pdfmake')).default;
  const fonts = (await import('pdfmake/build/vfs_fonts')).default;
  pdf.addVirtualFileSystem(fonts as unknown as Record<string,string>);
  const content: Content[] = [];
  const resim = new Image();
  const baslik = 'Tarım makineleri kataloğu';
  for (const kategori of kategoriler) {
    const grup = makineler.filter(m=>m.kategori===kategori);
    const adet = grup.some(m=>m.akis) ? 2 : 4;
    for (let i=0; i<grup.length; i+=adet) {
      content.push({
        text:kategori, fontSize:22, bold:true, color:yesil, margin:[0,0,0,10],
        pageBreak:content.length ? 'before' : undefined
      });
      for (const m of grup.slice(i,i+adet)) {
        content.push({canvas:[{type:'line',x1:0,x2:523,y1:0,y2:0,lineColor:'#b6ccc1'}]});
        content.push(await kart(m,resim));
      }
    }
  }
  const doc: TDocumentDefinitions = {
    info:{title:baslik,author:'ATKAS'}, pageSize:'A4', pageMargins:[36,54,36,76],
    images:{atkas:await logoPng()},
    defaultStyle:{fontSize:11,lineHeight:1.15,color:'#233831'},
    header:{text:'ATKAS     /     '+baslik,margin:[36,24,36,0],bold:true,color:yesil},
    footer:(sayfa,toplam)=>({
      columns:[{image:'atkas',width:84},
        {alignment:'center',margin:[0,22,0,0],text:'Görseller yapay zekâ ile üretilmiştir ve temsilidir.'},
        {text:sayfa+' / '+toplam,alignment:'right',margin:[0,22,0,0],width:84}],
      margin:[36,4,36,0],fontSize:9,color:'#435b50'
    }), content
  };
  await pdf.createPdf(doc).download('ATKAS-Tarim-Makineleri-Katalogu.pdf');
}
