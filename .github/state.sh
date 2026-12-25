P=com.adalati.mymuscle; mkdir -p shots
adb install -r mobile/android/app/build/outputs/apk/release/app-release.apk
for k in 1 2 3 4 5; do
adb logcat -c; adb shell am force-stop $P; adb shell am start -W -n $P/.MainActivity | grep -i totaltime
for i in 1 2 3 4 5 6 7 8; do adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb shell cat /sdcard/u.xml | grep -q "اضغط على العضلة" && break; sleep 3; done
sleep 4; adb exec-out screencap -p > shots/$k.png
adb forward tcp:9222 localabstract:webview_devtools_remote_$(adb shell pidof $P | tr -d '\r'); timeout 40 node .github/diag.mjs $k
sleep 1; adb exec-out screencap -p > shots/$k-after.png
adb logcat -d -v brief | grep -E "chromium|GLES|gralloc|EGL|OpenGL|HWUI|adalati|Capacitor" | grep -vE "InitDefault|Vndk|audio_|ActivityManager|ActivityTask" | cut -c1-230 | sort | uniq -c | sort -rn | head -25 | sed "s/^/LOG$k /"
done
python3 .github/look.py
