// ينسخ app/ إلى www/ ويجهّزها للتلفون: بلا service worker ولا manifest، ومع native.js
import { cpSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(new URL('.', import.meta.url)), www = here + 'www/';
rmSync(www, { recursive: true, force: true }); cpSync(here + '../app', www, { recursive: true });
rmSync(www + 'sw.js'); rmSync(www + 'manifest.webmanifest'); cpSync(here + 'native.js', www + 'js/native.js');
const cut = (s, a, b) => { if (!s.includes(a)) throw new Error('index.html changed: ' + a); return s.replace(a, b); };
let h = readFileSync(www + 'index.html', 'utf8');
h = cut(h, '<link rel="manifest" href="manifest.webmanifest">\n', ''); h = cut(h, '<script src="js/en.js"></script>', '<script src="js/native.js"></script>\n<script src="js/en.js"></script>');
writeFileSync(www + 'index.html', h); console.log('www ready');
