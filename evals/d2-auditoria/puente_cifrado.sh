#!/usr/bin/env bash
# Puente de custodia cifrada D2 (sin proveedor). Clave pública RSA-3072 + AES-256 por archivo; nada en claro en Git ni en registros.
#   clave      (CI)        : genera el par; imprime la pública y la privada cifrada con $D2_CUSTODIA_PASSWORD (secreto existente).
#   empaquetar (ejecutor)  : PUB.pem ORIG-A.json ORIG-B.json SALIDA/  → partes base64 de texto + clave AES envuelta + sello.
#   verificar  (CI)        : DIR/ PRIV.pem.enc → descifra en /tmp, comprueba SHA256, regenera normalizados y comprueba sus huellas.
set -euo pipefail
umask 077
sha(){ sha256sum "$1" | cut -d' ' -f1; }
case "${1:-}" in
clave)
  : "${D2_CUSTODIA_PASSWORD:?falta secreto}"
  d=$(mktemp -d); trap 'rm -rf "$d"' EXIT
  openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out "$d/priv.pem" 2>/dev/null
  openssl pkey -in "$d/priv.pem" -pubout -out "$d/pub.pem"
  openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -md sha256 -salt -a -pass env:D2_CUSTODIA_PASSWORD -in "$d/priv.pem" -out "$d/priv.pem.enc"
  echo "=== CLAVE-PUBLICA.pem (sha256 $(sha "$d/pub.pem")) ==="; cat "$d/pub.pem"
  echo "=== CLAVE-PRIVADA.pem.enc (sha256 $(sha "$d/priv.pem.enc")) ==="; cat "$d/priv.pem.enc"
  echo "=== FIN ===";;
empaquetar)
  pub=$2; a=$3; b=$4; out=$5; mkdir -p "$out"
  t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
  cp "$a" "$t/ORIG-A.json"; cp "$b" "$t/ORIG-B.json"
  tar -C "$t" -czf "$t/votos.tar.gz" ORIG-A.json ORIG-B.json
  openssl rand -hex 32 > "$t/k"
  openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -md sha256 -salt -a -pass file:"$t/k" -in "$t/votos.tar.gz" -out "$t/votos.enc"
  openssl pkeyutl -encrypt -pubin -inkey "$pub" -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256 -in "$t/k" | base64 -w 76 > "$out/CLAVE-ENVUELTA.b64"
  split -l 800 -d -a 2 --additional-suffix=.b64 "$t/votos.enc" "$out/VOTOS-D2.enc.parte-"
  python3 -I - "$out" "$(sha "$t/ORIG-A.json")" "$(sha "$t/ORIG-B.json")" "$(sha "$t/votos.tar.gz")" "$(sha "$t/votos.enc")" "$(sha "$pub")" <<'PY'
import json,os,sys,hashlib
out,a,b,tar,enc,pub=sys.argv[1:]
partes=sorted(f for f in os.listdir(out) if f.startswith("VOTOS-D2.enc.parte-"))
json.dump({"protocolo":"D2-custodia-votos-1","originales":{"ORIG-A.json":a,"ORIG-B.json":b},"tarGz":tar,"cifradoUnido":enc,
 "partes":{p:hashlib.sha256(open(os.path.join(out,p),"rb").read()).hexdigest() for p in partes},
 "claveEnvuelta":hashlib.sha256(open(os.path.join(out,"CLAVE-ENVUELTA.b64"),"rb").read()).hexdigest(),"clavePublica":pub,
 "cifrado":"AES-256-CBC PBKDF2 600000 SHA-256 (clave aleatoria de 32 bytes) + RSA-3072 OAEP SHA-256"},open(os.path.join(out,"SELLO-VOTOS.json"),"w"),indent=1)
PY
  echo "EMPAQUETADO: $(ls "$out" | wc -l) archivos de texto en $out; sin texto en claro";;
verificar)
  dir=$2; privenc=$3; : "${D2_CUSTODIA_PASSWORD:?falta secreto}"
  t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
  openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -md sha256 -a -pass env:D2_CUSTODIA_PASSWORD -in "$privenc" -out "$t/priv.pem"
  base64 -d "$dir/CLAVE-ENVUELTA.b64" | openssl pkeyutl -decrypt -inkey "$t/priv.pem" -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256 -out "$t/k"
  cat "$dir"/VOTOS-D2.enc.parte-*.b64 > "$t/votos.enc"
  openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -md sha256 -a -pass file:"$t/k" -in "$t/votos.enc" -out "$t/votos.tar.gz"
  mkdir "$t/x"; tar -C "$t/x" -xzf "$t/votos.tar.gz"
  python3 -I - "$dir/SELLO-VOTOS.json" "$t" <<'PY'
import json,sys,hashlib,subprocess,os
s=json.load(open(sys.argv[1])); t=sys.argv[2]; h=lambda p:hashlib.sha256(open(p,"rb").read()).hexdigest()
esperados={"ORIG-A.json":"f21e900f0234b3634d78fde0826345cbe98534195601c966ac1632e566fa26e7","ORIG-B.json":"b8b7622570c162f047a1cd21e6fea7f399153b33fa12c9d21d06add41b874932"}
norm={"A":("dc42dc0bf6b009641cbf02ca1a714f734d2be853a2fb7f9d9d91c747ca14b3a6","43aa4b86b1b26bf3752331da4692b688d5b2c0c97d88866d835e1064677e157a"),
      "B":("50ba58cfadb3c350a0c7026bdd4a37922182c00e24aa436883f2ffdaa5afa357","788e1bb6741d0d671782496ba0157638b1eeae826600d0ecd1baadb0814811a2")}
assert h(t+"/votos.tar.gz")==s["tarGz"], "tar distinto del sello"
for f,v in esperados.items():
    assert h(f"{t}/x/{f}")==v==s["originales"][f], f"{f} no coincide"
for j,(n,l) in norm.items():
    subprocess.run([sys.executable,"-I","evals/d2-auditoria/normalizar_votos.py",f"{t}/x/ORIG-{j}.json",f"{t}/N-{j}.json",f"{t}/L-{j}.json",f"{t}/R-{j}.json"],check=True,stdout=subprocess.DEVNULL)
    assert h(f"{t}/N-{j}.json")==n and h(f"{t}/L-{j}.json")==l, f"normalizado {j} no coincide"
print("CUSTODIA_VOTOS_OK", json.dumps({"originales":2,"normalizados":2,"laterales":2,"tar":s["tarGz"]}))
PY
  if [ -n "${D2_DESTINO:-}" ]; then mkdir -p "$D2_DESTINO"; cp "$t"/x/ORIG-*.json "$t"/N-*.json "$D2_DESTINO"/; fi;;
*) echo "uso: $0 clave | empaquetar PUB A B SALIDA | verificar DIR PRIV.enc"; exit 2;;
esac
