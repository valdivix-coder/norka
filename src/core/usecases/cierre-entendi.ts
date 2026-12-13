// Cuándo la tarjeta «Entendí» puede cerrarse sola (V8-4, ajuste del 13-dic-2026 tras la prueba física).
// Por voz se cerraba a los 5 s aunque quedara una pregunta: la propietaria no alcanzaba a responder
// «¿Para quién es?» y la tarea quedaba «Por revisar» sin forma de completarla.
// Regla: solo se cierra sola si llegó por voz y TODAS las fichas están completas (persona, ámbito, sin dudas).
import {preguntaDe,type FichaEntendida} from "./comprension";

export const ESPERA_CIERRE_VOZ_MS = 5000;

export function fichaCompleta(f:Pick<FichaEntendida,"dudas"|"persona_a_cargo_id"|"ambito_id">):boolean {
  return preguntaDe(f)===null&&f.persona_a_cargo_id!==null&&f.ambito_id!==null;
}

export function cierraSola(fichas:readonly Pick<FichaEntendida,"dudas"|"persona_a_cargo_id"|"ambito_id">[],origen:"texto"|"voz"):boolean {
  return origen==="voz"&&fichas.length>0&&fichas.every(fichaCompleta);
}
