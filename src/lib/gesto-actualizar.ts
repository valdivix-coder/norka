// Guía Remo 4.0 §9.2 y §13: «Tirar para actualizar» se activa con 80 px **visibles**; el contenido se mueve al 50 %
// del dedo (el dedo recorre 160 px). Se descartan desplazamientos laterales (más de 30° respecto de la vertical).
export const UMBRAL_ACTUALIZAR = 80;
export const FACTOR_ARRASTRE = 0.5;
export function esGestoActualizar(dx:number,dy:number):boolean{return Number.isFinite(dx)&&Number.isFinite(dy)&&dy>=UMBRAL_ACTUALIZAR&&Math.abs(dx)<=dy*Math.tan(Math.PI/6);}
/** Distancia visible del contenido para un arrastre del dedo de `dy` px (nunca negativa). */
export function distanciaVisible(dy:number):number{return Number.isFinite(dy)&&dy>0?dy*FACTOR_ARRASTRE:0;}
/** Avance del horizonte del isotipo (§9.7): 0 a 1 en proporción al arrastre visible. */
export function progresoActualizar(dy:number):number{return Math.min(1,distanciaVisible(dy)/UMBRAL_ACTUALIZAR);}
/** Pantallas donde la guía permite el gesto (tope de Hoy, Familia y sus subpantallas) más portada, entrada, cuenta y laboratorio. */
export function rutaPermiteActualizar(ruta:string):boolean{
  return ["/","/entrar","/cuenta","/laboratorio"].includes(ruta)||/^\/familia\/(?!nueva$)[^/]+(\/[^/]+)?$/.test(ruta)||/^\/laboratorio\/[^/]+$/.test(ruta);
}
