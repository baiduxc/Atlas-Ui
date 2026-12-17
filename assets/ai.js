/* ==========================================================================
   Atlas UI · AI 工作台行为层
   AI.chat(root, opts)          对话（Markdown / 流式 / 重新生成 / 复制）
   AI.md(text)                  轻量 Markdown
   AI.typewriter(el, text, o)   打字机
   AI.studio(root)              生成画布（图片 / 视频）
   AI.art.paint(canvas, o)      程序化生成图像（无外部资源）
   AI.art.video(canvas, o)      程序化生成动态预览
   依赖：icons.js、ui.js、advanced.js（可选）
   ========================================================================== */
'use strict';

var AI = (function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function icon(name, cls) { return (window.svgOf ? svgOf(name, cls || '') : ''); }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); resolve(); } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function nowTime() { var d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }

  /* ------------------------------------------------------------------
     轻量 Markdown
     ------------------------------------------------------------------ */
  function md(text) {
    var src = String(text == null ? '' : text);
    var blocks = [];
    src = src.replace(/```(\w*)\n([\s\S]*?)```/g, function (_, lang, code) {
      var i = blocks.length;
      blocks.push(
        '<pre class="has-copy"><span class="pre-lang">' + esc(lang || 'code') + '</span>' +
        '<button class="pre-copy" type="button" data-copy-code aria-label="复制代码">' + icon('copy') + '</button>' +
        '<code>' + esc(code.replace(/\n$/, '')) + '</code></pre>'
      );
      return '\u0000BLOCK' + i + '\u0000';
    });
    src = esc(src);
    src = src.replace(/`([^`\n]+)`/g, '<code>$1</code>');
    src = src.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
    src = src.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

    var lines = src.split('\n');
    var out = [];
    var list = null;
    function closeList() { if (list) { out.push('</' + list + '>'); list = null; } }
    lines.forEach(function (line) {
      var t = line.trim();
      var bullet = /^[-*]\s+(.*)$/.exec(t);
      var num = /^\d+[.)]\s+(.*)$/.exec(t);
      if (bullet || num) {
        var want = bullet ? 'ul' : 'ol';
        if (list !== want) { closeList(); out.push('<' + want + '>'); list = want; }
        out.push('<li>' + (bullet ? bullet[1] : num[1]) + '</li>');
        return;
      }
      if (/^\u0000BLOCK\d+\u0000$/.test(t)) { closeList(); out.push(t); return; }
      if (t === '---') { closeList(); out.push('<hr>'); return; }
      if (!t) { closeList(); return; }
      closeList();
      out.push('<p>' + t + '</p>');
    });
    closeList();
    var html = out.join('');
    html = html.replace(/\u0000BLOCK(\d+)\u0000/g, function (_, i) { return blocks[Number(i)]; });
    return html;
  }

  /* ------------------------------------------------------------------
     打字机
     ------------------------------------------------------------------ */
  function typewriter(el, text, opts) {
    opts = opts || {};
    var i = 0, stopped = false, timer = null, finished = false;
    var caret = '<span class="stream-caret"></span>';
    var chunk = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? text.length : (opts.chunk || 4);
    var speed = opts.speed || 18;
    el.innerHTML = '';
    function finish(partial) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      var body = partial ? text.slice(0, i) : text;
      el.innerHTML = md(body);
      if (opts.onDone) opts.onDone(!!partial, body);
    }
    function step() {
      if (stopped) return;
      i = Math.min(text.length, i + chunk);
      el.innerHTML = md(text.slice(0, i)) + (i < text.length ? caret : '');
      if (i >= text.length) { finish(false); return; }
      timer = setTimeout(step, speed);
    }
    step();
    return {
      stop: function () { stopped = true; finish(true); },
      get stopped() { return stopped; }
    };
  }

  /* ------------------------------------------------------------------
     对话
     ------------------------------------------------------------------ */
  function chat(root, opts) {
    opts = opts || {};
    var log = $('[data-chat-log]', root);
    if (!log) return null;
    var input = $('[data-chat-input]', root);
    var sendBtn = $('[data-chat-send]', root);
    var clearBtn = $('[data-chat-clear]', root);
    var modelLabel = $('[data-chat-model-label]', root);
    var model = opts.model || 'deepseek-chat';
    var messages = (opts.messages || []).slice();
    var replies = opts.replies || [];
    var replyIndex = 0;
    var streaming = null;
    var busy = false;

    var chooser = $('[data-chat-model]', root);
    var picker = $('[data-chat-files]', root);
    var attach = $('[data-chat-attach]', root);
    var tray = $('[data-chat-tray]', root);
    var composer = $('.chat-compose', root);
    var files = [];
    function setModel(name) {
      model = name;
      if (modelLabel) modelLabel.textContent = name;
      if (chooser) {
        if (!Array.from(chooser.options).some(o => o.value === name)) chooser.add(new Option(name, name));
        chooser.value = name;
      }
    }
    if (chooser) {
      (opts.models || []).forEach(name => chooser.add(new Option(name, name)));
      setModel(model);
      chooser.onchange = () => setModel(chooser.value);
    }
    function chips(node, items, removable) {
      if (!node) return;
      node.replaceChildren();
      items.forEach((file, index) => {
        const chip = document.createElement(removable ? 'button' : 'span');
        chip.className = 'compose-file';
        chip.innerHTML = icon('file') + '<span>' + esc(file.name) + '</span>' + (removable ? icon('x') : '');
        chip.title = file.name + ' · ' + UI.fmtSize(file.size);
        if (removable) {
          chip.type = 'button';
          chip.setAttribute('aria-label', '移除 ' + file.name);
          chip.onclick = () => { files.splice(index, 1); chips(tray, files, true); };
        }
        node.append(chip);
      });
    }
    if (attach && picker) {
      attach.onclick = () => picker.click();
      picker.onchange = () => {
        files.push(...picker.files);
        picker.value = '';
        chips(tray, files, true);
      };
    }
    if (composer && root.classList.contains('at-chat')) {
      var resize = new ResizeObserver(() => {
        const follow = log.scrollHeight - log.scrollTop - log.clientHeight < 90;
        log.style.setProperty('--compose-height', composer.offsetHeight + 'px');
        if (follow) scrollDown(true);
      });
      resize.observe(composer);
    }

    function scrollDown(force) {
      var near = log.scrollHeight - log.scrollTop - log.clientHeight < 120;
      if (force || near) log.scrollTop = log.scrollHeight;
    }
    function thinkHTML(m) {
      if (!m.thinking) return '';
      return '<details class="think"><summary>' + icon('sparkle') + '思考 ' + esc(m.thinkTime || '6s') +
        '</summary><div class="think-body">' + esc(m.thinking) + '</div></details>';
    }
    function actionsHTML() {
      return '<div class="msg-actions">' +
        '<button type="button" data-act="copy" title="复制" aria-label="复制">' + icon('copy') + '</button>' +
        '<button type="button" data-act="regen" title="重新生成" aria-label="重新生成">' + icon('refresh') + '</button>' +
        '<span class="sep"></span>' +
        '<button type="button" data-act="up" title="有帮助" aria-label="有帮助">' + icon('thumbsUp') + '</button>' +
        '<button type="button" data-act="down" title="没帮助" aria-label="没帮助">' + icon('thumbsDown') + '</button>' +
        '</div>';
    }
    function renderMsg(m, idx) {
      var wrap = document.createElement('div');
      wrap.dataset.idx = String(idx);
      if (m.role === 'user') {
        wrap.className = 'msg user';
        wrap.innerHTML = '<div class="msg-body">' + md(m.text || '') + '</div>';
        if (m.files?.length) {
          const tray = document.createElement('div');
          tray.className = 'compose-files';
          chips(tray, m.files, false);
          wrap.firstChild.append(tray);
        }
      } else {
        wrap.className = 'msg ai';
        wrap.innerHTML = '<span class="msg-avatar" aria-hidden="true">A</span>' +
          '<div class="msg-main">' +
            '<div class="msg-head"><b>Atlas</b><span class="mm">' + esc(m.model || model) + '</span>' +
              '<span style="margin-left:auto;font-size:10px;color:var(--color-text-tertiary);font-family:var(--font-mono)">' + esc(m.time || '') + '</span></div>' +
            thinkHTML(m) +
            '<div class="msg-body md">' + (m.html || md(m.text || '')) + '</div>' +
            actionsHTML() +
          '</div>';
      }
      return wrap;
    }
    function renderAll() {
      log.innerHTML = messages.length ? '' : (opts.emptyHTML || '');
      messages.forEach(function (m, i) { log.appendChild(renderMsg(m, i)); });
    }

    function appendMessage(m) {
      messages.push(m);
      var el = renderMsg(m, messages.length - 1);
      log.appendChild(el);
      scrollDown(true);
      return el;
    }

    function setBusy(on) {
      busy = on;
      if (sendBtn) {
        sendBtn.classList.toggle('stop', on);
        sendBtn.innerHTML = icon(on ? 'stop' : 'send');
        sendBtn.setAttribute('aria-label', on ? '停止生成' : '发送');
      }
      if (input) input.disabled = on;
    }

    function nextReply(text, attachments) {
      var r;
      if (typeof opts.reply === 'function') r = opts.reply(text, replyIndex, {model, files: attachments.slice()});
      else if (replies.length) r = replies[replyIndex % replies.length];
      else r = { text: '收到。这是演示环境的模拟回复。' };
      replyIndex++;
      if (typeof r === 'string') r = { text: r };
      var textout = r.text || '';
      if (typeof opts.replyText === 'function') textout = opts.replyText(text, r);
      return { text: textout, thinking: r.thinking, thinkTime: r.thinkTime };
    }

    function streamReply(question, el, attachments = []) {
      var r = nextReply(question, attachments);
      var main = $('.msg-main', el);
      var head = $('.msg-head .mm', el);
      if (head) head.textContent = model;
      var body = $('.msg-body', main);
      var actions = $('.msg-actions', main);
      if (actions) actions.style.display = 'none';
      // 思考块
      if (r.thinking) {
        var d = document.createElement('details');
        d.className = 'think';
        d.innerHTML = '<summary>' + icon('sparkle') + '思考 ' + esc(r.thinkTime || '6s') +
          '</summary><div class="think-body">' + esc(r.thinking) + '</div>';
        main.insertBefore(d, body);
        var t0 = setTimeout(function () { d.open = true; }, 260);
      }
      var tw = typewriter(body, r.text, {
        speed: 16, chunk: 4,
        onDone: function (partial, output) {
          setBusy(false);
          if (actions) actions.style.display = '';
          messages[messages.length - 1].text = output;
          scrollDown();
          if (opts.onReplyDone) opts.onReplyDone(r);
        }
      });
      streaming = tw;
      scrollDown();
    }

    function send() {
      if (busy) { if (streaming) streaming.stop(); return; }
      if (!input) return;
      var text = input.value.trim();
      if (!text && !files.length) return;
      const attachments = files.splice(0);
      chips(tray, files, true);
      if (!messages.length) log.replaceChildren();
      input.value = '';
      autoGrow();
      appendMessage({ role: 'user', text: text, files: attachments, time: nowTime() });
      var aiEl = appendMessage({ role: 'ai', text: '', time: nowTime(), model: model });
      setBusy(true);
      streamReply(text, aiEl, attachments);
    }

    function autoGrow() {
      if (!input) return;
      input.style.height = 'auto';
      input.style.height = Math.min(150, input.scrollHeight) + 'px';
    }

    function regenerate() {
      if (busy) return;
      var lastUser = null;
      for (var i = messages.length - 1; i >= 0; i--) if (messages[i].role === 'user') { lastUser = messages[i]; break; }
      if (!lastUser) return;
      var lastAi = null;
      for (var j = messages.length - 1; j >= 0; j--) if (messages[j].role === 'ai') { lastAi = j; break; }
      if (lastAi != null) {
        messages.splice(lastAi, 1);
        var nodes = $$('.msg.ai', log);
        if (nodes.length) nodes[nodes.length - 1].remove();
        log.querySelectorAll('.msg[data-idx]').forEach(function (n, k) { n.dataset.idx = String(k); });
      }
      var aiEl = appendMessage({ role: 'ai', text: '', time: nowTime(), model: model });
      setBusy(true);
      streamReply(lastUser.text, aiEl, lastUser.files);
    }

    if (sendBtn) sendBtn.addEventListener('click', send);
    if (input) {
      input.addEventListener('input', autoGrow);
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); }
      });
    }
    function resetChat(silent) {
      if (streaming) streaming.stop();
      streaming = null;
      setBusy(false);
      files = [];
      chips(tray, files, true);
      if (input) { input.value = ''; autoGrow(); }
      messages = [];
      replyIndex = 0;
      log.innerHTML = opts.emptyHTML || '';
      if (!silent) UI.toast('会话已清空');
    }
    if (clearBtn) clearBtn.addEventListener('click', function () { resetChat(false); });
    log.addEventListener('click', function (e) {
      const prompt = e.target.closest('[data-chat-prompt]');
      if (prompt && input && !busy) {
        input.value = prompt.dataset.chatPrompt;
        if (prompt.dataset.model) setModel(prompt.dataset.model);
        autoGrow();
        input.focus();
        return;
      }
      var copyBtn = e.target.closest('[data-copy-code]');
      if (copyBtn) {
        var code = copyBtn.parentNode.querySelector('code');
        if (code) copyText(code.textContent).then(function () { UI.toast('代码已复制'); });
        return;
      }
      var btn = e.target.closest('.msg-actions [data-act]');
      if (btn) {
        var act = btn.getAttribute('data-act');
        var msgEl = btn.closest('.msg.ai');
        var idx = msgEl ? Number(msgEl.dataset.idx) : -1;
        var m = idx >= 0 ? messages[idx] : null;
        if (act === 'copy' && m) copyText(m.text || '').then(function () { UI.toast('回复已复制'); });
        else if (act === 'regen') regenerate();
        else if (act === 'up' || act === 'down') {
          btn.style.color = act === 'up' ? 'var(--color-accent)' : 'var(--color-error)';
          UI.toast(act === 'up' ? '已记录：有帮助' : '已记录：需改进');
        }
        return;
      }
    });
    if (modelLabel) modelLabel.textContent = model;

    renderAll();
    if (opts.welcomeAuto) {
      var wEl = appendMessage({ role: 'ai', text: '', time: nowTime(), model: model });
      streamReply('', wEl);
    }

    return {
      send: send,
      append: appendMessage,
      regenerate: regenerate,
      reset: resetChat,
      setModel: setModel,
      destroy: function () { if (resize) resize.disconnect(); if (streaming) streaming.stop(); root.replaceChildren(); },
      messages: function () { return messages.slice(); },
      root: root
    };
  }

  /* ------------------------------------------------------------------
     程序化图像
     ------------------------------------------------------------------ */
  var PALETTES = {
    photo: ['#eef1ed', '#d7e0d9', '#9dbba9', '#5f7f6f', '#d8c9b2'],
    render: ['#eef2f5', '#d2dde3', '#97aebc', '#5c7486', '#d6cdc1'],
    illustration: ['#f1f3ec', '#d3e0d5', '#8dbfa4', '#4e7d64', '#dfc9a8'],
    minimal: ['#f4f4f1', '#e4e6e1', '#c6ccc5', '#9aa39a', '#cfc3ad']
  };
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.max(0, Math.min(255, (n >> 16) + amt));
    var g = Math.max(0, Math.min(255, (n >> 8 & 255) + amt));
    var b = Math.max(0, Math.min(255, (n & 255) + amt));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  function grain(ctx, w, h, rand, count, alpha) {
    for (var i = 0; i < count; i++) {
      var v = rand() > .5 ? 255 : 0;
      ctx.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + (alpha || .05) + ')';
      ctx.fillRect(rand() * w, rand() * h, 1, 1);
    }
  }
  function paint(canvas, opts) {
    opts = opts || {};
    var dpr = opts.dpr || Math.min(2, window.devicePixelRatio || 1);
    var w = opts.w || canvas.clientWidth || 480;
    var h = opts.h || canvas.clientHeight || 480;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var rand = mulberry32((opts.seed || 1) >>> 0);
    var style = opts.style || 'photo';
    var pal = PALETTES[style] || PALETTES.photo;

    if (style === 'render') {
      var g0 = ctx.createLinearGradient(0, 0, w, h);
      g0.addColorStop(0, pal[1]); g0.addColorStop(1, pal[3]);
      ctx.fillStyle = g0; ctx.fillRect(0, 0, w, h);
      // 地面反光
      var gy = h * .62;
      var gp = ctx.createLinearGradient(0, gy, 0, h);
      gp.addColorStop(0, 'rgba(255,255,255,.22)'); gp.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gp; ctx.fillRect(0, gy, w, h - gy);
      // 三个玻璃球
      for (var s = 0; s < 3; s++) {
        var r = (0.14 + rand() * 0.12) * Math.min(w, h);
        var cx = w * (0.26 + s * 0.24 + (rand() - .5) * .06);
        var cy = h * (0.42 + (rand() - .5) * .12);
        var rad = ctx.createRadialGradient(cx - r * .35, cy - r * .4, r * .1, cx, cy, r);
        rad.addColorStop(0, 'rgba(255,255,255,.92)');
        rad.addColorStop(.35, pal[0]);
        rad.addColorStop(.8, pal[2]);
        rad.addColorStop(1, pal[3]);
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = rad; ctx.fill();
        ctx.beginPath(); ctx.arc(cx, cy + r * .04, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.stroke();
        // 投影
        ctx.beginPath();
        ctx.ellipse(cx + r * .12, cy + r * .92, r * .75, r * .16, 0.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(20,30,36,.16)'; ctx.fill();
      }
      grain(ctx, w, h, rand, 500, .035);
    } else if (style === 'illustration') {
      ctx.fillStyle = pal[0]; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = pal[1];
      ctx.beginPath(); ctx.arc(w * .22, h * .24, w * .36, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pal[3];
      ctx.beginPath(); ctx.arc(w * .8, h * .72, w * .4, 0, Math.PI * 2); ctx.fill();
      // 山丘
      ctx.fillStyle = pal[2];
      ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, h * .7);
      ctx.bezierCurveTo(w * .25, h * .5, w * .5, h * .84, w * .75, h * .66);
      ctx.bezierCurveTo(w * .86, h * .6, w * .95, h * .64, w, h * .66);
      ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
      // 太阳
      ctx.fillStyle = pal[4];
      ctx.beginPath(); ctx.arc(w * .7, h * .25, w * .1, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(30,40,34,.28)';
      ctx.lineWidth = Math.max(1, w * .0025);
      ctx.beginPath(); ctx.arc(w * .7, h * .25, w * .16, Math.PI * .15, Math.PI * .85); ctx.stroke();
      // 星点
      for (var i = 0; i < 14; i++) {
        var sx = rand() * w, sy = rand() * h * .5, sr = Math.max(1.2, w * .004);
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
      }
      grain(ctx, w, h, rand, 260, .03);
    } else if (style === 'minimal') {
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, pal[0]); bg.addColorStop(1, pal[1]);
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = pal[2];
      ctx.beginPath(); ctx.arc(w * .5, h * .44, Math.min(w, h) * .27, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pal[4];
      ctx.beginPath(); ctx.arc(w * .5, h * .44, Math.min(w, h) * .1, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(40,46,42,.3)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(w * .12, h * .7); ctx.lineTo(w * .88, h * .7); ctx.stroke();
      ctx.beginPath(); ctx.arc(w * .5, h * .44, Math.min(w, h) * .35, Math.PI * .1, Math.PI * .9); ctx.stroke();
      grain(ctx, w, h, rand, 300, .025);
    } else {
      // photo：雾中光源 + 三层远山 + 颗粒
      var sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, pal[0]); sky.addColorStop(.5, pal[1]); sky.addColorStop(1, pal[2]);
      ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
      var sx = w * (0.3 + rand() * 0.4), sy = h * (0.2 + rand() * 0.16);
      var sr = Math.min(w, h) * (0.09 + rand() * 0.05);
      var glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 3.2);
      glow.addColorStop(0, 'rgba(255,255,255,.9)');
      glow.addColorStop(.28, 'rgba(255,255,255,.4)');
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sx, sy, sr * 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.78)'; ctx.fill();
      for (var layer = 0; layer < 3; layer++) {
        var baseY = h * (0.48 + layer * 0.16);
        var amp = h * (0.1 + rand() * 0.05);
        var phase = rand() * 6.28;
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(0, baseY - amp * .4);
        for (var x = 0; x <= w; x += Math.max(2, w / 60)) {
          var tt = x / w * Math.PI * 2;
          var yy = baseY - Math.sin(tt * .75 + phase + layer * .9) * amp
                           - Math.sin(tt * 1.9 + layer) * amp * .28;
          ctx.lineTo(x, yy);
        }
        ctx.lineTo(w, h); ctx.closePath();
        var col = layer === 0 ? pal[2] : layer === 1 ? pal[3] : pal[4];
        var hill = ctx.createLinearGradient(0, baseY - amp, 0, baseY + amp * 2.4);
        hill.addColorStop(0, col + 'e8');
        hill.addColorStop(1, shade(col, -28) + 'f5');
        ctx.fillStyle = hill; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,' + (0.2 - layer * 0.05) + ')';
        ctx.fillRect(0, baseY + 1, w, h * .05);
      }
      grain(ctx, w, h, rand, 900, .05);
      var vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .3, w / 2, h / 2, Math.max(w, h) * .72);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(16,22,18,.22)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
    }
    if (opts.overlay !== false) {
      ctx.fillStyle = 'rgba(255,255,255,.05)';
      ctx.fillRect(0, 0, w, h);
    }
    return { w: w, h: h };
  }

  /* 视频：移动的柔光色块 */
  function drawVideoFrame(ctx, w, h, seed, t, duration) {
    var pal = ['#eef2ec', '#d3e2d6', '#9ac0ab', '#638475', '#dbcbb4'];
    var p = (t % duration) / duration;
    var bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, pal[1]); bg.addColorStop(1, pal[3]);
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    var blobs = [
      { x: .26, y: .4, r: .34, col: pal[0], sp: .7 },
      { x: .72, y: .58, r: .40, col: pal[2], sp: 1.1 },
      { x: .48, y: .72, r: .26, col: pal[4], sp: .9 }
    ];
    blobs.forEach(function (b, i) {
      var ang = (p * Math.PI * 2 + i * 1.7) * b.sp;
      var cx = w * (b.x + Math.sin(ang) * .08);
      var cy = h * (b.y + Math.cos(ang * .8) * .07);
      var r = Math.min(w, h) * b.r;
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, b.col + 'd9');
      g.addColorStop(.55, b.col + '66');
      g.addColorStop(1, b.col + '00');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    });
    // 光束
    ctx.save();
    ctx.translate(w * .5, h * .5);
    ctx.rotate(-.28 + Math.sin(p * Math.PI * 2) * .05);
    var beam = ctx.createLinearGradient(0, -h, 0, h);
    beam.addColorStop(0, 'rgba(255,255,255,0)');
    beam.addColorStop(.5, 'rgba(255,255,255,.16)');
    beam.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = beam;
    ctx.fillRect(-w * .12, -h, w * .24, h * 2);
    ctx.restore();
    ctx.fillStyle = 'rgba(10,14,12,.06)';
    ctx.fillRect(0, 0, w, h);
  }
  function video(canvas, opts) {
    opts = opts || {};
    var dpr = opts.dpr || Math.min(2, window.devicePixelRatio || 1);
    var w = opts.w || canvas.clientWidth || 640;
    var h = opts.h || canvas.clientHeight || 360;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var duration = opts.duration || 4;
    var t = 0, playing = !window.matchMedia('(prefers-reduced-motion: reduce)').matches, rafId = null, last = performance.now();
    function paintAt(time) { drawVideoFrame(ctx, w, h, opts.seed || 1, time, duration); if (opts.onTick) opts.onTick(time, duration); }
    function loop(now) {
      var dt = Math.min(.1, (now - last) / 1000); last = now;
      if (playing && canvas.getClientRects().length) { t = (t + dt) % duration; paintAt(t); }
      rafId = requestAnimationFrame(loop);
    }
    paintAt(0);
    rafId = requestAnimationFrame(loop);
    return {
      play: function () { playing = true; last = performance.now(); },
      pause: function () { playing = false; },
      toggle: function () { playing ? this.pause() : this.play(); return playing; },
      seek: function (time) { t = Math.max(0, Math.min(duration, time)); paintAt(t); },
      get playing() { return playing; },
      get time() { return t; },
      duration: duration,
      destroy: function () { cancelAnimationFrame(rafId); }
    };
  }

  /* ------------------------------------------------------------------
     生成画布
     ------------------------------------------------------------------ */
  function studio(root, opts) {
    opts = opts || {};
    if (!root) return null;
    var mode = 'image';
    var ratio = 1;
    var style = 'photo';
    var count = 4;
    var duration = 4;
    var generating = false;

    var grid = $('[data-studio-grid]', root);
    var progress = $('[data-studio-progress]', root);
    var bar = $('.gp-bar i', root);
    var gpTitle = $('.gp-title', root);
    var gpSub = $('.gp-sub', root);
    var gpSteps = $$('.gp-steps span', root);
    var prompt = $('[data-studio-prompt]', root);
    var seedInput = $('[data-studio-seed]', root);
    var meta = $('[data-studio-meta]', root);
    var historyWrap = $('[data-studio-history]', root);
    var genBtn = $('[data-studio-generate]', root);
    var history = [];

    function currentSeed() {
      var v = seedInput ? parseInt(seedInput.value, 10) : NaN;
      return isFinite(v) && v > 0 ? v : Math.floor(Math.random() * 9e5);
    }
    function ratioValue() { return ratio; }
    function pixels(aspect) {
      var sizes = { '1': [1024, 1024], '1.3333333333333333': [1152, 864], '1.7777777777777777': [1280, 720], '0.5625': [720, 1280] };
      return sizes[String(aspect)] || [1024, 1024];
    }
    function label() {
      if (mode === 'video') return '768 × 432 · ' + duration + 's';
      var sz = pixels(ratio);
      return sz[0] + ' × ' + sz[1];
    }
    function updateMeta() { if (meta) meta.textContent = label(); }

    function setMode(next) {
      if (generating) return;
      mode = next;
      $$('[data-studio-mode] button', root).forEach(function (b) { b.classList.toggle('active', b.dataset.mode === mode); });
      $$('.only-image', root).forEach(function (n) { n.hidden = mode !== 'image'; });
      $$('.only-video', root).forEach(function (n) { n.hidden = mode !== 'video'; });
      if (genBtn) genBtn.innerHTML = icon('sparkle') + (mode === 'video' ? '生成视频' : '生成图片');
      updateMeta();
      renderHistory();
    }

    function buildTile(seed, index, isVideo) {
      var tile = document.createElement('div');
      tile.className = 'gen-tile enter' + (isVideo ? ' video' : '');
      tile.style.setProperty('--ar', isVideo ? '16 / 9' : String(ratioValue()));
      var canvas = document.createElement('canvas');
      tile.appendChild(canvas);
      if (isVideo) {
        var ctrl = document.createElement('div');
        ctrl.className = 'video-controls';
        ctrl.innerHTML = '<button type="button" class="play-btn" aria-label="播放">' + icon('pause') + '</button>' +
          '<span class="time">00:00</span>' +
          '<span class="scrub"><i></i></span>';
        tile.appendChild(ctrl);
      } else {
        var acts = document.createElement('div');
        acts.className = 'gen-actions';
        acts.innerHTML =
          '<button type="button" data-tile-act="zoom" title="放大" aria-label="放大">' + icon('maximize') + '</button>' +
          '<button type="button" data-tile-act="download" title="下载" aria-label="下载">' + icon('download') + '</button>' +
          '<button type="button" data-tile-act="reuse" title="复用提示词" aria-label="复用提示词">' + icon('refresh') + '</button>' +
          '<button type="button" data-tile-act="delete" title="删除" aria-label="删除">' + icon('trash') + '</button>';
        tile.appendChild(acts);
      }
      var m = document.createElement('div');
      m.className = 'gen-meta';
      m.textContent = label() + ' · seed ' + seed;
      tile.appendChild(m);
      tile.dataset.ratio = String(ratio);
      tile.dataset.seed = String(seed);
      tile.dataset.style = style;
      tile.dataset.index = String(index);
      tile.dataset.prompt = prompt ? prompt.value : '';
      return { el: tile, canvas: canvas };
    }

    function bindTile(t) {
      t.el.addEventListener('click', function (e) {
        var act = e.target.closest('[data-tile-act]');
        if (!act) return;
        var kind = act.getAttribute('data-tile-act');
        if (kind === 'zoom') tileZoom(t.el);
        if (kind === 'download') {
          downloadSeed(Number(t.el.dataset.seed), t.el.dataset.style, Number(t.el.dataset.ratio));
          UI.toast('已开始下载');
        }
        if (kind === 'reuse') {
          if (prompt) { prompt.value = t.el.dataset.prompt || prompt.value; prompt.focus(); }
          UI.toast('提示词已复用');
        }
        if (kind === 'delete') {
          if (t.el._video) t.el._video.destroy();
          t.el.remove();
          UI.toast('已从画布移除');
        }
      });
    }

    function paintTile(canvas, seed, isVideo, tile) {
      if (isVideo) {
        var v = video(canvas, {
          seed: seed, duration: duration,
          onTick: function (t, d) {
            var ctrl = tile.querySelector('.video-controls');
            if (!ctrl) return;
            ctrl.querySelector('.scrub i').style.width = (t / d * 100) + '%';
            var mm = Math.floor(t / 60), ss = Math.floor(t % 60);
            ctrl.querySelector('.time').textContent = pad(mm) + ':' + pad(ss);
          }
        });
        var playBtn = tile.querySelector('.play-btn');
        playBtn.innerHTML = icon(v.playing ? 'pause' : 'play');
        playBtn.setAttribute('aria-label',v.playing ? '暂停' : '播放');
        playBtn.addEventListener('click', function () {
          var playing = v.toggle();
          playBtn.innerHTML = icon(playing ? 'pause' : 'play');
          playBtn.setAttribute('aria-label',playing ? '暂停' : '播放');
        });
        var scrub = tile.querySelector('.scrub');
        scrub.addEventListener('click', function (e) {
          var r = scrub.getBoundingClientRect();
          var p = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
          v.seek(p * v.duration);
        });
        tile._video = v;
      } else {
        paint(canvas, { seed: seed, style: style });
      }
    }

    function tileZoom(tile) {
      var seed = Number(tile.dataset.seed);
      var st = tile.dataset.style;
      var isVideo = tile.classList.contains('video');
      openZoom(seed, st, isVideo ? 'video' : 'image', Number(tile.dataset.ratio), duration);
    }

    function openZoom(seed, st, kind, aspect, seconds) {
      var ratioCSS = kind === 'video' ? 16 / 9 : aspect;
      var preview;
      var actions = [{ label: '关闭', variant: 'secondary', onClick: UI.closeModal }];
      if (kind === 'image') actions.push({ label:'下载', icon:'download', onClick:function () { downloadSeed(seed,st,aspect); } });
      else actions.push({label:'播放 / 暂停',onClick:function () { if (preview) preview.toggle(); }});
      UI.modal({
        wide: true, title: '生成结果',
        desc: 'seed ' + seed + ' · ' + (kind === 'video' ? '视频预览' : '图片') + ' · ' + st,
        body: '<div class="lightbox"><canvas data-lb-canvas style="aspect-ratio:' + ratioCSS + '"></canvas>' +
          '<div class="lb-meta"><span>seed <b>' + seed + '</b></span><span>风格 <b>' + esc(st) + '</b></span>' +
          '<span>' + (kind === 'video' ? (seconds + 's') : pixels(aspect).join(' × ')) + '</span>' +
          '<span>Atlas Image v2</span></div></div>',
        actions: actions,
        onClose: function () { if (preview) preview.destroy(); },
        onMount: function (box) {
          var c = box.querySelector('[data-lb-canvas]');
          requestAnimationFrame(function () {
            if (kind === 'video') {
              if (!c.isConnected) return;
              c.setAttribute('style', 'aspect-ratio:' + ratioCSS);
              var w = c.clientWidth || 800;
              preview = video(c, { seed: seed, duration: seconds, w: w, h: Math.round(w / ratioCSS) });
              c._video = preview;
            } else {
              var w2 = c.clientWidth || 800;
              paint(c, { seed: seed, style: st, w: w2, h: Math.round(w2 / ratioCSS) });
            }
          });
        }
      });
    }

    function downloadSeed(seed, st, aspect) {
      var canvas = document.createElement('canvas'), size = pixels(aspect);
      paint(canvas, { seed: seed, style: st, w: size[0], h: size[1], dpr: 1 });
      var a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = 'atlas-image-' + seed + '.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }

    function renderHistory() {
      if (!historyWrap) return;
      historyWrap.innerHTML = '';
      history.slice(0, 8).forEach(function (h) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'sh-thumb';
        b.title = h.prompt.slice(0, 32);
        var c = document.createElement('canvas');
        b.appendChild(c);
        b.addEventListener('click', function () { openZoom(h.seed, h.style, h.kind, h.ratio, h.duration); });
        historyWrap.appendChild(b);
        requestAnimationFrame(function () { paint(c, { seed: h.seed, style: h.style, w: 52, h: 52 }); });
      });
    }

    function stepAt(pct) {
      if (pct < 55) return 0;
      if (pct < 88) return 1;
      return 2;
    }
    function setProgress(pct) {
      if (!bar) return;
      bar.style.width = pct + '%';
      var stage = stepAt(pct);
      var names = ['采样', '解码', '完成'];
      if (gpTitle) gpTitle.textContent = pct < 100 ? names[stage] + '中…' : '完成';
      if (gpSub) gpSub.textContent = (mode === 'video' ? '视频渲染' : '图像生成') + ' · ' + Math.round(pct) + '%';
      if (gpSteps) gpSteps.forEach(function (n, i) {
        n.classList.toggle('done', i < stage || pct >= 100);
        n.classList.toggle('current', i === stage && pct < 100);
      });
    }

    function generate() {
      if (generating) return;
      generating = true;
      var seedBase = currentSeed();
      if (seedInput) seedInput.value = String(seedBase);
      var isVideo = mode === 'video';
      var n = isVideo ? 1 : count;
      var seeds = [];
      for (var i = 0; i < n; i++) seeds.push(seedBase + i * 137);
      if (genBtn) { genBtn.disabled = true; genBtn.innerHTML = icon('sparkle') + '生成中…'; }
      if (progress) progress.classList.add('show');
      if (gpSteps) gpSteps.forEach(function (n2) { n2.classList.remove('done', 'current'); });
      var pct = 0;
      var timer = setInterval(function () {
        pct = Math.min(100, pct + (pct < 55 ? 3.2 : pct < 88 ? 2.1 : 4.4));
        setProgress(pct);
        if (pct >= 100) {
          clearInterval(timer);
          setTimeout(function () {
            finishGeneration(seeds, seedBase, isVideo);
          }, 220);
        }
      }, 60);
    }

    function finishGeneration(seeds, seedBase, isVideo) {
      $$('.gen-tile', grid).forEach(function (t) { if (t._video) t._video.destroy(); });
      grid.innerHTML = '';
      grid.classList.toggle('video-grid', isVideo);
      var tiles = [];
      seeds.forEach(function (seed, i) {
        var t = buildTile(seed, i, isVideo);
        grid.appendChild(t.el);
        tiles.push(t);
        requestAnimationFrame(function () {
          t.el.classList.remove('enter');
          paintTile(t.canvas, seed, isVideo, t.el);
        });
      });
      tiles.forEach(bindTile);
      history.unshift({
        seed: seedBase, style: style, kind: isVideo ? 'video' : 'image',
        prompt: prompt ? prompt.value : '', ratio: ratio, duration: duration
      });
      renderHistory();
      if (progress) progress.classList.remove('show');
      generating = false;
      if (genBtn) {
        genBtn.disabled = false;
        genBtn.innerHTML = icon('sparkle') + (mode === 'video' ? '生成视频' : '生成图片');
      }
      updateMeta();
      if (opts.onGenerated) opts.onGenerated({ seeds: seeds, mode: mode, style: style });
    }

    // 初始：先给一组占位结果
    function seedInitial() {
      var seeds = [3847291, 3847428, 3847565, 3847702];
      grid.innerHTML = '';
      grid.classList.toggle('video-grid', false);
      seeds.forEach(function (seed, i) {
        var t = buildTile(seed, i, false);
        grid.appendChild(t.el);
        bindTile(t);
        requestAnimationFrame(function () {
          t.el.classList.remove('enter');
          paint(t.canvas, { seed: seed, style: style });
        });
      });
    }

    // 事件绑定
    $$('[data-studio-mode] button', root).forEach(function (b) {
      b.addEventListener('click', function () { setMode(b.dataset.mode || 'image'); });
    });
    $$('[data-studio-ratio] button', root).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('[data-studio-ratio] button', root).forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        var v = b.dataset.ratio || '1';
        if (v.indexOf(':') > -1) { var p = v.split(':'); ratio = Number(p[0]) / Number(p[1]); }
        else ratio = Number(v) || 1;
        updateMeta();
      });
    });
    $$('[data-studio-style] button', root).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('[data-studio-style] button', root).forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        style = b.dataset.style || 'photo';
      });
    });
    $$('[data-studio-count] button', root).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('[data-studio-count] button', root).forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        count = Number(b.dataset.count) || 4;
      });
    });
    $$('[data-studio-duration] button', root).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('[data-studio-duration] button', root).forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        duration = Number(b.dataset.duration) || 4;
        updateMeta();
      });
    });
    $$('[data-studio-inspire] button', root).forEach(function (b) {
      b.addEventListener('click', function () {
        if (prompt) { prompt.value = b.dataset.prompt || b.textContent.trim(); prompt.focus(); }
      });
    });
    if (seedInput) {
      var dice = $('[data-studio-dice]', root);
      if (dice) dice.addEventListener('click', function () {
        seedInput.value = String(Math.floor(Math.random() * 9e5));
        UI.toast('已随机种子');
      });
    }
    var steps = $('[data-studio-steps]', root);
    if (steps) {
      var out = steps.parentNode.querySelector('output');
      function sync() {
        var min = Number(steps.min || 0), max = Number(steps.max || 100);
        steps.style.setProperty('--val', ((steps.value - min) / (max - min) * 100) + '%');
        if (out) out.textContent = steps.value;
      }
      steps.addEventListener('input', sync);
      sync();
    }
    if (genBtn) genBtn.addEventListener('click', generate);
    var resetBtn = $('[data-studio-reset]', root);
    if (resetBtn) resetBtn.addEventListener('click', function () {
      if (generating) return;
      if (seedInput) seedInput.value = String(Math.floor(Math.random() * 9e5));
      generate();
    });

    updateMeta();
    seedInitial();
    if (opts.autoGenerate) generate();

    return { generate: generate, setMode: setMode };
  }

  /* ==================================================================
     智能体
     ================================================================== */
  function agentTemplate(data) {
    var initial = (data.name || '新').slice(0, 1);
    return '<div class="agent-head">' +
      '<span class="agent-avatar">' + esc(initial) + '</span>' +
      '<div class="agent-title"><b>' + esc(data.name) + '</b><small>' + esc(data.role) + ' · ' + esc(data.model) + '</small></div>' +
      '<label class="switch sm"><input type="checkbox" checked aria-label="启用"><span class="track"></span><span class="sr-only">启用</span></label>' +
      '</div>' +
      '<p class="agent-desc">' + esc(data.desc) + '</p>' +
      '<div class="agent-tags">' + data.tools.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + '</div>' +
      '<div class="agent-stats"><div class="st"><b>0</b><small>今日调用</small></div>' +
      '<div class="st"><b>—</b><small>成功率</small></div><div class="st"><b>—</b><small>平均耗时</small></div></div>' +
      '<div class="agent-foot"><span class="status-inline"><span class="status-dot"></span><span data-status-text>空闲</span></span>' +
      '<button class="btn secondary sm" type="button" data-run>运行</button></div>';
  }

  function initAgents(root) {
    if (!root) return null;
    var grid = $('[data-agent-grid]', root);
    if (!grid) return null;
    var filterSel = $('[data-agent-filter]', root);
    var sel = window.UI ? UI.select(filterSel, {
      small: true, value: '', placeholder: '全部状态',
      options: [
        { value: '', label: '全部状态' },
        { value: 'running', label: '运行中' },
        { value: 'idle', label: '空闲' },
        { value: 'disabled', label: '已停用' }
      ],
      onChange: function () { filterAgents(); }
    }) : null;
    function statusLabel(card) {
      var v = card.getAttribute('data-status');
      var text = card.querySelector('[data-status-text]');
      var dot = card.querySelector('.status-inline .status-dot');
      card.classList.toggle('disabled', v === 'disabled');
      if (!text || !dot) return;
      if (v === 'running') { text.textContent = '运行中'; dot.className = 'status-dot ok'; }
      else if (v === 'idle') { text.textContent = '空闲'; dot.className = 'status-dot'; }
      else { text.textContent = '已停用'; dot.className = 'status-dot'; }
    }
    function filterAgents() {
      var q = ($('[data-agent-search]', root) || {}).value || '';
      q = q.trim().toLowerCase();
      var st = sel ? sel.getValue() : '';
      $$('[data-agent]', grid).forEach(function (card) {
        var name = (card.getAttribute('data-name') || '') + ' ' + card.textContent;
        var ok = (!q || name.toLowerCase().indexOf(q) > -1) && (!st || card.getAttribute('data-status') === st);
        card.hidden = !ok;
      });
    }
    var search = $('[data-agent-search]', root);
    if (search) search.addEventListener('input', filterAgents);
    grid.addEventListener('change', function (e) {
      if (!e.target.matches('.switch input')) return;
      var card = e.target.closest('[data-agent]');
      if (!card) return;
      card.setAttribute('data-status', e.target.checked ? 'idle' : 'disabled');
      statusLabel(card);
      filterAgents();
      UI.toast(e.target.checked ? '已启用' : '已停用');
    });
    grid.addEventListener('click', function (e) {
      var run = e.target.closest('[data-run]');
      if (!run) return;
      var card = run.closest('[data-agent]');
      if (!card) return;
      if (card.getAttribute('data-status') === 'disabled') { UI.toast('请先启用该智能体'); return; }
      var prev = card.getAttribute('data-status');
      card.setAttribute('data-status', 'running');
      statusLabel(card);
      run.disabled = true; run.textContent = '运行中…';
      setTimeout(function () {
        card.setAttribute('data-status', prev);
        statusLabel(card);
        run.disabled = false; run.textContent = '运行';
        UI.toast('已完成一次运行 · 12.4s');
      }, 1600);
    });

    var newBtn = $('[data-agent-new]', root);
    if (newBtn) newBtn.addEventListener('click', function () {
      UI.modal({
        title: '新建智能体', desc: '选择模型并描述职责，工具可在创建后继续配置。',
        body: '<div class="field"><label for="v3AgName">名称<span class="req">*</span></label><input id="v3AgName" type="text" placeholder="例如 退款归因助手"></div>' +
          '<div class="row"><div class="field"><label for="v3AgRole">角色</label><input id="v3AgRole" type="text" value="数据分析"></div>' +
          '<div class="field"><label for="v3AgModel">模型</label><select id="v3AgModel"><option>deepseek-chat</option><option>gpt-4o</option><option>claude-sonnet-4.5</option></select></div></div>' +
          '<div class="field"><label for="v3AgDesc">职责描述</label><textarea id="v3AgDesc" placeholder="用它来做什么…"></textarea></div>' +
          '<div class="field"><label for="v3AgTools">工具（逗号分隔）</label><input id="v3AgTools" type="text" value="SQL, 图表"></div>',
        actions: [
          { label: '取消', variant: 'secondary', size: 'sm', onClick: UI.closeModal },
          {
            label: '创建', size: 'sm',
            onClick: function () {
              var nameEl = $('#v3AgName');
              var name = nameEl.value.trim();
              if (!name) { nameEl.closest('.field').classList.add('has-error'); nameEl.focus(); return; }
              var card = document.createElement('article');
              card.className = 'agent-card';
              card.setAttribute('data-agent', '');
              card.setAttribute('data-status', 'idle');
              card.setAttribute('data-name', name);
              card.innerHTML = agentTemplate({
                name: name,
                role: $('#v3AgRole').value.trim() || '通用',
                model: $('#v3AgModel').value,
                desc: $('#v3AgDesc').value.trim() || '待补充职责描述。',
                tools: $('#v3AgTools').value.split(/[,，]/).map(function (s) { return s.trim(); }).filter(Boolean)
              });
              grid.appendChild(card);
              UI.closeModal();
              UI.toast('已创建「' + name + '」');
              filterAgents();
            }
          }
        ]
      });
    });

    $$('[data-agent]', grid).forEach(statusLabel);
    filterAgents();
    return { filter: filterAgents };
  }

  /* ==================================================================
     模型配置
     ================================================================== */
  var PROVIDERS = {
    deepseek: {
      name: 'DeepSeek', desc: '对话、推理与图像理解 · 直连官方 API', badge: '默认',
      url: 'https://api.deepseek.com/v1', key: 'sk-atlas-demo-8f2c9d1e',
      models: ['deepseek-chat', 'deepseek-reasoner'], model: 'deepseek-chat',
      context: '128K tokens', temp: 0.7, topP: 0.95, max: 4096,
      sw: { stream: true, tools: true, vision: false, json: false }, latency: 42
    },
    openai: {
      name: 'OpenAI', desc: '通用对话与多模态 · GPT 系列', badge: '备用',
      url: 'https://api.openai.com/v1', key: 'sk-proj-atlas-demo-4b7e2a',
      models: ['gpt-4o', 'gpt-4o-mini'], model: 'gpt-4o',
      context: '128K tokens', temp: 0.8, topP: 1, max: 8192,
      sw: { stream: true, tools: true, vision: true, json: true }, latency: 380
    },
    anthropic: {
      name: 'Anthropic', desc: '长上下文与写作 · Claude 系列', badge: '备用',
      url: 'https://api.anthropic.com/v1', key: 'sk-ant-atlas-demo-91c3f0',
      models: ['claude-sonnet-4.5', 'claude-haiku-4'], model: 'claude-sonnet-4.5',
      context: '200K tokens', temp: 0.6, topP: 0.9, max: 8192,
      sw: { stream: true, tools: true, vision: true, json: false }, latency: 210
    },
    ollama: {
      name: '本地 Ollama', desc: '内网自托管模型 · 数据不出域', badge: '未连接',
      url: 'http://127.0.0.1:11434/v1', key: 'ollama', models: ['llama3.3:70b', 'qwen2.5:32b'], model: 'llama3.3:70b',
      context: '32K tokens', temp: 0.5, topP: 0.9, max: 2048,
      sw: { stream: true, tools: false, vision: false, json: true }, latency: 12
    }
  };

  function initModels(root) {
    if (!root) return null;
    var demo = $('[data-model-demo]', root);
    var pick = $('[data-model-select]', root);
    var modelSelect = pick && window.UI ? UI.select(pick, {
      placeholder: '选择模型', value: 'deepseek-chat',
      options: PROVIDERS.deepseek.models.map(function (m) { return { value: m, label: m }; }),
      onChange: function () { UI.toast('默认模型已切换'); }
    }) : null;
    var tempEl = $('[data-temp]', root), topPEl = $('[data-topp]', root), maxEl = $('[data-maxtok]', root);
    function syncRange(input, digits) {
      if (!input) return;
      var min = Number(input.min || 0), max = Number(input.max || 100);
      input.style.setProperty('--val', ((Number(input.value) - min) / (max - min) * 100) + '%');
      var out = input.parentNode.querySelector('output');
      if (out) out.textContent = digits != null ? Number(input.value).toFixed(digits) : input.value;
    }
    [[tempEl, 1], [topPEl, 2], [maxEl, 0]].forEach(function (pair) {
      if (!pair[0]) return;
      pair[0].addEventListener('input', function () { syncRange(pair[0], pair[1]); });
      syncRange(pair[0], pair[1]);
    });
    function fillProvider(key) {
      var p = PROVIDERS[key] || PROVIDERS.deepseek;
      demo.classList.add('switching');
      setTimeout(function () {
        $('[data-model-name]', root).textContent = p.name;
        $('[data-model-desc]', root).textContent = p.desc;
        $('[data-model-badge]', root).textContent = p.badge;
        $('[data-model-url]', root).value = p.url;
        $('[data-model-key]', root).value = p.key;
        $('[data-model-context]', root).value = p.context;
        if (modelSelect) {
          modelSelect.setOptions(p.models.map(function (m) { return { value: m, label: m }; }));
          modelSelect.setValue(p.model);
        }
        if (tempEl) { tempEl.value = p.temp; syncRange(tempEl, 1); }
        if (topPEl) { topPEl.value = p.topP; syncRange(topPEl, 2); }
        if (maxEl) { maxEl.value = p.max; syncRange(maxEl, 0); }
        $('[data-sw-stream]', root).checked = p.sw.stream;
        $('[data-sw-tools]', root).checked = p.sw.tools;
        $('[data-sw-vision]', root).checked = p.sw.vision;
        $('[data-sw-json]', root).checked = p.sw.json;
        var res = $('[data-test-result]', root);
        if (res) { res.className = 'test-result'; res.textContent = '未测试'; }
        demo.classList.remove('switching');
      }, 180);
    }
    $$('.provider-item', root).forEach(function (item) {
      item.addEventListener('click', function () {
        $$('.provider-item', root).forEach(function (n) { n.classList.remove('active'); });
        item.classList.add('active');
        fillProvider(item.getAttribute('data-provider'));
      });
    });
    var addBtn = $('[data-provider-add]', root);
    if (addBtn) addBtn.addEventListener('click', function () {
      UI.modal({
        title: '添加提供商', desc: '填写兼容 OpenAI 协议的端点。',
        body: '<div class="field"><label for="v3NewProvName">名称</label><input id="v3NewProvName" type="text" placeholder="例如 Azure OpenAI"></div>' +
          '<div class="field"><label for="v3NewProvUrl">Base URL</label><input id="v3NewProvUrl" type="url" placeholder="https://…/v1"></div>' +
          '<div class="field"><label for="v3NewProvKey">API Key</label><input id="v3NewProvKey" type="password" placeholder="sk-…"></div>',
        actions: [
          { label: '取消', variant: 'secondary', size: 'sm', onClick: UI.closeModal },
          { label: '添加', size: 'sm', onClick: function () { UI.closeModal(); UI.toast('已添加提供商（演示）'); } }
        ]
      });
    });
    var pwBtn = $('[data-pw-toggle]', root);
    if (pwBtn) pwBtn.addEventListener('click', function () {
      var input = $('[data-model-key]', root);
      var on = input.type === 'text';
      input.type = on ? 'password' : 'text';
      pwBtn.innerHTML = svgOf(on ? 'eye' : 'eyeOff');
      pwBtn.setAttribute('aria-label', on ? '显示密钥' : '隐藏密钥');
    });
    var testBtn = $('[data-model-test]', root);
    if (testBtn) testBtn.addEventListener('click', function () {
      var res = $('[data-test-result]', root);
      var activeEl = $('.provider-item.active', root);
      var key = activeEl ? activeEl.getAttribute('data-provider') : 'deepseek';
      var p = PROVIDERS[key] || PROVIDERS.deepseek;
      testBtn.disabled = true;
      res.className = 'test-result busy';
      res.innerHTML = svgOf('activity') + '正在握手…';
      setTimeout(function () {
        testBtn.disabled = false;
        res.className = 'test-result ok';
        res.innerHTML = svgOf('checkCircle') + '连接正常 · ' + p.latency + 'ms · ' + p.model;
        UI.toast('连接正常，延迟 ' + p.latency + 'ms');
      }, 1300);
    });
    var saveBtn = $('[data-model-save]', root);
    if (saveBtn) saveBtn.addEventListener('click', function () { UI.toast('模型配置已保存'); });
    fillProvider('deepseek');
    return { fill: fillProvider };
  }


  /* ------------------------------------------------------------------
     初始化辅助
     ------------------------------------------------------------------ */
  function init(root) {
    root = root || document;
    $$('[data-ai-chat]', root).forEach(function (el) {
      if (!el._chat) el._chat = true;
    });
  }

  return {
    md: md, typewriter: typewriter, chat: chat, studio: studio, init: init, copy: copyText,
    agents: initAgents, models: initModels,
    art: { paint: paint, video: video, palettes: PALETTES }
  };
})();
