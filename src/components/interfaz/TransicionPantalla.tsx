// Transición entre pantallas (guía 4.0 §9.4): la pantalla saliente se funde (120 ms, curva-entrada) y la entrante
// se funde y sube 8 px (220 ms, curva-salida). La cabecera y la barra inferior quedan quietas (ancla espacial).
// Se usa desde template.tsx, que se vuelve a montar en cada navegación; así no anima refrescos ni cambios
// internos de una pantalla. Sin soporte del navegador, la app funciona igual y simplemente no anima.
import { ViewTransition, type ReactNode } from "react";

export function TransicionPantalla({ children }: { children: ReactNode }) {
  return <ViewTransition enter="pantalla-entra" exit="pantalla-sale" default="none">{children}</ViewTransition>;
}
