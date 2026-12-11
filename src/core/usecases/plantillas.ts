import {catalogoPlantillas,type TipoPersonaPlantilla} from "../contracts/plantilla";
export type PersonaPlantilla={tipo:TipoPersonaPlantilla;va_al_colegio:boolean;archivada:boolean};
// Los IDs recibidos deben ser los integrantes activos de UNA familia, consultados por el servidor.
export type EleccionTitular={integrantesActivos:readonly string[];autorId:string;modo?:"yo"|"otro"|"sin_titular";paraId?:string|null};
export type CodigoErrorPlantilla="MODO_REQUERIDO"|"PARA_INVALIDO"|"PLANTILLA_INVALIDA"|"TIPO_NO_ADMITIDO"|"FUERA_DE_FAMILIA";
export class ErrorPlantilla extends Error{constructor(public readonly codigo:CodigoErrorPlantilla){super(codigo);this.name="ErrorPlantilla";}}
export function ofrecerPlantillas(persona:PersonaPlantilla){
 return persona.archivada?[]:catalogoPlantillas.plantillas.filter(p=>p.tipos_persona.includes(persona.tipo)&&(!p.requiere_colegio||persona.va_al_colegio));
}
export function resolverTitular({integrantesActivos,autorId,modo,paraId}:EleccionTitular):{titularId:string|null;propuestaPara:string|null}{
 const activos=new Set(integrantesActivos);
 if(!activos.has(autorId))throw new ErrorPlantilla("FUERA_DE_FAMILIA");
 if(activos.size===1)return {titularId:autorId,propuestaPara:null};
 if(!modo||!["yo","otro","sin_titular"].includes(modo))throw new ErrorPlantilla("MODO_REQUERIDO");
 if(modo==="yo")return {titularId:autorId,propuestaPara:null};
 if(modo==="sin_titular")return {titularId:null,propuestaPara:null};
 if(!paraId||paraId===autorId||!activos.has(paraId))throw new ErrorPlantilla("PARA_INVALIDO");
 return {titularId:null,propuestaPara:paraId};
}
export function prepararActivacion(plantillaId:string,persona:PersonaPlantilla,eleccion:EleccionTitular){
 const p=catalogoPlantillas.plantillas.find(p=>p.id===plantillaId);
 if(!p)throw new ErrorPlantilla("PLANTILLA_INVALIDA");
 if(!ofrecerPlantillas(persona).some(p=>p.id===plantillaId))throw new ErrorPlantilla("TIPO_NO_ADMITIDO");
 return {titulo:p.titulo,ambito:p.ambito,recurrencia:p.recurrencia_sugerida?{...p.recurrencia_sugerida,dias:[...p.recurrencia_sugerida.dias]}:null,minutos_estimados:p.minutos_estimados,seguimiento_meses:p.seguimiento_meses,plantilla:p.id,...resolverTitular(eleccion)};
}
