import { resumirAprendizaje, nivelObservado, agruparPorVersion } from "@/core/usecases/laboratorio-aprendizaje";
import { laboratorio as t } from "@/mensajes/es-CL";
import l from "./laboratorio.module.css";
export function PanelAprendizaje({grupos}:{grupos:ReturnType<typeof resumirAprendizaje>|null}){
 const p=t.aprendizaje;
 return <details className={`${l.tarjeta} ${l.metricas}`}>
  <summary>{p.titulo}</summary>
  <p className={l.nota}>{p.ventana}</p>
  {grupos&&grupos.length>0&&<section><h3>{p.porVersion}</h3>{agruparPorVersion(grupos).map(v=><dl key={v.version}><dt>{p.soloVersion(v.version)}</dt><dd>{nivelObservado(v)}/5</dd><dt>{p.modelos}</dt><dd>{v.modelo??p.sinMedicion}</dd><dt>{p.ordenes}</dt><dd>{v.total}</dd><dt>{p.fieles}</dt><dd>{v.fieles}/{v.total}</dd><dt>{p.fielesSinPendientes}</dt><dd>{v.fielesSinPendientes}/{v.total}</dd></dl>)}</section>}
  {grupos===null?<p>{p.noDisponible}</p>:grupos.length===0?<p>{p.sinDatos}</p>:grupos.map(g=><section key={JSON.stringify([g.version,g.modelo])}>
    <h3>{p.version(g.version,g.modelo)}</h3>
    <dl><dt>{p.nivel}</dt><dd>{nivelObservado(g)}/5</dd><dt>{p.ordenes}</dt><dd>{g.total}</dd><dt>{p.fieles}</dt><dd>{g.fieles}/{g.total}</dd><dt>{p.fielesSinPendientes}</dt><dd>{g.fielesSinPendientes}/{g.total}</dd><dt>{p.revision}</dt><dd>{g.conRevision}/{g.total}</dd><dt>{p.campos}</dt><dd>{(g.campos/g.total).toLocaleString("es-CL",{maximumFractionDigits:1})}</dd><dt>{p.descartadas}</dt><dd>{g.descartadas}</dd></dl>
    <dl><dt>{p.graves}</dt><dd>{g.gravedadEvaluada?`${g.graves}/${g.gravedadEvaluada}`:p.sinMedicion}</dd><dt>{p.sinGravedad}</dt><dd>{g.total-g.gravedadEvaluada}</dd><dt>{p.velocidad}</dt><dd>{g.tiempos?`${(g.interpretacionMs/g.tiempos/1000).toFixed(1)} s · n=${g.tiempos}`:p.sinMedicion}</dd><dt>{p.interacciones}</dt><dd>{g.interaccionesMedidas?`${(g.interaccionesRevision/g.interaccionesMedidas).toFixed(1)} · n=${g.interaccionesMedidas}`:p.sinMedicion}</dd><dt>{p.recibo}</dt><dd>{g.guardadosMedidos?`${(g.guardadoMs/g.guardadosMedidos/1000).toFixed(2)} s · n=${g.guardadosMedidos}`:p.sinMedicion}</dd><dt>{p.primerIntento}</dt><dd>{g.enviosMedidos?`${g.enviosPrimerIntento}/${g.enviosMedidos}`:p.sinMedicion}</dd><dt>{p.intentos}</dt><dd>{g.enviosMedidos?`${(g.intentosEnvio/g.enviosMedidos).toFixed(1)} · n=${g.enviosMedidos}`:p.sinMedicion}</dd><dt>{p.confirmaciones}</dt><dd>{g.confirmacionesMedidas?`${(g.confirmacionesRevision/g.confirmacionesMedidas).toFixed(1)} · n=${g.confirmacionesMedidas}`:p.sinMedicion}</dd><dt>{p.unaActivacion}</dt><dd>{g.cierresMedidos?`${g.cierresUnaActivacion}/${g.cierresMedidos}`:p.sinMedicion}</dd><dt>{p.tiempoRevision}</dt><dd>{g.tiempos?`${(g.revisionMs/g.tiempos/1000).toFixed(1)} s · n=${g.tiempos}`:p.sinMedicion}</dd></dl>
    <h3>{p.origenPregunta}</h3><dl>{(Object.keys(g.origenes) as (keyof typeof g.origenes)[]).map(o=><div key={o} style={{display:"contents"}}><dt>{p.origenes[o]}</dt><dd>{g.origenes[o]}</dd></div>)}</dl>
    <h3>{p.diferencias}</h3><dl>{(Object.keys(g.correcciones) as (keyof typeof g.correcciones)[]).map(c=><div key={c} style={{display:"contents"}}><dt>{p.habilidades[c]}</dt><dd>{g.correcciones[c]}/{g.total}</dd></div>)}</dl>
  </section>)}
  <p className={l.nota}>{p.limite}</p>
 </details>;
}
