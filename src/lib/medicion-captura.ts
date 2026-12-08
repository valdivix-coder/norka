// Marcas relativas al mismo performance.timeOrigin, en milisegundos.
export type MarcasCaptura = {
 inicio:number; capturar:number; primeraTecla?:number; ultimaTecla?:number;
 guardar:number; recibo:number; origen:"texto"|"voz";
};
export function medirCaptura(m:MarcasCaptura) {
 const marcas=[m.inicio,m.capturar,m.primeraTecla??m.capturar,m.ultimaTecla??m.primeraTecla??m.capturar,m.guardar,m.recibo];
 if(marcas.some((n,i)=>!Number.isFinite(n)||n<0||(i>0&&n<marcas[i-1])))return null;
 if(m.origen==="voz")return {origen:"voz" as const,total:m.recibo-m.capturar};
 const escritura=(m.ultimaTecla??m.primeraTecla??m.capturar)-(m.primeraTecla??m.capturar);
 const total=m.recibo-m.inicio;
 return {origen:"texto" as const,total,app:total-escritura,escritura};
}
