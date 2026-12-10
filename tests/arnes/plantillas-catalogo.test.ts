import {describe,it,expect} from "vitest";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {catalogoPlantillas,esquemaCatalogoPlantillas,esquemaPlantilla} from "../../src/core/contracts/plantilla";
import {palabrasProhibidas} from "../../src/mensajes/palabras-prohibidas";
const hash=(p:string)=>createHash("sha256").update(readFileSync(p)).digest("hex");
const ps=catalogoPlantillas.plantillas;
describe("Catálogo aprobado de plantillas v1",()=>{
 it("conserva bytes y SHA aprobado en ambas fuentes",()=>{
  const aprobado="5c1207dc307e68a7c75cae19b0e3289b6830550418316877b35b5a3a65eab0bd";
  expect(hash("src/core/contracts/catalogo-plantillas.v1.json")).toBe(aprobado);
  expect(hash("docs/fases/plantillas-3-1/catalogo-v1.json")).toBe(aprobado);
 });
 it("tiene 60, reparto exacto e ids únicos",()=>{
  expect(ps).toHaveLength(60);expect(new Set(ps.map(p=>p.id)).size).toBe(60);
  expect(Object.fromEntries([...new Set(ps.map(p=>p.ambito))].map(a=>[a,ps.filter(p=>p.ambito===a).length]))).toEqual({"Salud":8,"Colegio":10,"Crianza diaria":8,"Pagos y finanzas":12,"Trámites":5,"Hogar":6,"Compras":4,"Mascotas":7});
 });
 it("preserva los 41 títulos obligatorios de §5.3 sin desdoblarlos",()=>{
  const seccion=readFileSync("docs/PROMPT-MAESTRO.md","utf8").split("### 5.3 Catálogo de plantillas")[1].split("\n---")[0];
  const esperados=seccion.split("\n").filter(l=>l.startsWith("- **")).flatMap(l=>l.split(":** ")[1].replace(/\.$/,"").split(", ")).map(t=>t[0].toLocaleUpperCase("es-CL")+t.slice(1)).sort();
  expect(esperados).toHaveLength(41);expect(ps.filter(p=>p.obligatoria_5_3).map(p=>p.titulo).sort()).toEqual(esperados);
 });
 it("restringe minutos, seguimientos y colegio",()=>{
  const seg=Object.fromEntries(ps.filter(p=>p.seguimiento_meses!==null).map(p=>[p.id,p.seguimiento_meses]));
  expect(seg).toEqual({"salud.dentista":6,"mascotas.veterinario":12,"mascotas.antiparasitario":3,"tramites.revision-tecnica":12,"tramites.permiso-circulacion":12});
  for(const p of ps){expect([5,15,30,60,120]).toContain(p.minutos_estimados);if(p.seguimiento_meses)expect(p.recurrencia_sugerida).toBeNull();if(p.requiere_colegio)expect(p.tipos_persona).toEqual(["hija_hijo"]);}
 });
 it("no contiene palabras prohibidas completas",()=>{
  for(const p of ps)for(const palabra of palabrasProhibidas)expect(p.titulo.toLocaleLowerCase("es-CL")).not.toMatch(new RegExp(`(?:^|[^\\p{L}])${palabra}(?:$|[^\\p{L}])`,"u"));
 });
 it("rechaza estructuras y reglas inválidas sin aceptar campos de titular",()=>{
  expect(esquemaPlantilla.safeParse({...ps[0],titular:"alguien"}).success).toBe(false);
  expect(esquemaPlantilla.safeParse({...ps[0],minutos_estimados:7}).success).toBe(false);
  expect(esquemaPlantilla.safeParse({...ps[0],seguimiento_meses:12}).success).toBe(false);
  expect(esquemaPlantilla.safeParse({...ps[0],tipos_persona:["hogar"],requiere_colegio:true}).success).toBe(false);
  expect(esquemaCatalogoPlantillas.safeParse({...catalogoPlantillas,plantillas:[...ps.slice(1),ps[1]]}).success).toBe(false);
 });
});
