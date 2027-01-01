import {filasDeFechas,type FilaFecha} from "@/core/usecases/fechas-familia";
import {fechaFamilia} from "@/core/usecases/recurrencia";
import {leerFechas} from "@/data/fechas-supabase";
import {configuracion,reloj} from "@/lib/entrada/servidor";
import {seViene} from "@/mensajes/es-CL";

export type FechasEnPantalla={hoy:string;cuentaId:string;yo:string;filas:FilaFecha[];planes:{id:string;nombre:string}[];ambitos:{id:string;nombre:string;archivado:boolean}[]};
export async function fechasDeFamilia(familiaId:string,cuentaId:string):Promise<FechasEnPantalla>{
 const {url,claveServicio}=configuracion(),l=await leerFechas({url,claveServicio,familiaId,cuentaId}),hoy=fechaFamilia(reloj.ahoraMs());
 const conTareas=new Set(l.anticipacion.guiones.filter(g=>g.pasos.length).map(g=>g.id));
 return {hoy,cuentaId,yo:l.anticipacion.yo,filas:filasDeFechas(l,hoy,seViene.cumpleDe),planes:l.guiones.filter(g=>conTareas.has(g.id)).map(({id,nombre})=>({id,nombre})),ambitos:[...l.ambitos]};
}
