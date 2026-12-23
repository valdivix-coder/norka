import {rellenoPersona} from "@/core/usecases/color-persona";
import {contextoComprensionHabilitado} from "@/lib/familia/contexto-comprension";
import type {ContextoComprension} from "@/core/usecases/comprension";
import {configuracion} from "@/lib/entrada/servidor";
import {ContactosFamilia} from "@/components/familia/ContactoFamilia";
import {PermisoAvisos} from "@/components/familia/AvisosTelefono";
import {ajustesAvisos} from "@/lib/familia/avisos-telefono";
import {AvisosFamilia} from "@/components/familia/AvisosFamilia";
import {leerAvisos} from "@/data/propuestas-supabase";
import type { ReactNode } from "react";
import { notFound, redirect } from "next/navigation";
import { MarcaDelTema } from "@/components/interfaz/MarcaDelTema";
import { MarcoReal } from "@/components/familia/MarcoReal";
import { NoEsIntegrante } from "@/core/domain/integrante";
import { verFamilia } from "@/core/usecases/familias";
import { esUuid } from "@/core/usecases/personas-reales";
import { almacenFamilias, cuentaActual } from "@/lib/familia/cuenta";
import { mensajes } from "@/mensajes/es-CL";
export const metadata = { title: { default: mensajes.marca, template: "%s · "+mensajes.marca }, robots: { index: false, follow: false } };
export default async function Layout({ children, params }: {children: ReactNode; params: Promise<{familiaId:string}>}) {
  const { familiaId } = await params;
  if (!esUuid(familiaId)) notFound();
  const cuenta = await cuentaActual();
  if (!cuenta) redirect("/entrar");
  let yo,integrantes;
  try { ({yo,integrantes} = await verFamilia(cuenta, familiaId, almacenFamilias())); }
  catch (e) { if(e instanceof NoEsIntegrante) notFound(); throw e; }
  // En paralelo con el contexto. Si falla, la campana va sin número y la pantalla Avisos lo dice.
  const avisos=(async()=>{const {url,claveServicio}=configuracion();return leerAvisos({url,claveServicio,familiaId,cuentaId:cuenta});})().catch(()=>null);
  const alTelefono=ajustesAvisos(familiaId,cuenta);
  let contextoComprension:ContextoComprension|null=null;
  try{if(process.env.COMPRENSION_LOCAL!=="0"){const {url,claveServicio}=configuracion();contextoComprension=await contextoComprensionHabilitado({url,claveServicio,familiaId,cuentaId:cuenta});}}catch{/* La captura de siempre sigue disponible. */}
  const telefono=await alTelefono;
  return <ContactosFamilia familiaId={familiaId} cuentaId={cuenta} yoId={yo.id} personas={integrantes.map(i=>({id:i.id,nombre:i.nombre,telefono:i.telefono,color:i.color,rol:i.rol_etiqueta??i.rol_familiar}))}><AvisosFamilia familiaId={familiaId} cuentaId={cuenta} conTelefono={yo.telefono!==null} inicial={await avisos}
    integrantes={integrantes.map(i=>({id:i.id,nombre:i.nombre}))}><MarcoReal key={familiaId} contextoComprension={contextoComprension} familiaId={familiaId} cuentaId={cuenta} nombre={yo.nombre}
    color={rellenoPersona(yo.color)}
    logotipo={<MarcaDelTema pieza="logotipo"/>} isotipo={<MarcaDelTema pieza="isotipo"/>}>
    {children}
  </MarcoReal>{telefono&&<PermisoAvisos key={"permiso-"+familiaId} familiaId={familiaId} cuentaId={cuenta} publica={telefono.publica} ajustes={telefono.ajustes}/>}</AvisosFamilia></ContactosFamilia>;
}
