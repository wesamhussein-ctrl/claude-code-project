P=com.adalati.mymuscle; G=com.google.android.gms.persistent; mkdir -p shots; adb install -r mobile/android/app/build/outputs/apk/release/app-release.apk; adb logcat -G 16M; adb shell dumpsys package com.google.android.webview | grep -m1 versionName | sed 's/^/RUN0 webview /'
pid() { adb shell pidof $1 | tr -d '\r'; }
conn() { adb shell dumpsys activity providers com.google.android.gms/.fonts.provider.FontsProvider | grep -E -- "-> .*$P" | sed "s/^/CONN$1 /" | head -3; }
adb logcat -b all -c; adb shell am start -W -n $P/.MainActivity | grep -i totaltime; sleep 4; A=$(pid $P); echo "RUN1 pid $A"
for i in $(seq 1 30); do sleep 3; [ $i = 4 ] && conn 1; [ "$(pid $P)" = "$A" ] || { echo "RUN1 GONE after $((i*3+4))s"; break; }; done
[ "$(pid $P)" = "$A" ] && echo "RUN1 STILL RUNNING" || echo "RUN1 APP CLOSED"; adb exec-out screencap -p > shots/1.png
adb logcat -b events -d | grep -E "am_kill|am_proc_died" | grep -E "$P,|gms.persistent," | sed "s/^/EVENT1 /" | cut -c1-240 | head -8
adb root; sleep 6
for k in 2 3 4 5; do
adb logcat -b events -c; adb shell am force-stop $P; adb shell am start -W -n $P/.MainActivity | grep -i totaltime; sleep 14; A=$(pid $P); B=$(pid $G); conn $k
adb shell kill -9 $B; sleep 6; echo "RUN$k app $A->$(pid $P) google $B->$(pid $G)"; [ -n "$A" ] && [ "$(pid $P)" = "$A" ] && echo "RUN$k STILL RUNNING" || echo "RUN$k APP CLOSED"
adb logcat -b events -d | grep -E "am_kill" | grep -E "$P," | sed "s/^/EVENT$k /" | cut -c1-240 | head -3
done
adb exec-out screencap -p > shots/2.png; python3 .github/look.py
