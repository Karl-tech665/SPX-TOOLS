'use strict';
const $ = (id) => document.getElementById(id);
function download(canvas, name, type) {
  canvas.toBlob((blob) => {
    if (!blob) { alert('Could not create the file on this browser. Try PNG.'); return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }, type, 0.95);
}
document.querySelectorAll('.copy').forEach((b) => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied ✅'; }
  catch { b.textContent = b.dataset.copy; }
  setTimeout(() => { b.textContent = 'Copy Link'; }, 2000);
}));

/* ---------- Sticker maker ---------- */
const stCanvas = $('st-canvas'), stCtx = stCanvas.getContext('2d');
let stImg = null;
function drawSticker() {
  const S = 512, bg = $('st-bg').value;
  stCtx.clearRect(0, 0, S, S);
  if (bg !== 'transparent') { stCtx.fillStyle = bg; stCtx.fillRect(0, 0, S, S); }
  if (stImg) {
    const fit = $('st-fit').value;
    const scale = fit === 'cover'
      ? Math.max(S / stImg.width, S / stImg.height)
      : Math.min(S / stImg.width, S / stImg.height);
    const w = stImg.width * scale, h = stImg.height * scale;
    stCtx.drawImage(stImg, (S - w) / 2, (S - h) / 2, w, h);
  } else {
    stCtx.fillStyle = '#d4af37'; stCtx.font = '700 34px Georgia,serif';
    stCtx.textAlign = 'center'; stCtx.fillText('Upload a photo', S / 2, S / 2 - 10);
    stCtx.font = '400 22px system-ui'; stCtx.fillStyle = '#b8a97f';
    stCtx.fillText('your sticker previews here', S / 2, S / 2 + 30);
  }
  const text = $('st-text').value.trim();
  if (text) {
    let size = 64;
    stCtx.textAlign = 'center';
    do { stCtx.font = `900 ${size}px system-ui,sans-serif`; size -= 4; }
    while (stCtx.measureText(text).width > S - 40 && size > 18);
    stCtx.lineWidth = Math.max(4, size / 8); stCtx.strokeStyle = 'rgba(0,0,0,.85)';
    stCtx.strokeText(text, S / 2, S - 36);
    stCtx.fillStyle = $('st-color').value;
    stCtx.fillText(text, S / 2, S - 36);
  }
}
$('st-file').addEventListener('change', (e) => {
  const f = e.target.files[0]; if (!f) return;
  const img = new Image();
  img.onload = () => { stImg = img; drawSticker(); $('st-hint').textContent = 'Ready ✅ Download the WebP, send it to yourself on WhatsApp, then save it as a sticker.'; };
  img.src = URL.createObjectURL(f);
});
['st-text', 'st-color', 'st-bg', 'st-fit'].forEach((id) => $(id).addEventListener('input', drawSticker));
$('st-download-webp').addEventListener('click', () => download(stCanvas, 'spx-sticker.webp', 'image/webp'));
$('st-download-png').addEventListener('click', () => download(stCanvas, 'spx-sticker.png', 'image/png'));
drawSticker();

