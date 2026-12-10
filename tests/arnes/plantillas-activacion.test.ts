import {describe,it,expect} from "vitest";
import {ofrecerPlantillas,resolverTitular,prepararActivacion,ErrorPlantilla,type PersonaPlantilla} from "../../src/core/usecases/plantillas";
import {catalogoPlantillas} from "../../src/core/contracts/plantilla";
const hogar:PersonaPlantilla={tipo:"hogar",va_al_colegio:false,archivada:false};
const varios={integrantesActivos:["a","b"],autorId:"a"};
function error(fn:()=>unknown,codigo:string){try{fn();throw new Error("NO_RECHAZADO");}catch(e){expect(e).toBeInstanceOf(ErrorPlantilla);expect((e as ErrorPlantilla).codigo).toBe(codigo);}}
describe("Oferta y activación pura de plantillas",()=>{
 it.each(["hogar","mascota","adulto_dependiente","hija_hijo"] as const)("ofrece solo el tipo %s y el colegio declarado",tipo=>{
  const p={...hogar,tipo};
  expect(ofrecerPlantillas(p).every(x=>x.tipos_persona.includes(tipo)&&!x.requiere_colegio)).toBe(true);
  expect(ofrecerPlantillas({...p,va_al_colegio:true})).toEqual(catalogoPlantillas.plantillas.filter(x=>x.tipos_persona.includes(tipo)));
  expect(ofrecerPlantillas({...p,archivada:true})).toEqual([]);
 });
 it("no pregunta al integrante único y no permite elegir a otro",()=>{
  for(const modo of [undefined,"yo","otro","sin_titular"] as const)expect(resolverTitular({integrantesActivos:["a"],autorId:"a",modo,paraId:"ajeno"})).toEqual({titularId:"a",propuestaPara:null});
 });
 it("con varios distingue yo, propuesta a otro y sin titular",()=>{
  expect(resolverTitular({...varios,modo:"yo"})).toEqual({titularId:"a",propuestaPara:null});
  expect(resolverTitular({...varios,modo:"otro",paraId:"b"})).toEqual({titularId:null,propuestaPara:"b"});
  expect(resolverTitular({...varios,modo:"sin_titular"})).toEqual({titularId:null,propuestaPara:null});
 });
 it("rechaza modo ausente, destinatarios inválidos y autor fuera del conjunto activo",()=>{
  error(()=>resolverTitular(varios),"MODO_REQUERIDO");
  for(const paraId of [undefined,null,"a","ajeno"])error(()=>resolverTitular({...varios,modo:"otro",paraId}),"PARA_INVALIDO");
  error(()=>resolverTitular({...varios,autorId:"ajeno"}),"FUERA_DE_FAMILIA");
 });
 it("rechaza plantilla inexistente, tipo, colegio o persona archivada",()=>{
  error(()=>prepararActivacion("inexistente",hogar,{...varios,modo:"yo"}),"PLANTILLA_INVALIDA");
  error(()=>prepararActivacion("salud.dentista",hogar,{...varios,modo:"yo"}),"TIPO_NO_ADMITIDO");
  const escolar=catalogoPlantillas.plantillas.find(p=>p.requiere_colegio)!;
  error(()=>prepararActivacion(escolar.id,{...hogar,tipo:"hija_hijo"},{...varios,modo:"yo"}),"TIPO_NO_ADMITIDO");
  const p=ofrecerPlantillas(hogar)[0];error(()=>prepararActivacion(p.id,{...hogar,archivada:true},{...varios,modo:"yo"}),"TIPO_NO_ADMITIDO");
 });
 it("copia valores, conserva incompletitud intencionada y no muta el catálogo",()=>{
  const antes=JSON.stringify(catalogoPlantillas);
  for(const p of ofrecerPlantillas(hogar)){
   const r=prepararActivacion(p.id,hogar,{...varios,modo:"otro",paraId:"b"});
   expect(r).toEqual({titulo:p.titulo,ambito:p.ambito,recurrencia:p.recurrencia_sugerida,minutos_estimados:p.minutos_estimados,seguimiento_meses:p.seguimiento_meses,plantilla:p.id,titularId:null,propuestaPara:"b"});
   r.recurrencia?.dias.push("lunes");
  }
  expect(JSON.stringify(catalogoPlantillas)).toBe(antes);
 });
});
