import {useEffect,useMemo,useState} from 'react';
import {bugun} from '../engine/tarlaIkizi.ts';
import {yaklasan} from '../engine/uretimTakvimi.ts';
import type {ParselDto} from '../types/tarim.ts';
import {tr} from '../logic9.ts';

export function useTakvimBildirimleri(uid:string|null, tarlalar:ParselDto[]){
  const [tarih,gun]=useState(bugun);
  const [etkin,ac]=useState('');
  const [hata,uyar]=useState('');
  const tercih='atkas.takvim.'+uid;
  const acik=!!uid&&etkin===tercih;
  const liste=useMemo(()=>yaklasan(tarlalar,tarih),[tarlalar,tarih]);
  useEffect(()=>{
    const kontrol=()=>gun(bugun());
    const timer=setInterval(kontrol,60000);
    document.addEventListener('visibilitychange',kontrol);
    return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',kontrol)};
  },[]);
  useEffect(()=>{
    uyar('');ac('');
    try{
      if(uid&&localStorage.getItem(tercih)==='1'&&'Notification' in window&&Notification.permission==='granted')ac(tercih);
    }catch{uyar('Bildirim tercihi bu cihazda okunamadı.')}
  },[tercih,uid]);
  async function degistir(){
    uyar('');
    try{
      if(acik){ac('');localStorage.removeItem(tercih);return}
      if(!uid||!('Notification' in window)||!window.isSecureContext){
        uyar('Bu tarayıcıda sistem bildirimi kullanılamıyor. Takvim dosyasını indirebilirsiniz.');return;
      }
      if(await Notification.requestPermission()!=='granted'){
        uyar('Bildirim izni verilmedi. Tarayıcı site ayarlarını kontrol edin.');return;
      }
      localStorage.setItem(tercih,'1');ac(tercih);
    }catch{uyar('Bildirimler açılamadı. Tarayıcı ayarlarını kontrol edin.')}
  }
  useEffect(()=>{
    if(!acik||!liste.length)return;
    let iptal=false;
    const bildir=async()=>{
      const anahtar=tercih+'.son';
      // Cihazda yalnız tercih ve günlük bildirim damgası kalır.
      const damga=tarih+':'+liste.length;
      const onceki=localStorage.getItem(anahtar)?.split(':');
      if(onceki?.[0]===tarih&&Number(onceki[1])>=liste.length)return;
      const {p,is}=liste[0];
      const title='ATKAS · '+liste.length+' yaklaşan iş';
      const ayarlar={body:p.parselAdi+' · '+is.title+' · '+(is.date===tarih?'Bugün':tr(is.date)),tag:'atkas-takvim'};
      if('serviceWorker' in navigator){
        const kayit=await navigator.serviceWorker.register('/takvim-sw.js');
        const sw=kayit.active?kayit:await navigator.serviceWorker.ready;
        if(iptal)return;
        await sw.showNotification(title,ayarlar);
      }else new Notification(title,ayarlar);
      localStorage.setItem(anahtar,damga);
    };
    void bildir().catch(()=>{if(!iptal)uyar('Sistem bildirimi gönderilemedi. İşleriniz panelde listeleniyor.')});
    return ()=>{iptal=true};
  },[acik,liste,tarih,tercih]);
  return {tarih,acik,liste,hata,degistir};
}
export type Bildirimler=ReturnType<typeof useTakvimBildirimleri>;
