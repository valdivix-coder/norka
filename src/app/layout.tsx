import "./tokens.css";
import "./fuentes.css";
import { SalidaCapturaOffline } from "@/components/familia/SalidaCapturaOffline";
import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { nombreInstalado, colorDeInstalacion } from "@/lib/marca-instalacion";

export const metadata: Metadata = {
  applicationName: nombreInstalado,
  appleWebApp: { capable: true, title: nombreInstalado, statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: colorDeInstalacion };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-CL">
      <body><SalidaCapturaOffline/>{children}</body>
    </html>
  );
}
