#!/bin/bash
# يثبّت التطبيق على الجهاز الوهمي، يفتحه، ويتأكد أن الشاشة الأولى ظهرت وأن زر الرجوع يعمل
mkdir -p shots; P=com.adalati.mymuscle; bad=0
say(){ echo "::notice title=android::$*"; }; fail(){ echo "::error title=android::$*"; bad=1; }
text(){ adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb pull -q /sdcard/u.xml shots/ui.xml >/dev/null 2>&1; cat shots/ui.xml; }
tap(){ local b; b=$(text | grep -oE "(text|content-desc)=\"$1\"[^>]*bounds=\"\[[0-9]+,[0-9]+\]\[[0-9]+,[0-9]+\]" | head -1 | grep -oE '\[[0-9]+,[0-9]+\]\[[0-9]+,[0-9]+\]' | tr -c '0-9\n' ' '); [ -z "$b" ] && return 1; set -- $b; adb shell input tap $((($1+$3)/2)) $((($2+$4)/2)); }
adb install -r mobile/android/app/build/outputs/apk/release/app-release.apk || fail install
adb logcat -c; adb shell am start -W -n $P/.MainActivity
for i in $(seq 1 20); do text | grep -q "اضغط على العضلة" && break; sleep 3; done
sleep 6; adb exec-out screencap -p > shots/1-home.png
text | grep -q "اضغط على العضلة" && say "home screen shown after about $((i*3))s" || fail "home screen not found"
tap "الكورسات" || tap "كورسات" || fail "courses tab not found"; sleep 3; adb exec-out screencap -p > shots/2-courses.png; cp shots/ui.xml shots/before.xml; text >/dev/null
adb shell input keyevent 4; sleep 2; text | grep -q "اضغط على العضلة" && say "back button returns to the home screen" || fail "back button"
adb exec-out screencap -p > shots/3-back.png
adb shell am force-stop $P; adb shell am start -W -n $P/.MainActivity; sleep 8; adb exec-out screencap -p > shots/4-reopen.png
python3 -c "import PIL" 2>/dev/null || pip -q install --break-system-packages pillow; python3 - <<'PY' || bad=1
from PIL import Image
bad=0
def say(ok,t):
    global bad; bad|=not ok; print('::%s title=android::%s'%('notice' if ok else 'error',t))
for f in ('1-home','3-back','4-reopen'):
    m=Image.open('shots/%s.png'%f).convert('RGB');w,h=m.size
    if f=='1-home': say(max(m.getpixel((w//2,6))+m.getpixel((8,h-6)))<60,'system bars are black')
    p=list(m.crop((w//4,int(h*.14),w*3//4,int(h*.62))).resize((90,190)).getdata());n=sum(min(c)>110 for c in p)/len(p)
    say(n>.08,'3D body on screen in %s: %.0f%% of the stage'%(f,n*100))
raise SystemExit(bad)
PY
adb logcat -d > shots/log.txt; grep -E "FATAL EXCEPTION|Uncaught|E Capacitor" shots/log.txt | head -5 | while read l; do echo "::warning title=android log::$l"; done
grep -q "FATAL EXCEPTION" shots/log.txt && fail crash
exit $bad
