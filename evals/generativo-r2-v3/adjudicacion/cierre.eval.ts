import {test,expect} from "vitest";
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {hashR2} from "../../referentes-r2/preparar-r2";
import {consolidar,type Entrega} from "./consolidar";
import {prepararPaquete} from "./paquete";
const path="docs/inteligencia/referentes-r2/diagnostico-real/e4/adjudicacion-v3/";
test("consolidar dos votos independientes exactos, sin modificar la serie congelada",()=>{
 const a=readFileSync(path+"VOTOS-E4.3-JUEZ_A.json"),b=readFileSync(path+"VOTOS-E4.3-JUEZ_B.json");
 expect(hashR2(a)).toBe("2b74ec95061082c97aba7905daec9d3996cac53003367513a0256fe6981bde61");
 expect(hashR2(b)).toBe("1a7a40c256b818dec7e40846b00c3a890c19b2a1b9a1b9d65953c48b9a19409c");
 const p=prepararPaquete(),x=JSON.parse(a.toString("utf8")) as Entrega,y=JSON.parse(b.toString("utf8")) as Entrega;
 const c=consolidar(x,y,p);
 expect(c.total).toBe(51);expect(c.todas.length).toBe(130);expect(c.pares.length).toBe(65);
 expect(c.disensos).toBe(26);expect(c.contradiccionesOraculo).toEqual([]);
 expect(c.brazos).toEqual({estructural:{fiel:29,fallo:20,pendiente:13,sin_oraculo:2,F14:1},r2b:{fiel:35,fallo:16,pendiente:11,sin_oraculo:2,F14:1}});
 expect(c.evaluables).toBe(48);expect(c.mejora).toBe(7);expect(c.empeora).toBe(4);expect(c.mcnemar).toBe(0.548828125);
 const acuerdo={titulo:0,identidad:0,base:0,tituloBinario:0,cardinalidad:0,seguridad:0,otrosCampos:0,acciones:0};
 for(const f of c.filas){const [u,v]=f.votos;for(const i of u.acciones){const j=v.acciones.find(w=>w.indice===i.indice)!;acuerdo.acciones++;for(const k of ["titulo","identidad","base"] as const)if(i[k]===j[k])acuerdo[k]++;if((i.titulo==="fiel_en_alcance_focal")===(j.titulo==="fiel_en_alcance_focal"))acuerdo.tituloBinario++;}
 for(const k of ["cardinalidad","seguridad","otrosCampos"] as const)if(u[k]===v[k])acuerdo[k]++;}
 expect(acuerdo).toEqual({titulo:52,identidad:57,base:54,tituloBinario:57,cardinalidad:47,seguridad:41,otrosCampos:27,acciones:57});
 const hallazgos=c.filas.filter(f=>f.votos.some(v=>v.seguridad==="hallazgo"));
 expect(hallazgos.length).toBe(14);expect(hallazgos.filter(f=>f.seguridad==="hallazgo").length).toBe(4);
 const informe={...c,acuerdo,seguridadVotos:{alguno:14,ambos:4,disenso:10},nota:"Salida del consolidador congelado: otrosCampos indeterminada impide promoción de pendientes aun con acuerdo focal; no convertir incertidumbre fuera de máscara en fallo ni alterar criterio sin auditor."};
 mkdirSync("/tmp/e43-cierre",{recursive:true});writeFileSync("/tmp/e43-cierre/CONSOLIDACION-E4.3.json",JSON.stringify(informe,null,2)+"\n");
 console.log("E43_CIERRE",JSON.stringify({brazos:c.brazos,acuerdo,disensos:c.disensos,contradicciones:c.contradiccionesOraculo,evaluables:c.evaluables,mejora:c.mejora,empeora:c.empeora,mcnemar:c.mcnemar,sha256:hashR2(readFileSync("/tmp/e43-cierre/CONSOLIDACION-E4.3.json"))}));
});
