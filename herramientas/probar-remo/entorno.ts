// Va primero: lo que en remo entregan el navegador y Next, aquí vive dentro de cada teléfono de prueba.
type Ruta={pathname:string;search:string;hash:string;href:string;reload():void;reemplazar(_:unknown,__:string,url:string):void;fijar(ruta:string):void};
const ruta:Ruta={pathname:"/",search:"",hash:"",get href(){return "https://remo.invalid"+this.pathname+this.search+this.hash;},reload(){},
 reemplazar(_,__,url){this.fijar(url);},
 fijar(url){const [camino,hash]=url.split("#"),[pathname,search]=camino.split("?");this.pathname=pathname;this.search=search?"?"+search:"";this.hash=hash?"#"+hash:"";}};
const datos=new Map<string,string>();
const guardado={getItem:(k:string)=>datos.get(k)??null,setItem:(k:string,v:string)=>void datos.set(k,String(v)),removeItem:(k:string)=>void datos.delete(k),clear:()=>datos.clear()};
declare global{var __ruta:Ruta;var __guardado:typeof guardado;}
globalThis.__ruta=ruta;globalThis.__guardado=guardado;
(globalThis as {process?:unknown}).process??={cwd:()=>"",env:{}};
let visible=false;
Object.defineProperty(document,"visibilityState",{configurable:true,get:()=>visible?"visible":"hidden"});
/** Pasar al otro teléfono equivale a guardar este: remo envía lo pendiente, igual que al salir de la app. */
export function mostrarTelefono(si:boolean){if(visible===si)return;visible=si;document.dispatchEvent(new Event("visibilitychange"));}
// Una página restringida puede bloquear el envío de formularios: el botón avisa igual a la pantalla, que decide qué hacer.
addEventListener("click",e=>{
 const boton=(e.target as Element|null)?.closest?.<HTMLButtonElement>("button"),form=boton?.type==="submit"?boton.form:null;
 if(!form||e.defaultPrevented||boton!.disabled)return;
 e.preventDefault();
 if(form.noValidate||form.reportValidity())form.dispatchEvent(new SubmitEvent("submit",{bubbles:true,cancelable:true,submitter:boton}));
});
export {};
