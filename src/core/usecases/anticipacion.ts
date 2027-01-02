import type {Reloj} from "../ports/reloj";
import {fechaDeRegla,fechaFija,type ReglaFecha} from "./fechas-clave";
import {fechaFamilia,sumarDias} from "./recurrencia";

// 5.3 · Motor de anticipación, reglas R1, R2 y R3 (prompt maestro §6.9). Función pura, sin IA. No agregar reglas.
type Cumple={id:string;cumpleDia:number|null;cumpleMes:number|null};
export type FechaClave={id:string;tipo:"cumpleanos"|"celebracion"|"periodo_escolar"|"propia";clave:string|null;personaId:string|null;integranteId:string|null;
 regla:ReglaFecha|null;fechaInicio:string|null;activa:boolean;guionId:string|null};
/** Solo lo vigente: personas sin archivar e integrantes activos. */
export type DatosAnticipacion={fechas:readonly FechaClave[];guiones:readonly {id:string;aparece:number}[];
 personas:readonly (Cumple&{vaAlColegio:boolean})[];integrantes:readonly Cumple[]};
export type Sugerencia={regla:"R1"|"R2"|"R3";objetoTipo:"fecha_clave"|"pregunta_fecha";objetoId:string;
 /** Año de la fecha clave, no del día en que aparece. */
 anio:number;
 /** Fecha clave; en una pregunta todavía no existe. */
 fecha:string|null;
 /** A quien cumple años no se le muestra. */
 ocultaA:string|null};
export type Guardada=Pick<Sugerencia,"regla"|"objetoTipo"|"objetoId"|"anio">&{estado:"nueva"|"aceptada"|"aplazada"|"descartada";mostrarDesde:string;vecesAplazada:number};

/** Día en que remo pregunta por cada período escolar. */
const PREGUNTAS:Readonly<Record<string,string>>={inicio_de_clases:"01-15",vacaciones_de_invierno:"05-15",vacaciones_de_verano:"10-15"};
/** Una pregunta sin responder se retira sola: preguntar en abril qué día entran a clases no sirve. */
export const DIAS_PREGUNTA=45;
export const DIAS_AHORA_NO=3,MAXIMO_AHORA_NO=2,MAXIMO_A_LA_VISTA=3;

/** La fecha clave en un año dado. Nulo si falta el cumpleaños o la familia no la ha dicho. */
export const fechaEnAnio=(f:FechaClave,quien:Cumple|undefined,a:number):string|null=>f.tipo==="cumpleanos"?(quien?.cumpleDia&&quien.cumpleMes?fechaFija(a,quien.cumpleMes,quien.cumpleDia):null)
 :f.regla&&f.regla.tipo!=="ingresada"?fechaDeRegla(f.regla,a):f.fechaInicio?.startsWith(String(a))?f.fechaInicio:null;

/** Lo que corresponde sugerir hoy, de la fecha más cercana a la más lejana. Desde el día en que aparece hasta el día anterior a la fecha. */
export function sugerenciasDelDia(d:DatosAnticipacion,hoy:string):Sugerencia[]{
 const anio=Number(hoy.slice(0,4)),aparece=new Map(d.guiones.map(g=>[g.id,g.aparece])),salida:Sugerencia[]=[];
 const personas=new Map(d.personas.map(p=>[p.id,p])),integrantes=new Map(d.integrantes.map(i=>[i.id,i])),colegio=d.personas.some(p=>p.vaAlColegio);
 for(const f of d.fechas){
  if(!f.activa||(f.tipo==="periodo_escolar"&&!colegio))continue;
  const regla=f.tipo==="cumpleanos"?"R1":f.tipo==="periodo_escolar"?"R3":"R2",pregunta=f.tipo==="periodo_escolar"&&f.clave?PREGUNTAS[f.clave]:undefined;
  if(pregunta&&f.fechaInicio?.slice(0,4)!==String(anio)){
   const desde=`${anio}-${pregunta}`;
   if(desde<=hoy&&hoy<sumarDias(desde,DIAS_PREGUNTA))salida.push({regla,objetoTipo:"pregunta_fecha",objetoId:f.id,anio,fecha:null,ocultaA:null});
  }
  const dias=f.guionId?aparece.get(f.guionId):undefined;
  if(dias===undefined)continue;
  const quien=f.personaId?personas.get(f.personaId):f.integranteId?integrantes.get(f.integranteId):undefined;
  for(const a of [anio,anio+1]){
   const fecha=fechaEnAnio(f,quien,a);
   if(fecha&&hoy<fecha&&sumarDias(fecha,-dias)<=hoy)salida.push({regla,objetoTipo:"fecha_clave",objetoId:f.id,anio:a,fecha,ocultaA:f.integranteId});
  }
 }
 return salida.sort((a,b)=>(a.fecha??hoy).localeCompare(b.fecha??hoy));
}

const clave=(s:Pick<Sugerencia,"regla"|"objetoTipo"|"objetoId"|"anio">)=>[s.regla,s.objetoTipo,s.objetoId,s.anio].join("|");
/** Cruza lo que corresponde hoy con lo ya guardado: qué crear y qué sigue a la vista. */
export function revisarAnticipacion(d:DatosAnticipacion,guardadas:readonly Guardada[],reloj:Reloj):{nuevas:Sugerencia[];vigentes:Sugerencia[]}{
 const hoy=fechaFamilia(reloj.ahoraMs()),previas=new Map(guardadas.map(g=>[clave(g),g])),nuevas:Sugerencia[]=[],vigentes:Sugerencia[]=[];
 for(const s of sugerenciasDelDia(d,hoy)){
  const g=previas.get(clave(s));
  if(!g)nuevas.push(s);
  if(!g||g.estado==="nueva"||(g.estado==="aplazada"&&g.mostrarDesde<=hoy))vigentes.push(s);
 }
 return {nuevas,vigentes};
}

/** Las de un integrante: nunca la de su propio cumpleaños. El resto queda tras «Ver todas». */
export function seViene(vigentes:readonly Sugerencia[],integranteId:string):{aLaVista:Sugerencia[];resto:number}{
 const suyas=vigentes.filter(s=>s.ocultaA!==integranteId);
 return {aLaVista:suyas.slice(0,MAXIMO_A_LA_VISTA),resto:Math.max(0,suyas.length-MAXIMO_A_LA_VISTA)};
}

/** ¿Queda algo que mostrar en «Se viene», con sus ayudas? */
export const haySeViene=(d?:{sugerencias:readonly unknown[];ayudas:readonly unknown[]})=>!!d&&d.sugerencias.length+d.ayudas.length>0;

/** «Ahora no»: vuelve en 3 días, dos veces como máximo; a la tercera se descarta sola. */
export function ahoraNo<T extends Guardada>(g:T,hoy:string):T{
 return g.vecesAplazada>=MAXIMO_AHORA_NO?{...g,estado:"descartada"}:{...g,estado:"aplazada",vecesAplazada:g.vecesAplazada+1,mostrarDesde:sumarDias(hoy,DIAS_AHORA_NO)};
}
