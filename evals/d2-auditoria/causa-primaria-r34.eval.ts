// C1 (DICTAMEN-S7): pruebas sintéticas del clasificador y, con datos custodiados en CI, causa primaria ciega en D2.
// La parte real se omite sin D2_PAQUETE, D2_VOTOS_A, D2_VOTOS_B y D2_SALIDA_PRIMARIA. Sin clave de brazos ni proveedor.
import {test,expect} from "vitest";
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {comprobarR33} from "../r3-3-offline/compuertas";
import type {ElementoInternoV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {diagnosticar,agregar,fallaSingular,singularR33,subtipo} from "./causa_primaria";

const ctx={personas_a_cargo:["Amaro","Zulema","El hogar"],integrantes:["Odette"]};
const e=(titulo:string,p:string|null=null):ElementoInternoV71=>({tipo:"tarea",titulo,persona_a_cargo:p,persona_base:p?"nombrada":"ninguna",ambito:"Compras",tiempo:[],alcance:"ninguno",plazo_fecha:null,plazo_hora:null,recurrencia:null,dirigida_a:null,confianza:"alta",motivo_nota:null});
const diag=(texto:string,els:ElementoInternoV71[],i=0)=>{const r=comprobarR33(texto,{elementos:els,descartes:[]},ctx);return diagnosticar(texto,els,i,r.registros[i].evidencias,ctx);};

test("singularización congelada: falla con plural en -es de singular en -e",()=>{
 expect(singularR33("llaves")).not.toBe(singularR33("llave"));
 expect(fallaSingular("llaves","Copiar la llave")).toBe(true);
 expect(fallaSingular("llaves","Copiar las llaves")).toBe(false);
 expect(fallaSingular("flores","Regar la flor")).toBe(false);
});
test("elipsis verbal: la primera acción hereda argumentos ajenos y la segunda queda sin emparejar",()=>{
 const els=[e("Comprar el pan"),e("Comprar 4 velas")];
 const a=diag("Comprar el pan y 4 velas",els,0),b=diag("Comprar el pan y 4 velas",els,1);
 expect(a.primaria).toBe("alcance_otra_accion");expect(a.categorias).toEqual(expect.arrayContaining(["numero:local","sustantivo:local"]));
 expect(b.primaria).toBe("emparejamiento");
});
test("emparejamiento domina en la jerarquía",()=>{
 const d=diag("Pulir el mosaico",[e("Doblar el mantel")]);
 expect(d.primaria).toBe("emparejamiento");
});
test("sin evidencias: residuo explícito, no se inventa causa",()=>{
 const d=diagnosticar("Pulir el mosaico",[e("Pulir el mosaico")],0,[],ctx);
 expect(d).toEqual({categorias:[],banderas:[],primaria:"argumento_propio"});
});
test("subtipos del residuo sin texto",()=>{
 expect(subtipo("Pintar la reja de la casa",e("Pintar la reja","El hogar"),"casa")).toBe("ancla_domestica");
 expect(subtipo("Lavar el auto (no la moto)",e("Lavar el auto"),"moto")).toBe("entre_parentesis");
 expect(subtipo("Comprar cuadernos de colegio",{...e("Comprar cuadernos"),ambito:"Colegio"},"colegio")).toBe("campo_estructurado");
 expect(subtipo("Ordenar la ropería",e("Ordenar el ropero"),"roperia")).toBe("raiz_compartida");
 expect(subtipo("Regar el jardín",e("Regar"),"jardin")).toBe("otro");
});
test("agregado: coocurrencia simétrica y marginales por acción",()=>{
 const a=agregar([{categorias:["a","b"],banderas:["emparejamiento","alcance_otra_accion"],primaria:"emparejamiento"},{categorias:["b"],banderas:["identidad"],primaria:"identidad"}]);
 expect(a.marginales).toEqual({a:1,b:2});expect(a.coocurrencia.a.b).toBe(a.coocurrencia.b.a);expect(a.accionesConUnaSolaCausa).toBe(1);
});

const {D2_PAQUETE:P,D2_VOTOS_A:VA,D2_VOTOS_B:VB,D2_SALIDA_PRIMARIA:S}=process.env;
type Voto={codigo:string;correctasOriginal:string[]};
test.skipIf(!P||!VA||!VB||!S)("D2 ciego: causa primaria de las 19 correctas retiradas",()=>{
 const esperado=JSON.parse(readFileSync("docs/inteligencia/referentes-r2/d2/auditoria/AGREGADO-CIEGO-AUDITOR.json","utf8")).causa_raiz_ciega_R33;
 const p=JSON.parse(readFileSync(P!,"utf8"));
 const mapa=(f:string)=>Object.fromEntries((JSON.parse(readFileSync(f,"utf8")).votos as Voto[]).map(v=>[v.codigo,v]));
 const A=mapa(VA!),B=mapa(VB!),filas:(ReturnType<typeof diagnosticar>&{codigo:string;indice:number})[]=[];let total=0,reproduce=0;
 for(const r of p.registros){
  const c={personas_a_cargo:r.contexto.personas_a_cargo,integrantes:r.contexto.integrantes};
  const res=comprobarR33(r.captura,r.original.salidaInterna,c);
  for(const i of r.original.preseleccion as number[]){
   const rev=res.revisiones.find(x=>x.origen.includes(i)),retirada=!(r.final.preseleccion as number[]).includes(i);
   total++;reproduce+=Number(!!rev===retirada);
   const correcta=A[r.codigo].correctasOriginal[i]==="correcta"&&B[r.codigo].correctasOriginal[i]==="correcta";
   if(!(correcta&&retirada&&rev))continue;
   filas.push({codigo:r.codigo,indice:i,...diagnosticar(r.captura,res.salida.elementos,rev.indice,rev.evidencias,c)});
  }
 }
 expect(reproduce).toBe(total);expect(total).toBe(56);
 const agregado=agregar(filas);
 expect(agregado.acciones).toBe(19);
 expect(agregado.marginales).toEqual(esperado.motivos);
 const salida={tipo:"complementaria ciega (C1, DICTAMEN-S7)",nota:"Sin clave de brazos. Códigos ciegos, sin texto de capturas. Jerarquía: "+["emparejamiento","alcance_otra_accion","implementacion_singular","identidad","argumento_propio"].join(" → "),
  reproduce,total,...agregado,porAccion:filas.sort((a,b)=>a.codigo.localeCompare(b.codigo)||a.indice-b.indice)};
 const txt=JSON.stringify(salida,null,1)+"\n";writeFileSync(S!,txt);
 console.log("C1_JSON",JSON.stringify(salida));console.log("C1_SHA256",createHash("sha256").update(txt).digest("hex"));
});
