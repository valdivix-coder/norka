// Laboratorio de Remo · L-1. Orquestación pura: acceso solo para cuentas invitadas, seudonimización del catálogo y
// del texto antes de llamar al intérprete, y restauración de los nombres en la respuesta. El cliente del
// proveedor se inyecta (en producción, src/data/laboratorio-gemini.ts; en pruebas, uno falso).
import {crearSeudonimos,ocultar,restaurar} from "./seudonimizar";

export type FamiliaLaboratorio={fecha:string;zona_horaria:string;personas_a_cargo:string[];integrantes:string[];autor:string;ambitos:string[]};
export type CorpusLaboratorio=FamiliaLaboratorio&{casos:{id:number;texto:string}[]};
export type ClienteInterprete={evaluar(id:number):Promise<unknown>};
export class SinAccesoLaboratorio extends Error{constructor(){super("SIN_ACCESO_LABORATORIO");}}

// La lista viene de una variable de entorno del servidor (LABORATORIO_INVITADOS, correos separados por coma).
// Nunca se guardan correos en el repositorio.
export function esInvitado(correo:string|null|undefined,lista:string|null|undefined):boolean{
 const c=(correo??"").trim().toLowerCase();
 return !!c&&(lista??"").split(",").map(x=>x.trim().toLowerCase()).filter(Boolean).includes(c);
}

export async function interpretarEnLaboratorio({texto,familia,correo,invitados,crearCliente}:{
 texto:string;familia:FamiliaLaboratorio;correo:string|null|undefined;invitados:string|null|undefined;
 crearCliente:(corpus:CorpusLaboratorio)=>ClienteInterprete;
}){
 if(!esInvitado(correo,invitados))throw new SinAccesoLaboratorio();
 const s=crearSeudonimos([...familia.personas_a_cargo,...familia.integrantes,familia.autor],[texto]);
 const o=(x:string)=>ocultar(x,s);
 const corpus:CorpusLaboratorio={...familia,personas_a_cargo:familia.personas_a_cargo.map(o),integrantes:familia.integrantes.map(o),autor:o(familia.autor),casos:[{id:1,texto:o(texto)}]};
 const respuesta=await crearCliente(corpus).evaluar(1);
 return {resultado:restaurar(respuesta,s),nombresProtegidos:s.pares.length};
}

// L-2: qué ve una cuenta al entrar al laboratorio. null = no invitada (la ruta responde como si no existiera).
export function entradaLaboratorio(correo:string|null|undefined,invitados:string|null|undefined,familias:readonly {familia_id:string;nombre:string}[]){
 if(!esInvitado(correo,invitados))return null;
 return {familias:familias.map(({familia_id,nombre})=>({id:familia_id,nombre}))};
}
