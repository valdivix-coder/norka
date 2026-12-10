import type {Plantilla} from "../contracts/plantilla";
export type DatosActivacionPlantilla={
 responsabilidadId:string;personaId:string;plantilla:string;titulo:string;ambito:string;
 recurrencia:Plantilla["recurrencia_sugerida"];minutos_estimados:number;seguimiento_meses:number|null;
 modo:"yo"|"otro"|"sin_titular";paraId:string|null;
};
export type ResultadoActivacionPlantilla={
 estado:"activada"|"duplicada";responsabilidad_id:string;titular_id:string|null;propuesta_id:string|null;
};
export interface AlmacenPlantillas{activar(datos:DatosActivacionPlantilla):Promise<ResultadoActivacionPlantilla>;}
export const erroresActivacionPlantilla=["FUERA_DE_FAMILIA","PERSONA_INVALIDA","AMBITO_INVALIDO","DATOS_INVALIDOS","ID_EN_USO","MODO_REQUERIDO","PARA_INVALIDO","PLANTILLA_INVALIDA","TIPO_NO_ADMITIDO","NO_GUARDADA","RESPUESTA_INVALIDA"] as const;
export type CodigoErrorActivacionPlantilla=typeof erroresActivacionPlantilla[number];
export class ErrorActivacionPlantilla extends Error{
 constructor(public readonly codigo:CodigoErrorActivacionPlantilla){super(codigo);this.name="ErrorActivacionPlantilla";}
}
