import {SesionInvalida} from "@/core/domain/cuenta";
import type {Ambito,PersonaACargo} from "@/core/domain/familia";
import {ventanaCarga} from "@/core/usecases/carga";
import {DIAS_SIN_SUGERIR,calcularEquilibrio,sugerirTraspaso} from "@/core/usecases/equilibrio";
import {fechaFamilia,sumarDias} from "@/core/usecases/recurrencia";
import {leerAcuerdo} from "@/data/acuerdo-supabase";
import {leerPropuestasDeTitular,leerResponsabilidadesEquilibrio,leerTareasCerradas} from "@/data/equilibrio-supabase";
import {configuracion,reloj} from "@/lib/entrada/servidor";
import {cuentaActual,familiaDeCuenta} from "./cuenta";
import {armarEquilibrio,type EquilibrioEnPantalla} from "./equilibrio-presentacion";

/** 4.5 · Lecturas en paralelo; nada se devuelve si la persona no pertenece a la familia. */
export async function equilibrioDeFamilia(familiaId:string,personas:Promise<readonly PersonaACargo[]>,ambitos:Promise<readonly Ambito[]>):Promise<EquilibrioEnPantalla>{
 const cuenta=await cuentaActual();
 if(!cuenta)throw new SesionInvalida();
 const hoy=fechaFamilia(reloj.ahoraMs()),conexion={...configuracion(),familiaId};
 const [{yo,integrantes},cerradas,responsabilidades,propuestas,lista,amb,acuerdo]=await Promise.all([familiaDeCuenta(cuenta,familiaId),
  leerTareasCerradas({...conexion,desde:ventanaCarga(hoy).desde}),leerResponsabilidadesEquilibrio(conexion),leerPropuestasDeTitular(conexion),personas,ambitos,
  // Sin esta lectura, el resto de la pantalla sigue igual.
  leerAcuerdo({...conexion,cuentaId:cuenta}).catch(()=>undefined)]);
 const titular=new Map(responsabilidades.map(r=>[r.id,r.titular_id])),orden=[...amb].sort((a,b)=>a.orden-b.orden);
 const {desde}=ventanaCarga(hoy),vigentes=new Set(lista.filter(p=>!p.archivada_en).map(p=>p.id));
 const quienes=integrantes.map(i=>({id:i.id,participacion:i.participacion,objetivo:i.cuota_objetivo}));
 const tareas=cerradas.map(t=>({estado:t.estado,minutos:t.minutos_estimados,cerradaPor:t.cerrada_por,cerradaEn:t.cerrada_en,
   titularId:t.responsabilidad_id?titular.get(t.responsabilidad_id)??null:null,ambitoId:t.ambito_id,personaId:t.persona_a_cargo_id,responsabilidadId:t.responsabilidad_id}));
 const reparto=calcularEquilibrio({hoy,yo:yo.id,ambitos:orden.map(a=>a.id),personas:lista.map(p=>p.id),integrantes:quienes,tareas});
 // El reparto lo acuerdan los corresponsables: la sugerencia es solo para ellos.
 const traspaso=yo.participacion!=="corresponsable"?null:sugerirTraspaso({integrantes:quienes,tareas,hoy,
  responsabilidades:responsabilidades.filter(r=>r.estado==="activa"&&vigentes.has(r.persona_a_cargo_id)).map(r=>({id:r.id,titularId:r.titular_id})),
  excluidos:propuestas.filter(p=>p.estado==="declinada"&&fechaFamilia(Date.parse(p.creado_en))>sumarDias(hoy,-DIAS_SIN_SUGERIR)).map(p=>({responsabilidadId:p.responsabilidad_id,paraId:p.para_id}))});
 const participo=yo.participacion==="corresponsable"&&reparto.acordado!==null;
 return {acuerdo:participo?acuerdo:undefined,...armarEquilibrio({cuentaId:cuenta,yo:yo.id,reparto,integrantes,personas:lista,ambitos:orden,responsabilidades,propuestas,traspaso,desde})};
}
