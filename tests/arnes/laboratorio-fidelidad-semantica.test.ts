import {describe,it,expect} from "vitest";
import {evaluarFidelidad,compararFidelidad,type AccionSemantica} from "../../src/core/usecases/laboratorio-fidelidad-semantica";
const accion=(c:Partial<AccionSemantica>={}):AccionSemantica=>({intencion:"pagar",objeto:"cuota",responsable:"P1",beneficiario:"P2",ambito:"colegio",fecha:"2026-12-09",hora:null,monto:"35000 CLP",recurrencia:null,condicion:null,pendiente:false,...c});
describe("L6 fidelidad sobre etiquetas independientes",()=>{
 it("admite reordenación con correspondencia explícita",()=>{const a=accion(),b=accion({intencion:"comprar",objeto:"pan",monto:null});expect(evaluarFidelidad([a,b],[b,a],[[0,1],[1,0]])).toMatchObject({fiel:true,criticos:0,emparejadas:2});});
 it("distingue omisión y acción extra aun con misma cantidad",()=>{const r=evaluarFidelidad([accion(),accion()],[accion(),accion()],[[0,0]]);expect(r).toMatchObject({fiel:false,omitidas:[1],extras:[1],criticos:2});});
 it("detecta pérdida de monto, inversión de responsable e invención de hora",()=>{const r=evaluarFidelidad([accion()],[accion({monto:null,responsable:"P2",hora:"09:30"})],[[0,0]]);expect(r.diferencias.map(x=>[x.campo,x.tipo])).toEqual([["responsable","sustitucion"],["hora","invencion"],["monto","omision"]]);expect(r.criticos).toBe(3);});
 it("no premia coincidencias de campos ausentes",()=>{const r=evaluarFidelidad([accion()],[accion()],[[0,0]]);expect(r.porCampo.hora).toEqual({correctos:0,total:0});});
 it("penaliza certeza injustificada",()=>{const a=accion({responsable:null,pendiente:true});expect(evaluarFidelidad([a],[{...a,pendiente:false}],[[0,0]])).toMatchObject({fiel:false,criticos:1});});
 it("impide emparejar dos veces una acción o usar índices inválidos",()=>{expect(()=>evaluarFidelidad([accion()],[accion(),accion()],[[0,0],[0,1]])).toThrow("EMPAREJAMIENTO_INVALIDO");expect(()=>evaluarFidelidad([accion()],[accion()],[[0,2]])).toThrow("EMPAREJAMIENTO_INVALIDO");});
 it("no confunde ausencia de acción con invención",()=>{expect(evaluarFidelidad([],[],[]).fiel).toBe(true);expect(evaluarFidelidad([],[accion()],[])).toMatchObject({fiel:false,extras:[0]});});
 it("separa mejora y regresión por caso",()=>{const a=accion(),b=accion({responsable:null});expect(compararFidelidad([a],[b],[a],[[0,0]],[[0,0]])).toMatchObject({mejora:true,regresion:false,alertaCritica:false});expect(compararFidelidad([a],[a],[b],[[0,0]],[[0,0]])).toMatchObject({mejora:false,regresion:true,alertaCritica:true});});
 it("rechaza etiquetas no canónicas en vez de inferir igualdad",()=>{expect(()=>evaluarFidelidad([accion({monto:" 35000"})],[],[])).toThrow("ETIQUETA_INVALIDA");});
});
