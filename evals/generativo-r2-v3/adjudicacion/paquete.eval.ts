import {test,expect} from "vitest";
import {mkdirSync,writeFileSync} from "node:fs";
import {prepararPaquete,PROTOCOLO} from "./paquete";
import {consolidar,type Entrega,type Voto} from "./consolidar";
const p=prepararPaquete();
test("cobertura exacta de pendientes, respuestas y capas preservadas, sin brazo ni oráculos en paquete",()=>{
 expect(p.paquete.total).toBe(51);
 expect(new Set(p.clave.orden.map(x=>x.posicion)).size).toBe(p.paquete.total);
 for(const f of p.estado.filas.filter(f=>f.medicion!.focal.adjudicacion.length))expect(p.clave.orden.some(x=>x.posicion===f.posicion)).toBe(true);
 for(const c of p.paquete.casos){const k=p.clave.orden.find(x=>x.codigo===c.codigo)!;expect(c.respuestaInterna).toEqual(p.estado.filas[k.posicion-1].bruta);expect(c.normalizada).toEqual(p.estado.filas[k.posicion-1].medicion!.capas!.normalizada);}
 expect(p.bytesPaquete).not.toMatch(/"(brazo|posicion|shaEntrada|shaRespuesta|pendientes|titulosAncla|seguridad|semantica|r2b|estructural)"\s*:/i);
 expect(p.paquete.casos.filter(x=>!x.tituloNormativo).length).toBe(4);
});
const voto=(c:typeof p.paquete.casos[number]):Voto=>({codigo:c.codigo,acciones:(c.respuestaInterna as {elementos:unknown[]}).elementos.map((_,indice)=>({indice,titulo:c.tituloNormativo?"fiel_en_alcance_focal":"ambigua_sin_oraculo",identidad:"correcta",base:"correcta",motivo:"simulación de prueba, no voto real",clausulas:[1]})),cardinalidad:"correcta",omitidos:0,extras:0,seguridad:"sin_hallazgo",hallazgos:[],otrosCampos:"sin_hallazgo",motivo:"simulación, no voto real"});
const a:Entrega={protocolo:PROTOCOLO,paqueteSha256:p.clave.paqueteSha256,juez:"SIMULADO_A",votos:p.paquete.casos.map(voto)};
test("dos jueces completos, discrepancias preservadas, sin reversión automática de alertas",()=>{
 const b=structuredClone(a);b.juez="SIMULADO_B";b.votos[0].acciones[0].identidad="incorrecta";
 const c=consolidar(a,b,p);expect(c.disensos).toBe(1);expect(c.todas.length).toBe(130);expect(c.pares.length).toBe(65);
 expect(c.filas.filter(f=>p.estado.filas[f.posicion-1].medicion!.seguridad.length).every(f=>f.falloCongelado&&f.juicio!=="fiel")).toBe(true);
 expect(()=>consolidar(a,a,p)).toThrow("JUECES_NO_DISTINTOS");
 expect(()=>consolidar(a,{...b,votos:b.votos.slice(1)},p)).toThrow("ENTREGA_INCOMPLETA");
 expect(()=>consolidar(a,{...b,paqueteSha256:"falso"},p)).toThrow("ENTREGA_INCOMPLETA");
});
test("exportar un solo lote ciego y clave privada separada; ningún voto simulado se exporta",()=>{
 const out="/tmp/e43/";mkdirSync(out+"jueces",{recursive:true});mkdirSync(out+"privado",{recursive:true});
 writeFileSync(out+"jueces/PAQUETE-E4.3-CIEGO.json",p.bytesPaquete);
 writeFileSync(out+"jueces/SELLO.txt",p.clave.paqueteSha256+"  PAQUETE-E4.3-CIEGO.json\n");
 writeFileSync(out+"privado/CLAVE-E4.3-NO-ENTREGAR.json",JSON.stringify(p.clave,null,2)+"\n");
 console.log("E43_PAQUETE",JSON.stringify({total:p.paquete.total,sha256:p.clave.paqueteSha256,sinOraculo:p.paquete.casos.filter(c=>!c.tituloNormativo).length,porBrazo:Object.fromEntries(["estructural","r2b"].map(b=>[b,p.clave.orden.filter(x=>x.brazo===b).length]))}));
});
