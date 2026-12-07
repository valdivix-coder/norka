"use client";
import "./tokens.css";
import "./fuentes.css";
import { PantallaError } from "@/components/interfaz/PantallaError";
// Error en el diseño raíz: debe traer su propio <html> y <body> (Next 16).
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="es-CL">
      <body><title>remo</title><PantallaError retry={retry} /></body>
    </html>
  );
}
