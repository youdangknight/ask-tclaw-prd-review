(function () {
  'use strict';
  var P = window.PRD, $ = function (s) { return document.querySelector(s); };
  var CORR = 200, PAD = 16, CARD_W = 174, SB = 14;
  var FW = P.frame.w, FH = P.frame.h;
  var S = { scene: P.scenes[0].id, mode: 'ann', ver: P.versions[0].id, zoom: null, sel: null, hover: null,
            rects: {}, ready: false, pending: null, docOn: true, otherOpen: false, helloSent: false, lastKey: '' };
  var el = {
    frame: $('#protoFrame'), wrap: $('#frameWrap'), inner: $('#stageInner'), scroll: $('#stageScroll'),
    lines: $('#lines'), layer: $('#annLayer'), focus: $('#focusBox'), sceneSel: $('#sceneSel'),
    pct: $('#zPct'), split: $('#split'), doc: $('#docPane'), docScroll: $('#docScroll')
  };
  var annOf = function (id) { return P.annotations.filter(function (a) { return a.id === id; })[0]; };
  var sceneOf = function (id) { return P.scenes.filter(function (s) { return s.id === id; })[0]; };
  var sceneAnns = function () { return P.annotations.filter(function (a) { return a.scene === S.scene; }); };
  var verObj = function () { return P.versions.filter(function (v) { return v.id === S.ver; })[0] || P.versions[0]; };

  /* ---------- URL ---------- */
  function readHash() {
    var q = {}; location.hash.replace(/^#/, '').split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) q[p[0]] = decodeURIComponent(p[1] || ''); });
    if (q.screen && sceneOf(q.screen)) S.scene = q.screen;
    if (q.mode === 'proto') S.mode = 'proto';
    var v = q.ver || q.v; if (v && P.versions.some(function (x) { return x.id === v; })) S.ver = v;
  }
  function writeHash() {
    try { history.replaceState(null, '', '#w=' + P.module.id + '&screen=' + S.scene + '&mode=' + S.mode + '&ver=' + S.ver); } catch (e) {}
    $('#openProto').href = P.proto + '#' + S.scene;
  }

  /* ---------- 初始化 ---------- */
  function init() {
    readHash();
    P.scenes.forEach(function (s) { el.sceneSel.add(new Option(s.name, s.id)); });
    P.versions.forEach(function (v) { $('#verSel').add(new Option(v.label, v.id)); });
    $('#verSel').value = S.ver; el.sceneSel.value = S.scene;
    el.frame.style.width = FW + 'px'; el.frame.style.height = FH + 'px';
    $('#chList').innerHTML = P.changes.map(function (c) { return '<li data-id="' + c.id + '"><i>' + sceneOf(c.scene).name + '</i>' + c.text + '</li>'; }).join('');
    $('#chCount').textContent = P.changes.length;
    $('#docTitle').textContent = verObj().label + ' · PRD';
    document.title = P.module.name + ' · Living PRD';
    el.frame.src = P.proto;
    applyMode(); renderStat(); writeHash(); bind();
    new ResizeObserver(function () {
      var w = el.scroll.offsetWidth, h = el.scroll.offsetHeight;
      if (w === init.w && h === init.h) return; init.w = w; init.h = h; layout();
    }).observe(el.scroll, { box: 'border-box' });
    setTimeout(function () { if (!S.helloSent) toast('原型桥接未响应：请确认原型页已引入 prd-bridge.js'); }, 5000);
  }

  /* ---------- 与原型通信 ---------- */
  function send(m) { try { el.frame.contentWindow.postMessage(m, '*'); } catch (e) {} }
  window.addEventListener('message', function (ev) {
    var d = ev.data; if (!d || !d.prd || ev.source !== el.frame.contentWindow) return;
    if (d.prd === 'hello') { S.helloSent = true; go(S.scene, { force: true }); }
    else if (d.prd === 'ready') { if (d.scene === S.scene) { S.ready = true; measure(); setTimeout(measure, 450); setTimeout(measure, 1100); } }
    else if (d.prd === 'rects') { onRects(d.rects); }
    else if (d.prd === 'changed') { clearTimeout(measure.t); measure.t = setTimeout(measure, 120); }
    else if (d.prd === 'screen') { if (d.scene !== S.scene) go(d.scene, { fromProto: true }); }
  });
  function measure() {
    if (!S.ready) return;
    send({ prd: 'measure', anchors: sceneAnns().map(function (a) { return { id: a.id, sel: a.sel }; }) });
  }
  function onRects(r) {
    var key = JSON.stringify(r); if (key === S.lastKey) return; S.lastKey = key;
    S.rects = r; document.body.dataset.rects = key; renderStat(); layout();
    if (S.pending) { var id = S.pending; if (S.rects[id]) { S.pending = null; select(id, true); } else if (S.ready && Date.now() - (S.pendingAt || 0) > 2500) { S.pending = null; toast('该标注需特定操作后才可见，已计入「本页其他」'); } }
  }
  function go(scene, o) {
    o = o || {};
    if (scene === S.scene && !o.force && !o.fromProto) return;
    S.scene = scene; S.sel = null; S.hover = null; S.rects = {}; S.lastKey = ''; S.otherOpen = false;
    el.sceneSel.value = scene; writeHash(); renderStat(); layout();
    if (o.fromProto) { S.ready = true; measure(); setTimeout(measure, 500); }
    else { S.ready = false; send({ prd: 'go', scene: scene }); }
  }

  /* ---------- 统计 ---------- */
  function counts() {
    var a = sceneAnns(), st = a.filter(function (x) { return S.rects[x.id]; });
    return { all: a.length, stage: st.length, other: a.length - st.length, others: a.filter(function (x) { return !S.rects[x.id]; }) };
  }
  function renderStat() {
    var c = counts(), chg = P.changes.filter(function (x) { return x.scene === S.scene; }).length;
    $('#annCount').textContent = c.all;
    $('#docStat').innerHTML = '当前场景：<span class="sc">' + sceneOf(S.scene).name + '</span>' +
      (chg ? '<span class="badge">改动</span>' : '') + '<br>舞台批注 ' + c.stage + ' · <span class="oth" id="othBtn">本页其他 ' + c.other + '</span>' + (chg ? ' · 本页改动 ' + chg : '') +
      (S.otherOpen ? '<ul>' + c.others.map(function (a) { return '<li><b>' + a.title + '</b>：需特定操作或属规则类</li>'; }).join('') + '</ul>' : '');
    var ob = $('#othBtn'); if (ob) ob.onclick = function () { S.otherOpen = !S.otherOpen; renderStat(); };
  }

  /* ---------- 布局与标注 ---------- */
  function layout() {
    var proto = S.mode === 'proto';
    var aw = el.scroll.offsetWidth - SB, ah = el.scroll.offsetHeight - SB;
    if (aw <= 0) return;
    var items = [];
    if (!proto) sceneAnns().forEach(function (a) {
      var r = S.rects[a.id]; if (!r) return;
      items.push({ a: a, r: r, side: (r.x + r.w / 2) < FW / 2 ? 'L' : 'R' });
    });
    var needL = items.some(function (i) { return i.side === 'L'; }) ? CORR : 0;
    var needR = items.some(function (i) { return i.side === 'R'; }) ? CORR : 0;
    var PD = proto ? 10 : PAD;
    var fit = Math.min((aw - 2 * PD - needL - needR) / FW, (ah - 2 * PD) / FH);
    fit = Math.max(.25, Math.min(proto ? 3 : 1, fit));
    var sc = S.zoom || fit; if (S.zoom === null) S.fit = fit;
    var FHe = FH;
    if (proto) { if (S.zoom === null) { sc = Math.max(.25, Math.min(3, (aw - 2 * PD) / FW)); S.fit = sc; } FHe = Math.max(560, Math.floor((ah - 2 * PD) / sc)); }
    el.frame.style.height = FHe + 'px';
    var fw = Math.floor(FW * sc), fh = Math.floor(FHe * sc);
    var cw = needL + fw + needR + 2 * PD;
    var x0 = PD + needL + Math.max(0, Math.floor((aw - cw) / 2)), y0 = PD, off = Math.max(0, Math.floor((aw - cw) / 2));
    el.wrap.style.left = x0 + 'px'; el.wrap.style.top = y0 + 'px'; el.wrap.style.width = fw + 'px'; el.wrap.style.height = fh + 'px';
    el.frame.style.transform = 'scale(' + sc + ')';
    el.pct.textContent = Math.round(sc * 100) + '%';
    /* 锚点 */
    items.forEach(function (i) {
      var r = i.r, thin = r.h > 96 && r.w < 36;
      var x = Math.min(FW, Math.max(0, i.side === 'L' ? r.x : r.x + r.w)), y = Math.min(FH, Math.max(0, r.y + r.h / 2));
      i.dx = Math.floor(x0 + x * sc); i.dy = Math.floor(y0 + (thin ? r.y + r.h / 2 : y) * sc);
    });
    var L = items.filter(function (i) { return i.side === 'L'; }).sort(function (a, b) { return a.dy - b.dy; });
    var R = items.filter(function (i) { return i.side === 'R'; }).sort(function (a, b) { return a.dy - b.dy; });
    [L, R].forEach(function (col) {
      for (var k = 1; k < col.length; k++) {
        var p = col[k - 1], c = col[k];
        if (Math.hypot(c.dx - p.dx, c.dy - p.dy) < 19) c.dy = p.dy + 20;
      }
    });
    var ordered = L.concat(R); ordered.forEach(function (i, n) { i.n = n + 1; });
    /* 渲染卡片 */
    el.layer.innerHTML = ''; el.lines.innerHTML = '';
    var frag = document.createDocumentFragment(), maxB = y0 + fh + PAD;
    [L, R].forEach(function (col, ci) {
      var left = ci === 0, cx = left ? off + PAD : off + PAD + needL + fw + needR - CARD_W + (needR ? 0 : 0), prev = PAD;
      if (!left) cx = off + PAD + needL + fw + (needR - CARD_W);
      col.forEach(function (i) {
        var c = document.createElement('div'); c.className = 'ann-card'; c.dataset.id = i.a.id; c.style.left = cx + 'px';
        c.innerHTML = '<h4><span class="num">' + i.n + '</span>' + i.a.title + '</h4><p>' + i.a.body + '</p>';
        c.style.top = '-9999px'; el.layer.appendChild(c);
        var top = Math.max(prev, i.dy - 16); c.style.top = top + 'px'; prev = top + c.offsetHeight + 8; maxB = Math.max(maxB, prev + PAD);
        i.cy = top + 14; i.cx = left ? cx + CARD_W : cx;
        c.onmouseenter = function () { hover(i.a.id); }; c.onmouseleave = function () { hover(null); };
        c.onclick = function () { select(i.a.id); };
      });
    });
    ordered.forEach(function (i) {
      var d = document.createElement('div'); d.className = 'dot num'; d.dataset.id = i.a.id; d.textContent = i.n;
      d.style.left = i.dx + 'px'; d.style.top = i.dy + 'px';
      d.onmouseenter = function () { hover(i.a.id); }; d.onmouseleave = function () { hover(null); }; d.onclick = function () { select(i.a.id); };
      el.layer.appendChild(d);
      var mx = (i.dx + i.cx) / 2, p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', 'M' + i.dx + ' ' + i.dy + ' C' + mx + ' ' + i.dy + ',' + mx + ' ' + i.cy + ',' + i.cx + ' ' + i.cy); p.dataset.id = i.a.id; el.lines.appendChild(p);
    });
    /* 仅在溢出时扩展画布（预留滚动条） */
    var needW = cw + off, needH = maxB;
    el.inner.style.minWidth = needW > aw ? needW + 'px' : ''; el.inner.style.height = needH > ah ? needH + 'px' : '';
    el.inner.style.width = needW > aw ? needW + 'px' : '';
    S.geom = { x0: x0, y0: y0, sc: sc };
    paintActive();
  }
  function paintActive() {
    var act = S.hover || S.sel, has = !!act && S.mode === 'ann';
    el.layer.classList.toggle('has-active', has); el.lines.classList.toggle('has-active', has);
    document.querySelectorAll('.ann-card,.dot,.lines path').forEach(function (n) { n.classList.toggle('active', n.dataset.id === act); });
    var r = act && S.rects[act], g = S.geom;
    if (r && g && S.mode === 'ann') {
      el.focus.hidden = false; el.focus.style.left = r.x * g.sc - 2 + 'px'; el.focus.style.top = r.y * g.sc - 2 + 'px';
      el.focus.style.width = r.w * g.sc + 4 + 'px'; el.focus.style.height = r.h * g.sc + 4 + 'px';
    } else el.focus.hidden = true;
  }
  function hover(id) { S.hover = id; paintActive(); }
  function select(id, scroll) {
    S.sel = S.sel === id && !scroll ? null : id; paintActive();
    var n = el.layer.querySelector('.ann-card[data-id="' + id + '"]'); if (n && S.sel) n.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function jump(target) {
    if (target.indexOf('doc:') === 0) { var s = document.getElementById(target.slice(4)); if (s) { s.scrollIntoView({ block: 'start' }); s.classList.remove('flash'); void s.offsetWidth; s.classList.add('flash'); if (!S.docOn) toggleDoc(); } return; }
    var a = annOf(target); if (!a) return;
    if (S.mode !== 'ann') setMode('ann');
    S.pending = target; S.pendingAt = Date.now();
    if (a.scene !== S.scene) go(a.scene); else if (S.rects[target]) { S.pending = null; select(target, true); }
  }

  /* ---------- 模式 / 文档 / 缩放 ---------- */
  function applyMode() {
    document.body.classList.toggle('proto-mode', S.mode === 'proto');
    document.querySelectorAll('#modeSeg button').forEach(function (b) { b.classList.toggle('on', b.dataset.mode === S.mode); b.setAttribute('aria-selected', b.dataset.mode === S.mode); });
  }
  function setMode(m) { S.mode = m; S.zoom = null; applyMode(); writeHash(); layout(); }
  var savedTop = 0;
  function toggleDoc() {
    if (S.docOn) savedTop = el.docScroll.scrollTop;
    S.docOn = !S.docOn; el.split.classList.toggle('doc-off', !S.docOn); $('#docToggle').setAttribute('aria-pressed', S.docOn);
    if (S.docOn) el.docScroll.scrollTop = savedTop;
    S.zoom = null; layout();
  }
  function zoomBy(f) { var cur = S.zoom || S.fit || 1; S.zoom = Math.max(.25, Math.min(3, Math.round(cur * f * 100) / 100)); layout(); }

  /* ---------- 复制给 AI ---------- */
  function buildCopy() {
    var v = verObj(), sc = sceneOf(S.scene), c = counts();
    var anns = sceneAnns().map(function (a, i) { return (i + 1) + '. [' + a.id + '] ' + a.title + '（锚点：' + a.sel + (S.rects[a.id] ? '' : '；需特定操作或规则类') + '）：' + a.body; }).join('\n');
    var chg = P.changes.map(function (x) { return '- ' + sceneOf(x.scene).name + '：' + x.text; }).join('\n');
    return ['# ' + P.module.name, '版本：' + v.label, '当前场景：' + sc.name + '（' + sc.desc + '）', '标注：' + c.all + '（舞台 ' + c.stage + ' / 其他 ' + c.other + '）', '',
      '## 本页标注', anns, '', '## 本版改动（' + v.label + '）', chg, '', '## 适用业务规则', P.rules.map(function (r, i) { return (i + 1) + '. ' + r; }).join('\n'), '',
      '## T信接口待确认', P.deps.map(function (d) { return d[0] + ' ' + d[1] + '（' + d[3] + '）'; }).join('\n')].join('\n');
  }
  function copy() {
    var t = buildCopy(), done = function (ok) { var tip = $('#copyTip'); tip.textContent = ok ? '已复制 ✓' : '复制失败，请手动选择'; setTimeout(function () { tip.textContent = ''; }, 2000); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { done(true); }, function () { fb(); });
    else fb();
    function fb() { var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); done(ok); }
  }
  function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('show'); }, 2400); }

  /* ---------- 事件 ---------- */
  function bind() {
    el.sceneSel.onchange = function () { go(el.sceneSel.value); };
    $('#verSel').onchange = function () { S.ver = this.value; $('#docTitle').textContent = verObj().label + ' · PRD'; writeHash(); };
    document.querySelectorAll('#modeSeg button').forEach(function (b) { b.onclick = function () { setMode(b.dataset.mode); }; });
    $('#docToggle').onclick = toggleDoc;
    $('#zIn').onclick = function () { zoomBy(1.15); }; $('#zOut').onclick = function () { zoomBy(1 / 1.15); };
    el.pct.onclick = function () { S.zoom = null; layout(); };
    $('#copyBtn').onclick = copy;
    $('#crumbBtn').onclick = function (e) { e.stopPropagation(); var m = $('#wsMenu'); m.hidden = !m.hidden; };
    document.addEventListener('click', function () { $('#wsMenu').hidden = true; });
    $('#chList').onclick = function (e) { var li = e.target.closest('li'); if (!li) return; var c = P.changes.filter(function (x) { return x.id === li.dataset.id; })[0]; if (c) jump(c.target); };
    document.querySelectorAll('.link[data-go]').forEach(function (b) { b.onclick = function () { var a = annOf(b.dataset.focus); S.mode !== 'ann' && setMode('ann'); if (b.dataset.go !== S.scene) { S.pending = b.dataset.focus; S.pendingAt = Date.now(); go(b.dataset.go); } else jump(b.dataset.focus); }; });
    /* 拖动分栏 */
    var rz = $('#resizer');
    rz.onpointerdown = function (e) {
      rz.setPointerCapture(e.pointerId); rz.classList.add('drag'); el.wrap.style.pointerEvents = 'none';
      rz.onpointermove = function (ev) {
        var tot = el.split.getBoundingClientRect(); var w = tot.right - ev.clientX - 3;
        w = Math.max(320, Math.min(Math.min(760, tot.width * .7), w)); el.doc.style.width = Math.round(w) + 'px';
      };
      rz.onpointerup = function () { rz.classList.remove('drag'); rz.onpointermove = rz.onpointerup = null; el.wrap.style.pointerEvents = ''; };
    };
  }
  setInterval(measure, 1200);
  init();
})();










