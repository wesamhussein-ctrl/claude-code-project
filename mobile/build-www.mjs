// ينسخ app/ إلى www/ ويجهّزها للتلفون: بلا service worker ولا manifest، ومع native.js
// node build-www.mjs store  = نسخة App Store و Google Play: الدفع من المتجر، وبلا روابط دفع ولا أكواد ولا كورس شخصي
import { cpSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const here = fileURLToPath(new URL('.', import.meta.url)), www = here + 'www/', store = process.argv[2] === 'store';
rmSync(www, { recursive: true, force: true }); cpSync(here + '../app', www, { recursive: true });
rmSync(www + 'sw.js'); rmSync(www + 'manifest.webmanifest'); cpSync(here + 'native.js', www + 'js/native.js');
const cut = (s, a, b) => { if (!s.includes(a)) throw new Error('index.html changed: ' + a); return s.replace(a, b); };
let h = readFileSync(www + 'index.html', 'utf8');
h = cut(h, '<link rel="manifest" href="manifest.webmanifest">\n', ''); h = cut(h, '<script src="js/en.js"></script>', `<script src="js/native.js"></script>\n${store ? '<script src="js/store.js"></script>\n' : ''}<script src="js/en.js"></script>`);
if (store) {
  h = cut(h, '<script src="vendor/nacl-fast.min.js"></script>\n', ''); rmSync(www + 'vendor/nacl-fast.min.js'); cpSync(here + 'store.js', www + 'js/store.js');
  const box = { window: {} }; vm.runInNewContext(readFileSync(www + 'config.js', 'utf8'), box); const { name, nameEn, lang, freePerList, storeProduct } = box.window.CONFIG;
  if (!storeProduct) throw new Error('config.js: storeProduct is missing');
  writeFileSync(www + 'config.js', 'window.CONFIG = ' + JSON.stringify({ name, nameEn, lang, freePerList, storeProduct, plans: [], coach: null, trialDays: 0 }, null, 1) + ';\n');
}
writeFileSync(www + 'index.html', h); console.log(store ? 'www ready (store)' : 'www ready');
