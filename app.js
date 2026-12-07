/* Protótipo navegável · Envio de áudio (Proposta 1) — PhizChat
   Fluxo: Início → Registro (nome) → Conversas → Grupo "Amigos para sempre" */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var root = document.documentElement;

  /* ---------- modo aparelho (desktop) x tela cheia (celular) ---------- */
  function applyMode() { root.classList.toggle('device', window.innerWidth > 520 && window.innerHeight > 720); }
  applyMode(); window.addEventListener('resize', applyMode);

  function hydrate(r) {
    (r || document).querySelectorAll('[data-ic]').forEach(function (el) {
      if (!el.firstElementChild) el.innerHTML = ic(el.dataset.ic, el.dataset.sz ? +el.dataset.sz : 24);
    });
  }
  hydrate(document);
  $('#btnBack').innerHTML = ic('back');

  function fmt(ms) { var s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function nowHM() { var d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function buzz(p) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }
  function toast(msg) {
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    $('#chat').appendChild(t); setTimeout(function () { t.remove(); }, 1900);
  }

  /* ---------- microfone ---------- */
  var Mic = {
    stream: null, ctx: null, an: null, src: null, buf: null, denied: false,
    get ok() { return !!(this.stream && this.stream.active); },
    ensure: function () {
      var self = this;
      if (self.ok) return Promise.resolve(true);
      if (self.denied || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.resolve(false);
      return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (st) {
        self.stream = st;
        var C = window.AudioContext || window.webkitAudioContext;
        if (!self.ctx) self.ctx = new C();
        if (self.ctx.state === 'suspended') self.ctx.resume();
        self.floor = null;
        self.src = self.ctx.createMediaStreamSource(st);
        self.an = self.ctx.createAnalyser(); self.an.fftSize = 1024;
        self.buf = new Uint8Array(self.an.fftSize);
        self.src.connect(self.an);
        return true;
      }).catch(function () { self.denied = true; return false; });
    },
    // o microfone fica aberto durante todo o teste: assim o navegador não volta a pedir permissão a cada gravação
    release: function () {},
    level: function () {
      if (!this.ok || !this.an) return null;
      this.an.getByteTimeDomainData(this.buf);
      var s = 0; for (var i = 0; i < this.buf.length; i++) { var v = (this.buf[i] - 128) / 128; s += v * v; }
      var rms = Math.sqrt(s / this.buf.length);
      // piso de ruído adaptativo: desce rápido, sobe devagar (ignora o chiado/estalo de abertura do mic)
      if (this.floor == null) this.floor = rms;
      this.floor = rms < this.floor ? rms : this.floor + (rms - this.floor) * 0.02;
      return Math.max(0, Math.min(1, Math.pow(Math.max(0, rms - this.floor * 1.1) * 7, 0.8)));
    }
  };
  var fakeT = Math.random() * 10;
  function fakeLevel() {
    fakeT += 0.1;
    var env = (Math.sin(fakeT * 0.9) + Math.sin(fakeT * 2.3 + 1) * 0.6 + 0.9) / 2.5;
    var v = env + (Math.random() - 0.5) * 0.4;
    return env < 0.18 ? Math.random() * 0.05 : Math.max(0, Math.min(1, v));
  }
  var MIME = (function () {
    if (!window.MediaRecorder) return null;
    var c = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'];
    for (var i = 0; i < c.length; i++) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(c[i])) return c[i];
    return '';
  })();

  /* ---------- gravação em segmentos (pausar/retomar) ---------- */
  function Rec(onTick) { this.segs = []; this.levels = []; this.ms = 0; this.running = false; this.onTick = onTick; this.flush = Promise.resolve(); this.dead = false; }
  Rec.prototype.start = function () {
    var self = this;
    self.running = true; self.last = performance.now(); self.segMs = 0;
    self.iv = setInterval(function () { self.tick(); }, 100);
    Mic.ensure().then(function (ok) {
      if (!ok || !self.running || self.dead || MIME === null) return;
      try {
        var chunks = [];
        var mr = new MediaRecorder(Mic.stream, MIME ? { mimeType: MIME } : undefined);
        mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        self.pending = new Promise(function (res) {
          mr.onstop = function () { res(chunks.length ? new Blob(chunks, { type: mr.mimeType || MIME || 'audio/mp4' }) : null); };
        });
        mr.start(); self.mr = mr; self.segMs = 0;
      } catch (e) { self.mr = null; }
    });
  };
  Rec.prototype.tick = function () {
    var now = performance.now(), d = now - this.last; this.last = now;
    this.ms += d; this.segMs += d;
    var l = Mic.level(); if (l === null) l = fakeLevel();
    // começo suave como no WhatsApp: primeiros ~300 ms quase mudos, depois sobe aos poucos até ~1,2 s
    var n = this.levels.length;
    if (n < 3) l = 0; else if (n < 12) l *= (n - 2) / 10;
    this.levels.push(l);
    if (this.onTick) this.onTick(this, l);
  };
  Rec.prototype.pause = function () {
    var self = this;
    if (!self.running) return self.flush;
    self.running = false; clearInterval(self.iv);
    var segMs = self.segMs, mr = self.mr, p = self.pending; self.mr = null;
    self.flush = self.flush.then(function () {
      if (!mr) return;
      try { mr.stop(); } catch (e) {}
      return p.then(function (blob) {
        if (blob && !self.dead) self.segs.push({ blob: blob, ms: segMs, url: URL.createObjectURL(blob) });
      });
    }).then(function () { if (!self.running) Mic.release(); });
    return self.flush;
  };
  Rec.prototype.discard = function () {
    this.dead = true; this.running = false; clearInterval(this.iv);
    if (this.mr) { try { this.mr.stop(); } catch (e) {} this.mr = null; }
    this.segs.forEach(function (s) { URL.revokeObjectURL(s.url); });
    Mic.release();
  };

  /* ---------- reprodução (relógio + áudio real quando houver) ---------- */
  var audioEl = new Audio(); audioEl.setAttribute('playsinline', ''); audioEl.preload = 'auto';
  var current = null;
  function Player(rec, onProg, onState) { this.rec = rec; this.pos = 0; this.playing = false; this.rate = 1; this.onProg = onProg; this.onState = onState; }
  Player.prototype.setRate = function (r) { this.rate = r; audioEl.playbackRate = current === this ? r : audioEl.playbackRate; };
  Player.prototype.toggle = function () { this.playing ? this.pause() : this.play(); };
  Player.prototype.play = function () {
    var self = this;
    if (current && current !== self) current.pause();
    current = self;
    var total = self.rec.ms;
    if (self.pos >= total - 60) self.pos = 0;
    self.playing = true; self.onState(true);
    self.last = performance.now();
    self.startAudio(self.pos);
    var loop = function () {
      if (!self.playing) return;
      var now = performance.now(); self.pos += (now - self.last) * self.rate; self.last = now;
      if (self.pos >= total) { self.end(); return; }
      self.onProg(self.pos / total, self.pos);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };
  Player.prototype.startAudio = function (ms) {
    var segs = this.rec.segs, self = this; if (!segs.length) return;
    var acc = 0;
    for (var i = 0; i < segs.length; i++) {
      if (ms < acc + segs[i].ms || i === segs.length - 1) {
        self.i = i;
        var off = Math.max(0, (ms - acc) / 1000);
        audioEl.onended = function () {
          if (current === self && self.playing && self.i < segs.length - 1) { self.i++; audioEl.src = segs[self.i].url; audioEl.playbackRate = self.rate; audioEl.play().catch(function () {}); }
        };
        audioEl.src = segs[i].url;
        audioEl.playbackRate = self.rate; audioEl.defaultPlaybackRate = self.rate;
        if (off > 0.05) audioEl.addEventListener('loadedmetadata', function () { try { audioEl.currentTime = off; } catch (e) {} }, { once: true });
        audioEl.play().catch(function () {});
        return;
      }
      acc += segs[i].ms;
    }
  };
  Player.prototype.pause = function () { if (!this.playing) return; this.playing = false; audioEl.pause(); this.onState(false); };
  Player.prototype.end = function () { this.playing = false; audioEl.pause(); this.pos = 0; this.onProg(0, 0); this.onState(false); };

  /* ---------- waveform ---------- */
  function resample(levels, n) {
    var out = [], len = levels.length;
    if (!len) { for (var k = 0; k < n; k++) out.push(0); return out; }
    // referência = percentil 90 (um pico isolado não achata o resto da onda)
    var sorted = levels.slice().sort(function (x, y) { return x - y; });
    var ref = Math.max(0.12, sorted[Math.floor(sorted.length * 0.9)] || 0);
    for (var i = 0; i < n; i++) {
      var a = Math.floor(i * len / n), b = Math.max(a + 1, Math.floor((i + 1) * len / n)), sum = 0, c = 0;
      for (var j = a; j < b && j < len; j++) { sum += levels[j]; c++; }
      out.push(Math.min(1, (c ? sum / c : 0) / ref * 0.9));
    }
    // primeiras barras sempre pequenas, subindo aos poucos
    for (var k = 0; k < Math.min(4, n); k++) out[k] *= (k + 1) / 5;
    return out;
  }
  function barsFor(el) { if (!el._n) el._n = Math.max(8, Math.floor((el.clientWidth + 2) / 5)); return el._n; }
  // altura máx. = 20 px no composer; 17 px dentro da bolha enviada (Figma: Sound 171×17 numa faixa de 20)
  function barH(v, max) { max = max || 20; return v < 0.08 ? 3 : Math.round(3 + v * (max - 3)); }
  function drawLive(el, levels) {
    var n = barsFor(el), tail = levels.slice(-n), h = '';
    for (var i = 0; i < n; i++) h += '<i style="height:' + (i < tail.length ? barH(tail[i]) : 3) + 'px"></i>';
    el.innerHTML = h;
  }
  function drawStatic(el, levels, p, played) {
    var n = barsFor(el);
    if (!el._bars || el._bars.length !== n) { el._bars = resample(levels, n); }
    var idx = Math.round(p * n), h = '', mx = +el.dataset.max || 20;
    for (var i = 0; i < n; i++) h += '<i class="' + (played && i < idx ? 'p' : '') + '" style="height:' + barH(el._bars[i], mx) + 'px"></i>';
    h += '<span class="dot" style="left:calc(' + p + ' * (100% - 8px))"></span>';
    el.innerHTML = h;
  }

  /* ---------- conversa inicial ---------- */
  var threadIn = $('#threadIn'), thread = $('#thread');
  function seed() {
    threadIn.innerHTML =
      '<div class="date">Hoje</div>' +
      '<div class="row"><span class="av ghost"></span><div class="bub">' +
        '<div class="nm" style="color:#4934C4">Alice</div>' +
        '<div class="quote"><div class="qb"><div class="qn">Márcia</div><div class="qt">Foto</div></div><img src="assets/photo.png" alt=""></div>' +
        '<div class="tx">Quero voltar lá esse ano!</div><span class="meta">11:18</span></div></div>' +
      '<div class="row"><span class="av" style="background:#4934C4">A</span><div class="bub tail">' +
        '<div class="tx">Gente, a previsão pro sábado tá ótima. Bora fechar a trilha?</div><span class="meta">11:19</span></div></div>' +
      '<div class="row gap"><span class="av" style="background:#E4145A">B</span><div class="bub tail">' +
        '<div class="nm" style="color:#E4145A">Bruno</div>' +
        '<div class="tx">Topo! Só preciso saber que horas a gente sai.</div><span class="meta">11:20</span></div></div>' +
      '<div class="row me gap"><div class="bub"><div class="tx">Eu levo o lanche 🥪</div><span class="meta">11:21' + ic('check2', 20) + '</span></div></div>' +
      '<div class="row me"><div class="media"><span class="fwdbtn">' + ic('forward', 24) + '</span>' +
        '<div class="bub tail"><div class="fwd">' + ic('forward', 16) + 'Encaminhada</div>' +
        '<div class="ph"><img src="assets/photo.png" alt=""><span class="pl">' + ic('playGlass', 24) + '</span>' +
        '<span class="pm">11:22' + ic('check2', 20) + '</span></div></div></div></div>' +
      '<div class="react"><span><em>❤️</em>2</span></div>';
  }
  function toBottom(smooth) { thread.scrollTo({ top: thread.scrollHeight, behavior: smooth ? 'smooth' : 'auto' }); }

  function addAudioBubble(rec, once) {
    var row = document.createElement('div');
    if (once) {
      row.className = 'row me gap enter';
      row.innerHTML = '<div class="bub obub tail"><span class="oic">' + ic('once') + '</span><span class="otx">Mensagem de voz</span>' +
        '<span class="meta">' + nowHM() + '<span class="st">' + ic('check1', 20, 'c1') + '</span></span></div>';
      threadIn.appendChild(row);
      requestAnimationFrame(function () { toBottom(true); });
      setTimeout(function () { $('.st', row).innerHTML = ic('check2', 20, 'c1'); }, 1400);
      return;
    }
    row.className = 'row me gap enter';
    row.innerHTML = '<div class="bub abub tail"><div class="ac">' +
      '<span class="aslot"><img class="aav" src="assets/me.jpg" alt=""><button class="speed" aria-label="Velocidade de reprodução" tabindex="-1">1x</button></span>' +
      '<button class="pbtn abtn" aria-label="Ouvir">' + ic('play20', 20) + '</button>' +
      '<div class="awrap"><div class="wave" data-max="17"></div><span class="adur">' + fmt(rec.ms) + '</span></div></div>' +
      '<span class="meta">' + nowHM() + '<span class="st">' + ic('check1', 20, 'c1') + '</span></span></div>';
    threadIn.appendChild(row);
    var wv = $('.wave', row), btn = $('.abtn', row), dur = $('.adur', row), slot = $('.aslot', row), spd = $('.speed', row);
    var RATES = [1, 1.5, 2], ri = 0;
    requestAnimationFrame(function () { drawStatic(wv, rec.levels, 0, false); toBottom(true); });
    setTimeout(function () { $('.st', row).innerHTML = ic('check2', 20); }, 1400);
    var pl = new Player(rec,
      function (p, ms) { drawStatic(wv, rec.levels, p, true); dur.textContent = fmt(ms || rec.ms); },
      function (on) {
        btn.innerHTML = ic(on ? 'pause20' : 'play20', 20);
        slot.classList.toggle('playing', on); spd.tabIndex = on ? 0 : -1;  // tocando: avatar vira o botão de velocidade
        if (!on) dur.textContent = fmt(rec.ms);
      });
    btn.addEventListener('click', function () { rec.flush.then(function () { pl.toggle(); }); });
    spd.addEventListener('click', function () {
      if (!pl.playing) return;
      ri = (ri + 1) % RATES.length; pl.setRate(RATES[ri]);
      spd.textContent = RATES[ri] + 'x';
      spd.classList.remove('bump'); void spd.offsetWidth; spd.classList.add('bump');
    });
  }

  /* ---------- composer ---------- */
  var chat = $('#chat'), cmp = $('#cmp'), fab = $('#fab'), lockPill = $('#lockPill'),
      side = $('#side'), sideMain = $('#sideMain'), sideOnce = $('#sideOnce');
  var S = { flow: 1, state: 'idle', rec: null, player: null, once: false }; // proposta 1 fixa

  function setLayer(html, tall) {
    Array.prototype.slice.call(cmp.children).forEach(function (o) {
      o.classList.remove('l-in'); o.classList.add('l-out'); setTimeout(function () { o.remove(); }, 170);
    });
    var el = document.createElement('div');
    el.className = 'layer l-in' + (tall ? ' tall' : '');
    el.innerHTML = html; hydrate(el); cmp.appendChild(el);
    root.style.setProperty('--cmpH', tall ? '96px' : '48px');
    setTimeout(function () { toBottom(true); }, 260);
    return el;
  }
  var L = {
    idle: '<button class="ibtn" data-ic="add" aria-label="Anexar"></button>' +
      '<div class="field"><span class="ftx">Mensagem</span><span class="fic"><span data-ic="sticker"></span><span data-ic="camera"></span></span></div>',
    hold: '<div class="hold-mic"><span class="blink" data-ic="mic"></span></div><span class="tm">0:00</span>' +
      '<div class="slide"><span data-ic="chevLeft"></span><span class="shim">Deslize para cancelar</span></div>' +
      '<span class="bin" data-ic="trash"></span>',
    f1Locked: '<button class="ibtn red bt-trash" data-ic="trash" aria-label="Apagar"></button>' +
      '<div class="f1-wave"><div class="wave live"></div><span class="tm">0:00</span></div>',
    f1Paused: '<button class="ibtn red bt-trash" data-ic="trash" aria-label="Apagar"></button>' +
      '<div class="f1-pill"><button class="pbtn bt-play" aria-label="Ouvir"></button><div class="wave"></div></div>',
    f2Locked: '<div class="ln f2-top"><span class="tm">0:00</span><div class="wave live"></div>' +
      '<button class="ibtn once-btn bt-once" data-ic="once" aria-label="Visualização única"></button></div>' +
      '<div class="ln f2-bot"><button class="ibtn bt-trash" data-ic="trash" aria-label="Apagar"></button>' +
      '<button class="ibtn red center bt-main" aria-label="Pausar gravação">' + ic('pauseOutline') + '</button></div>',
    f2Paused: '<div class="ln f2-top"><button class="pbtn bt-play" aria-label="Ouvir"></button><div class="wave"></div>' +
      '<span class="tm tmr">0:00</span><button class="ibtn once-btn bt-once" data-ic="once" aria-label="Visualização única"></button></div>' +
      '<div class="ln f2-bot"><button class="ibtn bt-trash" data-ic="trash" aria-label="Apagar"></button>' +
      '<button class="ibtn red center bt-main" aria-label="Continuar gravando">' + ic('mic') + '</button></div>'
  };

  function layer() { return cmp.lastElementChild; }
  function onTick(rec, lvl) {
    var el = layer(); if (!el) return;
    var tm = $('.tm', el); if (tm && (S.state === 'hold' || S.state === 'locked')) tm.textContent = fmt(rec.ms);
    if (S.state === 'hold') fab.style.setProperty('--lvl', (0.9 + lvl * 0.45).toFixed(3));
    if (S.state === 'locked') { var wv = $('.wave.live', el); if (wv) drawLive(wv, rec.levels); }
  }

  function wireLayer(el) {
    var t = $('.bt-trash', el); if (t) t.addEventListener('click', discardRecording);
    var m = $('.bt-main', el); if (m) m.addEventListener('click', function () { S.state === 'locked' ? toPaused() : resumeRec(); });
    var o = $('.bt-once', el); if (o) { o.innerHTML = onceIcon(); o.addEventListener('click', toggleOnce); }
    var p = $('.bt-play', el); if (p) { p.innerHTML = ic('play20', 20); p.addEventListener('click', togglePreview); }
  }

  function goIdle() {
    S.state = 'idle'; S.rec = null; S.player = null; S.once = false;
    fab.classList.remove('big', 'lockedsz', 'sendmode', 'drag');
    fab.style.setProperty('--dx', '0px'); fab.style.setProperty('--dy', '0px');
    fab.setAttribute('aria-label', 'Gravar áudio');
    lockPill.classList.remove('show', 'done');
    side.classList.remove('show'); sideOnce.innerHTML = ic('once');
    setLayer(L.idle, false);
  }

  /* segurar */
  function startHold() {
    S.state = 'hold'; S.once = false;
    S.rec = new Rec(onTick); S.rec.start();
    setLayer(L.hold, false);
    fab.classList.add('big', 'drag');
    lockPill.style.height = ''; lockPill.classList.remove('done');
    $('.lp-chev', lockPill).style.opacity = '';
    requestAnimationFrame(function () { if (S.state === 'hold') lockPill.classList.add('show'); });
    buzz(8);
  }

  /* travar (deslizar pra cima ou toque) */
  function toLocked() {
    S.state = 'locked'; S.lockedAt = performance.now();
    lockPill.classList.add('done'); setTimeout(function () { lockPill.classList.remove('show', 'done'); lockPill.style.height = ''; }, 260);
    fab.classList.remove('big', 'drag');
    fab.style.setProperty('--dx', '0px'); fab.style.setProperty('--dy', '0px');
    fab.classList.add('lockedsz', 'sendmode'); fab.setAttribute('aria-label', 'Enviar áudio');
    showLockedLayer();
    buzz(12);
  }
  function showLockedLayer() {
    var el = setLayer(S.flow === 1 ? L.f1Locked : L.f2Locked, S.flow === 2);
    wireLayer(el);
    var tm = $('.tm', el); if (tm) tm.textContent = fmt(S.rec.ms);
    var wv = $('.wave.live', el); if (wv) requestAnimationFrame(function () { drawLive(wv, S.rec.levels); });
    if (S.flow === 1) {
      sideMain.innerHTML = '<span class="swap">' + ic('pause') + '</span>';
      sideMain.setAttribute('aria-label', 'Pausar gravação');
      sideOnce.innerHTML = onceIcon();
      side.classList.add('show');
    }
  }

  /* pausar → ouvir prévia */
  function toPaused() {
    if (S.state !== 'locked') return;
    S.state = 'paused';
    var rec = S.rec; rec.pause();
    var el = setLayer(S.flow === 1 ? L.f1Paused : L.f2Paused, S.flow === 2);
    wireLayer(el);
    var wv = $('.wave', el), tm = $('.tm', el), play = $('.bt-play', el);
    if (tm) tm.textContent = fmt(rec.ms);
    requestAnimationFrame(function () { drawStatic(wv, rec.levels, 0, false); });
    S.player = new Player(rec,
      function (p, ms) { drawStatic(wv, rec.levels, p, true); if (tm) tm.textContent = fmt(ms || rec.ms); },
      function (on) { play.innerHTML = ic(on ? 'pause20' : 'play20', 20); if (!on && tm) tm.textContent = fmt(rec.ms); });
    if (S.flow === 1) {
      sideMain.innerHTML = '<span class="swap">' + ic('micFilled') + '</span>';
      sideMain.setAttribute('aria-label', 'Continuar gravando');
    }
    buzz(6);
  }
  function togglePreview() { if (S.player) { var p = S.player; S.rec.flush.then(function () { p.toggle(); }); } }
  function resumeRec() {
    if (S.state !== 'paused') return;
    if (S.player) S.player.pause();
    S.state = 'locked';
    S.rec.flush.then(function () { if (S.state === 'locked' && S.rec && !S.rec.running) S.rec.start(); });
    showLockedLayer();
    buzz(6);
  }
  function onceIcon() { return '<span class="swap">' + ic(S.once ? 'onceFilled' : 'once') + '</span>'; }
  function paintOnce() {
    sideOnce.innerHTML = onceIcon(); sideOnce.setAttribute('aria-pressed', String(S.once));
    var b = $('.bt-once', layer()); if (b) { b.innerHTML = onceIcon(); b.setAttribute('aria-pressed', String(S.once)); }
  }
  function toggleOnce() { S.once = !S.once; paintOnce(); buzz(6); }

  /* enviar */
  function send() {
    var rec = S.rec, once = S.once; if (!rec) return;
    if (S.player) S.player.pause();
    if (rec.ms < 600) { rec.discard(); goIdle(); toast('Áudio muito curto'); return; }
    rec.pause();
    addAudioBubble(rec, once);
    fab.classList.add('pop'); setTimeout(function () { fab.classList.remove('pop'); }, 320);
    goIdle();
    buzz(10);
  }

  /* cancelar deslizando */
  function cancelHold() {
    if (S.state !== 'hold') return;
    S.state = 'canceling';
    var rec = S.rec; rec.discard(); S.rec = null;
    var el = layer(); el.classList.add('cancel');
    var sl = $('.slide', el); if (sl) { sl.style.transition = 'opacity .15s'; }
    lockPill.classList.remove('show');
    fab.classList.remove('big', 'drag');
    fab.style.setProperty('--dx', '0px'); fab.style.setProperty('--dy', '0px');
    buzz([10, 40, 10]);
    setTimeout(function () { if (S.state === 'canceling') goIdle(); }, 900);
  }

  /* apagar gravação travada/pausada */
  function discardRecording() {
    if (S.state !== 'locked' && S.state !== 'paused') return;
    S.state = 'deleting';
    if (S.player) S.player.pause();
    S.rec.discard();
    var el = layer(); el.classList.add('del');
    side.classList.remove('show');
    fab.classList.remove('sendmode');
    buzz([8, 30, 8]);
    setTimeout(goIdle, 420);
  }

  /* ---------- gesto no botão verde ---------- */
  var G = null;
  fab.addEventListener('pointerdown', function (e) {
    if (S.state !== 'idle') return;
    e.preventDefault();
    try { fab.setPointerCapture(e.pointerId); } catch (err) {}
    G = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false, id: e.pointerId };
    startHold();
  });
  fab.addEventListener('pointermove', function (e) {
    if (!G || S.state !== 'hold' || e.pointerId !== G.id) return;
    var dx = Math.min(0, e.clientX - G.x), dy = Math.min(0, e.clientY - G.y);
    if (Math.abs(e.clientX - G.x) > 8 || Math.abs(e.clientY - G.y) > 8) G.moved = true;
    var el = layer(), sl = el && $('.slide', el);
    if (-dy > -dx) {
      var p = Math.min(1, -dy / 100);
      fab.style.setProperty('--dx', '0px'); fab.style.setProperty('--dy', Math.max(dy, -100) + 'px');
      // o cadeado fica parado no lugar: só o chevron some conforme arrasta
      $('.lp-chev', lockPill).style.opacity = String(1 - p);
      if (sl) { sl.style.transform = ''; sl.style.opacity = ''; }
      if (p >= 1) { G = null; toLocked(); }
    } else {
      var x = Math.max(dx, -170);
      fab.style.setProperty('--dy', '0px'); fab.style.setProperty('--dx', x + 'px');
      lockPill.style.height = ''; $('.lp-chev', lockPill).style.opacity = '';
      if (sl) { sl.style.transform = 'translateX(' + x + 'px)'; sl.style.opacity = String(Math.max(0, 1 + x / 150)); }
      if (dx < -150) { G = null; cancelHold(); }
    }
  });
  function release(e, cancelled) {
    if (!G || e.pointerId !== G.id) return;
    var g = G; G = null;
    if (S.state !== 'hold') return;
    if (cancelled) { toLocked(); return; }
    if (!g.moved && performance.now() - g.t < 300) toLocked(); // toque simples abre a gravação travada
    else send();
  }
  fab.addEventListener('pointerup', function (e) { release(e, false); });
  fab.addEventListener('pointercancel', function (e) { release(e, true); });
  fab.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  fab.addEventListener('click', function () {
    if ((S.state === 'locked' || S.state === 'paused') && performance.now() - (S.lockedAt || 0) > 350) send();
  });

  sideMain.addEventListener('click', function () { S.state === 'locked' ? toPaused() : resumeRec(); });
  sideOnce.addEventListener('click', toggleOnce);
  document.addEventListener('contextmenu', function (e) { if (e.target.closest('.chat')) e.preventDefault(); });

  /* ---------- navegação ---------- */
  /* Cada tela tem um endereço próprio (sem #), para o Contentsquare/Hotjar separar as páginas */
  var ROUTES = { inicio: '/inicio', registro: '/registro', conversas: '/chat-list', chat: '/chat' };
  var SCREENS = Object.keys(ROUTES), atual = null;
  function screenFor(path) {
    path = path.replace(/\/+$/, '') || '/';
    for (var k in ROUTES) if (ROUTES[k] === path) return k;
    return 'inicio';
  }
  window._uxa = window._uxa || [];
  function show(id, how) {
    SCREENS.forEach(function (k) { $('#' + k).hidden = k !== id; });
    var prev = atual; atual = id;
    var url = ROUTES[id] + location.search;
    if (how === 'replace') history.replaceState({ s: id }, '', url);
    else if (how !== 'pop') history.pushState({ s: id }, '', url);
    // página virtual no Contentsquare a cada troca de tela (a primeira é contada pela própria tag)
    if (prev !== null && prev !== id) window._uxa.push(['trackPageview', ROUTES[id]]);
  }

  /* Conversas (Figma 21144:11328) */
  var A = 'assets/conversas/', U = 'assets/ui/';
  var CHATS = [
    { av: 'assets/group.jpg', nm: 'Amigos para sempre', tm: '10:28', nw: 1, by: 'Ricardo', pv: 'Booa, vamos no Starbucks então, perto do escritório!', two: 1, mute: 1, n: 1, open: 1 },
    { av: A + 'futebol.jpg', nm: 'Futebol da Firma', tm: '10:50', nw: 1, by: 'Gabriel Neves', pv: 'Fechou!', mute: 1, n: 1 },
    { av: A + 'vitor-hugo.jpg', nm: 'Vitor Hugo', tm: '10:48', ic: 'mic', pv: 'Mensagem de voz (0:12)' },
    { av: A + 'vitor-machado.jpg', nm: 'Vitor da Silva Machado', tm: 'Ontem', ck: 1, ic: 'camera', pv: '1:17' },
    { av: A + 'ana-maria.jpg', nm: 'Ana Maria', tm: 'Saturday', nw: 1, ck: 1, ic: 'camera', pv: 'Photo', mute: 1, n: 1 },
    { av: A + 'vitor-hugo.jpg', nm: 'Ana Julia Mariano', tm: '17/04/25', ic: 'camera', pv: 'Photo' },
    { av: A + 'catarina.jpg', nm: 'Catarina Garcia', tm: '16/04/25', pv: 'Obrigado, Catarina!' },
    { av: A + 'vitor-hugo.jpg', nm: 'Liam Smith', tm: '15/04/25', pv: 'Great job, Liam!' },
    { av: A + 'vitor-hugo.jpg', nm: 'Sofia Patel', tm: '14/04/25', pv: 'Well done, Sofia!' }
  ];
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  $('#cvList').innerHTML = CHATS.map(function (c) {
    var tag = c.open ? 'button' : 'div';
    return '<li><' + tag + ' class="ci"' + (c.open ? ' type="button" id="openGroup"' : '') + '>' +
      '<img class="ci-av" src="' + c.av + '" alt="">' +
      '<span class="ci-tx"><span class="ci-top"><span class="ci-nm">' + esc(c.nm) + '</span>' +
      '<span class="ci-tm' + (c.nw ? ' new' : '') + '">' + c.tm + '</span></span>' +
      '<span class="ci-bot"><span class="ci-pv' + (c.two ? ' two' : '') + '">' +
      (c.ck ? '<img src="' + U + 'check.svg" width="20" height="20" alt="">' : '') +
      (c.ic ? '<img src="' + U + c.ic + '.svg" width="16" height="16" alt="">' : '') +
      '<span>' + (c.by ? '<b>' + esc(c.by) + ':</b> ' : '') + esc(c.pv) + '</span></span>' +
      (c.mute || c.n ? '<span class="ci-opt">' + (c.mute ? '<img src="' + U + 'silent.svg" width="16" height="16" alt="Silenciada">' : '') +
        (c.n ? '<span class="ci-tag">' + c.n + '</span>' : '') + '</span>' : '') +
      '</span></span></' + tag + '></li>';
  }).join('');

  /* Grupo: a conversa é montada uma vez e mantém os áudios enviados ao voltar */
  var seeded = false;
  function openChat(how) {
    show('chat', how);
    if (!seeded) { seed(); goIdle(); seeded = true; }
    requestAnimationFrame(function () { toBottom(false); });
    if (!Mic.ok) toast('Sem microfone: gravação simulada');
  }
  function stopChat() {
    if (S.rec && (S.state === 'hold' || S.state === 'locked' || S.state === 'paused')) { S.rec.discard(); goIdle(); }
    if (current) current.pause();
  }
  var veioDaLista = false;
  function leaveChat() {
    if (veioDaLista) { veioDaLista = false; history.back(); return; } // o popstate troca a tela
    stopChat(); show('conversas');
  }
  $('#openGroup').addEventListener('click', function () { veioDaLista = true; openChat(); });
  $('#btnBack').addEventListener('click', leaveChat);

  /* Início → Registro */
  var nome = $('#regNome'), go = $('#regGo');
  $('#btnIniciar').addEventListener('click', function () { show('registro'); setTimeout(function () { nome.focus(); }, 60); });
  nome.addEventListener('input', function () { go.disabled = !nome.value.trim(); });

  /* Registro do participante: fica no navegador e é enviado para /api/registro (Vercel Blob) */
  function registrar(n) {
    var r = { id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)),
      nome: n, inicio: new Date().toISOString(), proposta: 1,
      largura: window.innerWidth, altura: window.innerHeight, userAgent: navigator.userAgent };
    try { localStorage.setItem('phizTesteParticipante', JSON.stringify(r)); } catch (e) {}
    try {
      fetch('api/registro', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(r), keepalive: true })
        .catch(function () {});
    } catch (e) {}
  }
  var registrado = false;
  function toConversas(how) { show('conversas', how); $('#cvScroll').scrollTop = 0; }
  $('#regForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var n = nome.value.trim().replace(/\s+/g, ' ');
    if (!n || go.disabled) return;
    if (!registrado) { registrar(n); registrado = true; }
    nome.blur();
    // pede o microfone já aqui, para não interromper a tarefa de gravação depois
    Mic.denied = false; go.disabled = true;
    Mic.ensure().then(function (ok) {
      go.disabled = false;
      if (ok) toConversas();
      else { $('#regNote').hidden = false; $('#regSkip').hidden = false; }
    });
  });
  $('#regSkip').addEventListener('click', function () { Mic.denied = true; toConversas(); });

  function route(how) {
    var k = screenFor(location.pathname);
    if (atual === 'chat' && k !== 'chat') stopChat();
    if (k === 'chat') openChat(how);
    else if (k === 'conversas') toConversas(how);
    else show(k, how);
  }
  window.addEventListener('popstate', function () { veioDaLista = false; route('pop'); });
  route('replace');
})();
