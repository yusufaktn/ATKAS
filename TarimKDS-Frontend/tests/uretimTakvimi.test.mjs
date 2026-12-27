import test from 'node:test';
import assert from 'node:assert/strict';
import {profil,takvim,yaklasan} from '../src/engine/uretimTakvimi.ts';
import {iCal} from '../src/engine/takvimDosyasi.ts';
import {ilce} from '../src/engine/tarlaIkizi.ts';

const gun='2026-12-27';
const tarla=(ekiliUrun,ekimTarihi='2026-11-01',ek={})=>({
  id:1,parselAdi:'Umurbey',toprak:{uretimAmaci:'ekili',ekiliUrun,ekimTarihi,...ek},
});
const ara=(p,y=2026)=>takvim(p,y,gun);
const plan=(islemler=[],hatirlatmaGun=3)=>({surum:1,hatirlatmaGun,islemler});

test('Boş, eksik, gelecekte veya tanınmayan ekime yanlış evre eklenmez',()=>{
  assert.deepEqual(ara({toprak:{uretimAmaci:'oneri',ekiliUrun:'Arpa'}}),[]);
  for(const d of ['','2026-02-30','2027-01-01'])assert.deepEqual(ara(tarla('Arpa',d)),[]);
  assert.deepEqual(ara(tarla('Yeni tür')).map(x=>x.kaynak),['Beyan']);
});

test('Lapseki ürünlerinde planlar tarihe göre sıralanır ve kimlikler benzersizdir',()=>{
  for(const ad of [...Object.keys(ilce),'Tritikale','Kanola','Fiğ','Yem bezelyesi','İtalyan çimi','Sorgum','Zeytin','Üzüm','Kuru fasulye','Marul']){
    const p=tarla(ad,'2026-04-03',{sulanabilir:true});
    const pr=profil(p.toprak,gun);
    assert.ok(pr.bahce||pr.tarlaTipi,ad);
    const a=ara(p);
    assert.ok(a.length>1,ad);
    assert.equal(a.length,new Set(a.map(i=>i.id)).size,ad);
    assert.ok(a.every((x,i)=>x.date>=p.toprak.ekimTarihi&&(!i||x.date>=a[i-1].date)),ad);
  }
});

test('Buğday kışı aşar, kuru tarlada sulama ve budama işi yoktur',()=>{
  const p=tarla('Buğday',undefined,{sulanabilir:false});
  const ilk=ara(p),devam=ara(p,2027);
  assert.equal(ilk[0].done,true);
  assert.ok(ilk.some(i=>i.grup==='Çıkış ve gelişim'));
  assert.ok(devam.some(i=>i.grup==='Çiçeklenme'));
  assert.equal(devam.find(i=>i.grup==='Hasat').date,'2027-06-29');
  assert.ok(![...ilk,...devam].some(i=>['Sulama','Budama'].includes(i.grup)));
  assert.notEqual(ara(tarla('Arpa'),2027).at(-1).date,devam.at(-1).date);
});

test('Fide, fidan, su imkânı, kumlu toprak ve gözlem takvimi değiştirir',()=>{
  const p=tarla('Domates (sofralık)','2026-05-01',{sulanabilir:true});
  const su=()=>ara(p).filter(x=>x.grup==='Sulama').length;
  const ilk=su();
  assert.ok(ilk>0);
  assert.equal(ara(p)[0].title,'Fide dikimi');
  Object.assign(p.toprak,{toprakTeksturu:'Kumlu',hastalikRiski:'yuksek',gozlemTarihi:'2026-06-01'});
  assert.ok(su()>ilk);
  assert.ok(ara(p).some(i=>i.date==='2026-06-02'&&i.title.includes('Riskli')));
  const bahce=ara(tarla('Şeftali','2019-01-01'));
  assert.ok(bahce.some(i=>i.grup==='Budama')&&bahce.some(i=>i.grup==='Hasat'));
  assert.ok(!ara(tarla('Şeftali','2026-02-03')).some(i=>i.grup==='Hasat'));
});

test('Tarih değişikliği ve tamamlamalar başka ürüne aktarılmaz',()=>{
  const p=tarla('Buğday');
  const id=ara(p)[1].id;
  p.takvim=plan([{id,tarih:'2026-12-25',durum:'bitti'}]);
  assert.equal(ara(p).find(i=>i.id===id).date,'2026-12-25');
  assert.equal(ara(p).find(i=>i.id===id).done,true);
  p.toprak.ekiliUrun='Arpa';
  assert.ok(!ara(p).some(i=>i.id===id));
});

test('Hatırlatmalar yeni yıla taşar ve yalnız açık işler gösterilir',()=>{
  const p={id:2,takvim:plan(['acik','bitti','atla'].map((durum,i)=>({
    id:'el-'+i,baslik:'Özel',durum,tarih:i?gun:'2027-01-01',
  })))};
  assert.equal(yaklasan([p],gun).length,0);
  p.takvim.hatirlatmaGun=7;
  assert.deepEqual(yaklasan([p,{...p,ornekMi:true}],gun).map(x=>x.is.id),['el-0']);
});

test('iCalendar alarmı, Türkiye saati ve Türkçe satır güvenliği',()=>{
  const p=tarla('Buğday');
  p.parselAdi='Köy, Çiftlik;\nBEGIN:VEVENT'+'ü'.repeat(90);
  const dosya=iCal(p,ara(p,2027),gun);
  assert.ok(dosya.includes('TRIGGER:-P3D')&&dosya.includes('T060000Z'));
  assert.ok(dosya.includes('Köy\\, Çiftlik\\;\\nBEGIN:VEVENT'));
  assert.ok(dosya.split('\r\n').every(s=>Buffer.byteLength(s)<=75));
  assert.equal(dosya.match(/BEGIN:VALARM/g).length,ara(p,2027).length);
});

test('Kişisel görevler takvim yılı değiştiğinde eski yılda kalır',()=>{
  const p={id:2,takvim:plan([{id:'el-test',baslik:'Kontrol',durum:'bitti',tarih:'2026-12-25'}])};
  assert.ok(ara(p,2026).some(i=>i.id==='el-test'&&i.done));
  assert.ok(!ara(p,2027).some(i=>i.id==='el-test'));
});
