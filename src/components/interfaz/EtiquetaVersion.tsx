import { VERSION_REMO, compilacionCorta, fechaCorta } from "@/lib/version";
import estilos from "./bienvenida.module.css";

/** Última línea de la portada y de la cuenta: «remo  v1.15 · 13 dic 2026 · 8ccf59e». El último dato cambia solo en cada publicación. */
export function EtiquetaVersion() {
  return (
    <p className={estilos.version}>
      <span className={estilos.versionNombre}>remo</span>
      <span>v{VERSION_REMO.numero}</span>
      <span aria-hidden="true" className={estilos.versionPunto}>·</span>
      <time dateTime={VERSION_REMO.fecha}>{fechaCorta(VERSION_REMO.fecha)}</time>
      <span aria-hidden="true" className={estilos.versionPunto}>·</span>
      <span>{compilacionCorta()}</span>
    </p>
  );
}
