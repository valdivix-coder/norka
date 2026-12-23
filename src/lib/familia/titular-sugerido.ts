import {calcularCarga,titularQueAcerca,ventanaCarga} from "@/core/usecases/carga";
import {fechaFamilia} from "@/core/usecases/recurrencia";
import {leerResponsabilidadesEquilibrio,leerTareasCerradas} from "@/data/equilibrio-supabase";
import {configuracion,reloj} from "@/lib/entrada/servidor";
import {familiaDeCuenta} from "./cuenta";

/** §7.1 · La opción que se muestra ya marcada al elegir titular de una plantilla. Es una ayuda: si no se puede calcular, no hay marca. */
export async function titularSugeridoDeFamilia(cuentaId:string,familiaId:string):Promise<string|null>{
 try{
  const {yo,integrantes}=await familiaDeCuenta(cuentaId,familiaId);
  if(yo.participacion!=="corresponsable"||integrantes.filter(i=>i.participacion==="corresponsable").length<2)return null;
  const hoy=fechaFamilia(reloj.ahoraMs()),conexion={...configuracion(),familiaId};
  const [tareas,responsabilidades]=await Promise.all([leerTareasCerradas({...conexion,desde:ventanaCarga(hoy).desde}),leerResponsabilidadesEquilibrio(conexion)]);
  const titular=new Map(responsabilidades.map(r=>[r.id,r.titular_id]));
  return titularQueAcerca(calcularCarga(integrantes.map(i=>({id:i.id,participacion:i.participacion,objetivo:i.cuota_objetivo})),
   tareas.map(t=>({estado:t.estado,minutos:t.minutos_estimados,cerradaPor:t.cerrada_por,cerradaEn:t.cerrada_en,titularId:t.responsabilidad_id?titular.get(t.responsabilidad_id)??null:null})),hoy),yo.id);
 }catch{return null;}
}
