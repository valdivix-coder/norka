import {test,expect} from "vitest";
import {prepararGenerativa,validarHistorial,ejecutarPosicion,AUTORIZACION_GEN} from "./generativo-a1";
import {verificarCheckpointEx,validarPermiso,PATH_EX,PERMISO_EX,type Permiso} from "./excepcion-g01";
const p=await prepararGenerativa(),s=p.slots[3];
const m:Permiso={permiso:PERMISO_EX,parent:"p",hashPlan:p.hashPlan,posicion:4,sha256:s.sha256,maxNuevosIntentos:2,maxPosicion:4,presupuestoAdicional:0};
const c={ref:"refs/heads/diagnostico-r1-a1-real",intento:"1",parent:"p",diff:[PATH_EX],existia:false,hashPlan:p.hashPlan};
test("checkpoint preserva 003 y gate original impide 004 y 005",()=>{expect(verificarCheckpointEx(p.slots)).toBe(3);expect(()=>validarHistorial(p.slots,4)).toThrow();expect(()=>validarHistorial(p.slots,5)).toThrow();});
test("solo posición 004 y activación única",()=>{expect(()=>validarPermiso(m,c,s)).not.toThrow();for(const x of [p.slots[0],p.slots[2],p.slots[4]])expect(()=>validarPermiso(m,c,x)).toThrow();for(const x of [{...c,intento:"2"},{...c,existia:true},{...c,diff:[PATH_EX,"otro"]}])expect(()=>validarPermiso(m,x,s)).toThrow();});
test("un solo comparador aun con alerta y sin reintento semántico",async()=>{let n=0;const r=await ejecutarPosicion({slot:s,previos:3,autorizacion:AUTORIZACION_GEN,esperar:async()=>{},ahora:()=>0,guardar:()=>{},transporte:async()=>{n++;return new Response("",{status:429});}});expect(n).toBe(1);expect(r.posicion).toBe(4);expect(r.solicitudesAcumuladas).toBe(4);expect(r.parada).toBe("HTTP_429");});
