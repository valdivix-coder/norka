import {createHash,timingSafeEqual} from "node:crypto";
import {anticiparDia} from "@/data/anticipacion-supabase";
import {procesarAvisosTelefono} from "@/data/avisos-telefono-supabase";
import {configuracion} from "@/lib/entrada/servidor";
import {clavesAvisos} from "@/lib/familia/avisos-telefono";
import {avisosTelefono} from "@/mensajes/es-CL";

// 4.3 · Lo llama la base cada minuto (0028). Solo responde a quien trae el secreto y nunca dice a quién avisó.
export const maxDuration=30;
const resumen=(v:string)=>createHash("sha256").update(v).digest();
export async function POST(solicitud:Request){
 const claves=clavesAvisos();
 if(!claves)return new Response(null,{status:404});
 if(!timingSafeEqual(resumen(solicitud.headers.get("authorization")??""),resumen("Bearer "+claves.secreto)))return new Response(null,{status:401});
 try{
  const {url,claveServicio}=configuracion();
  // 5.4: una vez al día, a las 06:00 (0038). Lo que guarda sale al teléfono por el proceso de cada minuto, ya pasado el silencio.
  const {proceso}=await solicitud.json().catch(()=>({})) as {proceso?:unknown};
  if(proceso==="se_viene")return Response.json(await anticiparDia({url,claveServicio},Date.now()),{headers:{"Cache-Control":"no-store"}});
  return Response.json(await procesarAvisosTelefono({url,claveServicio},Date.now(),claves,avisosTelefono),{headers:{"Cache-Control":"no-store"}});
 }catch{return new Response(null,{status:503});}
}
