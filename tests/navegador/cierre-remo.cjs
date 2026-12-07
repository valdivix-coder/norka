/* Solo QA local. Cargar con NODE_OPTIONS=--require=<ruta> y GEMINI_API_KEY=qa-local.
   Sustituye el proveedor externo y la tabla de evaluaciones, sin cambiar la app. */
"use strict";
const respaldo = globalThis.fetch;
const entorno = new URL(process.env.SUPABASE_URL);
if (!["localhost", "127.0.0.1"].includes(entorno.hostname) || process.env.GEMINI_API_KEY !== "qa-local") {
  throw new Error("Solo se permiten servicios y credenciales simulados");
}
const evaluaciones = [];
globalThis.fetch = async (peticion, opciones) => {
  const url = new URL(peticion.url ?? peticion);
  if (url.hostname === "generativelanguage.googleapis.com" && url.pathname.endsWith(":generateContent")) {
    const fila = {
      tipo: "tarea", titulo: "Pagar el furgón", persona_base: "ninguna", persona_a_cargo: null,
      ambito: "Colegio", tiempo: [], alcance: "ninguno", plazo_fecha: null, plazo_hora: null,
      recurrencia: null, dirigida_a: null, confianza: "baja", motivo_nota: null,
    };
    return Response.json({ candidates: [{ finishReason: "STOP", content: {
      parts: [{ text: JSON.stringify({ descartes: [], elementos: [fila] }) }],
    } }] });
  }
  if (url.origin !== entorno.origin) throw new Error("QA sin acceso a servicios externos");
  if (url.pathname === "/rest/v1/laboratorio_evaluaciones") {
    if (opciones?.method === "POST") {
      const datos = JSON.parse(opciones.body);
      const fila = datos.final[0];
      if (fila?.estado !== "confirmada" || fila?.cuando !== "2026-12-07" || fila?.monto !== "50000") {
        return new Response(null, { status: 400 });
      }
      if (!evaluaciones.some(e => e.id && e.id === datos.id)) evaluaciones.push(datos);
      return new Response(null, { status: 201 });
    }
    const id = url.searchParams.get("id");
    if (id) {
      const filas = evaluaciones.filter(e => "eq."+e.id === id && "eq."+e.cuenta_id === url.searchParams.get("cuenta_id") && "eq."+e.familia_id === url.searchParams.get("familia_id"));
      if (opciones?.method === "PATCH") {
        if (url.searchParams.get("final->0->medicion->>guardadoMs") !== "is.null") return new Response(null,{status:400});
        const modificadas = filas.filter(e=>e.final[0]?.medicion?.guardadoMs == null);
        for (const e of modificadas) e.final=JSON.parse(opciones.body).final;
        return Response.json(modificadas.map(e=>({id:e.id})));
      }
      return Response.json(filas);
    }
    return Response.json(evaluaciones);
  }
  return respaldo(peticion, opciones);
};
