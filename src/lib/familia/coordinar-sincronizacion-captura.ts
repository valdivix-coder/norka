// Una pasada a la vez por contexto. Si se agregó una captura mientras se
// enviaba otra, pedir otra pasada: no esperar el siguiente reloj de 30 s.
export function coordinarSincronizacionCaptura(pasada: () => Promise<void>) {
  let activa: Promise<void> | null = null;
  let solicitada = false;
  return function sincronizar() {
    solicitada = true;
    if (!activa) {
      activa = Promise.resolve().then(async () => {
        try {
          while (solicitada) {
            solicitada = false;
            await pasada();
          }
        } finally {
          activa = null;
        }
      });
    }
    return activa;
  };
}
