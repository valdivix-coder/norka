import type {SuscripcionTelefono} from "../core/contracts/avisos-telefono";
// 4.3 · Lado del navegador. El permiso solo se pide desde un toque (§6.15).
export type EstadoTelefono="activo"|"inactivo"|"negado"|"instalar"|"no_compatible";
const compatible=()=>"serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
export async function estadoTelefono():Promise<EstadoTelefono>{
 if(!compatible()){
  const iphone=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.userAgent.includes("Macintosh")&&navigator.maxTouchPoints>1);
  return iphone&&!(navigator as Navigator&{standalone?:boolean}).standalone?"instalar":"no_compatible";
 }
 if(Notification.permission==="denied")return "negado";
 return Notification.permission==="granted"&&await suscripcionActual()?"activo":"inactivo";
}
function datos(s:PushSubscription):SuscripcionTelefono|null{
 const j=s.toJSON();
 return j.endpoint&&j.keys?.p256dh&&j.keys.auth?{endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth}:null;
}
export async function suscripcionActual():Promise<SuscripcionTelefono|null>{
 if(!compatible())return null;
 const s=await (await navigator.serviceWorker.getRegistration("/"))?.pushManager.getSubscription();
 return s?datos(s):null;
}
function bytes(clave:string):Uint8Array<ArrayBuffer>{
 const b=atob(clave.replaceAll("-","+").replaceAll("_","/"));
 return Uint8Array.from(b,x=>x.charCodeAt(0));
}
/** Llamar directo desde el toque: iPhone rechaza el permiso si antes hubo otra espera. */
export async function activarTelefono(publica:string):Promise<SuscripcionTelefono|"negado"|null>{
 if(!compatible())return null;
 const permiso=await Notification.requestPermission();
 if(permiso!=="granted")return permiso==="denied"?"negado":null;
 await navigator.serviceWorker.register("/norka-sw.js",{scope:"/",updateViaCache:"none"});
 const reg=await navigator.serviceWorker.ready,opciones={userVisibleOnly:true,applicationServerKey:bytes(publica)};
 try{return datos(await reg.pushManager.subscribe(opciones));}
 catch{
  // Una suscripción hecha con otra clave impide crear la nueva.
  await (await reg.pushManager.getSubscription())?.unsubscribe();
  return datos(await reg.pushManager.subscribe(opciones));
 }
}
export async function desactivarTelefono():Promise<void>{
 await (await (await navigator.serviceWorker.getRegistration("/"))?.pushManager.getSubscription())?.unsubscribe();
}
