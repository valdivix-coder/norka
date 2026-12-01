import {test,expect} from "vitest";
import {hashR2} from "../referentes-r2/preparar-r2";
import {type Slot} from "../r3-3-offline/d2-ejecutor";
import {transporteD2,validarAct,MODELO,ENDPOINT,PLAN,ADAPTADO,ACTIVACION,type Act} from "./transporte-real";
const clave="mock-pErg";
const slots:Slot[]=Array.from({length:160},(_,i)=>({posicion:i+1,id:"SIM-"+Math.floor(i/2),brazo:i%2?"r2b":"estructural",body:"body-"+i,sha256:hashR2("body-"+i),texto:"fixture",contexto:{fecha:"2027-04-14T10:00:00-04:00",zona_horaria:"America/Santiago",personas_a_cargo:[],integrantes:[],autor:"fixture",ambitos:[]}}));
const parent="a".repeat(40),a:Act={activa:true,frase:"Autorizo R3-D2-160",frasePropietario:"Autorizo R3-D2-160",generaciones:160,maxSolicitudes:160,reintentos:0,freeTier:true,presupuestoAdicional:0,commitCongelacion:parent,planSha256:PLAN,selloD2:ADAPTADO,modelo:MODELO,ciPreflight:46560014401,ciArnes:46560014141,ciCongelacion:1,countTokens:0,politica:"FREE-TIER-PERMANENTE"};
const ctx={ref:"refs/heads/d2-adaptador-offline",attempt:"1",parent,diff:[ACTIVACION],existia:false};
test("activación única, exactamente 160 y cero reintentos/conteos",()=>{expect(()=>validarAct(a,ctx)).not.toThrow();expect(()=>validarAct(a,{...ctx,attempt:"2"})).toThrow();expect(()=>validarAct({...a,maxSolicitudes:161},ctx)).toThrow();expect(()=>validarAct({...a,reintentos:1},ctx)).toThrow();expect(()=>validarAct({...a,freeTier:false},ctx)).toThrow();expect(()=>validarAct(a,{...ctx,existia:true})).toThrow();});
test("transporte simulado: 160 cuerpos exactos, sin repetición ni desorden, endpoint único",async()=>{
 let n=0;const solicitar:typeof fetch=async(url,init)=>{expect(url).toBe(ENDPOINT);expect(init?.body).toBe(slots[n].body);n++;return new Response(JSON.stringify({modelVersion:MODELO}));};
 const t=transporteD2({clave,slots,solicitar});await expect(t(slots[1])).rejects.toThrow();await expect(t({...slots[0],body:"alterado"})).rejects.toThrow();
 for(const s of slots)await t(s);
 await expect(t(slots[159])).rejects.toThrow();expect(n).toBe(160);
});
test("503 conservado, sin reintento automático y sin clave en salida",async()=>{
 let n=0;const t=transporteD2({clave,slots,solicitar:async()=>{n++;return new Response("{}",{status:503});}});
 expect((await t(slots[0])).status).toBe(503);await expect(t(slots[0])).rejects.toThrow();expect(n).toBe(1);
 const q=transporteD2({clave,slots,solicitar:async()=>new Response(clave)});await expect(q(slots[0])).rejects.toThrow("SOSPECHA_EXPOSICION_CLAVE");
});