/* ---------- QR maker ---------- */
const qrCanvas = $('qr-canvas');
function qrPayload() {
  const type = $('qr-type').value, main = $('qr-text').value.trim();
  if (type === 'whatsapp') {
    const num = main.replace(/[^\d]/g, '');
    const msg = $('qr-msg').value.trim();
    return 'https://wa.me/' + num + (msg ? '?text=' + encodeURIComponent(msg) : '');
  }
  if (type === 'wifi') return `WIFI:T:WPA;S:${main};P:${$('qr-pass').value};;`;
  return main;
}
function drawQr() {
  const ctx = qrCanvas.getContext('2d'), S = qrCanvas.width;
  ctx.fillStyle = $('qr-bg').value; ctx.fillRect(0, 0, S, S);
  const payload = qrPayload(); if (!payload) return;
  try {
    const qr = qrcode(0, 'M'); // auto type number
    qr.addData(payload); qr.make();
    const n = qr.getModuleCount(), quiet = 2, cell = S / (n + quiet * 2);
    ctx.fillStyle = $('qr-color').value;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (qr.isDark(r, c)) ctx.fillRect((c + quiet) * cell, (r + quiet) * cell, Math.ceil(cell), Math.ceil(cell));
    }
  } catch (e) {
    ctx.fillStyle = '#c0392b'; ctx.font = '600 24px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('Text too long for one QR code', S / 2, S / 2);
  }
}
$('qr-type').addEventListener('change', () => {
  const t = $('qr-type').value;
  $('qr-msg-wrap').hidden = t !== 'whatsapp';
  $('qr-pass-wrap').hidden = t !== 'wifi';
  $('qr-main-label').firstChild.textContent =
    t === 'whatsapp' ? 'WhatsApp number (with country code) ' :
    t === 'wifi' ? 'Wi-Fi name (SSID) ' : 'Link or text ';
  drawQr();
});
['qr-text', 'qr-msg', 'qr-pass', 'qr-color', 'qr-bg'].forEach((id) => $(id).addEventListener('input', drawQr));
$('qr-download').addEventListener('click', () => download(qrCanvas, 'spx-qr.png', 'image/png'));
drawQr();

