// Renders the Chess Lab icon (checker tile + knight) to every size the PWA and the native apps need.
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = require('path').join(__dirname, '..');  // run: node tools/make-icons.cjs (needs Playwright)
const tile = (s, pad, knight = true) => { const t = s - 2 * pad, h = t / 2, r = t * 0.16, b = Math.max(2, t * 0.045);
  return `<g transform="translate(${pad} ${pad})"><clipPath id="c"><rect width="${t}" height="${t}" rx="${r}"/></clipPath>
  <g clip-path="url(#c)"><rect width="${h}" height="${h}" fill="#7d95b0"/><rect x="${h}" width="${h}" height="${h}" fill="#dfe6ee"/>
  <rect y="${h}" width="${h}" height="${h}" fill="#dfe6ee"/><rect x="${h}" y="${h}" width="${h}" height="${h}" fill="#7d95b0"/></g>
  <rect x="${b / 2}" y="${b / 2}" width="${t - b}" height="${t - b}" rx="${r - b / 2}" fill="none" stroke="#eef0f4" stroke-width="${b}"/>
  ${knight ? `<text x="${t / 2}" y="${t * 0.79}" text-anchor="middle" font-family="DejaVu Sans" font-size="${t * 0.74}" fill="#ff5a3c" stroke="#111318" stroke-width="${t * 0.022}" paint-order="stroke">♞</text>` : ''}</g>`; };
const svg = (s, { pad, bg = '#111318', round = 0, knight = true }) => `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">${bg ? `<rect width="${s}" height="${s}" rx="${round}" fill="${bg}"/>` : ''}${tile(s, pad, knight)}</svg>`;
const jobs = [
  ['icons/icon-192.png', 192, { pad: 30 }],
  ['icons/icon-512.png', 512, { pad: 80 }],
  ['icons/maskable-512.png', 512, { pad: 112 }],            // full-bleed, logo inside the 80% safe zone
  ['icons/apple-touch-icon.png', 180, { pad: 28 }],          // iOS rounds the corners itself; no transparency
  ['icons/favicon-32.png', 32, { pad: 2, bg: null, knight: false }],
  ['resources/icon.png', 1024, { pad: 176 }],                // Capacitor/App Store icon: square, opaque
  ['resources/icon-foreground.png', 1024, { pad: 300, bg: null }],
  ['resources/icon-background.png', 1024, { pad: 0, knight: false, bg: '#111318' }],
];
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  for (const [f, s, o] of jobs) { await p.setViewportSize({ width: s, height: s }); await p.setContent(`<style>html,body{margin:0;background:transparent}</style>${o.pad === 0 ? `<svg width="${s}" height="${s}"><rect width="${s}" height="${s}" fill="#111318"/></svg>` : svg(s, o)}`);
    await p.screenshot({ path: `${OUT}/${f}`, omitBackground: !o.bg && o.bg !== undefined ? true : false }); }
  // splash: logo centred on the app background
  for (const [f, bg] of [['resources/splash.png', '#ffffff'], ['resources/splash-dark.png', '#111318']]) { await p.setViewportSize({ width: 2732, height: 2732 });
    await p.setContent(`<style>html,body{margin:0}</style><svg width="2732" height="2732"><rect width="2732" height="2732" fill="${bg}"/><g transform="translate(1066 1066)">${svg(600, { pad: 0.001, bg: null }).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></svg>`);
    await p.screenshot({ path: `${OUT}/${f}` }); }
  fs.writeFileSync(`${OUT}/icons/favicon.svg`, svg(64, { pad: 4, bg: null, knight: false }).replace(' width="64" height="64"', ''));
  await b.close(); })();
