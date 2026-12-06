// Medidor local: no graba, no almacena y no transmite audio. Si el navegador
// no permite un segundo acceso al micrófono, el dictado sigue funcionando.
export function medirVoz(publicar:(niveles:readonly number[])=>void):()=>void {
 let cerrada=false,stream:MediaStream|undefined,ctx:AudioContext|undefined,frame=0;
 const cerrar=()=>{if(cerrada)return;cerrada=true;cancelAnimationFrame(frame);stream?.getTracks().forEach(t=>t.stop());void ctx?.close().catch(()=>{});};
 if(!navigator.mediaDevices?.getUserMedia||typeof AudioContext==="undefined")return cerrar;
 void (async()=>{
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:true});
   if(cerrada){stream.getTracks().forEach(t=>t.stop());return;}
   ctx=new AudioContext();await ctx.resume();
   if(cerrada)return;
   const analizador=ctx.createAnalyser();analizador.fftSize=256;
   ctx.createMediaStreamSource(stream).connect(analizador);
   const datos=new Uint8Array(analizador.fftSize);
   const historial=[0,0,0,0,0];let ultimo=0;
   const actualizar=(ahora:number)=>{
    if(cerrada)return;
    if(ahora-ultimo>=80){ultimo=ahora;analizador.getByteTimeDomainData(datos);
     const rms=Math.sqrt(datos.reduce((s,v)=>s+((v-128)/128)**2,0)/datos.length);
     historial.shift();historial.push(Math.min(1,rms*4));publicar([...historial]);
    }
    frame=requestAnimationFrame(actualizar);
   };frame=requestAnimationFrame(actualizar);
  }catch{cerrar();}
 })();
 return cerrar;
}
