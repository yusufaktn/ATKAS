import * as ort from 'onnxruntime-web/wasm';
import mjs from '../../../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs?url';
import wasm from '../../../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm?url';
import {benzerlikler, degerlendir, goruntuKontrol, type Kart, type Rehber, type Sonuc} from './inceleme.ts';

ort.env.wasm.numThreads=1;
ort.env.wasm.wasmPaths={wasm,mjs};

async function indir(dosya:string){
  const r=await fetch('/src/assets/saglik/'+dosya);
  if(!r.ok)throw Error('Model yüklenemedi.');
  return r.arrayBuffer();
}
async function hazirla(){
  const [model,vektor]=await Promise.all([indir('dinov2.bin'),indir('vektor.bin')]);
  const oturum=await ort.InferenceSession.create(model,{executionProviders:['wasm']});
  return {oturum,vektor:new Int8Array(vektor)};
}
let kaynak:ReturnType<typeof hazirla>|undefined;

export async function incele(foto:string,bitki:string,rehber:Rehber,belirtiler:string[],secim?:Kart):Promise<Sonuc>{
  const img=new Image();
  img.src=foto;
  await img.decode();
  const c=document.createElement('canvas');
  c.width=c.height=224;
  const ctx=c.getContext('2d')!;
  ctx.drawImage(img,0,0,224,224);
  const p=ctx.getImageData(0,0,224,224).data;
  const {uygun,yesil}=goruntuKontrol(p,224);
  if(!uygun||Math.min(img.naturalWidth,img.naturalHeight)<120)return {
    durum:'belirsiz',aciklama:'Fotoğraf çok küçük, karanlık, bulanık veya ayrıntısız. Bitkiyi gün ışığında, düz bir arka planda net çekin.',
    adaylar:[],besin:[],
  };
  const n=224*224,x=new Float32Array(n*3);
  for(let j=0;j<3;j++)for(let i=0;i<n;i++){
    x[j*n+i]=(p[i*4+j]/255-[.485,.456,.406][j])/[.229,.224,.225][j];
  }
  kaynak??=hazirla().catch(e=>{kaynak=undefined;throw e});
  const {oturum,vektor}=await kaynak;
  const sonuc=await oturum.run({pixel_values:new ort.Tensor('float32',x,[1,3,224,224])});
  const cls=(sonuc.last_hidden_state.data as Float32Array).subarray(0,384);
  return degerlendir(rehber,benzerlikler(cls,vektor),bitki,yesil,belirtiler,secim);
}
