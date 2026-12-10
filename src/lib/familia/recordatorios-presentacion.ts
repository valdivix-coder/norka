import type {RecordatorioVisible} from "../../data/recordatorios-supabase";
import {ZONA_FAMILIA} from "../../core/usecases/recurrencia";
import {recordatorios as m} from "../../mensajes/es-CL";

export type RecordatorioEnPantalla={id:string;titulo:string;aviso:string;plazo:string;pago:boolean};
const instante=new Intl.DateTimeFormat("es-CL",{timeZone:ZONA_FAMILIA,weekday:"long",day:"numeric",month:"long",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
const dia=new Intl.DateTimeFormat("es-CL",{timeZone:"UTC",weekday:"long",day:"numeric",month:"long"});
/** Texto en hora de Chile, armado en el servidor para que el navegador no cambie el resultado. */
export function presentarRecordatorio(r:RecordatorioVisible):RecordatorioEnPantalla{
 const [a,mes,d]=r.plazo_fecha.split("-").map(Number);
 const fecha=dia.format(new Date(Date.UTC(a,mes-1,d)));
 return {id:r.id,titulo:r.titulo,aviso:instante.format(new Date(r.enviar_en)),
  plazo:r.plazo_hora?m.plazoConHora(fecha,r.plazo_hora.slice(0,5)):fecha,pago:r.regla==="pagos_3_dias"||r.regla==="pagos_dia"};
}
