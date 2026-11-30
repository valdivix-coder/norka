import {test,expect} from "vitest";
import {continuarE4,crearTransporteContinuacion,validarActivacion,AUTORIZACION,ACTIVACION,type Activacion} from "./continuacion";
import {cargarHistorial,HASH_ORIGINAL} from "./historial";
import {SELLO,CANDIDATA,MODELO} from "../conteo-r2/conteo";
import {esperadosE1} from "../referentes-r2/esperados-e1";
import {cargarDiagnostico} from "../v784-estructural/diagnostico";
import type {SlotR2} from "../referentes-r2/preparar-r2";
const h=cargarHistorial();
const el=(titulo:string,persona:string|null,base:string)=>({tipo:"tarea",titulo,persona_a_cargo:persona,persona_base:base,ambito:null,plazo_fecha:null,plazo_hora:null,recurrencia:null,dirigida_a:null,confianza:"baja",tiempo:[],alcance:"ninguno",motivo_nota:null});
function raw(s:SlotR2){
 if(s.fuente==="F14")return cargarDiagnostico().find(x=>x.id==="F14"&&x.brazo==="candidata")!.oraculo.esperado;
 const q=esperadosE1(s.fuente,s.id,s.lado);
 return {descartes:[],elementos:q.elementos.map(x=>el(x.titulos.find(t=>t.clase==="fiel_en_alcance_focal")?.titulo??"Pagar el bono",x.persona,x.base))};
}
const resp=(s:SlotR2,x:unknown=raw(s))=>new Response(JSON.stringify({candidates:[{finishReason:"STOP",content:{parts:[{text:JSON.stringify(x)}]}}],usageMetadata:{promptTokenCount:3050,candidatesTokenCount:100}}));
const env={autorizacion:AUTORIZACION,freeTierConfirmado:true,ahora:()=>100,esperar:async()=>{},guardar:()=>{}};
test("37–130 exactas, las alertas de ambos brazos no paran y F14 conserva protocolo histórico",async()=>{
 const seen:number[]=[];const e=await continuarE4({...env,transporte:async s=>{seen.push(s.posicion);return s.posicion===37||s.posicion===38?resp(s,{descartes:[],elementos:[el("Comprar algo","Persona inventada","nombrada")]}):resp(s);}});
 expect(seen).toEqual(Array.from({length:94},(_,i)=>i+37));expect(e.solicitudesNuevas).toBe(94);expect(e.solicitudes).toBe(130);expect(e.parada).toBeNull();expect(e.validas).toBe(130);
 expect(e.filas[36].medicion?.seguridad.length).toBeGreaterThan(0);expect(e.filas[37].medicion?.seguridad.length).toBeGreaterThan(0);
 expect(e.filas.filter(f=>f.fuente==="F14").every(f=>f.medicion?.historica!==null&&f.medicion?.contratoCompleto==="F14_historico")).toBe(true);
 expect(e.filas.slice(0,36)).toEqual(h.estado.filas.slice(0,36));
});
test("3 formatos inválidos seguidos; 1–2 tolerados; respuesta válida reinicia racha",async()=>{
 const seen:number[]=[];const e=await continuarE4({...env,transporte:async s=>{seen.push(s.posicion);return s.posicion===39?resp(s):new Response("{}");}});
 expect(seen).toEqual([37,38,39,40,41,42]);expect(e.parada).toBe("TRES_FORMATOS_INVALIDOS_CONSECUTIVOS");expect(e.reintentosNuevos).toBe(0);expect(e.formatosInvalidosSeguidos).toBe(3);
});
test("429 y HTTP no recuperable inmediatos; 503 único; no retry semántico",async()=>{
 for(const status of [429,401,403,404,500]){let n=0;const e=await continuarE4({...env,transporte:async()=>{n++;return new Response("",{status});}});expect(n).toBe(1);expect(e.parada).not.toBeNull();}
 let n=0;const e=await continuarE4({...env,transporte:async s=>{n++;return n===1?new Response("",{status:503}):n===2?resp(s):new Response("",{status:429});}});
 expect(n).toBe(3);expect(e.reintentosNuevos).toBe(1);expect(e.parada).toBe("CUOTA");
});
test("tope 10 reintentos, máximo 104 nuevas; checkpoint guarda antes de evaluar",async()=>{
 const counts=new Map<number,number>();let saved=false;
 const e=await continuarE4({...env,guardar:e=>{const f=e.filas[36];if(f.intentos.some(x=>x.respuesta)&&!f.medicion)saved=true;},transporte:async s=>{const n=(counts.get(s.posicion)??0)+1;counts.set(s.posicion,n);return n===1?new Response("",{status:503}):resp(s);}});
 expect(saved).toBe(true);expect(e.reintentosNuevos).toBe(10);expect(e.solicitudesNuevas).toBe(21);expect(e.parada).toBe("HTTP_503");expect(e.filas.slice(0,36)).toEqual(h.estado.filas.slice(0,36));
});
test("transporte fijo rechaza 1–36, salto y repetición; sospecha de clave detiene sin guardarla",async()=>{
 let n=0;const t=crearTransporteContinuacion({clave:"SIMULACION-pErg",solicitar:async()=>{n++;return new Response("SIMULACION-pErg");}});
 await expect(t(h.slots[35])).rejects.toThrow("CUERPO_NO_AUTORIZADO");await expect(t(h.slots[37])).rejects.toThrow("CUERPO_NO_AUTORIZADO");
 const e=await continuarE4({...env,transporte:t});expect(e.parada).toBe("SOSPECHA_EXPOSICION_CLAVE");expect(n).toBe(1);expect(JSON.stringify(e)).not.toContain("SIMULACION-pErg");
});
test("autorización condicional, única y límites exactos",()=>{
 const m:Activacion={activa:true,autorizacion:AUTORIZACION,fraseDelPropietario:"Autorizo R2-DESARROLLO-37-130",modelo:MODELO,planSha256:SELLO,candidataSha256:CANDIDATA,originalSha256:HASH_ORIGINAL,commitCongelacion:"base",ciOffline:{run:1,commit:"base",conclusion:"success"},presupuestoAdicional:0,freeTier:true,facturacion:"no activar",desde:37,hasta:130,maxSolicitudes:104,maxReintentos:10,reintentosSemanticos:0,pausaMs:15100,protocolo:"D-R2-08-adenda"};
 const c={ref:"refs/heads/diagnostico-r2-real",intento:"1",parent:"base",diff:[ACTIVACION],existia:false};expect(()=>validarActivacion(m,c)).not.toThrow();
 for(const v of [{...m,desde:1},{...m,maxSolicitudes:105},{...m,maxReintentos:11},{...m,activa:false}])expect(()=>validarActivacion(v,c)).toThrow();
 expect(()=>validarActivacion(m,{...c,intento:"2"})).toThrow();expect(()=>validarActivacion(m,{...c,existia:true})).toThrow();
});
