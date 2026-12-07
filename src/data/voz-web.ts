import { medirPista } from "./medir-voz";
// Medidor paralelo (Safari y otros sin pista compartida): se abre un segundo acceso al micrófono solo para medir
// amplitud, después de que el reconocimiento comenzó. Si en este dispositivo la sesión anterior quedó abierta
// (posible cierre forzado de la página) o el reconocimiento falló justo al abrir el medidor, se desactiva aquí.
const CLAVE_MEDIDOR="remo.voz.medidor";
type EstadoMedidor="ok"|"en_curso"|"incompatible";
function leerMedidor():EstadoMedidor|null{try{const v=localStorage.getItem(CLAVE_MEDIDOR);return v==="ok"||v==="en_curso"||v==="incompatible"?v:null;}catch{return null;}}
function guardarMedidor(v:EstadoMedidor){try{localStorage.setItem(CLAVE_MEDIDOR,v);}catch{/* sin almacenamiento */}}
export function medidorParaleloPermitido(estado:EstadoMedidor|null=leerMedidor()):boolean{return estado!=="en_curso"&&estado!=="incompatible";}
// Una sola sesión de reconocimiento a la vez en toda la página.
let enCurso:{detener():void}|null=null;
import type { PuertoVoz, PuertoVibracion } from "@/core/ports/voz";
import { vibrar } from "./haptica";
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
    if(enCurso){enCurso.detener();enCurso=null;}
    const r=new C();r.lang="es-CL";r.continuous=true;r.interimResults=true;
    let texto="",cerrada=false,soltada=false,iniciada=false;
    let limpiar=()=>{}; let reloj:ReturnType<typeof setTimeout>|undefined;
    let medidorDesde=0;
    const cerrarMedidor=()=>{limpiar();limpiar=()=>{};if(medidorDesde){guardarMedidor("ok");medidorDesde=0;}};
    const cerrar=(error:boolean)=>{if(cerrada)return;cerrada=true;clearTimeout(reloj);clearTimeout(inicioLimite);
      // Un fallo del reconocimiento en los primeros 2 s del medidor paralelo lo marca incompatible en este dispositivo.
      if(error&&medidorDesde&&performance.now()-medidorDesde<2000){limpiar();limpiar=()=>{};medidorDesde=0;guardarMedidor("incompatible");}
      cerrarMedidor();if(enCurso===propia)enCurso=null;if(error)eventos.error(texto);else eventos.fin(texto);};
    const propia={detener(){if(cerrada)return;cerrada=true;clearTimeout(reloj);clearTimeout(inicioLimite);cerrarMedidor();try{r.stop();}catch{/* ya terminó */}}};
    enCurso=propia;
    // El contexto de audio se crea dentro del gesto (iPhone exige activación de la persona).
    let contexto:AudioContext|undefined;
    const paralelo=!!eventos.niveles&&!!navigator.mediaDevices?.getUserMedia&&medidorParaleloPermitido();
    const abrirParalelo=()=>{
      if(!paralelo||!contexto||cerrada||soltada)return;
      void navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}}).then(stream=>{
        if(cerrada||soltada){stream.getTracks().forEach(t=>t.stop());return;}
        guardarMedidor("en_curso");medidorDesde=performance.now();
        limpiar=medirPista(stream,eventos.niveles!,contexto);
      }).catch(()=>{void contexto?.close().catch(()=>{});});
    };
    r.onstart=()=>{if(cerrada)return;iniciada=true;clearTimeout(inicioLimite);eventos.inicio?.();if(soltada){try{r.stop();}catch{cerrar(true);}return;}if(!admitePista)abrirParalelo();};
    r.onresult=e=>{if(cerrada)return;texto=Array.from(e.results).map(x=>x[0].transcript).join(" ").trim();eventos.texto(texto);};
    r.onend=()=>cerrar(!texto);
    r.onerror=()=>cerrar(true);
    // Solo Chrome con soporte explícito de pista comparte el micrófono.
    // Safari/otros: reconocimiento nativo exclusivo, sin segunda apertura.
    const admitePista=!!eventos.niveles&&typeof r.start==="function"&&r.start.length>=1&&!!navigator.mediaDevices?.getUserMedia;
    if(paralelo&&!admitePista&&typeof AudioContext!=="undefined"){try{contexto=new AudioContext();void contexto.resume().catch(()=>{});}catch{contexto=undefined;}}
    const inicioLimite=setTimeout(()=>{cerrar(true);try{r.abort();}catch{}},12000);
    const iniciar=(pista?:MediaStreamTrack)=>{if(cerrada)return;try{if(pista)r.start(pista);else r.start();}catch{cerrar(true);}};
    if(admitePista){
      void navigator.mediaDevices.getUserMedia({audio:true}).then(stream=>{
        if(cerrada||soltada){stream.getTracks().forEach(t=>t.stop());cerrar(true);return;}
        limpiar=medirPista(stream,eventos.niveles!);
        iniciar(stream.getAudioTracks()[0]);
      }).catch(()=>{if(!soltada)iniciar();else cerrar(true);});
    }else iniciar();
    return {terminar(){if(cerrada)return;soltada=true;cerrarMedidor();reloj=setTimeout(()=>{cerrar(!texto);try{r.abort();}catch{}},2500);if(iniciada)try{r.stop();}catch{cerrar(true);}},cancelar(){if(!cerrada){cerrada=true;clearTimeout(reloj);clearTimeout(inicioLimite);cerrarMedidor();if(enCurso===propia)enCurso=null;try{r.abort();}catch{/* ya terminó */}}}};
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
