import { readFileSync } from "node:fs";
import { join } from "node:path";
import { mensajes } from "@/mensajes/es-CL";
import estilos from "./marca.module.css";

const piezas = {
  logotipo: "logotipo.svg",
  isotipo: "isotipo-horizonte.svg",
  "isotipo-reducido": "isotipo-reducido.svg",
} as const;

type Pieza = keyof typeof piezas | "firma-horizontal" | "firma-vertical";

const colores = {
  noche: ["#F4F2FF", "#A594FF", "#C8F135"],
  claro: ["#0B0A1A", "#0B0A1A", "#6A4BFF"],
  lima: ["#0B0A1A", "#0B0A1A", "#6A4BFF"],
  violeta: ["#F4F2FF", "#0B0A1A", "#C8F135"],
  "una-tinta-clara": ["#F4F2FF", "#F4F2FF", "#F4F2FF"],
  "una-tinta-oscura": ["#0B0A1A", "#0B0A1A", "#0B0A1A"],
} as const;
type Fondo = keyof typeof colores;

function dibujo(pieza: keyof typeof piezas, fondo: Fondo) {
  const [letras, trazo, punto] = colores[fondo];
  return readFileSync(join(process.cwd(), "src/components/marca", piezas[pieza]), "utf8")
    .replaceAll("LETRAS", letras).replaceAll("TRAZO", trazo).replaceAll("PUNTO", punto)
    .replaceAll("VELA", letras).replaceAll("CASCO", trazo).replaceAll("HORIZONTE", punto);
}

export function Marca({ pieza, fondo }: { pieza: Pieza; fondo: Fondo }) {
  const partes = pieza === "isotipo-reducido"
    ? (["isotipo-reducido"] as const)
    : pieza === "isotipo"
      ? (["isotipo", "isotipo-reducido"] as const)
      : (["isotipo", "isotipo-reducido", "logotipo"] as const);
  return (
    <span className={estilos.marca} data-pieza={pieza} role="img" aria-label={mensajes.marca}>
      <span className={estilos.piezas} aria-hidden="true">
        {partes.map((parte) => (
          <span key={parte} data-dibujo={parte} dangerouslySetInnerHTML={{ __html: dibujo(parte, fondo) }} />
        ))}
      </span>
    </span>
  );
}
