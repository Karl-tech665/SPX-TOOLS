'use strict';
/* Smoke tests: server routes + QR library + page wiring. Run: npm test */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

(async () => {
  // 1. QR library generates a real matrix
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'public', 'qr-lib.js'), 'utf8'), sandbox);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'public', 'qr-utf8.js'), 'utf8'), sandbox);
  const qr = sandbox.qrcode(0, 'M');
  qr.addData('https://bot2.primacyspx.co.ke'); qr.make();
  assert(qr.getModuleCount() >= 21, 'QR module count');
  assert.strictEqual(qr.isDark(0, 0), true, 'QR finder pattern dark');
  console.log('QR ok:', qr.getModuleCount() + 'x' + qr.getModuleCount());

  // 2. Page contains every tool + Karl links, no placeholder text
  const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  for (const needle of ['id="sticker"', 'id="qr"', 'id="logo"', 'id="api"', 'id="xtag"', 'id="deploy"', '.xtag', '.sxtag', '.setsxtag', 'their own name',
    'bot2.primacyspx.co.ke', 'api.primacyspx.co.ke', "We Don't Explain, We Deliver",
    'whatsapp.com/channel/0029Vb84TR9IXnltkyhYEC3R']) {
    assert(html.includes(needle), 'index.html missing: ' + needle);
  }
  assert(!/lorem|TODO|placeholder\.com/i.test(html), 'no placeholder content');
  const app = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
  new vm.Script(app); // syntax check
  for (const needle of ['xt-type', 'xt-cmd', 'drawXtag']) assert(app.includes(needle), 'app.js missing: ' + needle);
  console.log('Page wiring ok');

  // 3. Server serves health, page, assets; blocks traversal
  const server = require('../server.js');
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port;
  const health = await (await fetch(base + '/health')).json();
  assert.strictEqual(health.ok, true);
  const home = await fetch(base + '/');
  assert.strictEqual(home.status, 200);
  assert((await home.text()).includes('SPX'));
  for (const p of ['/style.css', '/app.js', '/qr-lib.js']) {
    assert.strictEqual((await fetch(base + p)).status, 200, p);
  }
  const trav = await fetch(base + '/..%2fserver.js');
  assert(!((await trav.text()).includes('zero-dependency')), 'traversal blocked');
  server.close();
  console.log('Server ok');
  console.log('ALL TESTS PASSED');
})().catch((e) => { console.error('TEST FAILED:', e.message); process.exit(1); });
