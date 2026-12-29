# نسخة الأندرويد والآيفون

نفس التطبيق الموجود في `app/`، مغلّف بـ Capacitor. أي تعديل يصير في `app/`، ثم واحد من هذين:

- `npm run sync`: نسخة البيع المباشر (ملف APK) بأكواد التفعيل و PayPal و Wise.
- `npm run sync:store`: نسخة App Store و Google Play. الاشتراك من المتجر نفسه، وتُحذف منها روابط الدفع والأكواد والكورس الشخصي لأن المتجرين يمنعانها. رمز الاشتراك في `app/config.js` باسم `storeProduct`.

## أندرويد
يحتاج Node 24 وJava 21 وAndroid SDK 37.
```
cd mobile && npm ci && npm run sync
export MM_KEYSTORE=/مكان/my-muscle.jks MM_KEYSTORE_PASS=...
cd android && ./gradlew assembleRelease bundleRelease
```
- `app-release.apk` للتثبيت المباشر على التلفون.
- `app-release.aab` لمتجر Google Play، ويُبنى بعد `npm run sync:store`.
- لكل تحديث ارفع `versionCode` في `android/app/build.gradle`.
- مفتاح التوقيع لا يُحفظ هنا. إذا ضاع، لا يمكن تحديث التطبيق عند من ثبّته.

## آيفون
يحتاج ماك وXcode وحساب Apple Developer.
```
cd mobile && npm ci && npm run sync:store && npx cap open ios
```
ثم اختر فريقك من Signing & Capabilities، وبعدها Product ثم Archive.

## الفحص
- `npm test` يتأكد أن الاشتراك والسجل يبقيان إذا انمسحت ذاكرة المتصفح الداخلي، ويجرّب الشراء والتجربة والإلغاء والاسترجاع مع متجر وهمي.
- `.github/workflows/mobile.yml` يبني النسختين ويشغّلهما على جهاز وهمي.
