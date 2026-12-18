/* Living PRD 评审站 ⇄ 原型桥接：仅在被 iframe 嵌入时生效，不影响独立打开。
 * 父页 -> 原型: {prd:'go', scene} | {prd:'measure', anchors:[{id,sel}]}
 * 原型 -> 父页: {prd:'ready', scene} | {prd:'rects', rects} | {prd:'screen', scene} | {prd:'changed'}
 * 通过真实 DOM 点击驱动，不依赖原型内部变量名。 */
(function () {
  if (window.parent === window) return;
  var $ = function (s) { return document.querySelector(s); };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var busy = false, lastScene = null, curScene = null;
  function click(s) { var e = typeof s === 'string' ? $(s) : s; if (e) { e.click(); return true; } return false; }
  async function waitFor(fn, t) { var t0 = Date.now(); t = t || 9000; while (Date.now() - t0 < t) { if (fn()) return true; await sleep(120); } return false; }
  function isOpen() { var d = $('#askDrawer'); return !!(d && d.classList.contains('open')); }
  async function ensureOpen() { if (!isOpen()) { click('#askTclawEntryBtn'); await sleep(250); } }
  async function toSession(id) { click('.session-item[data-id="' + id + '"]'); await sleep(200); }
  async function reset() { click('#resetDemoBtn'); await sleep(250); }
  async function runSummary() {
    await ensureOpen();
    var chip = $('.empty-chips .action-chip');
    if (chip) { chip.click(); await waitFor(function () { return $('.ai-msg-assistant .source-pill'); }, 14000); await sleep(300); }
  }
  var scenes = {
    empty: async function () { await reset(); await toSession('group-ai-create'); await ensureOpen(); },
    summary: async function () { await reset(); await toSession('group-ai-create'); await runSummary(); },
    switch: async function () { await scenes.summary(); await toSession('dm-wangzeyu'); },
    edge: async function () { await reset(); await toSession('group-agri'); await ensureOpen(); }
  };
  function infer() {
    var a = $('.session-item.active'), sid = a && a.getAttribute('data-id');
    var ai = !!$('.ai-msg-assistant');
    if (sid === 'group-agri') return 'edge';
    if (sid === 'dm-wangzeyu' && ai) return 'switch';
    if (ai) return 'summary';
    return 'empty';
  }
  function post(m) { try { parent.postMessage(m, '*'); } catch (e) {} }
  function visibleRect(sel) {
    var list = document.querySelectorAll(sel);
    for (var i = 0; i < list.length; i++) {
      var r = list[i].getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return { x: r.left, y: r.top, w: r.width, h: r.height };
    }
    return null;
  }
  window.addEventListener('message', async function (ev) {
    var d = ev.data; if (!d || !d.prd) return;
    if (d.prd === 'go') {
      busy = true;
      try { await scenes[d.scene](); } catch (e) { console.warn('prd-bridge', e); }
      busy = false; curScene = d.scene; lastScene = infer();
      post({ prd: 'ready', scene: d.scene });
    } else if (d.prd === 'measure') {
      var rects = {};
      (d.anchors || []).forEach(function (a) { rects[a.id] = visibleRect(a.sel); });
      post({ prd: 'rects', rects: rects });
    } else if (d.prd === 'click') { click(d.sel); }
  });
  var t = null;
  new MutationObserver(function () {
    clearTimeout(t);
    t = setTimeout(function () {
      if (busy) return;
      post({ prd: 'changed' });
      var s = infer();
      if (s !== lastScene) { lastScene = s; post({ prd: 'screen', scene: s }); }
    }, 350);
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  ['transitionend','animationend'].forEach(function (n) { document.addEventListener(n, function () { if (!busy) post({ prd: 'changed' }); }, true); });
  window.addEventListener('load', function () { lastScene = infer(); post({ prd: 'hello', scene: lastScene }); });
})();



