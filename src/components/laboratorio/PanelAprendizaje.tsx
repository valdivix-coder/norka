import { resumirAprendizaje } from "@/core/usecases/laboratorio-aprendizaje";
import { laboratorio as t } from "@/mensajes/es-CL";
import l from "./laboratorio.module.css";
export function PanelAprendizaje({grupos}:{grupos:ReturnType<typeof resumirAprendizaje>|null}){
 const p=t.aprendizaje;
 return <details className={`${l.tarjeta} ${l.metricas}`}>
  <summary>{p.titulo}</summary>
  <p className={l.nota}>{p.ventana}</p>
  {grupos===null?<p>{p.noDisponible}</p>:grupos.length===0?<p>{p.sinDatos}</p>:grupos.map(g=><section key={JSON.stringify([g.version,g.modelo])}>
    <h3>{p.version(g.version,g.modelo)}</h3>
    <dl><dt>{p.ordenes}</dt><dd>{g.total}</dd><dt>{p.fieles}</dt><dd>{g.fieles}/{g.total}</dd><dt>{p.revision}</dt><dd>{g.conRevision}/{g.total}</dd><dt>{p.campos}</dt><dd>{(g.campos/g.total).toLocaleString("es-CL",{maximumFractionDigits:1})}</dd><dt>{p.descartadas}</dt><dd>{g.descartadas}</dd></dl>
    <h3>{p.diferencias}</h3><dl>{(Object.keys(g.correcciones) as (keyof typeof g.correcciones)[]).map(c=><div key={c} style={{display:"contents"}}><dt>{p.habilidades[c]}</dt><dd>{g.correcciones[c]}/{g.total}</dd></div>)}</dl>
  </section>)}
  <p className={l.nota}>{p.limite}</p>
 </details>;
}
