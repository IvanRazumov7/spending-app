/*
  Fit test: opens every screen in English and Thai, in all three themes, on small, normal and large phones
  and on a computer, and reports any text that does not fit its button, label or card.

  Run (needs Node and Playwright with Chromium):
    npm i -D playwright && npx playwright install chromium
    node tests/fit-test.js            # all languages, themes and sizes
    node tests/fit-test.js th         # Thai only
  Screenshots of every problem go to tests/out/. Exit code 1 when something does not fit.
  Sign-in and storage are replaced by tests/mock-supabase.js with the sample data in tests/sample-data.json:
  no real account or data is used.
*/
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(__dirname, 'out');
const ONLY = process.argv[2];
const LANGS = ONLY ? [ONLY] : ['en', 'th'];
const THEMES = ['modern-light', 'modern', 'glow'];
const SIZES = [['phone-small', 375, 667], ['phone', 390, 844], ['phone-large', 430, 932], ['computer', 1280, 800]];
const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'sample-data.json'), 'utf8'));
const mock = fs.readFileSync(path.join(__dirname, 'mock-supabase.js'), 'utf8');

// A tiny static server for the app folder.
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});

// Runs inside the page: finds text that is cut off, overflows its box, or runs off the screen.
function audit() {
  const probs = [];
  const vw = document.documentElement.clientWidth;
  const visible = el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('[hidden]'); };
  const name = el => { let s = el.tagName.toLowerCase(); if (el.id) s += '#' + el.id; if (el.className && typeof el.className === 'string') s += '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.'); return s; };
  const text = el => (el.innerText || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (document.documentElement.scrollWidth > vw + 1) probs.push({ kind: 'page wider than screen', el: 'html', text: (document.documentElement.scrollWidth - vw) + 'px too wide' });
  // 1. Controls and labels whose content is cut off or spills out.
  const SEL = 'button, .segb, .pick, .pk, .themeopt, .mitem, .btn, .addbtn, .link, .back, .nav button, .lab, .v, .tv, .av, .big, .tsub, .sec-h h2, .sheet-h h2, h3, .fld, .projtag, .bill, .delta, .delta-n, .ctx-d, .padkind, .padres, .calsel span, .kv span, .ta, .lamt, .ltot, .note, .cdh, .cday, .status, .subtext, .err';
  document.querySelectorAll(SEL).forEach(el => {
    if (!visible(el) || el.closest('.skyline')) return;
    const cs = getComputedStyle(el);
    const clipX = cs.overflowX !== 'visible', clipY = cs.overflowY !== 'visible';
    if (el.scrollWidth > el.clientWidth + 2 && (clipX || cs.textOverflow === 'ellipsis') && el.clientWidth > 0)
      probs.push({ kind: 'text cut off (side)', el: name(el), text: text(el) });
    if (clipY && el.scrollHeight > el.clientHeight + 2 && el.clientHeight > 0)
      probs.push({ kind: 'text cut off (bottom)', el: name(el), text: text(el) });
  });
  // 1b. Buttons, tabs and short labels must not wrap onto extra lines (that makes them tall and uneven).
  const lines = el => { const tops = new Set(); const w2 = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t;
    while ((t = w2.nextNode())) { if (!t.nodeValue.trim()) continue; if (t.parentElement !== el && getComputedStyle(t.parentElement).position === 'absolute') continue; const rg = document.createRange(); rg.selectNodeContents(t); for (const r of rg.getClientRects()) if (r.width > 1) tops.add(Math.round(r.top / 6)); } return tops.size; };
  const ONE = '.segb, .pick, .pk, .nav button span, .monthpick, .link, .xbtn, .projtag, .addbtn span, .btn, .back, .chip2, .ld, .ctx-d, .delta, .status, .cdh';
  const TWO = 'h1, h2, h3, .lab, .fld > :first-child, .delta-n, .themeopt b, .padkind, .padres, .kv span, .bill, .tsub';
  // An account name may take two lines plus its type line under it.
  document.querySelectorAll('.tname').forEach(el => { if (!visible(el)) return; const n3 = lines(el); if (n3 > 3) probs.push({ kind: 'wraps onto ' + n3 + ' lines (max 3)', el: name(el), text: text(el) }); });
  document.querySelectorAll(ONE).forEach(el => { if (!visible(el)) return; const n2 = lines(el); if (n2 > 1) probs.push({ kind: 'wraps onto ' + n2 + ' lines (should be 1)', el: name(el), text: text(el) }); });
  document.querySelectorAll(TWO).forEach(el => { if (!visible(el)) return; const n2 = lines(el); if (n2 > 2) probs.push({ kind: 'wraps onto ' + n2 + ' lines (max 2)', el: name(el), text: text(el) }); });
  // 2. Every piece of text must sit inside its own control/card and inside the screen.
  const BOX = 'button, .segb, .pick, .pk, .themeopt, .mitem, .tile, .arow, .card, .lrow, .tx, .sheet, .pill, .monthpick, .seg, .nav, .ctx, .padshow, .fi, .calsel, .bill, .paidbtn, .projtag';
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n; const seen = new Set();
  while ((n = w.nextNode())) {
    const t = n.nodeValue.trim(); if (!t) continue;
    const p = n.parentElement; if (!p || !visible(p) || p.closest('script,style,svg,.skyline,#overlay .backdrop')) continue;
    const box = p.closest(BOX); const range = document.createRange(); range.selectNodeContents(n);
    for (const r of range.getClientRects()) {
      if (r.width < 1) continue;
      if (r.right > vw + 1 || r.left < -1) { const k = 'off screen|' + t; if (!seen.has(k)) { seen.add(k); probs.push({ kind: 'text runs off the screen', el: name(p), text: t.slice(0, 60) }); } }
      if (box) {
        const b = box.getBoundingClientRect(); const cs = getComputedStyle(box);
        const pad = 0.5, scrolls = /auto|scroll/.test(cs.overflowY);
        if (r.right > b.right + pad || r.left < b.left - pad || (!scrolls && (r.bottom > b.bottom + 2 || r.top < b.top - 2))) {
          const k = name(box) + '|' + t; if (!seen.has(k)) { seen.add(k); probs.push({ kind: 'text outside its box', el: name(box), text: t.slice(0, 60) }); }
        }
      }
    }
  }
  // 3. Items in a row (tabs, switches, keypad, figures) must not run into each other.
  document.querySelectorAll('.seg, .nav, .padgrid, .themes, .pair, .fc, .hero-top, .tile-top, .two, .amtgrid, .sec-h, .ctx-l, .lhead, .hrow, .tx, .kv').forEach(row => {
    if (!visible(row)) return;
    const kids = [...row.children].filter(visible);
    for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) {
      const a = kids[i].getBoundingClientRect(), b = kids[j].getBoundingClientRect();
      const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ox > 2 && oy > 2) probs.push({ kind: 'items overlap', el: name(row), text: text(kids[i]).slice(0, 28) + ' ⟷ ' + text(kids[j]).slice(0, 28) });
    }
  });
  return probs;
}

