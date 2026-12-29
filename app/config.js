/* إعدادات صاحب التطبيق. هذا الملف الوحيد الذي تحتاج تعديله قبل البيع. */
window.CONFIG = {
  name: 'عضلتي',
  nameEn: 'My Muscle',     // الاسم في الواجهة الإنكليزية
  lang: 'ar',              // لغة أول فتح: ar أو en، والزبون يبدلها من الأعلى
  // الدفع على PayPal: رابط PayPal.Me مالتك. اتركه فارغاً لإخفاء الزر، ونفس الشيء مع wise
  paypal: 'https://www.paypal.me/wesam7777',
  // الدفع على Wise: إما اسمك (Wisetag) مثل '@name'، أو رابط Quick Pay من Wise Business مثل 'https://wise.com/pay/business/name'
  // التطبيق يضيف المبلغ والعملة لوحده في الرابطين حسب الخطة
  wise: '@wesamh11',
  currency: 'USD',
  // أين يرسل الزبون رقم جهازه بعد الدفع ويستلم الكود؟ املأ واحداً منهما
  whatsapp: '',            // رقم دولي بدون + مثل 9647xxxxxxxxx
  contact: '',             // أو رابط تلغرام أو إنستغرام مثل https://t.me/اسمك
  plans: [
    { n: 'اشتراك شهر', en: 'One month', price: '$4.99' },
    // لإضافة خطة ثانية انسخ السطر فوق وغيّر الاسم والسعر، مثل: { n: 'سنة', en: 'Year', price: '$29.99' },
  ],
  // كورس شخصي: المدرب يشوف صور الزبون ويبني له كورساً. ضع null بدل السطر لإخفاء الخدمة
  coach: { price: '$100' },
  // رمز الاشتراك في App Store و Google Play، يُكتب نفسه في المتجرين. يخص نسخة المتاجر فقط، والسعر يُحدَّد هناك
  storeProduct: 'my_muscle_monthly',
  trialDays: 7,            // تجربة مجانية مرة واحدة لكل جهاز، 0 لإلغائها
  freePerList: 2,          // عدد التمارين المجانية لكل عضلة وهدف
  publicKey: 'mEIQYL94Wuh8yrmVgPIRcO5qPRNocDASEiSXbWN6AC0=',
};
