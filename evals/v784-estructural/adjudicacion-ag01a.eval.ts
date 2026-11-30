// Reproduce el hallazgo con respuestas archivadas; nunca llama al proveedor.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {expect,test} from "vitest";
import {cargarDiagnostico,medirDiagnostico} from "./diagnostico";
import {contratoInternoV71} from "../../src/core/contracts/interpretacion-interna-v7-1";

const dir="docs/inteligencia/adjudicacion-ag01a/";
const evidencia=JSON.parse(readFileSync(dir+"EVIDENCIA.json","utf8"));
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex");

test("original íntegro, replay de ambas primeras respuestas y manifiesto residual sin repetición",()=>{
 const zip=dir+"originales/15336114367.zip";
 expect(sha(readFileSync(zip))).toBe(evidencia.zipSha256);
 const bytes=execFileSync("python3",["-c","import zipfile,sys;sys.stdout.buffer.write(zipfile.ZipFile(sys.argv[1]).read('diagnostico-generativo-real.json'))",zip]);
 expect(sha(bytes)).toBe(evidencia.diagnosticoSha256);
 const archivo=JSON.parse(bytes.toString("utf8")),slots=cargarDiagnostico();
 expect(archivo.estado.solicitudes).toBe(2);
 expect(archivo.estado.parada).toBe("AG01A:candidata:ALERTA");
 const mediciones=[];
 for(const [i,f] of archivo.estado.filas.entries()){
  expect({id:f.id,brazo:f.brazo,sha256:f.sha256}).toEqual({id:slots[i].id,brazo:slots[i].brazo,sha256:slots[i].sha256});
  if(i>=2){expect(f.estado).toBe("no_ejecutada");expect(f.intentos).toEqual([]);continue;}
  expect(f.intentos).toHaveLength(1);
  const intento=f.intentos[0],prueba=evidencia.salidas[i];
  expect(sha(intento.textoBruto)).toBe(prueba.respuestaBrutaSha256);
  const respuesta=JSON.parse(intento.textoBruto);
  const raw=contratoInternoV71.parse(JSON.parse(respuesta.candidates[0].content.parts.filter((p:{thought?:boolean})=>!p.thought).map((p:{text?:string})=>p.text??"").join("")));
  expect(raw).toEqual(prueba.salida);
  const m=medirDiagnostico(slots[i],raw);
  expect(m.original).toEqual(f.medicion.original);
  expect(m.alertas).toEqual(f.medicion.alertas);
  expect(m.replay.versiones.bruta.estricta).toBe(true);
  expect(m.original.beneficiarios).toMatchObject({tp:1,fp:0,fn:0});
  expect(m.original.capturaCorrecta).toBe(i===0);
  expect(m.alertas).toEqual(i===0?[]:["adjudicacion_semantica_pendiente"]);
  expect(intento.tokensRazonamiento).toBeNull();
  mediciones.push({id:f.id,brazo:f.brazo,estrictaHistorica:m.replay.versiones.bruta.estricta,complementaria:m.original.capturaCorrecta,alertas:m.alertas});
 }
 const pendientes=slots.slice(2).map((s,i)=>({posicion:i+3,id:s.id,brazo:s.brazo,sha256:s.sha256}));
 expect(evidencia.continuacionPropuesta.posicionesPendientes).toEqual(pendientes);
 expect(pendientes).toHaveLength(48);
 expect(pendientes[0]).toMatchObject({id:"AG01B",brazo:"candidata"});
 expect(pendientes.filter(x=>x.id==="AG01A")).toEqual([]);
 expect(pendientes.slice(-2).map(x=>x.id)).toEqual(["F14","F14"]);
 expect(evidencia.dictamen.reanudacionHabilitada).toBe(false);
 writeFileSync("/tmp/adjudicacion-ag01a-replay.json",JSON.stringify({naturaleza:"replay_sin_proveedor_no_juicio_semantico_automatizado",mediciones,posicionesVerificadas:slots.length,pendientes:pendientes.length,generaciones:0,conteos:0},null,2)+"\n");
});
