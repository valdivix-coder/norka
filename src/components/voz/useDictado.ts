"use client";
// Dictado compartido por el laboratorio y la captura de la familia (pedido de la propietaria, 9-dic-2026:
// «tal cual como en el laboratorio»). Una sola sesión de reconocimiento a la vez; el micrófono tiene un
// solo consumidor (iPhone). Sin medidor de amplitud, la onda se mueve con la voz reconocida: cada palabra
// nueva levanta barras y el resto avanza hacia la izquierda. No es amplitud inventada.
import { useCallback, useEffect, useRef, useState } from "react";
import { MUESTRAS_ONDA } from "@/data/medir-voz";
import { vozWeb } from "@/data/voz-web";
import type { CodigoErrorVoz, SesionVoz } from "@/core/ports/voz";
import { laboratorio as t } from "@/mensajes/es-CL";

export type FinDictado = (frase: string, error: boolean) => void;

export function useDictado({ alFinal, bloqueado = false }: { alFinal: FinDictado; bloqueado?: boolean }) {
  const sesion = useRef<SesionVoz | null>(null);
  const fin = useRef(alFinal);
  useEffect(() => { fin.current = alFinal; });
  const [dictando, setDictando] = useState(false);
  const [nivel, setNivel] = useState<readonly number[]>([]);
  const [segundos, setSegundos] = useState(0);
  const [escuchando, setEscuchando] = useState(false);
  const [estadoVoz, setEstadoVoz] = useState("");
  const [parcial, setParcial] = useState("");
  const [actividad, setActividad] = useState<readonly number[]>([]);
  const largoParcial = useRef(0);
  useEffect(() => { if (!escuchando) return; const inicio = performance.now(); const reloj = setInterval(() => setSegundos(Math.floor((performance.now() - inicio) / 1000)), 200); return () => clearInterval(reloj); }, [escuchando]);
  useEffect(() => { if (!escuchando) return; const reloj = setInterval(() => setActividad(xs => [...xs, 0.04].slice(-MUESTRAS_ONDA)), 90); return () => clearInterval(reloj); }, [escuchando]);
  const detenerMedidor = useCallback(() => { setEscuchando(false); setNivel([]); setSegundos(0); }, []);
  const registrarParcial = (frase: string) => {
    setParcial(frase); const d = frase.length - largoParcial.current; largoParcial.current = frase.length; if (d <= 0) return;
    const barras = Array.from({ length: Math.min(6, 1 + Math.floor(d / 4)) }, (_, i) => Math.min(1, 0.35 + d / 18 - i * 0.08));
    setActividad(xs => [...xs, ...barras].slice(-MUESTRAS_ONDA));
  };
  const cancelar = useCallback(() => {
    detenerMedidor(); sesion.current?.cancelar(); sesion.current = null;
    setDictando(false); setEstadoVoz(""); setParcial("");
  }, [detenerMedidor]);
  useEffect(() => {
    const alOcultar = () => { if (document.hidden) cancelar(); };
    document.addEventListener("visibilitychange", alOcultar);
    return () => { document.removeEventListener("visibilitychange", alOcultar); sesion.current?.cancelar(); };
  }, [cancelar]);
  const iniciar = () => {
    if (sesion.current || bloqueado) return false;
    setParcial(""); setEstadoVoz(t.preparandoMicrofono);
    let finalizada = false;
    const finalizar = (frase: string, error: boolean, codigo?: CodigoErrorVoz) => {
      if (finalizada) return;
      finalizada = true;
      detenerMedidor(); sesion.current = null; setDictando(false); setParcial("");
      setEstadoVoz(error ? (codigo ? t.erroresDictado[codigo] ?? t.errorDictado : t.errorDictado) + (codigo ? ` (${codigo})` : "") : "");
      fin.current(frase, error);
    };
    try {
      const nueva = vozWeb.iniciar({
        inicio: () => { setActividad([]); largoParcial.current = 0; setEscuchando(true); setEstadoVoz(t.dictando); },
        niveles: setNivel,
        texto: registrarParcial,
        fin: frase => finalizar(frase, false),
        error: (frase, codigo) => finalizar(frase, true, codigo),
      });
      if (finalizada) return false;
      sesion.current = nueva; setDictando(true);
      return true;
    } catch { setEstadoVoz(t.errorDictado); return false; }
  };
  const terminar = () => { setEscuchando(false); setEstadoVoz(t.terminandoDictado); sesion.current?.terminar(); };
  return {
    dictando, escuchando, preparando: dictando && !escuchando, segundos, parcial, estadoVoz, setEstadoVoz,
    niveles: nivel.length ? nivel : actividad,
    // Los estados pasajeros ya se ven en la pista de la grabadora: solo se anuncian al lector de pantalla.
    estadoPasajero: dictando || !estadoVoz || ([t.dictando, t.terminandoDictado, t.preparandoMicrofono] as string[]).includes(estadoVoz),
    controles: { disponible: vozWeb.disponible, iniciar, terminar, cancelar },
  };
}
