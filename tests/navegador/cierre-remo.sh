#!/usr/bin/env bash
# Uso desde la raíz, con Chromium instalado para Playwright:
# npm run build && bash tests/navegador/cierre-remo.sh
set -euo pipefail
tmp="$(mktemp -d)"
rest="" app=""
cleanup() {
  if [ -n "$app" ]; then kill "$app" 2>/dev/null || true; fi
  if [ -n "$rest" ]; then kill "$rest" 2>/dev/null || true; fi
  rm -rf "$tmp"
}
trap cleanup EXIT
test -f .next/BUILD_ID
PYTHON="${NORKA_PYTHON:-python3}"
openssl req -x509 -newkey rsa:2048 -nodes -keyout "$tmp/key.pem" -out "$tmp/cert.pem" -subj /CN=localhost -addext 'subjectAltName=DNS:localhost,IP:127.0.0.1' -days 1 >/dev/null 2>&1
PYTHONPATH=tests/navegador "$PYTHON" - "$tmp/cert.pem" "$tmp/key.pem" > "$tmp/rest.log" 2>&1 <<'PY' &
import ssl
import sys
from servidor_qa import REST, ThreadingHTTPServer

servidor = ThreadingHTTPServer(("127.0.0.1", 3198), REST)
tls = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
tls.load_cert_chain(sys.argv[1], sys.argv[2])
servidor.socket = tls.wrap_socket(servidor.socket, server_side=True)
servidor.serve_forever()
PY
rest=$!
export NODE_EXTRA_CA_CERTS="$tmp/cert.pem" SUPABASE_URL=https://127.0.0.1:3198
export SUPABASE_PUBLISHABLE_KEY=qa-local SUPABASE_SECRET_KEY=qa-local
export GEMINI_API_KEY=qa-local ENTRADA_GOOGLE=activa LABORATORIO_INVITADOS=qa@example.invalid
export NORKA_URL=http://127.0.0.1:3196 NORKA_QA_OUT="${NORKA_QA_OUT:-/tmp/remo-cierre-evidencia}"
NODE_OPTIONS="--require=$(pwd)/tests/navegador/cierre-remo.cjs" node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3196 > "$tmp/next.log" 2>&1 &
app=$!
for _ in $(seq 1 30); do
  if curl --max-time 8 -fsS "$NORKA_URL/" >/dev/null 2>&1; then break; fi
  sleep 1
done
if ! curl --max-time 8 -fsS "$NORKA_URL/" >/dev/null || ! "$PYTHON" tests/navegador/cierre-remo.py || ! "$PYTHON" tests/navegador/captura.py; then
  cat "$tmp/next.log" "$tmp/rest.log" >&2
  exit 1
fi
