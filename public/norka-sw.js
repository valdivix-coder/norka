/* Solo recursos públicos de emergencia. Nunca cachear respuestas autenticadas. */
const VERSION="norka-captura-offline-v3";
const CACHE=VERSION+"-remo4-r6";
const RECURSOS=["/sin-conexion.html","/sin-conexion.css","/sin-conexion.js"];
const FUENTES=["/fuentes/figtree.ttf","/fuentes/bricolage.ttf"];
const PUBLICOS=[...RECURSOS,...FUENTES];
const url=r=>new URL(r,self.location.origin).href;
async function recurso(cache,ruta){
  const respuesta=await fetch(url(ruta),{cache:"reload",credentials:"same-origin",redirect:"error"});
  if(!respuesta.ok||new URL(respuesta.url).pathname!==ruta)throw new Error("RECURSO_OFFLINE_INVALIDO");
  await cache.put(url(ruta),respuesta);
}
self.addEventListener("install",evento=>{
  evento.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await Promise.all(RECURSOS.map(r=>recurso(cache,r)));
    // Una fuente no disponible no debe impedir la instalación de la captura.
    await Promise.allSettled(FUENTES.map(r=>recurso(cache,r)));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate",evento=>{
  evento.waitUntil((async()=>{
    await self.clients.claim();
    await Promise.all((await caches.keys()).filter(k=>k.startsWith("norka-captura-offline-")&&k!==CACHE).map(k=>caches.delete(k)));
  })());
});
// Páginas de la app que, sin red, muestran la pantalla de emergencia de remo y no la de Safari (guía §7.36).
function esPagina(p){return p==="/"||p==="/cuenta"||p==="/cuenta/"||p==="/entrar"||p==="/entrar/"||/^\/laboratorio(?:\/[0-9a-f-]{36})?\/?$/i.test(p)||/^\/familia\/[0-9a-f-]{36}(?:\/|$)/i.test(p);}
async function emergencia(){
  const c=await caches.open(CACHE),r=await c.match(url("/sin-conexion.html"));
  // Una respuesta nueva no cambia la URL de navegación al recurso precacheado.
  if(r)return new Response(await r.text(),{status:200,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}});
  return new Response("<!doctype html><html lang='es-CL'><meta charset='utf-8'><title>Sin conexión</title><h1>Sin conexión</h1><p>Vuelve a conectarte para preparar la captura local.</p></html>",{status:503,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}});
}
self.addEventListener("fetch",evento=>{
  const r=evento.request,u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==self.location.origin)return;
  if(PUBLICOS.includes(u.pathname)&&!u.search){
    evento.respondWith((async()=>{const c=await caches.open(CACHE);return (await c.match(url(u.pathname)))??fetch(r);})());
    return;
  }
  if((r.mode==="navigate"||r.destination==="document")&&esPagina(u.pathname)){
    evento.respondWith((async()=>{
      if(self.navigator.onLine===false)return emergencia();
      const abortar=new AbortController(),reloj=setTimeout(()=>abortar.abort(),4500);
      try{
        const respuesta=await fetch(r,{cache:"no-store",signal:abortar.signal});
        if(respuesta.status>=500)return emergencia();
        return respuesta;
      }catch{return emergencia();}
      finally{clearTimeout(reloj);}
    })());
  }
});
self.addEventListener("message",evento=>{
 if(evento.data?.tipo!=="COMPROBAR_CAPTURA_OFFLINE"||!evento.ports[0])return;
 evento.waitUntil((async()=>{
   const c=await caches.open(CACHE);
   const existe=await Promise.all(RECURSOS.map(r=>c.match(url(r))));
   evento.ports[0].postMessage({version:VERSION,lista:existe.every(Boolean)});
 })());
});
// 4.3 · Avisos al teléfono. El contenido llega cifrado; aquí solo se muestra y, al tocarlo, se abre su objeto.
const rutaSegura=r=>typeof r==="string"&&/^\/familia\/[0-9a-f-]{36}\/(?:hoy|avisos|equilibrio)(?:#[a-z0-9-]{1,60})?$/.test(r)?r:"/";
// Botones del propio aviso (Android los muestra; iPhone no). Abren remo con la respuesta puesta y «Deshacer» a la vista.
const RESPUESTAS=["aceptar","declinar"];
const botones=l=>Array.isArray(l)?l.filter(b=>RESPUESTAS.includes(b?.action)&&typeof b.title==="string").map(b=>({action:b.action,title:b.title})):[];
self.addEventListener("push",evento=>{
  let d={};
  try{d=evento.data?.json()??{};}catch{/* se muestra igual: el sistema exige un aviso visible por cada envío */}
  // Si remo está abierto, se pone al día en el momento.
  evento.waitUntil(Promise.all([self.clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>l.forEach(c=>c.postMessage({tipo:"AVISO_NUEVO"}))).catch(()=>{}),self.registration.showNotification(typeof d.titulo==="string"&&d.titulo?d.titulo:"remo",{
    body:typeof d.cuerpo==="string"?d.cuerpo:"",tag:typeof d.etiqueta==="string"?d.etiqueta:undefined,
    icon:"/remo-192-v2.png",lang:"es-CL",actions:botones(d.botones),data:{ruta:rutaSegura(d.ruta)}})]));
});
// La app abierta cambia de pantalla por sí misma y avisa que lo hizo. Si no responde, se navega o se abre una ventana.
function pedirAbrir(c,ruta){
  return new Promise(listo=>{
    const canal=new MessageChannel(),reloj=setTimeout(()=>listo(false),1200);
    canal.port1.onmessage=()=>{clearTimeout(reloj);listo(true);};
    c.postMessage({tipo:"ABRIR",ruta},[canal.port2]);
  });
}
self.addEventListener("notificationclick",evento=>{
  evento.notification.close();
  let ruta=rutaSegura(evento.notification.data?.ruta);
  if(RESPUESTAS.includes(evento.action))ruta=ruta.replace("#aviso-","#"+evento.action+"-");
  evento.waitUntil((async()=>{
    for(const c of await self.clients.matchAll({type:"window",includeUncontrolled:true})){
      try{await c.focus();if(await pedirAbrir(c,ruta)||await c.navigate(url(ruta)))return;}catch{/* se abre una ventana nueva */}
    }
    await self.clients.openWindow(url(ruta));
  })());
});
