/* سياسة الخصوصية بالعربي والإنكليزي. store = نسخة App Store و Google Play. PRIVACY.md يُولَّد من هنا: node tools/privacy.js */
const PRIVACY = store => ({
  ar: [
    ['باختصار', 'لا نطلب منك حساباً، ولا نجمع بياناتك، ولا نعرض إعلانات، ولا نتتبعك.'],
    ['ما يُحفظ على جهازك', 'سجل تمارينك وأوزانك وكورسك وإعداداتك، والعمر والطول والوزن إذا كتبتها في حاسبة السعرات. كلها تبقى على جهازك ولا تُرسل إلينا. قد يحفظها جهازك ضمن نسخته الاحتياطية على iCloud أو Google حسب إعداداتك أنت.'],
    store ? ['الاشتراك', 'الشراء والدفع يتمان بالكامل عند App Store أو Google Play. لا نرى بطاقتك ولا اسمك، والتطبيق يسأل المتجر فقط إذا كان الاشتراك فعّالاً.']
      : ['الاشتراك والكورس الشخصي', 'الدفع يتم على موقع PayPal أو Wise ولا نرى بطاقتك. رقم الجهاز رقم عشوائي ينشئه التطبيق، ويصلنا فقط إذا أرسلته أنت مع الإيصال. إذا طلبت كورساً شخصياً، فبياناتك وصورك ترسلها أنت مباشرة للمدرب، والتطبيق لا يحفظ الصور ولا يرسلها.'],
    ['حذف بياناتك', 'احذف التطبيق أو بياناته من جهازك فتُحذف معه. لا توجد نسخة منها عندنا.' + (store ? ' حذف التطبيق لا يلغي الاشتراك، فألغه من إعدادات حسابك في المتجر.' : '')],
    ['التواصل معنا', store ? 'تجد وسيلة التواصل في صفحة التطبيق داخل المتجر.' : 'راسلنا من صفحة الاشتراك داخل التطبيق.'],
    ['التحديثات', 'إذا تغيّرت هذه السياسة نكتب التغيير هنا. آخر تحديث: 29 كانون الأول 2026.'],
  ],
  en: [
    ['In short', 'There is no account, no data collection, no ads and no tracking.'],
    ['What stays on your device', 'Your workout log, weights, course and settings, and your age, height and weight if you enter them in the calorie calculator. All of it stays on your device and is never sent to us. Your device may include it in its own iCloud or Google backup, depending on your settings.'],
    store ? ['Subscription', 'Purchases and payments are handled entirely by the App Store or Google Play. We never see your card or your name. The app only asks the store whether the subscription is active.']
      : ['Subscription and personal course', 'Payment happens on the PayPal or Wise website and we never see your card. The device ID is a random number the app creates, and it reaches us only if you send it with your receipt. If you ask for a personal course, you send your details and photos straight to the coach. The app never stores or sends the photos.'],
    ['Deleting your data', 'Delete the app or its data from your device and it is gone. We hold no copy.' + (store ? ' Deleting the app does not cancel a subscription. Cancel it in your store account settings.' : '')],
    ['Contact', store ? 'You will find our contact details on the app’s page in the store.' : 'Message us from the subscription page in the app.'],
    ['Changes', 'If this policy changes, we will write the change here. Last updated: 29 December 2026.'],
  ],
});
if (typeof module !== 'undefined') module.exports = PRIVACY;
