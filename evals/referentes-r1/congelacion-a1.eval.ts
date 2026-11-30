import {test,expect} from "vitest";
import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {prepararCuerposR1,prepararF14R1,prepararCostoHistoricoR1,rutaR1,hashR1} from "./preparar";
import {MODELO} from "../preflight-b-compacta";
const leer=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
test("manifiesto R1-A1 vincula revisión de código, archivos, modelo, orden y permisos cerrados",async()=>{
 const m=leer(rutaR1+"preparacion-a1/MANIFIESTO-EXPERIMENTAL.json");
 expect(m.modelo).toBe(MODELO);expect(m.proveedorAutorizado).toBe(false);expect(m.presupuestoAdicional).toBe(0);
 for(const p of m.archivosVinculados){
  const blob=execFileSync("git",["rev-parse",m.commitCodigo+":"+p],{encoding:"utf8"}).trim();
  const actual=execFileSync("git",["hash-object",p],{encoding:"utf8"}).trim();
  expect(actual,p).toBe(blob);
 }
 const original=leer(rutaR1+"MANIFIESTO-CUERPOS.json");
 expect(m.ordenGenerativo).toEqual(original.ordenGenerativoPropuesto);
 expect(m.conteosNuevos).toEqual(original.conteosNuevosUnicosPropuestos);
 const focal=prepararCuerposR1(),f14=prepararF14R1(),hist=await prepararCostoHistoricoR1();
 for(const s of m.ordenGenerativo){const b=[...focal,...f14].find(x=>x.id===s.id&&x.brazo===s.brazo);expect(b?.sha256).toBe(s.sha256);}
 const actuales=new Set([...focal,f14[1],...hist].map(x=>hashR1(JSON.stringify(x.cuerpo))));
 expect(actuales.size).toBe(100);expect(new Set(m.conteosNuevos.map((x:{sha256:string})=>x.sha256))).toEqual(actuales);
 expect(m.reutilizacionF14).toEqual(original.reutilizacionPropuestaF14Estructural);expect(m.controlV6).toEqual(original.controlV6Historico);
 expect(m.conteosNuevos).toHaveLength(100);expect(m.ordenGenerativo).toHaveLength(50);
});
