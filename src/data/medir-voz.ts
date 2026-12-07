// Mide una pista ya abierta: no solicita otro micrófono ni guarda muestras.
export function medirPista(stream:MediaStream,publicar:(niveles:readonly number[])=>void):()=>void {
 let cerrada=false,ctx:AudioContext|undefined,frame=0;
 const cerrar=()=>{if(cerrada)return;cerrada=true;cancelAnimationFrame(frame);stream.getTracks().forEach(t=>t.stop());void ctx?.close().catch(()=>{});};
 if(typeof AudioContext==="undefined")return cerrar;
 try{
  ctx=new AudioContext();const analizador=ctx.createAnalyser();analizador.fftSize=256;
  ctx.createMediaStreamSource(stream).connect(analizador);
  void ctx.resume().catch(()=>{});
  const datos=new Uint8Array(analizador.fftSize);const historial:number[]=[];let ultimo=0;
  const actualizar=(ahora:number)=>{
   if(cerrada)return;
   if(ahora-ultimo>=80){ultimo=ahora;analizador.getByteTimeDomainData(datos);
    const rms=Math.sqrt(datos.reduce((s,v)=>s+((v-128)/128)**2,0)/datos.length);
    historial.push(Math.min(1,rms*4));if(historial.length>40)historial.shift();publicar([...historial]);
   }frame=requestAnimationFrame(actualizar);
  };frame=requestAnimationFrame(actualizar);
 }catch{/* El reconocimiento conserva la pista hasta finalizar. */}
 return cerrar;
}