/* ---------- Text logo maker ---------- */
const lgCanvas = $('lg-canvas');
function drawLogo() {
  const ctx = lgCanvas.getContext('2d'), S = 1024, style = $('lg-style').value;
  const main = ($('lg-text').value.trim() || 'PRIMACY').toUpperCase();
  const sub = $('lg-sub').value.trim();
  ctx.clearRect(0, 0, S, S);
  ctx.fillStyle = '#070604'; ctx.fillRect(0, 0, S, S);
  const glow = ctx.createRadialGradient(S/2, S/2, 60, S/2, S/2, 560);
  glow.addColorStop(0, style === 'neon' ? 'rgba(0,229,255,.20)' : 'rgba(212,175,55,.22)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, S, S);
  ctx.textAlign = 'center';

  if (style === 'floral') {
    ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 4;
    ctx.strokeRect(90, 300, S - 180, 424);
    ctx.fillStyle = '#d4af37'; ctx.font = '52px Georgia,serif';
    ctx.fillText('╭┄❀ ❀┄╮', S/2, 300); ctx.fillText('╰┄❀ ❀┄╯', S/2, 752);
  }
  let size = 190;
  do { ctx.font = `900 ${size}px Georgia,serif`; size -= 6; }
  while (ctx.measureText(main).width > S - 160 && size > 40);
  const grad = ctx.createLinearGradient(0, S/2 - size, 0, S/2 + 40);
  if (style === 'neon') { grad.addColorStop(0, '#bffcff'); grad.addColorStop(.5, '#00e5ff'); grad.addColorStop(1, '#0077ff'); ctx.shadowColor = '#00e5ff'; ctx.shadowBlur = 46; }
  else if (style === 'chrome') { grad.addColorStop(0, '#ffffff'); grad.addColorStop(.45, '#9fb4c7'); grad.addColorStop(.55, '#e8f2fa'); grad.addColorStop(1, '#5b7186'); ctx.shadowBlur = 0; }
  else if (style === 'fire') { grad.addColorStop(0, '#fff3b0'); grad.addColorStop(.45, '#ff9500'); grad.addColorStop(1, '#e63b00'); ctx.shadowColor = '#ff6a00'; ctx.shadowBlur = 40; }
  else { grad.addColorStop(0, '#fff3b0'); grad.addColorStop(.45, '#ffd700'); grad.addColorStop(1, '#8a6d1c'); ctx.shadowColor = 'rgba(212,175,55,.55)'; ctx.shadowBlur = 30; }
  ctx.fillStyle = grad;
  ctx.fillText(main, S/2, S/2 + 30);
  ctx.shadowBlur = 0;
  if (sub) {
    ctx.font = '600 44px system-ui,sans-serif';
    ctx.fillStyle = style === 'neon' ? '#bffcff' : '#d4af37';
    ctx.fillText(sub, S/2, S/2 + 130);
  }
  ctx.font = '700 34px system-ui,sans-serif'; ctx.fillStyle = 'rgba(212,175,55,.75)';
  ctx.fillText('> PRIMACY', S/2, S - 70);
}
['lg-text', 'lg-sub', 'lg-style'].forEach((id) => $(id).addEventListener('input', drawLogo));
$('lg-download').addEventListener('click', () => download(lgCanvas, 'spx-logo.png', 'image/png'));
drawLogo();

/* ---------- API tester ---------- */
$('api-preset').addEventListener('change', () => {
  if ($('api-preset').value) $('api-url').value = $('api-preset').value;
});
$('api-method').addEventListener('change', () => {
  $('api-body-wrap').hidden = $('api-method').value !== 'POST';
});
$('api-send').addEventListener('click', async () => {
  const out = $('api-out'), meta = $('api-meta');
  const url = $('api-url').value.trim(), method = $('api-method').value;
  if (!/^https?:\/\//i.test(url)) { out.textContent = 'Enter a full URL starting with https://'; return; }
  out.textContent = 'Sending…';
  const headers = {};
  const key = $('api-key').value.trim();
  if (key) { headers['x-api-key'] = key; headers['Authorization'] = 'Bearer ' + key; }
  const opts = { method, headers };
  if (method === 'POST') {
    headers['Content-Type'] = 'application/json';
    opts.body = $('api-body').value || '{}';
  }
  const t0 = performance.now();
  try {
    const res = await fetch(url, opts);
    const text = await res.text();
    const ms = Math.round(performance.now() - t0);
    meta.textContent = `${method} → ${res.status} ${res.statusText} · ${ms} ms · ${(text.length / 1024).toFixed(1)} KB`;
    try { out.textContent = JSON.stringify(JSON.parse(text), null, 2); }
    catch { out.textContent = text.slice(0, 20000) || '(empty response)'; }
  } catch (e) {
    meta.textContent = 'Request failed';
    out.textContent = 'Could not reach that API from your browser.\n' +
      'Common reasons: the API is down, the URL is wrong, or the API blocks browser calls (CORS).\n\n' + e.message;
  }
});

/* ---------- XTag command builder ---------- */
const xtHow = {
  xtag: 'Send it in the group. PRIMACY sends the native tag, so every member is notified and sees their own name.',
  sxtag: 'Reply to any sticker in the group with this command. PRIMACY re-sends that sticker with the tag hidden inside it.',
  setsxtag: 'Reply to a sticker with this command to set it for this group. After that, sending that sticker auto-tags everyone.',
  'setsxtag-off': 'Send this in the group to remove the set sticker. It will stop auto-tagging.',
};
function drawXtag() {
  const type = $('xt-type').value;
  const msg = $('xt-msg').value.trim();
  $('xt-msg-wrap').hidden = type !== 'xtag';
  $('xt-cmd').textContent =
    type === 'xtag' ? '.xtag' + (msg ? ' ' + msg : '') :
    type === 'setsxtag-off' ? '.setsxtag off' : '.' + type;
  $('xt-how').textContent = xtHow[type];
  const name = $('xt-name').value.trim() || 'You';
  $('xt-preview').textContent = '@' + name + (type === 'xtag' && msg ? ' ' + msg : '');
}
['xt-type', 'xt-msg', 'xt-name'].forEach((id) => $(id).addEventListener('input', drawXtag));
$('xt-copy').addEventListener('click', async () => {
  const btn = $('xt-copy');
  try { await navigator.clipboard.writeText($('xt-cmd').textContent); btn.textContent = 'Copied ✅'; }
  catch { btn.textContent = $('xt-cmd').textContent; }
  setTimeout(() => { btn.textContent = 'Copy Command'; }, 2000);
});
drawXtag();
