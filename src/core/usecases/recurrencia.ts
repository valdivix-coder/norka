import {diasSemana,esquemaRecurrencia,type Recurrencia} from "../contracts/recurrencia";

// Núcleo de 3.2 (§6.7 y §9.2.15). Calendario civil puro: fechas «AAAA-MM-DD», sin zona implícita.
// La función SQL public.es_ocurrencia (0011) replica este predicado; el vector compartido
// tests/arnes/casos-recurrencia.json obliga a que ambos respondan igual.
export const HORIZONTE_DIAS=14;
export const ZONA_FAMILIA="America/Santiago";

export type EstadoRecurrencia=
 |{estado:"completa";recurrencia:Recurrencia}
 |{estado:"incompleta";motivo:"sin_dias"|"sin_dia_mes"|"sin_fecha_anual"}
 |{estado:"invalida"};

const MS_DIA=86_400_000;
function aDia(fecha:string):number{
 const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
 if(!m)throw new Error("FECHA_INVALIDA");
 const [a,mes,d]=[Number(m[1]),Number(m[2]),Number(m[3])];
 const ms=Date.UTC(a,mes-1,d);
 const v=new Date(ms);
 if(v.getUTCFullYear()!==a||v.getUTCMonth()!==mes-1||v.getUTCDate()!==d)throw new Error("FECHA_INVALIDA");
 return ms/MS_DIA;
}
function aFecha(dia:number):string{return new Date(dia*MS_DIA).toISOString().slice(0,10);}
export function sumarDias(fecha:string,n:number):string{return aFecha(aDia(fecha)+n);}
function partes(fecha:string){return {a:Number(fecha.slice(0,4)),m:Number(fecha.slice(5,7)),d:Number(fecha.slice(8,10))};}
function ultimoDia(a:number,m:number){return new Date(Date.UTC(a,m,0)).getUTCDate();}
// 1 = lunes … 7 = domingo (ISO), igual que extract(isodow) en PostgreSQL.
function diaIso(fecha:string){const w=new Date(aDia(fecha)*MS_DIA).getUTCDay();return w===0?7:w;}
const modulo=(n:number,k:number)=>((n%k)+k)%k;

// Crear el formato cuesta mucho más que usarlo, y Equilibrio lo usa miles de veces.
const formatoFamilia=new Intl.DateTimeFormat("en-CA",{timeZone:ZONA_FAMILIA,year:"numeric",month:"2-digit",day:"2-digit"});
/** Fecha civil en America/Santiago para un instante dado por el puerto Reloj. */
export const fechaFamilia=(ms:number):string=>formatoFamilia.format(new Date(ms));

/** Clasifica sin inventar: si falta el día, la recurrencia queda incompleta y no genera tareas. */
export function clasificarRecurrencia(valor:unknown):EstadoRecurrencia{
 const r=esquemaRecurrencia.safeParse(valor);
 if(!r.success)return {estado:"invalida"};
 const x=r.data;
 if(x.inicio!==null){try{aDia(x.inicio);}catch{return {estado:"invalida"};}}
 if(x.tipo==="semanal"&&x.dias.length===0)return {estado:"incompleta",motivo:"sin_dias"};
 if(x.tipo==="mensual"&&x.dia_mes===null)return {estado:"incompleta",motivo:"sin_dia_mes"};
 if(x.tipo==="anual"&&(x.dia_mes===null||x.mes===null))return {estado:"incompleta",motivo:"sin_fecha_anual"};
 return {estado:"completa",recurrencia:x};
}

/** ¿La fecha es una ocurrencia? `ancla` es recurrencia.inicio o, si falta, el día de creación. */
export function esOcurrencia(r:Recurrencia,ancla:string,fecha:string):boolean{
 const inicio=r.inicio??ancla;
 const dif=aDia(fecha)-aDia(inicio);
 if(dif<0)return false;
 const f=partes(fecha),i=partes(inicio);
 switch(r.tipo){
  case "diaria":case "cada_n":return modulo(dif,r.cada)===0;
  case "semanal":{
   if(!r.dias.some(d=>diasSemana.indexOf(d)+1===diaIso(fecha)))return false;
   const semana=(aDia(fecha)-(diaIso(fecha)-1)-(aDia(inicio)-(diaIso(inicio)-1)))/7;
   return modulo(semana,r.cada)===0;
  }
  case "mensual":{
   if(r.dia_mes===null)return false;
   const meses=(f.a*12+f.m)-(i.a*12+i.m);
   return modulo(meses,r.cada)===0&&f.d===Math.min(r.dia_mes,ultimoDia(f.a,f.m));
  }
  case "anual":{
   if(r.dia_mes===null||r.mes===null)return false;
   return f.m===r.mes&&modulo(f.a-i.a,r.cada)===0&&f.d===Math.min(r.dia_mes,ultimoDia(f.a,f.m));
  }
 }
}

/** Ocurrencias en [hoy, hoy+13]: la ventana de 14 días de §6.7. */
export function ocurrenciasEnVentana(valor:unknown,ancla:string,hoy:string,dias=HORIZONTE_DIAS):string[]{
 const c=clasificarRecurrencia(valor);
 if(c.estado!=="completa")return [];
 const fechas:string[]=[];
 for(let k=0;k<dias;k++){const f=sumarDias(hoy,k);if(esOcurrencia(c.recurrencia,ancla,f))fechas.push(f);}
 return fechas;
}

export type ResponsabilidadRecurrente={id:string;estado:"activa"|"pausada"|"archivada";recurrencia:unknown;ancla:string};
export type OcurrenciaPlanificada={responsabilidad_id:string;ocurrencia:string};

/** Plan idempotente: solo ocurrencias que aún no existen. Repetirlo el mismo día no agrega nada. */
export function planificarOcurrencias(rs:readonly ResponsabilidadRecurrente[],existentes:ReadonlySet<string>,hoy:string):OcurrenciaPlanificada[]{
 const plan:OcurrenciaPlanificada[]=[];
 for(const r of rs){
  if(r.estado!=="activa")continue;
  for(const o of ocurrenciasEnVentana(r.recurrencia,r.ancla,hoy)){
   const clave=r.id+"|"+o;
   if(!existentes.has(clave))plan.push({responsabilidad_id:r.id,ocurrencia:o});
  }
 }
 return plan;
}
