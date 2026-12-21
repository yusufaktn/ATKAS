import {useState,useEffect} from 'react';
import type {ParselDto} from './types/tarim.ts';
import {day,parseWeather,alerts,irrigation,sum,tr,kc,nfmt,num,type Weather} from './logic9.ts';
export async function forecast(p:ParselDto,signal:AbortSignal){
 const url=new URL('https://api.open-meteo.com/v1/forecast');
 url.search=new URLSearchParams({latitude:p.merkezEnlem.toFixed(3),longitude:p.merkezBoylam.toFixed(3),timezone:'Europe/Istanbul',forecast_days:'7',past_days:'7',daily:'temperature_2m_min,temperature_2m_max,wind_gusts_10m_max,precipitation_sum,weather_code,et0_fao_evapotranspiration',current:'temperature_2m',hourly:'relative_humidity_2m,weather_code'}).toString();
 const r=await fetch(url,{signal,cache:'no-store'});if(!r.ok)throw Error('Hava servisi yanıt vermedi ('+r.status+').');
 return parseWeather(await r.json())
}
export function WeatherBox({w}:{w:Weather}){
 const list=alerts(w);
 return <><section><h2>Önümüzdeki 7 gün</h2><p>Son sorgu {new Date(w.at).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'})} · <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo ↗</a> · Model tahmini</p>
 <div className="a9scroll"><table><thead><tr>{['Tarih','En düşük','En yüksek','Yağış','Rüzgâr hamlesi','ET₀'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{w.days.map(x=><tr key={x.date}><td>{tr(x.date)}</td><td>{x.low} °C</td><td>{x.high} °C</td><td>{x.rain} mm</td><td>{x.gust} km/sa</td><td>{x.et} mm</td></tr>)}</tbody></table></div></section>
 <section><h2>Saha uyarıları</h2>{list.length?list.map(x=><p className="a9warn" key={x}>{x}</p>):<p>Seçilen eşikler aşılmadı. Yerel riskler devam edebilir.</p>}
 <details><summary>Uyarı koşulları</summary><p>Bu uygulamanın kontrol eşikleri 2 °C ve altı, 35 °C ve üstü, en az 50 km/sa hamle, 25 mm/gün yağış veya yağışla birlikte en az 8 saat %90 nemdir. Geçmiş 7 günde 5 mm altı yağış ve en az 20 mm ET₀ ayrıca işaretlenir. Ürüne özgü zarar sınırı değildir. Günlük değerler bugün geçmiş saatleri de içerir. Dolu kodu her modelde yoktur.</p></details>
 <p>Uyarılar panel açıkken yenilenir. <a href="https://www.mgm.gov.tr/uyarilar/uyarilar.aspx" target="_blank" rel="noreferrer">MGM resmî uyarılarını kontrol et ↗</a></p></section></>
}
export function Water({p,w,crop,share}:{p:ParselDto;w?:Weather;crop:string;share:(s:string)=>void}){
 const [name,N]=useState(Object.keys(kc).find(x=>x===crop)||'Diğer'),[stage,S]=useState(1),[custom,K]=useState(''),[days,D]=useState(3),[eff,E]=useState(''),[flow,F]=useState(''),[rain,R]=useState(''),[store,T]=useState(''),[manual,H]=useState('');
 const period=w?.days.slice(0,days),et=period?sum(period,'et'):num(manual),prec=period?sum(period,'rain'):null,coeff=kc[name]?.[stage]??null;
 const k=custom?num(custom):coeff??NaN;
 const invalid=prec!==null&&num(rain)>prec+.001;
 const result=invalid?null:irrigation(et,k,num(rain),num(store),num(eff),Number(p.alanDekar),num(flow));
 const input=(label:string,x:string,set:(x:string)=>void)=><label>{label}<input type="text" inputMode="decimal" value={x} placeholder="Değer girin" onChange={e=>set(e.target.value)}/></label>;
 const summary=result?name+' · '+tr(day())+' – '+tr(day(days-1))+' · ET₀ '+nfmt(et)+' mm, Kc '+nfmt(k)+', etkili yağış '+rain+' mm, kullanılabilir su '+store+' mm, verim %'+eff+', debi '+flow+' m³/saat. Tahmini '+nfmt(result.gross)+' m³/dönüm, toplam '+nfmt(result.m3)+' m³, yaklaşık '+nfmt(result.hours)+' saat. Arazi kontrolü gerekir.':'';
 useEffect(()=>{share(summary)},[summary,share]);
 return <div className="a9split"><section><h2>💧 Sulama planı</h2><p className="v10hint">1. Ürün ve dönem seçin. 2. Su ve sistem bilgilerini girin. 3. Sağdaki tahmini inceleyin.</p>
 <p>{p.alanDekar} dönüm · {p.toprak?.toprakTeksturu||'Toprak yapısı belirtilmedi'} · {crop||'Ekili ürün yok'}</p>
 {p.sulamaDurumu!=='var'&&<p className="a9warn">Sulama imkânı doğrulanmadı. Sonuç yalnızca planlama içindir.</p>}
 <div className="a9form"><label>Ürün<select value={name} onChange={e=>{N(e.target.value);K('')}}>{[...Object.keys(kc),'Diğer'].map(x=><option key={x}>{x}</option>)}</select>{name==='Diğer'&&crop?'Mevcut ürün için katsayıyı elle girin.':''}</label>
 <label>Gelişim dönemi<select value={stage} onChange={e=>{S(+e.target.value);K('')}}>{['Başlangıç','Tam örtü / orta dönem','Sezon sonu','Geçiş dönemi'].map((x,i)=><option value={i} key={x}>{x}</option>)}</select></label>
 <label>Bugünden itibaren<select value={days} onChange={e=>{D(+e.target.value);R('');H('');T('')}}>{[1,3,5,7].map(n=><option value={n} key={n}>{n} gün</option>)}</select></label>
 {input(coeff==null?'Uzman Kc katsayısı gerekli':'Kc • boşsa FAO '+nfmt(coeff),custom,K)}
 {!w&&input('Dönem toplam ET₀ (mm)',manual,H)}
 {input('Etkili yağış (mm)',rain,R)}{input('Kökten kullanılabilir su (mm)',store,T)}{input('Sistem verimi (%)',eff,E)}{input('Toplam debi (m³/saat)',flow,F)}</div>
 <p>Yağışın kök bölgesinde kalan kısmını ve dönem başında bitkinin kullanabileceği suyu girin. Toprak yapısını, derinliği ve nem ölçümünü uzmanla değerlendirin. Son yağışı iki kez saymayın. Sıfırsa 0 girin.</p></section>
 <section><h2>Su ihtiyacı ve süre</h2><p>{tr(day())} – {tr(day(days-1))}</p>
 {w?<p>Son 7 gün model yağışı {nfmt(sum(w.past,'rain'))} mm. Dönem tahmini {nfmt(prec!)} mm yağış ve {nfmt(et)} mm ET₀.</p>:<p>Hava tahminini etkinleştirin veya ET₀ toplamını girin.</p>}
 {result&&<div className="v10water"><div className="v10drop" aria-hidden="true">💧</div><div><strong>{result.net>0?"Hesaplanan su açığı var":"Hesaplanan su açığı yok"}</strong><p>Seçilen dönem için tahmin; kesin sulama günü değildir.</p></div></div>}{result?<div role="status" className="a9result"><b>{nfmt(result.m3)} m³ toplam</b><p>Dönüme {nfmt(result.gross)} m³ · yaklaşık {Math.floor(Math.round(result.hours*60)/60)} saat {Math.round(result.hours*60)%60} dakika</p><div className="v10bars">{[{label:"Bitki su tüketimi",value:result.etc},{label:"Net su açığı",value:result.net}].map(item=><div key={item.label}><span>{item.label} · {nfmt(item.value)} mm</span><div className="v10track"><i style={{width:Math.max(0,Math.min(100,item.value/Math.max(result.etc,result.net,1)*100))+"%"}}/></div></div>)}</div></div>:<p className="a9warn">{invalid?'Etkili yağış tahmin edilen toplam yağışı aşıyor.':'Hesap için geçerli katsayı, alan, ET₀, yağış, kök suyu, sistem verimi ve debi gerekli.'}</p>}
 <p>Net açık = ET₀ × Kc − etkili yağış − kullanılabilir su. Açığı sistem verimine bölerek brüt hacmi hesaplarız. 1 mm su, dönümde 1 m³ eder.</p>
 <p>Bu dönemlik bir tahmindir. Suyu tek seferde vermeden önce infiltrasyonu ve kök nemini kontrol edin. Yerel katsayılar farklı olabilir.</p>
 <a href="https://www.fao.org/4/x0490e/x0490e0b.htm" target="_blank" rel="noreferrer">FAO 56 · Çizelge 12 ↗</a></section></div>
}

// ATKAS_V10_VISUAL
