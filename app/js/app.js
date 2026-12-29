/* الواجهة: التنقل، اختيار العضلة والهدف، الكورسات، مشغّل التمرين، التقدّم، الاشتراك */
{
const D = window.DATA, C = window.CONFIG, { MUSCLES: MU, GOALS: GO, EX, COURSES, PLACES, LEVELS } = D;
const $ = s => document.querySelector(s), app = $('#app'), panel = $('#panel'), cap = $('#cap'), tools = $('#tools');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wide = matchMedia('(min-width:900px)');

/* ---------- الأيقونات ---------- */
const IC = { share: '<path d="M12 15V3.500M8 7l4-3.800L16 7M8.500 10.500H6V20.500h12V10.500h-2.500"/>', back: '<path d="M9 5l7 7-7 7"/>', body: '<circle cx="12" cy="4.6" r="2.4"/><path d="M5 9.5c4.5 1.6 9.500 1.600 14 0M9 10v5l-1 6.500M15 10v5l1 6.500M9 15h6"/>', book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6"/>', bell: '<path d="M2.500 12h19M6 7v10M18 7v10M3.500 9.500v5M20.500 9.500v5"/>', up: '<path d="M4 20h16M7 20v-6M12 20V5M17 20v-9"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>', flip: '<path d="M4 12a8 4 0 0 1 14-2.700M20 12a8 4 0 0 1-14 2.700M18.500 5.500v4h-4M5.500 18.500v-4h4"/>', pause: '<path d="M8.500 5v14M15.500 5v14"/>', play: '<path d="M8 5l11 7-11 7z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', ok: '<path d="M4.500 12.500l5 5 10-11"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', down: '<path d="M6 9l6 6 6-6"/>', list: '<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01"/>' };
const ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const isEn = () => S.lang === 'en', tx = (a, e) => isEn() ? e : a, cm = () => tx('، ', ', '), mn = x => isEn() ? MU[x].n.toLowerCase() : MU[x].n;
const pl = (n, f) => isEn() ? `${n} ${n === 1 ? f[4] : f[5]}` : n === 1 ? f[0] : n === 2 ? f[1] : `${n} ${n >= 3 && n <= 10 ? f[2] : f[3]}`;
const SETS = ['مجموعة واحدة', 'مجموعتان', 'مجموعات', 'مجموعة', 'set', 'sets'], DAYS = ['يوم', 'يومان', 'أيام', 'يوماً', 'day', 'days'], EXS = ['تمرين واحد', 'تمرينان', 'تمارين', 'تمريناً', 'exercise', 'exercises'];
const ltr = s => `<bdi dir="ltr">${s}</bdi>`, rg = r => ltr(r[0] + '–' + r[1]);
const dose = d => `${pl(d.sets, SETS)}${cm()}${d.sec ? d.sec + tx(' ثانية', ' sec') : rg(d.reps) + tx(' عدّة', ' reps')}`;
const eqName = (id, place) => D.needsSub(id, place) ? tx('قنينة ماء أو حقيبة', 'water bottle or bag') : { gym: tx('نادي', 'gym'), db: tx('دمبلز', 'dumbbells'), bw: tx('بدون أدوات', 'no equipment') }[EX[id].eq];
const mm = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const day = t => new Date(t).toLocaleDateString(tx('ar-u-nu-latn', 'en-GB'), { weekday: 'long', day: 'numeric', month: 'long' });

/* ---------- الحفظ على الجهاز ---------- */
const KEY = 'adalati.v1', newId = () => { const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(8)); return [...r].map((x, i) => (i === 4 ? '-' : '') + a[x % a.length]).join(''); };
const fresh = () => ({ v: 1, lang: C.lang === 'en' ? 'en' : 'ar', id: newId(), place: 'gym', lv: 1, lic: '', trial: 0, course: null, mine: null, log: [], draft: null, prof: {} });
let S; try { S = JSON.parse(localStorage.getItem(KEY)); } catch (_) { } if (!S || S.v !== 1) S = fresh(); else S = { ...fresh(), ...S };
let saveOk = true; const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); saveOk = true; } catch (_) { saveOk = false; } }; save();

