// يولّد PRIVACY.md (رابط سياسة الخصوصية الذي يطلبه المتجران) من app/js/privacy.js
const P = require('../app/js/privacy.js')(true), md = l => l.map(([h, p]) => `## ${h}\n${p}\n`).join('\n');
require('fs').writeFileSync(__dirname + '/../PRIVACY.md', `# Privacy Policy: My Muscle (عضلتي)\n\n[العربية في الأسفل](#سياسة-الخصوصية-عضلتي)\n\n${md(P.en)}\n---\n\n# سياسة الخصوصية: عضلتي\n\n${md(P.ar)}`);
