import {DIAS_AHORA_NO,MAXIMO_AHORA_NO} from "./anticipacion";
import {diasSemana,type Recurrencia} from "../contracts/recurrencia";
import {sumarDias} from "./recurrencia";

// 5.7 · Ayudas del día a día: reglas R5, R6, R7, R8, R9, R12 y R13 (§6.9). Función pura, sin IA. No agregar reglas.
export type ReglaAyuda="R5"|"R6"|"R7"|"R8"|"R9"|"R12"|"R13";
export type ObjetoAyuda="ficha_de_pago"|"tarea"|"responsabilidad"|"persona_a_cargo"|"integrante";
export type PagoAyuda={monto:number;fecha:string;plazo:string|null;marcadoPor:string};
export type DatosAyudas={yo:string;familiaCreada:string;
 integrantes:readonly {id:string;nombre:string;creada:string;sinCumple:boolean}[];
 personas:readonly {id:string;nombre:string;creada:string;sinCumple:boolean;responsabilidades:number}[];
 /** Pagos del más nuevo al más antiguo. `responsabilidad`: la del último pago, solo si no se repite. */
 fichas:readonly {id:string;nombre:string;revision:number;montoHabitual:number|null;pagos:readonly PagoAyuda[];responsabilidad:{id:string;revision:number}|null}[];
 repetidas:readonly {id:string;titulo:string;veces:number;ultima:string;ejecutorId:string|null;personaId:string;ambitoId:string;minutos:number|null}[];
 sinTitular:readonly {id:string;titulo:string;revision:number;desde:string}[];
 movidas:readonly {id:string;titulo:string;revision:number;veces:number;ejecutorId:string|null;plazoHora:string|null}[];
 guardadas:readonly AyudaGuardada[]};
export type AyudaGuardada={regla:ReglaAyuda;objetoId:string;anio:number|null;estado:"nueva"|"aceptada"|"aplazada"|"descartada";mostrarDesde:string;vecesAplazada:number};
export type Ayuda={regla:ReglaAyuda;objetoTipo:ObjetoAyuda;objetoId:string;
 /** Año en curso. Nulo en R12 y R13: se ofrecen una sola vez por persona. */
 anio:number|null;titulo:string;texto:string;motivo:string};

export const DIAS_SIN_TITULAR=3,DIAS_SIN_CUMPLE=7;
const pesos=(n:number)=>"$ "+String(n).replace(/\B(?=(\d{3})+$)/g,".");
const mes=(f:string)=>Number(f.slice(0,4))*12+Number(f.slice(5,7));
/** Dos meses seguidos con pago, y el último es de este mes o del anterior. */
function dosMesesSeguidos(pagos:readonly PagoAyuda[],hoy:string):boolean{
 const meses=pagos.map(p=>mes(p.fecha)),ultimo=Math.max(...meses);
 return ultimo>=mes(hoy)-1&&meses.includes(ultimo-1);
}
/** El mismo monto en los dos últimos pagos, distinto al habitual. Una cuenta que cambia todos los meses no entra. */
export function montoNuevo(f:DatosAyudas["fichas"][number]):number|null{
 const [a,b]=f.pagos;
 return a&&b&&f.montoHabitual!==null&&a.monto===b.monto&&a.monto!==f.montoHabitual?a.monto:null;
}

