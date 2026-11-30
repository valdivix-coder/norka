import {test,expect} from "vitest";
import {mkdirSync,writeFileSync} from "node:fs";
import {calibrar,cargarHistorico} from "./historico";
import {simularR3,comprobarCardinalidad,comprobarArgumentos} from "./reglas";
test("calibración histórica sin E4: 61 V7.x y 4 R1, sin mutar las respuestas",()=>{
 const cs=cargarHistorico(),r=calibrar();
 expect(cs.length).toBe(65);expect(r.filas.filter(f=>f.fuente==="V7.x").length).toBe(61);
 expect(r.filas.find(f=>f.id==="R1#3")!.despues.perdidas.some(p=>p.fragmento==="biblioteca")).toBe(true);
 const h=r.filas.find(f=>f.fuente==="V7.x"&&f.etiquetas.cardinalidad==="si")!;
 expect(h.despues.fusion).not.toBeNull();expect(h.despues.derivada.elementos.length).toBe(1);
 expect(h.despues.derivada.elementos[0].persona_a_cargo).toBeNull();expect(h.despues.derivada.elementos[0].persona_base).toBe("ninguna");expect(h.despues.preseleccion).toEqual([]);
 for(const c of cs){const b=JSON.stringify(c.raw),s=simularR3(c.raw,c.ctx);expect(JSON.stringify(c.raw)).toBe(b);for(const p of s.perdidas){expect(s.normalizada.elementos[p.indice].confianza).toBe("baja");expect(s.aplicable[p.indice].por_revisar).toBe(true);expect(s.preseleccion).not.toContain(p.indice);}}
 mkdirSync("/tmp/r3-cal",{recursive:true});writeFileSync("/tmp/r3-cal/CALIBRACION.json",JSON.stringify(r,null,2)+"\n");
 console.log("R3_CAL",JSON.stringify({total:r.total,argumentos:r.argumentos,cardinalidad:r.cardinalidad,activaciones:r.filas.filter(x=>x.despues.perdidas.length||x.despues.fusion).map(x=>({id:x.id,texto:x.texto,etiquetas:x.etiquetas,perdidas:x.despues.perdidas,fusion:!!x.despues.fusion}))}));
});
test("contraejemplos de construcción: cantidades equivalentes, cláusulas separadas y distribución explícita",()=>{
 const h=cargarHistorico().find(c=>c.cardinalidad==="si")!;
 expect(comprobarCardinalidad(h.ctx.texto+" por separado",h.raw,h.ctx.personas)).toBeNull();
 expect(comprobarCardinalidad(h.raw.elementos.map(e=>e.titulo).join(" y "),h.raw,h.ctx.personas)).toBeNull();
 const e={...h.raw.elementos[0],titulo:"Comprar 3 cuadernos",persona_a_cargo:null,persona_base:"ninguna" as const};
 expect(comprobarArgumentos("Comprar tres cuadernos",e)).toEqual([]);
 expect(comprobarArgumentos("Comprar tres cuadernos",{...e,titulo:"Comprar cuadernos"})).toContainEqual({tipo:"numero",fragmento:"tres"});
 expect(comprobarArgumentos("Renovar el carnet de la Florencia el 10 de marzo",{...e,titulo:"Renovar el carnet de Florencia",persona_a_cargo:"Florencia",persona_base:"referida"})).toEqual([]);
 expect(comprobarArgumentos("Pagar $12.000 si llega el sueldo",{...e,titulo:"Pagar $12000 si llega el sueldo"})).toEqual([]);
});
