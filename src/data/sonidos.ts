// Sonidos de la guía 4.0 §9.6, sintetizados con Web Audio (sin archivos). Confirman una acción propia.
// El contexto se crea y reanuda dentro del toque (iPhone lo exige). Si no hay audio, no hace nada.
type Sonido = "voz-inicio" | "voz-fin" | "hecho" | "deshacer" | "acuerdo";
/** `notas`: en vez de deslizar de una frecuencia a otra, toca cada una durante su parte de la subida. */
type Receta = { notas?: number[]; desde: number; hasta: number; subida: number; volumen: number; caida: number };
const RECETAS: Record<Sonido, Receta> = {
  "voz-inicio": { desde: 440, hasta: 587, subida: 0.07, volumen: 0.08, caida: 0.12 }, // seno 440→587 Hz en 70 ms
  "voz-fin": { desde: 587, hasta: 440, subida: 0.07, volumen: 0.08, caida: 0.12 },    // seno 587→440 Hz en 70 ms
  hecho: { desde: 660, hasta: 990, subida: 0.09, volumen: 0.1, caida: 0.23 },         // 3.5: seno 660→990 Hz en 90 ms y caída de 140 ms
  acuerdo: { notas: [587, 740, 880], desde: 587, hasta: 880, subida: 0.24, volumen: 0.08, caida: 0.36 }, // 4.2: triangular, 80 ms cada nota
  deshacer: { desde: 440, hasta: 330, subida: 0.08, volumen: 0.06, caida: 0.12 },     // 3.5: seno 440→330 Hz en 80 ms
};
let ctx: AudioContext | null = null;
let ultimo = -Infinity;
export function sonar(sonido: Sonido, ahora: number = typeof performance !== "undefined" ? performance.now() : Date.now()): boolean {
  try {
    if (typeof window === "undefined") return false;
    // §9.6: nunca dos a la vez; uno pedido a menos de 250 ms del anterior se descarta.
    if (ahora - ultimo < 250) return false;
    ultimo = ahora;
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!C) return false;
    ctx ??= new C();
    void ctx.resume().catch(() => {});
    const r = RECETAS[sonido], t0 = ctx.currentTime;
    const osc = ctx.createOscillator(), vol = ctx.createGain();
    osc.type = r.notas ? "triangle" : "sine";
    osc.frequency.setValueAtTime(r.desde, t0);
    if (r.notas) r.notas.forEach((f, i, l) => osc.frequency.setValueAtTime(f, t0 + r.subida * i / l.length));
    else osc.frequency.linearRampToValueAtTime(r.hasta, t0 + r.subida);
    vol.gain.setValueAtTime(0, t0);
    vol.gain.linearRampToValueAtTime(r.volumen, t0 + 0.005);   // ataque de 5 ms (§9.6)
    vol.gain.exponentialRampToValueAtTime(0.0001, t0 + r.caida); // caída suave, nunca un corte seco
    osc.connect(vol).connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + r.caida + 0.01);
    return true;
  } catch { return false; }
}
