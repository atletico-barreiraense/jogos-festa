#!/usr/bin/env bash
# ============================================================
# Assina o APK com a chave SECRETA, sem obrigar ninguém a reinstalar.
#
# A chave antiga (android/app/jogos-festa.keystore) já foi pública: não protege mais nada.
# Ela só serve para "passar o bastão": uma linhagem, assinada por ela, diz ao Android que a
# chave nova é a sucessora.
#   - Android 9 ou mais novo: passa a valer só a chave secreta.
#   - Android 7 e 8: não conhecem linhagem, e continuam na chave antiga.
#
# Uso: assinar-apk.sh entrada.apk saida.apk
# Variáveis: CHAVE_ARQUIVO, CHAVE_SENHA e CHAVE_DIGITAL (SHA-256 esperado do certificado, em minúsculas).
# ============================================================
set -euo pipefail
ENTRADA=$1
SAIDA=$2
PASTA=$(mktemp -d)
trap 'rm -rf "$PASTA"' EXIT

ANTIGA="$(dirname "$0")/../../android/app/jogos-festa.keystore"
export SENHA_ANTIGA=jogosdefesta # pública, igual à do build.gradle
DIGITAL_ANTIGA=a235f64960a5b5093c8bad06a5951d95006b4ff80840e1f917603e9af00f7d72

APKSIGNER=${APKSIGNER:-$(ls -d "$ANDROID_HOME"/build-tools/*/apksigner | sort -V | tail -1)}
ANTIGO=(--ks "$ANTIGA" --ks-key-alias jogos-festa --ks-pass env:SENHA_ANTIGA)
NOVO=(--ks "$CHAVE_ARQUIVO" --ks-key-alias "${CHAVE_APELIDO:-upload}" --ks-pass env:CHAVE_SENHA)

"$APKSIGNER" rotate --out "$PASTA/linhagem" --old-signer "${ANTIGO[@]}" --new-signer "${NOVO[@]}"
"$APKSIGNER" sign "${ANTIGO[@]}" --next-signer "${NOVO[@]}" --lineage "$PASTA/linhagem" \
  ${ROTACAO_DESDE---rotation-min-sdk-version 28} --out "$SAIDA" "$ENTRADA"

# Confere, como cada Android faria, de quem é a assinatura
conferir() { # versão do Android (API), digital esperada
  local achada
  achada=$("$APKSIGNER" verify --print-certs --min-sdk-version "$1" --max-sdk-version "$1" "$SAIDA" \
    | sed -n 's/.*certificate SHA-256 digest: //p')
  if [ "$achada" != "$2" ]; then
    echo "::error::Assinatura errada para o Android API $1: ${achada:-nenhuma}"
    exit 1
  fi
}
for api in 24 27; do conferir "$api" "$DIGITAL_ANTIGA"; done
for api in 28 30 32 33 34 36; do conferir "$api" "$CHAVE_DIGITAL"; done
echo "::notice::APK assinado com a chave secreta (Android 9 ou mais novo) ✅"
