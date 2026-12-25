#!/bin/bash
# يبني نسخة الآيفون بلا توقيع، ويشغّلها على آيفون وهمي ويصوّر الشاشة
set -o pipefail; mkdir -p shots; P=com.adalati.mymuscle
say(){ echo "::notice title=ios::$*"; }; die(){ echo "::error title=ios::$*"; exit 1; }
U=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];print([x['udid'] for k in sorted(d) if 'iOS' in k for x in d[k] if x['name'].startswith('iPhone')][-1])")
xcrun simctl boot $U & 
(cd mobile/ios/App && xcodebuild -project App.xcodeproj -scheme App -configuration Release -sdk iphonesimulator -destination "id=$U" -derivedDataPath $RUNNER_TEMP/dd CODE_SIGNING_ALLOWED=NO build) > shots/build.log 2>&1 || { grep -E "error:" shots/build.log | head -5 | while read l; do echo "::error title=ios build::$l"; done; die "build failed"; }
say "build succeeded: $(xcodebuild -version | tr '\n' ' ')"
xcrun simctl bootstatus $U -b >/dev/null; APP=$(find $RUNNER_TEMP/dd/Build/Products -maxdepth 2 -name "*.app" | head -1); xcrun simctl install $U "$APP" || die install
PID=$(xcrun simctl launch $U $P | awk '{print $2}'); sleep 30; xcrun simctl io $U screenshot shots/1-home.png
kill -0 $PID 2>/dev/null && say "app still running after 30s on $(xcrun simctl list devices | grep $U | sed 's/ (.*//')" || die "app closed by itself"
