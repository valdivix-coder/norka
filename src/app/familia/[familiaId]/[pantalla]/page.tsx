import {cuentaActual} from "@/lib/familia/cuenta";
import {contextoComprensionHabilitado} from "@/lib/familia/contexto-comprension";
import type {ContextoComprension} from "@/core/usecases/comprension";
import {configuracion} from "@/lib/entrada/servidor";
import {ajustesAvisos} from "@/lib/familia/avisos-telefono";
import {PantallaAvisos} from "@/components/familia/PantallaAvisos";
import {gestionDeFamilia,type GestionEnPantalla} from "@/lib/familia/gestion";
import {FichaPersonaFamilia} from "@/components/familia/GestionFamilia";
import { notFound, redirect } from "next/navigation";
import { CalmaVacia } from "@/components/interfaz/CalmaVacia";
import { PantallaRealVacia, type PantallaReal } from "@/components/familia/PantallaReal";
import { FueraDeFamilia, RegistroAusente, type PersonaACargo } from "@/core/domain/familia";
import { SesionInvalida } from "@/core/domain/cuenta";
import { esUuid } from "@/core/usecases/personas-reales";
import { almacenFamiliaActual } from "@/lib/familia/servidor";
import { capturasDeFamilia } from "@/lib/familia/capturas";
import { recordatoriosDeFamilia, type RecordatorioEnPantalla } from "@/lib/familia/recordatorios";
import { seVieneDeFamilia, type SeVieneEnPantalla } from "@/lib/familia/anticipacion";
import { casasDeFamilia } from "@/lib/familia/casas";
import { casasDeHoy, type CasasEnPantalla } from "@/core/usecases/casas";
import { CasaEnFicha } from "@/components/familia/CasasFamilia";
import { leerSeguimiento } from "@/data/ayudas-supabase";
import { hoyDeFamilia, type HoyEnPantalla } from "@/lib/familia/hoy";
import { pagosDeFamilia, type PagosDeFamilia } from "@/lib/familia/pagos";
import { equilibrioDeFamilia } from "@/lib/familia/equilibrio";
import type { EquilibrioEnPantalla } from "@/lib/familia/equilibrio-presentacion";
import { PantallaEquilibrio } from "@/components/familia/PantallaEquilibrio";
import { indiceDeFamilia, type EntradaBuscar } from "@/lib/familia/buscar";
import { NoEsIntegrante } from "@/core/domain/integrante";
import type { TareaCapturadaVisible } from "@/core/domain/captura";
import { interfaz as m } from "@/mensajes/es-CL";
const titulos = { hoy:m.hoy, equilibrio:m.equilibrio, actividad:m.actividad, avisos:m.avisos, buscar:m.buscar, persona:m.persona } as const;
export async function generateMetadata({params}: {params:Promise<{pantalla:string}>}) {
  const {pantalla}=await params;
  return {title:Object.hasOwn(titulos,pantalla)?titulos[pantalla as keyof typeof titulos]:m.familia};
}
const permitidas = ["hoy","equilibrio","actividad","avisos","buscar","persona"];
export default async function Page({params,searchParams}: {
  params:Promise<{familiaId:string;pantalla:string}>;searchParams:Promise<{id?:string}>
}) {
  const {familiaId,pantalla}=await params;
  if(!esUuid(familiaId)||!permitidas.includes(pantalla)) notFound();
  const {id}=await searchParams;
  if(pantalla==="persona"&&!esUuid(id)) notFound();
  let personas: Parameters<typeof PantallaRealVacia>[0]["personas"] = [];
  let ficha: PersonaACargo | null = null;
  let gestion:GestionEnPantalla|undefined;
  // 5.9: undefined = no se pudo leer; la ficha y Hoy siguen sin la casa.
  let casas:CasasEnPantalla|undefined;
  const leerCasa=()=>cuentaActual().then(c=>c?casasDeFamilia(familiaId,c):undefined).catch(()=>undefined);
  let capturas:TareaCapturadaVisible[]=[];
  let contexto:ContextoComprension|null=null;
  let recordatorios:RecordatorioEnPantalla[]=[];
  // undefined = no se pudieron leer las tareas; Hoy lo dice en vez de mostrar «Sin plazos».
  let hoy:HoyEnPantalla|undefined;
  // 5.4: undefined = no se pudo leer; Hoy sigue sin el bloque.
  let seViene:SeVieneEnPantalla|undefined;
  let busqueda:{entradas:EntradaBuscar[];disponible:boolean;incompleto:boolean}|undefined;
  // 4.5: undefined = no se pudo leer; Equilibrio lo dice en vez de mostrar un reparto incompleto.
  let equilibrio:EquilibrioEnPantalla|undefined;
  try {
    const almacen=await almacenFamiliaActual(familiaId);
    if(pantalla==="equilibrio")equilibrio=await equilibrioDeFamilia(familiaId,almacen.listar("personas_a_cargo"),almacen.listar("ambitos")).catch(e=>{
      if(e instanceof SesionInvalida||e instanceof NoEsIntegrante)throw e;
      return undefined;
    });
    if(pantalla==="avisos")seViene=await cuentaActual().then(c=>c?seVieneDeFamilia(familiaId,c):undefined).catch(e=>{if(e instanceof SesionInvalida)throw e;return undefined;});
    if(pantalla==="hoy") {
      // En paralelo, para no alargar la carga de Hoy. 3.3: si la lista de recordatorios falla, Hoy sigue sin ella.
      // 3.4/3.5: el avance y las listas usan las personas a cargo activas y los ámbitos, también en paralelo.
      const activas=almacen.listar("personas_a_cargo").then(l=>l.filter(p=>!p.archivada_en).map(({id,nombre,tipo,color})=>({id,nombre,tipo,color})));
      const tolerar=<T,>(e:unknown,valor:T):T=>{if(e instanceof SesionInvalida)throw e;return valor;};
      // 3.8: sin fichas de pago legibles, Hoy sigue igual y las tareas se marcan con «Hecho».
      let pagos:PagosDeFamilia|undefined;
      // 4.3: con los recordatorios en «Apagado», tampoco se listan en Hoy.
      // 5.6: sin esta lectura, «Hecho» funciona igual y solo no pregunta por la próxima.
      const seguimiento=cuentaActual().then(c=>c?leerSeguimiento({...configuracion(),familiaId,cuentaId:c}):undefined).catch(()=>undefined);
      const enCasas=leerCasa();
      const alTelefono=cuentaActual().then(c=>c?ajustesAvisos(familiaId,c):null);
      [capturas,recordatorios,hoy,pagos,seViene]=await Promise.all([capturasDeFamilia(familiaId),
        recordatoriosDeFamilia(familiaId).catch(e=>tolerar(e,[] as RecordatorioEnPantalla[])),
        hoyDeFamilia(familiaId,activas,almacen.listar("ambitos")).catch(e=>tolerar(e,undefined)),
        pagosDeFamilia(familiaId).catch(e=>tolerar(e,undefined)),
        cuentaActual().then(c=>c?seVieneDeFamilia(familiaId,c):undefined).catch(e=>tolerar(e,undefined))]);
      if(hoy&&pagos)hoy={...hoy,pagos};
      const porCerrar=await seguimiento;
      const dondeDuermen=await enCasas;
      if(hoy&&dondeDuermen&&dondeDuermen.casas.length>1)hoy={...hoy,casas:casasDeHoy(dondeDuermen)};
      if(hoy&&porCerrar)hoy={...hoy,seguimiento:porCerrar};
      if((await alTelefono)?.ajustes.recordatorios==="apagado")recordatorios=[];
      if(process.env.COMPRENSION_LOCAL!=="0")try{contexto=await contextoComprensionHabilitado({...configuracion(),familiaId,cuentaId:(await cuentaActual())!});}catch{/* Capturas disponibles sin comprensión. */}
    }
    if(pantalla==="buscar") {
      // 3.9: el índice se arma en el servidor solo con la familia de la sesión (cerrojo de ámbito).
      const activas=almacen.listar("personas_a_cargo").then(l=>l.filter(p=>!p.archivada_en)
        .map(({id,nombre,tipo,color,cumple_dia,cumple_mes})=>({id,nombre,tipo,color,cumple_dia,cumple_mes})));
      [personas,busqueda]=await Promise.all([activas.then(l=>l.map(({id,nombre,tipo,color})=>({id,nombre,tipo,color}))),
        indiceDeFamilia(familiaId,activas)]);
    }
    if(pantalla==="persona" && esUuid(id)) [ficha,gestion,casas]=await Promise.all([almacen.obtener("personas_a_cargo",id),gestionDeFamilia(familiaId),leerCasa()]);
  } catch(e) {
    if(e instanceof SesionInvalida) redirect("/entrar");
    if(e instanceof FueraDeFamilia || e instanceof RegistroAusente || e instanceof NoEsIntegrante) notFound();
    throw e;
  }
  if(pantalla==="persona") {
    if(!ficha || ficha.archivada_en||!gestion) notFound();
    return <FichaPersonaFamilia familiaId={familiaId} personaId={ficha.id} datos={gestion} casa={casas&&casas.casas.length>1?<CasaEnFicha familiaId={familiaId} personaId={ficha.id} inicial={casas}/>:undefined}/>;
  }
  if(pantalla==="equilibrio")return <PantallaEquilibrio familiaId={familiaId} datos={equilibrio}/>;
  if(pantalla==="avisos")return <PantallaAvisos seViene={seViene}/>;
  return <PantallaRealVacia contexto={contexto} pantalla={pantalla as PantallaReal} familiaId={familiaId} personas={personas} capturas={capturas} recordatorios={recordatorios} hoy={hoy} seViene={seViene} busqueda={busqueda}
    calma={pantalla==="hoy" && capturas.length===0 ? <CalmaVacia/> : undefined}/>;
}
