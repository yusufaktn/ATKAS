// Her görsel dosyası soldan sağa, yukarıdan aşağıya altı ayrı kare içerir.
const konular: [RegExp, number[]][] = [
  [/kestane|chestnut/, [27]],
  [/kümes|tavuk|yumurta|poultry|chicken|\beggs?\b/, [30]],
  [/arıcı|kovan|bal üret|\bbees?\b|beekeep|honey/, [31]],
  [/üzüm|bağcı|grape|vineyard|winegrow/, [32]],
  [/pamuk|cotton/, [33]],
  [/patates|potato/, [34]],
  [/\bdon\b|zirai don|frost|freez|dolu yağ/, [35]],
  [/mısır üret|mısır has|\bcorn\b|maize/, [28]],
  [/süt|inek|sığır|büyükbaş|dairy|cattle|\bcows?\b|milk|beef/, [7]],
  [/keçi|koyun|küçükbaş|sheep|goat|lamb/, [19]],
  [/hayvancılı|hayvan sağ|livestock|herd/, [7,19]],
  [/kurak|susuz|drought|water scarcity|heatwave/, [8]],
  [/sulama|baraj|irrigat|water supply/, [9]],
  [/sera\b|seracı|greenhouse/, [11]],
  [/yağış|yağmur|fırtına|\bsel\b|flood|rain|storm|weather/, [16]],
  [/zeytin|olive/, [17]],
  [/şeftali|elma|kayısı|meyve|fruit|orchard|apple|peach/, [10]],
  [/ayçiçe|sunflower/, [14]],
  [/pirinç|çeltik|\brice\b|paddy/, [21]],
  [/buğday|arpa|tahıl|wheat|barley|grain/, [3,0]],
  [/protest|eylem|demonstrat|abluka/, [22]],
  [/traktör|tractor|makine|machinery/, [12]],
  [/drone|dron\b|iha\b/, [20]],
  [/teknoloji|yapay zek|akıllı tarım|technology|digital|robot|precision/, [2,20]],
  [/ihrac|ithal|export|import|trade deal|tariff/, [15]],
  [/kadın çiftçi|kadın üretici|women farmers|female farmer/, [24]],
  [/\bçks|kayıt|başvuru|application|deadline/, [26,4]],
  [/eğitim|seminer|bilgilendir|toplantı|training|agronomist|workshop/, [18]],
  [/araştırma|laboratuvar|bilim|research|scientist|laboratory/, [29]],
  [/hesabına|hesaplarına|ödeme|payment|payout/, [25,23]],
  [/hibe|destek|sigorta|kredi|sübvansi|subsid|insurance|loan|grant|relief|funding/, [4,23,26]],
  [/maliyet|finans|ekonomi|kazanç|borç|investment|income|profit|costs|debt|budget/, [23]],
  [/sebze|domates|pazar|gıda fiyat|market|tomato|vegetable|food prices/, [6]],
  [/toprak|gübre|fidan|soil|fertili|seedling/, [13]],
  [/hasat|harvest/, [0]],
  [/ekim sezon|ekiliş|sowing|planting season/, [12]],
  [/india|bengal|bihar|punjab|hindistan/, [5]],
  [/köy|kırsal|arazi|rural|farm land/, [1]],
];

export function haberKaresi(baslik:string, turkce?:string|null, onceki:number[] = []) {
  const metin = baslik.toLowerCase()+' '+(turkce || baslik).toLocaleLowerCase('tr-TR');
  const secenek = konular.find(([desen])=>desen.test(metin))?.[1] ?? [2,1,0,13,3];
  const sira = [...baslik].reduce((n,c)=>n+c.charCodeAt(0),0)%secenek.length;
  return [...secenek.slice(sira),...secenek.slice(0,sira)].find(n=>!onceki.includes(n)) ?? secenek[sira];
}
