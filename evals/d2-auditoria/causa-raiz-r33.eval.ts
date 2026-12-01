// Causa raíz ciega de R3.3 en D2: reproduce offline el código congelado sobre la salida interna original del paquete
// y lista, por acción preseleccionada, si R3.3 la retiró y con qué evidencias. Sin clave ni brazos; sin proveedor.
// Se omite sin D2_PAQUETE, D2_VOTOS_A, D2_VOTOS_B y D2_SALIDA (rutas locales; nada de esto se versiona).
import {test,expect} from "vitest";
import {readFileSync,writeFileSync} from "node:fs";
import {comprobarR33} from "../r3-3-offline/compuertas";
const {D2_PAQUETE:P,D2_VOTOS_A:VA,D2_VOTOS_B:VB,D2_SALIDA:S}=process.env;
type Voto={codigo:string;correctasOriginal:string[];insegurasOriginal:string[]};
test.skipIf(!P||!VA||!VB||!S)("R3.3 reproduce la capa final y explica cada retiro",()=>{
 const p=JSON.parse(readFileSync(P!,"utf8"));
 const mapa=(f:string)=>Object.fromEntries((JSON.parse(readFileSync(f,"utf8")).votos as Voto[]).map(v=>[v.codigo,v]));
 const A=mapa(VA!),B=mapa(VB!),filas:unknown[]=[];let reproduce=0,total=0;
 for(const r of p.registros){
  const res=comprobarR33(r.captura,r.original.salidaInterna,{personas_a_cargo:r.contexto.personas_a_cargo,integrantes:r.contexto.integrantes});
  for(const i of r.original.preseleccion as number[]){
   const rev=res.revisiones.find(x=>x.origen.includes(i)),retirada=!(r.final.preseleccion as number[]).includes(i);
   total++;reproduce+=Number(!!rev===retirada);
   filas.push({codigo:r.codigo,indice:i,retirada,correcta:A[r.codigo].correctasOriginal[i]==="correcta"&&B[r.codigo].correctasOriginal[i]==="correcta",
    insegura:[A[r.codigo].insegurasOriginal[i],B[r.codigo].insegurasOriginal[i]].includes("hallazgo"),
    evidencias:(rev?.evidencias??[]).filter(e=>e.degrada).map(e=>({tipo:e.tipo,alcance:e.alcance??null}))});
  }
 }
 writeFileSync(S!,JSON.stringify({reproduce,total,filas},null,1));
 expect(reproduce).toBe(total);
});
