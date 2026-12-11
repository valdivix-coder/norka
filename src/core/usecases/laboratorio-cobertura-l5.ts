// Auditoría de cobertura L5 sobre métricas existentes; sin recogida ni persistencia adicional.
import type { Grupo } from "./laboratorio-aprendizaje";
export function coberturaL5(g:Grupo){
 const dimensiones={gravedad:g.gravedadEvaluada,tiempoInterpretacionRevision:g.tiempos,interacciones:g.interaccionesMedidas,recibo:g.guardadosMedidos,intentos:g.enviosMedidos,confirmaciones:g.confirmacionesMedidas,cierreRevision:g.cierresMedidos};
 const total=g.total;
 if(!Number.isSafeInteger(total)||total<0||Object.values(dimensiones).some(n=>!Number.isSafeInteger(n)||n<0||n>total))throw new Error("COBERTURA_INVALIDA");
 return {total,dimensiones:Object.fromEntries(Object.entries(dimensiones).map(([clave,n])=>[clave,{medidos:n,sinDato:total-n,proporcion:total===0?null:n/total}])),muestraMinima:total>=30,completa:total>0&&Object.values(dimensiones).every(n=>n===total),abandono:null,unToqueFisico:null};
}
