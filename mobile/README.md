# نسخة الأندرويد والآيفون

نفس التطبيق الموجود في `app/`، مغلّف بـ Capacitor. أي تعديل يصير في `app/`، ثم `npm run sync`.

## أندرويد
يحتاج Node 24 وJava 21 وAndroid SDK 37.
```
cd mobile && npm ci && npm run sync
export MM_KEYSTORE=/مكان/my-muscle.jks MM_KEYSTORE_PASS=...
cd android && ./gradlew assembleRelease bundleRelease
```
- `app-release.apk` للتثبيت المباشر على التلفون.
- `app-release.aab` لمتجر Google Play.
- لكل تحديث ارفع `versionCode` في `android/app/build.gradle`.
- مفتاح التوقيع لا يُحفظ هنا. إذا ضاع، لا يمكن تحديث التطبيق عند من ثبّته.

## آيفون
يحتاج ماك وXcode وحساب Apple Developer.
```
cd mobile && npm ci && npm run sync && npx cap open ios
```
ثم اختر فريقك من Signing & Capabilities، وبعدها Product ثم Archive.

## الفحص
- `npm test` يتأكد أن الاشتراك والسجل يبقيان إذا انمسحت ذاكرة المتصفح الداخلي.
- `.github/workflows/mobile.yml` يبني النسختين ويشغّلهما على جهاز وهمي.
