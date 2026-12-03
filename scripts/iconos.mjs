// Guía 4.0 §3.4. Inkscape convierte los SVG originales a PNG.
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = fileURLToPath(new URL("../", import.meta.url));
function isotipo(archivo) {
  return readFileSync(join(raiz, "src/components/marca", archivo), "utf8")
    .replaceAll("CASCO", "#A594FF")
    .replaceAll("VELA", "#F4F2FF")
    .replaceAll("HORIZONTE", "#C8F135");
}

const icono = (lado = 72) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <defs><radialGradient id="luz" cx="0%" cy="0%" r="100%">
    <stop stop-color="#6A4BFF" stop-opacity=".55"/><stop offset="1" stop-color="#6A4BFF" stop-opacity="0"/>
  </radialGradient></defs>
  <rect width="1024" height="1024" fill="#0B0A1A"/><rect width="1024" height="1024" fill="url(#luz)"/>
  <svg x="${(100-lado)/2}%" y="${(100-lado)/2}%" width="${lado}%" height="${lado}%">${isotipo("isotipo-horizonte.svg")}</svg>
</svg>`;

const favicon = (archivo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
  <rect width="96" height="96" fill="#0B0A1A"/>${isotipo(archivo)}
</svg>\n`;
const temporal = mkdtempSync(join(tmpdir(), "remo-iconos-"));
try {
  const origen = join(temporal, "tienda.svg");
  const destino = join(temporal, "tienda.png");
  writeFileSync(origen, icono());
  execFileSync("inkscape", [origen, "--export-filename=" + destino]);
  writeFileSync(join(raiz, "public/icono-tienda.png"), readFileSync(destino));
  for (const [lado, ruta, zona] of [
    [180, "src/app/apple-icon.png", 72],
    [192, "public/remo-192-v1.png", 72],
    [512, "public/remo-512-v1.png", 72],
    [512, "public/remo-maskable-512-v1.png", 58],
  ]) {
    // Solo el lienzo maskable amplía el margen para resistir el recorte de Android.
    writeFileSync(origen, icono(zona));
    execFileSync("inkscape", [origen, "--export-width=" + lado, "--export-height=" + lado, "--export-filename=" + destino]);
    writeFileSync(join(raiz, ruta), readFileSync(destino));
  }
  writeFileSync(join(raiz, "src/app/icon.svg"), favicon("isotipo-horizonte.svg"));
  for (const lado of [16, 32, 64]) {
    writeFileSync(origen, favicon(lado === 16 ? "isotipo-reducido.svg" : "isotipo-horizonte.svg"));
    execFileSync("inkscape", [origen, "--export-width=" + lado, "--export-height=" + lado, "--export-filename=" + destino]);
    writeFileSync(join(raiz, "src/app", `icon${lado}.png`), readFileSync(destino));
  }
} finally {
  rmSync(temporal, { recursive: true, force: true });
}