async function run() {
  await new Promise(r => server.listen(8799, r));
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const report = []; let shot = 0;
  for (const lang of LANGS) for (const theme of THEMES) for (const [sizeName, w, h] of SIZES) {
    if (process.env.SIZE && sizeName !== process.env.SIZE) continue;
    if (process.env.THEME && theme !== process.env.THEME) continue;
    const phone = w < 700;
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: phone, isMobile: phone });
    await ctx.route(/cdn\.jsdelivr\.net\/npm\/@supabase/, r => r.fulfill({ contentType: 'application/javascript', body: mock }));
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    const pg = await ctx.newPage();
    const errors = []; pg.on('pageerror', e => errors.push(e.message));
    await pg.clock.setFixedTime(new Date('2026-12-16T12:00:00'));
    await pg.addInitScript(([d, l, t]) => {
      localStorage.setItem('__mockdb', JSON.stringify({ U1: { doc: d.cards, settings: {} }, U2: { doc: d.debit, settings: {} } }));
      localStorage.setItem('spending-ledger-lang-v1', l); localStorage.setItem('spending-ledger-theme-v1', t);
    }, [data, lang, theme]);
    const tap = async sel => {
      const el = pg.locator(sel).first();
      try { if (phone) await el.tap({ timeout: 4000 }); else await el.click({ timeout: 4000 }); }
      catch (e) { report.push({ lang, theme, size: sizeName, screen: sel, kind: 'cannot be tapped (covered by something)', el: sel, text: '' }); await el.evaluate(x => x.click()); }
      await pg.waitForTimeout(120);
    };
    const check = async screen => {
      const probs = await pg.evaluate(audit);
      if (probs.length || (process.env.SHOT && screen.includes(process.env.SHOT))) {
        const file = `${String(++shot).padStart(3, '0')}-${lang}-${theme}-${sizeName}-${screen}.png`;
        await pg.screenshot({ path: path.join(OUT, file) });
        probs.forEach(p => report.push({ lang, theme, size: sizeName, screen, ...p, shot: file }));
      }
    };
    const login = async (email, pw) => { await pg.fill('#loginEmail', email); await pg.fill('#loginPass', pw); await tap('#loginBtn'); await pg.waitForTimeout(500); };
    await pg.goto('http://localhost:8799/'); await pg.waitForTimeout(400);
    await check('sign-in');
    for (const [email, pw, who] of [['ivan@test', 'pw1', 'cards'], ['her@test', 'pw2', 'debit']]) {
      await login(email, pw);
      await check(who + ' overview');
      await tap('#nav [data-nav=accounts]'); await check(who + ' accounts');
      await tap('.arow'); await check(who + ' account page');
      if (await pg.locator('.hrow[data-pad-row]').count()) {
        await tap('.hrow[data-pad-row]'); await check(who + ' number pad');
        if (await pg.locator('[data-pk=m-left]').count()) { await tap('[data-pk=m-left]'); await tap('[data-pk="5"]'); await check(who + ' number pad, limit left'); }
        await tap('#padpop .xbtn');
      }
      await tap('[data-pad-row="-1"]'); await check(who + ' new entry'); await tap('#padpop .xbtn');
      if (await pg.locator('input[data-meta=close]').count()) { await tap('input[data-meta=close]'); await check(who + ' statement day'); await tap('#daypop .xbtn'); }
      await tap('#nav [data-nav=ledger]'); await check(who + ' ledger');
      await tap('.lhead >> nth=1'); await check(who + ' ledger row open');
      await tap('.lrow:has(.lbody) input[data-f="date"]');
      if (await pg.locator('#calpop').count()) { await check(who + ' calendar'); await tap('#calpop .xbtn'); }
      await tap('.lrow:has(.lbody) input[data-f="w"]');
      if (await pg.locator('#notepop').count()) { await check(who + ' note'); await tap('#notepop .xbtn'); }
      await tap('[data-open-add] >> visible=true'); await check(who + ' add expense');
      for (const t of ['inc', 'xfer', 'multi']) if (await pg.locator(`[data-addtype="${t}"]`).count()) { await tap(`[data-addtype="${t}"]`); await check(who + ' add ' + t); }
      await tap('[data-save-add]'); await check(who + ' add error');
      await tap('#overlay .xbtn');
      await tap('[data-pickmonth]'); await check(who + ' months'); await tap('#overlay .xbtn');
      if (await pg.locator('[data-mstep="1"]:not([disabled])').count()) { await tap('[data-mstep="1"]'); await tap('#nav [data-nav=overview]'); await check(who + ' future month'); await tap('[data-mstep="-1"]'); }
      await tap('#settingsBtn'); await check(who + ' settings');
      await tap('[data-signout]'); await pg.waitForTimeout(500);
    }
    if (errors.length) report.push({ lang, theme, size: sizeName, screen: '-', kind: 'page error', el: '-', text: errors.join(' | ') });
    await ctx.close();
  }
  await browser.close(); server.close();
  // Group the same problem seen in several themes/sizes.
  const groups = new Map();
  for (const r of report) {
    const k = [r.lang, r.screen, r.kind, r.el, r.text].join('|');
    if (!groups.has(k)) groups.set(k, { ...r, where: [] });
    groups.get(k).where.push(r.theme + '/' + r.size);
  }
  const lines = [...groups.values()].map(g => `[${g.lang}] ${g.screen} — ${g.kind}: "${g.text}" (${g.el}) — ${g.where.length === THEMES.length * SIZES.length ? 'everywhere' : g.where.join(', ')} — e.g. ${g.shot}`);
  fs.writeFileSync(path.join(OUT, 'report.txt'), lines.join('\n') + '\n');
  console.log(lines.length ? lines.join('\n') : 'Everything fits.');
  console.log(`\n${lines.length} problem(s). Report: tests/out/report.txt`);
  process.exit(lines.length ? 1 : 0);
}
run().catch(e => { console.error(e); process.exit(2); });
