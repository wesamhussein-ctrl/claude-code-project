P=com.adalati.mymuscle; mkdir -p shots; adb install -r mobile/android/app/build/outputs/apk/release/app-release.apk
adb logcat -G 16M
for k in 1 2 3; do
adb logcat -b all -c; adb shell am force-stop $P; adb shell am start -W -n $P/.MainActivity | grep -i totaltime; sleep 3; A=$(adb shell pidof $P | tr -d '\r'); echo "RUN$k pid $A"
for i in $(seq 1 24); do sleep 3; [ "$(adb shell pidof $P | tr -d '\r')" = "$A" ] || { echo "RUN$k GONE after $((i*3+3))s"; break; }; done
[ "$(adb shell pidof $P | tr -d '\r')" = "$A" ] && echo "RUN$k STILL RUNNING" || echo "RUN$k APP CLOSED"
adb exec-out screencap -p > shots/$k.png
adb logcat -b crash -d | sed "s/^/CRASH$k /" | cut -c1-260 | head -60
adb logcat -b events -d | grep -E "am_(crash|kill|proc_died|anr|low_memory)" | grep -E "$P|low_memory" | sed "s/^/EVENT$k /" | cut -c1-260 | head -20
adb logcat -b main,system -d | grep -E "Capacitor/Console.*PROBE|chromium.*PROBE|lowmemorykiller|Process $P|Killing .*$P|Zygote.*signal|WebView.*(crash|gone)|libc.*Fatal" | sed "s/^/LOG$k /" | cut -c1-260 | head -30
adb shell dumpsys activity exit-info $P | grep -E "reason=|description=" | head -4 | sed "s/^/EXIT$k /"
done
python3 .github/look.py
