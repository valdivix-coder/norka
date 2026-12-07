import type { ReactNode } from "react";
import { TransicionPantalla } from "@/components/interfaz/TransicionPantalla";

export default function Template({ children }: { children: ReactNode }) {
  return <TransicionPantalla><div>{children}</div></TransicionPantalla>;
}
