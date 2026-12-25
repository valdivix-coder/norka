// Llamadas del teléfono al servidor en memoria, que vive en la página que lo contiene.
let vuelta=0,n=0;
const esperas=new Map<number,(v:unknown)=>void>();
export const fijarVuelta=(v:number)=>{vuelta=v;esperas.clear();};
export function llamar<T>(que:string,args:unknown[]):Promise<T>{
 return new Promise(listo=>{esperas.set(++n,listo as (v:unknown)=>void);parent.postMessage({remo:"pedir",vuelta,n,que,args},"*");});
}
export function recibir(m:{vuelta:number;n:number;valor:unknown}){if(m.vuelta!==vuelta)return;esperas.get(m.n)?.(m.valor);esperas.delete(m.n);}
