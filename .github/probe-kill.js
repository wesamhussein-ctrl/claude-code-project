(() => { const K = 'adalati.v1', N = (m, o) => window.Capacitor.nativePromise('Preferences', m, o), J = () => JSON.parse(localStorage.getItem(K));
  N('get', { key: 'loads' }).then(r => N('set', { key: 'loads', value: String((+r.value || 0) + 1) }));
  setTimeout(() => N('set', { key: 'seen', value: String(J().k || 0) }), 3500);
  setTimeout(() => { const o = J(); o.k = (o.k || 0) + 1; localStorage.setItem(K, JSON.stringify(o)); }, 14000); })();
