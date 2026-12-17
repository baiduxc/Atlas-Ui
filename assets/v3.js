/* ==========================================================================
   Atlas UI · V3 演示行为层
   V3.music(app)      音乐播放器（左下悬浮 / 底部通栏 / 卡面固定，共享状态）
   V3.shell(app, init) 视图路由 + 左右/顶部布局切换
   V3.login(gate, cb)  登录门（本机号码 / 微信 / GitHub / Google 一键登录 + 表单）
   V3.pay(root)        收银台（扫码 / 银行卡 / 余额 / 成功态 / 倒计时）
   V3.agentry(root)    智能体（开关 / 运行 / 筛选 / 新建）
   V3.models(root)     模型配置（提供商 / 密钥 / 采样 / 连接测试）
   V3.components(root) 组件与样式示例
   V3.overview(root)   概览（图表 / 状态栏 / 重播）
   依赖：icons.js、ui.js、advanced.js、ai.js
   ========================================================================== */
'use strict';

var V3 = (function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function icon(name, cls) { return (window.svgOf ? svgOf(name, cls || '') : ''); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    return Math.floor(sec / 60) + ':' + pad2(sec % 60);
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* ==================================================================
     专辑封面（程序化）
     ================================================================== */
  function drawCover(canvas, seed) {
    var size = 240, dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = size * dpr; canvas.height = size * dpr;
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var palettes = [
      ['#e7efe9', '#9dbfab', '#4f7d68', '#e7d7bd'],
      ['#eeebe3', '#cfbfa2', '#8a7457', '#e6ecef'],
      ['#e7ecf1', '#a9bcca', '#5c7488', '#e9dfd2'],
      ['#eceaf3', '#b9aecb', '#6d6288', '#e9ddcf']
    ];
    var pal = palettes[(Math.abs(seed) + 1) % palettes.length];
    var rand = mulberry32((seed + 1) * 977 + 13);
    var g = ctx.createLinearGradient(0, 0, size, size);
    g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
    var cx = size * (0.3 + rand() * 0.36), cy = size * (0.32 + rand() * 0.3), r = size * (0.24 + rand() * 0.1);
    ctx.fillStyle = pal[2];
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pal[3];
    ctx.beginPath(); ctx.arc(cx + r * 0.48, cy - r * 0.4, r * 0.34, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.translate(size * .5, size * .5); ctx.rotate(-0.6 - rand() * 0.3);
    var band = ctx.createLinearGradient(-size, -size * .16, size, size * .16);
    band.addColorStop(0, 'rgba(255,255,255,0)');
    band.addColorStop(.5, 'rgba(255,255,255,.34)');
    band.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = band; ctx.fillRect(-size, -size * .24, size * 2, size * .48);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, r * 1.52, Math.PI * .12, Math.PI * .82); ctx.stroke();
    for (var i = 0; i < 260; i++) {
      var v = rand() > .5 ? 255 : 0;
      ctx.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',.06)';
      ctx.fillRect(rand() * size, rand() * size, 1, 1);
    }
    canvas.dataset.coverSeed = String(seed);
  }

  /* ==================================================================
     音乐播放器
     ================================================================== */
  var TRACKS = [
    { title: '雾面海岸', artist: 'Atlas Sound', album: 'Paper Light', duration: 214, seed: 11 },
    { title: '午夜机房', artist: 'Mono Lake', album: 'Signal', duration: 187, seed: 26 },
    { title: '玻璃展台', artist: 'Halo', album: 'Quiet Machines', duration: 243, seed: 39 },
    { title: '慢速回声', artist: 'Echo Field', album: 'Fog', duration: 198, seed: 52 }
  ];

  function initMusic(app, options = {}) {
    var covers = options.covers || [];
    var roots = $$('[data-player]', app);
    if (!roots.length) return null;
    var st = { i: 0, playing: false, t: 0, liked: false, vol: 70 };
    var floatEl = $('[data-player="float"]', app);
    var barEl = $('[data-player="bar"]', app);
    var variant = 'float';

    function cur() { return TRACKS[st.i]; }
    function syncCovers(force) {
      $$('[data-p-cover]', app).forEach(function (c) {
        var seed = cur().seed;
        if (!force && c.dataset.coverSeed === String(seed)) return;
        drawCover(c, seed);
        var src = covers[st.i];
        if (!src) return;
        var image = new Image();
        image.onload = function () {
          if (cur().seed !== seed) return;
          var size = Math.min(image.width, image.height);
          var ctx = c.getContext('2d');
          ctx.resetTransform();
          ctx.drawImage(image, (image.width-size)/2, (image.height-size)/2,
            size, size, 0, 0, c.width, c.height);
        };
        image.src = src;
      });
    }
    function renderLists() {
      $$('[data-p-list]', app).forEach(function (list) {
        list.innerHTML = TRACKS.map(function (tr, i) {
          var on = i === st.i;
          return '<button type="button" class="mc-track' + (on ? ' active' : '') + '" data-p-track="' + i + '"' + (on ? ' aria-current="true"' : '') + '>' +
            '<span class="mc-tno">' + (i + 1) + '</span>' +
            '<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
            '<b>' + esc(tr.title) + '</b><span class="mc-tdur">' + fmtTime(tr.duration) + '</span></button>';
        }).join('');
      });
    }
    function renderProgress() {
      var tr = cur();
      var pct = (st.t / tr.duration * 100) + '%';
      $$('[data-p-progress]', app).forEach(function (n) { n.style.width = pct; });
      $$('[data-p-time]', app).forEach(function (n) { n.textContent = fmtTime(st.t); });
      $$('[data-p-dur]', app).forEach(function (n) { n.textContent = fmtTime(tr.duration); });
    }
    function render(forceList) {
      var tr = cur();
      roots.forEach(function (root) {
        root.classList.toggle('playing', st.playing);
        $$('[data-p-title]', root).forEach(function (n) { n.textContent = tr.title; });
        $$('[data-p-artist]', root).forEach(function (n) { n.textContent = tr.artist; });
        $$('[data-p-album]', root).forEach(function (n) { n.textContent = tr.album; });
        $$('[data-p-play]', root).forEach(function (n) {
          n.innerHTML = icon(st.playing ? 'pause' : 'play');
          n.setAttribute('aria-label', st.playing ? '暂停' : '播放');
        });
        $$('[data-p-like]', root).forEach(function (n) {
          n.classList.toggle('liked', st.liked);
          n.setAttribute('aria-pressed', st.liked ? 'true' : 'false');
        });
        var vol = $('[data-p-vol]', root);
        if (vol) { vol.value = st.vol; syncVol(vol); }
      });
      if (forceList) renderLists();
      renderProgress();
      syncCovers(false);
    }
    function syncVol(input) {
      var min = Number(input.min || 0), max = Number(input.max || 100);
      input.style.setProperty('--val', ((Number(input.value) - min) / (max - min) * 100) + '%');
    }
    function toggle() { st.playing = !st.playing; if (st.playing && st.t >= cur().duration) st.t = 0; render(false); }
    function step(dir) { st.i = (st.i + dir + TRACKS.length) % TRACKS.length; st.t = 0; render(true); }
    function seek(el, e) {
      var r = el.getBoundingClientRect();
      var p = clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1);
      st.t = p * cur().duration;
      renderProgress();
    }
    roots.forEach(function (root) {
      root.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-p-play],[data-p-prev],[data-p-next],[data-p-like],[data-p-track],[data-p-seek]');
        if (!btn) return;
        if (btn.matches('[data-p-play]')) toggle();
        else if (btn.matches('[data-p-prev]')) step(-1);
        else if (btn.matches('[data-p-next]')) step(1);
        else if (btn.matches('[data-p-like]')) { st.liked = !st.liked; render(false); UI.toast(st.liked ? '已加入喜欢' : '已取消喜欢'); }
        else if (btn.matches('[data-p-seek]')) seek(btn, e);
        else if (btn.matches('[data-p-track]')) {
          st.i = Number(btn.getAttribute('data-p-track'));
          st.t = 0; st.playing = true;
          render(true);
        }
      });
      var vol = $('[data-p-vol]', root);
      if (vol) vol.addEventListener('input', function () { st.vol = Number(vol.value); syncVol(vol); });
    });
    var closeBtn = $('[data-player-close]', app);
    if (closeBtn) closeBtn.addEventListener('click', function () { setVariant('none'); });

    function setVariant(v) {
      if (['float', 'bar', 'none'].indexOf(v) < 0) v = 'float';
      variant = v;
      if (floatEl) floatEl.hidden = v !== 'float';
      if (barEl) barEl.hidden = v !== 'bar';
      app.classList.toggle('has-player-bar', v === 'bar');
      $$('[data-player-variant] button', app).forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-variant') === v);
      });
      syncCovers(true);
      render(false);
    }
    $$('[data-player-variant] button', app).forEach(function (b) {
      b.addEventListener('click', function () { setVariant(b.getAttribute('data-variant')); });
    });

    var timer = setInterval(function () {
      if (!st.playing) return;
      st.t += 0.25;
      if (st.t >= cur().duration) { st.i = (st.i + 1) % TRACKS.length; st.t = 0; render(true); return; }
      renderProgress();
    }, 250);

    setVariant('float');
    render(true);

    return {
      setVariant: setVariant,
      destroy: function () { clearInterval(timer); },
      refresh: function () { syncCovers(true); },
      state: function () { return { track: cur().title, playing: st.playing, t: st.t }; }
    };
  }

  /* ==================================================================
     应用壳：视图路由 + 布局切换
     ================================================================== */
  var VIEW_META = {
    overview: ['概览', '工作区状态、样式与音乐播放器一屏总览。'],
    pay: ['收银台', '扫码支付、银行卡、余额与支付成功态。'],
    components: ['组件与样式', '黑白灰与绿色按钮、表单、反馈、数据与导航。']
  };

  function initShell(app, viewInit) {
    var links = $$('[data-view]', app);
    var panels = $$('[data-view-panel]', app);
    var titleEl = $('[data-view-title]', app);
    var subEl = $('[data-view-sub]', app);
    var inited = {};
    var current = 'overview';

    function show(name) {
      if (!VIEW_META[name]) name = 'overview';
      current = name;
      panels.forEach(function (p) { p.hidden = p.getAttribute('data-view-panel') !== name; });
      links.forEach(function (a) {
        var on = a.getAttribute('data-view') === name;
        a.classList.toggle('active', on);
        if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
      if (titleEl) titleEl.textContent = VIEW_META[name][0];
      if (subEl) subEl.textContent = VIEW_META[name][1];
      if (!inited[name] && viewInit && viewInit[name]) {
        inited[name] = true;
        try { viewInit[name](); } catch (e) { if (window.console) console.error(e); }
      }
      window.scrollTo({ top: 0 });
      return name;
    }
    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        show(a.getAttribute('data-view'));
      });
    });
    $$('[data-view-jump]', app).forEach(function (b) {
      b.addEventListener('click', function () { show(b.getAttribute('data-view-jump')); });
    });

    function setLayout(layout) {
      if (layout !== 'top') layout = 'side';
      app.setAttribute('data-layout', layout);
      $$('[data-layout-set]', app).forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-layout-set') === layout);
        b.setAttribute('aria-pressed', b.getAttribute('data-layout-set') === layout ? 'true' : 'false');
      });
      UI.toast(layout === 'top' ? '已切换为顶部导航（上下分栏）' : '已切换为左右分栏（外层无留白、无圆角）');
    }
    $$('[data-layout-set]', app).forEach(function (b) {
      b.addEventListener('click', function () { setLayout(b.getAttribute('data-layout-set')); });
    });

    return {
      show: show,
      setLayout: setLayout,
      current: function () { return current; },
      resetInit: function () { inited = {}; }
    };
  }

  /* ==================================================================
     登录门
     ================================================================== */
  function initLogin(gate, onEnter) {
    if (!gate) return null;
    var busy = false;
    var codeTimer = null, codeLeft = 0;

    function enter(provider) {
      gate.hidden = true;
      onEnter(provider);
    }
    function setBusy(on) {
      busy = on;
      $$('.sso-btn, .sso-phone', gate).forEach(function (b) { b.disabled = on; });
    }

    // 一键登录：手机号 / 微信 / GitHub / Google
    $$('[data-login]', gate).forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (busy) return;
        var kind = btn.getAttribute('data-login');
        var label = { phone: '本机号码', wechat: '微信', github: 'GitHub', google: 'Google' }[kind] || '账号';
        setBusy(true);
        var spinner = '<span class="spin" aria-hidden="true"></span>';
        var restore;
        if (kind === 'phone') {
          var go = btn.querySelector('.sp-go');
          if (go) { restore = go.innerHTML; go.innerHTML = spinner; }
        } else {
          restore = btn.innerHTML;
          btn.innerHTML = spinner + '<span class="sso-label">正在登录…</span>';
        }
        setTimeout(function () {
          if (restore) {
            if (kind === 'phone') { var g2 = btn.querySelector('.sp-go'); if (g2) g2.innerHTML = restore; }
            else btn.innerHTML = restore;
          }
          setBusy(false);
          enter(label);
        }, 900);
      });
    });

    var skip = $('[data-login-skip]', gate);
    if (skip) skip.addEventListener('click', function () { if (!busy) enter(null); });

    // 登录方式 tabs
    var tabs = $('#loginTabs', gate);
    if (tabs && window.UI) {
      UI.tabs(tabs, {
        onChange: function (tab) {
          $$('[data-login-panel]', gate).forEach(function (p) {
            p.hidden = p.getAttribute('data-login-panel') !== tab;
          });
        }
      });
    }

    // 验证码
    var sendBtn = $('[data-login-send]', gate);
    if (sendBtn) {
      sendBtn.addEventListener('click', function () {
        if (codeLeft > 0) return;
        codeLeft = 60;
        sendBtn.disabled = true;
        sendBtn.textContent = codeLeft + 's';
        UI.toast('验证码已发送（演示：任意 6 位）');
        clearInterval(codeTimer);
        codeTimer = setInterval(function () {
          codeLeft--;
          if (codeLeft <= 0) {
            clearInterval(codeTimer); codeLeft = 0;
            sendBtn.disabled = false; sendBtn.textContent = '获取验证码';
          } else sendBtn.textContent = codeLeft + 's';
        }, 1000);
      });
    }

    // 表单校验
    function fail(input) {
      var f = input.closest('.field') || input.parentNode;
      f.classList.add('has-error');
      input.setAttribute('aria-invalid', 'true');
    }
    function clearErr(form) {
      $$('.has-error', form).forEach(function (n) { n.classList.remove('has-error'); });
      $$('[aria-invalid]', form).forEach(function (n) { n.removeAttribute('aria-invalid'); });
    }
    var codeForm = $('[data-login-form="code"]', gate);
    if (codeForm) {
      codeForm.addEventListener('submit', function (e) {
        e.preventDefault();
        clearErr(codeForm);
        var phone = $('[data-login-phone]', codeForm), code = $('[data-login-code]', codeForm);
        var ok = true;
        if (!/^\d{11}$/.test(phone.value.trim())) { fail(phone); ok = false; }
        if (!/^\d{6}$/.test(code.value.trim())) { fail(code); ok = false; }
        if (!ok) { UI.toast('请填写 11 位手机号与 6 位验证码'); return; }
        enter('手机号');
      });
    }
    var pwdForm = $('[data-login-form="pwd"]', gate);
    if (pwdForm) {
      pwdForm.addEventListener('submit', function (e) {
        e.preventDefault();
        clearErr(pwdForm);
        var acc = $('[data-login-acc]', pwdForm), pwd = $('[data-login-pwd]', pwdForm);
        var ok = true;
        if (!acc.value.trim()) { fail(acc); ok = false; }
        if (pwd.value.length < 6) { fail(pwd); ok = false; }
        if (!ok) { UI.toast('请输入账号与至少 6 位密码'); return; }
        enter('账号');
      });
    }

    return { enter: enter };
  }

  /* ==================================================================
     收银台
     ================================================================== */
  function drawQR(canvas, seed) {
    var N = 29, QUIET = 2, size = 200, dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = size * dpr; canvas.height = size * dpr;
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size);
    var total = N + QUIET * 2, cell = size / total;
    var mat = [], res = [];
    for (var r = 0; r < N; r++) {
      mat[r] = []; res[r] = [];
      for (var c = 0; c < N; c++) { mat[r][c] = 0; res[r][c] = false; }
    }
    function reserveBox(r0, c0, n) {
      for (var r = r0; r < r0 + n; r++) for (var c = c0; c < c0 + n; c++) {
        if (r >= 0 && r < N && c >= 0 && c < N) res[r][c] = true;
      }
    }
    function finder(r0, c0) {
      reserveBox(r0 - 1, c0 - 1, 9);
      for (var r = 0; r < 7; r++) for (var c = 0; c < 7; c++) {
        var border = r === 0 || r === 6 || c === 0 || c === 6;
        var core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        mat[r0 + r][c0 + c] = (border || core) ? 1 : 0;
      }
    }
    finder(0, 0); finder(0, N - 7); finder(N - 7, 0);
    // 对齐图案（右下）
    var ar = N - 9, ac = N - 9;
    for (var rr = 0; rr < 5; rr++) for (var cc = 0; cc < 5; cc++) {
      var bd = rr === 0 || rr === 4 || cc === 0 || cc === 4;
      var cr = rr >= 2 && rr <= 2 && cc >= 2 && cc <= 2;
      mat[ar + rr][ac + cc] = (bd || (rr === 2 && cc === 2)) ? 1 : 0;
      res[ar + rr][ac + cc] = true;
    }
    // 时序线
    for (var i = 8; i < N - 8; i++) {
      mat[6][i] = i % 2 === 0 ? 1 : 0; res[6][i] = true;
      mat[i][6] = i % 2 === 0 ? 1 : 0; res[i][6] = true;
    }
    // 数据模块
    var rand = mulberry32((seed || 1) * 7919 + 31);
    for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
      if (res[r2][c2]) continue;
      mat[r2][c2] = rand() > .5 ? 1 : 0;
    }
    // 中央留白（Logo 区）
    var lo = Math.floor(N / 2) - 3;
    for (var r3 = lo; r3 < lo + 7; r3++) for (var c3 = lo; c3 < lo + 7; c3++) {
      mat[r3][c3] = 0; res[r3][c3] = true;
    }
    var pad = cell * 0.09;
    for (var r4 = 0; r4 < N; r4++) for (var c4 = 0; c4 < N; c4++) {
      if (!mat[r4][c4]) continue;
      var x = (c4 + QUIET) * cell + pad, y = (r4 + QUIET) * cell + pad, s = cell - pad * 2;
      ctx.fillStyle = '#141414';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, s, s, cell * 0.22); else ctx.rect(x, y, s, s);
      ctx.fill();
    }
    // 三个定位角内的小高光点
    [[3, 3], [3, N - 4], [N - 4, 3]].forEach(function (pt) {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc((pt[1] + QUIET + 0.5) * cell, (pt[0] + QUIET + 0.5) * cell, cell * 0.16, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function initPay(root) {
    if (!root) return null;
    var qr = $('[data-pay-qr]', root), qrCard = $('[data-pay-qr-card]', root);
    var countEl = $('[data-pay-countdown]', root);
    var qrPanel = $('[data-pay-qr-panel]', root);
    var cardPanel = $('[data-pay-panel="card"]', root);
    var balPanel = $('[data-pay-panel="balance"]', root);
    var successEl = $('[data-pay-success]', root);
    var methodWrap = $('.pay-method', root);
    var expiredEl = $('[data-pay-expired]', root);
    var qrHint = $('[data-pay-qr-hint]', root);
    var brandEl = $('[data-pay-brand]', root);
    var successMethod = $('[data-pay-success-method]', root);
    var NAMES = { wechat: '微信支付', alipay: '支付宝', card: '银行卡', balance: '余额' };
    var st = { method: 'wechat', paid: false, expired: false, left: 900, seed: 8241, timer: null, paying: false };

    function renderTimer() {
      if (!countEl) return;
      countEl.textContent = st.expired ? '已过期' : fmtTime(st.left);
    }
    function draw() { if (qr) drawQR(qr, st.seed); }
    function tick() {
      if (st.paid || st.expired) return;
      st.left--;
      if (st.left <= 0) {
        st.left = 0; st.expired = true;
        renderTimer();
        if (qrCard) qrCard.classList.add('expired');
        if (expiredEl) expiredEl.hidden = false;
        return;
      }
      renderTimer();
    }
    function setMethod(m) {
      st.method = m;
      $$('[data-pay-method]', root).forEach(function (b) {
        var on = b.getAttribute('data-pay-method') === m;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      var isQR = m === 'wechat' || m === 'alipay';
      if (qrPanel) qrPanel.hidden = !isQR;
      if (cardPanel) cardPanel.hidden = m !== 'card';
      if (balPanel) balPanel.hidden = m !== 'balance';
      if (isQR) {
        if (qrHint) qrHint.textContent = m === 'wechat' ? '请使用微信扫一扫，完成支付' : '请使用支付宝扫一扫，完成支付';
        if (brandEl) brandEl.textContent = NAMES[m] + ' · 安全快捷';
      }
    }
    function refresh(silent) {
      st.seed = Math.floor(Math.random() * 9000) + 1000;
      st.left = 900; st.expired = false;
      if (qrCard) qrCard.classList.remove('expired');
      if (expiredEl) expiredEl.hidden = true;
      draw(); renderTimer();
      if (!silent) UI.toast('二维码已刷新');
    }
    function paySuccess() {
      if (st.paid) return;
      st.paid = true;
      if (methodWrap) methodWrap.hidden = true;
      if (successEl) {
        successEl.hidden = false;
        successEl.classList.remove('show');
        void successEl.offsetWidth;
        requestAnimationFrame(function () { successEl.classList.add('show'); });
      }
      if (successMethod) successMethod.textContent = NAMES[st.method] || '在线支付';
      var statusTag = $('[data-pay-status]', root);
      if (statusTag) { statusTag.textContent = '已支付'; statusTag.classList.add('accent'); }
      UI.toast('支付成功');
    }
    function resetPay() {
      st.paid = false; st.paying = false;
      if (methodWrap) methodWrap.hidden = false;
      if (successEl) { successEl.hidden = true; successEl.classList.remove('show'); }
      var statusTag = $('[data-pay-status]', root);
      if (statusTag) { statusTag.textContent = '待支付'; statusTag.classList.remove('accent'); }
      setMethod('wechat');
      refresh(true);
    }
    function loading(btn, on, text) {
      if (!btn) return;
      if (on) {
        btn.disabled = true;
        btn.dataset.label = btn.innerHTML;
        btn.innerHTML = '<span class="spin"></span>' + text;
      } else if (btn.dataset.label) {
        btn.disabled = false;
        btn.innerHTML = btn.dataset.label;
      }
    }

    $$('[data-pay-method]', root).forEach(function (b) {
      b.addEventListener('click', function () { if (!st.paid) setMethod(b.getAttribute('data-pay-method')); });
    });
    $$('[data-pay-refresh]', root).forEach(function (b) { b.addEventListener('click', function () { refresh(); }); });
    var mockBtn = $('[data-pay-mock]', root);
    if (mockBtn) mockBtn.addEventListener('click', function () {
      if (st.expired) { UI.toast('二维码已过期，请先刷新'); return; }
      paySuccess();
    });

    // 银行卡
    var cardNo = $('[data-pay-cardno]', root), exp = $('[data-pay-exp]', root);
    var cvc = $('[data-pay-cvc]', root), holder = $('[data-pay-name]', root);
    if (cardNo) cardNo.addEventListener('input', function () {
      var v = cardNo.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
      cardNo.value = v;
    });
    if (exp) exp.addEventListener('input', function () {
      var v = exp.value.replace(/\D/g, '').slice(0, 4);
      exp.value = v.length > 2 ? v.slice(0, 2) + '/' + v.slice(2) : v;
    });
    if (cvc) cvc.addEventListener('input', function () { cvc.value = cvc.value.replace(/\D/g, '').slice(0, 4); });

    var cardSubmit = $('[data-pay-card-submit]', root);
    if (cardSubmit) cardSubmit.addEventListener('click', function () {
      if (st.paying) return;
      var fields = [cardNo, exp, cvc, holder];
      fields.forEach(function (f) { if (f) (f.closest('.field') || f.parentNode).classList.remove('has-error'); });
      var ok = true;
      function bad(f) { var g = f.closest('.field') || f.parentNode; g.classList.add('has-error'); ok = false; }
      if (!cardNo || cardNo.value.replace(/\D/g, '').length !== 16) bad(cardNo);
      if (!exp || exp.value.length !== 5) bad(exp);
      if (!cvc || cvc.value.length < 3) bad(cvc);
      if (!holder || !holder.value.trim()) bad(holder);
      if (!ok) { UI.toast('请检查银行卡信息'); return; }
      st.paying = true;
      loading(cardSubmit, true, '支付处理中…');
      setTimeout(function () { st.paying = false; loading(cardSubmit, false); paySuccess(); }, 1200);
    });

    // 余额
    var balSubmit = $('[data-pay-balance-submit]', root);
    if (balSubmit) balSubmit.addEventListener('click', function () {
      if (st.paying) return;
      st.paying = true;
      loading(balSubmit, true, '支付处理中…');
      setTimeout(function () { st.paying = false; loading(balSubmit, false); paySuccess(); }, 900);
    });

    var orderBtn = $('[data-pay-order]', root);
    if (orderBtn) orderBtn.addEventListener('click', function () { UI.toast('订单 AT-20261215-0842 已打开'); });
    var againBtn = $('[data-pay-again]', root);
    if (againBtn) againBtn.addEventListener('click', function () { resetPay(); UI.toast('已创建新的一笔支付'); });

    st.timer = setInterval(tick, 1000);
    draw();
    renderTimer();
    setMethod('wechat');

    return { reset: resetPay, state: function () { return { method: st.method, paid: st.paid, left: st.left }; } };
  }

  /* ==================================================================
     概览
     ================================================================== */
  function initOverview(root) {
    if (!root) return null;
    if (window.Advanced) Advanced.init(root);
    if (window.StatusBar) StatusBar.init(root);
    var labels = [], orders = [], refunds = [];
    var base = new Date(2026, 11, 15);
    for (var i = 29; i >= 0; i--) {
      var d = new Date(base.getTime() - i * 86400e3);
      labels.push((d.getMonth() + 1) + '/' + d.getDate());
      var x = 29 - i;
      orders.push(70 + Math.round((Math.sin(x * 0.55) * 0.5 + 0.5) * 80 + ((x * 37) % 19)));
      refunds.push(3 + ((x * 13) % 11));
    }
    var charts = [];
    var lineCanvas = $('#v3Chart', root);
    if (lineCanvas) {
      charts.push(Advanced.chart.line(lineCanvas, {
        labels: labels,
        series: [{ name: '订单', data: orders }, { name: '退款', data: refunds }],
        format: function (v) { return Math.round(v) + ' 笔'; },
        animate: false
      }));
    }
    var replayBtns = $$('[data-v3-replay]', root);
    replayBtns.forEach(function (b) {
      b.addEventListener('click', function () { charts.forEach(function (c) { c.replay(); }); UI.toast('动画已重播'); });
    });
    if ('IntersectionObserver' in window) {
      var seen = new WeakSet();
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting && !seen.has(en.target)) {
            seen.add(en.target);
            charts.forEach(function (c) { c.replay(); });
          }
        });
      }, { threshold: 0.2 });
      io.observe(lineCanvas);
    } else {
      charts.forEach(function (c) { c.replay(); });
    }
    return { charts: charts };
  }

  /* ==================================================================
     组件与样式
     ================================================================== */
  function initComponents(root) {
    if (!root) return null;
    if (window.Advanced) Advanced.init(root);
    var sel = $('#v3Sel', root);
    if (sel && window.UI) UI.select(sel, {
      value: 'ops', placeholder: '选择角色',
      options: [
        { value: 'admin', label: '管理员', sub: '全部权限' },
        { value: 'ops', label: '运营', sub: '订单与用户' },
        { value: 'viewer', label: '只读', sub: '仅查看' }
      ],
      onChange: function (v) { UI.toast('角色：' + v); }
    });
    var selMulti = $('#v3SelMulti', root);
    if (selMulti && window.UI) UI.select(selMulti, {
      multiple: true, value: ['orders', 'users'], placeholder: '选择模块',
      options: [
        { value: 'orders', label: '订单' }, { value: 'users', label: '用户' },
        { value: 'billing', label: '账单' }, { value: 'agents', label: '智能体' }
      ],
      onChange: function (v) { UI.toast('已选 ' + v.length + ' 项'); }
    });
    var tabs = $('#v3CompTabs', root);
    if (tabs && window.UI) UI.tabs(tabs, {});
    $$('[data-demo]', root).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var kind = btn.getAttribute('data-demo');
        if (kind === 'toast') UI.toast('已保存更改');
        else if (kind === 'modal') {
          UI.modal({
            title: '邀请成员', desc: '邀请将通过邮件发送。',
            body: '<div class="field"><label for="v3InviteName">姓名</label><input id="v3InviteName" type="text" placeholder="例如 林知远"></div>' +
              '<div class="field"><label for="v3InviteMail">邮箱</label><input id="v3InviteMail" type="email" placeholder="name@company.com"></div>',
            actions: [
              { label: '取消', variant: 'secondary', size: 'sm', onClick: UI.closeModal },
              { label: '发送邀请', size: 'sm', onClick: function () { UI.closeModal(); UI.toast('邀请已发送'); } }
            ]
          });
        } else if (kind === 'confirm') {
          UI.confirm({ title: '删除成员', danger: true, okText: '删除', message: '删除后会话立即失效，操作记录会保留。确定继续？' })
            .then(function (ok) { if (ok) UI.toast('已删除'); });
        } else if (kind === 'drawer') {
          UI.drawer({
            title: '成员详情', desc: '查看资料与最近活动', size: 'md',
            body: '<div class="kv"><span class="k">姓名</span><span class="v">林知远</span><span class="k">邮箱</span><span class="v mono">lin@atlas.example</span>' +
              '<span class="k">角色</span><span class="v">管理员</span><span class="k">状态</span><span class="v"><span class="status-inline"><span class="status-dot ok"></span>正常</span></span></div>' +
              '<div class="notice ok" style="margin-top:14px"><b>会话活跃</b><span>最近一次登录：今天 15:42。</span></div>',
            footer: '<button class="btn secondary sm" type="button" data-drawer-close>关闭</button><button class="btn sm" type="button" data-drawer-close>编辑</button>'
          });
        } else if (kind === 'popover') {
          Advanced.popover(btn, {
            html: '<div class="po-head"><b>下拉窗</b><span>popover</span></div>' +
              '<div class="popover-menu">' +
                '<button class="po-row po-item" type="button">导出为 CSV</button>' +
                '<button class="po-row po-item" type="button">复制摘要</button>' +
                '<button class="po-row po-item" type="button">打印</button>' +
              '</div>',
            align: 'left',
            onMount: function (el) {
              $$('.po-row', el).forEach(function (r) {
                r.addEventListener('click', function () { Advanced.closePopover(); UI.toast(r.textContent.trim()); });
              });
            }
          });
        }
      });
    });
    var consoleEl = $('#v3Console', root);
    if (consoleEl && window.Advanced) {
      Advanced.console(consoleEl, { title: 'atlas@node-01', prompt: '~ $', speed: 1500 });
    }
    // 图表
    var charts = [];
    var bars = $('#v3Bars', root);
    if (bars && window.Advanced) {
      charts.push(Advanced.chart.bars(bars, {
        labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
        data: [420, 380, 510, 640, 590, 720, 480],
        name: '请求', format: function (v) { return v + ' 次'; }, animate: false
      }));
    }
    var donut = $('#v3Donut', root);
    if (donut && window.Advanced) {
      charts.push(Advanced.chart.donut(donut, {
        value: 0.68, label: '目标完成', format: function (v) { return Math.round(v * 100) + '%'; }, animate: false
      }));
    }
    function replay() { charts.forEach(function (c) { c.replay(); }); }
    $$('[data-v3-replay]', root).forEach(function (b) { b.addEventListener('click', function () { replay(); UI.toast('动画已重播'); }); });
    if (charts.length) {
      if ('IntersectionObserver' in window) {
        var seen = new WeakSet();
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting && !seen.has(en.target)) { seen.add(en.target); replay(); }
          });
        }, { threshold: 0.2 });
        [bars, donut].forEach(function (c) { if (c) io.observe(c); });
      } else replay();
    }
    return { charts: charts };
  }

  return {
    music: initMusic,
    shell: initShell,
    login: initLogin,
    pay: initPay,
    overview: initOverview,
    components: initComponents,
    drawCover: drawCover,
    drawQR: drawQR
  };
})();
