// next/navigation dentro del teléfono de prueba. La dirección vive en memoria (globalThis.__ruta).
import {useSyncExternalStore} from "react";
import type {Pagina} from "../servidor";
import {llamar} from "../puente";
type Vista={ruta:string;pagina:Pagina;turno:number};
let vista:Vista|null=null,turno=0,destino="",pila:string[]=[];
const oyentes=new Set<()=>void>();
async function traer(ruta:string,mover:boolean){
 const mio=++turno,[camino]=ruta.split("#");destino=ruta;
 const pagina=await llamar<Pagina>("pagina",[camino]);
 if(mio!==turno)return;
 const misma=vista?.ruta===camino;
 if(mover)globalThis.__ruta.fijar(ruta);
 vista={ruta:camino,pagina,turno:mio};oyentes.forEach(f=>f());
 if(mover&&ruta.includes("#"))setTimeout(()=>{if(misma)window.dispatchEvent(new Event("hashchange"));else document.getElementById(ruta.split("#")[1])?.scrollIntoView({block:"center"});},60);
}
export function empezar(ruta:string){vista=null;pila=[ruta];oyentes.forEach(f=>f());void traer(ruta,true);}
export const router={
 push(ruta:string){pila.push(ruta);void traer(ruta,true);},
 replace(ruta:string){pila[Math.max(0,pila.length-1)]=ruta;void traer(ruta,true);},
 back(){if(pila.length>1)pila.pop();void traer(pila.at(-1)!,true);},
 /** Si una pantalla viene en camino, ya trae lo último. */
 refresh(){if(vista&&vista.turno===turno)void traer(destino,false);},prefetch(){},
};
export const useRouter=()=>router;
const escuchar=(f:()=>void)=>{oyentes.add(f);return()=>{oyentes.delete(f);};};
export const useVista=()=>useSyncExternalStore(escuchar,()=>vista);
export const usePathname=()=>useVista()?.ruta.split("?")[0]??"/";
