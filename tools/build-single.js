/* ============================================================
   SchedPath 单文件构建
   把 index.html + share.html、全部 CSS / JS 内联成一个
   可直接双击打开的 SchedPath.html
   用法：node tools/build-single.js
   ============================================================ */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

function bodyInner(html) {
  const m = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (!m) throw new Error('no body');
  return m[1].replace(/<script[\s\S]*?<\/script>/gi, '').trim();
}

const indexHtml = read('index.html');
const shareHtml = read('share.html');
let appBody = bodyInner(indexHtml);
let deckBody = bodyInner(shareHtml);

// printRoot must stay a direct child of <body> for @media print
const printEl = '<div id="printRoot" aria-hidden="true"></div>';
if (!appBody.includes(printEl)) throw new Error('printRoot not found');
appBody = appBody.replace(printEl, '').trim();

// avoid duplicate id=toastRoot between editor and deck
deckBody = deckBody.replace('id="toastRoot"', 'id="deckToastRoot"');

const baseCss = read('assets/css/base.css');
const appCss = read('assets/css/app.css') + '\n' + read('assets/css/doc.css');
const deckCss = read('assets/css/share.css');

const jsFiles = [
  ['js-data', 'assets/js/data.js'],
  ['js-art', 'assets/js/art.js'],
  ['js-store', 'assets/js/store.js'],
  ['js-doc', 'assets/js/doc.js'],
  ['js-share', 'assets/js/share.js'],
  ['js-app', 'assets/js/app.js'],
];
const jsSources = jsFiles.map(([id, file]) => {
  const code = read(file);
  if (/<\/script/i.test(code)) throw new Error('script close tag inside ' + file);
  return { id, code };
});
if (/<\/style/i.test(baseCss + appCss + deckCss)) throw new Error('style close tag inside css');

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>SchedPath 序途 V2 · 商务会务行程单生成器</title>
<meta name="description" content="SchedPath 序途 — 为商务会务团队生成精准、多语言、美观的行程单，一键导出 PDF，或生成带动画的城市行程链接。">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23142A24'/%3E%3Cpath d='M7 24c0-8 6-8 10-8s8 0 8-8' stroke='%23E9D7B0' stroke-width='2' fill='none' stroke-linecap='round'/%3E%3Ccircle cx='7' cy='24' r='2.6' fill='%23E9D7B0'/%3E%3Ccircle cx='25' cy='8' r='2.6' fill='%23E9D7B0'/%3E%3C/svg%3E">
<style id="baseStyles">${baseCss}</style>
<style id="appStyles">${appCss}</style>
<style id="deckStyles" media="not all">${deckCss}</style>
<style>
#appShell { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
#appShell[hidden], #deckRoot[hidden] { display: none !important; }
</style>
</head>
<body class="app-body">

<div id="appShell">
${appBody}
</div>

<div id="deckRoot" hidden>
${deckBody}
</div>

${printEl}

<script>
(function () {
  var deck = /(^|[&#])(d|preview|view)=/.test(location.hash || '');
  window.SP_PAGE_MODE = deck ? 'deck' : 'app';
  window.SP_SINGLE_FILE = true;
  var appStyles = document.getElementById('appStyles');
  var deckStyles = document.getElementById('deckStyles');
  var appShell = document.getElementById('appShell');
  var deckRoot = document.getElementById('deckRoot');
  if (deck) {
    document.body.className = 'deck-body';
    if (appStyles) appStyles.media = 'not all';
    if (deckStyles) deckStyles.media = 'all';
    if (appShell) appShell.hidden = true;
    if (deckRoot) deckRoot.hidden = false;
  }
})();
</script>

${jsSources.map(({ id, code }) => `<script id="${id}">${code}</script>`).join('\n')}
</body>
</html>
`;

fs.writeFileSync(path.join(ROOT, 'SchedPath.html'), html, 'utf8');
console.log('built SchedPath.html', (html.length / 1024).toFixed(1) + ' KB');
