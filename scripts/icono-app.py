"""Genera todos los tamaños del ícono de app de Remo 4.0 (§3.4) desde el SVG original.
Requiere rsvg-convert y Pillow. Uso: python3 scripts/icono-app.py
Todos los PNG salen sin transparencia (RGB) y de esquinas rectas: cada sistema aplica su máscara."""
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
FUENTE = RAIZ / "docs/marca/icono-app/remo-icono.svg"
EXPORT = RAIZ / "docs/marca/icono-app/exportaciones"

# Archivos que sirve la app (rutas con versión: v2 evita que los teléfonos conserven el ícono anterior).
APP = {
    "public/remo-192-v2.png": 192,
    "public/remo-512-v2.png": 512,
    # El horizonte queda a 401 de 410 px del centro (límite 40 % del lado): el ícono ya cabe en la zona segura maskable.
    "public/remo-maskable-512-v2.png": 512,
    "public/icono-tienda.png": 1024,
    "src/app/apple-icon.png": 180,
}
IOS = [1024, 180, 167, 152, 120, 87, 80, 76, 60, 58, 40, 29, 20]
ANDROID = {"mdpi-48": 48, "hdpi-72": 72, "xhdpi-96": 96, "xxhdpi-144": 144, "xxxhdpi-192": 192, "play-store-512": 512}
REDES = {"whatsapp-perfil-640": 640, "redes-perfil-800": 800, "redes-perfil-400": 400}


def dibujar(lado, destino, temporal):
    bruto = Path(temporal) / "bruto.png"
    subprocess.run(["rsvg-convert", "-w", str(lado), "-h", str(lado), str(FUENTE), "-o", str(bruto)], check=True)
    imagen = Image.open(bruto).convert("RGBA")
    plano = Image.new("RGB", imagen.size, "#0B0A1A")
    plano.paste(imagen, mask=imagen.getchannel("A"))
    destino.parent.mkdir(parents=True, exist_ok=True)
    plano.save(destino, optimize=True)


def main():
    with TemporaryDirectory() as temporal:
        for ruta, lado in APP.items():
            dibujar(lado, RAIZ / ruta, temporal)
        for lado in IOS:
            dibujar(lado, EXPORT / "ios" / f"remo-ios-{lado}.png", temporal)
        for nombre, lado in ANDROID.items():
            dibujar(lado, EXPORT / "android" / f"remo-android-{nombre}.png", temporal)
        dibujar(1024, EXPORT / "tiendas" / "remo-app-store-1024.png", temporal)
        for nombre, lado in REDES.items():
            dibujar(lado, EXPORT / "redes" / f"remo-{nombre}.png", temporal)


if __name__ == "__main__":
    main()
