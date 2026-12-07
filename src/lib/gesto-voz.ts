// Gesto de la grabadora por voz (guía 4.0 §9.2): arrastrar ≥ 96 px a la izquierda y soltar cancela.
export const UMBRAL_CANCELAR = 96;
export function desplazamientoCancelar(inicioX: number, x: number): number {
  return Math.max(-160, Math.min(0, x - inicioX));
}
