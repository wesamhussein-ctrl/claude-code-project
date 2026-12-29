/* نسخة المتجرين فقط: الاشتراك يُشترى ويُجدَّد من App Store أو Google Play. app.js يستعمل window.STORE إذا وُجد */
(() => {
  const C = window.Capacitor, ID = window.CONFIG.storeProduct, apple = !!C && C.getPlatform && C.getPlatform() === 'ios', subs = apple ? {} : { productType: 'subs' };
  // المتجر لا يتحمل سؤالين معاً، فكل طلب ينتظر الذي قبله. وإذا لم يجب نتوقف عن الانتظار، ما عدا الشراء لأن الزبون يأخذ وقته
  let line = Promise.resolve();
  const call = (m, o) => { const ask = () => C && C.nativePromise ? C.nativePromise('NativePurchases', m, o || {}) : Promise.reject(new Error('no store'));
    const run = line.then(() => m === 'purchaseProduct' ? ask() : new Promise((yes, no) => { const t = setTimeout(() => no(new Error('timeout')), window.STORE.wait); ask().then(yes, no).finally(() => clearTimeout(t)); })); line = run.catch(() => { }); return run; };
  const free = p => { const i = p && p.introductoryPrice; return i && +i.price === 0 && p.introEligibility !== 1 ? i : null; };
  window.STORE = {
    apple, wait: 15000, price: '', trial: 0, offer: '',
    // السعر والتجربة كما هي في المتجر وبعملة الزبون. على أندرويد كل عرض يأتي بسطر منفصل
    async load() {
      const all = ((await call('getProducts', { productIdentifiers: [ID], ...subs })).products || []), t = all.find(free), p = t || all[0]; if (!p) throw new Error('product not found');
      const base = all.find(x => !x.offerId) || p, i = free(p), u = i && i.subscriptionPeriod, n = u ? u.numberOfUnits * (i.numberOfPeriods || 1) : 0;
      this.price = base.priceString; this.offer = p.offerToken || ''; this.trial = !i ? 0 : u && u.unit === 0 ? n : u && u.unit === 1 ? n * 7 : -1;
    },
    // هل الاشتراك فعّال الآن؟ يرمي خطأ إذا المتجر لم يجب، حتى لا يُقفل على زبون دفع
    async active() {
      const l = (await call('getPurchases', apple ? { onlyCurrentEntitlements: true } : subs)).purchases || [];
      return l.some(p => p.productIdentifier === ID && !p.revocationDate && (apple ? p.isActive !== false || p.isInGracePeriod === true : String(p.purchaseState) === '1'));
    },
    // ترجع: ok أو cancel أو pending أو error
    async buy() {
      try { await call('purchaseProduct', { productIdentifier: ID, ...subs, ...(this.offer ? { offerToken: this.offer } : {}) }); return 'ok'; }
      catch (e) { const t = `${e && e.code || ''} ${e && e.message || e}`; return /USER_CANCELED|cancell?ed/i.test(t) ? 'cancel' : /pending/i.test(t) ? 'pending' : 'error'; }
    },
    restore: () => call('restorePurchases'), manage: () => call('manageSubscriptions'),
  };
})();
