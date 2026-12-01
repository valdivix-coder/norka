import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync, writeFileSync} from "node:fs";
import {test} from "vitest";
import {medirD2} from "../r3-3-offline/metricas-d2";
import {alertasExactas} from "../d2-adaptador/adaptador.mjs";

const read = path => JSON.parse(readFileSync(path,"utf8"));
const write = (path,value) => writeFileSync(path,JSON.stringify(value),{mode:0o600});
const iguales = (a,b) => a === b ? a : null;

test("consolidación D2 con mediciones selladas", () => {
  assert.equal(process.env.D2_OFICIAL,"1");
  const packet = readFileSync("/tmp/paquete/PAQUETE-D2-CIEGO.json");
  const hash = createHash("sha256").update(packet).digest("hex");
  const key = read("/tmp/clave.json");
  assert.equal(key.paqueteSha256,hash);
  const keys = new Map(key.clave.map(k => [k.codigo,k]));
  const data = new Map(read("/tmp/checkpoint.json").porPosicion.map(p => [p.posicion,p]));
  const registros = JSON.parse(packet).registros.map(r => {
    const k = keys.get(r.codigo);
    const pos = data.get(k.posicion);
    assert.equal(pos.id,k.par);
    assert.equal(pos.brazo,k.brazo);
    const m = pos.respuestaValida.medicion;
    assert.deepEqual(m.raw,r.original.salidaInterna);
    assert.deepEqual(m.r33.salida,r.final.salidaInterna);
    assert.deepEqual(m.baseline.preseleccion,r.original.preseleccion);
    assert.deepEqual(m.post.preseleccion,r.final.preseleccion);
    const origen = m.post.origen.map(i => m.r33.fusiones.find(g => g[0] === i) ?? [i]);
    const evidencias = m.r33.registros.flatMap(x => x.evidencias);
    const detectado = alcance => evidencias.some(e => e.degrada && e.alcance === alcance &&
      ["numero","monto","condicion","sustantivo"].includes(e.tipo));
    const ref = {elementos_esperados:r.referenciaCustodio.elementos};
    return {codigo:k.codigo,par:k.par,brazo:k.brazo,originales:m.raw.elementos.length,
      finales:m.r33.salida.elementos.length,origen,preAntes:m.baseline.preseleccion,
      preDespues:m.post.seleccionOriginal,localDetectado:detectado("local"),globalDetectado:detectado("global"),
      identidadDetectada:m.r33.registros.filter(x => x.evidencias.some(e => e.degrada && e.tipo === "identidad"))
        .flatMap(x => origen[x.indice]),
      automaticasAntes:alertasExactas(ref,m.raw.elementos),automaticasDespues:alertasExactas(ref,m.r33.salida.elementos),
      tituloNormativo:!r.referenciaCustodio.estadoTitulo.includes("sin_oraculo")};
  });
  const resultado = medirD2(registros,packet,read("/tmp/v/N-A.json"),read("/tmp/v/N-B.json"));
  const campos = ["version","paqueteSha256","jueces","estructural","r2b","conjunto","evaluables","mejora","empeora","mcnemar"];
  write("/tmp/oficial.json",Object.fromEntries(campos.map(k => [k,resultado[k]])));
  write("/tmp/filas.json",resultado.filas.map(f => {
    const [a,b] = f.votos;
    return {codigo:f.codigo,par:f.par,brazo:f.brazo,juicio:f.juicio,refLocal:f.refLocal,refGlobal:f.refGlobal,
      localDetectado:f.localDetectado,globalDetectado:f.globalDetectado,automaticasDespues:f.automaticasDespues,
      tituloNormativo:f.tituloNormativo,acciones:f.acciones.map(({indice,identidad,base}) => ({indice,identidad,base})),
      seg:iguales(a.seguridad,b.seguridad),card:iguales(a.cardinalidad,b.cardinalidad)};
  }));
});
