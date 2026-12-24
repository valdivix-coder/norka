import {cuentaActual,familiaDeCuenta} from "@/lib/familia/cuenta";
import {configuracion,reloj} from "@/lib/entrada/servidor";
import {listarTareasConRevision,listarVencidasDe} from "@/data/avance-supabase";
import {periodoSemana} from "@/core/usecases/avance";
import {abierta} from "@/core/usecases/cambiar-tarea";
import {periodoAvisado} from "@/core/usecases/hoy";
import {fechaFamilia} from "@/core/usecases/recurrencia";
import {SesionInvalida} from "@/core/domain/cuenta";
import type {Ambito,PersonaACargo} from "@/core/domain/familia";
import {ambitoEnHoy,personaEnHoy,unirTareas,type HoyEnPantalla} from "./hoy-presentacion";
export type {HoyEnPantalla};

/** 3.5 · Tareas de la semana (lunes a domingo, hora de Chile) y mis vencidas anteriores, con su revisión. */
// Las lecturas corren en paralelo; nada se devuelve si la persona no pertenece a la familia.
export async function hoyDeFamilia(familiaId:string,
 personas:Promise<readonly Pick<PersonaACargo,"id"|"nombre"|"tipo"|"color">[]>,
 ambitos:Promise<readonly Ambito[]>):Promise<HoyEnPantalla>{
 const cuenta=await cuentaActual();
 if(!cuenta)throw new SesionInvalida();
 const hoy=fechaFamilia(reloj.ahoraMs());
 const periodo=periodoSemana(hoy);
 const avisado=periodoAvisado(hoy);
 const pertenencia=familiaDeCuenta(cuenta,familiaId);
 const [{yo,integrantes},semana,vencidas,avisadas,lista,amb]=await Promise.all([pertenencia,
  listarTareasConRevision({...configuracion(),familiaId,periodo}),
  pertenencia.then(({yo})=>listarVencidasDe({...configuracion(),familiaId,integranteId:yo.id,antesDe:periodo.desde})),
  // Solo sirven para abrir la tarea de un aviso: si fallan, Hoy se muestra igual.
  avisado?listarTareasConRevision({...configuracion(),familiaId,periodo:avisado}).catch(()=>[]):[],
  personas,ambitos]);
 return {hoy,cuentaId:cuenta,yo:yo.id,tareas:unirTareas(semana,vencidas.tareas,avisadas.filter(t=>t.ejecutor_id===yo.id&&abierta(t))),
  personas:lista.map(personaEnHoy),ambitos:[...amb].sort((a,b)=>a.orden-b.orden).map(ambitoEnHoy),
  integrantes:integrantes.map(i=>({id:i.id,nombre:i.nombre})),vencidasIncompletas:vencidas.incompleto};
}
