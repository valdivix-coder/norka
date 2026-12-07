// Sonidos de la guía 4.0 §9.6, sintetizados con Web Audio (sin archivos). Confirman una acción propia.
// El contexto se crea y reanuda dentro del toque (iPhone lo exige). Si no hay audio, no hace nada.
type Sonido = "voz-inicio" | "voz-fin";
const RECETAS: Record<Sonido, { desde: number; hasta: number }> = {
  "voz-inicio": { desde: 440, hasta: 587 }, // seno que sube de 440 a 587 Hz en 70 ms
  "voz-fin": { desde: 587, hasta: 440 },    // seno que baja de 587 a 440 Hz en 70 ms
};
let ctx: AudioContext | null = null;
export function sonar(sonido: Sonido): boolean {
  try {
    if (typeof window === "undefined") return false;
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!C) return false;
    ctx ??= new C();
    void ctx.resume().catch(() => {});
    const r = RECETAS[sonido], t0 = ctx.currentTime;
    const osc = ctx.createOscillator(), vol = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(r.desde, t0);
    osc.frequency.linearRampToValueAtTime(r.hasta, t0 + 0.07);
    vol.gain.setValueAtTime(0, t0);
    vol.gain.linearRampToValueAtTime(0.08, t0 + 0.005);   // volumen 0,08 (§9.6)
    vol.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);
    osc.connect(vol).connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + 0.13);
    return true;
  } catch { return false; }
}