/* ---------- الاشتراك: كود موقّع مرتبط برقم الجهاز ---------- */
const b64 = s => { s = s.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/'); const r = atob(s + '='.repeat((4 - s.length % 4) % 4)); return Uint8Array.from(r, c => c.charCodeAt(0)); };
// كورس مخصص سليم أو null: يُستعمل لكود المدرب وللنسخة الاحتياطية
const cleanMine = o => { if (!o || !Array.isArray(o.focus) || !o.focus.length || o.focus.length > 3 || !o.focus.every(x => MU[x]) || !GO[o.goal] || ![2, 3, 4, 5].includes(+o.days) || ![4, 6, 8, 12].includes(+o.weeks) || !PLACES[o.place] || !LEVELS[o.lv]) return null;
  const r = { focus: [...o.focus], goal: o.goal, days: +o.days, weeks: +o.weeks, place: o.place, lv: +o.lv }; if (o.by) { r.by = 1; r.note = String(o.note || '').slice(0, 800); if (Array.isArray(o.x) && o.x.length === r.days && o.x.every(d => Array.isArray(d) && d.length && d.length <= 12 && d.every(id => EX[id]))) r.x = o.x.map(d => [...d]); } return r; };
function readCode(code) {
  try { const raw = b64(code); if (raw.length < 70 || !nacl.sign.detached.verify(raw.slice(64), raw.slice(0, 64), b64(C.publicKey))) return { err: tx('الكود غير صحيح. انسخه كاملاً كما وصلك.', 'That code is not valid. Copy it in full, exactly as you received it.') };
    const [dev, exp, ...rest] = new TextDecoder().decode(raw.slice(64)).split('|'); if (dev !== S.id) return { err: tx('هذا الكود لجهاز آخر. أرسل رقم جهازك الظاهر هنا حتى يصلك كود له.', 'That code is for another device. Send the device ID shown here to get a code for this one.') };
    if (+exp && Date.now() > +exp * 1000) return { err: tx('انتهت مدة هذا الكود. جدّد الاشتراك ليصلك كود جديد.', 'That code has expired. Renew your subscription to get a new one.') }; const k = rest.length && JSON.parse(rest.join('|')); return { exp: +exp, course: k ? cleanMine({ goal: k.g, focus: k.f, days: k.d, weeks: k.w, place: k.p, lv: k.l, x: k.x, note: k.n, by: 1 }) : null }; } catch (_) { return { err: tx('الكود غير صحيح. انسخه كاملاً كما وصلك.', 'That code is not valid. Copy it in full, exactly as you received it.') }; }
}
let licCache = null; const lic = () => { if (!S.lic) return null; if (!licCache) licCache = readCode(S.lic); return licCache.err || licCache.exp && Date.now() > licCache.exp * 1000 ? null : licCache; };
const trialLeft = () => S.trial ? Math.max(0, Math.ceil((S.trial + C.trialDays * 864e5 - Date.now()) / 864e5)) : 0;
// نسخة المتجرين: الاشتراك من App Store أو Google Play (mobile/store.js). نحفظ آخر جواب للمتجر أسبوعاً حتى يعمل التطبيق بلا إنترنت
const ST = window.STORE || null, sub = () => !!S.sub && S.sub.until > Date.now(), member = () => ST ? sub() : !!lic();
const pro = () => member() || !ST && trialLeft() > 0;
let stBusy = '', stMsg = '', stTry = 0;
async function stCheck() { try { S.sub = await ST.active() ? { until: Date.now() + 7 * 864e5 } : null; save(); } catch (_) { } }
async function stSync() { const was = sub(), p = ST.price; await stCheck(); if (!ST.price || ST.trial) try { await ST.load(); } catch (_) { } stTry = 1; if (was !== sub() || p !== ST.price || R.v === 'pro') render(); }

/* ---------- المسرح ---------- */
let stage = null, body = null, player = null, ready = false, shown = {};
const lin = {}, col = (hex, a) => { const c = lin[hex] || (lin[hex] = new THREE.Color(hex)); return [c.r, c.g, c.b, a]; };
const HOT = { brand: '#0fb14c', ...Object.fromEntries(Object.entries(GO).map(([k, g]) => [k, g.hot])) };
function paintFor(id, goal, focus) { const e = EX[id], m = {}; e.s.forEach(x => m[x] = col(HOT[goal], .42)); e.m.forEach(x => m[x] = col(HOT[goal], 1)); if (!e.m.length) e.s.slice(0, 2).forEach(x => m[x] = col(HOT[goal], .8)); if (focus && m[focus]) m[focus] = col(HOT[goal], 1); return m; }
const FULL = { c: [0, .89, 0], hh: .94, hw: .5, el: .05 };
function show(st) { // st: {ex, goal, focus, muscle, heat}
  shown = st; const goal = st.goal || 'brand'; let capHtml = '', tl = '';
  if (st.ex) { const e = EX[st.ex]; capHtml = st.nocap ? '' : `<b>${e.n}</b>${isEn() ? '' : `<span dir="ltr" style="text-align:right">${e.en}</span>`}`; }
  else if (st.cap) capHtml = st.cap;
  cap.innerHTML = capHtml;
  if (st.ex) tl += `<button class="tl" data-a="speed" aria-label="${tx('سرعة العرض', 'Playback speed')}">${ltr((player && player.speed === .5 ? '½' : '1') + '×')}</button><button class="tl" data-a="pause" aria-label="${tx('إيقاف أو تشغيل الحركة', 'Pause or play the movement')}">${ic(player && player.paused ? 'play' : 'pause')}</button>`;
  tl += `<button class="tl" data-a="flip" aria-label="${tx('لفّ الجسم للجهة الأخرى', 'Turn the body around')}">${ic('flip')}</button>`; tools.innerHTML = tl;
  if (!ready) return;
  Motion.mats.plate && Motion.mats.plate.color.set(HOT[goal]); stage.edge.color.set(GO[goal] ? GO[goal].css : GO.hyper.css);
  if (st.ex) { if (player.id !== st.ex) { const from = player.id; player.play(st.ex); player.frame(!from && !stage.seen); if (calm) player.paused = true; } body.paint(paintFor(st.ex, goal, st.focus)); }
  else {
    if (player.id) player.stop(); const m = st.muscle && MU[st.muscle];
    if (st.heat) { const p = {}; for (const k in st.heat) p[k] = col(HOT[goal], Math.min(1, st.heat[k] / 12)); body.paint(p); stage.frame({ ...FULL, az: .32 }); }
    else if (m) { body.paint({ [st.muscle]: col(HOT[goal], 1) }); const low = m.y < .8; stage.frame({ c: [0, m.y, 0], hh: low ? .5 : .44, hw: .42, az: m.az, el: .06 }); }
    else { body.paint({}); stage.frame({ ...FULL, az: .32 }); }
  }
  stage.seen = true; tools.querySelector('[data-a=pause]') && (tools.querySelector('[data-a=pause]').innerHTML = ic(player.paused ? 'play' : 'pause'));
}
let loadFail = false; const loadText = () => $('#loadt').textContent = loadFail ? tx('المجسم لا يعمل على هذا المتصفح أو انقطع الاتصال. اختر العضلة من القائمة، وكل التمارين مكتوبة بخطواتها.', 'The 3D body does not work in this browser, or the connection dropped. Pick a muscle from the list; every exercise has written steps.') : tx('يتم تحميل المجسم', 'Loading the 3D body');
async function boot3d() {
  try {
    let left = 3; stage = new Engine.Stage($('#cv'));
    const total = 1731954, m = await Engine.fetchJSON('model.json', n => { $('#loadn').textContent = Math.min(99, Math.round(n / total * 100)) + '%'; });
    body = new Engine.Body(m); mount();
    function mount() {
      stage.body = body; stage.S.add(body.mesh); player = new Motion.Player(stage, body); player.stop(); ready = true; $('#load').hidden = true;
      stage.ontap = g => { if (['body', 'muscle', 'plan'].includes(R.v)) { if (g && !(R.v === 'plan' && player.id)) go(R.v === 'plan' ? { v: 'plan', m: g, goal: R.goal } : { v: 'muscle', m: g }); } };
      let hv = 0; stage.onhover = e => { const n = performance.now(); if (n - hv < 70 || R.v !== 'body') return; hv = n; const g = stage.pick(e); $('#cv').classList.toggle('hit', !!g); body.paint(g ? { [g]: col(HOT.brand, .75) } : {}); cap.innerHTML = g ? `<b>${MU[g].n}</b><span>${tx('اضغط لاختيارها', 'Click to select')}</span>` : ''; };
      stage.ondead = () => { if (!left--) return; const old = stage, cv = $('#cv').cloneNode(); $('#cv').replaceWith(cv); old.S.remove(body.mesh); old.dispose(); stage = new Engine.Stage(cv); mount(); };
      show(shown); if (!calm && R.v === 'body' && !stage.touched) sweep();
    }
  } catch (e) { console.error(e); $('#loadn').textContent = ''; loadFail = true; loadText(); if (R.v === 'body') { R.list = 1; render(); } }
}
function sweep() { const seq = ['chest', 'front_delt', 'biceps', 'abs', 'quads', 'calves']; seq.forEach((g, i) => setTimeout(() => { if (R.v === 'body' && !stage.touched) body.paint(i < seq.length ? { [g]: col(HOT.brand, .9) } : {}); }, 500 + i * 210)); setTimeout(() => { if (R.v === 'body' && !stage.touched) body.paint({}); }, 500 + seq.length * 210); }
let last = performance.now(); (function loop(t) { const dt = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t; if (ready && !document.hidden && (wide.matches || app.dataset.stage === '1')) { player.tick(dt); stage.tick(dt); } requestAnimationFrame(loop); })(last);

/* ---------- التنقل ---------- */
let R = { v: 'body' };
const TABS = () => [['body', tx('الجسم', 'Body'), 'body'], ['courses', tx('الكورسات', 'Courses'), 'book'], ['today', tx('تمريني', 'Workout'), 'bell'], ['progress', tx('تقدّمي', 'Progress'), 'up']];
const TAB = { body: 'body', muscle: 'body', plan: 'body', ex: 'body', courses: 'courses', course: 'courses', builder: 'courses', coach: 'courses', today: 'today', session: 'today', done: 'today', progress: 'progress', calc: 'progress' };
function go(r, replace) { R = r; try { history[replace ? 'replaceState' : 'pushState']({ r }, ''); } catch (_) { } render(); panel.scrollTop = 0; const h = panel.querySelector('h1'); if (h && !replace) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
addEventListener('popstate', e => { R = e.state && e.state.r || { v: 'body' }; render(); });
const up = () => go({ muscle: { v: 'body' }, plan: { v: 'muscle', m: R.m }, ex: R.from || { v: 'body' }, course: { v: 'courses' }, builder: { v: 'courses' }, coach: { v: 'courses' }, session: { v: 'today' }, calc: { v: 'progress' }, credits: { v: 'settings' }, privacy: R.from || { v: 'settings' }, settings: { v: 'body' }, pro: R.from || { v: 'body' } }[R.v] || { v: 'body' });
const top_ = (t, back = 1) => `<div class="top">${back ? `<button class="bk" data-a="up" aria-label="${tx('رجوع', 'Back')}">${ic('back')}</button>` : ''}<h1>${t}</h1></div>`;
const seg = (name, opts, val, label, col) => `<div class="seg" role="group" aria-label="${label}">${Object.entries(opts).map(([k, n]) => `<button data-a="set" data-k="${name}" data-val="${k}" aria-pressed="${String(val) === k}"${col ? ` data-goal="${k}" style="--sg:var(--g);--so:var(--on)"` : ''}>${n}</button>`).join('')}</div>`;
const goalNames = () => Object.fromEntries(Object.entries(GO).map(([k, g]) => [k, g.n]));
const plate = (g, txt) => `<span class="plate" data-goal="${g}"><i>${txt}</i></span>`;
const sel = (id, label, opts, val) => `<label class="f" for="${id}"><span>${label}</span><select id="${id}" data-c="${id}">${Object.entries(opts).map(([k, n]) => `<option value="${k}"${String(val) === String(k) ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`;
const filters = () => `<div class="two">${sel('f-place', tx('أين تتمرّن؟', 'Where do you train?'), PLACES, S.place)}${sel('f-lv', tx('مستواك', 'Your level'), LEVELS, S.lv)}</div>`;
const locked = (list, id) => !pro() && list.indexOf(id) >= C.freePerList;

const RX = () => isEn() ? {
  hyper: ['6 to 15 reps, stopping one to three reps before failure. Aim for 10 to 20 sets a week for this muscle, and add weight whenever you hit the top of the rep range.'],
  burn: ['Circuit: one set of each exercise, then start again from the top, with short rests.', '<b>To be honest:</b> training strengthens the muscle under the fat, but it does not pull fat from one area. What brings it down is a small calorie deficit with enough protein and daily movement. <button class="lnk" data-a="go" data-v="calc">Work out your calories</button>'],
  cut: ['Stay on heavy weights for 6 to 12 reps to keep your muscle, and add 20 to 30 minutes of brisk walking after training.', 'Detail shows when body fat drops: a deficit of 300 to 500 calories, and 1.6 to 2.2 g of protein per kg. <button class="lnk" data-a="go" data-v="calc">Work out your calories</button>'],
} : {
  hyper: ['من 6 إلى 15 عدّة وتوقف قبل الفشل بعدّة إلى ثلاث. اجمع لهذه العضلة من 10 إلى 20 مجموعة بالأسبوع، وزد الوزن كلما وصلت أعلى العدّات.'],
  burn: ['دائرة: مجموعة من كل تمرين ثم تعيد من البداية، براحة قصيرة.', '<b>للأمانة:</b> التمرين يقوّي العضلة تحت الدهون، لكنه لا يسحب الدهون من منطقة وحدها. الذي ينزّلها هو نقص بسيط بالسعرات مع البروتين والحركة اليومية. <button class="lnk" data-a="go" data-v="calc">احسب سعراتك</button>'],
  cut: ['ابقَ على أوزان ثقيلة من 6 إلى 12 عدّة حتى تحافظ على العضلة، وأضف من 20 إلى 30 دقيقة مشي سريع بعد التمرين.', 'التفاصيل تظهر عندما تنزل نسبة الدهون: نقص 300 إلى 500 سعرة، وبروتين 1.6 إلى 2.2 غرام لكل كيلو. <button class="lnk" data-a="go" data-v="calc">احسب سعراتك</button>'],
};

/* ---------- الشاشات ---------- */
const muscleList = () => ['f', 'b'].map(s => `<h2 class="tight">${s === 'f' ? tx('من الأمام', 'Front') : tx('من الخلف', 'Back')}</h2><ul class="mus tight">${Object.entries(MU).filter(([, m]) => m.side === s).map(([k, m]) => `<li><button data-a="go" data-v="muscle" data-m="${k}">${m.n}</button></li>`).join('')}</ul>`).join('');
// على الآيفون: ذاكرة المتصفح منفصلة عن ذاكرة التطبيق المضاف للشاشة الرئيسية، فرقم الجهاز يتغير بعد الإضافة. ننبه الزبون قبل أن يدفع
const iosTab = () => !!document.querySelector('link[rel=manifest]') && (/iP(hone|ad|od)/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches;
const addHome = pay => !iosTab() ? '' : `<p class="note" data-ios>${pay ? `<b>${tx('قبل أن تدفع، أضف التطبيق إلى شاشتك الرئيسية وافتحه من أيقونته.', 'Before you pay, add the app to your Home Screen and open it from its icon.')}</b> ${tx('رقم جهازك هناك يختلف عن رقمك في المتصفح، والكود يعمل على رقم واحد فقط.', 'Your device ID there is different from the one in the browser, and a code works for one ID only.')}<br>` : `<b>${tx('ليعمل مثل أي تطبيق على جهازك:', 'To use it like any other app:')}</b> `}${tx(`افتح الرابط في Safari، اضغط مشاركة ${ic('share', 'in')} ثم «إضافة إلى الشاشة الرئيسية».`, `Open this link in Safari, tap Share ${ic('share', 'in')}, then “Add to Home Screen”.`)}</p>`;
// صفحة الاشتراك في نسخة المتجرين. Apple تطلب ظهور السعر والمدة والتجديد وشروط الاستخدام والخصوصية هنا
const PERKS = () => `<ul class="yes">${[tx('كل تمارين كل عضلة، وليس أول تمرينين فقط', 'Every exercise for every muscle, not just the first two'), tx('كل الكورسات: ضخامة، حرق، تنشيف، مؤخرة، أكتاف وذراع، بطن', 'All courses: mass, fat loss, get lean, glutes, shoulders and arms, abs'), tx('كورسك الخاص حسب عضلاتك وأيامك', 'Your own course, built around your muscles and days'), tx('خريطة أسبوعية على المجسم للعضلات التي تمرّنت', 'A weekly map on the 3D body of the muscles you trained')].map(x => `<li>${ic('ok')}<span>${x}</span></li>`).join('')}</ul>`;
function storePage() {
  const on = sub(), shop = ST.apple ? 'App Store' : 'Google Play', wait = stBusy ? ' disabled' : '', days = ST.trial > 0 ? pl(ST.trial, DAYS) : '', price = ltr(esc(ST.price));
  return { flat: 1, stage: { goal: 'brand', ex: 'pullup' }, html: `${top_(on ? tx('اشتراكك مفعّل', 'Subscription active') : tx('افتح كل شيء', 'Unlock everything'))}
      ${PERKS()}
      ${on ? `<button class="btn sec" data-a="submanage">${tx('إدارة الاشتراك أو إلغاؤه', 'Manage or cancel subscription')}</button>` : ST.price ? `<div class="plans tight"><div class="plan">${tx('اشتراك شهري', 'Monthly subscription')}<b dir="ltr">${esc(ST.price)}</b><small>${tx('كل شهر', 'every month')}</small></div></div>
      <button class="btn" data-a="subbuy"${wait}>${stBusy === 'buy' ? tx('لحظة…', 'One moment…') : ST.trial ? days ? tx(`ابدأ تجربة ${days} مجاناً`, `Start ${days} free`) : tx('ابدأ التجربة المجانية', 'Start your free trial') : tx('اشترك الآن', 'Subscribe now')}</button>
      <p class="sub tight">${ST.trial ? tx(`بعد التجربة ${price} كل شهر. `, `After the trial, ${price} a month. `) : ''}${tx(`الاشتراك يتجدد تلقائياً كل شهر بسعر ${price} من حسابك في ${ltr(shop)}، إلا إذا ألغيته قبل موعد التجديد بيوم على الأقل. تلغيه بأي وقت من إعدادات حسابك في المتجر.`, `The subscription renews automatically every month at ${price} through your ${shop} account unless you cancel at least a day before it renews. You can cancel at any time in your store account settings.`)}</p>` : `<p class="note">${stTry ? tx(`تعذّر الوصول إلى ${ltr(shop)}. تأكد من الإنترنت ومن تسجيل دخولك في المتجر، ثم حاول مرة ثانية.`, `Could not reach ${shop}. Check your connection and that you are signed in to the store, then try again.`) : tx('يتم جلب السعر من المتجر…', 'Getting the price from the store…')}</p>${stTry ? `<button class="btn" data-a="subretry"${wait}>${tx('حاول مرة ثانية', 'Try again')}</button>` : ''}`}
      <p class="note msg" role="status">${stMsg}</p>
      ${on ? '' : `<button class="btn sec" data-a="subrestore"${wait}>${stBusy === 'restore' ? tx('لحظة…', 'One moment…') : tx('استرجاع اشتراك سابق', 'Restore purchases')}</button>`}
      <p class="sub">${ST.apple ? `<a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/" target="_blank" rel="noopener">${tx('شروط الاستخدام', 'Terms of Use')}</a>${tx('، ', ', ')}` : ''}<button class="lnk" data-a="go" data-v="privacy">${tx('سياسة الخصوصية', 'Privacy Policy')}</button></p>` };
}
const V = {
  body() {
    const l = R.list; return { stage: { goal: 'brand' }, html: `<h1>${tx('اضغط على العضلة التي تريد تمرينها', 'Tap the muscle you want to train')}</h1><p class="sub tight">${tx('بعدها اختر هدفك، والتمرين يظهر لك على المجسم.', 'Then choose your goal, and the 3D body shows you the exercise.')}</p>
      ${S.draft ? `<button class="btn" data-a="go" data-v="session">${tx('أكمل تمرينك: ', 'Resume: ')}${esc(titleOf(S.draft))}</button>` : ''}
      <button class="btn sec narrow" data-a="list" aria-expanded="${!!l}">${ic('list', 'ls')}${l ? tx('إخفاء القائمة', 'Hide the list') : tx('قائمة العضلات بالأسماء', 'List of muscles by name')}</button><div class="${l ? '' : 'wide'}">${muscleList()}</div>${addHome()}` };
  },
  muscle() {
    const m = MU[R.m]; return { stage: { goal: 'brand', muscle: R.m }, html: `${top_(m.n)}<p class="sub tight">${tx('ما هدفك من هذه العضلة؟', 'What is your goal for this muscle?')}</p>
      <div class="goals">${Object.entries(GO).map(([k, g]) => `<button data-a="go" data-v="plan" data-m="${R.m}" data-goal-pick="${k}">${plate(k, isEn() ? g.n.replace(' ', '<br>') : k === 'burn' ? 'حرق<br>دهون' : g.n)}<span>${g.d}</span></button>`).join('')}</div><div class="wide"><h2>${tx('أو اختر عضلة أخرى', 'Or pick another muscle')}</h2>${muscleList()}</div>` };
  },
  plan() {
    const m = MU[R.m], L = D.build(R.m, R.goal, S.place, S.lv), cur = R.ex && L.includes(R.ex) ? R.ex : L[0], nFree = L.filter(id => !locked(L, id)).length, circ = R.goal === 'burn';
    return { tall: 1, stage: { goal: R.goal, ex: cur, focus: R.m }, html: `${top_(m.n)}${seg('goal', goalNames(), R.goal, tx('الهدف', 'Goal'), 1)}
      <div class="two bare">${sel('f-place', tx('أين تتمرّن؟', 'Where do you train?'), PLACES, S.place)}${sel('f-lv', tx('مستواك', 'Your level'), LEVELS, S.lv)}</div>
      <ul class="list">${L.map(id => { const lk = locked(L, id), d = D.dose(id, R.goal, S.lv); return `<li><button class="row${id === cur ? ' on' : ''}" data-a="${lk ? 'lock' : 'ex'}" data-id="${id}"><span><b>${EX[id].n}</b><small>${dose(d)}${cm()}${eqName(id, S.place)}</small></span>${ic(lk ? 'lock' : 'back', lk ? '' : 'fl')}</button></li>`; }).join('')}</ul>
      <p>${RX()[R.goal][0]}</p>${RX()[R.goal][1] ? `<p class="note">${RX()[R.goal][1]}</p>` : ''}
      <div class="stick"><button class="btn" data-a="startlist">${ic('play')}${tx('ابدأ التمرين', 'Start workout')} (${pl(nFree, EXS)}${circ ? tx(' كدائرة', ' as a circuit') : ''})</button></div>` };
  },
  ex() {
    const id = R.id, e = EX[id], g = R.goal || 'hyper', d = R.d || D.dose(id, g, S.lv), L = R.list || [], i = L.indexOf(id), nx = L[i + 1], need = D.NEED[id];
    return { tall: 1, stage: { goal: g, ex: id, focus: R.m, nocap: 1 }, html: `${top_(e.n)}
      <div class="key"><span><b>${d.sets}</b>${isEn() ? 'sets' : d.sets > 2 ? 'مجموعات' : 'مجموعة'}</span><span><b>${d.sec ? d.sec : rg(d.reps)}</b>${d.sec ? tx('ثانية', 'seconds') : tx('عدّة', 'reps')}</span><span><b>${d.rest}</b>${tx('ثانية راحة', 'sec rest')}</span></div>
      <p>${e.m.length ? `${tx('يستهدف', 'Targets')} <b>${e.m.map(mn).join(tx(' و', ' and '))}</b>` : tx('تمرين لياقة لكل الجسم', 'Full-body conditioning')}${e.s.length ? `${e.m.length ? tx('، وتساعد معه: ', ', with help from: ') : tx(' ويشغّل: ', ' that also works: ')}${e.s.map(mn).join(cm())}` : ''}.</p>
      ${D.needsSub(id, S.place) ? `<p class="note">${tx('بدون دمبلز؟ استخدم قناني ماء أو حقيبة مليئة بالكتب.', 'No dumbbells? Use water bottles or a bag full of books.')}</p>` : ''}${need ? `<p class="note">${need}</p>` : ''}
      <h2>${tx('طريقة الأداء', 'How to do it')}</h2><ol class="steps">${e.c.map(x => `<li>${x}</li>`).join('')}</ol>
      <h2>${tx('أخطاء شائعة', 'Common mistakes')}</h2><ul class="bad">${e.w.map(x => `<li>${ic('x')}<span>${x}</span></li>`).join('')}</ul>
      <p class="sub">${tx('ألم حاد بالمفصل؟ أوقف التمرين واختر بديلاً.', 'Sharp joint pain? Stop and choose another exercise.')}</p>
      ${nx ? `<button class="btn sec" data-a="${R.course || !locked(L, nx) ? 'ex' : 'lock'}" data-id="${nx}">${tx('التالي: ', 'Next: ')}${EX[nx].n}</button>` : ''}` };
  },
  courses() {
    const mine = S.mine && D.customCourse(S.mine), card = (c, tag) => `<button class="course" data-goal="${c.goal}" data-a="go" data-v="course" data-id="${c.id}"><span><h2>${c.n}</h2><p>${c.d}</p><small>${!c.free && !pro() ? ic('lock') : ''}${tag || (c.free ? tx('مجاني', 'Free') : '')}${tag || c.free ? cm() : ''}${pl(c.days.length, DAYS)}${tx(' بالأسبوع', ' a week')}${cm()}${isEn() ? LEVELS[c.lv].toLowerCase() : LEVELS[c.lv]}</small></span><span class="hub"><i><b>${c.weeks}</b>${isEn() ? 'weeks' : c.weeks > 10 ? 'أسبوعاً' : 'أسابيع'}</i></span></button>`;
    return { flat: 1, stage: { goal: 'brand', ex: 'deadlift' }, html: `<h1>${tx('الكورسات', 'Courses')}</h1><div class="stack">${mine ? card(mine, mine.by ? tx('من المدرب', 'From your coach') : tx('كورسك', 'Your course')) : ''}${mine && mine.by && lic() ? '' : `<button class="btn" data-a="go" data-v="builder">${pro() ? ic('plus') : ic('lock')}${mine && !mine.by ? tx('عدّل كورسك الخاص', 'Edit your own course') : tx('اعمل كورسك الخاص', 'Build your own course')}</button>`}${C.coach ? `<button class="course" data-goal="brand" data-a="go" data-v="coach"><span><h2>${tx('كورس شخصي حسب جسمك', 'A course made for your body')}</h2><p>${tx('المدرب يشوف صورك وهدفك، ويختار تمارينك بنفسه.', 'A coach looks at your photos and goal, and picks your exercises.')}</p></span><span class="hub"><i><b dir="ltr" style="font-size:28px">${esc(C.coach.price)}</b>${tx('بالشهر', 'a month')}</i></span></button>` : ''}${COURSES.map(c => card(c)).join('')}</div>` };
  },
  course() {
    const c = getCourse(R.id), w = R.w || (S.course && S.course.id === c.id ? S.course.week : 1), act = S.course && S.course.id === c.id, open = c.free || pro();
    return { flat: 1, tall: 1, goal: c.goal, stage: { goal: c.goal, ex: c.demo }, html: `${top_(c.n)}<p class="sub tight">${c.d}</p>${c.note ? `<div class="note"><b>${tx('ملاحظات المدرب', 'Notes from your coach')}</b><p style="white-space:pre-line">${esc(c.note)}</p></div>` : ''}
      <div class="key"><span><b>${c.weeks}</b>${isEn() ? 'weeks' : c.weeks > 10 ? 'أسبوعاً' : 'أسابيع'}</span><span><b>${c.days.length}</b>${isEn() ? 'days a week' : c.days.length > 2 ? 'أيام بالأسبوع' : 'يومان بالأسبوع'}</span><span><b style="font-size:clamp(16px,4.7vw,22px);line-height:32px">${GO[c.goal].n}</b>${tx('الهدف', 'goal')}</span></div>
      ${c.places.length > 1 ? sel('c-place', tx('أين تتمرّن؟', 'Where do you train?'), Object.fromEntries(c.places.map(p => [p, PLACES[p]])), c.place) : `<p class="sub">${tx('المكان: ', 'Place: ')}${PLACES[c.place]}</p>`}
      ${act ? `<button class="btn" data-a="go" data-v="today">${tx('كورسك الحالي، افتح تمرين اليوم', 'Your current course: open today\u2019s workout')}</button>` : open ? `<button class="btn" data-a="follow">${tx('ابدأ هذا الكورس', 'Start this course')}</button>` : `<button class="btn" data-a="lock">${ic('lock')}${tx('افتح الكورس كاملاً', 'Unlock the full course')}</button>`}
      <h2>${tx('الأسبوع', 'Week')} ${w}${c.weeks >= 6 && w === c.weeks ? tx(': تخفيف', ': deload') : ''}</h2>
      <div class="weeks" role="group" aria-label="${tx('اختر الأسبوع', 'Choose a week')}">${Array.from({ length: c.weeks }, (_, i) => `<button data-a="week" data-w="${i + 1}" aria-pressed="${i + 1 === w}" aria-label="${tx('الأسبوع', 'Week')} ${i + 1}">${i + 1}</button>`).join('')}</div>
      <div class="tight">${c.days.map((_, i) => { const p = D.dayPlan(c, i, w), ok = open || (i === 0 && w === 1); return `<details${i === 0 ? ' open' : ''}><summary><span>${p.name}<small>${pl(p.items.length, EXS)}${act && S.course.done[w + '-' + i] ? cm() + tx('مكتمل', 'done') : ''}</small></span>${ok ? '' : ic('lock')}${ic('down', 'ch')}</summary><div class="in">${ok ? `<ul class="mini">${p.items.map(x => `<li><span>${EX[x.id].n}</span><span>${dose(x)}</span></li>`).join('')}</ul><button class="btn sec" data-a="startday" data-d="${i}" data-w="${w}">${ic('play')}${tx('ابدأ', 'Start')} ${p.name}</button>` : `<p class="sub">${tx('هذه الحصة ضمن الاشتراك.', 'This session is part of the subscription.')}</p><button class="btn sec" data-a="lock">${ic('lock')}${tx('افتح الكورس', 'Unlock the course')}</button>`}</div></details>`; }).join('')}</div>` };
  },
  builder() {
    const b = R.b || (R.b = S.mine && !S.mine.by ? { ...S.mine, focus: [...S.mine.focus] } : { focus: ['chest'], goal: 'hyper', days: 3, weeks: 8, place: S.place, lv: S.lv });
    return { flat: 1, goal: b.goal, stage: { goal: b.goal, multi: b.focus, ex: D.build(b.focus[0], b.goal, b.place, b.lv)[0] }, html: `${top_(tx('اعمل كورسك', 'Build your course'))}<h3>${tx('الهدف', 'Goal')}</h3>${seg('b.goal', goalNames(), b.goal, tx('الهدف', 'Goal'), 1)}
      <h3>${tx('العضلات التي تركّز عليها (حتى 3)', 'Muscles to focus on (up to 3)')}</h3><div class="chips tight">${Object.entries(MU).map(([k, m]) => `<button data-a="focus" data-m="${k}" aria-pressed="${b.focus.includes(k)}">${m.n}</button>`).join('')}</div>
      <h3>${tx('كم يوم بالأسبوع؟', 'How many days a week?')}</h3>${seg('b.days', { 2: '2', 3: '3', 4: '4', 5: '5' }, b.days, tx('أيام الأسبوع', 'Days a week'))}<h3>${tx('المدة بالأسابيع', 'Length in weeks')}</h3>${seg('b.weeks', { 4: '4', 6: '6', 8: '8', 12: '12' }, b.weeks, tx('مدة الكورس', 'Course length'))}
      <div class="two">${sel('b-place', tx('أين تتمرّن؟', 'Where do you train?'), PLACES, b.place)}${sel('b-lv', tx('مستواك', 'Your level'), LEVELS, b.lv)}</div>
      <div class="stick"><button class="btn" data-a="make">${pro() ? '' : ic('lock')}${tx('أنشئ الكورس', 'Create the course')}</button></div>` };
  },
  today() {
    const c = S.course && getCourse(S.course.id); let html = `<h1>${tx('تمريني', 'My workout')}</h1>`, st = { goal: 'brand', ex: 'goblet_squat', nocap: 1 };
    if (S.draft) { html += `<p class="sub tight">${tx('لديك تمرين لم يكتمل.', 'You have an unfinished workout.')}</p><button class="btn" data-a="go" data-v="session">${ic('play')}${tx('أكمل: ', 'Resume: ')}${esc(titleOf(S.draft))}</button><button class="lnk" data-a="drop">${tx('إلغاء هذا التمرين', 'Discard this workout')}</button>`; st = { goal: S.draft.goal, ex: S.draft.items[S.draft.i].id }; }
    if (c) {
      const n = nextDay(c), tot = c.weeks * c.days.length, dn = Object.keys(S.course.done).length;
      if (!n) html += `<h2>${tx('أكملت', 'You finished')} ${c.n}</h2><p>${tot} ${tx('حصة كاملة. اختر كورساً جديداً أو أعد هذا بأوزان أعلى.', 'sessions done. Pick a new course, or repeat this one with heavier weights.')}</p><button class="btn" data-a="go" data-v="courses">${tx('اختر كورساً', 'Pick a course')}</button>`;
      else { const p = D.dayPlan(c, n.d, n.w); if (!S.draft) st = { goal: c.goal, ex: p.items[0].id };
        html += `<section class="stack"><div><h2>${p.name}</h2><p class="sub">${c.n}${cm()}${tx(`الأسبوع ${n.w} من ${c.weeks}`, `week ${n.w} of ${c.weeks}`)}${p.deload ? cm() + tx('أسبوع تخفيف', 'deload week') : ''}</p></div><div class="dots" aria-label="${tx(`${dn} من ${tot} حصة`, `${dn} of ${tot} sessions`)}">${Array.from({ length: c.days.length }, (_, i) => `<i class="${S.course.done[n.w + '-' + i] ? 'd' : ''}"></i>`).join('')}</div>
          <ul class="mini">${p.items.map(x => `<li><span>${EX[x.id].n}</span><span>${dose(x)}</span></li>`).join('')}</ul>${S.draft ? '' : `<button class="btn" data-a="startday" data-d="${n.d}" data-w="${n.w}">${ic('play')}${tx('ابدأ حصة اليوم', 'Start today\u2019s session')}</button>`}<button class="lnk" data-a="go" data-v="course" data-id="${c.id}">${tx('كل أيام الكورس', 'All course days')}</button></section>`; }
    } else if (!S.draft) html += `<p class="sub tight">${tx('لا يوجد لديك كورس حالياً. ابدأ بكورس الأساس المجاني، أو اضغط على عضلة وابدأ تمريناً واحداً.', 'You have no course yet. Start with the free foundation course, or tap a muscle for a single workout.')}</p><button class="btn" data-a="go" data-v="course" data-id="start">${tx('افتح كورس الأساس', 'Open the foundation course')}</button><button class="btn sec" data-a="go" data-v="body">${tx('اختر عضلة من الجسم', 'Pick a muscle on the body')}</button>`;
    return { goal: st.goal, stage: st, html };
  },
  session() { return sessionView(); },
  done() {
    const e = S.log[S.log.length - 1]; if (!e) return V.today(); const n = e.items.reduce((a, x) => a + x.log.length, 0), vol = Math.round(e.items.reduce((a, x) => a + x.log.reduce((q, l) => q + (l.w || 0) * (l.r || 0), 0), 0));
    return { goal: e.goal, stage: { goal: e.goal, heat: e.goal === 'x' ? {} : setsOf([e], 5) }, html: `<h1>${tx('أنهيت', 'Done:')} ${esc(titleOf(e))}</h1><div class="key"><span><b>${Math.max(1, Math.round(e.dur / 60))}</b>${tx('دقيقة', 'min')}</span><span><b>${n}</b>${tx('مجموعة', 'sets')}</span><span><b>${vol ? vol.toLocaleString('en') : e.items.length}</b>${vol ? tx('كغم مجموع', 'kg in total') : tx('تمارين', 'exercises')}</span></div>
      <p>${tx('العضلات الملوّنة على المجسم هي التي اشتغلت. أعطها 48 ساعة قبل تمرينها بقوة مرة ثانية.', 'The coloured muscles on the body are the ones you worked. Give them 48 hours before training them hard again.')}</p>${saveOk ? '' : `<p class="note">${tx('المتصفح يمنع الحفظ على هذا الجهاز، فالسجل سيختفي عند الإغلاق.', 'This browser blocks saving on this device, so your log will be lost when you close it.')}</p>`}<button class="btn" data-a="go" data-v="progress">${tx('شاهد تقدّمك', 'See your progress')}</button><button class="btn sec" data-a="go" data-v="today">${tx('رجوع إلى تمريني', 'Back to my workout')}</button>` };
  },
  progress() {
    const wk = S.log.filter(l => Date.now() - l.t < 7 * 864e5), sets = setsOf(wk), best = {}, P = pro(); S.log.forEach(l => l.items.forEach(x => x.log.forEach(q => { if (q.w && (!best[x.id] || q.w > best[x.id].w)) best[x.id] = q; })));
    const rows = Object.keys(MU).map(k => [k, sets[k] || 0]).sort((a, b) => b[1] - a[1]), n = wk.reduce((a, l) => a + l.items.reduce((q, x) => q + x.log.length, 0), 0);
    return { tall: 1, stage: P ? { goal: 'brand', heat: sets, cap: `<b>${tx('آخر 7 أيام', 'Last 7 days')}</b><span>${tx('كلما زاد اللون زادت المجموعات', 'Stronger colour means more sets')}</span>` } : { goal: 'brand' }, html: `<h1>${tx('تقدّمي', 'My progress')}</h1>
      <div class="key"><span><b>${wk.length}</b>${tx('حصص هذا الأسبوع', 'sessions this week')}</span><span><b>${n}</b>${tx('مجموعة', 'sets')}</span><span><b>${S.log.length}</b>${tx('حصة من البداية', 'sessions overall')}</span></div>
      <button class="btn sec" data-a="go" data-v="calc">${tx('حاسبة السعرات والبروتين', 'Calorie and protein calculator')}</button>
      ${P ? `<h2>${tx('مجموعات كل عضلة', 'Sets per muscle')}</h2><p class="sub tight">${tx('آخر 7 أيام. للضخامة استهدف من 10 إلى 20.', 'Last 7 days. To build muscle, aim for 10 to 20.')}</p><div class="tight">${rows.map(([k, v]) => `<div class="bar"><span>${MU[k].n}</span><i><u style="width:${Math.min(100, v / 20 * 100)}%"></u></i><b>${v}</b></div>`).join('')}</div>` : `<div class="note"><b>${tx('خريطة العضلات على المجسم', 'Muscle map on the 3D body')}</b><br>${tx('تعرف أي عضلة أخذت حقها هذا الأسبوع وأي عضلة نسيتها.', 'See which muscles got enough work this week and which you skipped.')}<button class="btn sm" style="margin-top:10px" data-a="lock">${ic('lock')}${tx('ضمن الاشتراك', 'In the subscription')}</button></div>`}
      <h2>${tx('أفضل أوزانك', 'Your best weights')}</h2>${Object.keys(best).length ? `<ul class="list tight">${Object.entries(best).sort((a, b) => b[1].w - a[1].w).slice(0, 12).map(([id, q]) => `<li><div class="row"><span><b>${EX[id].n}</b><small>${q.r} ${tx('عدّات', 'reps')}</small></span><span class="n" dir="ltr">${q.w} kg</span></div></li>`).join('')}</ul>` : `<p class="sub tight">${tx('سجّل الوزن أثناء التمرين ويظهر رقمك القياسي هنا.', 'Log your weight during a workout and your record appears here.')}</p>`}
      <h2>${tx('السجل', 'History')}</h2>${S.log.length ? `<ul class="list tight">${S.log.slice(-20).reverse().map(l => `<li><div class="row"><span><b>${esc(titleOf(l))}</b><small>${day(l.t)}${cm()}${Math.max(1, Math.round(l.dur / 60))} ${tx('دقيقة', 'min')}</small></span><span class="n">${l.items.reduce((a, x) => a + x.log.length, 0)}</span></div></li>`).join('')}</ul>` : `<p class="sub tight">${tx('أول تمرين تكمله يظهر هنا.', 'Your first finished workout appears here.')}</p><button class="btn" data-a="go" data-v="body">${tx('ابدأ من الجسم', 'Start from the body')}</button>`}` };
  },
  calc() {
    const p = { sex: 'm', age: '', h: '', w: '', act: '1.45', goal: 'cut', ...S.prof };
    return { flat: 1, stage: { goal: 'brand' }, html: `${top_(tx('حاسبة السعرات', 'Calorie calculator'))}<div class="two">${sel('p-sex', tx('الجنس', 'Sex'), { m: tx('ذكر', 'Male'), f: tx('أنثى', 'Female') }, p.sex)}${num('p-age', tx('العمر', 'Age'), p.age, 12, 90)}${num('p-h', tx('الطول (سم)', 'Height (cm)'), p.h, 120, 220)}${num('p-w', tx('الوزن (كغم)', 'Weight (kg)'), p.w, 30, 250)}</div>
      ${sel('p-act', tx('حركتك اليومية', 'Daily activity'), { 1.3: tx('جلوس أغلب اليوم', 'Sitting most of the day'), 1.45: tx('حركة خفيفة وتمرين 2 إلى 3 أيام', 'Light activity, training 2 to 3 days'), 1.6: tx('تمرين 4 إلى 5 أيام', 'Training 4 to 5 days'), 1.75: tx('عمل بدني أو تمرين يومي', 'Physical job or daily training') }, p.act)}${sel('p-goal', tx('الهدف', 'Goal'), goalNames(), p.goal)}<div id="calc">${calcOut(p)}</div>` };
  },
  pro() {
    if (ST) return storePage(); const L = lic(), t = trialLeft(), pays = C.plans.some(p => payWays(p).length), wa = !C.whatsapp ? web(C.contact) : `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(tx(`مرحباً، دفعت اشتراك ${C.name}. رقم جهازي: ${S.id}`, `Hello, I paid for ${C.nameEn || C.name}. My device ID: ${S.id}`))}`;
    return { flat: 1, stage: { goal: 'brand', ex: 'pullup' }, html: `${top_(L ? tx('اشتراكك مفعّل', 'Subscription active') : tx('افتح كل شيء', 'Unlock everything'))}
      ${L ? `<p>${L.exp ? `${tx('ينتهي', 'Ends')} ${new Date(L.exp * 1000).toLocaleDateString(tx('ar-u-nu-latn', 'en-GB'), { dateStyle: 'long' })}.` : tx('مدى الحياة.', 'Lifetime.')}</p>` : t ? `<p class="note">${tx('تجربتك المجانية فعّالة، باقي', 'Your free trial is on. Time left:')} ${pl(t, DAYS)}.</p>` : ''}
      ${PERKS()}
      ${!L && !S.trial && C.trialDays ? `<button class="btn" data-a="trial">${tx(`جرّب ${pl(C.trialDays, DAYS)} مجاناً`, `Try it free for ${pl(C.trialDays, DAYS)}`)}</button><p class="sub tight">${tx('بدون بطاقة ولا دفع، وتتوقف تلقائياً.', 'No card, no payment, and it stops by itself.')}</p>` : ''}
      ${L ? '' : addHome(1)}<h2>${C.plans.length > 1 || C.coach ? tx('الأسعار', 'Prices') : tx('السعر', 'Price')}</h2><div class="plans tight">${C.plans.map(p => `<div class="plan">${esc(tx(p.n, p.en || p.n))}<b dir="ltr">${esc(p.price)}</b>${p.note ? `<small>${esc(tx(p.note, p.noteEn || p.note))}</small>` : ''}${payBtns(p)}</div>`).join('')}${C.coach ? `<div class="plan">${tx('كورس شخصي', 'Personal course')}<b dir="ltr">${esc(C.coach.price)}</b><button class="btn sec sm" data-a="go" data-v="coach">${tx('التفاصيل', 'Details')}</button></div>` : ''}</div>
      <h2>${tx('طريقة التفعيل', 'How to activate')}</h2><ol class="steps tight"><li><span>${pays ? C.plans.length > 1 ? tx('ادفع من الزر تحت الخطة التي تريدها.', 'Pay with the button under the plan you want.') : tx('ادفع بالطريقة التي تناسبك تحت سعر الاشتراك.', 'Choose a payment button under the subscription price.') + payTo(C.plans[0]) : tx('ادفع. (رابط الدفع لم يُضف بعد)', 'Pay. (Payment link not added yet)')}</span></li><li><span>${tx('أرسل لنا رقم جهازك مع صورة إيصال الدفع:', 'Send us your device ID with a screenshot of the receipt:')}<span class="code">${S.id}</span><button class="btn sec sm" data-a="copy" data-t="${S.id}">${tx('نسخ الرقم', 'Copy ID')}</button>${wa ? `<a class="btn sm" style="margin-top:8px" href="${esc(wa)}" target="_blank" rel="noopener">${C.whatsapp ? tx('راسلنا على واتساب', 'Message us on WhatsApp') : tx('راسلنا', 'Message us')}</a>` : `<span style="display:block;margin-top:6px">${tx('(رابط التواصل لم يُضف بعد)', '(Contact link not added yet)')}</span>`}</span></li><li><span>${tx('ألصق الكود الذي يصلك منا هنا:', 'Paste the code we send you here:')}</span></li></ol>
      <textarea id="lic-code" aria-label="${tx('كود التفعيل', 'Activation code')}" autocomplete="off" spellcheck="false"></textarea><p class="note msg" id="licmsg" role="status"></p><button class="btn sec" data-a="activate">${tx('فعّل الاشتراك', 'Activate subscription')}</button>` };
  },
  coach() {
    const p = { sex: 'm', age: '', h: '', w: '', goal: 'cut', days: 4, want: '', inj: '', ...S.prof }, area = (id, l, v, ph) => `<label class="f" for="${id}">${l}<textarea id="${id}" class="txt" maxlength="500" placeholder="${ph}">${esc(v)}</textarea></label>`;
    return { flat: 1, stage: { goal: 'brand' }, html: `${top_(tx('كورس شخصي حسب جسمك', 'A course made for your body'))}
      <p class="sub tight">${tx('المدرب يشوف صورك ويعرف أين تحتاج شغلاً أكثر، ثم يختار تمارينك واحداً واحداً. يصلك الكورس بكود يفتح داخل التطبيق مع الحركات ثلاثية الأبعاد.', 'A coach looks at your photos, sees where you need more work, then picks your exercises one by one. The course reaches you as a code that opens inside the app, with the 3D movements.')}</p>
      <div class="key" style="grid-template-columns:1fr"><span><b dir="ltr">${esc(C.coach.price)}</b>${tx('بالشهر، ويشمل اشتراك التطبيق كاملاً', 'a month, full app subscription included')}</span></div>
      <h2>${tx('بياناتك', 'Your details')}</h2><div class="two">${sel('p-sex', tx('الجنس', 'Sex'), { m: tx('ذكر', 'Male'), f: tx('أنثى', 'Female') }, p.sex)}${num('p-age', tx('العمر', 'Age'), p.age, 12, 90)}${num('p-h', tx('الطول (سم)', 'Height (cm)'), p.h, 120, 220)}${num('p-w', tx('الوزن (كغم)', 'Weight (kg)'), p.w, 30, 250)}${sel('p-goal', tx('الهدف', 'Goal'), goalNames(), p.goal)}${sel('p-days', tx('أيام الأسبوع', 'Days a week'), { 2: '2', 3: '3', 4: '4', 5: '5' }, p.days)}</div>${filters()}
      ${area('p-want', tx('ماذا تريد أن تغيّر بجسمك؟', 'What do you want to change?'), p.want, tx('مثال: أكتاف أعرض وبطن أقل', 'For example: wider shoulders, smaller waist'))}${area('p-inj', tx('إصابات أو أمراض يجب أن يعرفها المدرب', 'Injuries or conditions your coach should know about'), p.inj, tx('اتركه فارغاً إذا لا يوجد', 'Leave empty if none'))}
      <h2>${tx('الدفع والإرسال', 'Pay and send')}</h2>${addHome(1)}<div id="req">${reqOut()}</div>` };
  },
  privacy() {
    const T = PRIVACY(!!ST)[isEn() ? 'en' : 'ar'];
    return { flat: 1, stage: { goal: 'brand' }, html: `${top_(tx('سياسة الخصوصية', 'Privacy Policy'))}${T.map(([h, p]) => `<h2>${h}</h2><p class="sub tight">${p}</p>`).join('')}` };
  },
  settings() {
    return { flat: 1, stage: { goal: 'brand' }, html: `${top_(tx('الإعدادات', 'Settings'))}<h3>اللغة / Language</h3>${seg('lang', { ar: 'العربية', en: 'English' }, S.lang, 'اللغة / Language')}${filters()}<h2>${tx('نسخة احتياطية', 'Backup')}</h2><p class="sub tight">${tx('سجلك محفوظ على هذا الجهاز فقط. انسخ الكود واحفظه عندك، وألصقه على الجهاز الجديد.', 'Your log is saved on this device only. Copy the code, keep it safe, and paste it on your new device.')}</p>
      <button class="btn sec" data-a="backup">${tx('انسخ النسخة الاحتياطية', 'Copy backup')}</button><textarea id="restore" aria-label="${tx('ألصق النسخة الاحتياطية', 'Paste a backup')}" placeholder="${tx('ألصق النسخة هنا للاسترجاع', 'Paste a backup here to restore it')}"></textarea><p class="note msg" id="resmsg" role="status"></p><button class="btn sec" data-a="restore">${tx('استرجع', 'Restore')}</button>
      <h2>${tx('تنبيه صحي', 'Health notice')}</h2><p class="sub tight">${tx('المحتوى تثقيفي ولا يغني عن الطبيب. إذا كانت لديك إصابة أو مرض مزمن أو حمل، استشر مختصاً قبل البدء.', 'This content is educational and does not replace a doctor. If you are injured, pregnant or have a chronic condition, ask a professional before you start.')}</p>
      <h2>${tx('الحقوق والتراخيص', 'Credits and licences')}</h2><div class="sub tight" dir="ltr" style="text-align:left;font-size:14px">BodyParts3D, © The Database Center for Life Science, licensed under CC Attribution 4.0 International. Adapted: simplified, merged, rigged and coloured.<br>three.js r160 (MIT), TweetNaCl.js (Unlicense), Lalezar and Readex Pro (SIL OFL 1.1).</div>
      <button class="btn sec" data-a="go" data-v="privacy">${tx('سياسة الخصوصية', 'Privacy Policy')}</button>${ST ? '' : `<p class="sub">${tx('رقم الجهاز: ', 'Device ID: ')}${ltr(S.id)}</p>`}` };
  },
};
const num = (id, l, v, a, b) => `<label class="f" for="${id}">${l}<input id="${id}" type="number" inputmode="decimal" min="${a}" max="${b}" value="${esc(v)}" data-c="${id}"></label>`;

/* ---------- الكورسات والسجل ---------- */
function getCourse(id) { const c = id === 'mine' && S.mine ? D.customCourse(S.mine) : { ...(COURSES.find(x => x.id === id) || COURSES[0]) }; if (id !== 'mine') { const a = S.course && S.course.id === id; c.place = a ? S.course.place : c.places.includes(S.place) ? S.place : c.places[0]; c.lv = Math.max(c.lv, 1); } return c; }
// عنوان الحصة يُبنى من العضلة أو الكورس حتى يتبع اللغة، والقديم يبقى كما حُفظ
const titleOf = l => { const k = l.tk; if (k && MU[k.m] && GO[l.goal]) return MU[k.m].n + cm() + GO[l.goal].n; if (k && k.c && (k.c !== 'mine' || S.mine) && (k.c === 'mine' || COURSES.some(c => c.id === k.c))) { const c = getCourse(k.c); if (c.days[k.d]) return c.n + cm() + c.days[k.d][0]; } return l.title || ''; };
// رابط الدفع: رابط Wise مع مبلغ الخطة وعملتها، أو رابط خاص بالخطة في pay
const web = u => /^https:\/\//.test(u || '') ? u : '';
const wiseTag = /^@[\w.-]+$/.test(C.wise || '') ? C.wise : '', wiseUrl = wiseTag ? 'https://wise.com/pay/me/' + wiseTag.slice(1) : web(C.wise), ppName = (/^(?:https:\/\/(?:www\.)?paypal\.(?:me|com\/paypalme)\/)?@?([A-Za-z0-9]+)\/?$/.exec(C.paypal || '') || [])[1];
// أزرار الدفع المتاحة لخطة: PayPal أولاً ثم Wise، والمبلغ والعملة داخل الرابط
const payWays = p => { if (web(p.pay)) return [{ n: '', u: p.pay }]; const n = parseFloat(String(p.price).replace(/[^\d.]/g, '')), cur = C.currency || 'USD', out = []; if (!(n > 0)) return out;
  if (ppName) out.push({ n: 'PayPal', who: ppName, u: `https://www.paypal.me/${ppName}/${n.toFixed(2)}${cur}` });
  if (wiseUrl) try { const u = new URL(wiseUrl); u.searchParams.set('currency', cur); u.searchParams.set('amount', n.toFixed(2)); out.push({ n: 'Wise', who: wiseTag, u: u.href }); } catch (_) { } return out; };
const payBtns = p => payWays(p).map((w, i) => `<a class="btn sm${i ? ' sec' : ''}" href="${esc(w.u)}" target="_blank" rel="noopener"><span style="white-space:nowrap">${w.n ? tx('ادفع بـ ', 'Pay with ') + ltr(w.n) : tx('ادفع الآن', 'Pay now')}</span></a>`).join('');
const payTo = p => { const w = payWays(p).filter(x => x.who); return `<span style="display:block">${tx('تأكد أن المبلغ', 'Check that the amount is')} ${ltr(esc(p.price))}${w.length ? tx(' والحساب ', ' and the account is ') + w.map(x => `<b>${ltr(esc(x.who))}</b> ${tx('على', 'on')} ${ltr(x.n)}`).join(tx(' أو ', ' or ')) : ''}.</span>`; };
const nextDay = c => { for (let w = 1; w <= c.weeks; w++) for (let d = 0; d < c.days.length; d++) if (!S.course.done[w + '-' + d]) { S.course.week = w; return { w, d }; } return null; };
function setsOf(logs, k = 1) { const o = {}; logs.forEach(l => l.items.forEach(x => { const e = EX[x.id]; if (!e) return; e.m.forEach(m => o[m] = (o[m] || 0) + x.log.length * k); e.s.forEach(m => o[m] = (o[m] || 0) + x.log.length * .5 * k); })); return o; }
const lastLog = id => { for (let i = S.log.length - 1; i >= 0; i--) { const x = S.log[i].items.find(q => q.id === id && q.log.length); if (x) return x.log; } return null; };
// نص الطلب الذي يرسله الزبون للمدرب، وخطوات الدفع والإرسال. الخدمة لمن عمره 18 فأكثر لأن فيها صور جسم
const reqText = () => { const p = { sex: 'm', goal: 'cut', days: 4, want: '', inj: '', ...S.prof }, l = (a, e, v) => `${tx(a, e)}: ${v}`; return [tx(`طلب كورس شخصي من ${C.name}`, `Personal course request, ${C.nameEn || C.name}`), l('رقم الجهاز', 'Device ID', S.id), l('الجنس', 'Sex', p.sex === 'f' ? tx('أنثى', 'Female') : tx('ذكر', 'Male')), l('العمر', 'Age', p.age), l('الطول', 'Height', p.h + tx(' سم', ' cm')), l('الوزن', 'Weight', p.w + tx(' كغم', ' kg')), l('الهدف', 'Goal', GO[p.goal].n), l('أيام الأسبوع', 'Days a week', p.days), l('المكان', 'Place', PLACES[S.place]), l('المستوى', 'Level', LEVELS[S.lv]), l('ما أريد تغييره', 'What I want to change', p.want || '-'), l('إصابات أو أمراض', 'Injuries or conditions', p.inj || tx('لا يوجد', 'None'))].join('\n'); };
function reqOut() {
  const p = S.prof, a = +p.age, b = payBtns(C.coach);
  if (!a || !(+p.h >= 120) || !(+p.w >= 30)) return `<p class="note">${tx('اكتب العمر والطول والوزن وتظهر خطوات الدفع والإرسال هنا.', 'Enter your age, height and weight, and the payment and sending steps appear here.')}</p>`;
  if (a < 18) return `<p class="note">${tx('هذه الخدمة لمن عمره 18 سنة أو أكثر لأن فيها إرسال صور. الكورسات الجاهزة متاحة لك.', 'This service is for people aged 18 or over, because it involves sending photos. The ready-made courses are open to you.')}</p>`;
  const link = C.whatsapp ? `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(reqText())}` : web(C.contact);
  return `<ol class="steps"><li><span>${tx('ادفع', 'Pay')} ${ltr(esc(C.coach.price))}.${b ? payTo(C.coach) + `<span class="pay">${b}</span>` : ` ${tx('(رابط الدفع لم يُضف بعد)', '(Payment link not added yet)')}`}</span></li>
    <li><span>${tx('صوّر 3 صور بملابس رياضية وإضاءة واضحة: من الأمام، من الجانب، من الخلف. وجهك لا يحتاج أن يظهر.', 'Take 3 photos in gym clothes with good light: front, side and back. Your face does not need to show.')}</span></li>
    <li><span>${tx('أرسل طلبك مع الصور وإيصال الدفع.', 'Send your request with the photos and the receipt.')}<button class="btn sec sm" style="margin-top:8px" data-a="copyreq">${tx('انسخ الطلب', 'Copy request')}</button>${link ? `<a class="btn sm" style="margin-top:8px" href="${esc(link)}" target="_blank" rel="noopener">${C.whatsapp ? tx('راسلنا على واتساب', 'Message us on WhatsApp') : tx('راسلنا', 'Message us')}</a>` : `<span style="display:block;margin-top:6px">${tx('(رابط التواصل لم يُضف بعد)', '(Contact link not added yet)')}</span>`}</span></li>
    <li><span>${tx('عندما يصلك كود المدرب، ألصقه في شاشة التفعيل.', 'When the coach sends your code, paste it on the activation screen.')}<button class="btn sec sm" style="margin-top:8px" data-a="go" data-v="pro">${tx('عندي كود', 'I have a code')}</button></span></li></ol>
    <p class="note" style="margin-top:14px">${tx('الصور ترسلها أنت مباشرة للمدرب، والتطبيق لا يحفظها ولا يشوفها.', 'You send the photos straight to the coach. The app never stores or sees them.')}</p>`;
}
function calcOut(p) {
  const a = +p.age, h = +p.h, w = +p.w; if (!a || !h || !w || a < 12 || h < 120 || w < 30) return `<p class="note">${tx('اكتب العمر والطول والوزن ويظهر رقمك هنا.', 'Enter your age, height and weight to see your numbers here.')}</p>`;
  const bmr = 10 * w + 6.25 * h - 5 * a + (p.sex === 'm' ? 5 : -161), keep = bmr * +p.act, bmi = w / (h / 100) ** 2, floor = p.sex === 'm' ? 1500 : 1200, r = x => Math.round(x / 10) * 10; let k = keep, note = '';
  if (a < 18) note = tx('تحت 18 سنة جسمك ينمو، فالرقم هنا للمحافظة فقط. أي تخفيض للسعرات يكون مع طبيب.', 'Under 18 your body is still growing, so this number is for maintenance only. Any calorie cut should be done with a doctor.');
  else if (p.goal === 'hyper') { k = keep + 250; note = tx('زيادة بسيطة فوق المحافظة تكفي لبناء العضلة بأقل دهون.', 'A small surplus over maintenance is enough to build muscle with little fat.'); }
  else if (bmi < 20) note = tx('وزنك منخفض نسبة لطولك، فلا ننصح بنقص السعرات. ركّز على الضخامة.', 'Your weight is low for your height, so we do not advise a calorie deficit. Focus on building muscle.');
  else { k = Math.max(floor, keep - (p.goal === 'burn' ? 500 : 400)); note = tx('نقص معتدل ينزل تقريباً نصف كيلو بالأسبوع. إذا نزل وزنك أسرع أو ضعفت قوتك، زد الأكل قليلاً.', 'A moderate deficit that drops about half a kilo a week. If you lose weight faster or feel weaker, eat a little more.'); }
  return `<div class="key" data-goal="${p.goal}"><span><b>${r(k)}</b>${tx('سعرة باليوم', 'calories a day')}</span><span><b>${rg([Math.round(w * 1.6), Math.round(w * 2.2)])}</b>${tx('غرام بروتين', 'g protein')}</span><span><b>${r(keep)}</b>${tx('للمحافظة', 'to maintain')}</span></div><p class="note" style="margin-top:12px">${note} ${tx('الأرقام تقديرية بمعادلة Mifflin-St Jeor، راقب وزنك أسبوعين وعدّل.', 'These are estimates from the Mifflin-St Jeor formula. Watch your weight for two weeks and adjust.')}</p>`;
}

/* ---------- مشغّل التمرين ---------- */
function start(tk, goal, items, course) { S.draft = { tk, title: titleOf({ tk, goal }), goal, items: items.map(x => ({ ...x, log: [] })), i: 0, t0: Date.now(), rest: 0, run: 0, circ: goal === 'burn', course: course || null }; inp = {}; save(); go({ v: 'session' }); }
let inp = {}, ac = null;
const beep = () => { try { if (navigator.vibrate) navigator.vibrate([180, 80, 180]); if (!ac) return; [0, .22].forEach(d => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.18, ac.currentTime + d); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d + .18); o.connect(g).connect(ac.destination); o.start(ac.currentTime + d); o.stop(ac.currentTime + d + .2); }); } catch (_) { } };
const isBw = id => EX[id].eq === 'bw';
function prefill(it) { const id = it.id; if (inp.id === id && inp.n === it.log.length) return inp; const prev = it.log[it.log.length - 1], L = lastLog(id); let w = 0, r = it.reps ? it.reps[1] : 0, tip = ''; if (prev) { w = prev.w || 0; r = prev.r; } else if (L && it.reps) { w = Math.max(...L.map(x => x.w || 0)); r = it.reps[0]; if (w && L.every(x => x.r >= it.reps[1])) { w += 2.5; tip = [`آخر مرة وصلت أعلى العدّات، فزدنا الوزن إلى ${w} كغم.`, `Last time you hit the top reps, so we raised the weight to ${w} kg.`]; } else if (w) { const p = L.map(x => ltr(x.w + '×' + x.r)); tip = [`آخر مرة: ${p.join('، ')}. حاول تزيد عدّة.`, `Last time: ${p.join(', ')}. Try for one more rep.`]; } } return inp = { id, n: it.log.length, w, r, tip: prev ? '' : tip }; }
function sessionView() {
  const s = S.draft; if (!s) return V.today(); const it = s.items[s.i], e = EX[it.id], n = it.log.length, resting = s.rest > Date.now(), f = prefill(it), P = isBw(it.id);
  let mid;
  if (resting) mid = `<p class="sub" style="text-align:center;max-width:none">${tx('راحة، والتالي: ', 'Rest. Next up: ')}<b>${e.n}</b></p><div class="big" id="clock">${mm((s.rest - Date.now()) / 1000)}</div><div class="two"><button class="btn sec" data-a="more">${tx('زيادة 15 ثانية', 'Add 15 seconds')}</button><button class="btn" data-a="skip">${tx('تخطّي الراحة', 'Skip rest')}</button></div>`;
  else if (it.sec) mid = s.run ? `<div class="big" id="clock">${mm((s.run - Date.now()) / 1000)}</div><button class="btn sec" data-a="stoprun">${tx('أنهِ المجموعة الآن', 'End this set now')}</button>` : `<div class="big">${mm(it.sec)}</div><button class="btn" data-a="run">${ic('play')}${tx('ابدأ العدّ', 'Start timer')}</button>`;
  else mid = `${f.tip ? `<p class="note">${Array.isArray(f.tip) ? tx(...f.tip) : f.tip}</p>` : ''}<div class="${P ? '' : 'two'}">${P ? '' : `<label class="f" for="s-w"><span>${tx('الوزن (كغم)', 'Weight (kg)')}</span><span class="stp"><button data-a="step" data-f="w" data-by="2.5" aria-label="${tx('زيادة الوزن', 'Increase weight')}">${ic('plus')}</button><input id="s-w" type="number" inputmode="decimal" min="0" max="600" step="0.5" value="${f.w}"><button data-a="step" data-f="w" data-by="-2.5" aria-label="${tx('إنقاص الوزن', 'Decrease weight')}">${ic('minus')}</button></span></label>`}<label class="f" for="s-r"><span>${tx('العدّات (الهدف', 'Reps (goal')} ${rg(it.reps)})</span><span class="stp"><button data-a="step" data-f="r" data-by="1" aria-label="${tx('زيادة العدّات', 'Increase reps')}">${ic('plus')}</button><input id="s-r" type="number" inputmode="numeric" min="0" max="200" value="${f.r}"><button data-a="step" data-f="r" data-by="-1" aria-label="${tx('إنقاص العدّات', 'Decrease reps')}">${ic('minus')}</button></span></label></div><button class="btn" data-a="logset">${ic('ok')}${tx('أنهيت المجموعة', 'Finish set')} ${n + 1}</button>`;
  return { tall: 1, goal: s.goal, stage: { goal: s.goal, ex: it.id, nocap: 1 }, html: `${top_(e.n)}<p class="sub tight">${tx(`المجموعة ${Math.min(n + 1, it.sets)} من ${it.sets}، التمرين ${s.i + 1} من ${s.items.length}`, `Set ${Math.min(n + 1, it.sets)} of ${it.sets}, exercise ${s.i + 1} of ${s.items.length}`)}</p><div class="dots">${Array.from({ length: Math.max(it.sets, n) }, (_, i) => `<i class="${i < n ? 'd' : ''}"></i>`).join('')}</div>${mid}
    <details><summary><span>${tx('طريقة الأداء', 'How to do it')}</span>${ic('down', 'ch')}</summary><div class="in"><ol class="steps">${e.c.map(x => `<li>${x}</li>`).join('')}</ol></div></details>
    <h2>${tx('تمارين الحصة', 'Exercises in this session')}</h2><ul class="list tight">${s.items.map((x, i) => `<li><button class="row${i === s.i ? ' on' : ''}" data-a="jump" data-i="${i}"><span><b>${EX[x.id].n}</b><small>${dose(x)}</small></span><span class="n" dir="ltr">${x.log.length}/${x.sets}</span></button></li>`).join('')}</ul><button class="btn sec" data-a="finish">${tx('إنهاء الحصة وحفظها', 'Finish and save')}</button>` };
}
function addSet(o) {
  const s = S.draft, it = s.items[s.i]; it.log.push(o); s.run = 0; const left = s.items.map((x, i) => i).filter(i => s.items[i].log.length < s.items[i].sets);
  if (!left.length) return finish(); s.rest = Date.now() + it.rest * 1000;
  if (s.circ) { const after = left.filter(i => i > s.i), least = Math.min(...left.map(i => s.items[i].log.length)); const nx = after.find(i => s.items[i].log.length <= least + 0) ?? left.find(i => s.items[i].log.length === least); s.i = nx; } else if (it.log.length >= it.sets) s.i = left.find(i => i > s.i) ?? left[0];
  save(); render();
}
function finish() {
  const s = S.draft, items = s.items.filter(x => x.log.length).map(x => ({ id: x.id, log: x.log })); S.draft = null; if (!items.length) { save(); return go({ v: 'today' }); }
  S.log.push({ t: Date.now(), dur: Math.min(4 * 3600, Math.round((Date.now() - s.t0) / 1000)), title: s.title, tk: s.tk, goal: s.goal, items }); if (S.log.length > 600) S.log.shift(); if (s.course && S.course && S.course.id === s.course.id) S.course.done[s.course.w + '-' + s.course.d] = 1; save(); go({ v: 'done' }, true);
}
setInterval(() => { const s = S.draft; if (!s || R.v !== 'session') return; const c = $('#clock'), now = Date.now(); if (s.rest) { if (now >= s.rest) { s.rest = 0; beep(); save(); render(); } else if (c) c.textContent = mm((s.rest - now) / 1000); } else if (s.run) { if (now >= s.run) { beep(); addSet({ s: s.items[s.i].sec }); } else if (c) c.textContent = mm((s.run - now) / 1000); } }, 250);

