// Las ocho pruebas. Cada una empieza de cero, con lo que necesita ya preparado.
import {BASE,RESPONSABILIDAD,type Escena,type Quien} from "./servidor";
/** `hasta`: lo que tiene que pasar para mostrar el paso siguiente. Sin `hasta`, es el último. */
type Paso={texto:string;hasta?:string};
export type Prueba={id:string;titulo:string;resumen:string;pregunta:string;escena:Escena;quien:Quien;rutas:Record<Quien,string>;pasos:Paso[]};
const hoy=BASE+"/hoy",equilibrio=BASE+"/equilibrio",avisos=BASE+"/avisos";
export const PRUEBAS:Prueba[]=[
 {id:"reparto",titulo:"Cómo va el reparto",resumen:"Leer Equilibrio y entenderlo",pregunta:"¿Se entiende cómo va el reparto?",escena:"base",quien:"ana",rutas:{ana:equilibrio,pablo:equilibrio},
  pasos:[{texto:"Recorra la pantalla completa. Luego toque «Evaluar»."}]},
 {id:"titular",titulo:"Elegir titular",resumen:"Algo que nadie tiene a cargo",pregunta:"¿Fue fácil elegir titular?",escena:"base",quien:"ana",rutas:{ana:equilibrio+"#fila-"+RESPONSABILIDAD.control,pablo:hoy},
  pasos:[{texto:"En «Control sano», toque «Elegir titular» y elija a alguien.",hasta:"titular"},
   {texto:"Guardado. Si se lo propuso a Pablo, le llegó un aviso. Luego toque «Evaluar»."}]},
 {id:"idea",titulo:"Una idea de remo",resumen:"Proponer un traspaso y responderlo",pregunta:"¿Le servirían estas ideas?",escena:"base",quien:"ana",rutas:{ana:equilibrio,pablo:hoy},
  pasos:[{texto:"En la idea de color lima, toque «Proponer» y espere 5 segundos.",hasta:"ana:proponer"},
   {texto:"A Pablo le llegó un aviso. Tóquelo para ir a su teléfono.",hasta:"ver:pablo"},
   {texto:"Ahora usted es Pablo. Responda como quiera.",hasta:"pablo:responder"},
   {texto:"Toque el aviso que recibió Ana.",hasta:"ver:ana"},
   {texto:"Así se entera Ana. Mire también Equilibrio y luego toque «Evaluar»."}]},
 {id:"responder",titulo:"Responder una propuesta",resumen:"Aceptar, ajustar o declinar",pregunta:"¿Fue fácil responder?",escena:"responder",quien:"pablo",rutas:{ana:avisos,pablo:avisos},
  pasos:[{texto:"Usted es Pablo. Acepte una propuesta y espere 5 segundos.",hasta:"pablo:responder"},
   {texto:"En la otra, toque «Ajustar» y elija un cambio.",hasta:"pablo:responder"},
   {texto:"Toque el aviso que recibió Ana.",hasta:"ver:ana"},
   {texto:"Así se entera Ana. Luego toque «Evaluar»."}]},
 {id:"declinar",titulo:"Cuando alguien declina",resumen:"Que el «no» no genere conflicto",pregunta:"¿Le parece bien cómo trata remo un «no»?",escena:"declinar",quien:"pablo",rutas:{ana:avisos,pablo:avisos},
  pasos:[{texto:"Usted es Pablo. Toque «Declinar» y espere 5 segundos.",hasta:"pablo:responder"},
   {texto:"Toque el aviso que recibió Ana.",hasta:"ver:ana"},
   {texto:"Lea el aviso. Después, en Equilibrio, propóngale otra vez «Control sano» a Pablo.",hasta:"ana:proponer"},
   {texto:"remo no deja insistir por 30 días. Ahora toque «Evaluar»."}]},
 {id:"acordado",titulo:"Cambiar lo acordado",resumen:"Mover la barra y ponerse de acuerdo",pregunta:"¿Fue fácil cambiar lo acordado?",escena:"base",quien:"ana",rutas:{ana:equilibrio+"#acuerdo",pablo:hoy},
  pasos:[{texto:"Toque «Cambiar lo acordado», mueva la barra y proponga.",hasta:"ana:acuerdo"},
   {texto:"Toque el aviso que recibió Pablo.",hasta:"ver:pablo"},
   {texto:"Ahora usted es Pablo. Responda y espere 5 segundos.",hasta:"pablo:acuerdo"},
   {texto:"Toque el aviso que recibió Ana.",hasta:"ver:ana"},
   {texto:"Mire en Equilibrio cómo quedó. Luego toque «Evaluar»."}]},
 {id:"recordatorio",titulo:"Recordatorios",resumen:"Algo que venció y «Cambiar plazo»",pregunta:"¿Fue fácil cambiar la fecha?",escena:"recordatorio",quien:"ana",rutas:{ana:avisos,pablo:hoy},
  pasos:[{texto:"Algo ya venció. Toque «Cambiar plazo» y elija otra fecha.",hasta:"ana:plazo"},
   {texto:"Quedó con otra fecha y salió de la campana. Ahora toque «Evaluar»."}]},
 {id:"plantilla",titulo:"Repartir algo nuevo",resumen:"remo sugiere quién podría tomarlo",pregunta:"¿Se entiende por qué remo marca a alguien?",escena:"base",quien:"ana",rutas:{ana:BASE+"/plantillas",pablo:hoy},
  pasos:[{texto:"Toque «Activar» en algo de Emilia, mire a quién marca remo y elija.",hasta:"plantilla"},
   {texto:"Quedó activada. Ahora toque «Evaluar»."}]},
];
/** Traduce lo que hizo el teléfono a los nombres que usan los pasos. */
export function hecho(quien:Quien,que:string,args:unknown[]):string[]{
 const cambio=(args[2] as {cambio?:{accion?:string}}|undefined)?.cambio?.accion;
 switch(que){
  case "proponerObjetoAccion":return [quien+":proponer","titular"];
  case "editarFamiliaAccion":return ["titular"];
  case "responderPropuestaAccion":return [quien+":responder"];
  case "proponerAcuerdoAccion":case "responderAcuerdoAccion":return [quien+":acuerdo"];
  case "activarPlantillaAccion":return ["plantilla"];
  case "cambiarTareaAccion":return cambio==="cambiar_plazo"||cambio==="posponer"?[quien+":plazo"]:[];
  default:return [];
 }
}
