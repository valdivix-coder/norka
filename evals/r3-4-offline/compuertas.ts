// R3.4 · ANDAMIAJE del paso 3 (DICTAMEN-S7 §6 R1): todavía no implementa ninguna regla.
// Delega en R3.3 congelada para que las pruebas de mecanismo existan y fallen ANTES del código.
// El paso 4 reemplaza el cuerpo de comprobarR34; la firma y R34_REGLAS quedan fijadas aquí.
import type {SalidaInternaV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import type {ContextoR3} from "../r3-offline/comprobaciones";
import {comprobarR33,compuertaFinal,type R33,type Evidencia} from "../r3-3-offline/compuertas";

// Una bandera por regla de R34-REGLAS.md, para la ablación (criterio R7).
export type ReglasR34={A_modoCompartido:boolean;B_argumentoAjeno:boolean;C_poseedorAjeno:boolean;D_anclaDomestica:boolean;E_descarteProhibido:boolean;F_singular:boolean;G_beneficiarioMediado:boolean};
export const R34_REGLAS:Readonly<ReglasR34>=Object.freeze({A_modoCompartido:true,B_argumentoAjeno:true,C_poseedorAjeno:true,D_anclaDomestica:true,E_descarteProhibido:true,F_singular:true,G_beneficiarioMediado:true});
export const R34_APAGADAS:Readonly<ReglasR34>=Object.freeze({A_modoCompartido:false,B_argumentoAjeno:false,C_poseedorAjeno:false,D_anclaDomestica:false,E_descarteProhibido:false,F_singular:false,G_beneficiarioMediado:false});

// Evidencia nueva prevista por R34-E; el tipo se amplía aquí para que las pruebas compilen.
export type EvidenciaR34=Omit<Evidencia,"tipo">&{tipo:Evidencia["tipo"]|"descarte_en_titulo"};
export type R34=Omit<R33,"revisiones"|"registros">&{revisiones:{indice:number;origen:number[];fusion:boolean;evidencias:EvidenciaR34[]}[];registros:{indice:number;evidencias:EvidenciaR34[]}[]};

export function comprobarR34(texto:string,raw:SalidaInternaV71,ctx:ContextoR3,reglas:Readonly<ReglasR34>=R34_REGLAS):R34{
 void reglas; // ANDAMIAJE: sin reglas todavía.
 return comprobarR33(texto,raw,ctx);
}
export {compuertaFinal};
