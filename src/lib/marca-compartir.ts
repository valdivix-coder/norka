import type { Metadata } from "next";
import { interfaz } from "@/mensajes/es-CL";
import { nombreInstalado } from "@/lib/marca-instalacion";

const imagen = {
  url: "/remo-compartir-v1.jpg",
  type: "image/jpeg",
  width: 1200,
  height: 630,
  alt: "remo. Lo que la familia tiene que hacer, en un solo lugar.",
};

export function metadatosDePortada(): Metadata {
  const host = process.env.VERCEL_ENV === "production"
    ? process.env.VERCEL_PROJECT_PRODUCTION_URL
    : process.env.VERCEL_BRANCH_URL ?? process.env.VERCEL_URL;
  const origen = process.env.NORKA_ORIGEN_ENTRADA ??
    (host ? "https://" + host : "http://localhost:3000");

  return {
    metadataBase: new URL(origen),
    title: nombreInstalado,
    description: interfaz.descripcion,
    robots: process.env.VERCEL_ENV === "preview" ? { index: false } : undefined,
    openGraph: {
      type: "website",
      locale: "es_CL",
      url: "/",
      siteName: nombreInstalado,
      title: nombreInstalado,
      description: interfaz.descripcion,
      images: [imagen],
    },
    twitter: {
      card: "summary_large_image",
      title: nombreInstalado,
      description: interfaz.descripcion,
      images: [imagen],
    },
  };
}
