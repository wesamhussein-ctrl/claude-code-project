P=com.adalati.mymuscle; F=/data/data/$P/shared_prefs/CapacitorStorage.xml; adb install -r mobile/android/app/build/outputs/apk/release/app-release.apk; adb root; sleep 6
adb shell am start -W -n $P/.MainActivity > /dev/null; sleep 60
for k in 1 2 3 4 5 6; do adb shell am force-stop $P; adb shell am start -W -n $P/.MainActivity > /dev/null; sleep $((9 + k)); adb shell kill -9 $(adb shell pidof $P | tr -d '\r'); sleep 1
W=$(adb shell cat $F | grep -oE '&quot;k&quot;:[0-9]+' | grep -oE '[0-9]+$'); adb shell am start -W -n $P/.MainActivity > /dev/null; sleep 5; R=$(adb shell cat $F | grep 'name="seen"' | grep -oE '>[0-9]+<' | tr -d '<>'); echo "KILL$k last saved $W, after reopening $R, lost $((W-R)) seconds"; done
