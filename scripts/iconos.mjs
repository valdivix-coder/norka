// Genera solo el favicon. El ícono de app (public/icono-tienda.png, public/icons, src/app/apple-icon.png)
// es el definitivo de la guía 4.0, sección 3.4, y vive en docs/marca/icono-app: este script no lo toca.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = fileURLToPath(new URL("../", import.meta.url));
function isotipo(archivo) {
  return readFileSync(join(raiz, "src/components/marca", archivo), "utf8")
    .replaceAll("TRAZO", "#A594FF")
    .replaceAll("PUNTO", "#C8F135");
}

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
  <rect width="96" height="96" fill="#0B0A1A"/>${isotipo("isotipo-reducido.svg")}
</svg>\n`;
writeFileSync(join(raiz, "src/app/icon.svg"), favicon);
