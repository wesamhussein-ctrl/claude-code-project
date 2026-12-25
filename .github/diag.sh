P=com.adalati.mymuscle; mkdir -p shots
adb install -r mobile/android/app/build/outputs/apk/release/app-release.apk
for k in 1 2 3; do
adb logcat -c; adb shell am force-stop $P; adb shell am start -W -n $P/.MainActivity | grep -i time
sleep 14; adb exec-out screencap -p > shots/$k.png
adb forward tcp:9222 localabstract:webview_devtools_remote_$(adb shell pidof $P | tr -d '\r'); node .github/diag.mjs $k
sleep 1; adb exec-out screencap -p > shots/$k-after.png
adb logcat -d | grep -iE "chromium|gralloc|EGL|GLES|cr_|context" | grep -viE "vsync|SELinux" | cut -c1-260 | sort -u -k6 | tail -25 | sed "s/^/LOG$k /"
done
python3 .github/look.py
