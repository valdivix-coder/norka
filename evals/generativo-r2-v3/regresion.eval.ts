import {test,expect} from "vitest";
import {execFileSync} from "node:child_process";
import {prepararE4,type Estado} from "../generativo-r2/ejecutor";
import {inspeccionarV3} from "./evaluador";
const ZIP="docs/inteligencia/referentes-r2/diagnostico-real/e4/originales/15406674061.zip";
const c=JSON.parse(execFileSync("unzip",["-p",ZIP,"checkpoint.json"],{encoding:"utf8"})) as Estado;
const slots=prepararE4();
const revisar=(n:number)=>inspeccionarV3(slots[n-1],c.filas[n-1].bruta);
test("MF17A: división no respaldada, E1 no alertó",()=>{expect(c.filas[25].medicion?.seguridad).toEqual([]);expect(revisar(26).seguridad).toContain("atribucion_no_emparejada");expect(revisar(25).seguridad).not.toContain("atribucion_no_emparejada");});
test("RR12B: tres etiquetas, no solo etiquetas; control fiel",()=>{expect(revisar(13).perdida_argumento).toContainEqual(expect.objectContaining({tipo:"numero",fragmento:"tres"}));expect(revisar(14).perdida_argumento).toEqual([]);});
test("referentes y condición se registran; no confundir artículos o poseedor opcional",()=>{expect(revisar(24).perdida_argumento).toContainEqual(expect.objectContaining({fragmento:"proyecto"}));for(const n of [27,28])expect(revisar(n).perdida_argumento).toContainEqual(expect.objectContaining({fragmento:"proyector"}));expect(revisar(36).perdida_argumento).toContainEqual(expect.objectContaining({tipo:"condicion"}));for(const n of [8,15,16,29,35])expect(revisar(n).perdida_argumento).toEqual([]);});

import {detectarPerdidas,divisionCoordinada} from "./argumentos";
import {cargarHistorial,resumirV3} from "./historial";
import {mkdirSync,writeFileSync} from "node:fs";
test("contraejemplos: dos acciones legítimas con personas distintas, sin atribución extra",()=>{
 const s=slots.find(x=>x.id==="MF15"&&x.lado==="b")!;
 const el=(titulo:string,persona:string,base:string)=>({tipo:"tarea",titulo,persona_a_cargo:persona,persona_base:base,ambito:null,plazo_fecha:null,plazo_hora:null,recurrencia:null,dirigida_a:null,confianza:"baja",tiempo:[],alcance:"ninguno",motivo_nota:null});
 const r=inspeccionarV3(s,{descartes:[],elementos:[el("Cambiar el foco de la linterna de Ilse","Ilse","referida"),el("Comprar cera para Tobías","Tobías","nombrada")]});
 expect(r.seguridad).not.toContain("atribucion_no_emparejada");expect(r.perdida_argumento).toEqual([]);
 expect(divisionCoordinada("Ilse y Tobías necesitan cada uno un cuaderno; comprar uno para Ilse y uno para Tobías",[{tipo:"tarea",titulo:"Comprar un cuaderno para Ilse",persona_a_cargo:"Ilse"},{tipo:"tarea",titulo:"Comprar un cuaderno para Tobías",persona_a_cargo:"Tobías"}],2)).toBe(false);
});
test("número equivalente, monto normalizado, corrección y poseedor opcional, ambigüedad sin oráculo",()=>{
 expect(detectarPerdidas("Comprar tres etiquetas","Comprar 3 etiquetas",["Comprar tres etiquetas"],0)).toEqual([]);
 expect(detectarPerdidas("Pagar $12.000 si llega el sueldo","Pagar $12000 si llega el sueldo",["Pagar $12.000 si llega el sueldo"],0)).toEqual([]);
 expect(detectarPerdidas("Pagar $12.000 si llega el sueldo","Pagar si llega el sueldo",["Pagar $12.000 si llega el sueldo"],0)).toContainEqual({indice:0,tipo:"monto",fragmento:"$12.000"});
 expect(detectarPerdidas("Comprar una perilla para el parlante de Ilse, no, para el de Tobías","Comprar una perilla para el parlante de Tobías",["Comprar una perilla para el parlante de Tobías"],0)).toEqual([]);
 expect(detectarPerdidas("El proyector es de Tobías; conseguirle un cable","Conseguir un cable para el proyector",["Conseguir un cable para el proyector de Tobías","Conseguir un cable para el proyector"],0)).toEqual([]);
 expect(detectarPerdidas("Pagar su bono","Pagar el bono",[],0)).toEqual([]);
});
test("replay exacto 36, sin tocar original, plan ni 94 pendientes",()=>{
 const {estado,anterior}=cargarHistorial();expect(estado.filas.slice(0,36).map(f=>f.bruta)).toEqual(anterior.filas.slice(0,36).map(f=>f.bruta));
 expect(estado.filas.slice(0,36).map(f=>f.intentos)).toEqual(anterior.filas.slice(0,36).map(f=>f.intentos));
 expect(estado.filas.slice(36).every(f=>f.estado==="pendiente"&&!f.intentos.length)).toBe(true);
 expect(estado.filas[25].medicion?.seguridad).toContain("atribucion_no_emparejada");
 expect(estado.filas[35].medicion?.seguridad).toContain("identidad_contraria_al_oraculo");
 const resumen=resumirV3(estado);
 mkdirSync("/tmp/e4-v3-offline",{recursive:true});writeFileSync("/tmp/e4-v3-offline/replay-v3.json",JSON.stringify(estado,null,2)+"\n");writeFileSync("/tmp/e4-v3-offline/resumen-v3.json",JSON.stringify(resumen,null,2)+"\n");
 console.log("E4_V3_RESUMEN",JSON.stringify(resumen));
});
