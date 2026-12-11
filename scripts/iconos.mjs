// Guía 4.0 §3.4. Genera solo los favicons (Inkscape convierte los SVG a PNG).
// El ícono de app (tienda, iPhone, Android, PWA, redes) sale de scripts/icono-app.py y de docs/marca/icono-app/remo-icono.svg.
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

const favicon = (archivo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
  <rect width="96" height="96" fill="#0B0A1A"/>${isotipo(archivo)}
</svg>\n`;
const temporal = mkdtempSync(join(tmpdir(), "remo-iconos-"));
try {
  const origen = join(temporal, "tienda.svg");
  const destino = join(temporal, "tienda.png");
  writeFileSync(join(raiz, "src/app/icon.svg"), favicon("isotipo-horizonte.svg"));
  for (const lado of [16, 32, 64]) {
    writeFileSync(origen, favicon(lado === 16 ? "isotipo-reducido.svg" : "isotipo-horizonte.svg"));
    execFileSync("inkscape", [origen, "--export-width=" + lado, "--export-height=" + lado, "--export-filename=" + destino]);
    writeFileSync(join(raiz, "src/app", `icon${lado}.png`), readFileSync(destino));
  }
} finally {
  rmSync(temporal, { recursive: true, force: true });
}
