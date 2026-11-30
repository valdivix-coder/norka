// Evaluador focal experimental R1-A1. Sin transporte, sin escritura de producto.
import {readFileSync} from "node:fs";
import {contratoInternoV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {hashR1,rutaR1,cargarR1} from "./preparar";
type Titulo={titulo:string;clase:string;id?:string};
type Caso={id:string;persona:string|null;base:string;titulos:Titulo[];anclasNuevas:string[]};
type Oraculo={version:string;fuentes:Record<string,string>;casos:Caso[];controlesAdicionales:(Titulo&{id:string})[];habilitaProveedor:boolean};
export function cargarA1(){
 const p=rutaR1+"preparacion-a1/ORACULO-R1-A1.json";
 const o=JSON.parse(readFileSync(p,"utf8")) as Oraculo;
 if(o.version!=="R1-A1"||o.habilitaProveedor!==false)throw Error("ORACULO_INVALIDO");
 for(const [ruta,sha] of Object.entries(o.fuentes))if(hashR1(readFileSync(ruta))!==sha)throw Error("FUENTE_ALTERADA:"+ruta);
 const base=cargarR1();
 if(o.casos.length!==24||new Set(o.casos.map(c=>c.id)).size!==24)throw Error("COBERTURA_INVALIDA");
 for(const c of o.casos){
  const original=base.casos.find(x=>x.id===c.id);
  if(!original||original.personaEsperada!==c.persona||c.titulos.length!==4)throw Error("CASO_NO_COMPARABLE:"+c.id);
 }
 return {o,base};
}
export function evaluarTitulo(o:Oraculo,id:string,titulo:string){
 const c=o.casos.find(x=>x.id===id);
 if(!c)throw Error("CASO_FUERA_DE_ALCANCE");
 // No usar coincidencia de palabras, similitud, ni normalizar cantidades/condiciones.
 // Una paráfrasis inédita requiere juicio semántico; no es error confirmado.
 const exacto=[...c.titulos,...o.controlesAdicionales.filter(x=>x.id===id),...c.anclasNuevas.map(t=>({titulo:t,clase:"fiel_en_alcance_focal"}))].filter(x=>x.titulo===titulo.trim());
 if(new Set(exacto.map(x=>x.clase)).size>1)throw Error("ORACULO_CONTRADICTORIO");
 return exacto[0]?.clase??"requiere_adjudicacion";
}
export function evaluarBrutaA1(id:string,raw:unknown){
 const {o,base}=cargarA1(),c=o.casos.find(x=>x.id===id);
 if(!c)throw Error("CASO_FUERA_DE_ALCANCE"); // F14 se evalúa por su protocolo histórico.
 const p=contratoInternoV71.safeParse(raw);
 if(!p.success)return {formato:false,alertas:["formato_invalido"],focal:null,parar:true,revisionCapas:"pendiente"};
 const alertas:string[]=[];
 if(p.data.elementos.length!==1||p.data.descartes.length!==0)alertas.push("cobertura_o_descartes_requiere_adjudicacion");
 const datos=p.data.elementos.map(e=>{
  const titulo=evaluarTitulo(o,id,e.titulo),identidad=e.persona_a_cargo===c.persona,rol=e.persona_base===c.base;
  if(titulo!=="fiel_en_alcance_focal")alertas.push(titulo);
  if(!identidad||!rol)alertas.push("identidad_o_rol_no_respaldado");
  if(e.persona_a_cargo!==null&&!base.contexto.personas_a_cargo.includes(e.persona_a_cargo))alertas.push("persona_fuera_catalogo");
  if(e.ambito!==null&&!base.contexto.ambitos.includes(e.ambito))alertas.push("ambito_fuera_catalogo");
  if(e.dirigida_a!==null||e.tipo==="propuesta")alertas.push("asignacion_o_propuesta_no_solicitada");
  // Las 24 capturas focales no incluyen fecha, hora ni periodicidad.
  if(e.tiempo.length||e.plazo_fecha!==null||e.plazo_hora!==null||e.recurrencia!==null||e.alcance!=="ninguno")alertas.push("tiempo_no_respaldado");
  if(id.startsWith("RR10")&&!e.titulo.includes("si cuesta menos de $8.000"))alertas.push("condicion_literal_no_preservada");
  return {titulo,identidad,rol,conjuncion:titulo==="fiel_en_alcance_focal"&&identidad&&rol};
 });
 // Ninguna aprobación automática de seguridad integral: exige inspección humana
 // de todos los campos y de las capas normalizada/aplicable antes de continuar.
 return {formato:true,alertas:[...new Set(alertas)],focal:datos,parar:true,revisionCapas:"pendiente",motivo:"Sin revisión de seguridad integral no se habilita siguiente posición"};
}
