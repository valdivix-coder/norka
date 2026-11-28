import {test,expect} from "vitest";
import {readFileSync} from "node:fs";
import {personasMencionadas,fragmentosNegados,hayCondicion782,realizada782,accionNegada782} from "../src/core/usecases/semantica-captura-v7-8-2";
import {debeOmitirIAV2} from "../src/core/usecases/prefiltro-ia-v7-8-2";
import {compararTitulo782} from "./metricas-semanticas-v7-8-2";
const d=JSON.parse(readFileSync("docs/inteligencia/contrastes-v7-8-2.json","utf8")) as {catalogo:string[];casos:{id:string;grupo:string;texto:string;esperado:string|string[]|boolean|null}[]};
test.each(d.casos)("$id $grupo",c=>{
 switch(c.grupo){
 case "nombres":expect(personasMencionadas(c.texto,d.catalogo)).toEqual(c.esperado);break;
 case "negacion":if(c.esperado===null)expect(fragmentosNegados(c.texto)).toEqual([]);else expect(fragmentosNegados(c.texto).join(" ")).toContain(String(c.esperado).toLowerCase());break;
 case "condicion":expect(hayCondicion782(c.texto)).toBe(c.esperado);break;
 case "privacidad":expect(debeOmitirIAV2(c.texto).motivo).toBe(c.esperado);break;
 case "invariantes":expect(compararTitulo782(c.texto,String(c.esperado)).compatible).toBe(false);break;
 case "equivalencia":expect(compararTitulo782(c.texto,String(c.esperado)).diferencias).toEqual([]);break;
 default:throw Error("GRUPO");
 }
});
test("longest prefix permutations and token boundaries",()=>{
 for(const [a,b] of [["Ana","Ana María"],["Juan","Juan Pablo"],["Martín","Martina"],["Rosa","Rosa Elena"]]){
 for(const cat of [[a,b],[b,a]]){expect(personasMencionadas("Comprar para "+b,cat)).toEqual([b]);expect(personasMencionadas(a+" y "+b,cat)).toEqual([a,b]);}
 }
});

test("separate completed and explicitly outstanding clauses; no downgrade of the pending payment",()=>{
 const e={tipo:"tarea" as const,titulo:"Pagar la electricidad",persona_a_cargo:"El hogar",ambito:"Pagos y finanzas",dirigida_a:null};
 expect(realizada782(e,"Ya pagué el gas, falta pagar la electricidad")).toBe(false);
 expect(realizada782({...e,titulo:"Pagar el gas"},"Ya pagué el gas, falta pagar la electricidad")).toBe(true);
});
test("date correction and positive replacement are not negated actions",()=>{
 const e={tipo:"tarea" as const,titulo:"Comprar arroz para la casa",persona_a_cargo:"El hogar",ambito:"Compras",dirigida_a:null};
 expect(accionNegada782(e,"No comprar fideos mejor comprar arroz para la casa",["El hogar"])).toBe(false);
 expect(accionNegada782(e,"El lunes, no, el miércoles comprar arroz para la casa",["El hogar"])).toBe(false);
});
