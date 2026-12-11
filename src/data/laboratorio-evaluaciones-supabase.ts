// L-4: guarda una evaluación del laboratorio y lee el historial reciente de la cuenta. Solo en el servidor.
type Config={url:string;claveServicio:string;solicitar?:typeof fetch;reloj?:()=>number};
function base({url,claveServicio}:Config){
 if(typeof window!=="undefined"||new URL(url).protocol!=="https:"||!claveServicio)throw new Error("CONFIGURACION_INVALIDA");
 return {apikey:claveServicio,"Content-Type":"application/json"};
}
export type FilaEvaluacion={id?:string;familia_id:string;cuenta_id:string;version_prompt:string;modelo:string|null;texto:string;
 propuesta:unknown[];final:unknown[];veredicto:"bien"|"en_parte"|"no";falto:string|null;
 tareas:number;tareas_corregidas:number;campos_corregidos:number;descartadas:number};
export async function guardarEvaluacionLaboratorio(c:Config,fila:FilaEvaluacion){
 const reloj=c.reloj??(()=>performance.now());
 const inicio=reloj();
 const url=new URL("/rest/v1/laboratorio_evaluaciones",c.url);
 if(fila.id)url.searchParams.set("on_conflict","id");
 const r=await (c.solicitar??fetch)(url,{
  method:"POST",cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000),
  headers:{...base(c),Prefer:fila.id?"resolution=ignore-duplicates,return=minimal":"return=minimal"},body:JSON.stringify(fila)});
 if(!r.ok)throw new Error("GUARDAR_EVALUACION_"+r.status);
 if(fila.id){
  // Comprueba que el recibo corresponde a esta cuenta y familia, incluso en reintentos.
  const comprobacion=new URL("/rest/v1/laboratorio_evaluaciones",c.url);
  comprobacion.searchParams.set("select","id");
  comprobacion.searchParams.set("id","eq."+fila.id);
  comprobacion.searchParams.set("cuenta_id","eq."+fila.cuenta_id);
  comprobacion.searchParams.set("familia_id","eq."+fila.familia_id);
  const recibo=await (c.solicitar??fetch)(comprobacion,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000),headers:base(c)});
  if(!recibo.ok||!(await recibo.json() as {id:string}[]).some(x=>x.id===fila.id))throw new Error("RECIBO_NO_VERIFICADO");
 }
 // Latencia de este intento hasta el recibo, no del primer intento perdido.
 // No confundir con tiempo total de revisión, ni con una medida histórica.
 const guardadoMs=Math.max(0,Math.round(reloj()-inicio));
 return {guardadoMs,reciboVerificado:!!fila.id};
}
// Últimas 30 evaluaciones de la cuenta (la ventana de los indicadores de RUTA-PRUEBA-REAL).
export async function evaluacionesRecientes(c:Config,cuentaId:string,familiaId?:string){
 const u=new URL("/rest/v1/laboratorio_evaluaciones",c.url);
 u.searchParams.set("select","veredicto,campos_corregidos,descartadas,falto,final");
 u.searchParams.set("cuenta_id","eq."+cuentaId);if(familiaId)u.searchParams.set("familia_id","eq."+familiaId);u.searchParams.set("order","creada_en.desc,id.desc");u.searchParams.set("limit","30");
 const r=await (c.solicitar??fetch)(u,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000),headers:base(c)});
 if(!r.ok)throw new Error("LEER_EVALUACIONES_"+r.status);
 return await r.json() as {veredicto:string;campos_corregidos:number;descartadas:number}[];
}

export async function evaluacionesParaAprendizaje(c:Config,cuentaId:string,familiaId:string){
 const u=new URL("/rest/v1/laboratorio_evaluaciones",c.url);
 u.searchParams.set("select","version_prompt,modelo,veredicto,campos_corregidos,descartadas,propuesta,final,falto");
 u.searchParams.set("cuenta_id","eq."+cuentaId);
 u.searchParams.set("familia_id","eq."+familiaId);
 u.searchParams.set("order","creada_en.desc,id.desc");
 u.searchParams.set("limit","30");
 type GrupoReciente = {version_prompt:string;modelo:string|null};
 async function leer(url:URL):Promise<GrupoReciente[]> {
   const r=await (c.solicitar??fetch)(url,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000),headers:base(c)});
   if(!r.ok)throw new Error("LEER_APRENDIZAJE_"+r.status);
   return r.json();
 }
 const recientes=await leer(u);
 if(recientes.length<30)return recientes;
 const grupos=new Map<string,GrupoReciente>();
 for(const fila of recientes)grupos.set(JSON.stringify([fila.version_prompt,fila.modelo]),fila);
 if(grupos.size===1)return recientes;

 // Mantiene los grupos visibles del panel y completa su ventana por separado.
 const ventanas=await Promise.all(Array.from(grupos.values(),grupo=>{
   const url=new URL(u);
   url.searchParams.set("version_prompt","eq."+grupo.version_prompt);
   url.searchParams.set("modelo",grupo.modelo===null?"is.null":"eq."+grupo.modelo);
   return leer(url);
 }));
 return ventanas.flat();
}

// Guarda solo la primera medición de un recibo observado, después de verificarlo.
// Lee el JSON ya persistido: jamás sustituye una evaluación por el payload de un reintento.
// El filtro condicional evita que dos recibos concurrentes sobrescriban la primera medida.
// Fallar aquí no invalida el guardado original. No requiere migración.
export async function registrarLatenciaRecibo(c:Config,identidad:{id:string;cuenta_id:string;familia_id:string},guardadoMs:number):Promise<boolean>{
 if(!Number.isSafeInteger(guardadoMs)||guardadoMs<0||guardadoMs>120000)return false;
 const url=new URL("/rest/v1/laboratorio_evaluaciones",c.url);
 url.searchParams.set("id","eq."+identidad.id);
 url.searchParams.set("cuenta_id","eq."+identidad.cuenta_id);
 url.searchParams.set("familia_id","eq."+identidad.familia_id);
 url.searchParams.set("select","final");
 const solicitar=c.solicitar??fetch;
 // Una sola ventana de tiempo auxiliar para ambas operaciones.
 const signal=AbortSignal.timeout(2000);
 const r=await solicitar(url,{cache:"no-store",redirect:"error",signal,headers:base(c)});
 if(!r.ok)return false;
 const filas:unknown=await r.json();
 if(!Array.isArray(filas)||filas.length!==1)return false;
 const final:unknown=filas[0]?.final;
 if(!Array.isArray(final)||final.length===0)return false;
 const primera=final[0];
 if(!primera||typeof primera!=="object"||Array.isArray(primera)||!primera.medicion||typeof primera.medicion!=="object"||Array.isArray(primera.medicion))return false;
 if(primera.medicion.guardadoMs!==undefined&&primera.medicion.guardadoMs!==null)return false;
 const actualizado=[{...primera,medicion:{...primera.medicion,guardadoMs}},...final.slice(1)];
 url.searchParams.set("select","id");
 url.searchParams.set("final->0->medicion->>guardadoMs","is.null");
 const p=await solicitar(url,{method:"PATCH",cache:"no-store",redirect:"error",signal,headers:{...base(c),Prefer:"return=representation"},body:JSON.stringify({final:actualizado})});
 if(!p.ok)return false;
 const modificadas:unknown=await p.json();
 return Array.isArray(modificadas)&&modificadas.length===1;
}
