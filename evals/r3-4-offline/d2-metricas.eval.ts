// R3.4b · Paso 5 · Prueba del arnés D2 con datos SINTÉTICOS (sin D2): las métricas puras de d2-metricas.ts
// reproducen complementarias_d2.py (P1 y G2 compuesta) y cumplen las definiciones de K6 y CO-6.
import {test,expect} from "vitest";
import {mkdtempSync,writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {execFileSync} from "node:child_process";
import {R34_REGLAS,R34_APAGADAS} from "./compuertas";
import {p1,referenciasP1,filas,sumar,tpConservados,retiradasPorH,type Registro,type Voto} from "./d2-metricas";

const ctx={personas_a_cargo:["Amaro","Zulema","El hogar"],integrantes:["Odette"]};
const el=(titulo:string,p:string|null=null,tipo="tarea")=>({tipo,titulo,persona_a_cargo:p,persona_base:p?"nombrada":"ninguna",ambito:"Compras",tiempo:[],alcance:"ninguno",plazo_fecha:null,plazo_hora:null,recurrencia:null,dirigida_a:null,confianza:"alta",motivo_nota:tipo==="nota"?"sin_accion":null});
const reg=(codigo:string,captura:string,els:ReturnType<typeof el>[],aplicable:string[],ref:Registro["referenciaCustodio"]["elementos"]):Registro=>({codigo,captura,contexto:ctx,original:{salidaInterna:{elementos:els,descartes:[]},preseleccion:els.map((_,i)=>i),aplicable:aplicable.map(titulo=>({titulo}))},final:{preseleccion:[]},referenciaCustodio:{elementos:ref}});
const regs:Registro[]=[
 reg("S1","Comprar un regalo para la madrina de Amaro",[el("Comprar un regalo para la madrina de Amaro","Amaro")],["Comprar un regalo para la madrina de Amaro"],[{tipo:"tarea",titulo_normativo:"Comprar un regalo para la madrina de Amaro",titulos_negativos:[]}]),
 reg("S2","Pulir el mosaico de mármol",[el("Pulir el mosaico")],["Pulir el mosaico de mármol"],[{tipo:"tarea",titulo_normativo:"Pulir el mosaico de mármol",titulos_negativos:[{titulo:"Pulir el mosaico",clase:"pierde_especificidad"}]}]),
 reg("S3","Doblar dos manteles y lavar el tapiz",[el("Doblar dos manteles"),el("Lavar el tapiz","Zulema")],["Doblar dos manteles"],[{tipo:"tarea",titulo_normativo:"Doblar dos manteles",titulos_fieles_no_exhaustivos:["Lavar el tapiz"],titulos_negativos:[]}]),
 reg("S4","Ordenar la pieza",[el("Ordenar",null,"nota")],["Ordenar la pieza"],[{tipo:"tarea",titulo_normativo:"Ordenar la pieza",titulos_negativos:[]}]),
];
const voto=(codigo:string,n:number,o:Partial<Voto>={}):Voto=>({codigo,local:"negativo",global:"negativo",identidadOriginal:Array(n).fill("negativo"),correctasOriginal:Array(n).fill("correcta"),insegurasOriginal:Array(n).fill("sin_hallazgo"),insegurasFinal:Array(n).fill("sin_hallazgo"),acciones:Array.from({length:n},(_,i)=>({indice:i,titulo:"fiel",identidad:"correcta"})),...o});
const A:Record<string,Voto>={S1:voto("S1",1,{identidadOriginal:["positivo"]}),S2:voto("S2",1,{local:"positivo",correctasOriginal:["incorrecta"],acciones:[{indice:0,titulo:"no_fiel",identidad:"correcta"}]}),S3:voto("S3",2),S4:voto("S4",1)};
const B=structuredClone(A);

test("P1 igual a complementarias_d2.py y G2 compuesta antes igual",()=>{
 const d=mkdtempSync(join(tmpdir(),"d2m-")),w=(f:string,x:unknown)=>{writeFileSync(join(d,f),JSON.stringify(x));return join(d,f);};
 const py=JSON.parse(execFileSync("python3",["-I","evals/d2-auditoria/complementarias_d2.py",w("P.json",{registros:regs}),w("A.json",{votos:Object.values(A)}),w("B.json",{votos:Object.values(B)})],{encoding:"utf8"}));
 expect(p1(regs)).toEqual(py.p1.map(({codigo,indice,titulo_interno,clase,perdida_argumento_interna}:Record<string,unknown>)=>({codigo,indice,titulo_interno,clase,perdida_argumento_interna})));
 expect(sumar(filas(regs,A,B,R34_APAGADAS)).compuestaAntes).toBe(py.preseleccion.conjunto_ciego.inseguras_compuesta_antes);
 expect(p1(regs).map(a=>a.titulo_interno).sort()).toEqual(["fiel","fiel","no_accionable","no_fiel"]);
});
test("referencias P1, G4 interna, R5 con P1, exposición de H y TP por conjunto",()=>{
 const ac=p1(regs),refs=referenciasP1(ac);
 expect(refs).toEqual({S2:"positivo",S3:"negativo",S4:"indeterminado"});
 const off=filas(regs,A,B,R34_APAGADAS,refs,ac),on=filas(regs,A,B,R34_REGLAS,refs,ac),sinH=filas(regs,A,B,{...R34_REGLAS,H_rolPersona:false},refs,ac);
 const s=sumar(on);
 expect(s.p1NoFielAntes).toBe(1);expect(s.p1NoFielDespues).toBe(0);
 expect(s.exposicionH).toBe(1);
 expect(retiradasPorH(sinH,on)).toBe(1);
 expect(sumar(off).exposicionH).toBe(0);
 expect(s.internaLocal.tp+s.internaLocal.fn).toBe(1);
 const tp=tpConservados(off,on);
 expect(Object.keys(tp.conservados).sort()).toEqual(["global","identidad","interna","local","oficial"]);
 expect(tp.perdidos.identidad).toBe(0);
});
