export const borsaUrl='https://www.ctb.org.tr/Portals/405/dosya/bultenler/yillik/2025%20Y%C4%B1ll%C4%B1k%20B%C3%BClten.pdf';
export const tmoUrl='https://istanbul.tarimorman.gov.tr/Haber/2920/Tmo-2025-Yili-Hububat-Alim-Fiyatlarini-Acikladi';
export const fiyatlar:Record<string,{fiyat:number;aciklama:string;url:string}>={
 'Buğday':{fiyat:12.90,aciklama:'ÇTB 2025, kırmızı ekmeklik, müstahsil ortalaması',url:borsaUrl},
 'Arpa':{fiyat:10.93,aciklama:'ÇTB 2025, yemlik arpa, müstahsil ortalaması',url:borsaUrl},
 'Ayçiçeği':{fiyat:29.67,aciklama:'ÇTB 2025, yağlık ayçiçeği, müstahsil ortalaması',url:borsaUrl},
 'Kanola':{fiyat:21.76,aciklama:'ÇTB 2025, kanola, müstahsil ortalaması',url:borsaUrl},
 'Mısır (silajlık)':{fiyat:2.43,aciklama:'ÇTB 2025, mısır silajı, müstahsil ortalaması',url:borsaUrl},
 'Ayva':{fiyat:29.12,aciklama:'ÇTB 2025, müstahsil ortalaması',url:borsaUrl},
 'Kavun':{fiyat:15.82,aciklama:'ÇTB 2025, müstahsil ortalaması',url:borsaUrl},
 'Ceviz':{fiyat:193.96,aciklama:'ÇTB 2025, kabuklu ceviz, müstahsil ortalaması',url:borsaUrl},
};
export const tohumlar:Record<string,{min:number;max:number;aciklama:string;url:string}>={
 'Buğday':{min:16,max:22,aciklama:'Trakya TAE: çeşidin tane ağırlığı ve kardeşlenmesine bağlı genel aralık',url:'https://arastirma.tarimorman.gov.tr/ttae/Sayfalar/Detay.aspx?SayfaId=69'},
 'Arpa':{min:17,max:19,aciklama:'Trakya TAE, Harman çeşidine özgü örnek; başka çeşitlerde değişir',url:'https://arastirma.tarimorman.gov.tr/ttae/Sayfalar/Detay.aspx?SayfaId=35'},
 'Yulaf':{min:15,max:18,aciklama:'Trakya TAE, Kırklar çeşidi, tane üretimi',url:'https://arastirma.tarimorman.gov.tr/ttae/Sayfalar/Detay.aspx?SayfaId=164'},
 'Kanola':{min:0.4,max:0.5,aciklama:'Trakya TAE, Samibey çeşidi',url:'https://arastirma.tarimorman.gov.tr/ttae/Sayfalar/Detay.aspx?SayfaId=190'},
 'Ayçiçeği':{min:0.35,max:0.4,aciklama:'Trakya TAE, gelişmiş ekim makinesi örneği; tohum iriliği ve ekim sıklığına göre değişir',url:'https://arastirma.tarimorman.gov.tr/ttae/Sayfalar/Detay.aspx?SayfaId=56'},
};
export const tedarik=[
 ['Lapseki Tarım Kredi Kooperatifi','Çanakkale Cd. No:25, Lapseki','Tohum ve girdi için stok/çeşit sorgulayın'],
 ['300 Sayılı Çardak Tarım Kredi Kooperatifi','İskele Cd. No:25, Çardak','0286 532 50 27'],
 ['727 Sayılı Umurbey Tarım Kredi Kooperatifi','Umurbey, Lapseki','0286 542 70 24'],
 ['Lapseki Bereket Tarım','Sanayi Cd. No:18/A, Lapseki','0533 387 37 94 · girdi; tohum stoku teyit edilmeli'],
 ['Lapseki Tarım','Hürriyet Cd. No:18, Lapseki','0546 294 25 17 · fide/girdi; stok teyit edilmeli'],
];
export const tl=(n:number)=>n.toLocaleString('tr-TR',{style:'currency',currency:'TRY',maximumFractionDigits:2});
export const nfmt=(n:number)=>n.toLocaleString('tr-TR',{maximumFractionDigits:2});
export function toplam(rows:{tur:string;miktar:number;fiyat:number}[]){let gelir=0,gider=0;for(const r of rows){const v=Math.round(r.miktar*r.fiyat*100);if(r.tur==='gelir')gelir+=v;else gider+=v;}return {gelir:gelir/100,gider:gider/100,net:(gelir-gider)/100};}
