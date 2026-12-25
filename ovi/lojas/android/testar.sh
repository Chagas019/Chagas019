# Roda dentro do emulador do GitHub: instala, abre e fotografa.
set -e
mkdir -p fotos
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb shell 'echo "chrome --disable-fre --no-default-browser-check --no-first-run" > /data/local/tmp/chrome-command-line'
adb shell am set-debug-app --persistent com.android.chrome || true
adb logcat -c
adb shell am start -W -n com.chagas019.ovi/com.google.androidbrowserhelper.trusted.LauncherActivity
sleep 2; adb exec-out screencap -p > fotos/1-abertura.png
sleep 25; adb exec-out screencap -p > fotos/2-aberto.png
adb logcat -d > fotos/registro.txt
if grep -E "FATAL EXCEPTION|Process: com.chagas019.ovi" fotos/registro.txt; then echo "O app fechou sozinho"; exit 1; fi
adb shell dumpsys activity activities | grep -E "ResumedActivity" | tee fotos/tela.txt
