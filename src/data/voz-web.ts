import { medirPista } from "./medir-voz";
import type { PuertoVoz, PuertoVibracion, CodigoErrorVoz } from "@/core/ports/voz";
import { vibrar } from "./haptica";
// Regla única: el micrófono tiene un solo consumidor. El reconocimiento del sistema (Safari/iPhone, Chrome
// Android) lo toma en exclusiva; abrir un segundo acceso para medir la onda deja a ambos sin audio en iPhone
// (observado el 7-dic: onda plana, sin transcripción y error final). Solo se mide amplitud cuando el
// navegador permite entregar al reconocimiento la MISMA pista (start(pista)), como Chrome de escritorio.
type Resultado={0:{transcript:string};isFinal:boolean};
type Reconocimiento={
  onstart:(()=>void)|null;
  lang:string;continuous:boolean;interimResults:boolean;
  onresult:((e:{results:ArrayLike<Resultado>})=>void)|null;
  onend:(()=>void)|null;onerror:((e?:{error?:string})=>void)|null;
  start(pista?:MediaStreamTrack):void;stop():void;abort():void;
};
function constructorVoz(){
  if(typeof window==="undefined")return undefined;
  const w=window as unknown as {SpeechRecognition?:new()=>Reconocimiento;webkitSpeechRecognition?:new()=>Reconocimiento};
  return w.SpeechRecognition??w.webkitSpeechRecognition;
}
const CODIGOS:readonly CodigoErrorVoz[]=["not-allowed","service-not-allowed","no-speech","audio-capture","network","aborted","language-not-supported"];
export function codigoErrorVoz(e?:{error?:string}):CodigoErrorVoz{const c=e?.error;return (CODIGOS as readonly string[]).includes(c??"")?c as CodigoErrorVoz:"desconocido";}
// Una sola sesión de reconocimiento a la vez en toda la página.
let enCurso:{detener():void}|null=null;
export const vozWeb:PuertoVoz={
  disponible:()=>!!constructorVoz(),
  iniciar(eventos){
    const C=constructorVoz();if(!C)throw new Error("VOZ_NO_DISPONIBLE");
    if(enCurso){enCurso.detener();enCurso=null;}
    const r=new C();r.lang="es-CL";r.continuous=true;r.interimResults=true;
    let texto="",cerrada=false,soltada=false,iniciada=false,ultimoError:CodigoErrorVoz|undefined;
    let limpiar=()=>{}; let reloj:ReturnType<typeof setTimeout>|undefined;
    const cerrar=(error:boolean,codigo?:CodigoErrorVoz)=>{if(cerrada)return;cerrada=true;clearTimeout(reloj);clearTimeout(inicioLimite);limpiar();if(enCurso===propia)enCurso=null;if(error)eventos.error(texto,codigo);else eventos.fin(texto);};
    const propia={detener(){if(cerrada)return;cerrada=true;clearTimeout(reloj);clearTimeout(inicioLimite);limpiar();try{r.stop();}catch{/* ya terminó */}}};
    enCurso=propia;
    r.onstart=()=>{if(cerrada)return;iniciada=true;clearTimeout(inicioLimite);eventos.inicio?.();if(soltada)try{r.stop();}catch{cerrar(true);}};
    r.onresult=e=>{if(cerrada)return;texto=Array.from(e.results).map(x=>x[0].transcript).join(" ").trim();eventos.texto(texto);};
    r.onend=()=>cerrar(!texto,texto?undefined:(ultimoError??"sin-texto"));
    r.onerror=e=>{ultimoError=codigoErrorVoz(e);if(!texto||ultimoError!=="no-speech")cerrar(true,ultimoError);};
    const admitePista=!!eventos.niveles&&typeof r.start==="function"&&r.start.length>=1&&!!navigator.mediaDevices?.getUserMedia;
    const inicioLimite=setTimeout(()=>{cerrar(true,"sin-inicio");try{r.abort();}catch{}},12000);
    const iniciar=(pista?:MediaStreamTrack)=>{if(cerrada)return;try{if(pista)r.start(pista);else r.start();}catch{cerrar(true,"sin-inicio");}};
    if(admitePista){
      void navigator.mediaDevices.getUserMedia({audio:true}).then(stream=>{
        if(cerrada||soltada){stream.getTracks().forEach(t=>t.stop());cerrar(true,"aborted");return;}
        limpiar=medirPista(stream,eventos.niveles!);
        iniciar(stream.getAudioTracks()[0]);
      }).catch(()=>{if(!soltada)iniciar();else cerrar(true,"aborted");});
    }else iniciar();
    return {terminar(){if(cerrada)return;soltada=true;reloj=setTimeout(()=>{cerrar(!texto,texto?undefined:"sin-texto");try{r.abort();}catch{}},2500);if(iniciada)try{r.stop();}catch{cerrar(true);}},cancelar(){if(!cerrada){cerrada=true;clearTimeout(reloj);clearTimeout(inicioLimite);limpiar();if(enCurso===propia)enCurso=null;try{r.abort();}catch{/* ya terminó */}}}};
  }
};
export const vibracionWeb:PuertoVibracion={corta(){vibrar();}};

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
    // stop() cierra con suavidad; abort() inmediato tras iniciar es un patrón frágil en WebKit.
    try { prueba.stop(); } catch { try { prueba.abort(); } catch { /* puede haber terminado */ } }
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
