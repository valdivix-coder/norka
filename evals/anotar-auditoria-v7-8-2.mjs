// Publica resultados de la auditoría como anotaciones de Actions (legibles sin descargar artefactos). Sin red, sin proveedor.
import { readFileSync, existsSync } from "node:fs";
const [, , archivo, desde = "0"] = process.argv;
if (!existsSync(archivo)) { console.log("::error::falta " + archivo); process.exit(1); }
const j = JSON.parse(readFileSync(archivo, "utf8"));
const piezas = [];
const filas = j.filas ?? [{ resumen: j.resumen }];
let actual = "";
for (const f of filas) for (let s0 = JSON.stringify(f), o = 0; o < s0.length; o += 3400) { const s = s0.slice(o, o + 3400); if (actual.length + s.length > 3500 && actual) { piezas.push(actual); actual = ""; } actual += (actual ? "␞" : "") + s; }
if (actual) piezas.push(actual);
const esc = s => s.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
const ini = Number(desde) * 10;
piezas.slice(ini, ini + 10).forEach((p, k) => console.log(`::notice title=${archivo.split("/").pop()} ${ini + k + 1}/${piezas.length}::${esc(p)}`));
