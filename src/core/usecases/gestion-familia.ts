/** Archivo durante treinta días corridos. No inventa una fecha para archivos históricos. */
export function sePuedeRecuperar(fecha:string|null,ahoraMs:number):boolean{
 if(!Number.isFinite(ahoraMs))return false;
 if(fecha===null)return true;
 const desde=Date.parse(fecha);return Number.isFinite(desde)&&desde<=ahoraMs&&ahoraMs-desde<=30*24*60*60*1000;
}
export const erroresGestion=['FUERA_DE_FAMILIA','CONFLICTO_REVISION','ID_EN_USO','PERSONA_INVALIDA','AMBITO_INVALIDO','REQUIERE_PROPUESTA','AMBITO_EN_USO','REGISTRO_AUSENTE','TAREA_CERRADA','PLAZO_OBLIGATORIO','DATOS_INVALIDOS','ARCHIVO_EXPIRADO'] as const;
/** Próxima fecha real: el 29 de febrero no se convierte en una fecha inventada. */
export function diasParaCumple(dia:number,mes:number,hoy:string):number|null{
 const desde=new Date(hoy+'T00:00:00Z');if(!Number.isFinite(desde.getTime()))return null;
 for(let n=0;n<=8;n++){const d=new Date(Date.UTC(desde.getUTCFullYear()+n,mes-1,dia));if(d.getUTCMonth()!==mes-1||d.getUTCDate()!==dia||d<desde)continue;return Math.round((d.getTime()-desde.getTime())/86400000);}
 return null;
}
/** JSONB no conserva el orden de las claves de un objeto; el de los arreglos sí importa. */
export function mismoValor(a:unknown,b:unknown):boolean{
 if(a===b)return true;
 if(Array.isArray(a)||Array.isArray(b))return Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>mismoValor(v,b[i]));
 if(!a||!b||typeof a!=='object'||typeof b!=='object')return false;
 const x=a as Record<string,unknown>,y=b as Record<string,unknown>;
 return Object.keys(x).length===Object.keys(y).length&&Object.keys(x).every(k=>Object.hasOwn(y,k)&&mismoValor(x[k],y[k]));
}
