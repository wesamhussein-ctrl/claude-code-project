/* نسخة التلفون فقط: الاشتراك والسجل يُحفظان أيضاً في تخزين النظام، لأن ذاكرة المتصفح الداخلي قد يمسحها الجهاز،
   أو يغلق أندرويد التطبيق قبل أن تُكتب آخر ثوانٍ. لكل نسخة وقتها، وعند الفتح نأخذ الأحدث */
(() => {
  const C = window.Capacitor, KEY = 'adalati.v1', AT = KEY + '.at'; if (!C || !C.nativePromise || !C.isNativePlatform || !C.isNativePlatform()) return;
  const had = localStorage.getItem(KEY), at = +localStorage.getItem(AT) || 0, put = Storage.prototype.setItem; let t = 0, last = '', stamp = 0, ready = false;
  const get = k => C.nativePromise('Preferences', 'get', { key: k }).then(r => r && r.value), set = (k, v) => C.nativePromise('Preferences', 'set', { key: k, value: v });
  const flush = () => { clearTimeout(t); if (!ready || !last) return; const v = last, s = String(stamp); last = ''; set(KEY, v).then(() => set(AT, s)).catch(() => { }); };
  Storage.prototype.setItem = function (k, v) { put.call(this, k, v); if (this === localStorage && k === KEY) { last = String(v); stamp = Date.now(); put.call(this, AT, String(stamp)); clearTimeout(t); t = setTimeout(flush, 100); } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  const start = () => { ready = true; flush(); };
  Promise.all([get(KEY), get(AT)]).then(([v, a]) => {
    if (!v || (had && (+a || 0) <= at)) return start();
    last = ''; put.call(localStorage, KEY, v); put.call(localStorage, AT, a || '1'); location.reload();
  }).catch(start);
})();
