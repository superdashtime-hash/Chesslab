// Builds the single-file app: src/app.html + /*@include path*/ markers -> index.html
// Usage: node tools/build.mjs [--out index.html]
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/load.mjs';

const outArg = process.argv.indexOf('--out');
const out = join(ROOT, outArg > 0 ? process.argv[outArg + 1] : 'index.html');

let html = readFileSync(join(ROOT, 'src/app.html'), 'utf8');
html = html.replace(/\/\*@include ([\w./-]+)\*\//g, (_, file) => {
  const code = readFileSync(join(ROOT, file), 'utf8');
  if (/<\/script/i.test(code)) throw new Error(`${file} contains "</script", which would break the page`);
  return code;
});
if (/\/\*@include/.test(html)) throw new Error('Unresolved @include marker');
writeFileSync(out, html);
console.log(`Built ${out} (${(html.length / 1024).toFixed(0)} KB)`);
