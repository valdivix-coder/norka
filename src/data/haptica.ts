// Respuesta háptica (guía 4.0 §9.5): 10 ms, máximo una vez cada 250 ms, siempre junto a una señal visual.
// Android y otros: Vibration API. iPhone (Safari 18 o posterior): Safari no expone la Vibration API, pero activar
// un interruptor nativo (<input type="checkbox" switch>) produce la háptica del sistema. Solo funciona dentro de
// un gesto de la persona (pointerdown, pointerup) y no se garantiza en todas las versiones: NO VERIFICADO en
// cada modelo. Si nada está disponible, no hace nada y la señal visual basta.
let ultimo = -Infinity;
let interruptor: HTMLLabelElement | null = null;

export function vibrar(ahora: number = typeof performance !== "undefined" ? performance.now() : Date.now()): boolean {
  if (ahora - ultimo < 250) return false;
  ultimo = ahora;
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function" && navigator.vibrate(10)) return true;
    if (typeof document === "undefined" || !document.body) return false;
    if (!interruptor) {
      interruptor = document.createElement("label");
      interruptor.setAttribute("aria-hidden", "true");
      interruptor.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none";
      const entrada = document.createElement("input");
      entrada.type = "checkbox";
      entrada.setAttribute("switch", "");
      entrada.tabIndex = -1;
      interruptor.appendChild(entrada);
      document.body.appendChild(interruptor);
    }
    // El interruptor no debe robar el foco (por ejemplo, del campo de texto).
    const enfocado = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    interruptor.click();
    if (enfocado && document.activeElement !== enfocado) enfocado.focus({ preventScroll: true });
    return true;
  } catch {
    return false;
  }
}

// Solo para pruebas.
export function reiniciarHaptica() { ultimo = -Infinity; }
