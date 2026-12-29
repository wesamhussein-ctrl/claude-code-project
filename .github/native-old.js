/* نسخة التلفون فقط: الاشتراك والسجل يُحفظان أيضاً في تخزين النظام، لأن ذاكرة المتصفح الداخلي قد يمسحها الجهاز */
(() => {
  const C = window.Capacitor, KEY = 'adalati.v1'; if (!C || !C.nativePromise || !C.isNativePlatform || !C.isNativePlatform()) return;
  const had = localStorage.getItem(KEY), put = Storage.prototype.setItem; let t = 0, last = '', ready = !!had;
  const flush = () => { clearTimeout(t); if (!ready || !last) return; const v = last; last = ''; C.nativePromise('Preferences', 'set', { key: KEY, value: v }).catch(() => { }); };
  Storage.prototype.setItem = function (k, v) { put.call(this, k, v); if (this === localStorage && k === KEY) { last = String(v); clearTimeout(t); t = setTimeout(flush, 400); } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  if (!had) C.nativePromise('Preferences', 'get', { key: KEY }).then(r => { if (r && r.value) { last = ''; put.call(localStorage, KEY, r.value); location.reload(); } else { ready = true; flush(); } }, () => { ready = true; });
})();
