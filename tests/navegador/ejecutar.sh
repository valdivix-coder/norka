#!/usr/bin/env bash
set -euo pipefail
# Solo REST de prueba local. Nunca se utilizan credenciales ni URL de producción.
export SUPABASE_URL=https://127.0.0.1:3193 SUPABASE_PUBLISHABLE_KEY=qa-local SUPABASE_SECRET_KEY=qa-local
export NORKA_URL=http://127.0.0.1:3191
export ENTRADA_GOOGLE=activa LABORATORIO_INVITADOS=qa@example.invalid
# 4.3: claves de avisos creadas para esta corrida; no se guardan ni llaman a ningún servicio real.
eval "$(node --input-type=module -e 'import {generateVAPIDKeys as g} from "web-push";const k=g();console.log(`export AVISOS_VAPID_PUBLICA=${k.publicKey} AVISOS_VAPID_PRIVADA=${k.privateKey}`)')"
export AVISOS_CONTACTO=https://qa.invalid AVISOS_SECRETO=qa-local-qa-local-qa-local-qa-local
export NORKA_QA_OUT="${NORKA_QA_OUT:-/tmp/norka-evidencia}"
: "${NORKA_AXE:?Configura NORKA_AXE con axe-core local}"
test -f "$NORKA_AXE"
PYTHON="${NORKA_PYTHON:-python3}"
"$PYTHON" -c 'import playwright'
mkdir -p "$NORKA_QA_OUT"
tmp="$(mktemp -d)"
export NORKA_QA_RELOJ="$tmp/reloj-semana.txt"
# axe espera a que termine la entrada de la pantalla; audita lo mismo.
{ cat "$NORKA_AXE"; printf '\n;'; cat tests/navegador/axe-quieto.js; } > "$tmp/axe.js"
export NORKA_AXE="$tmp/axe.js"
rest="" app=""
cleanup() {
  if [ -n "$app" ]; then kill "$app" 2>/dev/null || true; fi
  if [ -n "$rest" ]; then kill "$rest" 2>/dev/null || true; fi
  rm -rf "$tmp"
}
trap cleanup EXIT
openssl req -x509 -newkey rsa:2048 -nodes -keyout "$tmp/key.pem" -out "$tmp/cert.pem" -subj /CN=localhost -addext 'subjectAltName=DNS:localhost,IP:127.0.0.1' -days 1 >/dev/null 2>&1
"$PYTHON" tests/navegador/servidor_qa.py "$tmp/cert.pem" "$tmp/key.pem" > "$tmp/rest.log" 2>&1 &
rest=$!
export NODE_EXTRA_CA_CERTS="$tmp/cert.pem"
npm run build
node --import ./tests/navegador/reloj-semana.mjs node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3191 > "$tmp/next.log" 2>&1 &
app=$!
for i in $(seq 1 30); do if curl -fsS "$NORKA_URL/" >/dev/null 2>&1; then break; fi; sleep 1; done
curl -fsS "$NORKA_URL/" >/dev/null
"$PYTHON" tests/navegador/recorrido-autenticado.py
"$PYTHON" tests/navegador/catalogo.py
NORKA_URL=http://localhost:3191 "$PYTHON" tests/navegador/marca-remo.py
"$PYTHON" tests/navegador/instalacion-remo.py
"$PYTHON" tests/navegador/invitacion-laboratorio.py

"$PYTHON" tests/navegador/movimiento.py
"$PYTHON" tests/navegador/hidratacion.py
"$PYTHON" tests/navegador/plantillas.py
# Los avisos ficticios de recordatorios.py son del 17 y el 18-dic-2026 y Hoy no muestra avisos pasados:
# solo durante ese recorrido, el servidor de QA usa un día anterior a ambos.
printf '%s' 2026-12-15T12:00:00Z > "$NORKA_QA_RELOJ"
"$PYTHON" tests/navegador/recordatorios.py
rm -f "$NORKA_QA_RELOJ"
"$PYTHON" tests/navegador/avance.py
"$PYTHON" tests/navegador/buscar.py
"$PYTHON" tests/navegador/hoy-gestos.py
"$PYTHON" tests/navegador/resolver.py
"$PYTHON" tests/navegador/familia-gestion.py
"$PYTHON" tests/navegador/pagos.py
"$PYTHON" tests/navegador/captura.py
"$PYTHON" tests/navegador/cola-orden.py
"$PYTHON" tests/navegador/dia-captura.py
"$PYTHON" tests/navegador/entendi.py
"$PYTHON" tests/navegador/examen.py
"$PYTHON" tests/navegador/version.py
"$PYTHON" tests/navegador/elegir-familia.py

"$PYTHON" tests/navegador/contacto.py
"$PYTHON" tests/navegador/contacto-tarea.py
"$PYTHON" tests/navegador/avisos.py
"$PYTHON" tests/navegador/avisos-telefono.py
"$PYTHON" tests/navegador/equilibrio.py
"$PYTHON" tests/navegador/se-viene.py
"$PYTHON" tests/navegador/fechas.py
"$PYTHON" tests/navegador/ayudas.py
"$PYTHON" tests/navegador/casas.py

"$PYTHON" tests/navegador/semana.py
