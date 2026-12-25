bash mobile/test-android.sh; echo "RESULT $?"
adb forward tcp:9222 localabstract:webview_devtools_remote_$(adb shell pidof com.adalati.mymuscle | tr -d '\r'); node .github/gl.mjs; adb exec-out screencap -p > shots/5-later.png
grep -iE "context_lost|context lost|GPU process|gpu.*(hang|watchdog|crash)|chromium" shots/log.txt | cut -c1-250 | tail -12 | sed 's/^/LOG /'; python3 .github/look.py
