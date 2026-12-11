// Preflight de custodia L6. No lee datos, no llama al modelo y no abre referencias.
// Verifica estructura de huellas; no demuestra independencia humana ni autenticidad.
const hash=/^[0-9a-f]{64}$/;
export type CompromisoL6={id:string;entradaSha256:string;referenciaSha256:string};
export function comprobarCustodiaL6(casos:readonly CompromisoL6[],huellasDesarrollo:readonly string[]){
 if(!Array.isArray(casos)||casos.length===0||!Array.isArray(huellasDesarrollo)||huellasDesarrollo.some(h=>!hash.test(h)))throw new Error("MANIFIESTO_INVALIDO");
 const ids=new Set<string>(),entradas=new Set<string>(),desarrollo=new Set(huellasDesarrollo);
 for(const c of casos){
  if(!c||typeof c.id!=="string"||!/^L6-[A-Z0-9]{8,32}$/.test(c.id)||!hash.test(c.entradaSha256)||!hash.test(c.referenciaSha256))throw new Error("COMPROMISO_INVALIDO");
  if(ids.has(c.id)||entradas.has(c.entradaSha256))throw new Error("CASO_DUPLICADO");
  if(desarrollo.has(c.entradaSha256))throw new Error("SOLAPAMIENTO_DESARROLLO");
  ids.add(c.id);entradas.add(c.entradaSha256);
 }
 return {casos:casos.length,huellasDesarrollo:desarrollo.size};
}
