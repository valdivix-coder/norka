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
# DIAGNÓSTICO, no se fusiona: repite dos recorridos y cuenta fallas.
set +e
for i in 1 2 3 4; do
 for t in movimiento movimiento movimiento entendi; do
  "$PYTHON" tests/navegador/$t.py > "$tmp/d.log" 2>&1; c=$?
  echo "DIAG $t $c $(grep -oE "AssertionError.{0,60}|'ms': [0-9]+|waiting for.{0,120}" "$tmp/d.log" | tail -3 | tr '\n' ' ')"
  [ $t = movimiento ] && [ $c = 0 ] && grep -oE '"detalle": \{[^}]*' "$tmp/d.log" >/dev/null && echo "DIAG ms $(grep -oE '"ms": [0-9]+' "$tmp/d.log" | tr '\n' ' ')"
 done
done
exit 0
