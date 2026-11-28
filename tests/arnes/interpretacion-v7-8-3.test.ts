import {test,expect} from "vitest";
import {analizar783,esCondicion783,rol783,autonomo783,negada783,hecha783,conjuntas783} from "../../src/core/usecases/analizador-v7-8-3";
import {debeOmitirIAV3} from "../../src/core/usecases/prefiltro-ia-v7-8-3";
const tarea=(titulo:string,persona_a_cargo:string|null=null)=>({tipo:"tarea" as const,titulo,persona_a_cargo,ambito:"Compras",dirigida_a:null});
test("homonyms as common nouns do not acquire a beneficiary; literal personal role anchors them",()=>{
 for(const [nombre,objeto] of [["Luna","una luna de papel"],["Miel","miel para el té"],["Rosa","una rosa roja"]]){
  expect(rol783(tarea("Comprar "+objeto,nombre),"Comprar "+objeto,[nombre],nombre)).toBe(false);
  expect(rol783(tarea("Comprar alimento para "+nombre,nombre),"Comprar alimento para "+nombre,[nombre],nombre)).toBe(true);
 }
});
test("clause scope independent of object enumeration and affirmative accent",()=>{
 for(const verbo of ["limpiar","recoger","ordenar"]){
  expect(analizar783("Comprar arroz, "+verbo+" la mesa").length).toBe(2);
  expect(analizar783("Comprar arroz, aceite y harina").length).toBe(1);
 }
 expect(esCondicion783("Sí reservar hora")).toBe(false);
 expect(esCondicion783("Reservar hora si alcanza el tiempo")).toBe(true);
 expect(negada783(tarea("Comprar harina"),"Comprar arroz pero no harina",[])).toBe(true);
 expect(negada783(tarea("Comprar arroz"),"Comprar arroz pero no harina",[])).toBe(false);
});
test("past head vs proper name and future action",()=>{
 expect(hecha783(tarea("Comprar verduras"),"Compré verduras")).toBe(true);
 expect(hecha783(tarea("Comprar flores para Inés","Inés"),"Comprar flores para Inés")).toBe(false);
 expect(hecha783(tarea("Comprar café"),"Comprar café")).toBe(false);
 expect(hecha783(tarea("Comprar verduras"),"Ya vamos a comprar verduras")).toBe(false);
});
test("unresolved clitic and completed nominal object",()=>{
 expect(autonomo783("Guardarlo en la bodega")).toBe(false);
 expect(autonomo783("Guardar la otra caja")).toBe(true);
 expect(autonomo783("Comprarle ropa a Emilia")).toBe(true);
});
test("three-beneficiary same object cannot be split as if independent",()=>{
 const xs=["Luis","Eva","Rita"].map(n=>tarea("Comprar bufandas para "+n,n));
 expect([...conjuntas783(xs,"Comprar bufandas para Luis, Eva y Rita",["Luis","Eva","Rita"])]).toEqual([0,1,2]);
});
test("purchase deadline vs administration and sensitive numeric account",()=>{
 expect(debeOmitirIAV3("Retirar los comprimidos mañana a las 4").omitir).toBe(false);
 expect(debeOmitirIAV3("Retirar los comprimidos y ponérselos a la mascota").omitir).toBe(true);
 expect(debeOmitirIAV3("Transferir 22.000.000 para el auto").omitir).toBe(false);
 expect(debeOmitirIAV3("Transferir a la cuenta 22.000.000").omitir).toBe(true);
});
