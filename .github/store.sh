P=com.adalati.mymuscle; mkdir -p shots; adb install -r mobile/android/app/build/outputs/apk/release/app-release.apk
adb logcat -c; adb shell am start -W -n $P/.MainActivity | grep -i totaltime; sleep 25; adb exec-out screencap -p > shots/1-home.png; sleep 75; adb exec-out screencap -p > shots/2-store.png
adb shell pidof $P > /dev/null && echo "STILL RUNNING" || echo "APP CLOSED"; adb logcat -d | grep -E "FATAL|AndroidRuntime|PROBE|NativePurch" | cut -c1-220 | head -60
python3 .github/look.py
