// Mide una pista ya abierta: no guarda muestras ni audio. Publica niveles 0–1 (RMS) cada 70 ms;
// el historial más reciente queda al final (la onda avanza hacia la izquierda, como en WhatsApp).
export const MUESTRAS_ONDA = 48;
export function nivelRms(datos: ArrayLike<number>): number {
 let suma = 0;
 for (let i = 0; i < datos.length; i++) { const v = (datos[i] - 128) / 128; suma += v * v; }
 // Escala perceptual: la voz conversacional queda entre 0,2 y 0,8 sin saturar.
 return datos.length ? Math.min(1, Math.sqrt(suma / datos.length) * 4) : 0;
}
export function medirPista(stream:MediaStream,publicar:(niveles:readonly number[])=>void,contexto?:AudioContext):()=>void {
 let cerrada=false,ctx:AudioContext|undefined=contexto,frame=0;
 const cerrar=()=>{if(cerrada)return;cerrada=true;cancelAnimationFrame(frame);stream.getTracks().forEach(t=>t.stop());void ctx?.close().catch(()=>{});};
 if(!ctx&&typeof AudioContext==="undefined")return cerrar;
 try{
  ctx=ctx??new AudioContext();const analizador=ctx.createAnalyser();analizador.fftSize=512;analizador.smoothingTimeConstant=.6;
  ctx.createMediaStreamSource(stream).connect(analizador);
  void ctx.resume().catch(()=>{});
  const datos=new Uint8Array(analizador.fftSize);const historial:number[]=[];let ultimo=0;
  const actualizar=(ahora:number)=>{
   if(cerrada)return;
   if(ahora-ultimo>=70){ultimo=ahora;analizador.getByteTimeDomainData(datos);
    historial.push(nivelRms(datos));if(historial.length>MUESTRAS_ONDA)historial.shift();publicar([...historial]);
   }frame=requestAnimationFrame(actualizar);
  };frame=requestAnimationFrame(actualizar);
 }catch{/* El reconocimiento sigue aunque no haya medidor. */}
 return cerrar;
}
