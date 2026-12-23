import type {Recurrencia} from "../../core/usecases/comprension";
export function fechaCorta(iso:string):string {
  return new Intl.DateTimeFormat("es-CL",{weekday:"short",day:"numeric",timeZone:"UTC"}).format(new Date(iso+"T12:00:00Z")).replace(/\.$/,"");
}
/** «2026-12-20» → «20 de diciembre». */
export function diaYMes(iso:string):string {
  return new Intl.DateTimeFormat("es-CL",{day:"numeric",month:"long",timeZone:"UTC"}).format(new Date(iso+"T12:00:00Z"));
}
export function repeticionTexto(r:Recurrencia):string {
  const dias=r.dias.map(d=>d==="sábado"?"sábados":d==="domingo"?"domingos":d);
  const lista=dias.length>1?dias.slice(0,-1).join(", ")+" y "+dias.at(-1):dias[0]??"";
  switch(r.tipo){
    case "diaria":return r.cada===1?"Todos los días":r.cada===2?"Día por medio":"Cada "+r.cada+" días";
    case "semanal":return r.cada===1?(lista?"Todos los "+lista:"Todas las semanas"):r.cada===2?"Semana por medio"+(lista?" los "+lista:""):"Cada "+r.cada+" semanas";
    case "mensual":return r.cada===1?"Todos los meses":"Cada "+r.cada+" meses";
    case "anual":return r.cada===1?"Todos los años":"Cada "+r.cada+" años";
    case "cada_n":return "Cada "+r.cada+" días";
  }
}
