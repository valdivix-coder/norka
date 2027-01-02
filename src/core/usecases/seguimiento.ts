// 5.6 · R4 «¿Cuándo toca la próxima?» (§6.9). Función pura. Nunca dice cada cuánto corresponde: solo marca lo que la familia ya guardó.
export const DIAS_PEDIR_HORA=14;
const OPCIONES=[1,3,6,12];
/** Mismo día, N meses después; si ese mes no lo tiene, su último día. */
export function sumarMeses(fecha:string,meses:number):string{
 const [a,m,d]=fecha.split("-").map(Number),primero=new Date(Date.UTC(a,m-1+meses,1)),y=primero.getUTCFullYear(),n=primero.getUTCMonth();
 return new Date(Date.UTC(y,n,Math.min(d,new Date(Date.UTC(y,n+1,0)).getUTCDate()))).toISOString().slice(0,10);
}
/** El valor guardado va primero y marcado; después, las opciones de siempre sin repetirlo. */
export function opcionesProxima(guardado:number|null,hoy:string):{meses:number;fecha:string;marcada:boolean}[]{
 const meses=guardado?[guardado,...OPCIONES.filter(x=>x!==guardado)]:OPCIONES;
 return meses.map(m=>({meses:m,fecha:sumarMeses(hoy,m),marcada:m===guardado}));
}
