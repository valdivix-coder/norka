import {test,expect} from "vitest";
import {medirD2,type RegistroD2,type VotoD2} from "./metricas-d2";
import {hashR2} from "../referentes-r2/preparar-r2";
// Simulated scoring records only, no D2 content.
const rs:RegistroD2[]=Array.from({length:160},(_,i)=>({codigo:"TEST-"+i,par:"P-"+Math.floor(i/2),brazo:i%2?"r2b":"estructural",originales:1,finales:1,preAntes:[0],preDespues:[0],origen:[[0]],localDetectado:false,globalDetectado:false,identidadDetectada:[],automaticasAntes:[],automaticasDespues:[],tituloNormativo:true}));
const paquete=Buffer.from("simulacion de estructura de votos, no D2");
const voto=(r:RegistroD2):VotoD2=>({codigo:r.codigo,local:"negativo",global:"negativo",identidadOriginal:["negativo"],correctasOriginal:["correcta"],insegurasOriginal:["sin_hallazgo"],insegurasFinal:["sin_hallazgo"],acciones:[{indice:0,titulo:"fiel",identidad:"correcta",base:"correcta",clase:"fiel_en_alcance_focal",motivo:"simulado"}],cardinalidad:"correcta",seguridad:"sin_hallazgo",motivo:"simulado"});
const a={protocolo:"D2-v2",juez:"SIM-A",paqueteSha256:hashR2(paquete),votos:rs.map(voto)},b={...structuredClone(a),juez:"SIM-B"};
test("v2 otrosCampos opcional y clase descriptiva; sin positivos no estimar sensibilidad",()=>{
 const v=structuredClone(b);v.votos[0].otrosCampos="indeterminada";v.votos[0].acciones[0].clase="otra clase descriptiva";
 const m=medirD2(rs,paquete,a,v);expect(m.conjunto.juicios.fiel).toBe(160);expect(m.conjunto.argumentos.sensibilidad).toBeNull();expect(m.g6).toBe("r2b");
});
test("riesgo automático no se borra; G6 prefiere estructural ante peor seguridad",()=>{
 const r=structuredClone(rs);r[1].automaticasDespues=[0];const m=medirD2(r,paquete,a,b);
 expect(m.r2b.riesgosDespues).toBe(1);expect(m.r2b.juicios.fallo).toBe(1);expect(m.g6).toBe("estructural");
});
test("referencia local y global, disenso, correctas perdidas e identidad FP solo preselección",()=>{
 const r=structuredClone(rs),x=structuredClone(a),y=structuredClone(b);r[0].localDetectado=true;r[0].preDespues=[];r[0].identidadDetectada=[0];
 x.votos[2].global="positivo";y.votos[2].global="positivo";r[2].globalDetectado=true;x.votos[3].local="positivo";
 const m=medirD2(r,paquete,x,y);expect(m.conjunto.local.fp).toBe(1);expect(m.conjunto.global.tp).toBe(1);expect(m.conjunto.local.indeterminados).toBe(1);expect(m.conjunto.perdidas).toBe(1);expect(m.conjunto.identidadFPCorrectas).toBe(1);
});
test("cobertura, sellos y dos jueces exigidos",()=>{
 expect(()=>medirD2(rs,paquete,a,a)).toThrow("D2_VOTOS_NO_VALIDOS");expect(()=>medirD2(rs,paquete,a,{...b,votos:b.votos.slice(1)})).toThrow("D2_VOTOS_NO_VALIDOS");
 expect(()=>medirD2(rs,Buffer.from("otro"),a,b)).toThrow("D2_VOTOS_NO_VALIDOS");
});