/* ---------- العرض والأحداث ---------- */
let toastT; const tb = document.createElement('div'); tb.id = 'toast'; tb.setAttribute('role', 'status'); document.body.append(tb); const toast = m => { tb.textContent = m; clearTimeout(toastT); toastT = setTimeout(() => tb.textContent = '', 2600); };
const copy = async t => { try { await navigator.clipboard.writeText(t); toast(tx('تم النسخ', 'Copied')); return true; } catch (_) { return false; } };
function render() {
  if (!V[R.v]) R = { v: 'body' }; const o = V[R.v](), goal = o.goal || o.stage.goal || 'brand', keep = panel.scrollTop;
  app.dataset.goal = goal; app.dataset.stage = o.flat ? '0' : '1'; app.dataset.tall = o.tall ? '1' : '0'; panel.innerHTML = o.html; panel.scrollTop = keep; const wk = panel.querySelector('.weeks [aria-pressed=true]'); if (wk) { const box = wk.parentElement, a = wk.getBoundingClientRect(), b = box.getBoundingClientRect(); box.scrollLeft += a.left + a.width / 2 - b.left - b.width / 2; }
  $('#hbtns').innerHTML = `${member() ? '' : `<button class="hb pill" data-a="go" data-v="pro">${trialLeft() ? tx(`تجربة: ${pl(trialLeft(), DAYS)}`, `${pl(trialLeft(), DAYS)} left`) : tx('الاشتراك', 'Subscribe')}</button>`}<button class="hb" data-a="lang" lang="${tx('en', 'ar')}" aria-label="${tx('Switch to English', 'التبديل إلى العربية')}">${tx('EN', 'عربي')}</button><button class="hb" data-a="go" data-v="settings" aria-label="${tx('الإعدادات', 'Settings')}">${ic('gear')}</button>`;
  $('#nav').innerHTML = TABS().map(([v, n, i]) => `<button data-a="go" data-v="${v}"${TAB[R.v] === v ? ' aria-current="page"' : ''}>${ic(i)}${n}</button>`).join('');
  const m = document.querySelector('meta[name=theme-color]'); m.content = getComputedStyle(app).getPropertyValue('--st').trim(); show(o.stage);
}
const planList = () => D.build(R.m, R.goal, S.place, S.lv);
const A = {
  lang() { setLang(isEn() ? 'ar' : 'en'); }, up, go(b) { const d = b.dataset, r = { v: d.v }; if (d.m) r.m = d.m; if (d.id) r.id = d.id; if (d.goalPick) r.goal = d.goalPick; if (d.v === 'pro' || d.v === 'settings') { r.from = ['pro', 'settings'].includes(R.v) ? { v: 'body' } : R; } if (d.v === 'privacy') r.from = R; go(r); },
  list() { R.list = !R.list; render(); }, lock() { go({ v: 'pro', from: R }); },
  set(b) { const k = b.dataset.k, v = b.dataset.val; if (k === 'lang') return setLang(v); if (k === 'goal') { R.goal = v; R.ex = null; } else { const f = k.slice(2); R.b[f] = f === 'goal' ? v : +v; } render(); },
  ex(b) { const id = b.dataset.id; if (R.v === 'plan') { R.ex = id; go({ v: 'ex', id, goal: R.goal, m: R.m, list: planList(), from: R }); } else go({ ...R, id, d: null }, true), panel.scrollTop = 0; },
  startlist() { const L = planList(), ok = L.filter(id => !locked(L, id)); start({ m: R.m }, R.goal, ok.map(id => ({ id, ...D.dose(id, R.goal, S.lv) }))); },
  startday(b) { const id = R.v === 'today' ? S.course.id : R.id, c = getCourse(id), d = +b.dataset.d, w = +b.dataset.w, p = D.dayPlan(c, d, w); start({ c: id, d }, c.goal, p.items, { id, d, w }); },
  follow() { const c = getCourse(R.id); S.course = { id: c.id, place: c.place, week: 1, done: {}, t: Date.now() }; save(); go({ v: 'today' }); toast(tx('بدأ الكورس', 'Course started')); },
  week(b) { R.w = +b.dataset.w; render(); },
  focus(b) { const f = R.b.focus, m = b.dataset.m, i = f.indexOf(m); if (i >= 0) { if (f.length > 1) f.splice(i, 1); else toast(tx('اختر عضلة واحدة على الأقل', 'Choose at least one muscle')); } else if (f.length < 3) f.push(m); else toast(tx('ثلاث عضلات كحد أقصى', 'Three muscles at most')); render(); },
  make() { if (!pro()) return A.lock(); S.mine = { ...R.b, focus: [...R.b.focus] }; if (S.course && S.course.id === 'mine') S.course = null; save(); go({ v: 'course', id: 'mine' }); toast(tx('كورسك جاهز', 'Your course is ready')); },
  drop() { S.draft = null; save(); render(); toast(tx('تم إلغاء التمرين', 'Workout discarded')); },
  step(b) { const i = $('#s-' + b.dataset.f); i.value = Math.max(0, Math.round(((+i.value || 0) + +b.dataset.by) * 2) / 2); inp[b.dataset.f] = +i.value; },
  logset() { const w = $('#s-w'), r = Math.round(+$('#s-r').value); if (!(r > 0)) return toast(tx('اكتب عدد العدّات', 'Enter your reps')); addSet({ w: w ? Math.min(600, Math.max(0, +w.value || 0)) : 0, r: Math.min(200, r) }); panel.scrollTop = 0; },
  run() { S.draft.run = Date.now() + S.draft.items[S.draft.i].sec * 1000; save(); render(); }, stoprun() { const s = S.draft, it = s.items[s.i]; addSet({ s: Math.max(1, Math.round(it.sec - (s.run - Date.now()) / 1000)) }); },
  more() { S.draft.rest += 15000; save(); $('#clock').textContent = mm((S.draft.rest - Date.now()) / 1000); }, skip() { S.draft.rest = 0; save(); render(); }, jump(b) { S.draft.i = +b.dataset.i; S.draft.rest = S.draft.run = 0; save(); render(); panel.scrollTop = 0; }, finish,
  flip() { if (stage) { stage.goal.az += Math.PI; stage.need = true; stage.touched = true; } },
  pause() { if (!player) return; player.paused = !player.paused; show(shown); }, speed() { if (!player) return; player.speed = player.speed === 1 ? .5 : 1; show(shown); },
  trial() { S.trial = Date.now(); save(); go(R.from && R.from.v !== 'pro' ? R.from : { v: 'body' }); toast(tx('بدأت تجربتك، كل شيء مفتوح', 'Your trial has started. Everything is open.')); },
  async subbuy() { if (stBusy) return; stBusy = 'buy'; stMsg = ''; render(); const r = await ST.buy(); if (r !== 'cancel') await stCheck(); stBusy = '';
    if (sub()) { go(R.from && R.from.v !== 'pro' ? R.from : { v: 'body' }); return toast(tx('تم الاشتراك، كل شيء مفتوح', 'You are subscribed. Everything is open.')); }
    stMsg = r === 'pending' ? tx('الدفع قيد الموافقة. يفتح الاشتراك تلقائياً عندما يكتمل.', 'Your payment is waiting for approval. The subscription opens by itself once it completes.') : r === 'cancel' ? '' : tx('لم يكتمل الاشتراك ولم يصلنا تأكيد من المتجر. إذا خُصم المبلغ، اضغط استرجاع.', 'The subscription did not complete and the store sent no confirmation. If you were charged, tap Restore.'); render(); },
  async subrestore() { if (stBusy) return; stBusy = 'restore'; stMsg = ''; render(); let ok = true; try { await ST.restore(); } catch (_) { ok = false; } await stCheck(); stBusy = '';
    stMsg = sub() ? '' : ok ? tx('لا يوجد اشتراك فعّال على حساب المتجر هذا.', 'There is no active subscription on this store account.') : tx('تعذّر الاسترجاع. تأكد من الإنترنت وحاول مرة ثانية.', 'Restore failed. Check your connection and try again.'); render(); if (sub()) toast(tx('رجع اشتراكك', 'Your subscription is back')); },
  submanage() { ST.manage().catch(() => toast(tx('افتح الاشتراكات من إعدادات حسابك في المتجر', 'Open Subscriptions in your store account settings'))); }, async subretry() { stTry = 0; render(); await stSync(); },
  async activate() { const v = $('#lic-code').value, m = $('#licmsg'); if (!v.trim()) return m.textContent = tx('ألصق الكود أولاً.', 'Paste the code first.'); const r = readCode(v); if (r.err) return m.textContent = r.err; S.lic = v.trim(); licCache = null; if (r.course) { S.mine = r.course; if (S.course && S.course.id === 'mine') S.course = null; save(); go({ v: 'course', id: 'mine' }); return toast(tx('وصل كورسك من المدرب', 'Your coach course has arrived')); } save(); go({ v: 'pro' }, true); toast(tx('تم التفعيل', 'Activated')); },
  async copy(b) { if (!await copy(b.dataset.t)) toast(tx('حدّد الرقم وانسخه يدوياً', 'Select the ID and copy it by hand')); },
  async copyreq() { if (!await copy(reqText())) toast(tx('المتصفح منع النسخ، استخدم زر المراسلة', 'Your browser blocked copying. Use the message button.')); },
  async backup() { const t = btoa(unescape(encodeURIComponent(JSON.stringify({ a: 'adalati', place: S.place, lv: S.lv, course: S.course, mine: S.mine, log: S.log, prof: S.prof })))); if (!await copy(t)) { $('#restore').value = t; $('#restore').select(); $('#resmsg').textContent = tx('انسخ النص المحدد يدوياً.', 'Copy the selected text by hand.'); } },
  restore() { const m = $('#resmsg'); try { const o = JSON.parse(decodeURIComponent(escape(atob($('#restore').value.trim())))); if (o.a !== 'adalati' || !Array.isArray(o.log)) throw 0; const log = o.log.filter(l => l && +l.t && Array.isArray(l.items)).map(l => ({ t: +l.t, dur: +l.dur || 0, title: String(l.title), tk: l.tk && (MU[l.tk.m] ? { m: l.tk.m } : typeof l.tk.c === 'string' ? { c: l.tk.c, d: +l.tk.d || 0 } : undefined), goal: GO[l.goal] ? l.goal : 'hyper', items: l.items.filter(x => EX[x.id] && Array.isArray(x.log)).map(x => ({ id: x.id, log: x.log.map(q => ({ w: +q.w || 0, r: +q.r || 0, s: +q.s || 0 })) })) })); Object.assign(S, { log, place: PLACES[o.place] ? o.place : 'gym', lv: LEVELS[o.lv] ? +o.lv : 1, course: o.course && (COURSES.some(c => c.id === o.course.id) || o.course.id === 'mine' && cleanMine(o.mine)) ? o.course : null, mine: cleanMine(o.mine), prof: o.prof && typeof o.prof === 'object' ? o.prof : {} }); save(); m.textContent = tx(`تم استرجاع ${log.length} حصة.`, `Restored ${log.length} ${log.length === 1 ? 'session' : 'sessions'}.`); $('#restore').value = ''; } catch (_) { m.textContent = tx('النسخة غير صالحة. انسخها كاملة من التطبيق.', 'That backup is not valid. Copy it in full from the app.'); } },
};
document.addEventListener('click', e => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (_) { } const b = e.target.closest('[data-a]'); if (b && !b.disabled) { if (b.closest('label')) e.preventDefault(); A[b.dataset.a](b); } });
document.addEventListener('change', e => { const c = e.target.dataset.c, v = e.target.value; if (!c) return; if (c === 'f-place') S.place = v; else if (c === 'f-lv') S.lv = +v; else if (c === 'b-place') R.b.place = v; else if (c === 'b-lv') R.b.lv = +v; else if (c === 'c-place') { S.place = v; if (S.course && S.course.id === R.id) S.course.place = v; } else if (c.startsWith('p-')) return; save(); render(); const n = document.getElementById(e.target.id); n && n.focus({ preventScroll: true }); });
document.addEventListener('input', e => { const i = e.target.id; if (i === 's-w') inp.w = +e.target.value; else if (i === 's-r') inp.r = +e.target.value; else if (i.startsWith('p-')) { S.prof[i.slice(2)] = e.target.value; save(); if ($('#req')) $('#req').innerHTML = reqOut(); if ($('#calc')) $('#calc').innerHTML = calcOut({ sex: 'm', act: '1.45', goal: 'cut', ...S.prof }); } });
wide.addEventListener('change', () => { if (stage) stage.need = true; });

