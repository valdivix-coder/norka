import type { CapturaPendiente } from "../core/domain/captura";
import type { ColaCapturas } from "../core/ports/captura";
const llave=(p:CapturaPendiente)=>[p.cuentaId,p.familiaId,p.id].join(":");
const CAPTURAS={base:"norka-capturas",almacen:"pendientes"};
// El turno y el día de cada captura viven aparte ({llave, secuencia, capturadaEl}, sin texto): la captura guardada conserva su forma
// y una versión anterior de la app puede leer y vaciar la cola. public/sin-conexion.js usa las mismas dos bases.
const ORDEN={base:"norka-capturas-orden",almacen:"orden"};
type Turno={llave:string;secuencia:number;capturadaEl?:string};
async function abrir({base,almacen}=CAPTURAS):Promise<IDBDatabase> {
  return new Promise((resolve,reject)=>{
    const r=indexedDB.open(base,1);
    r.onupgradeneeded=()=>r.result.createObjectStore(almacen,{keyPath:"llave"});
    r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
    r.onblocked=()=>reject(new Error("ALMACEN_BLOQUEADO"));
  });
}
async function operacion<T>(modo:IDBTransactionMode, hacer:(s:IDBObjectStore)=>IDBRequest<T>,donde=CAPTURAS):Promise<T>{
  const db=await abrir(donde);
  try{return await new Promise<T>((resolve,reject)=>{
    const tx=db.transaction(donde.almacen,modo);const r=hacer(tx.objectStore(donde.almacen));
    tx.oncomplete=()=>resolve(r.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
  });}finally{db.close();}
}
/** Da el turno siguiente, o conserva el que ya tenía, con el día del último envío. Una transacción evita turnos repetidos entre pestañas. */
async function darTurno(clave:string,capturadaEl?:string){
  try{await operacion("readwrite",s=>{
    const r=s.getAll() as IDBRequest<Turno[]>;
    r.onsuccess=()=>{
      const previo=r.result.find(t=>t.llave===clave),dia=capturadaEl??previo?.capturadaEl;
      s.put({llave:clave,secuencia:previo?.secuencia??r.result.reduce((n,t)=>Math.max(n,t.secuencia),0)+1,...(dia?{capturadaEl:dia}:{})});
    };
    return r;
  },ORDEN);}catch{/* Guardar la captura importa más que su turno: sin él, va primero. */}
}
async function soltarTurno(clave:string){
  try{await operacion("readwrite",s=>s.delete(clave),ORDEN);}catch{/* Un turno suelto no afecta a la cola. */}
}
async function turnos():Promise<Map<string,Turno>>{
  try{return new Map((await operacion("readonly",s=>s.getAll() as IDBRequest<Turno[]>,ORDEN)).map(t=>[t.llave,t]));}
  catch{return new Map();}
}
export const colaCapturasWeb:ColaCapturas={
  async guardar({capturadaEl,...p}){await darTurno(llave(p),capturadaEl);await operacion("readwrite",s=>s.put({...p,llave:llave(p)}));},
  async listar(cuentaId,familiaId){
    const prefijo=cuentaId+":"+familiaId+":";
    const r=await operacion("readonly",s=>s.getAll(IDBKeyRange.bound(prefijo,prefijo+"\uffff"))) as (CapturaPendiente & {llave:string})[];
    const turno=await turnos(),de=(p:{llave:string})=>turno.get(p.llave)?.secuencia??0;
    // Orden de escritura. Las entradas sin turno (anteriores a este cambio) van primero y, entre ellas, por llave.
    return r.filter(p=>p.cuentaId===cuentaId&&p.familiaId===familiaId).sort((a,b)=>de(a)-de(b)).map(({id,texto,origen,cuentaId,familiaId,llave})=>{
      const capturadaEl=turno.get(llave)?.capturadaEl;
      return {id,texto,origen,cuentaId,familiaId,...(capturadaEl?{capturadaEl}:{})};
    });
  },
  async quitar(p){await operacion("readwrite",s=>s.delete(llave(p)));await soltarTurno(llave(p));},
};

// Borradores sin destino: nunca se sincronizan automáticamente.
// Solo una decisión explícita en una familia autenticada los mueve a su cola.
export const destinoBorradorLocal="sin-contexto";
export async function listarBorradoresLocales(){
  return colaCapturasWeb.listar(destinoBorradorLocal,destinoBorradorLocal);
}
export async function asignarBorradorLocal(id:string,cuentaId:string,familiaId:string):Promise<boolean>{
  const original=llave({cuentaId:destinoBorradorLocal,familiaId:destinoBorradorLocal,id,texto:"",origen:"texto"});
  const nueva=llave({cuentaId,familiaId,id,texto:"",origen:"texto"});
  // Un borrador adoptado cuenta desde el día en que se escribió, no desde el de la adopción.
  await darTurno(nueva,(await turnos()).get(original)?.capturadaEl);
  const db=await abrir();
  let hecho=false;
  try{return hecho=await new Promise<boolean>((resolve,reject)=>{
    const tx=db.transaction("pendientes","readwrite"),s=tx.objectStore("pendientes");
    let movido=false;
    const r=s.get(original);
    r.onsuccess=()=>{
      const p=r.result as CapturaPendiente|undefined;
      if(!p||p.id!==id||p.cuentaId!==destinoBorradorLocal||p.familiaId!==destinoBorradorLocal)return;
      const nuevo={id:p.id,texto:p.texto,origen:p.origen,cuentaId,familiaId};
      s.put({...nuevo,llave:llave(nuevo)});s.delete(original);movido=true;
    };
    tx.oncomplete=()=>resolve(movido);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
  });}finally{db.close();if(hecho)await soltarTurno(original);}
}
