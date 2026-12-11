"use client";
import { PantallaError } from "@/components/interfaz/PantallaError";
// Límite de error de toda la app (Next 16: prop `retry`). Reemplaza la pantalla genérica en inglés.
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return <PantallaError retry={retry} />;
}
