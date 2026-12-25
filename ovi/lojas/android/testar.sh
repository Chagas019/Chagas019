# Roda dentro do emulador do GitHub: instala, abre, confere e fotografa.
set -e
SITE=ovi-assistente.vercel.app
mkdir -p fotos
for i in $(seq 40); do adb shell ping -c1 -W2 $SITE >/dev/null 2>&1 && break; adb shell nslookup $SITE >/dev/null 2>&1 && break; sleep 3; done
# A versão de teste tem outra assinatura. Só aqui, o Chrome aceita o par app e site sem conferir; na loja, ele confere.
adb shell "echo 'chrome --disable-fre --no-default-browser-check --no-first-run --disable-digital-asset-link-verification-for-url=https://$SITE' > /data/local/tmp/chrome-command-line"
adb shell am set-debug-app --persistent com.android.chrome
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb logcat -c
adb shell am start -W -n com.chagas019.ovi/com.google.androidbrowserhelper.trusted.LauncherActivity
sleep 1; adb exec-out screencap -p > fotos/1-abertura.png
abriu=
for i in $(seq 12); do
  sleep 6
  adb shell uiautomator dump /sdcard/tela.xml >/dev/null 2>&1 || true
  adb exec-out cat /sdcard/tela.xml > fotos/tela.xml || true
  if grep -qi 'text="[^"]*senha' fotos/tela.xml; then abriu=sim; break; fi
done
adb exec-out screencap -p > fotos/2-aberto.png
adb logcat -d > fotos/registro.txt
[ -n "$abriu" ] || { echo "A tela de entrada do OVI não apareceu"; exit 1; }
if grep -q 'com.android.chrome:id/url_bar' fotos/tela.xml; then echo "Abriu com a barra do navegador"; exit 1; fi
if grep -q "FATAL EXCEPTION" fotos/registro.txt && grep -q "Process: com.chagas019.ovi" fotos/registro.txt; then echo "O app fechou sozinho"; exit 1; fi
echo "Abriu em tela cheia, com a entrada do OVI"
