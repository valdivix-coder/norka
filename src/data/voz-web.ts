import { medirPista } from "./medir-voz";
import type { PuertoVoz, PuertoVibracion } from "@/core/ports/voz";
type Resultado={0:{transcript:string};isFinal:boolean};
type Reconocimiento={
  onstart:(()=>void)|null;
  lang:string;continuous:boolean;interimResults:boolean;
  onresult:((e:{results:ArrayLike<Resultado>})=>void)|null;
  onend:(()=>void)|null;onerror:(()=>void)|null;
  start(pista?:MediaStreamTrack):void;stop():void;abort():void;
};
function constructorVoz(){
  if(typeof window==="undefined")return undefined;
  const w=window as unknown as {SpeechRecognition?:new()=>Reconocimiento;webkitSpeechRecognition?:new()=>Reconocimiento};
  return w.SpeechRecognition??w.webkitSpeechRecognition;
}
export const vozWeb:PuertoVoz={
  disponible:()=>!!constructorVoz(),
  iniciar(eventos){
    const C=constructorVoz();if(!C)throw new Error("VOZ_NO_DISPONIBLE");
    const r=new C();r.lang="es-CL";r.continuous=true;r.interimResults=true;
    let texto="",cerrada=false,soltada=false,iniciada=false;
    let limpiar=()=>{}; let reloj:ReturnType<typeof setTimeout>|undefined; let inicioLimite:ReturnType<typeof setTimeout>|undefined;
    const cerrar=(error:boolean)=>{if(cerrada)return;cerrada=true;clearTimeout(reloj);clearTimeout(inicioLimite);limpiar();if(error)eventos.error(texto);else eventos.fin(texto);};
    r.onstart=()=>{if(cerrada)return;iniciada=true;clearTimeout(inicioLimite);eventos.inicio?.();if(soltada)try{r.stop();}catch{cerrar(true);}};
    r.onresult=e=>{if(cerrada)return;texto=Array.from(e.results).map(x=>x[0].transcript).join(" ").trim();eventos.texto(texto);};
    r.onend=()=>cerrar(!texto);
    r.onerror=()=>cerrar(true);
    // Solo Chrome con soporte explícito de pista comparte el micrófono.
    // Safari/otros: reconocimiento nativo exclusivo, sin segunda apertura.
    const admitePista=!!eventos.niveles&&typeof r.start==="function"&&r.start.length>=1&&!!navigator.mediaDevices?.getUserMedia;
    inicioLimite=setTimeout(()=>{cerrar(true);try{r.abort();}catch{}},12000);
    const iniciar=(pista?:MediaStreamTrack)=>{if(cerrada)return;try{if(pista)r.start(pista);else r.start();}catch{cerrar(true);}};
    if(admitePista){
      void navigator.mediaDevices.getUserMedia({audio:true}).then(stream=>{
        if(cerrada||soltada){stream.getTracks().forEach(t=>t.stop());cerrar(true);return;}
        limpiar=medirPista(stream,eventos.niveles!);
        iniciar(stream.getAudioTracks()[0]);
      }).catch(()=>{if(!soltada)iniciar();else cerrar(true);});
    }else iniciar();
    return {terminar(){if(cerrada)return;soltada=true;reloj=setTimeout(()=>{cerrar(!texto);try{r.abort();}catch{}},2500);if(iniciada)try{r.stop();}catch{cerrar(true);}},cancelar(){if(!cerrada){cerrada=true;clearTimeout(reloj);limpiar();try{r.abort();}catch{/* ya terminó */}}}};
  }
};
export const vibracionWeb:PuertoVibracion={corta(){try{navigator.vibrate?.(10);}catch{/* opcional */}}};

// Comprueba el permiso con el mismo servicio de dictado que usará Capturar.
// El tutorial termina la sesión en cuanto el navegador comunica que ha iniciado.
export function prepararDictado(listo: (ok: boolean) => void): () => void {
  const C = constructorVoz();
  if (!C) { listo(false); return () => {}; }
  let prueba: Reconocimiento;
  try { prueba = new C(); } catch { listo(false); return () => {}; }
  prueba.lang = "es-CL";
  let activa = true;
  const cerrar = () => {
    if (!activa) return;
    activa = false;
    prueba.onstart = prueba.onerror = prueba.onend = null;
    try { prueba.abort(); } catch { /* puede haber terminado */ }
  };
  const resolver = (ok: boolean) => {
    if (!activa) return;
    cerrar();
    listo(ok);
  };
  prueba.onstart = () => resolver(true);
  prueba.onerror = prueba.onend = () => resolver(false);
  try { prueba.start(); } catch { resolver(false); }
  return cerrar;
}
