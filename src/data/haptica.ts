// Respuesta háptica (guía 4.0 §9.5): 10 ms, máximo una vez cada 250 ms, siempre junto a una señal visual.
// Android y otros: Vibration API. iPhone (Safari 18 o posterior): Safari no expone la Vibration API, pero activar
// un interruptor nativo (<input type="checkbox" switch>) produce la háptica del sistema. Solo funciona dentro de
// un toque de la persona («click») y no se garantiza en todas las versiones: NO VERIFICADO en
// cada modelo. Si nada está disponible, no hace nada y la señal visual basta.
let ultimo = -Infinity;

export function vibrar(ahora: number = typeof performance !== "undefined" ? performance.now() : Date.now()): boolean {
  if (ahora - ultimo < 250) return false;
  ultimo = ahora;
  return pulso();
}

function pulso(): boolean {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function" && navigator.vibrate(10)) return true;
    if (typeof document === "undefined" || !document.body) return false;
    // Se crea un interruptor nuevo en cada toque y se quita enseguida (técnica usada por bibliotecas
    // de háptica para iOS): un interruptor reutilizado o fuera de pantalla puede no producir la háptica.
    const enfocado = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const etiqueta = document.createElement("label");
    etiqueta.setAttribute("aria-hidden", "true");
    etiqueta.style.display = "none";
    const entrada = document.createElement("input");
    entrada.type = "checkbox";
    entrada.setAttribute("switch", "");
    entrada.tabIndex = -1;
    etiqueta.appendChild(entrada);
    (document.head ?? document.body).appendChild(etiqueta);
    etiqueta.click();
    etiqueta.remove();
    // El interruptor no debe robar el foco (por ejemplo, del campo de texto).
    if (enfocado && document.activeElement !== enfocado) enfocado.focus({ preventScroll: true });
    return true;
  } catch {
    return false;
  }
}

let ultimoPaso = -Infinity;
/** Un paso de una barra que se arrastra (decisión de la propietaria, 23-dic-2026): 10 ms por cada 5 %, con su propio
 *  ritmo de 60 ms para que se sienta cada escalón. En iPhone el sistema puede callarlo durante el arrastre: NO VERIFICADO. */
export function vibrarPaso(ahora: number = typeof performance !== "undefined" ? performance.now() : Date.now()): boolean {
  if (ahora - ultimoPaso < 60) return false;
  ultimoPaso = ahora;
  return pulso();
}

/** «Deshacer» (§9.5): 10 · 60 · 10 ms donde existe la Vibration API; si no, la háptica simple. */
export function vibrarDeshacer(ahora: number = typeof performance !== "undefined" ? performance.now() : Date.now()): boolean {
  if (ahora - ultimo < 250) return false;
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function" && navigator.vibrate([10, 60, 10])) {
      ultimo = ahora;
      return true;
    }
  } catch { /* sigue con la háptica simple */ }
  return vibrar(ahora);
}

// Solo para pruebas.
export function reiniciarHaptica() { ultimo = -Infinity; ultimoPaso = -Infinity; }
