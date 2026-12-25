#!/usr/bin/env bash
# Liga um Android virtual no robô do GitHub e espera ele ficar pronto. Uso: ligar-emulador.sh API
set -euo pipefail
API=$1
IMAGEM="system-images;android-$API;google_apis;x86_64"
export PATH="$ANDROID_HOME/platform-tools:$PATH"
# A mesma pasta para quem cria e para quem liga o Android virtual
export ANDROID_AVD_HOME="$HOME/.android/avd"
mkdir -p "$ANDROID_AVD_HOME"
FERRAMENTAS="$ANDROID_HOME/cmdline-tools/latest/bin"

# Deixa o emulador usar a aceleração do processador
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules > /dev/null
sudo udevadm control --reload-rules
sudo udevadm trigger --name-match=kvm

(yes || true) | "$FERRAMENTAS/sdkmanager" --install "$IMAGEM" emulator platform-tools > /dev/null
echo no | "$FERRAMENTAS/avdmanager" create avd --force -n teste -k "$IMAGEM" > /dev/null
# O Android 15 cai com pouca memória, e o 7 nem liga com muita
MEMORIA=()
if [ "$API" -ge 33 ]; then MEMORIA=(-memory 4096); fi
nohup "$ANDROID_HOME/emulator/emulator" -avd teste -no-window -no-audio -no-boot-anim -no-snapshot "${MEMORIA[@]}" \
  -gpu swiftshader_indirect > emulador.log 2>&1 &
EMULADOR=$!
export EMULADOR
timeout 420 bash -c 'until [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d "\r")" = 1 ]; do kill -0 $EMULADOR || exit 1; sleep 3; done' \
  || { tail -30 emulador.log; exit 1; }
sleep 10
adb shell input keyevent 82 || true
