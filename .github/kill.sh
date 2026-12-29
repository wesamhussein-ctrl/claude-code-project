P=com.adalati.mymuscle; F=/data/data/$P/shared_prefs/CapacitorStorage.xml; adb install -r mobile/android/app/build/outputs/apk/release/app-release.apk; adb root; sleep 6
k() { adb shell cat $F | grep -oE '&quot;k&quot;:[0-9]+' | grep -oE '[0-9]+$'; }
v() { adb shell cat $F | grep "name=\"$1\"" | grep -oE '>[0-9]+<' | tr -d '<>'; }
adb shell am start -W -n $P/.MainActivity > /dev/null; sleep 60; adb shell am force-stop $P; adb shell am start -W -n $P/.MainActivity > /dev/null; sleep 9
for n in 1 2 3 4 5 6 7 8 9 10; do A=$(k); C=no; T=$(( $(date +%s) + 25 )); while [ $(date +%s) -lt $T ]; do B=$(k); [ -n "$B" ] && [ "$B" != "$A" ] && { C=yes; break; }; done
adb shell kill -9 $(adb shell pidof $P | tr -d '\r'); sleep 1; B=$(k); L=$(v loads); adb shell am start -W -n $P/.MainActivity > /dev/null; sleep 10; echo "KILL$n changed $C saved ${B:-?} reopened $(v seen) page loads $(( $(v loads) - L ))"; done
