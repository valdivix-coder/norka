import { EntradaUnica } from "@/components/interfaz/EntradaUnica";
import { metadatosDePortada } from "@/lib/marca-compartir";

export const metadata = metadatosDePortada();

export default function Entrada({ searchParams }: { searchParams: Promise<{ code?: string; error?: string; siguiente?: string }> }) {
  return <EntradaUnica searchParams={searchParams} portada />;
}
