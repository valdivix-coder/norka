export type CodigoErrorVoz="not-allowed"|"service-not-allowed"|"no-speech"|"audio-capture"|"network"|"aborted"|"language-not-supported"|"sin-texto"|"sin-inicio"|"desconocido";
export interface SesionVoz { terminar():void; cancelar():void }
export interface PuertoVoz {
  disponible():boolean;
  iniciar(eventos:{inicio?:()=>void;niveles?:(niveles:readonly number[])=>void;texto:(texto:string)=>void;fin:(texto:string)=>void;error:(texto:string,codigo?:CodigoErrorVoz)=>void}):SesionVoz;
}
export interface PuertoVibracion { corta():void }
