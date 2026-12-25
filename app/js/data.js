/* المحتوى: العضلات، التمارين، الأهداف، الكورسات. عدّل النصوص هنا بحرية. */
(function () {
'use strict';
const MUSCLES = {
  upper_chest: { n: 'الصدر العلوي', en: 'Upper chest', az: .15, y: 1.36, side: 'f' },
  chest: { n: 'الصدر', en: 'Chest', az: .2, y: 1.3, side: 'f' },
  front_delt: { n: 'الكتف الأمامي', en: 'Front delts', az: .5, y: 1.36, side: 'f' },
  side_delt: { n: 'الكتف الجانبي', en: 'Side delts', az: 1.1, y: 1.36, side: 'f' },
  rear_delt: { n: 'الكتف الخلفي', en: 'Rear delts', az: 2.7, y: 1.36, side: 'b' },
  traps: { n: 'الترابيس', en: 'Upper traps', az: 3.0, y: 1.42, side: 'b' },
  mid_back: { n: 'منتصف الظهر', en: 'Mid back', az: 3.1, y: 1.3, side: 'b' },
  lats: { n: 'المجانص', en: 'Lats', az: 2.8, y: 1.2, side: 'b' },
  lower_back: { n: 'أسفل الظهر', en: 'Lower back', az: 3.14, y: 1.06, side: 'b' },
  biceps: { n: 'البايسبس', en: 'Biceps', az: .35, y: 1.24, side: 'f' },
  triceps: { n: 'الترايسبس', en: 'Triceps', az: 2.6, y: 1.24, side: 'b' },
  forearms: { n: 'الساعد', en: 'Forearms', az: .5, y: 1.04, side: 'f' },
  abs: { n: 'البطن', en: 'Abs', az: .1, y: 1.08, side: 'f' },
  obliques: { n: 'الخواصر', en: 'Obliques', az: .75, y: 1.08, side: 'f' },
  glutes: { n: 'المؤخرة', en: 'Glutes', az: 2.8, y: .9, side: 'b' },
  quads: { n: 'الفخذ الأمامي', en: 'Quads', az: .3, y: .68, side: 'f' },
  hamstrings: { n: 'الفخذ الخلفي', en: 'Hamstrings', az: 3.0, y: .66, side: 'b' },
  adductors: { n: 'داخل الفخذ', en: 'Adductors', az: 0, y: .72, side: 'f' },
  calves: { n: 'السمانة', en: 'Calves', az: 2.9, y: .33, side: 'b' },
  shins: { n: 'مقدمة الساق', en: 'Shins', az: .5, y: .3, side: 'f' },
};
const GOALS = {
  hyper: { n: 'ضخامة', d: 'تكبير حجم العضلة', css: '#1fc95f', on: '#04150a', hot: '#0fb14c' },
  burn: { n: 'حرق دهون', d: 'صرف سعرات أعلى وراحة أقصر', css: '#f5b700', on: '#17150c', hot: '#ee7d00' },
  cut: { n: 'تنشيف', d: 'تحافظ على العضلة وتبرز تفاصيلها', css: '#5aa3ff', on: '#04101f', hot: '#1f6fe8' },
};
const PLACES = { gym: 'نادي كامل', db: 'دمبلز بالبيت', bw: 'بدون أدوات' };
const LEVELS = { 1: 'مبتدئ', 2: 'متوسط', 3: 'متقدم' };

// k: c مركّب، i عزل، h ثبات، x لياقة | eq: gym, db, bw | lv أقل مستوى
const X = (n, en, eq, lv, k, m, s, c, w) => ({ n, en, eq, lv, k, m, s, c, w });
const EX = {
  bench_press: X('بنش بار مستوي', 'Barbell bench press', 'gym', 1, 'c', ['chest'], ['upper_chest', 'front_delt', 'triceps'], ['استلقِ وثبّت قدميك على الأرض واسحب لوحي كتفيك للخلف وللأسفل.', 'أنزل البار ببطء إلى أسفل الصدر والمرفق بزاوية 45 إلى 70 درجة عن الجسم.', 'ادفع البار للأعلى مع زفير حتى تمتد الذراعان.'], ['ارتداد البار عن الصدر.', 'رفع المؤخرة عن المقعد.']),
  incline_db: X('بنش علوي دمبل', 'Incline dumbbell press', 'db', 1, 'c', ['upper_chest'], ['chest', 'front_delt', 'triceps'], ['اضبط ظهر المقعد بين 30 و 45 درجة وثبّت لوحي الكتف.', 'أنزل الدمبلز بجانب أعلى الصدر حتى تحس بتمدد العضلة.', 'ادفع للأعلى وقرّب الدمبلز من بعضها دون أن تصطدم.'], ['ميل عالٍ يحوّل الجهد للكتف.', 'إنزال سريع بلا تحكم.']),
  pushup: X('ضغط', 'Push-up', 'bw', 1, 'c', ['chest'], ['triceps', 'front_delt', 'abs'], ['ضع يديك أوسع قليلاً من الكتفين وخلّ جسمك خطاً مستقيماً.', 'انزل حتى يقترب الصدر من الأرض والمرفق مائل للخلف.', 'ادفع الأرض بعيداً حتى تمتد الذراعان. للتسهيل: أسند ركبتيك.'], ['هبوط الحوض أو رفعه.', 'فتح المرفقين 90 درجة.']),
  decline_pushup: X('ضغط بقدم مرفوعة', 'Decline push-up', 'bw', 2, 'c', ['upper_chest'], ['chest', 'front_delt', 'triceps'], ['ضع قدميك على كرسي ثابت ويديك على الأرض أوسع من الكتفين.', 'انزل بأعلى صدرك نحو الأرض وبطنك مشدود.', 'ادفع حتى تمتد ذراعاك دون تقويس الظهر.'], ['كرسي غير ثابت.', 'ترك أسفل الظهر يهبط.']),
  close_pushup: X('ضغط ضيق', 'Close-grip push-up', 'bw', 2, 'c', ['triceps'], ['chest', 'front_delt'], ['ضع يديك تحت الصدر بعرض أقل من الكتفين.', 'انزل والمرفقان ملاصقان لجسمك.', 'ادفع بقوة واعصر الترايسبس في الأعلى.'], ['فتح المرفقين للخارج.', 'نصف مدى الحركة.']),
  db_fly: X('تفتيح دمبل', 'Dumbbell fly', 'db', 2, 'i', ['chest'], ['upper_chest', 'front_delt'], ['ارفع الدمبلز فوق الصدر وراحتا اليد متقابلتان مع ثني خفيف للمرفق.', 'افتح ذراعيك بقوس واسع حتى مستوى الصدر.', 'ارجع بنفس القوس كأنك تحضن برميلاً.'], ['وزن ثقيل يحوّلها إلى ضغط.', 'النزول أعمق من راحة الكتف.']),
  cable_fly: X('كروس كيبل', 'Cable crossover', 'gym', 1, 'i', ['chest'], ['upper_chest', 'front_delt'], ['قف بين البكرتين بخطوة للأمام وميل بسيط.', 'اجمع يديك أمام الصدر بقوس مع ثبات زاوية المرفق.', 'اعصر الصدر ثانية ثم ارجع ببطء.'], ['سحب الوزن بالجسم.', 'ثني المرفق أثناء الحركة.']),
  ohp: X('ضغط كتف بار واقف', 'Overhead press', 'gym', 2, 'c', ['front_delt'], ['side_delt', 'triceps', 'upper_chest', 'abs'], ['أسند البار عند أعلى الصدر واشدد بطنك ومؤخرتك.', 'ادفع البار مستقيماً للأعلى وحرّك رأسك للخلف قليلاً ليمر.', 'اقفل ذراعيك فوق الرأس ثم أنزل بتحكم.'], ['تقويس أسفل الظهر.', 'دفع البار للأمام بدلاً من الأعلى.']),
  db_press: X('ضغط كتف دمبل جالس', 'Seated dumbbell press', 'db', 1, 'c', ['front_delt', 'side_delt'], ['triceps', 'upper_chest'], ['اجلس وظهرك مسنود والدمبلز بمستوى الأذن.', 'ادفع للأعلى حتى تقترب الدمبلز من بعضها.', 'أنزل ببطء حتى يصل المرفق تحت مستوى الكتف قليلاً.'], ['تقويس الظهر بعيداً عن المسند.', 'ضرب الدمبلز ببعضها.']),
  front_raise: X('رفرفة أمامية', 'Front raise', 'db', 1, 'i', ['front_delt'], ['upper_chest'], ['قف والدمبلز أمام الفخذين.', 'ارفع ذراعيك للأمام حتى مستوى الكتف.', 'انزل في ثانيتين أو ثلاث.'], ['المرجحة بالجسم.', 'الرفع أعلى من الكتف بلا فائدة.']),
  lateral_raise: X('رفرفة جانبية', 'Lateral raise', 'db', 1, 'i', ['side_delt'], ['traps', 'front_delt'], ['قف بميل بسيط للأمام ومرفقك مثني قليلاً.', 'ارفع ذراعيك للجانب حتى مستوى الكتف وقُد الحركة بالمرفق.', 'أنزل ببطء دون أن ترتخي في الأسفل.'], ['وزن ثقيل ومرجحة.', 'رفع الكتف نحو الأذن.']),
  cable_lateral: X('رفرفة جانبية كيبل', 'Cable lateral raise', 'gym', 2, 'i', ['side_delt'], ['traps'], ['قف جانب البكرة السفلية وامسك المقبض باليد البعيدة.', 'ارفع ذراعك للجانب حتى مستوى الكتف.', 'قاوم الكيبل في النزول، ثم بدّل الجهة.'], ['لف الجذع مع الوزن.', 'ترك الكيبل يسحبك بسرعة.']),
  rear_fly: X('رفرفة خلفية منحني', 'Bent-over reverse fly', 'db', 1, 'i', ['rear_delt'], ['mid_back', 'traps'], ['اثنِ حوضك للخلف حتى يقترب جذعك من الأفقي وظهرك مستقيم.', 'افتح ذراعيك للجانبين بمرفق مثني قليلاً.', 'اعصر الكتف الخلفي ثانية ثم انزل ببطء.'], ['رفع الجذع مع كل عدّة.', 'سحب الوزن بالترابيس.']),
  face_pull: X('سحب حبل للوجه', 'Face pull', 'gym', 1, 'i', ['rear_delt'], ['mid_back', 'traps'], ['ثبّت البكرة بمستوى الوجه وامسك الحبل بكلتا اليدين.', 'اسحب نحو أذنيك مع فتح المرفقين عالياً.', 'لفّ قبضتيك للخلف في النهاية واثبت ثانية.'], ['الميل للخلف لتحريك الوزن.', 'إنزال المرفقين للأسفل.']),
  pike_pushup: X('ضغط هرمي للكتف', 'Pike push-up', 'bw', 2, 'c', ['front_delt'], ['side_delt', 'triceps', 'upper_chest'], ['ارفع حوضك عالياً وكوّن بجسمك شكل ٨.', 'أنزل رأسك بين يديك نحو الأرض.', 'ادفع حتى تمتد ذراعاك والحوض ثابت في الأعلى.'], ['تحويلها إلى ضغط عادي بإنزال الحوض.', 'سقوط الرأس بسرعة.']),
  shrug: X('هز أكتاف دمبل', 'Dumbbell shrug', 'db', 1, 'i', ['traps'], ['forearms'], ['قف والدمبلز بجانبك وذراعاك ممدودتان.', 'ارفع كتفيك عمودياً نحو أذنيك.', 'اثبت ثانية ثم انزل حتى تحس بالتمدد.'], ['تدوير الكتفين.', 'ثني المرفقين.']),
  bb_row: X('تجديف بار منحني', 'Barbell row', 'gym', 2, 'c', ['mid_back'], ['lats', 'rear_delt', 'biceps', 'lower_back'], ['اثنِ حوضك حتى يميل جذعك نحو 45 درجة وظهرك مستقيم.', 'اسحب البار نحو أسفل البطن وقرّب لوحي الكتف.', 'أنزل حتى تمتد ذراعاك دون تغيير زاوية الجذع.'], ['تقويس الظهر.', 'رفع الجذع مع كل سحبة.']),
  db_row: X('منشار دمبل', 'One-arm dumbbell row', 'db', 1, 'c', ['lats'], ['mid_back', 'biceps', 'rear_delt'], ['أسند ركبتك ويدك على المقعد وظهرك مستوٍ.', 'اسحب الدمبل نحو الحوض لا نحو الكتف.', 'أنزل حتى تحس بتمدد المجنص ثم بدّل الجهة.'], ['لف الجذع مع السحب.', 'السحب بالبايسبس فقط.']),
  seated_row: X('سحب أرضي كيبل', 'Seated cable row', 'gym', 1, 'c', ['mid_back'], ['lats', 'biceps', 'rear_delt'], ['اجلس وركبتاك مثنيتان قليلاً وصدرك مرفوع.', 'اسحب المقبض نحو بطنك وقرّب لوحي الكتف.', 'ارجع للأمام ببطء حتى تتمدد عضلات الظهر.'], ['التأرجح للأمام والخلف.', 'رفع الكتفين.']),
  superman: X('سوبرمان', 'Superman', 'bw', 1, 'i', ['lower_back', 'mid_back'], ['glutes', 'rear_delt'], ['انبطح على بطنك وذراعاك ممدودتان للأمام.', 'ارفع صدرك وذراعيك وساقيك معاً عن الأرض.', 'اثبت ثانيتين ثم انزل ببطء.'], ['رفع الرأس بقوة للخلف.', 'حركة نفضية سريعة.']),
  pullup: X('عقلة', 'Pull-up', 'bw', 2, 'c', ['lats'], ['mid_back', 'biceps', 'forearms'], ['تعلّق بقبضة أوسع من الكتفين وراحة اليد للأمام.', 'اسحب مرفقيك للأسفل حتى يتجاوز ذقنك البار.', 'انزل بتحكم حتى تمتد الذراعان. للتسهيل: استخدم حبل مقاومة.'], ['المرجحة بالساقين.', 'نصف نزول.']),
  chinup: X('عقلة بقبضة معكوسة', 'Chin-up', 'bw', 2, 'c', ['biceps', 'lats'], ['mid_back', 'forearms'], ['امسك البار بعرض الكتفين وراحة اليد نحوك.', 'اسحب حتى يتجاوز ذقنك البار ومرفقاك أمامك.', 'انزل ببطء حتى التمدد الكامل.'], ['ثني الجسم للوصول.', 'إنزال سريع.']),
  dead_hang: X('تعلّق على البار', 'Dead hang', 'bw', 1, 'h', ['forearms'], ['lats'], ['امسك البار بعرض الكتفين واترك جسمك يتدلى.', 'اسحب كتفيك قليلاً بعيداً عن أذنيك.', 'تنفّس بهدوء واثبت حتى تضعف القبضة.'], ['ارتخاء الكتف بالكامل.', 'القفز من البار بقوة.']),
  lat_pulldown: X('سحب أمامي', 'Lat pulldown', 'gym', 1, 'c', ['lats'], ['mid_back', 'biceps'], ['اجلس وثبّت فخذيك وامسك البار أوسع من الكتفين.', 'اسحب البار نحو أعلى الصدر وأنزل مرفقيك لجانبك.', 'ارجع للأعلى ببطء حتى تتمدد المجانص.'], ['السحب خلف الرقبة.', 'الميل الزائد للخلف.']),
  straight_arm: X('سحب بذراع مستقيمة', 'Straight-arm pulldown', 'gym', 2, 'i', ['lats'], ['triceps', 'abs'], ['قف أمام البكرة العالية بميل بسيط.', 'اسحب البار بقوس نحو فخذيك وذراعاك شبه ممدودتين.', 'ارجع ببطء حتى مستوى الرأس.'], ['ثني المرفق وتحويلها للترايسبس.', 'مرجحة الجذع.']),
  db_pullover: X('بول أوفر دمبل', 'Dumbbell pullover', 'db', 2, 'i', ['lats'], ['chest', 'triceps'], ['استلقِ وامسك دمبلاً واحداً بكلتا اليدين فوق الصدر.', 'أنزل الدمبل خلف رأسك بقوس والمرفق مثني قليلاً.', 'ارجعه فوق الصدر بعصر المجانص.'], ['تقويس أسفل الظهر.', 'نزول أبعد من مرونة الكتف.']),
  inverted_row: X('تجديف معكوس', 'Inverted row', 'bw', 1, 'c', ['mid_back'], ['lats', 'biceps', 'rear_delt'], ['تعلّق تحت بار منخفض ثابت وكعباك على الأرض.', 'اسحب صدرك نحو البار وجسمك مستقيم.', 'انزل ببطء. للتسهيل: ارفع البار أو اثنِ ركبتيك.'], ['هبوط الحوض.', 'سند غير ثابت.']),
  deadlift: X('ديدليفت', 'Deadlift', 'gym', 2, 'c', ['lower_back', 'glutes'], ['hamstrings', 'traps', 'quads', 'forearms'], ['قف والبار فوق منتصف القدم وامسكه وظهرك مستقيم.', 'اشدد بطنك وادفع الأرض بقدميك والبار ملاصق للساق.', 'اقفل الحوض في الأعلى ثم أنزل البار بنفس المسار.'], ['تقويس أسفل الظهر.', 'ابتعاد البار عن الجسم.']),
  bird_dog: X('الطائر والكلب', 'Bird dog', 'bw', 1, 'i', ['lower_back'], ['glutes', 'abs'], ['ابدأ على يديك وركبتيك وظهرك مستوٍ.', 'مدّ ذراعاً والساق المعاكسة حتى تستقيما مع الجذع.', 'اثبت ثانيتين ثم بدّل الجهة.'], ['دوران الحوض.', 'تقويس الظهر عند رفع الساق.']),
  bb_curl: X('بايسبس بار', 'Barbell curl', 'gym', 1, 'i', ['biceps'], ['forearms'], ['قف وامسك البار بعرض الكتفين وراحة اليد للأمام.', 'اثنِ مرفقيك وارفع البار والعضد ثابت بجانبك.', 'أنزل في ثلاث ثوانٍ حتى التمدد الكامل.'], ['المرجحة بالظهر.', 'تقدّم المرفق للأمام.']),
  db_curl: X('بايسبس دمبل', 'Dumbbell curl', 'db', 1, 'i', ['biceps'], ['forearms'], ['قف والدمبلز بجانبك وراحة اليد للأمام.', 'ارفع واعصر البايسبس في الأعلى.', 'أنزل ببطء والمرفق ثابت.'], ['مرجحة الجسم.', 'إنزال غير كامل.']),
  hammer_curl: X('بايسبس شاكوش', 'Hammer curl', 'db', 1, 'i', ['biceps', 'forearms'], [], ['امسك الدمبلز وراحتا اليد متقابلتان.', 'ارفع دون تدوير الرسغ.', 'انزل ببطء حتى تستقيم الذراع.'], ['ثني الرسغ.', 'رفع الكتف مع الوزن.']),
  reverse_curl: X('بايسبس بقبضة مقلوبة', 'Reverse curl', 'gym', 1, 'i', ['forearms'], ['biceps'], ['امسك البار وظهر يدك للأعلى.', 'ارفع حتى مستوى الصدر والرسغ مستقيم.', 'انزل ببطء.'], ['ثني الرسغ للأسفل.', 'وزن يجبرك على المرجحة.']),
  pushdown: X('ترايسبس كيبل', 'Triceps pushdown', 'gym', 1, 'i', ['triceps'], ['forearms'], ['قف أمام البكرة والمرفق ملاصق لجانبك.', 'ادفع البار للأسفل حتى تمتد الذراع بالكامل.', 'ارجع حتى يصبح الساعد أعلى قليلاً من الأفقي.'], ['تحريك العضد.', 'الاتكاء على البار بوزن الجسم.']),
  oh_ext: X('ترايسبس خلف الرأس', 'Overhead triceps extension', 'db', 1, 'i', ['triceps'], [], ['ارفع دمبلاً واحداً بكلتا اليدين فوق رأسك.', 'أنزله خلف الرأس والعضد ثابت بجانب الأذن.', 'مدّ ذراعيك واعصر الترايسبس.'], ['فتح المرفقين كثيراً.', 'تقويس الظهر.']),
  skull_crusher: X('ترايسبس بار مستلقي', 'Skull crusher', 'gym', 2, 'i', ['triceps'], [], ['استلقِ وامسك البار بقبضة ضيقة فوق الصدر.', 'اثنِ المرفق وأنزل البار نحو أعلى الرأس.', 'مدّ ذراعيك والعضد ثابت.'], ['تحريك العضد مع البار.', 'وزن ثقيل قرب الوجه بلا مساعد.']),
  bench_dips: X('غطس على الكرسي', 'Bench dips', 'bw', 1, 'c', ['triceps'], ['chest', 'front_delt'], ['ضع يديك على حافة كرسي ثابت خلفك ومدّ ساقيك.', 'انزل حتى يصل العضد إلى مستوى الأفقي تقريباً.', 'ادفع حتى تمتد ذراعاك والظهر قريب من الكرسي.'], ['نزول عميق يؤلم الكتف.', 'ابتعاد الجسم عن الكرسي.']),
  wrist_curl: X('ثني الرسغ', 'Wrist curl', 'db', 1, 'i', ['forearms'], [], ['اجلس وأسند ساعديك على فخذيك وراحة اليد للأعلى.', 'أنزل الدمبل بمدّ الرسغ للأسفل.', 'اثنِ الرسغ للأعلى واعصر ثانية.'], ['رفع الساعد عن الفخذ.', 'حركة سريعة قصيرة.']),
  farmer_walk: X('مشية المزارع', 'Farmer walk', 'db', 1, 'x', ['forearms'], ['traps', 'abs', 'glutes'], ['احمل دمبلين ثقيلين وقف مستقيماً.', 'امشِ بخطوات قصيرة ثابتة وصدرك مرفوع.', 'أكمل الوقت دون أن تفلت القبضة.'], ['الميل للجانب.', 'هز الكتفين.']),
  crunch: X('كرنش', 'Crunch', 'bw', 1, 'i', ['abs'], ['obliques'], ['استلقِ واثنِ ركبتيك وأصابعك خلف أذنيك.', 'ارفع لوحي كتفيك بلفّ الجذع نحو الحوض.', 'اعصر البطن ثم انزل ببطء.'], ['شد الرقبة باليد.', 'رفع الجذع كاملاً بالاندفاع.']),
  leg_raise: X('رفع الأرجل', 'Lying leg raise', 'bw', 1, 'i', ['abs'], ['obliques'], ['استلقِ ويداك بجانبك وأسفل ظهرك ملاصق للأرض.', 'ارفع ساقيك حتى تصبحا عموديتين.', 'أنزلهما ببطء وتوقف قبل أن يرتفع ظهرك.'], ['تقويس أسفل الظهر.', 'إسقاط الساقين بسرعة.']),
  plank: X('بلانك', 'Plank', 'bw', 1, 'h', ['abs'], ['obliques', 'glutes', 'front_delt'], ['استند على ساعديك ومرفقاك تحت الكتفين.', 'اشدد بطنك ومؤخرتك وخلّ جسمك خطاً واحداً.', 'تنفّس بانتظام حتى نهاية الوقت.'], ['هبوط الحوض.', 'حبس النفس.']),
  cable_crunch: X('كرنش كيبل', 'Cable crunch', 'gym', 1, 'i', ['abs'], ['obliques'], ['اركع أمام البكرة العالية والحبل بجانب رأسك.', 'لفّ جذعك للأسفل وقرّب المرفقين من الفخذ.', 'ارجع ببطء والحوض ثابت.'], ['السحب بالذراعين.', 'الجلوس على الكعبين مع كل عدّة.']),
  hanging_raise: X('رفع الركب معلّق', 'Hanging knee raise', 'bw', 2, 'i', ['abs'], ['obliques', 'forearms'], ['تعلّق على البار وكتفاك نشطان.', 'ارفع ركبتيك نحو الصدر ولفّ الحوض للأعلى.', 'انزل ببطء دون مرجحة.'], ['استخدام المرجحة.', 'رفع الفخذ فقط بلا لفّ الحوض.']),
  russian_twist: X('تويست روسي', 'Russian twist', 'db', 1, 'i', ['obliques'], ['abs'], ['اجلس وميّل جذعك للخلف وارفع قدميك قليلاً.', 'لفّ صدرك مع الوزن من جهة إلى جهة.', 'حافظ على ظهرك مستقيماً طوال الوقت.'], ['تحريك اليدين فقط.', 'تقويس الظهر.']),
  side_plank: X('بلانك جانبي', 'Side plank', 'bw', 1, 'h', ['obliques'], ['abs', 'glutes'], ['استند على ساعد واحد ومرفقك تحت الكتف.', 'ارفع حوضك حتى يستقيم جسمك.', 'اثبت ثم بدّل الجهة.'], ['هبوط الحوض.', 'دوران الكتف للأمام.']),
  woodchop: X('حطّاب كيبل', 'Cable woodchop', 'gym', 1, 'i', ['obliques'], ['abs', 'front_delt'], ['قف جانب البكرة العالية وامسك المقبض بكلتا اليدين.', 'اسحب بشكل قطري نحو الركبة البعيدة مع لفّ الجذع.', 'ارجع بتحكم ثم بدّل الجهة.'], ['السحب بالذراعين فقط.', 'لف الركبة مع القدم ثابتة.']),
  bicycle: X('كرنش الدراجة', 'Bicycle crunch', 'bw', 1, 'i', ['obliques', 'abs'], [], ['استلقِ ويداك خلف أذنيك وارفع كتفيك.', 'قرّب المرفق من الركبة المعاكسة ومدّ الساق الأخرى.', 'بدّل بإيقاع هادئ ومستمر.'], ['سرعة بلا لفّ حقيقي.', 'شد الرقبة.']),
  side_bend: X('ثني جانبي دمبل', 'Dumbbell side bend', 'db', 1, 'i', ['obliques'], ['lower_back'], ['قف وامسك دمبلاً بيد واحدة.', 'انحنِ نحو جهة الوزن ببطء.', 'ارجع بعصر الخاصرة المعاكسة، ثم بدّل.'], ['الميل للأمام.', 'حمل دمبل بكل يد.']),
  hip_thrust: X('دفع الحوض بالبار', 'Hip thrust', 'gym', 1, 'c', ['glutes'], ['hamstrings', 'quads'], ['أسند أعلى ظهرك على مقعد والبار فوق الحوض مع وسادة.', 'ادفع بكعبيك وارفع حوضك حتى يستقيم مع الجذع.', 'اعصر المؤخرة ثانية ثم انزل.'], ['تقويس أسفل الظهر في الأعلى.', 'الدفع بأصابع القدم.']),
  glute_bridge: X('جسر المؤخرة', 'Glute bridge', 'bw', 1, 'i', ['glutes'], ['hamstrings', 'lower_back'], ['استلقِ واثنِ ركبتيك وقدماك قريبتان من الحوض.', 'ادفع بكعبيك وارفع حوضك.', 'اعصر المؤخرة ثانيتين ثم انزل ببطء.'], ['رفع الحوض بأسفل الظهر.', 'قدم بعيدة تحوّل الجهد للخلفية.']),
  bulgarian: X('سكوات بلغاري', 'Bulgarian split squat', 'db', 2, 'c', ['glutes', 'quads'], ['hamstrings', 'adductors'], ['ضع قدمك الخلفية على مقعد والأمامية متقدمة.', 'انزل عمودياً حتى يصبح الفخذ الأمامي أفقياً تقريباً.', 'ادفع بكعب القدم الأمامية، ثم بدّل.'], ['الدفع بالقدم الخلفية.', 'انهيار الركبة للداخل.']),
  kickback: X('ركلة خلفية', 'Donkey kick', 'bw', 1, 'i', ['glutes'], ['hamstrings'], ['ابدأ على يديك وركبتيك وبطنك مشدود.', 'ارفع ساقاً مثنية نحو السقف بعصر المؤخرة.', 'انزل دون أن تلمس الركبة الأرض، ثم بدّل.'], ['تقويس الظهر لرفع الساق أعلى.', 'مرجحة الساق.']),
  squat: X('سكوات بار', 'Barbell back squat', 'gym', 2, 'c', ['quads'], ['glutes', 'adductors', 'lower_back', 'hamstrings'], ['ضع البار على أعلى الظهر وقف بعرض الكتفين.', 'انزل بالحوض للخلف وللأسفل والركبة باتجاه أصابع القدم.', 'ادفع الأرض وارجع للوقوف وصدرك مرفوع.'], ['دخول الركبتين للداخل.', 'رفع الكعبين.']),
  goblet_squat: X('سكوات جوبلت', 'Goblet squat', 'db', 1, 'c', ['quads'], ['glutes', 'adductors', 'abs'], ['امسك دمبلاً عمودياً ملاصقاً لصدرك.', 'انزل بين ركبتيك وظهرك مستقيم.', 'ادفع بكامل القدم حتى الوقوف.'], ['ابتعاد الدمبل عن الصدر.', 'تقويس الظهر في القاع.']),
  bw_squat: X('سكوات بوزن الجسم', 'Bodyweight squat', 'bw', 1, 'c', ['quads'], ['glutes', 'adductors'], ['قف بعرض الكتفين ومدّ ذراعيك للأمام عند النزول.', 'انزل حتى يصبح الفخذ أفقياً أو أعمق حسب مرونتك.', 'ادفع بكامل القدم للأعلى.'], ['رفع الكعبين.', 'نزول قصير.']),
  lunge: X('لانج', 'Split lunge', 'db', 1, 'c', ['quads', 'glutes'], ['hamstrings', 'adductors'], ['خذ خطوة واسعة وثبّت جذعك عمودياً.', 'انزل حتى تقترب الركبة الخلفية من الأرض.', 'ادفع بكعب القدم الأمامية. يصلح بدون وزن أيضاً.'], ['خطوة ضيقة جداً.', 'ميلان الجذع للأمام.']),
  leg_ext: X('مدّ الأرجل على الجهاز', 'Leg extension', 'gym', 1, 'i', ['quads'], [], ['اجلس ومحور الجهاز بمستوى الركبة.', 'مدّ ساقيك حتى تستقيما واعصر الفخذ ثانية.', 'أنزل في ثلاث ثوانٍ.'], ['رفع المؤخرة عن المقعد.', 'رمي الوزن بسرعة.']),
  leg_press: X('دفع الأرجل', 'Leg press', 'gym', 1, 'c', ['quads'], ['glutes', 'hamstrings', 'adductors'], ['ضع قدميك بعرض الكتفين وأسفل ظهرك ملاصق للمسند.', 'أنزل المنصة حتى تنثني الركبة 90 درجة تقريباً.', 'ادفع بكامل القدم دون قفل الركبة.'], ['التفاف الحوض عن المقعد.', 'قفل الركبة بقوة.']),
  rdl: X('ديدليفت روماني', 'Romanian deadlift', 'db', 1, 'c', ['hamstrings'], ['glutes', 'lower_back', 'forearms'], ['قف وركبتاك مثنيتان قليلاً والوزن أمام الفخذ.', 'ادفع حوضك للخلف وأنزل الوزن ملاصقاً لساقيك.', 'عند تمدد الخلفية ارجع بعصر المؤخرة.'], ['ثني الظهر بدلاً من الحوض.', 'تحويلها إلى سكوات.']),
  leg_curl: X('ثني الأرجل على الجهاز', 'Lying leg curl', 'gym', 1, 'i', ['hamstrings'], ['calves'], ['انبطح والوسادة فوق الكعب مباشرة.', 'اثنِ ركبتيك نحو المؤخرة.', 'أنزل ببطء في ثلاث ثوانٍ.'], ['رفع الحوض عن المقعد.', 'نصف مدى الحركة.']),
  nordic: X('نورديك للخلفية', 'Nordic curl', 'bw', 3, 'i', ['hamstrings'], ['glutes', 'calves'], ['اركع وثبّت قدميك تحت سند ثابت.', 'انزل بجذعك للأمام ببطء شديد والحوض مستقيم.', 'التقط نفسك بيديك ثم ادفع للرجوع.'], ['ثني الحوض.', 'السقوط السريع من البداية.']),
  sumo_squat: X('سكوات سومو دمبل', 'Dumbbell sumo squat', 'db', 1, 'c', ['adductors'], ['glutes', 'quads'], ['قف بوقفة واسعة وأصابع القدم للخارج.', 'انزل عمودياً والركبتان باتجاه الأصابع.', 'ادفع بكعبيك واعصر داخل الفخذ.'], ['دخول الركبتين للداخل.', 'ميل الجذع للأمام.']),
  side_lunge: X('لانج جانبي', 'Side lunge', 'bw', 1, 'c', ['adductors'], ['glutes', 'quads'], ['قف بوقفة واسعة جداً.', 'انزل على جهة واحدة والساق الأخرى ممدودة.', 'ادفع وارجع للمنتصف ثم بدّل.'], ['رفع كعب القدم العاملة.', 'تقويس الظهر.']),
  sumo_deadlift: X('ديدليفت سومو', 'Sumo deadlift', 'gym', 2, 'c', ['adductors', 'glutes'], ['quads', 'hamstrings', 'lower_back', 'traps'], ['قف بوقفة واسعة وامسك البار بين ساقيك.', 'ادفع ركبتيك للخارج وصدرك مرفوع.', 'ادفع الأرض حتى الوقوف ثم أنزل بنفس المسار.'], ['ارتفاع الحوض قبل البار.', 'دخول الركبتين للداخل.']),
  calf_raise: X('رفع السمانة واقف', 'Standing calf raise', 'bw', 1, 'i', ['calves'], [], ['قف مستقيماً، والأفضل على حافة درجة.', 'ارفع كعبيك لأعلى ما تستطيع.', 'اثبت ثانية ثم انزل ببطء.'], ['ارتداد سريع.', 'ثني الركبتين.']),
  db_calf: X('رفع السمانة بالدمبل', 'Dumbbell calf raise', 'db', 1, 'i', ['calves'], ['forearms'], ['احمل دمبلين وقف على حافة ثابتة.', 'ارفع كعبيك بالكامل واثبت ثانية.', 'انزل حتى تحس بالتمدد.'], ['حركة قصيرة.', 'الميل للأمام.']),
  seated_calf: X('سمانة جالس', 'Seated calf raise', 'gym', 1, 'i', ['calves'], [], ['اجلس والوزن فوق ركبتيك وأصابعك على حافة.', 'ارفع كعبيك للأعلى.', 'انزل ببطء تحت مستوى الحافة.'], ['دفع الوزن باليدين.', 'سرعة زائدة.']),
  tib_raise: X('رفع مشط القدم', 'Tibialis raise', 'bw', 1, 'i', ['shins'], [], ['أسند ظهرك على جدار وقدماك أمامك.', 'ارفع أصابع قدميك نحو ساقيك والكعب ثابت.', 'انزل ببطء.'], ['ثني الركبتين.', 'إنزال سريع.']),
  burpee: X('بيربي', 'Burpee', 'bw', 2, 'x', [], ['quads', 'chest', 'abs', 'front_delt'], ['انزل وضع يديك على الأرض.', 'اقفز بقدميك للخلف إلى وضع الضغط ثم ارجع.', 'اقفز للأعلى ويداك فوق رأسك. للتسهيل: بلا قفز.'], ['هبوط الحوض في وضع الضغط.', 'هبوط قاسٍ على الركبة.']),
  mountain_climber: X('متسلق الجبال', 'Mountain climber', 'bw', 1, 'x', [], ['abs', 'obliques', 'front_delt', 'quads'], ['ابدأ بوضع الضغط ويداك تحت الكتفين.', 'قرّب ركبة من الصدر ثم بدّل بسرعة.', 'خلّ حوضك منخفضاً وبطنك مشدوداً.'], ['رفع الحوض عالياً.', 'خطوات قصيرة جداً.']),
  jumping_jack: X('جامبنغ جاك', 'Jumping jack', 'bw', 1, 'x', [], ['calves', 'side_delt', 'adductors'], ['قف وقدماك متقاربتان.', 'اقفز وافتح ساقيك وارفع ذراعيك.', 'ارجع بهبوط خفيف على مشط القدم.'], ['هبوط ثقيل.', 'ركبة مقفلة.']),
  high_knees: X('ركض بركب عالية', 'High knees', 'bw', 1, 'x', [], ['quads', 'abs', 'calves'], ['اركض مكانك.', 'ارفع ركبتيك حتى مستوى الحوض.', 'حرّك ذراعيك وخلّ جذعك مستقيماً.'], ['الميل للخلف.', 'هبوط على الكعب.']),
  kb_swing: X('سوينغ', 'Kettlebell swing', 'db', 2, 'x', [], ['glutes', 'hamstrings', 'lower_back'], ['امسك كتلبل أو دمبلاً بكلتا اليدين واثنِ حوضك.', 'ادفع حوضك بقوة للأمام ليرتفع الوزن حتى الصدر.', 'دعه ينزل بين ساقيك وكرّر.'], ['رفع الوزن بالذراعين.', 'ثني الظهر.']),
};

const RANK = { gym: { gym: 3, db: 2, bw: 1 }, db: { db: 3, bw: 2 }, bw: { bw: 3 } };
const allowed = (e, place, lv) => (RANK[place][e.eq] || 0) > 0 && e.lv <= lv;
const CARDIO = { gym: ['kb_swing', 'burpee', 'mountain_climber', 'high_knees'], db: ['kb_swing', 'mountain_climber', 'burpee', 'high_knees', 'jumping_jack'], bw: ['mountain_climber', 'high_knees', 'burpee', 'jumping_jack'] };

const BAR = 'تحتاج بار عقلة.', NEED = { pullup: BAR, chinup: BAR, dead_hang: BAR, hanging_raise: BAR, inverted_row: 'تحتاج باراً منخفضاً أو طاولة ثقيلة ثابتة.', bench_dips: 'تحتاج كرسياً ثابتاً لا ينزلق.', decline_pushup: 'تحتاج كرسياً ثابتاً للقدمين.', nordic: 'تحتاج سنداً ثابتاً للكاحل ووسادة للركبة.' };
const BARS = { pullup: 1, chinup: 1, dead_hang: 1, hanging_raise: 1 };
const sub = {}; // تمارين دمبل تصلح بقنينة ماء أو حقيبة عندما لا توجد أدوات
['lateral_raise', 'shrug', 'front_raise', 'rear_fly', 'hammer_curl', 'db_curl', 'wrist_curl', 'db_row', 'oh_ext', 'side_bend', 'rdl', 'sumo_squat', 'farmer_walk', 'russian_twist'].forEach(k => sub[k] = 1);
function rank(m, goal, place, lv) {
  const out = [];
  for (const id in EX) { const e = EX[id]; if (e.k === 'x' && !e.m.includes(m)) continue; const p = e.m.indexOf(m), s = e.s.indexOf(m); if (p < 0 && s < 0) continue;
    const rel = place === 'bw' && e.eq === 'db' && sub[id]; if (!RANK[place][e.eq] && !rel) continue; if (e.lv > lv + 1) continue;
    let sc = p >= 0 ? 100 - p * 6 : 24 - s * 3; sc += (RANK[place][e.eq] || 0) * (goal === 'burn' ? 1 : 4); sc += e.k === 'c' ? (goal === 'hyper' ? 9 : goal === 'cut' ? 12 : 14) : 0; sc += lv >= 2 && e.lv === 2 ? 3 : 0; if (e.k === 'h' && goal === 'hyper') sc -= 12; if (e.k === 'x') sc -= goal === 'burn' ? -4 : 20;
    if (rel) sc -= 30; if (place !== 'gym' && BARS[id]) sc -= 9; if (e.lv > lv) sc -= 45; out.push([sc, id, p >= 0, rel || e.lv > lv]); }
  return out.sort((a, b) => b[0] - a[0]);
}
// المناسب أولاً، ولا نضيف الأصعب أو البديل إلا إذا نقصت الخيارات
function candidates(m, goal, place, lv) {
  const r = rank(m, goal, place, lv), ok = r.filter(x => !x[3]), np = ok.filter(x => x[2]).length, ex1 = r.filter(x => x[3] && x[2]).slice(0, Math.max(0, 3 - np)), ex2 = r.filter(x => x[3] && !x[2]).slice(0, Math.max(0, 3 - ok.length - ex1.length)), extra = ex1.concat(ex2);
  return ok.concat(extra).sort((a, b) => b[0] - a[0]).map(x => x[1]);
}
const needsSub = (id, place) => place === 'bw' && EX[id].eq === 'db';
// وصفة التمرين حسب الهدف والمستوى
function dose(id, goal, lv, bonus = 0) {
  const e = EX[id], add = Math.max(0, bonus);
  if (e.k === 'x') { const t = goal === 'burn' ? 40 : 30; return { sets: (lv > 1 ? 4 : 3) + add, sec: lv === 1 ? t - 10 : t, rest: goal === 'burn' ? 20 : 40 }; }
  if (e.k === 'h') return { sets: 3, sec: [25, 40, 60][lv - 1], rest: goal === 'burn' ? 30 : 60 };
  const c = e.k === 'c', bw = e.eq === 'bw';
  if (goal === 'hyper') return { sets: (c ? (lv > 1 ? 4 : 3) : 3) + add, reps: bw ? [8, 20] : c ? [6, 10] : [10, 15], rest: c ? 120 : 75 };
  if (goal === 'burn') return { sets: 3 + add, reps: c ? [12, 15] : [15, 20], rest: c ? 45 : 30 };
  return { sets: (c ? (lv > 1 ? 4 : 3) : 3) + add, reps: bw ? [10, 20] : c ? [6, 8] : [10, 12], rest: c ? 120 : 60 };
}
// قائمة التمرين لعضلة وهدف
function build(m, goal, place, lv) {
  const c = candidates(m, goal, place, lv), prim = c.filter(id => EX[id].m.includes(m)), sec = c.filter(id => !EX[id].m.includes(m));
  let n = goal === 'hyper' ? 5 : 4, pick = prim.slice(0, n); if (pick.length < 3) pick = pick.concat(sec.slice(0, 3 - pick.length));
  const card = CARDIO[place].filter(id => allowed(EX[id], place, lv) && !pick.includes(id));
  if (goal === 'burn') { const out = []; pick.slice(0, 3).forEach((id, i) => { out.push(id); if (card[i]) out.push(card[i]); }); for (const id of card) if (out.length < 4 && !out.includes(id)) out.push(id); return out; }
  if (goal === 'cut') return pick.concat(card.slice(0, 1));
  return pick;
}

/* الكورسات: كل يوم قائمة خانات "عضلة" أو "عضلة*" للعزل أو "x" للياقة */
const COURSES = [
  { id: 'start', free: 1, n: 'كورس الأساس', d: 'تتعلم الحركات الصحيحة وتبني قاعدة لكل الجسم.', goal: 'hyper', weeks: 4, lv: 1, places: ['gym', 'db', 'bw'], demo: 'goblet_squat', days: [['جسم كامل أ', ['quads', 'chest', 'lats', 'hamstrings', 'abs']], ['جسم كامل ب', ['glutes', 'front_delt', 'mid_back', 'quads', 'obliques']], ['جسم كامل ج', ['hamstrings', 'upper_chest', 'lats', 'biceps*', 'triceps*', 'calves*']]] },
  { id: 'mass', n: 'كورس الضخامة', d: 'علوي وسفلي مرتين بالأسبوع مع زيادة تدريجية بالحجم.', goal: 'hyper', weeks: 8, lv: 2, places: ['gym', 'db'], demo: 'bench_press', days: [['علوي أ', ['chest', 'mid_back', 'front_delt', 'lats', 'biceps*', 'triceps*']], ['سفلي أ', ['quads', 'hamstrings', 'quads*', 'glutes', 'calves*', 'abs']], ['علوي ب', ['lats', 'upper_chest', 'mid_back', 'side_delt*', 'rear_delt*', 'triceps*', 'biceps*']], ['سفلي ب', ['glutes', 'quads', 'hamstrings*', 'adductors', 'calves*', 'abs']]] },
  { id: 'burn', n: 'كورس حرق الدهون بالبيت', d: 'دوائر سريعة بدون نادي، من 25 إلى 35 دقيقة.', goal: 'burn', weeks: 6, lv: 1, places: ['bw', 'db'], demo: 'mountain_climber', days: [['دائرة أ', ['quads', 'x', 'chest', 'x', 'glutes', 'abs']], ['دائرة ب', ['mid_back', 'x', 'adductors', 'x', 'triceps', 'obliques']], ['دائرة ج', ['glutes', 'x', 'front_delt', 'x', 'quads', 'abs']], ['دائرة د', ['hamstrings', 'x', 'chest', 'x', 'lower_back', 'obliques']]] },
  { id: 'cut', n: 'كورس التنشيف', d: 'أوزان ثقيلة تحافظ على العضلة مع لياقة بنهاية كل حصة.', goal: 'cut', weeks: 8, lv: 2, places: ['gym', 'db'], demo: 'squat', days: [['دفع', ['chest', 'front_delt', 'upper_chest', 'side_delt*', 'triceps*', 'x']], ['سحب', ['lats', 'mid_back', 'rear_delt*', 'biceps*', 'traps*', 'x']], ['أرجل', ['quads', 'hamstrings', 'glutes', 'calves*', 'abs', 'x']], ['علوي', ['upper_chest', 'lats', 'side_delt*', 'biceps*', 'triceps*', 'x']], ['سفلي وبطن', ['glutes', 'quads', 'adductors', 'abs', 'obliques', 'x']]] },
  { id: 'glute', n: 'كورس المؤخرة والأرجل', d: 'ثلاث حصص مركزة على المؤخرة والفخذ مع حصة علوي خفيفة.', goal: 'hyper', weeks: 6, lv: 1, places: ['gym', 'db', 'bw'], demo: 'hip_thrust', days: [['مؤخرة ثقيل', ['glutes', 'hamstrings', 'quads', 'glutes*', 'calves*']], ['علوي خفيف', ['lats', 'front_delt', 'triceps*', 'abs', 'obliques']], ['فخذ وداخل الفخذ', ['quads', 'adductors', 'glutes', 'hamstrings*', 'abs']], ['مؤخرة عزل', ['glutes*', 'glutes', 'adductors', 'hamstrings', 'calves*']]] },
  { id: 'arms', n: 'كورس الأكتاف والذراع', d: 'تركيز على عرض الكتف وحجم الذراع مع محافظة على الباقي.', goal: 'hyper', weeks: 6, lv: 2, places: ['gym', 'db'], demo: 'lateral_raise', days: [['أكتاف وترايسبس', ['front_delt', 'side_delt*', 'triceps', 'rear_delt*', 'triceps*']], ['ظهر وبايسبس', ['lats', 'mid_back', 'biceps*', 'biceps', 'forearms*']], ['أرجل', ['quads', 'hamstrings', 'glutes', 'calves*']], ['ذراع وكتف', ['side_delt*', 'biceps*', 'triceps*', 'rear_delt*', 'forearms*', 'chest']]] },
  { id: 'core', n: 'كورس البطن والخواصر', d: 'أربع حصص قصيرة لقوة الجذع، تنضاف فوق تمرينك العادي.', goal: 'cut', weeks: 4, lv: 1, places: ['bw', 'db', 'gym'], demo: 'leg_raise', days: [['بطن أ', ['abs*', 'obliques*', 'abs', 'x']], ['ثبات', ['abs', 'lower_back', 'obliques', 'x']], ['خواصر', ['obliques*', 'obliques', 'abs*', 'x']], ['بطن ب', ['abs*', 'abs', 'lower_back', 'x']]] },
];
// توليد حصة من خانات اليوم، مع تنويع بين الأيام وتدرّج بين الأسابيع
function dayPlan(c, di, week) {
  const [name, slots] = c.days[di], used = new Set(), out = [], deload = week === c.weeks && c.weeks >= 6;
  slots.forEach((sl, i) => {
    if (sl[0] === '#') { const id = sl.slice(1); if (EX[id] && !used.has(id)) { used.add(id); out.push(id); } return; } // تمرين اختاره المدرب بالاسم
    if (sl === 'x') { const L = CARDIO[c.place].filter(id => allowed(EX[id], c.place, c.lv) && !used.has(id)); const id = L[(di + i) % L.length] || L[0]; if (id) { used.add(id); out.push(id); } return; }
    const iso = sl.endsWith('*'), m = sl.replace('*', ''); let L = candidates(m, c.goal, c.place, c.lv).filter(id => !used.has(id)); const P = L.filter(id => EX[id].m.includes(m)); if (P.length) L = P; const K = L.filter(id => (EX[id].k === 'c') !== iso); if (K.length) L = K;
    const id = L[Math.min(L.length - 1, di % Math.min(2, L.length))]; if (id) { used.add(id); out.push(id); }
  });
  const bonus = deload ? -1 : c.weeks >= 6 ? (week > Math.ceil(c.weeks / 2) ? 1 : 0) : (week >= 3 ? 1 : 0);
  return { name, deload, items: out.map((id, i) => { const d = dose(id, c.goal, c.lv, i < 3 ? bonus : 0); if (deload) d.sets = Math.max(2, d.sets - 1); return { id, ...d }; }) };
}
const SPLITS = { 2: ['جسم كامل أ', 'جسم كامل ب'], 3: ['حصة أ', 'حصة ب', 'حصة ج'], 4: ['حصة أ', 'حصة ب', 'حصة ج', 'حصة د'], 5: ['حصة أ', 'حصة ب', 'حصة ج', 'حصة د', 'حصة هـ'] };
const SPLITS_EN = { 2: ['Full body A', 'Full body B'], ...Object.fromEntries([3, 4, 5].map(n => [n, ['A', 'B', 'C', 'D', 'E'].slice(0, n).map(x => 'Session ' + x)])) };
function customCourse({ focus, goal, days, weeks, place, lv, x, by, note }) {
  const base = [['quads', 'chest', 'lats'], ['hamstrings', 'front_delt', 'mid_back'], ['glutes', 'upper_chest', 'lats'], ['quads', 'mid_back', 'front_delt'], ['hamstrings', 'chest', 'glutes']];
  const D = (EN_ ? SPLITS_EN : SPLITS)[days].map((n, i) => { const a = focus[i % focus.length], b = focus[(i + 1) % focus.length], s = [a, a + '*']; if (b !== a) s.push(b, b + '*'); base[i].filter(m => !focus.includes(m)).slice(0, 6 - s.length).forEach(m => s.push(m)); if (goal !== 'hyper') s.push('x'); return [n, x && x[i] ? x[i].map(id => '#' + id) : s]; });
  return { id: 'mine', n: by ? (EN_ ? 'My coaching course' : 'كورسي من المدرب') : EN_ ? 'My own course' : 'كورسي الخاص', d: EN_ ? 'Focus on ' + focus.map(m => MUSCLES[m].n.toLowerCase()).join(', ') + '.' : 'تركيز على ' + focus.map(m => MUSCLES[m].n).join('، ') + '.', goal, weeks, lv, place, places: [place], days: D, demo: x ? x[0][0] : build(focus[0], goal, place, lv)[0], by, note };
}
/* اللغة: نفس الكائنات تتبدل نصوصها، والنص العربي الأصلي محفوظ في AR */
let EN_ = false; const E = window.EN;
const AR = { mu: map(MUSCLES, x => x.n), goals: map(GOALS, x => [x.n, x.d]), places: { ...PLACES }, levels: { ...LEVELS }, need: { ...NEED }, ex: map(EX, x => [x.n, x.c, x.w]), courses: Object.fromEntries(COURSES.map(c => [c.id, [c.n, c.d, c.days.map(d => d[0])]])) };
function map(o, f) { return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v)])); }
function setLang(lang) {
  EN_ = lang === 'en' && !!E; const s = EN_ ? E : AR;
  for (const k in MUSCLES) MUSCLES[k].n = EN_ ? MUSCLES[k].en : AR.mu[k];
  for (const k in GOALS) [GOALS[k].n, GOALS[k].d] = s.goals[k];
  Object.assign(PLACES, s.places); Object.assign(LEVELS, s.levels); Object.assign(NEED, s.need);
  for (const k in EX) { const e = EX[k]; if (EN_) { e.n = e.en; [e.c, e.w] = E.ex[k]; } else [e.n, e.c, e.w] = AR.ex[k]; }
  COURSES.forEach(c => { const x = s.courses[c.id]; c.n = x[0]; c.d = x[1]; c.days.forEach((d, i) => d[0] = x[2][i]); });
}
window.DATA = { setLang, needsSub, NEED, MUSCLES, GOALS, PLACES, LEVELS, EX, COURSES, candidates, dose, build, dayPlan, customCourse, allowed };
})();
