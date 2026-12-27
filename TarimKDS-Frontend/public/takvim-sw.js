self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil((async()=>{
    const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const tab=tabs.find(t=>new URL(t.url).origin===self.location.origin);
    if(tab)return tab.focus();
    return self.clients.openWindow('/');
  })());
});
