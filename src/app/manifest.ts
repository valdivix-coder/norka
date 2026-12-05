import type { MetadataRoute } from "next";

// Ícono definitivo de la app (guía gráfica 4.0, sección 3.4). Los PNG están en public/icons.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "remo",
    short_name: "remo",
    start_url: "/",
    display: "standalone",
    background_color: "#0B0A1A",
    theme_color: "#0B0A1A",
    icons: [
      { src: "/icons/remo-icono-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/remo-icono-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/remo-icono-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
