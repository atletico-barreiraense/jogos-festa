#!/usr/bin/env bash
# ============================================================
# Num Android virtual: instala a versão publicada, atualiza para a nova e confere que
# os dados continuam. Depois tenta trocar o app por imitações feitas com a chave antiga.
# Uso: testar-atualizacao.sh API publicado.apk novo.apk   (precisa do emulador já ligado)
# ============================================================
set -euo pipefail
API=$1
PUBLICADO=$2
NOVO=$3
APP=com.jogosdefesta.app
PASTA=$(mktemp -d)
ANTIGA="$(dirname "$0")/../../android/app/jogos-festa.keystore"
APKSIGNER=${APKSIGNER:-$(ls -d "$ANDROID_HOME"/build-tools/*/apksigner | sort -V | tail -1)}

falhar() { echo "::error::Android API $API: $1"; exit 1; }
versao() { adb shell dumpsys package $APP | tr -d '\r' | sed -n 's/.*versionName=//p' | head -1; }
marca() { adb shell "cat /data/data/$APP/files/marca-do-teste 2>/dev/null" | tr -d '\r'; }
abrir() {
  adb shell am start -W -n $APP/.MainActivity > /dev/null
  sleep 8
  [ -n "$(adb shell pidof $APP | tr -d '\r')" ] || falhar "o app $1 fechou sozinho"
}

adb root > /dev/null; sleep 3; adb wait-for-device
adb install "$PUBLICADO"
ANTES=$(versao)
abrir "publicado"
adb shell am force-stop $APP
adb shell "mkdir -p /data/data/$APP/files && echo guardado > /data/data/$APP/files/marca-do-teste"

# 1. A atualização entra por cima, sem desinstalar, e os dados ficam
adb install -r "$NOVO" || falhar "a atualização não instalou por cima da versão $ANTES"
DEPOIS=$(versao)
[ "$(marca)" = guardado ] || falhar "os dados se perderam na atualização"
abrir "novo"
echo "Android API $API: atualizou de $ANTES para $DEPOIS e manteve os dados ✅"

# 2. Imitações feitas com a chave antiga (que é pública)
export SENHA=jogosdefesta
"$APKSIGNER" sign --ks "$ANTIGA" --ks-pass env:SENHA --out "$PASTA/so-antiga.apk" "$NOVO"
keytool -genkeypair -keystore "$PASTA/falsa.jks" -storepass $SENHA -alias falsa -keyalg RSA -keysize 2048 \
  -validity 9999 -dname "CN=Imitacao" 2> /dev/null
"$APKSIGNER" rotate --out "$PASTA/linhagem" --old-signer --ks "$ANTIGA" --ks-pass env:SENHA --new-signer --ks "$PASTA/falsa.jks" --ks-pass env:SENHA
"$APKSIGNER" sign --ks "$ANTIGA" --ks-pass env:SENHA --next-signer --ks "$PASTA/falsa.jks" --ks-pass env:SENHA \
  --lineage "$PASTA/linhagem" --rotation-min-sdk-version 28 --out "$PASTA/herdeira-falsa.apk" "$NOVO"
for imitacao in so-antiga herdeira-falsa; do
  RESPOSTA=$(adb install -r "$PASTA/$imitacao.apk" 2>&1 || true)
  if [ "$API" -lt 28 ]; then
    echo "Android API $API: imitação $imitacao -> $(echo "$RESPOSTA" | tail -1) (esperado: aqui ainda vale a chave antiga)"
  elif echo "$RESPOSTA" | grep -q "INSTALL_FAILED_UPDATE_INCOMPATIBLE"; then
    echo "Android API $API: imitação $imitacao recusada ✅"
  else
    falhar "imitação $imitacao não foi recusada pela assinatura: $RESPOSTA"
  fi
done
[ "$(versao)" = "$DEPOIS" ] && [ "$(marca)" = guardado ] || falhar "o app verdadeiro mudou depois das imitações"
