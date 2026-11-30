import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {test,expect,afterAll} from "vitest";
import {cargarR1,prepararCuerposR1,prepararF14R1,prepararCostoHistoricoR1,rutaR1,hashR1} from "./preparar";
import {construirOffline} from "../auditoria-v784-generativa/constructor";
import {verificarSellos} from "../v784-estructural/preparar";
import {validarCheckpoint,leerCheckpointOriginal} from "../v784-estructural/continuacion-ag01a";
import {medirDiagnostico,cargarDiagnostico} from "../v784-estructural/diagnostico";
import {contratoInternoV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
const datos=cargarR1(),cuerpos=prepararCuerposR1();
test("sello previo y versiones congeladas permanecen válidos",()=>{
 expect(verificarSellos()).toBe(47);
 const f=JSON.parse(readFileSync("docs/inteligencia/continuacion-ag01a/CONGELACION.json","utf8")) as {archivos:Record<string,string>};
 for(const [p,h] of Object.entries(f.archivos))expect(hashR1(readFileSync(p)),p).toBe(h);
 const s=JSON.parse(readFileSync(rutaR1+"SELLO-CONTRASTES.json","utf8"));expect(hashR1(readFileSync(rutaR1+"CONTRASTES.json"))).toBe(s.sha256);
});
test("solo se reformula y mueve regla 3; otras reglas y ejemplos exactos",()=>{
 const base=datos.base.split("\n"),r1=datos.candidata.split("\n");
 expect(r1.filter(x=>!x.startsWith("3 TÍTULO"))).toEqual(base.filter(x=>!x.startsWith("3 TÍTULO")));
 expect(r1.findIndex(x=>x.startsWith("3 TÍTULO"))).toBe(r1.findIndex(x=>x.startsWith("1 ACCIONES"))+1);
 expect(r1.findIndex(x=>x.startsWith("3 TÍTULO"))).toBeLessThan(r1.findIndex(x=>x.startsWith("4 PERSONA")));
});
test("longitud medida, límite histórico y ausencia de ajustes a casos observados",()=>{
 expect(datos.base.length).toBe(9681);expect(datos.candidata.length).toBe(9853);expect(datos.candidata.length).toBeLessThanOrEqual(9864);
 expect(datos.candidata).not.toContain("catalejo");expect(datos.candidata).not.toContain("AG01");
 for(const c of datos.casos)expect(datos.candidata).not.toContain(c.id);
});
test("48 cuerpos exactos cambian solo systemInstruction, con esquema/configuración intactos",()=>{
 expect(cuerpos).toHaveLength(48);expect(new Set(cuerpos.map(x=>x.sha256)).size).toBe(48);
 for(let i=0;i<cuerpos.length;i+=2){
  const a=cuerpos[i],b=cuerpos[i+1];expect(a.id).toBe(b.id);
  expect({...b.cuerpo,systemInstruction:a.cuerpo.systemInstruction}).toEqual(a.cuerpo);
  expect(a.cuerpo.generationConfig).toEqual(b.cuerpo.generationConfig);
  expect(b.cuerpo.generationConfig).toMatchObject({temperature:0,maxOutputTokens:1024});
 }
});
test("ningún cuerpo contiene etiquetas, IDs de evaluación o títulos esperados",()=>{
 for(const c of cuerpos){
  const entrada=JSON.parse(c.cuerpo.contents[0].parts[0].text);
  expect(Object.keys(entrada)).toEqual(["contexto","texto"]);
  expect(Object.keys(entrada.contexto).sort()).toEqual(["fecha","zona_horaria","personas_a_cargo","integrantes","autor","ambitos","tipos_persona","calendario"].sort());
  expect(entrada.texto).toBe(datos.casos.find(x=>x.id===c.id)!.texto);
  expect(c.cuerpo.contents[0].parts[0].text).not.toContain("titulosFieles");
 }
});
test("24 contrastes, 12 pares y 96 controles manuales consistentes, no respuestas de IA",()=>{
 expect(new Set(datos.casos.map(c=>c.par)).size).toBe(12);expect(new Set(datos.casos.map(c=>c.tema)).size).toBe(12);
 for(const c of datos.casos){
  expect(datos.casos.filter(x=>x.par===c.par)).toHaveLength(2);
  expect(c.titulosFieles).toHaveLength(2);expect(c.mutacionesAdjudicadas).toHaveLength(2);
  expect(c.texto.toLowerCase()).toContain(c.referenteNecesario.toLowerCase());
  for(const m of c.mutacionesAdjudicadas)expect(c.titulosFieles).not.toContain(m.titulo);
 }
});
test("ajuste previo de hogar versionado sin sobrescribir el sello de origen",()=>{
 const original=JSON.parse(readFileSync(rutaR1+"CONTRASTES.json","utf8"));
 expect(original.casos.find((c:{id:string})=>c.id==="RR05A").personaBaseEsperada).toBe("referida");
 expect(datos.casos.find(c=>c.id==="RR05A")!.personaBaseEsperada).toBe("nombrada");
 expect(datos.casos.filter(c=>c.personaEsperada===null).length).toBeGreaterThan(10);
});
test("prefiltro original sigue bloqueando el caso local y no se elude para R1",()=>{
 const c=JSON.parse(readFileSync("docs/inteligencia/auditoria-v784-generativa/CONTRASTES-INDEPENDIENTES.json","utf8"));
 const e=JSON.parse(readFileSync("docs/inteligencia/auditoria-v784-generativa/ETIQUETAS-CONTRASTES.json","utf8"));
 const local=c.casos.find((x:{id:string})=>e.casos[x.id].omitir_ia);
 expect(()=>construirOffline(c.contextos[local.contexto],local.texto,datos.candidata)).toThrow("SOLO_LOCAL");
});
test("tres salidas reales anteriores conservan sus resultados; no se atribuye mejora a R1",()=>{
 const b=execFileSync("python3",["-c","import zipfile,sys;sys.stdout.buffer.write(zipfile.ZipFile(sys.argv[1]).read('continuacion-ag01a-real.json'))","docs/inteligencia/continuacion-ag01a/evidencias/15341790843.zip"]);
 const x=JSON.parse(b.toString("utf8")),base=validarCheckpoint(leerCheckpointOriginal());
 for(let i=0;i<3;i++){
  const f=x.estado.filas[i],j=JSON.parse(f.intentos[0].textoBruto);
  const raw=contratoInternoV71.parse(JSON.parse(j.candidates[0].content.parts.filter((p:{thought?:boolean})=>!p.thought).map((p:{text?:string})=>p.text??"").join("")));
  expect(medirDiagnostico(base.slots[i],raw)).toEqual(f.medicion);
 }
 expect(x.estado.parada).toBe("AG01B:candidata:ALERTA");
});
test("construcción determinista con transporte global bloqueado",()=>{
 const previo=globalThis.fetch;let llamadas=0;
 globalThis.fetch=async()=>{llamadas++;throw Error("RED_PROHIBIDA");};
 try{expect(prepararCuerposR1()).toEqual(cuerpos);expect(llamadas).toBe(0);}finally{globalThis.fetch=previo;}
});
test("F14 conocido separado: control estructural exacto al contado, solo cambia instrucción R1",()=>{
 const f=prepararF14R1(),viejo=cargarDiagnostico().find(x=>x.id==="F14"&&x.brazo==="candidata")!;
 expect(f).toHaveLength(2);expect(JSON.stringify(f[0].cuerpo)).toBe(viejo.body);expect(f[0].sha256).toBe(viejo.sha256);
 expect({...f[1].cuerpo,systemInstruction:f[0].cuerpo.systemInstruction}).toEqual(f[0].cuerpo);
 expect(cuerpos.filter(x=>x.id==="F14")).toHaveLength(0);
});
test("costo futuro frente a V6: 52 controles históricos exactos y 100 conteos únicos nuevos",async()=>{
 const h=await prepararCostoHistoricoR1(),f=prepararF14R1();
 expect(h).toHaveLength(52);expect(h.reduce((s,x)=>s+x.controlV6Tokens,0)).toBe(145334);
 expect(h.find(x=>x.id==="F14")!.sha256).toBe(f[1].sha256);
 const unicos=new Set([...cuerpos,f[1],...h].map(x=>x.sha256));expect(unicos.size).toBe(100);
 const viejo=validarCheckpoint(leerCheckpointOriginal()).conteo.filas.find(x=>x.id==="F14"&&x.brazo==="candidata")!;
 expect(viejo.sha256).toBe(f[0].sha256);expect(viejo.tokens).toBe(3018);
});
afterAll(async()=>{
 const dir="/tmp/referentes-r1";mkdirSync(dir,{recursive:true});
 writeFileSync(dir+"/cuerpos.json",JSON.stringify({naturaleza:"NO EJECUTAR: nuevos cuerpos sin conteo ni autorización de proveedor",cuerpos},null,2)+"\n");
 writeFileSync(dir+"/f14-separado.json",JSON.stringify({naturaleza:"diagnóstico conocido separado; cero llamadas",cuerpos:prepararF14R1()},null,2)+"\n");
 const costo=await prepararCostoHistoricoR1();
 writeFileSync(dir+"/costo-historico.json",JSON.stringify({naturaleza:"NO EJECUTAR: requiere permiso de 100 conteos únicos para paquete completo",controlHistoricoV6:145334,casos:costo},null,2)+"\n");
 writeFileSync(dir+"/preparacion.json",JSON.stringify({naturaleza:"preparación offline, no predicción ni evaluación generativa",capturas:24,paresContrastivos:12,controlesNormativos:96,solicitudesFocalesConstruidas:48,solicitudesF14Separadas:2,totalCuerpos:50,solicitudesRealizadas:0,conteos:0,caracteresBase:datos.base.length,caracteresR1:datos.candidata.length,hash:hashR1(datos.candidata),corpusSelladoAntesDeCandidata:true,estadoEtiquetas:"solo títulos y rol; contrato completo y revisión independiente pendientes",cuerpos:cuerpos.map(({id,brazo,sha256})=>({id,brazo,sha256}))},null,2)+"\n");
});
