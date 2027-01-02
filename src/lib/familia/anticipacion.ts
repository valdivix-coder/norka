import {revisarAnticipacion,type Sugerencia} from "@/core/usecases/anticipacion";
import {pasosDelPlan,textosSugerencia,type PasoPlan} from "@/core/usecases/plan-anticipacion";
import {fechaFamilia} from "@/core/usecases/recurrencia";
import {ayudasEnPantalla,type Ayuda,type DatosAyudas} from "@/core/usecases/ayudas";
import {leerAnticipacion} from "@/data/anticipacion-supabase";
import {leerAyudas} from "@/data/ayudas-supabase";
import {configuracion,reloj} from "@/lib/entrada/servidor";
import {titularSugeridoDeFamilia} from "./titular-sugerido";

// 5.4 · «Se viene» en Hoy. Se calcula al abrir, sin escribir nada: la fila se guarda cuando alguien responde.
export type SugerenciaEnPantalla=Pick<Sugerencia,"regla"|"objetoTipo"|"objetoId"|"anio">&{titulo:string;texto:string;
 pasos:Pick<PasoPlan,"id"|"titulo"|"plazo">[];
 /** Solo las vacaciones de invierno preguntan también el último día. */
 conFin:boolean;
 /** Quienes pueden llevar el plan: nunca quien cumple años. */
 integrantes:{id:string;nombre:string}[];titular:string};
/** 5.7 · Una ayuda del día a día. Lo que se elige depende de su regla; `dia` es el de la última vez (R6). */
export type AyudaEnPantalla=Pick<Ayuda,"regla"|"objetoTipo"|"objetoId"|"titulo"|"texto">&{integrantes:{id:string;nombre:string}[];dia:string|null};
export type SeVieneEnPantalla={hoy:string;cuentaId:string;yo:string;sugerencias:SugerenciaEnPantalla[];ayudas:AyudaEnPantalla[]};
const ayudasDe=(d:DatosAyudas|null,hoy:string):AyudaEnPantalla[]=>d?ayudasEnPantalla(d,hoy).map(({regla,objetoTipo,objetoId,titulo,texto})=>({regla,objetoTipo,objetoId,titulo,texto,
 integrantes:regla==="R7"||regla==="R8"?d.integrantes.map(({id,nombre})=>({id,nombre})):[],dia:d.repetidas.find(x=>regla==="R6"&&x.id===objetoId)?.ultima??null})):[];

export async function seVieneDeFamilia(familiaId:string,cuentaId:string):Promise<SeVieneEnPantalla>{
 const {url,claveServicio}=configuracion(),c={url,claveServicio,familiaId,cuentaId};
 // Si las ayudas no se pueden leer, «Se viene» sigue igual.
 const [d,ayudas]=await Promise.all([leerAnticipacion(c),leerAyudas(c).catch(()=>null)]);
 const hoy=fechaFamilia(reloj.ahoraMs()),suyas=revisarAnticipacion(d,d.guardadas,reloj).vigentes.filter(s=>s.ocultaA!==d.yo);
 const sugerido=suyas.some(s=>s.objetoTipo==="fecha_clave")?await titularSugeridoDeFamilia(cuentaId,familiaId):null;
 return {hoy,cuentaId,yo:d.yo,ayudas:ayudasDe(ayudas,hoy),sugerencias:suyas.flatMap(s=>{
  const t=textosSugerencia(s,d),f=d.fechas.find(x=>x.id===s.objetoId),pasos=pasosDelPlan(s,d,hoy);
  if(!t||(s.objetoTipo==="fecha_clave"&&!pasos.length))return [];
  const integrantes=d.integrantes.filter(i=>i.id!==s.ocultaA).map(({id,nombre})=>({id,nombre}));
  return [{regla:s.regla,objetoTipo:s.objetoTipo,objetoId:s.objetoId,anio:s.anio,titulo:t.titulo,texto:t.texto,pasos:pasos.map(({id,titulo,plazo})=>({id,titulo,plazo})),
   conFin:f?.clave==="vacaciones_de_invierno",integrantes,titular:integrantes.find(i=>i.id===sugerido)?.id??d.yo}];
 })};
}