/* ---------- البداية ---------- */
function applyLang() {
  const e = document.documentElement; e.lang = S.lang; e.dir = tx('rtl', 'ltr'); D.setLang(S.lang); document.title = $('#brand').textContent = tx(C.name, C.nameEn || C.name);
  $('#stage').setAttribute('aria-label', tx('مجسم الجسم', '3D body')); $('#nav').setAttribute('aria-label', tx('الأقسام', 'Sections')); $('#cv').setAttribute('aria-label', tx('مجسم عضلات ثلاثي الأبعاد. توجد قائمة بأسماء العضلات بديلة عن اللمس.', '3D muscle body. A list of muscle names is available instead of touch.')); loadText();
}
function setLang(l) { if (l === S.lang) return; S.lang = l; save(); applyLang(); render(); }
applyLang();
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ R, inp }));
if (ST) { document.addEventListener('visibilitychange', () => { if (!document.hidden && !stBusy) stSync(); }); }
const begin = d => { if (d && d.R && V[d.R.v]) { R = d.R; if (d.inp) inp = d.inp; } try { history.replaceState({ r: R }, ''); } catch (_) { } render(); boot3d(); if (ST) stSync(); };
if (hot && hot.ready) hot.ready(begin); else begin(hot && hot.data);
if ('serviceWorker' in navigator && document.querySelector('link[rel=manifest]')) navigator.serviceWorker.register('sw.js').catch(() => { });
}
