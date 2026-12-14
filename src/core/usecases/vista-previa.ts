// V8-5: preparación local sin I/O; el servidor decide si aplica lo confirmado.
import {entenderLocal} from "./entender-cl";
import {contextoLocal,fichasPrevias,aplicarAjustesPrevios,type ContextoComprension,type AjustePrevio} from "./comprension";
import {motivoRevision,planSeguro} from "./barrera-captura";
import {vistosDe} from "./reconciliar-ajustes";
export const ESPERA_VISTA_PREVIA_MS=400;
export function prepararVistaPrevia(texto:string,c:ContextoComprension|null,habilitada:boolean){
 if(!habilitada||!c||!texto.trim())return null;
 const elementos=entenderLocal(contextoLocal(c,texto)).elementos;
 if(motivoRevision(texto,elementos,c)!==null)return null;
 return {elementos,titulosVistos:elementos.map(e=>e.titulo),vistos:vistosDe(elementos)};
}
export type VistaPrevia=NonNullable<ReturnType<typeof prepararVistaPrevia>>;
export type EleccionPrevia={titulosVistos:string[];vistos:VistaPrevia["vistos"];ajustes:AjustePrevio[]};
export function fichasDeVista(texto:string,p:VistaPrevia,c:ContextoComprension,e:EleccionPrevia|null){
 return fichasPrevias(planSeguro(texto,aplicarAjustesPrevios(p.elementos,e?.ajustes??[],c,e?.titulosVistos??p.titulosVistos)));
}

// Una segunda elección conserva la referencia original incluso si el texto cambió.
// El reconciliador del servidor pedirá revisar antes de aplicar otro plan.
export function elegirEnVista(p:VistaPrevia,actual:EleccionPrevia|null,a:AjustePrevio):EleccionPrevia{
 return {titulosVistos:actual?.titulosVistos??p.titulosVistos,vistos:actual?.vistos??p.vistos,
  ajustes:[...(actual?.ajustes??[]).filter(v=>v.indice!==a.indice||v.campo!==a.campo),a]};
}
