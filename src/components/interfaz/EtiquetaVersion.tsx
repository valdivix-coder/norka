import { VERSION_REMO, fechaCorta } from "@/lib/version";
import estilos from "./bienvenida.module.css";

/** Última línea de la portada y de la cuenta: «remo  v1.0 · 5 dic 2026». */
export function EtiquetaVersion() {
  return (
    <p className={estilos.version}>
      <span className={estilos.versionNombre}>remo</span>
      <span>v{VERSION_REMO.numero}</span>
      <span aria-hidden="true" className={estilos.versionPunto}>·</span>
      <time dateTime={VERSION_REMO.fecha}>{fechaCorta(VERSION_REMO.fecha)}</time>
    </p>
  );
}