/** Todo lo que cumple una regla hoy, para quien mira. */
export function ayudasDelDia(d:DatosAyudas,hoy:string):Ayuda[]{
 const anio=Number(hoy.slice(0,4)),salida:Ayuda[]=[],mia=(quien:string|null)=>quien===null||quien===d.yo;
 for(const t of d.movidas)if(t.veces>=3&&mia(t.ejecutorId))salida.push({regla:"R8",objetoTipo:"tarea",objetoId:t.id,anio,titulo:t.titulo,
  texto:`${t.titulo} se ha movido ${t.veces} veces. ¿Qué hacemos?`,motivo:`Porque se pospuso ${t.veces} veces`});
 for(const r of d.sinTitular)if(sumarDias(r.desde,DIAS_SIN_TITULAR)<=hoy)salida.push({regla:"R7",objetoTipo:"responsabilidad",objetoId:r.id,anio,titulo:r.titulo,
  texto:`${r.titulo} no tiene quién la lleve.`,motivo:"Porque lleva 3 días sin titular"});
 for(const f of d.fichas)if(f.responsabilidad&&f.pagos[0]?.marcadoPor===d.yo&&dosMesesSeguidos(f.pagos,hoy))salida.push({regla:"R5",objetoTipo:"ficha_de_pago",objetoId:f.id,anio,titulo:f.nombre,
  texto:`Has pagado ${f.nombre} dos meses seguidos. ¿Lo dejo mensual?`,motivo:"Porque hay pagos en dos meses seguidos"});
 for(const f of d.fichas){
  const monto=montoNuevo(f);
  if(monto!==null)salida.push({regla:"R9",objetoTipo:"ficha_de_pago",objetoId:f.id,anio,titulo:f.nombre,
   texto:`${f.nombre} ya no cuesta lo mismo. ¿Actualizo el monto a ${pesos(monto)}?`,motivo:"Porque los dos últimos pagos fueron por otro monto"});
 }
 for(const t of d.repetidas)if(t.veces>=3&&mia(t.ejecutorId))salida.push({regla:"R6",objetoTipo:"tarea",objetoId:t.id,anio,titulo:t.titulo,
  texto:`${t.titulo} se ha repetido ${t.veces} veces. ¿La dejo fija?`,motivo:`Porque se hizo ${t.veces} veces en 30 días`});
 for(const p of d.personas)if(p.creada>d.familiaCreada&&p.responsabilidades===0)salida.push({regla:"R12",objetoTipo:"persona_a_cargo",objetoId:p.id,anio:null,titulo:p.nombre,
  texto:`Estas son las responsabilidades habituales para ${p.nombre}.`,motivo:`Porque ${p.nombre} se sumó a la familia`});
 for(const [lista,objetoTipo] of [[d.personas,"persona_a_cargo"],[d.integrantes,"integrante"]] as const)
  for(const p of lista)if(p.sinCumple&&sumarDias(p.creada,DIAS_SIN_CUMPLE)<=hoy)salida.push({regla:"R13",objetoTipo,objetoId:p.id,anio:null,titulo:`Cumpleaños de ${p.nombre}`,
   texto:`Si me dices el cumpleaños de ${p.nombre}, me adelanto.`,motivo:"Porque falta su día y su mes"});
 return salida;
}

const mismaQue=(a:Pick<Ayuda,"regla"|"objetoId"|"anio">)=>(g:AyudaGuardada)=>g.regla===a.regla&&g.objetoId===a.objetoId&&g.anio===a.anio;
export const ayudaGuardada=(d:DatosAyudas,a:Ayuda)=>d.guardadas.find(mismaQue(a));
/** Las que siguen vivas: sin responder, o aplazadas que ya vuelven. */
export function ayudasVigentes(d:DatosAyudas,hoy:string):Ayuda[]{
 return ayudasDelDia(d,hoy).filter(a=>{const g=ayudaGuardada(d,a);return !g||g.estado==="nueva"||(g.estado==="aplazada"&&g.mostrarDesde<=hoy);});
}
/** Una por regla a la vez: diez responsabilidades sin titular no llenan la pantalla. Al resolver una, aparece la que sigue. */
export function ayudasEnPantalla(d:DatosAyudas,hoy:string):Ayuda[]{
 const vistas=new Set<ReglaAyuda>();
 return ayudasVigentes(d,hoy).filter(a=>!vistas.has(a.regla)&&vistas.add(a.regla));
}
/** «Ahora no»: vuelve en 3 días, dos veces como máximo; a la tercera se descarta sola. */
export function aplazarAyuda(veces:number,hoy:string):{estado:"aplazada"|"descartada";mostrarDesde:string;veces:number}{
 return veces>=MAXIMO_AHORA_NO?{estado:"descartada",mostrarDesde:hoy,veces}:{estado:"aplazada",mostrarDesde:sumarDias(hoy,DIAS_AHORA_NO),veces:veces+1};
}

const diaIso=(f:string)=>(new Date(f+"T00:00:00Z").getUTCDay()+6)%7;
export type Repeticion="dia"|"semana"|"mes";
/** Desde el día siguiente a `hoy`: lo que ya se hizo no se vuelve a crear. */
export function recurrenciaDe(cada:Repeticion,referencia:string,hoy:string):Recurrencia{
 return {tipo:cada==="dia"?"diaria":cada==="semana"?"semanal":"mensual",cada:1,dias:cada==="semana"?[diasSemana[diaIso(referencia)]]:[],
  dia_mes:cada==="mes"?Number(referencia.slice(8)):null,mes:null,inicio:sumarDias(hoy,1)};
}
/** R5: el mismo día del último plazo, sin repetir el mes que ya se pagó. */
export function mensualDesde(pago:PagoAyuda):Recurrencia{
 const plazo=pago.plazo??pago.fecha;
 return recurrenciaDe("mes",plazo,plazo>pago.fecha?plazo:pago.fecha);
}
