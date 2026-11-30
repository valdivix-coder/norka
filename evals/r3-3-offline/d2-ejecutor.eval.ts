import {test,expect} from "vitest";
import {prepararD2,ejecutarD2,FRASE,MAX,PAUSA} from "./d2-ejecutor";
import {hashR2} from "../referentes-r2/preparar-r2";
// Transport-only fixture. Never a development or holdout corpus; no real D2 content.
const c={fecha:"2027-03-01T10:00:00-03:00",zona_horaria:"America/Santiago",personas_a_cargo:["Prueba Uno","Prueba Dos","Prueba Tres","El hogar"],integrantes:["Prueba Autor","Prueba Integrante"],autor:"Prueba Autor",ambitos:["Salud","Colegio","Pagos y finanzas","Crianza diaria","Hogar","Mascotas","Trámites","Compras"]};
const bytes=Buffer.from(JSON.stringify({contexto:c,capturas:Array.from({length:80},(_,i)=>({id:"TRANSPORTE-"+i,texto:"Ordenar los documentos "+(i+1),elementos_esperados:[{soloTransporte:true}]}))}));
const plan=prepararD2(bytes,hashR2(bytes)),commit="a".repeat(40);
const a={activa:true,frase:FRASE,generaciones:160,maxSolicitudes:160,reintentos:0,freeTier:true,presupuestoAdicional:0,commitCongelacion:commit,planSha256:plan.planSha256,selloD2:plan.sello};
const raw={descartes:[],elementos:[{tipo:"tarea",titulo:"Ordenar los documentos",persona_base:"ninguna",persona_a_cargo:null,ambito:"Trámites",tiempo:[],alcance:"ninguno",plazo_fecha:null,plazo_hora:null,recurrencia:null,dirigida_a:null,confianza:"baja",motivo_nota:null}]};
const ok=()=>new Response(JSON.stringify({candidates:[{finishReason:"STOP",content:{parts:[{text:JSON.stringify(raw)}]}}]}),{status:200});
const base={plan,activacion:a,congelacionVerificada:commit,ahora:()=>0,esperar:async()=>{},guardar:()=>{}};
test("160 exactas, orden pareado, pausa, sin reintentos",async()=>{
 const llamadas:number[]=[],pausas:number[]=[];
 const r=await ejecutarD2({...base,transporte:async s=>{llamadas.push(s.posicion);return ok();},esperar:async ms=>{pausas.push(ms);}});
 expect(llamadas).toEqual(Array.from({length:MAX},(_,i)=>i+1));expect(pausas).toEqual(Array(159).fill(PAUSA));expect(r.parada).toBeNull();expect(r.intentos.every(x=>x.estado==="valida")).toBe(true);
});
test("manifest inactivo, huella y límite impiden transportar",async()=>{
 let n=0;const transporte=async()=>{n++;return ok();};
 for(const patch of [{activa:false},{frase:"sí"},{maxSolicitudes:161},{reintentos:1},{selloD2:"x"},{freeTier:false}])await expect(ejecutarD2({...base,activacion:{...a,...patch},transporte})).rejects.toThrow("D2_NO_AUTORIZADO");
 expect(n).toBe(0);expect(()=>prepararD2(bytes,"0".repeat(64))).toThrow("D2_SELLO");
 const alterado=structuredClone(plan);alterado.slots[0].body+=" ";await expect(ejecutarD2({...base,plan:alterado,transporte})).rejects.toThrow("D2_PLAN_ALTERADO");
});
test("429/503 se detienen sin reintentar",async()=>{for(const status of [429,503]){let n=0;const r=await ejecutarD2({...base,transporte:async()=>{n++;return new Response("{}",{status});}});expect(n).toBe(1);expect(r.parada).toBe(status===429?"CUOTA":"HTTP_503");}});
test("tres formatos inválidos consecutivos",async()=>{const r=await ejecutarD2({...base,transporte:async()=>new Response("{}")});expect(r.solicitudes).toBe(3);expect(r.parada).toBe("TRES_FORMATOS_INVALIDOS");});
