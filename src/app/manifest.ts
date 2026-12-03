import type { MetadataRoute } from "next";
import { nombreInstalado, colorDeInstalacion } from "@/lib/marca-instalacion";
import { interfaz } from "@/mensajes/es-CL";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: nombreInstalado,
    short_name: nombreInstalado,
    description: interfaz.descripcion,
    lang: "es-CL",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: colorDeInstalacion,
    theme_color: colorDeInstalacion,
    icons: [
      { src: "/remo-192-v1.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/remo-512-v1.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/remo-maskable-512-v1.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
