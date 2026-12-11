// Guía 9.1. Física compartida: el dedo mueve; el resorte actúa al soltar.
export function movimientoReducido() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
export function valorToken(nombre: string) {
  return parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue(nombre),
  );
}
/** 3.5: tiempo de un token en milisegundos. Chromium entrega «400ms» como «.4s» al calcular
 *  el estilo, y valorToken lo leía como 0,4. Hallazgo H-3.5-1: valorToken tiene el mismo
 *  problema en los resortes y en el cierre de hojas; se corrige aparte (cambia animaciones existentes). */
export function msToken(nombre: string) {
  return leerToken(
    getComputedStyle(document.documentElement).getPropertyValue(nombre),
  );
}
/** Número del token; los tiempos siempre en milisegundos. */
export function leerToken(valor: string) {
  const v = valor.trim();
  const n = parseFloat(v);
  return /^-?[\d.]+s$/.test(v) ? n * 1000 : n;
}
export function volverConResorte(
  elemento: HTMLElement,
  desplazamiento: number,
  fin?: () => void,
  eje: "X" | "Y" = "Y",
) {
  if (movimientoReducido()) {
    elemento.style.transform = "";
    fin?.();
    return () => {};
  }
  let x = desplazamiento,
    velocidad = 0,
    anterior = performance.now(),
    cuadro = 0;
  const inicio = anterior;
  const k = valorToken("--resorte-rigidez"),
    c = valorToken("--resorte-amortiguacion"),
    masa = valorToken("--resorte-masa");
  function paso(ahora: number) {
    const dt = Math.min((ahora - anterior) / 1000, 1 / 60);
    anterior = ahora;
    velocidad += ((-k * x - c * velocidad) / masa) * dt;
    x += velocidad * dt;
    elemento.style.transform = `translate${eje}(${x}px)`;
    if (
      (Math.abs(x) < 0.5 && Math.abs(velocidad) < 0.5) ||
      ahora - inicio >= valorToken("--mov-pantalla")
    ) {
      elemento.style.transform = "";
      fin?.();
    } else cuadro = requestAnimationFrame(paso);
  }
  cuadro = requestAnimationFrame(paso);
  return () => cancelAnimationFrame(cuadro);
}
