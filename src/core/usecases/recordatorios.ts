import {ZONA_FAMILIA,sumarDias} from "./recurrencia";

// Núcleo de 3.3 (§6.7 y §6.8). Recordatorios por defecto y plazo obligatorio por ámbito.
// La función SQL public.recordatorios_por_defecto (0013) replica estas reglas; el vector compartido
// tests/arnes/casos-recordatorios.json obliga a que ambos den los mismos instantes.
export const AMBITO_PAGOS="Pagos y finanzas";
export const VENTANA_RECORDATORIOS_DIAS=14;
/** El aviso que más se adelanta: un pago, 3 días antes. */
export const DIAS_AVISO_PAGO=3;
export type ReglaRecordatorio="pagos_3_dias"|"pagos_dia"|"dia_plazo"|"hora_antes"|"pedir_hora";
export type Recordatorio={regla:ReglaRecordatorio;enviar_en:string};

const HORA=3_600_000;
const formato=new Intl.DateTimeFormat("en-US",{timeZone:ZONA_FAMILIA,hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit"});
/** Diferencia en minutos entre la hora de Santiago y UTC en ese instante (−180 en verano, −240 en invierno). */
function desfase(ms:number):number{
 const p=Object.fromEntries(formato.formatToParts(new Date(ms)).map(x=>[x.type,x.value]));
 return Math.round((Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second)-ms)/60_000);
}
function local(fecha:string,hora:string):number{
 const f=/^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha),h=/^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(hora);
 if(!f||!h)throw new Error("FECHA_INVALIDA");
 const ms=Date.UTC(+f[1],+f[2]-1,+f[3],+h[1],+h[2],+(h[3]??0));
 const d=new Date(ms);
 if(d.getUTCDate()!==+f[3]||+h[1]>23||+h[2]>59)throw new Error("FECHA_INVALIDA");
 return ms;
}
/**
 * Instante UTC de una hora civil de Santiago, con la misma regla que PostgreSQL
 * (`timestamp at time zone 'America/Santiago'`): si la hora se repite al atrasar el reloj,
 * se toma la de invierno; si no existe al adelantarlo, se interpreta con el desfase de invierno.
 */
export function instanteSantiago(fecha:string,hora:string):number{
 const l=local(fecha,hora);
 const desfases=[...new Set([desfase(l-12*HORA),desfase(l+12*HORA)])];
 const validos=desfases.map(o=>l-o*60_000).filter(c=>desfase(c)===Math.round((l-c)/60_000));
 if(validos.length)return Math.max(...validos);
 return l-Math.min(...desfases)*60_000;
}
const iso=(ms:number)=>new Date(ms).toISOString();

/**
 * §6.7: Pagos y finanzas avisa 3 días antes y el día del plazo a las 09:00; las demás,
 * el día del plazo a las 08:00, o 1 hora antes si tienen hora. Sin plazo no hay recordatorio.
 */
export function recordatoriosPorDefecto({ambito,plazo_fecha,plazo_hora}:{
 ambito:string|null;plazo_fecha:string|null;plazo_hora:string|null;
}):Recordatorio[]{
 if(!plazo_fecha)return [];
 if(ambito===AMBITO_PAGOS)return [
  {regla:"pagos_3_dias",enviar_en:iso(instanteSantiago(sumarDias(plazo_fecha,-DIAS_AVISO_PAGO),"09:00"))},
  {regla:"pagos_dia",enviar_en:iso(instanteSantiago(plazo_fecha,"09:00"))},
 ];
 if(plazo_hora)return [{regla:"hora_antes",enviar_en:iso(instanteSantiago(plazo_fecha,plazo_hora)-HORA)}];
 return [{regla:"dia_plazo",enviar_en:iso(instanteSantiago(plazo_fecha,"08:00"))}];
}

export class PlazoObligatorio extends Error{
 readonly codigo="PLAZO_OBLIGATORIO";
 constructor(){super("PLAZO_OBLIGATORIO");this.name="PlazoObligatorio";}
}
/**
 * §6.8: en ámbitos con `exige_plazo` (Salud, Colegio, Pagos y finanzas, Trámites) una tarea creada o
 * editada a mano necesita plazo. Si entró por captura sin plazo, no se rechaza: queda por revisar.
 */
export function revisarPlazo({exige_plazo,plazo_fecha,origen,por_revisar}:{
 exige_plazo:boolean;plazo_fecha:string|null;origen:"manual"|"captura";por_revisar:boolean;
}):{por_revisar:boolean}{
 if(!exige_plazo||plazo_fecha||por_revisar)return {por_revisar};
 if(origen==="captura")return {por_revisar:true};
 throw new PlazoObligatorio();
}
