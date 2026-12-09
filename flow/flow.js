/* PhizChat · Fluxo de áudio · protótipo navegável
   Figma: Chat-Screen---Mobile-App · seção 21337-70886
   Cada estado tem URL própria: /flow/<jornada>/<estado> */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ic = window.ic;
  var screensEl = $('#screens');

  /* ---------------- textos ---------------- */
  var LANG = 'pt';
  var TX = {
    transcribe: ['Transcribe', 'Transcrever'],
    forwarded: ['Forwarded', 'Encaminhada'],
    transcribing: ['Transcribing...', 'Transcrevendo...'],
    unavailable: ['Transcription unavailable', 'Transcrição indisponível'],
    opened: ['Opened', 'Aberta'],
    slide: ['Slide to cancel', 'Deslize para cancelar'],
    bff: ['Best Friends Forever', 'Melhores Amigos'],
    prot: ['Account protection: Level 5', 'Proteção da conta: nível 5'],
    transcript: ['“This is a audio transcription that is representing some spoken content converted into text.”',
      '“Esta é uma transcrição de áudio que representa um conteúdo falado convertido em texto.”']
  };
  function t(k) { return TX[k][LANG === 'en' ? 0 : 1]; }

  /* ---------------- ícones desenhados (linha 1.5) para itens sem export ---------------- */
  var LI = {
    shield: '<path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8 10.5V8a4 4 0 018 0v2.5"/>',
    bell: '<path d="M6 16.5V11a6 6 0 1112 0v5.5l1.5 1.5h-15L6 16.5z"/><path d="M10 20.5a2 2 0 004 0"/>',
    at: '<circle cx="12" cy="12" r="3.5"/><path d="M15.5 12v1.3a2.6 2.6 0 005.2 0V12a8.7 8.7 0 10-3.4 6.9"/>',
    msg: '<path d="M4 6.5A2.5 2.5 0 016.5 4h11A2.5 2.5 0 0120 6.5v8a2.5 2.5 0 01-2.5 2.5H10l-4.5 3.5V17A2.5 2.5 0 014 14.5v-8z"/>',
    archive: '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v9a2 2 0 002 2h10a2 2 0 002-2V9M10 13h4"/>',
    wifi: '<path d="M2.5 9a14 14 0 0119 0M5.5 12.5a9.5 9.5 0 0113 0M8.7 15.8a5 5 0 016.6 0"/><circle cx="12" cy="19" r=".6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6L6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r=".6"/>',
    share: '<path d="M4 13v5a2 2 0 002 2h12a2 2 0 002-2v-5M12 15V3.5M7.5 8L12 3.5 16.5 8"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 13.5a7.6 7.6 0 000-3l2-1.6-2-3.4-2.4.9a7.5 7.5 0 00-2.6-1.5L14 2.5h-4l-.4 2.4A7.5 7.5 0 007 6.4l-2.4-.9-2 3.4 2 1.6a7.6 7.6 0 000 3l-2 1.6 2 3.4 2.4-.9a7.5 7.5 0 002.6 1.5l.4 2.4h4l.4-2.4a7.5 7.5 0 002.6-1.5l2.4.9 2-3.4-2-1.6z"/>',
    wallet: '<path d="M4 7.5A2.5 2.5 0 016.5 5H18v3"/><rect x="4" y="8" width="16" height="11" rx="2.5"/><path d="M16 13.5h1"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7.3a4.3 4.3 0 017.5 2.5C19.5 15.4 12 20 12 20z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.5a2.5 2.5 0 114.1 1.9c-.9.7-1.7 1.2-1.7 2.6"/><circle cx="12" cy="17" r=".6"/>',
    logout: '<path d="M14 4H7a2 2 0 00-2 2v12a2 2 0 002 2h7M10 12h10.5M17 8.5l3.5 3.5-3.5 3.5"/>',
    people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0M18.5 8v6M15.5 11h6"/>',
    db: '<ellipse cx="12" cy="6" rx="7.5" ry="2.8"/><path d="M4.5 6v12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V6M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>'
  };
  function li(n, s) {
    s = s || 24;
    return '<svg class="ic" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + LI[n] + '</svg>';
  }
  var CLOCK = '<svg class="ic" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><circle cx="8" cy="8" r="6"/><path d="M8 4.8V8l2 1.3"/></svg>';
  var BATT = '<svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x=".5" y=".5" width="23" height="12" rx="3.8" stroke="currentColor" opacity=".35"/><rect x="2" y="2" width="20" height="9" rx="2.5" fill="currentColor"/><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" fill="currentColor" opacity=".4"/></svg>';
  $('.sb-r').innerHTML = ic('cell', 19) + ic('wifi', 17) + BATT;

  /* ---------------- forma de onda ---------------- */
  // 41 barras: ataque curto, trecho baixo, pico no meio, cauda baixa (como no Figma)
  var H = [4, 7, 9, 11, 9, 7, 5, 2.6, 2.6, 2.6, 2.6, 2.6, 2.6, 2.6, 2.6, 2.6, 2.6, 4, 7, 4, 2.6, 2.6, 7, 11, 15, 19, 20, 18, 15, 11, 8, 6, 4, 2.6, 2.6, 2.6, 2.6, 2.6, 2.6, 2.6, 2.6];
  function waveHTML(prog, done, bars) {
    bars = bars || H;
    var n = bars.length, k = Math.round(prog * n), s = '';
    for (var i = 0; i < n; i++) s += '<i' + (i < k ? ' class="p"' : '') + ' style="height:' + bars[i] + 'px"></i>';
    return '<div class="wave' + (done ? ' done' : '') + '">' + s + '<b class="dot" style="left:calc((100% - 8px)*' + prog.toFixed(3) + ')"></b></div>';
  }
  function setWave(el, prog) {
    var w = el.querySelector('.wave'); if (!w) return;
    var bars = w.querySelectorAll('i'), k = Math.round(prog * bars.length);
    for (var i = 0; i < bars.length; i++) bars[i].classList.toggle('p', i < k);
    w.querySelector('.dot').style.left = 'calc((100% - 8px)*' + prog.toFixed(3) + ')';
  }
  function fmt(s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }

  /* ---------------- pessoas ---------------- */
  var VITOR = { name: 'Vitor Hugo', av: 'assets/img/vitor.jpg' };
  var ME_AV = 'assets/img/arthur.jpg';

  /* ---------------- modelo do chat ---------------- */
  var uid = 0;
  function sysMsgs() {
    return [{ id: 'sys', type: 'sys' }, { id: 'day', type: 'day' }];
  }
  function inAudio(o) {
    return Object.assign({ id: 'in' + (++uid), type: 'audio', dir: 'in', trans: 'link', play: 'idle', prog: 0, speed: 1, heard: false }, o || {});
  }
  function outAudio(o) {
    return Object.assign({ id: 'out' + (++uid), type: 'audio', dir: 'out', play: 'idle', prog: 0, speed: 1, status: 'read', dur: 12 }, o || {});
  }

  /* cena = descrição completa do que está na tela */
  function chatScene(kind, msgs, cmp, extra) {
    return Object.assign({ screen: kind === 'svp' ? 'svp' : 'chat', kind: kind, msgs: msgs, cmp: Object.assign({ mode: 'idle', once: false, reply: null, t: 0 }, cmp || {}) }, extra || {});
  }

  /* ---------------- jornadas e estados ---------------- */
  var MI = {
    tapMic: 'Toque no microfone: botão faz scale 0.92 no press (120ms, ease-out); composer troca para gravação travada com fade+subida de 6px (200ms, cubic-bezier(.2,.8,.2,1)). Botões laterais entram com spring (260ms, atraso de 40ms entre eles).',
    hold: 'Segurar o microfone por 180ms: botão cresce de 40 para 80px (220ms, spring cubic-bezier(.34,1.4,.5,1)); halo verde 25% acompanha o volume do microfone (100ms linear). Pílula do cadeado entra subindo 16px (260ms, ease-out); chevron sobe/desce 4px em loop de 1.1s.',
    swipeUp: 'Arrastar para cima 70px: trava a gravação; botão volta a 40px e vira "enviar" (pop 260ms, spring).',
    swipeLeft: 'Arrastar para a esquerda 110px: cancela; conteúdo do composer desliza 24px para a esquerda e some (320ms, ease-out); volta ao estado inicial.',
    release: 'Soltar o dedo: envia. Balão entra subindo 12px com scale .96→1 (260ms, ease-out); status relógio → ✓✓ azul após confirmação (troca de ícone instantânea).',
    live: 'Onda ao vivo: uma barra nova a cada 100ms entrando pela direita, barras antigas rolam para a esquerda com máscara de fade de 14px na borda esquerda. Timer em números tabulares (não "pula").',
    pause: 'Pausar: lateral troca pause → microfone (spring 260ms); onda congela e vira prévia com bolinha de progresso.',
    preview: 'Ouvir prévia: ícone play ↔ pause com scale .4→1 (220ms, spring); barras tocadas escurecem em sequência (100ms linear), bolinha acompanha.',
    trash: 'Lixeira: mesmo deslize de saída do cancelamento (320ms).',
    once: 'Visualização única: botão lateral vira preenchido verde com ícone "1" (troca com scale, 260ms spring).',
    play: 'Play: ícone troca com scale .4→1 (220ms, spring); avatar dá lugar ao chip de velocidade "1x" (pop 220ms). Barras tocadas escurecem conforme o progresso.',
    speed: 'Chip de velocidade: toque alterna 1x → 1.5x → 2x (pop 220ms a cada troca); progresso acelera na hora.',
    finish: 'Fim do áudio: ícone volta a play, avatar volta, bolinha fica verde (áudio ouvido). Botão "responder com áudio" (40px, vidro 8% preto + blur 12) entra ao lado do balão com pop (300ms, spring).',
    reply: 'Responder com áudio: citação entra acima do composer (fade + 6px, 220ms) com barra roxa de 4px; gravação já começa travada.',
    transBtn: 'Transcrever: link troca por spinner girando (900ms/volta, linear) + "Transcrevendo..."; ao concluir, o texto entra com fade + 4px de cima (320ms, ease-out).',
    transFail: 'Falha: spinner troca por ícone de informação + "Transcrição indisponível" em cinza, sem cor de erro (não assusta).',
    longpress: 'Long press 450ms: balão faz scale .97 enquanto segura; fundo desfoca (blur 14px, 200ms); barra de reações e menu entram com scale .8→1 (260ms, spring), menu com 40ms de atraso. Toque fora fecha com fade reverso (180ms).',
    sheet: 'Bottom sheet: fundo escurece 40% (250ms); sheet sobe de 100% (360ms, ease-out). Fechar: desce (260ms, standard).',
    svp: 'Player de visualização única: abre com push lateral (340ms, ease-out). Ao terminar, volta sozinho para a conversa após 600ms e o balão vira "Aberta".',
    push: 'Navegação: push lateral 340ms (ease-out); a tela anterior recua 28% e escurece 8%. Voltar faz o inverso.',
    radio: 'Rádio: miolo verde cresce de 0 a 1 (200ms, spring); borda fica verde.',
    toast: 'Toast de confirmação: sobe 12px com fade (250ms) e some após 2.2s.',
    ntf: 'Notificação: entra descendo 24px com scale .96→1 (500ms, spring, atraso 200ms). Toque: scale .97 e abre a conversa com fade (240ms).',
    offline: 'Sem conexão: aviso escuro desliza do topo (260ms); balão mostra relógio. Ao reconectar, aviso fica verde "Conectado" por 1.2s e sobe; relógio → ✓✓.'
  };

  var J = [
    { k: 'enviar', t: 'Enviar áudio', states: [
      { k: 'inicio', t: 'Conversa vazia', d: 'Conversa com Vitor Hugo, só com o aviso de segurança. Ponto de partida para gravar.', h: '<b>Toque</b> no microfone para gravar travado, ou <b>segure</b> para gravar segurando.', mi: ['tapMic', 'hold'],
        s: function () { return chatScene('p2p', sysMsgs()); } },
      { k: 'segurando', t: 'Gravando segurando', d: 'Gravação enquanto o dedo está no botão. Mostra o tempo, "Deslize para cancelar" e o cadeado para travar.', h: 'Com o dedo no botão: <b>arraste para cima</b> para travar, <b>para a esquerda</b> para cancelar, ou <b>solte</b> para enviar. Clicando aqui na lista, o estado fica congelado: toque no botão verde para enviar.', mi: ['hold', 'swipeUp', 'swipeLeft', 'release'],
        s: function () { return chatScene('p2p', sysMsgs(), { mode: 'hold', t: 0 }); } },
      { k: 'travado', t: 'Gravação travada', d: 'Gravação continua sem precisar segurar. Lixeira, onda ao vivo, tempo e enviar. Na lateral: visualização única e pausar.', h: 'Toque em <b>pausar</b> para ouvir antes de enviar, ou em <b>enviar</b>.', mi: ['live', 'pause', 'trash', 'once'],
        s: function () { return chatScene('p2p', sysMsgs(), { mode: 'locked', t: 21 }); } },
      { k: 'pausado', t: 'Gravação pausada', d: 'Prévia do que foi gravado. Dá para ouvir, continuar gravando (microfone na lateral), apagar ou enviar.', h: 'Toque em <b>play</b> para ouvir a prévia, no <b>microfone</b> lateral para continuar gravando.', mi: ['pause', 'preview'],
        s: function () { return chatScene('p2p', sysMsgs(), { mode: 'paused', t: 21 }); } },
      { k: 'ouvindo', t: 'Ouvindo a prévia', d: 'Prévia tocando antes do envio.', h: 'Toque em <b>enviar</b>.', mi: ['preview'],
        s: function () { return chatScene('p2p', sysMsgs(), { mode: 'paused', t: 21, pv: 'playing', pvProg: .3 }); } },
      { k: 'enviado', t: 'Áudio enviado', d: 'Balão enviado com avatar de quem enviou, onda, duração, horário e ✓✓.', h: 'Toque no <b>play</b> do balão para ouvir.', mi: ['release', 'play'],
        s: function () { return chatScene('p2p', sysMsgs().concat([outAudio({ dur: 21 })])); } }
    ] },
    { k: 'enviar-unica', t: 'Enviar com visualização única', states: [
      { k: 'inicio', t: 'Conversa vazia', d: 'Mesmo ponto de partida do envio comum.', h: '<b>Toque</b> no microfone.', mi: ['tapMic'],
        s: function () { return chatScene('p2p', sysMsgs()); } },
      { k: 'travado', t: 'Gravação travada', d: 'Botão de visualização única aparece na lateral, ainda desligado.', h: 'Toque no botão <b>"1"</b> da lateral.', mi: ['live', 'once'],
        s: function () { return chatScene('p2p', sysMsgs(), { mode: 'locked', t: 21 }); } },
      { k: 'unica-ligada', t: 'Visualização única ligada', d: 'Botão "1" preenchido: o áudio será apagado depois que a pessoa ouvir.', h: 'Toque em <b>enviar</b>.', mi: ['once'],
        s: function () { return chatScene('p2p', sysMsgs(), { mode: 'locked', t: 21, once: true }); } },
      { k: 'enviado', t: 'Enviado (visualização única)', d: 'Balão verde "Mensagem de voz" com o ícone "1", sem onda nem play.', h: 'Fim desta jornada.', mi: ['release'],
        s: function () { return chatScene('p2p', sysMsgs().concat([{ id: 'o1', type: 'once', dir: 'out', status: 'read' }])); } }
    ] },
    { k: 'receber', t: 'Receber áudio (conversa)', states: [
      { k: 'recebido', t: 'Áudio recebido', d: 'Balão branco com play, onda, 0:12, foto de quem enviou, "Transcrever" e horário.', h: 'Toque no <b>play</b>. Segure o balão para abrir o menu.', mi: ['play'],
        s: function () { return chatScene('p2p', sysMsgs().concat([inAudio({ id: 'ra' })])); } },
      { k: 'tocando', t: 'Tocando', d: 'Ícone vira pause e a foto dá lugar ao chip de velocidade.', h: 'Toque em <b>1x</b> para acelerar, ou espere terminar.', mi: ['play', 'speed'],
        s: function () { return chatScene('p2p', sysMsgs().concat([inAudio({ id: 'ra', play: 'playing', prog: .35 })])); } },
      { k: 'terminado', t: 'Áudio ouvido', d: 'Volta ao play, bolinha verde de ouvido e botão para responder com áudio ao lado do balão.', h: 'Toque no <b>microfone ao lado do balão</b>.', mi: ['finish'],
        s: function () { return chatScene('p2p', sysMsgs().concat([inAudio({ id: 'ra', play: 'done', heard: true })])); } },
      { k: 'respondendo', t: 'Respondendo com áudio', d: 'Citação do áudio de Vitor Hugo acima da gravação travada.', h: 'Toque em <b>enviar</b>, ou no <b>X</b> para tirar a citação.', mi: ['reply', 'live'],
        s: function () { return chatScene('p2p', sysMsgs().concat([inAudio({ id: 'ra', play: 'done', heard: true })]), { mode: 'locked', t: 21, reply: VITOR.name }); } },
      { k: 'resposta-enviada', t: 'Resposta enviada', d: 'Balão enviado com a citação do áudio respondido (não há frame para este estado no Figma: proposta).', h: 'Fim desta jornada.', mi: ['release'],
        s: function () { return chatScene('p2p', sysMsgs().concat([inAudio({ id: 'ra', play: 'done', heard: true }), outAudio({ dur: 21, quote: VITOR.name })])); } }
    ] },
    { k: 'receber-grupo', t: 'Receber áudio (grupo)', states: [
      { k: 'recebido', t: 'Áudio recebido no grupo', d: 'Mesmo balão, com o nome de quem enviou em roxo e a foto pequena ao lado.', h: 'Toque no <b>play</b>.', mi: ['play'],
        s: function () { return chatScene('group', sysMsgs().concat([inAudio({ id: 'ga' })])); } },
      { k: 'tocando', t: 'Tocando', d: 'Chip de velocidade no lugar da foto.', h: 'Espere terminar ou toque em <b>1x</b>.', mi: ['play', 'speed'],
        s: function () { return chatScene('group', sysMsgs().concat([inAudio({ id: 'ga', play: 'playing', prog: .35 })])); } },
      { k: 'terminado', t: 'Áudio ouvido', d: 'Botão de responder com áudio ao lado do balão.', h: 'Toque no <b>microfone ao lado do balão</b>.', mi: ['finish'],
        s: function () { return chatScene('group', sysMsgs().concat([inAudio({ id: 'ga', play: 'done', heard: true })])); } },
      { k: 'respondendo', t: 'Respondendo no grupo', d: 'Citação de Vitor Hugo acima da gravação travada.', h: 'Toque em <b>enviar</b>.', mi: ['reply'],
        s: function () { return chatScene('group', sysMsgs().concat([inAudio({ id: 'ga', play: 'done', heard: true })]), { mode: 'locked', t: 21, reply: VITOR.name }); } }
    ] },
    { k: 'casos', t: 'Casos de canto', states: [
      { k: 'sem-transcricao', t: 'Transcrição desativada (conversa)', d: 'Sem o link "Transcrever": só o horário no rodapé.', h: 'O play funciona normalmente.', mi: ['play'],
        s: function () { return chatScene('p2p', sysMsgs().concat([inAudio({ trans: 'none' })])); } },
      { k: 'sem-transcricao-grupo', t: 'Transcrição desativada (grupo)', d: 'Mesmo caso no grupo.', h: 'O play funciona normalmente.', mi: ['play'],
        s: function () { return chatScene('group', sysMsgs().concat([inAudio({ trans: 'none' })])); } },
      { k: 'encaminhada', t: 'Mensagem de voz encaminhada', d: '"Encaminhada" no topo do balão e círculo azul com microfone no lugar da foto (o autor original não é exposto).', h: 'O play funciona normalmente.', mi: ['play'],
        s: function () { return chatScene('p2p', sysMsgs().concat([inAudio({ fwd: true })])); } },
      { k: 'encaminhada-grupo', t: 'Encaminhada no grupo', d: 'Nome de quem encaminhou + "Encaminhada".', h: 'O play funciona normalmente.', mi: ['play'],
        s: function () { return chatScene('group', sysMsgs().concat([inAudio({ fwd: true })])); } }
    ] },
    { k: 'receber-unica', t: 'Receber visualização única', states: [
      { k: 'conversa', t: 'Recebida', d: 'Balão "Mensagem de voz" com o ícone "1".', h: 'Toque no balão. Na primeira vez aparece a explicação; nas próximas, abre direto o player.', mi: ['sheet'],
        s: function () { svSeen = false; return chatScene('p2p', sysMsgs().concat([{ id: 'u1', type: 'once', dir: 'in' }])); } },
      { k: 'aviso', t: 'Primeira vez: explicação', d: 'Bottom sheet explica o que é visualização única, sobre o player escurecido.', h: 'Toque em <b>Ok</b>.', mi: ['sheet'],
        s: function () { return chatScene('svp', [inAudio({ id: 'sv', trans: 'link' })], null, { sheet: 'once' }); } },
      { k: 'player', t: 'Player', d: 'Tela própria, sem composer: só o áudio. O ícone "1" no topo reabre a explicação.', h: 'Toque no <b>play</b>.', mi: ['svp', 'play'],
        s: function () { return chatScene('svp', [inAudio({ id: 'sv' })]); } },
      { k: 'tocando', t: 'Tocando', d: 'Mesmo comportamento do áudio comum.', h: 'Espere terminar: volta sozinho para a conversa.', mi: ['play', 'svp'],
        s: function () { return chatScene('svp', [inAudio({ id: 'sv', play: 'playing', prog: .5 })]); } },
      { k: 'aberta', t: 'Aberta', d: 'De volta à conversa, o balão vira "Aberta" com o ícone tracejado.', h: 'Fim desta jornada.', mi: ['svp'],
        s: function () { return chatScene('p2p', sysMsgs().concat([{ id: 'u1', type: 'once', dir: 'in', opened: true }])); } }
    ] },
    { k: 'transcrever', t: 'Transcrever pelo botão', states: [
      { k: 'recebido', t: 'Áudio recebido', d: 'Link "Transcrever" no rodapé do balão.', h: 'Toque em <b>Transcrever</b>. O resultado segue a opção "Transcrição" no topo da lista.', mi: ['transBtn'],
        s: function () { return chatScene('p2p', sysMsgs().concat([inAudio({ id: 'ta' })])); } },
      { k: 'transcrevendo', t: 'Transcrevendo', d: 'Spinner + "Transcrevendo..." no lugar do link.', h: 'Aguarde 1,6s.', mi: ['transBtn'],
        s: function () { return chatScene('p2p', sysMsgs().concat([inAudio({ id: 'ta', trans: 'loading' })])); } },
      { k: 'transcrito', t: 'Transcrito', d: 'Texto entre aspas, em itálico, dentro do balão.', h: 'Fim do caminho "sim".', mi: ['transBtn'],
        s: function () { return chatScene('p2p', sysMsgs().concat([inAudio({ id: 'ta', trans: 'done' })])); } },
      { k: 'indisponivel', t: 'Transcrição indisponível', d: 'Caminho "não": aviso discreto com ícone de informação.', h: 'Fim do caminho "não".', mi: ['transFail'],
        s: function () { return chatScene('p2p', sysMsgs().concat([inAudio({ id: 'ta', trans: 'fail' })])); } }
    ] },
    { k: 'transcrever-menu', t: 'Transcrever pelo menu', states: [
      { k: 'recebido', t: 'Áudio recebido', d: 'Ponto de partida.', h: '<b>Segure</b> o balão por meio segundo.', mi: ['longpress'],
        s: function () { return chatScene('p2p', sysMsgs().concat([inAudio({ id: 'tm' })])); } },
      { k: 'menu', t: 'Menu do balão', d: 'Fundo desfocado, reações, balão em foco e menu: Responder, Encaminhar, Favoritar, Transcrever, Lembrete, Apagar.', h: 'Toque em <b>Transcrever</b>. Toque fora para fechar.', mi: ['longpress'],
        s: function () { return chatScene('p2p', sysMsgs().concat([inAudio({ id: 'tm' })]), null, { menu: 'tm' }); } },
      { k: 'transcrevendo', t: 'Transcrevendo', d: 'Mesmo estado do caminho pelo botão.', h: 'Aguarde.', mi: ['transBtn'],
        s: function () { return chatScene('p2p', sysMsgs().concat([inAudio({ id: 'tm', trans: 'loading' })])); } },
      { k: 'transcrito', t: 'Transcrito', d: 'Texto dentro do balão.', h: 'Fim desta jornada.', mi: ['transBtn'],
        s: function () { return chatScene('p2p', sysMsgs().concat([inAudio({ id: 'tm', trans: 'done' })])); } },
      { k: 'indisponivel', t: 'Transcrição indisponível', d: 'Caminho "não".', h: 'Fim desta jornada.', mi: ['transFail'],
        s: function () { return chatScene('p2p', sysMsgs().concat([inAudio({ id: 'tm', trans: 'fail' })])); } }
    ] },
    { k: 'configuracoes', t: 'Configurar transcrição', states: [
      { k: 'eu', t: 'Eu', d: 'Perfil e atalhos da conta.', h: 'Toque em <b>Configurações</b>.', mi: ['push'], s: function () { return { screen: 'me' }; } },
      { k: 'configuracoes', t: 'Configurações', d: 'Grupos Conta, Notificações, Conversas e mídia, App.', h: 'Toque em <b>Conversa</b>.', mi: ['push'], s: function () { return { screen: 'settings' }; } },
      { k: 'conversa', t: 'Conversa', d: 'Preferências de conversa.', h: 'Toque em <b>Transcrição de mensagens de voz</b>.', mi: ['push'], s: function () { return { screen: 'conversa' }; } },
      { k: 'transcricao', t: 'Transcrição de mensagens de voz', d: 'Automático, Manualmente ou Nunca, e o idioma.', h: 'Escolha uma opção. Toque em <b>Idioma de transcrição</b>.', mi: ['radio', 'push'], s: function () { return { screen: 'transc' }; } },
      { k: 'idioma', t: 'Idioma de transcrição', d: 'Bottom sheet com a lista de idiomas.', h: 'Escolha um idioma e toque em <b>Salvar</b>.', mi: ['sheet', 'radio', 'toast'], s: function () { return { screen: 'transc', sheet: 'lang' }; } }
    ] },
    { k: 'notificacao', t: 'Notificação push', states: [
      { k: 'bloqueio', t: 'Tela bloqueada', d: 'Notificação "Mensagem de voz (0:12)" de Vitor Farias.', h: 'Toque na <b>notificação</b>: abre o áudio recebido.', mi: ['ntf'], s: function () { return { screen: 'lock' }; } }
    ] },
    { k: 'sem-conexao', t: 'Sem conexão', extra: true, states: [
      { k: 'aguardando', t: 'Enviado sem conexão', d: 'Não está no Figma: estado proposto. O áudio fica na conversa com relógio e um aviso explica que ele sai quando a conexão voltar.', h: 'Toque no <b>aviso escuro</b> para simular a volta da conexão.', mi: ['offline'],
        s: function () { return chatScene('p2p', sysMsgs().concat([outAudio({ dur: 21, status: 'pend' })]), null, { offline: true }); } },
      { k: 'entregue', t: 'Conexão de volta', d: 'Aviso some e o relógio vira ✓✓.', h: 'Fim desta jornada.', mi: ['offline'],
        s: function () { return chatScene('p2p', sysMsgs().concat([outAudio({ dur: 21 })])); } }
    ] }
  ];
  var FLAT = [];
  J.forEach(function (j) { j.states.forEach(function (s, i) { FLAT.push({ j: j, s: s, i: i }); }); });
  function find(jk, sk) {
    for (var i = 0; i < FLAT.length; i++) if (FLAT[i].j.k === jk && (!sk || FLAT[i].s.k === sk)) return FLAT[i];
    return null;
  }

  /* ---------------- estado global ---------------- */
  var cur = null;        // {j, s, i}
  var scene = null;      // cena atual (mutável)
  var scrEl = null;      // elemento .scr atual
  var svSeen = false;
  var OUTCOME = 'ok';
  var transcMode = 'manual';
  var transcLang = 'Português (Brasil)';
  var timers = [];
  function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; stopRec(); stopPlay(); }

  /* ---------------- navegação ---------------- */
  function pathOf(e) { return '/flow/' + e.j.k + '/' + e.s.k; }
  function track() { try { (window._uxa = window._uxa || []).push(['trackPageview', location.pathname]); } catch (e) {} }

  // vai para um estado nomeado, reconstruindo a cena
  function go(e, how, push) {
    if (!e) return;
    if (TRJ[e.j.k]) OUTCOME = e.s.k === 'indisponivel' ? 'fail' : 'ok';
    clearTimers();
    closeOverlays(true);
    cur = e;
    scene = e.s.s();
    render(how || 'fade');
    if (push !== false) { history.pushState({ p: pathOf(e) }, '', pathOf(e)); track(); }
    paintNav();
  }
  // marca que o protótipo chegou num estado nomeado por interação (sem reconstruir a tela)
  function mark(sk, jk) {
    var e = find(jk || cur.j.k, sk);
    if (!e || e === cur) return;
    cur = e;
    history.pushState({ p: pathOf(e) }, '', pathOf(e)); track();
    paintNav();
  }
  window.addEventListener('popstate', function () { var e = fromPath(); if (e) go(e, 'fade', false); });
  function fromPath() {
    var m = location.pathname.replace(/\/+$/, '').match(/^\/flow\/([^/]+)(?:\/([^/]+))?/);
    if (!m) return FLAT[0];
    return find(m[1], m[2]) || find(m[1]) || FLAT[0];
  }

  /* ---------------- render de telas ---------------- */
  function render(how) {
    var html, cls = 'scr';
    switch (scene.screen) {
      case 'chat': html = chatHTML(); cls += ' chat'; break;
      case 'svp': html = chatHTML(); cls += ' chat svp'; break;
      case 'me': html = meHTML(); cls += ' pg'; break;
      case 'settings': html = settingsHTML(); cls += ' pg'; break;
      case 'conversa': html = conversaHTML(); cls += ' pg'; break;
      case 'transc': html = transcHTML(); cls += ' pg'; break;
      case 'lock': html = lockHTML(); cls += ' lock'; break;
    }
    var el = document.createElement('div');
    el.className = cls;
    el.innerHTML = html;
    var old = scrEl;
    screensEl.appendChild(el);
    scrEl = el;
    $('.sbar').classList.toggle('light', scene.screen === 'lock');
    $('.homeind').classList.toggle('light', scene.screen === 'lock');
    if (old) {
      var a = how === 'forward' ? ['in-f', 'out-f'] : how === 'back' ? ['in-b', 'out-b'] : ['in-fade', 'out-fade'];
      el.classList.add(a[0]); old.classList.add(a[1]);
      var done = function () { if (old.parentNode) old.parentNode.removeChild(old); el.classList.remove(a[0]); };
      if (reduced()) done(); else setTimeout(done, 360);
    }
    bind(el);
    if (scene.screen === 'chat' || scene.screen === 'svp') afterChat(true);
    if (scene.sheet) openSheet(scene.sheet, true);
  }
  function reduced() { return document.documentElement.classList.contains('rm') || matchMedia('(prefers-reduced-motion: reduce)').matches; }

  /* ---------------- chat ---------------- */
  function chatHTML() {
    var g = scene.kind === 'group', sv = scene.kind === 'svp';
    var hd;
    if (sv) {
      hd = '<header class="hd"><div class="hd-row"><button class="ib cir" data-a="svBack" aria-label="Voltar">' + ic('arrow-left', 24) + '</button>' +
        '<button class="ib cir" data-a="svInfo" aria-label="Sobre visualização única">' + ic('once-header', 24) + '</button></div></header>';
    } else {
      hd = '<header class="hd"><div class="hd-row"><button class="ib" data-a="hdBack" aria-label="Voltar">' + ic('back', 24) + '</button>' +
        '<img class="av" src="' + (g ? 'assets/img/group.jpg' : VITOR.av) + '" alt="">' +
        '<div class="hd-tx"><div class="hd-nm">' + (g ? t('bff') : VITOR.name) + '</div><div class="hd-sub">' + (g ? 'Alice, Bruno, Márcia, Daniela, João' : 'online') + '</div></div>' +
        '<div class="hd-act"><button class="ib" data-a="noop" aria-label="Vídeo">' + ic('video', 24) + '</button><button class="ib" data-a="noop" aria-label="Ligar">' + ic('call', 24) + '</button></div></div>' +
        (scene.offline ? '<button class="net" data-a="reconnect">Sem conexão. Seu áudio será enviado assim que a conexão voltar.</button>' : '') +
        '</header>';
    }
    return hd + '<div class="thread"><div class="msgs"></div></div>' + (sv ? '' : '<div class="dock"></div><div class="side"></div>');
  }

  function msgSig(m) { return JSON.stringify([m.type, m.dir, m.trans, m.play === 'idle' ? 0 : m.play, m.speed, m.heard, m.status, m.opened, m.fwd, LANG, scene.kind]); }
  function msgHTML(m) {
    var g = scene.kind === 'group';
    if (m.type === 'sys') return '<div class="sysm" data-id="sys">O Phiz é um app seguro: criptografamos as mensagens para garantir uma plataforma confiável. Nem o Phiz consegue ler suas mensagens.</div>';
    if (m.type === 'day') return '<div class="day" data-id="day">Hoje</div>';
    var ticks = m.dir === 'out' ? (m.status === 'pend' ? '<span class="ck pend">' + CLOCK + '</span>' : '<span class="ck">' + ic('check2', 16) + '</span>') : '';
    var tm = '<span class="b-tm">11:22' + ticks + '</span>';
    var gav = (g && m.dir === 'in') ? '<img class="gav" src="' + VITOR.av + '" alt="">' : '';
    if (m.type === 'once') {
      var lb = m.opened ? t('opened') : 'Mensagem de voz';
      return '<div class="row ' + m.dir + '" data-id="' + m.id + '">' + gav + '<div class="bub tail" data-a="' + (m.dir === 'in' && !m.opened ? 'openOnce' : 'noop') + '" role="button" aria-label="' + lb + '">' +
        '<div class="b-once' + (m.opened ? ' opened' : '') + '">' + ic(m.opened ? 'once-dashed' : 'once', 22, 'o1') + '<span class="lb">' + lb + '</span>' + tm + '</div></div></div>';
    }
    var playing = m.play === 'playing';
    var nm = (g && m.dir === 'in') ? '<div class="b-nm">' + VITOR.name + '</div>' : '';
    var fw = m.fwd ? '<div class="b-fw">' + ic('forward', 16) + t('forwarded') + '</div>' : '';
    var q = m.quote ? '<div class="b-q"><div class="qn">' + m.quote + '</div><div class="qt">' + ic('mic-small', 14) + 'Mensagem de voz (0:12)</div></div>' : '';
    var av;
    if (playing) av = '<button class="spd" data-a="speed" aria-label="Velocidade">' + spd(m.speed) + '</button>';
    else if (m.fwd) av = '<div class="fwd">' + ic('micFilled', 24) + '</div>';
    else av = '<img src="' + (m.dir === 'out' ? ME_AV : VITOR.av) + '" alt="">';
    var dur = m.dir === 'out' ? m.dur : 12;
    var plB = '<button class="au-pl" data-a="play" aria-label="' + (playing ? 'Pausar' : 'Tocar') + '">' + ic(playing ? 'pause20' : 'play20', 20) + '</button>';
    var wv = '<div class="au-w">' + waveHTML(m.prog, m.heard && !playing) + '<span class="au-tm">' + fmt(playing || m.play === 'paused' ? m.prog * dur : dur) + '</span></div>';
    var avB = '<div class="au-av">' + av + '</div>';
    var au = '<div class="au">' + (m.dir === 'out' ? avB + plB + wv : plB + wv + avB) + '</div>';
    var ft;
    if (m.dir === 'out' || m.trans === 'none' || scene.kind === 'svp' && m.trans !== 'link') ft = '<div class="b-ft">' + tm + '</div>';
    else if (m.trans === 'link') ft = '<div class="b-ft"><button class="b-tr" data-a="transcribe">' + t('transcribe') + '</button>' + tm + '</div>';
    else if (m.trans === 'loading') ft = '<div class="b-ft"><span class="b-st">' + ic('spinner', 16, 'spin') + t('transcribing') + '</span>' + tm + '</div>';
    else if (m.trans === 'fail') ft = '<div class="b-ft"><span class="b-st">' + ic('info', 16) + t('unavailable') + '</span>' + tm + '</div>';
    else ft = '<div class="b-txt">' + t('transcript') + tm + '</div>';
    var rb = (m.dir === 'in' && m.play === 'done' && scene.kind !== 'svp') ? '<button class="rbtn" data-a="replyAudio" aria-label="Responder com áudio">' + ic('mic-filled', 24) + '</button>' : '';
    return '<div class="row ' + m.dir + '" data-id="' + m.id + '">' + gav + '<div class="bub tail b-au" data-lp="1">' + nm + fw + q + au + ft + '</div>' + rb + '</div>';
  }
  function spd(v) { return (v === 1 ? '1' : v === 1.5 ? '1.5' : '2') + 'x'; }

  // desenha/atualiza mensagens; só as novas animam
  function renderMsgs(animateNew) {
    var box = scrEl.querySelector('.msgs'); if (!box) return;
    var existing = {};
    $$('[data-id]', box).forEach(function (n) { if (n.parentNode === box) existing[n.getAttribute('data-id')] = n; });
    var prev = null;
    scene.msgs.forEach(function (m) {
      var sig = msgSig(m), n = existing[m.id];
      if (n && n._sig === sig) { delete existing[m.id]; prev = n; return; }
      var tmp = document.createElement('div'); tmp.innerHTML = msgHTML(m);
      var nn = tmp.firstChild; nn._sig = sig;
      if (n) { box.replaceChild(nn, n); delete existing[m.id]; }
      else {
        if (prev && prev.nextSibling) box.insertBefore(nn, prev.nextSibling); else if (prev) box.appendChild(nn); else box.insertBefore(nn, box.firstChild);
        if (animateNew) nn.classList.add('enter');
      }
      prev = nn;
    });
    Object.keys(existing).forEach(function (k) { existing[k].remove(); });
    if (scene.kind === 'svp') box.style.justifyContent = 'flex-start';
  }
  function scrollEnd() { var th = scrEl.querySelector('.thread'); if (th) th.scrollTop = th.scrollHeight; }

  function afterChat(first) {
    // retoma processos do estado (gravação, reprodução, transcrição)
    var c = scene.cmp;
    if (c && (c.mode === 'hold' || c.mode === 'locked')) { REC.bars = []; startRec(); }
    renderMsgs(!first);
    renderCmp();
    scrollEnd();
    if (c && c.mode === 'paused' && c.pv === 'playing') startPreview();
    scene.msgs.forEach(function (m) {
      if (m.play === 'playing') startPlay(m);
      if (m.trans === 'loading') runTranscribe(m, true);
    });
    if (scene.menu) later(function () { openMenu(scene.menu); }, first ? 380 : 0);
  }
  function msgById(id) { for (var i = 0; i < scene.msgs.length; i++) if (scene.msgs[i].id === id) return scene.msgs[i]; return null; }
  function rowOf(m) { return scrEl.querySelector('.msgs > [data-id="' + m.id + '"]'); }

  /* ---------------- composer ---------------- */
  var REC = { bars: [], timer: null };
  function cmpHTML() {
    var c = scene.cmp;
    if (c.mode === 'idle') {
      return '<div class="cmp">' +
        '<button class="ib" data-a="noop" aria-label="Anexar">' + ic('add', 24) + '</button>' +
        '<div class="field"><span class="ph">Mensagem</span><button class="ib" data-a="noop" aria-label="Figurinhas">' + ic('sticker', 24) + '</button><button class="ib" data-a="noop" aria-label="Câmera">' + ic('camera', 24) + '</button></div>' +
        '<button class="micb" data-mic="1" aria-label="Gravar áudio. Toque para gravar travado, segure para gravar segurando">' + ic('micFilled', 24) + '</button></div>';
    }
    if (c.mode === 'hold') {
      return '<div class="cmp hold"><span class="ib rd">' + ic('micFilled', 24) + '</span><span class="ctm">' + fmt(c.t) + '</span>' +
        '<span class="slide">' + ic('chevLeft', 16) + t('slide') + '</span>' +
        '<button class="bigmic" data-a="send" aria-label="Soltar para enviar">' + ic('micFilled', 32) + '</button></div>';
    }
    var rq = c.reply ? '<div class="rq"><div class="qn">' + c.reply + '</div><div class="qt">' + ic('mic-small', 16) + 'Mensagem de voz (0:12)</div><button class="ib" data-a="unreply" aria-label="Remover citação">' + ic('close-16', 16) + '</button></div>' : '';
    var mid;
    if (c.mode === 'locked') mid = '<div class="rec-w"><div class="wave"></div></div>';
    else mid = '<button class="ib" data-a="preview" aria-label="' + (c.pv === 'playing' ? 'Pausar prévia' : 'Ouvir prévia') + '">' + ic(c.pv === 'playing' ? 'pause20' : 'play20', 20) + '</button><div class="pv-w">' + waveHTML(c.pvProg || 0, false, pvBars()) + '</div>';
    return rq + '<div class="cmp"><button class="ib trash" data-a="trash" aria-label="Apagar gravação">' + ic('trash', 24) + '</button>' + mid +
      '<span class="ctm">' + fmt(c.mode === 'paused' && c.pv === 'playing' ? (c.pvProg || 0) * c.t : c.t) + '</span>' +
      '<button class="micb send" data-a="send" aria-label="Enviar">' + ic('send', 24) + '</button></div>';
  }
  function pvBars() {
    // resume as barras gravadas em 40 colunas
    var src = REC.bars.length ? REC.bars : H, out = [];
    for (var i = 0; i < 40; i++) out.push(src[Math.floor(i * src.length / 40)] || 2.6);
    return out;
  }
  function sideHTML() {
    var c = scene.cmp;
    if (c.mode === 'locked' || c.mode === 'paused') {
      var onceB = '<button class="sbtn' + (c.once ? ' on' : '') + '" data-a="once" aria-pressed="' + c.once + '" aria-label="Visualização única">' + ic(c.once ? 'onceFilled' : 'once', 24) + '</button>';
      var b2 = c.mode === 'locked' ? '<button class="sbtn" data-a="pause" aria-label="Pausar gravação">' + ic('pause', 24) + '</button>'
        : '<button class="sbtn" data-a="resume" aria-label="Continuar gravando">' + ic('mic', 24) + '</button>';
      return onceB + b2;
    }
    if (c.mode === 'hold') return '';
    return '';
  }
  function renderCmp() {
    var dock = scrEl.querySelector('.dock'); if (!dock) return;
    var c = scene.cmp;
    dock.innerHTML = cmpHTML();
    var side = scrEl.querySelector('.side');
    var sh = sideHTML();
    if (side._h !== sh) { side.innerHTML = sh; side._h = sh; }
    var lp = scrEl.querySelector('.lockp');
    if (c.mode === 'hold' && !lp) { lp = document.createElement('div'); lp.className = 'lockp'; lp.innerHTML = ic('lock', 20) + ic('chevUp', 16); scrEl.appendChild(lp); }
    if (c.mode !== 'hold' && lp) lp.remove();
    scrEl.style.setProperty('--dockH', dock.offsetHeight + 'px');
    if (c.mode === 'locked') drawLive();
  }
  function setMode(mode, opts) {
    Object.assign(scene.cmp, { mode: mode }, opts || {});
    renderCmp();
  }

  /* gravação simulada */
  function lvl() { var r = Math.random(); return r < .3 ? 2.6 : 4 + Math.round(Math.random() * 16); }
  function startRec() {
    stopRec();
    if (!REC.bars.length || scene.cmp.t === 0) { REC.bars = []; var n = Math.round(scene.cmp.t * 10); for (var i = 0; i < n; i++) REC.bars.push(lvl()); }
    var tick = 0;
    REC.timer = setInterval(function () {
      var c = scene.cmp; if (!c) return stopRec();
      var v = lvl(); REC.bars.push(v);
      c.t += .1; tick++;
      var tmEl = scrEl.querySelector('.ctm'); if (tmEl) tmEl.textContent = fmt(c.t);
      var big = scrEl.querySelector('.bigmic'); if (big) big.style.setProperty('--lvl', (.85 + v / 60).toFixed(2));
      if (c.mode === 'locked') pushLive(v);
    }, 100);
  }
  function stopRec() { if (REC.timer) clearInterval(REC.timer); REC.timer = null; }
  function drawLive() {
    var w = scrEl.querySelector('.rec-w .wave'); if (!w) return;
    var s = '', src = REC.bars.slice(-80);
    src.forEach(function (v) { s += '<i' + (v <= 2.6 ? ' class="s"' : '') + ' style="height:' + v + 'px"></i>'; });
    w.innerHTML = s;
  }
  function pushLive(v) {
    var w = scrEl.querySelector('.rec-w .wave'); if (!w) return;
    var i = document.createElement('i'); if (v <= 2.6) i.className = 's'; i.style.height = v + 'px'; w.appendChild(i);
    if (w.children.length > 80) w.removeChild(w.firstChild);
  }

  /* prévia */
  var PV = null;
  function startPreview() {
    stopPreview();
    var c = scene.cmp; c.pv = 'playing';
    var dur = Math.max(1, c.t);
    PV = setInterval(function () {
      c.pvProg = (c.pvProg || 0) + .05 / dur;
      if (c.pvProg >= 1) { c.pvProg = 0; c.pv = null; stopPreview(); renderCmp(); return; }
      var pw = scrEl.querySelector('.pv-w'); if (pw) setWave(pw, c.pvProg);
      var tmEl = scrEl.querySelector('.ctm'); if (tmEl) tmEl.textContent = fmt(c.pvProg * c.t);
    }, 50);
  }
  function stopPreview() { if (PV) clearInterval(PV); PV = null; }

  /* enviar / apagar */
  function sendRec() {
    var c = scene.cmp;
    if (!c || c.mode === 'idle') return;
    stopRec(); stopPreview();
    var m = c.once ? { id: 'o' + (++uid), type: 'once', dir: 'out', status: 'pend' } : outAudio({ dur: Math.max(1, Math.round(c.t)), status: 'pend', quote: c.reply || null });
    scene.msgs.push(m);
    Object.assign(c, { mode: 'idle', once: false, reply: null, t: 0, pv: null, pvProg: 0 });
    REC.bars = [];
    renderCmp();
    renderMsgs(true);
    scrollEnd();
    later(function () { m.status = 'read'; renderMsgs(false); }, 700);
    var j = cur.j.k;
    if (j === 'enviar') mark('enviado');
    else if (j === 'enviar-unica') mark('enviado');
    else if (j === 'receber') mark('resposta-enviada');
  }
  function discard() {
    stopRec(); stopPreview();
    var cmpEl = scrEl.querySelector('.cmp'); if (cmpEl) cmpEl.classList.add('del');
    var rq = scrEl.querySelector('.rq'); if (rq) rq.style.opacity = 0;
    later(function () {
      Object.assign(scene.cmp, { mode: 'idle', once: false, reply: null, t: 0, pv: null, pvProg: 0 });
      REC.bars = [];
      renderCmp();
      if (cur.j.k === 'enviar' || cur.j.k === 'enviar-unica') mark('inicio');
    }, reduced() ? 0 : 320);
  }

  /* gesto no microfone: toque = travado, segurar = segurando */
  var G = null, lastG = 0;
  function micDown(e) {
    if (scene.cmp.mode !== 'idle') return;
    e.preventDefault();
    var btn = e.currentTarget;
    btn.style.transform = 'scale(.92)';
    G = { x: e.clientX, y: e.clientY, held: false, t: setTimeout(function () {
      G.held = true;
      scene.cmp.t = 0; REC.bars = [];
      setMode('hold'); startRec();
      mark('segurando', cur.j.k === 'enviar' ? 'enviar' : null);
    }, 180) };
    window.addEventListener('pointermove', micMove);
    window.addEventListener('pointerup', micUp);
    window.addEventListener('pointercancel', micUp);
  }
  function micMove(e) {
    if (!G || !G.held) return;
    var dx = e.clientX - G.x, dy = e.clientY - G.y;
    var sl = scrEl.querySelector('.slide'); if (sl) sl.style.opacity = Math.max(.2, 1 + dx / 140);
    var lp = scrEl.querySelector('.lockp'); if (lp) lp.style.transform = 'translateY(' + Math.max(-24, Math.min(0, dy / 3)) + 'px)';
    if (dy < -70) { endGesture(); setMode('locked'); markLocked(); }
    else if (dx < -110) { endGesture(); discard(); }
  }
  function micUp() {
    if (!G) return;
    var held = G.held; endGesture();
    if (!held) { scene.cmp.t = 0; REC.bars = []; setMode('locked'); startRec(); markLocked(); }
    else sendRec();
  }
  function endGesture() {
    if (!G) return;
    clearTimeout(G.t); G = null; lastG = Date.now();
    window.removeEventListener('pointermove', micMove);
    window.removeEventListener('pointerup', micUp);
    window.removeEventListener('pointercancel', micUp);
    var b = scrEl.querySelector('.micb'); if (b) b.style.transform = '';
  }
  function markLocked() { if (cur.j.k === 'enviar' || cur.j.k === 'enviar-unica') mark('travado'); }

  /* ---------------- reprodução ---------------- */
  var PL = null;
  function startPlay(m) {
    stopPlay(true);
    scene.msgs.forEach(function (o) { if (o !== m && o.play === 'playing') { o.play = 'paused'; } });
    m.play = 'playing';
    renderMsgs(false);
    var dur = m.dir === 'out' ? m.dur : 12;
    PL = { m: m, iv: setInterval(function () {
      m.prog += (.05 * m.speed) / dur;
      var row = rowOf(m);
      if (m.prog >= 1) {
        m.prog = 0; m.play = 'done'; m.heard = true;
        stopPlay(true); renderMsgs(false);
        onFinished(m);
        return;
      }
      if (row) { setWave(row, m.prog); var tmEl = row.querySelector('.au-tm'); if (tmEl) tmEl.textContent = fmt(m.prog * dur); }
    }, 50) };
  }
  function stopPlay(silent) { if (PL) { clearInterval(PL.iv); PL = null; } }
  function onFinished(m) {
    var j = cur.j.k;
    if (scene.kind === 'svp') {
      later(function () { go(find('receber-unica', 'aberta'), 'back'); }, 600);
      return;
    }
    if (m.dir === 'in' && (j === 'receber' || j === 'receber-grupo')) mark('terminado');
  }

  /* ---------------- transcrição ---------------- */
  function runTranscribe(m, resumed) {
    m.trans = 'loading';
    if (!resumed) { renderMsgs(false); mark('transcrevendo'); }
    later(function () {
      m.trans = OUTCOME === 'ok' ? 'done' : 'fail';
      renderMsgs(false);
      if (cur.j.k === 'transcrever' || cur.j.k === 'transcrever-menu') mark(m.trans === 'done' ? 'transcrito' : 'indisponivel');
    }, 1600);
  }

  /* ---------------- menu de long press ---------------- */
  function openMenu(id) {
    var m = msgById(id); if (!m) return;
    var row = rowOf(m); if (!row) return;
    var bub = row.querySelector('.bub');
    var sr = scrEl.getBoundingClientRect(), br = bub.getBoundingClientRect();
    var k = sr.width / scrEl.offsetWidth || 1;
    var top = (br.top - sr.top) / k - 56;
    var bubH = br.height / k, menuH = 6 * 44, H0 = scrEl.offsetHeight;
    var maxTop = H0 - (56 + bubH + 8 + menuH) - 40;
    top = Math.max(70, Math.min(top, maxTop));
    var items = [['Responder', 'reply', 'mReply'], ['Encaminhar', 'forward', 'mOther'], ['Favoritar', 'star', 'mOther']];
    if (m.trans !== 'none') items.push(['Transcrever', 'transcribe', 'mTrans']);
    items.push(['Lembrete', 'bell', 'mOther'], ['Apagar', 'delete', 'mOther', 'dl']);
    var ov = document.createElement('div');
    ov.className = 'ovl'; ov.setAttribute('data-a', 'closeMenu');
    ov.innerHTML = '<div class="ovl-in" style="top:' + top + 'px">' +
      '<div class="emo">' + ['👍', '❤️', '😂', '😯', '😢', '🙏'].map(function (x, i) { return '<span style="animation-delay:' + (i * 25) + 'ms" data-a="mOther">' + x + '</span>'; }).join('') +
      '<span class="more" data-a="mOther">' + ic('add', 20) + '</span></div>' +
      '<div class="row in" style="padding:0">' + bub.outerHTML + '</div>' +
      '<div class="menu" role="menu">' + items.map(function (it) { return '<button role="menuitem" class="' + (it[3] || '') + '" data-a="' + it[2] + '" data-id="' + id + '">' + it[0] + ic(it[1], 22) + '</button>'; }).join('') + '</div></div>';
    $$('[data-a]', ov.querySelector('.row')).forEach(function (n) { n.removeAttribute('data-a'); });
    scrEl.appendChild(ov);
    scene.menu = id;
  }
  function closeMenu(cb) {
    var ov = scrEl && scrEl.querySelector('.ovl'); scene && (scene.menu = null);
    if (!ov) { if (cb) cb(); return; }
    ov.classList.add('closing');
    setTimeout(function () { ov.remove(); if (cb) cb(); }, reduced() ? 0 : 180);
  }

  /* ---------------- bottom sheets ---------------- */
  function openSheet(kind, instant) {
    closeSheet(true);
    var dim = document.createElement('div'); dim.className = 'dim'; dim.setAttribute('data-a', 'closeSheet');
    var sh = document.createElement('div'); sh.className = 'sheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
    if (kind === 'once') {
      sh.setAttribute('aria-label', 'Mensagem de visualização única');
      sh.innerHTML = '<button class="sh-x" data-a="closeSheet" aria-label="Fechar">' + ic('close', 24) + '</button>' +
        '<img class="sh-img" src="assets/img/coin.png" alt="">' +
        '<div class="sh-tt">Esta é uma mensagem de visualização única para maior privacidade</div>' +
        '<div class="sh-li">' + ic('once-dashed', 24) + '<span>Ela vai sumir da conversa depois que você fechar</span></div>' +
        '<div class="sh-li">' + ic('lock', 24) + '<span>Você não pode compartilhar, encaminhar, copiar, salvar nem fazer captura de tela.</span></div>' +
        '<button class="btn pri" data-a="sheetOk">Ok</button><button class="btn sec" data-a="learnMore">Saiba mais</button>';
    } else {
      sh.classList.add('sh-l');
      sh.setAttribute('aria-label', 'Idioma de transcrição');
      var L = ['Português (Brasil)', 'Alemão (Alemanha)', 'Alemão (Suíça)', 'Alemão (Áustria)', 'Cantonês (China continental)', 'Chinês (China continental)', 'Chinês (Hong Kong)', 'Chinês (Taiwan)', 'Coreano (Coréia do Sul)', 'Espanhol (Espanha)', 'Inglês (Estados Unidos)'];
      sh.innerHTML = '<div class="sh-tt">Idioma de transcrição</div><div class="grp lang" role="radiogroup">' +
        L.map(function (l) { return '<button class="it' + (l === transcLang ? ' on' : '') + '" role="radio" aria-checked="' + (l === transcLang) + '" data-a="pickLang" data-v="' + l + '"><span class="tx">' + l + '</span><span class="rad"></span></button>'; }).join('') +
        '</div><button class="btn pri" data-a="saveLang">Salvar</button>';
    }
    scrEl.appendChild(dim); scrEl.appendChild(sh);
    scene.sheet = kind;
    if (instant) { dim.style.animationDelay = sh.style.animationDelay = '.2s'; }
  }
  function closeSheet(instant, cb) {
    if (!scrEl) return;
    var dim = scrEl.querySelector('.dim'), sh = scrEl.querySelector('.sheet');
    if (scene) scene.sheet = null;
    if (!sh) { if (cb) cb(); return; }
    if (instant || reduced()) { dim && dim.remove(); sh.remove(); if (cb) cb(); return; }
    dim.classList.add('closing'); sh.classList.add('closing');
    setTimeout(function () { dim.remove(); sh.remove(); if (cb) cb(); }, 260);
  }
  function closeOverlays() { if (!scrEl) return; $$('.ovl,.dim,.sheet', scrEl).forEach(function (n) { n.remove(); }); }

  /* ---------------- Eu / Configurações ---------------- */
  function pgTop(back) {
    return '<div class="pg-top"><div class="hd-row">' + (back ? '<button class="ib cir" data-a="pgBack" aria-label="Voltar">' + ic('arrow-left', 24) + '</button>' : '') + '</div></div>';
  }
  function item(label, o) {
    o = o || {};
    var tag = o.a ? 'button' : 'div';
    return '<' + tag + ' class="it' + (o.cls ? ' ' + o.cls : '') + '"' + (o.a ? ' data-a="' + o.a + '"' : '') + '>' + (o.icon || '') +
      '<span class="tx">' + label + (o.sub ? '<small>' + o.sub + '</small>' : '') + '</span>' + (o.val ? '<span class="val">' + o.val + '</span>' : '') +
      (o.right || (o.chev === false ? '' : '<span class="chev">' + ic('chevron', 16) + '</span>')) + '</' + tag + '>';
  }
  function meHTML() {
    var tabs = [['Conversas', 'me-MessageFilled', 1], ['Chamadas', 'me-CallFilled'], ['Descobrir', 'me-DiscoverFilled'], ['Contatos', 'me-PeopleFilled'], ['Eu', 'me-PersonFilled', 0, 1]];
    return '<div class="pg-top"><div class="hd-row" style="justify-content:flex-end"><button class="ib" data-a="noop" aria-label="QR code">' + ic('me-QrCodeOutline', 24) + '</button></div></div>' +
      '<div class="pg-sc"><div class="me-hd"><img class="me-av" src="' + ME_AV + '" alt="">' +
      '<div class="me-nm">Arthur Coimbra</div><div class="me-id">Phiz ID: 116342</div>' +
      '<div class="me-prot">' + li('shield', 16) + t('prot') + '</div></div>' +
      '<div class="grp" style="margin-top:24px">' + item('Perfil Social', { icon: '<img class="sav" src="assets/img/arthur-social.jpg" alt="">', sub: '@arthurzinho', a: 'noop' }) + item('Convidar amigos', { icon: li('people'), a: 'noop' }) + '</div>' +
      '<div class="grp" style="margin-top:16px">' + item('Configurações', { icon: li('gear'), a: 'goSettings' }) + item('Carteira', { icon: li('wallet'), a: 'noop' }) + item('Favoritos', { icon: li('heart'), a: 'noop' }) + item('Lembretes', { icon: li('clock'), a: 'noop' }) + '</div>' +
      '<div class="grp" style="margin-top:16px">' + item('Central de ajuda', { icon: li('help'), a: 'noop' }) + item('Sair', { icon: li('logout'), a: 'noop', chev: false }) + '</div></div>' +
      '<nav class="tabbar">' + tabs.map(function (x) { return '<span class="tab' + (x[3] ? ' on' : '') + '">' + ic(x[1], 24) + x[0] + (x[2] ? '<b class="bdg">1</b>' : '') + '</span>'; }).join('') + '</nav>';
  }
  function settingsHTML() {
    return pgTop(true) + '<div class="pg-sc"><h1 class="pg-tt">Configurações</h1>' +
      '<div class="grp-t">Conta</div><div class="grp">' + item('Segurança da conta', { icon: li('shield'), a: 'noop' }) + item('Privacidade', { icon: li('lock'), a: 'noop' }) + '</div>' +
      '<div class="grp-t">Notificações</div><div class="grp">' + item('Notificações de mensagens', { icon: li('bell'), a: 'noop' }) + item('Notificações sociais', { icon: li('at'), a: 'noop' }) + '</div>' +
      '<div class="grp-t">Conversas e mídia</div><div class="grp">' + item('Conversa', { icon: li('msg'), a: 'goConversa' }) + item('Armazenamento', { icon: li('archive'), a: 'noop' }) + item('Mídia e rede', { icon: li('wifi'), a: 'noop' }) + '</div>' +
      '<div class="grp-t">App</div><div class="grp">' + item('Idioma', { icon: li('globe'), a: 'noop' }) + item('Tema', { icon: li('sun'), a: 'noop' }) + item('Sobre', { icon: li('info'), a: 'noop' }) + '</div></div>';
  }
  function conversaHTML() {
    return pgTop(true) + '<div class="pg-sc"><h1 class="pg-tt">Conversa</h1><div class="grp" style="margin-top:16px">' +
      item('Papel de parede', { a: 'noop' }) + item('Prefiro digitar a falar', { a: 'noop' }) + item('Timer padrão de mensagens', { val: 'Desativado', a: 'noop' }) +
      item('Transcrição de mensagens de voz', { a: 'goTransc' }) + item('Bloqueio de conversas', { a: 'noop' }) + '</div>' +
      '<div class="grp" style="margin-top:24px">' + item('Limpar todas as conversas', { cls: 'red', chev: false, a: 'noop' }) + '</div></div>';
  }
  function transcHTML() {
    var opts = [['auto', 'Automático', 'As transcrições são exibidas automaticamente quando um áudio é enviado'], ['manual', 'Manualmente', 'Toque em Transcrever quando quiser uma transcrição'], ['never', 'Nunca', 'Não mostrar as transcrições']];
    return pgTop(true) + '<div class="pg-sc"><h1 class="pg-tt">Transcrição de mensagens de voz</h1>' +
      '<p class="pg-desc">Escolha como gostaria de receber as transcrições. Você pode mudar essa configuração a qualquer momento.</p>' +
      '<div class="grp-t">Receber transcrições</div><div class="grp" role="radiogroup">' +
      opts.map(function (o) { return '<button class="it' + (transcMode === o[0] ? ' on' : '') + '" role="radio" aria-checked="' + (transcMode === o[0]) + '" data-a="pickMode" data-v="' + o[0] + '"><span class="tx">' + o[1] + '<small>' + o[2] + '</small></span><span class="rad"></span></button>'; }).join('') +
      '</div><div class="grp-t">Configurações</div><div class="grp">' + item('Idioma de transcrição', { val: '<span id="langVal">' + transcLang + '</span>', a: 'openLang' }) + '</div></div>';
  }
  function lockHTML() {
    return '<button class="ntf" data-a="openPush" aria-label="Abrir notificação de Vitor Farias">' +
      '<span class="pa"><img src="assets/img/push-avatar.jpg" alt=""><span class="bd">' + ic('push-badge', 12) + '</span></span>' +
      '<span class="nb"><span class="nn">Vitor Farias<span>9:41 AM</span></span><span class="nt">🎤 Mensagem de voz (0:12)</span></span></button>';
  }

  /* ---------------- ações ---------------- */
  var A = {
    noop: function (el) { el.animate && !reduced() && el.animate([{ transform: 'scale(1)' }, { transform: 'scale(.96)' }, { transform: 'scale(1)' }], { duration: 200 }); },
    hdBack: function () { toast('Fora deste fluxo'); },
    play: function (el) {
      var m = msgOf(el); if (!m) return;
      if (m.play === 'playing') { stopPlay(); m.play = 'paused'; renderMsgs(false); return; }
      if (m.play === 'done') m.prog = 0;
      startPlay(m);
      var j = cur.j.k;
      if (m.dir === 'in' && (j === 'receber' || j === 'receber-grupo')) mark('tocando');
      if (scene.kind === 'svp') mark('tocando');
    },
    speed: function (el) { var m = msgOf(el); m.speed = m.speed === 1 ? 1.5 : m.speed === 1.5 ? 2 : 1; renderMsgs(false); },
    replyAudio: function (el) {
      var m = msgOf(el);
      scene.cmp.reply = VITOR.name; scene.cmp.t = 0; REC.bars = [];
      setMode('locked'); startRec(); scrollEnd();
      if (cur.j.k === 'receber' || cur.j.k === 'receber-grupo') mark('respondendo');
    },
    unreply: function () { scene.cmp.reply = null; renderCmp(); },
    transcribe: function (el) { runTranscribe(msgOf(el)); },
    send: function () { if (G || Date.now() - lastG < 350) return; sendRec(); },
    trash: discard,
    pause: function () { stopRec(); setMode('paused', { pvProg: 0, pv: null }); if (cur.j.k === 'enviar') mark('pausado'); },
    resume: function () { stopPreview(); setMode('locked', { pv: null }); startRec(); if (cur.j.k === 'enviar') mark('travado'); },
    preview: function () {
      var c = scene.cmp;
      if (c.pv === 'playing') { stopPreview(); c.pv = null; renderCmp(); return; }
      startPreview(); renderCmp(); if (cur.j.k === 'enviar') mark('ouvindo');
    },
    once: function () { var c = scene.cmp; c.once = !c.once; var side = scrEl.querySelector('.side'); side._h = null; renderCmp(); if (cur.j.k === 'enviar-unica') mark(c.once ? 'unica-ligada' : 'travado'); },
    openOnce: function () {
      if (!svSeen) { go(find('receber-unica', 'aviso'), 'forward'); }
      else go(find('receber-unica', 'player'), 'forward');
    },
    svBack: function () { go(find('receber-unica', 'aberta'), 'back'); },
    svInfo: function () { openSheet('once'); },
    sheetOk: function () { svSeen = true; closeSheet(false, function () { if (cur.s.k === 'aviso') mark('player'); }); },
    learnMore: function () { toast('Abriria a Central de ajuda'); },
    closeSheet: function () { if (scene.sheet === 'once') svSeen = true; closeSheet(false, function () { if (cur.s.k === 'aviso') mark('player'); if (cur.s.k === 'idioma') mark('transcricao'); }); },
    closeMenu: function (el, ev) { if (ev.target.closest('.menu,.emo')) return; closeMenu(function () { if (cur.s.k === 'menu') mark('recebido'); }); },
    mTrans: function (el) { var id = el.getAttribute('data-id'); closeMenu(function () { runTranscribe(msgById(id)); }); },
    mReply: function (el) { closeMenu(function () { A.replyAudio(el); }); },
    mOther: function () { toast('Fora deste fluxo'); },
    goSettings: function () { go(find('configuracoes', 'configuracoes'), 'forward'); },
    goConversa: function () { go(find('configuracoes', 'conversa'), 'forward'); },
    goTransc: function () { go(find('configuracoes', 'transcricao'), 'forward'); },
    pgBack: function () { var p = { configuracoes: 'eu', conversa: 'configuracoes', transcricao: 'conversa', idioma: 'conversa' }[cur.s.k]; if (p) go(find('configuracoes', p), 'back'); },
    pickMode: function (el) {
      transcMode = el.getAttribute('data-v');
      $$('[data-a="pickMode"]', scrEl).forEach(function (b) { var on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    openLang: function () { openSheet('lang'); mark('idioma'); },
    pickLang: function (el) {
      $$('[data-a="pickLang"]', scrEl).forEach(function (b) { var on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    },
    saveLang: function () {
      var on = scrEl.querySelector('[data-a="pickLang"].on'); if (on) transcLang = on.getAttribute('data-v');
      closeSheet(false, function () { var v = $('#langVal', scrEl); if (v) v.textContent = transcLang; toast('Idioma de transcrição salvo'); mark('transcricao'); });
    },
    openPush: function () { go(find('receber', 'recebido'), 'fade'); },
    reconnect: function (el) {
      el.textContent = 'Conectado'; el.classList.add('ok');
      later(function () { el.classList.add('gone'); scene.msgs.forEach(function (m) { if (m.status === 'pend') m.status = 'read'; }); renderMsgs(false); mark('entregue'); }, 1200);
    }
  };
  function msgOf(el) { var row = el.closest('.msgs > [data-id]'); return row ? msgById(row.getAttribute('data-id')) : null; }

  function bind(el) {
    el.addEventListener('click', function (ev) {
      var a = ev.target.closest('[data-a]'); if (!a || !el.contains(a)) return;
      var fn = A[a.getAttribute('data-a')]; if (fn) fn(a, ev);
    });
    el.addEventListener('pointerdown', function (ev) {
      var mic = ev.target.closest('[data-mic]');
      if (mic) { micDown({ currentTarget: mic, clientX: ev.clientX, clientY: ev.clientY, preventDefault: function () { ev.preventDefault(); } }); return; }
      var bub = ev.target.closest('[data-lp]');
      if (bub && !ev.target.closest('button') && !el.querySelector('.ovl') && scene.kind !== 'svp') lpStart(bub, ev);
    });
  }
  /* long press */
  var LP = null;
  function lpStart(bub, ev) {
    var row = bub.closest('.msgs > [data-id]'); if (!row || !row.classList.contains('in')) return;
    bub.classList.add('pressing');
    LP = { bub: bub, x: ev.clientX, y: ev.clientY, t: setTimeout(function () {
      bub.classList.remove('pressing'); var id = row.getAttribute('data-id'); LP = null;
      if (navigator.vibrate) navigator.vibrate(10);
      openMenu(id);
      if (cur.j.k === 'transcrever-menu') mark('menu');
    }, 450) };
    var cancel = function (e) {
      if (e.type === 'pointermove' && Math.hypot(e.clientX - (LP ? LP.x : 0), e.clientY - (LP ? LP.y : 0)) < 8) return;
      if (LP) { clearTimeout(LP.t); LP.bub.classList.remove('pressing'); LP = null; }
      window.removeEventListener('pointerup', cancel); window.removeEventListener('pointermove', cancel); window.removeEventListener('pointercancel', cancel);
    };
    window.addEventListener('pointerup', cancel); window.addEventListener('pointermove', cancel); window.addEventListener('pointercancel', cancel);
  }
  // impede o menu de contexto do sistema no long press
  document.addEventListener('contextmenu', function (e) { if (e.target.closest('#phone')) e.preventDefault(); });

  /* ---------------- toast ---------------- */
  var tt = null;
  function toast(msg) {
    var el = $('#toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(tt); tt = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  /* ---------------- moldura: abas, jornadas, notas, simular ---------------- */
  var LU = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var TABS = [
    { k: 'env', t: 'Enviar áudio', ic: LU('<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v1a7 7 0 01-14 0v-1M12 18v4"/>'), j: ['enviar', 'sem-conexao'] },
    { k: 'rec', t: 'Receber áudio', ic: LU('<path d="M2 10v3M6 6v11M10 3v18M14 8v7M18 5v13M22 10v3"/>'), j: ['receber', 'receber-grupo', 'casos'] },
    { k: 'uni', t: 'Visualização única', ic: LU('<path d="M12 3a9 9 0 109 9" stroke-dasharray="2.6 2.6"/><path d="M12 3a9 9 0 019 9"/><path d="M10.5 9.5L12.5 8v8"/>'), j: ['enviar-unica', 'receber-unica'] },
    { k: 'tra', t: 'Transcrição', ic: LU('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 15h4M15 15h2M7 11h2M13 11h4"/>'), j: ['transcrever', 'transcrever-menu', 'configuracoes'] },
    { k: 'ntf', t: 'Notificação', ic: LU('<path d="M6 8a6 6 0 0112 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 003.4 0"/>'), j: ['notificacao'] }
  ];
  var JCOL = ['#19B852', '#1679E2', '#8A5CF6', '#0FA3B1'];
  var TRJ = { transcrever: 1, 'transcrever-menu': 1 };
  function tabOf(e) { for (var i = 0; i < TABS.length; i++) if (TABS[i].j.indexOf(e.j.k) >= 0) return TABS[i]; return TABS[0]; }
  function jByKey(k) { for (var i = 0; i < J.length; i++) if (J[i].k === k) return J[i]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function langPill() { return '<div class="em-lang" role="group" aria-label="Idioma dos textos"><button data-lang="pt" class="' + (LANG === 'pt' ? 'em-on' : '') + '">PT</button><button data-lang="en" class="' + (LANG === 'en' ? 'em-on' : '') + '">Figma</button></div>'; }
  function paintNav() {
    var T = tabOf(cur), tabs = $('#tabs'), left = tabs.scrollLeft;
    tabs.innerHTML = TABS.map(function (x) { var on = x === T; return '<button class="em-tab' + (on ? ' em-on' : '') + '" role="tab" aria-selected="' + on + '" data-tab="' + x.k + '">' + x.ic + x.t + '</button>'; }).join('');
    tabs.scrollLeft = left;
    $('#sideTitle').textContent = T.t;
    var jn = $('#navList'), keep = jn._tab === T.k ? jn.scrollTop : 0; jn._tab = T.k;
    jn.innerHTML = T.j.map(function (jk, n) {
      var j = jByKey(jk), here = j === cur.j;
      return '<div class="em-j"><div class="em-j-title"><span class="em-j-n" style="background:' + JCOL[n % JCOL.length] + '">' + (n + 1) + '</span>' + j.t + (j.extra ? '<span class="em-j-tag">fora do Figma</span>' : '') + '</div>' +
        j.states.map(function (s) { var on = here && s === cur.s; return '<button class="em-step' + (on ? ' em-cur' : '') + '" data-j="' + j.k + '" data-s="' + s.k + '"' + (on ? ' aria-current="page"' : '') + '>' + s.t + '</button>'; }).join('') +
        (here ? '<div class="em-notes"><div class="em-note"><span class="em-note-tag">Nota</span>' +
          '<h4>' + esc(cur.s.t) + '</h4><ul><li>' + esc(cur.s.d) + '</li><li><b>Como interagir:</b> ' + cur.s.h + '</li></ul>' +
          '<h4>Micro-interações</h4><ul>' + cur.s.mi.map(function (k) { return '<li>' + esc(MI[k]) + '</li>'; }).join('') + '</ul>' +
          '<div class="em-note-row"><button data-copy="state">Copiar anotações</button><button data-copy="all">Copiar todas</button></div></div></div>' : '') +
        '</div>';
    }).join('');
    jn.scrollTop = keep;
    var curBtn = jn.querySelector('.em-cur');
    if (curBtn) { var r = curBtn.getBoundingClientRect(), jr = jn.getBoundingClientRect(); if (r.top < jr.top || r.bottom > jr.bottom) jn.scrollTop += r.top - jr.top - 60; }
    // simular (como no protótipo desktop: só aparece onde faz sentido) + opções no celular
    var sim = '';
    if (T.k === 'tra') sim += '<label for="simTr">Ao transcrever, simular</label><select id="simTr"><option value="ok"' + (OUTCOME === 'ok' ? ' selected' : '') + '>Transcrição concluída</option><option value="fail"' + (OUTCOME === 'fail' ? ' selected' : '') + '>Transcrição indisponível</option></select>' +
      '<small>Cada passo da lista já escolhe a condição certa. Mude aqui para testar livremente.</small>';
    sim += '<div class="em-mob">' + langPill() + '<button class="em-rm" data-rm="1" aria-pressed="' + rmOn() + '">Reduzir movimento</button></div>';
    var simEl = $('#sim'); simEl.innerHTML = sim; simEl.classList.toggle('only-mob', T.k !== 'tra');
    $$('.em-top .em-lang button').forEach(function (b) { b.classList.toggle('em-on', b.getAttribute('data-lang') === LANG); });
    $('#optMotion').setAttribute('aria-pressed', rmOn());
    document.title = cur.s.t + ' · ' + cur.j.t + ' · PhizChat';
  }
  function rmOn() { return document.documentElement.classList.contains('rm'); }
  function miText(e) { return e.s.mi.map(function (k) { return '- ' + MI[k]; }).join('\n'); }
  function allNotes() {
    return J.map(function (j) {
      var seen = {}, lines = [];
      j.states.forEach(function (s) { s.mi.forEach(function (k) { if (!seen[k]) { seen[k] = 1; lines.push('- ' + MI[k]); } }); });
      return '## Micro-interações — ' + j.t + '\n' + lines.join('\n');
    }).join('\n\n');
  }
  function copy(txt) {
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast('Anotações copiadas'); }, function () { toast('Não deu para copiar aqui'); });
  }
  function setLang(l) { LANG = l; try { localStorage.setItem('flowLang', LANG); } catch (er) {} go(cur, 'fade', false); }
  function toggleRm() { document.documentElement.classList.toggle('rm'); paintNav(); }
  $('#navwrap').addEventListener('click', function (ev) {
    var tb = ev.target.closest('[data-tab]');
    if (tb) { var T = TABS.filter(function (x) { return x.k === tb.getAttribute('data-tab'); })[0]; if (T !== tabOf(cur)) go(find(T.j[0]), 'fade'); return; }
    var b = ev.target.closest('.em-step');
    if (b) {
      var e = find(b.getAttribute('data-j'), b.getAttribute('data-s'));
      go(e, (cur && e.j === cur.j) ? (e.i > cur.i ? 'forward' : 'back') : 'fade');
      navClose(); return;
    }
    var c = ev.target.closest('[data-copy]');
    if (c) { copy(c.getAttribute('data-copy') === 'all' ? allNotes() : '## Micro-interações — ' + cur.j.t + ' · ' + cur.s.t + '\n' + miText(cur)); return; }
    var lg = ev.target.closest('[data-lang]'); if (lg) { setLang(lg.getAttribute('data-lang')); return; }
    if (ev.target.closest('[data-rm]')) toggleRm();
  });
  $('#navwrap').addEventListener('change', function (ev) { if (ev.target.id === 'simTr') OUTCOME = ev.target.value; });
  $('.em-top .em-lang').addEventListener('click', function (ev) { var b = ev.target.closest('[data-lang]'); if (b) setLang(b.getAttribute('data-lang')); });
  $('#optMotion').addEventListener('click', toggleRm);
  function step(d) {
    var i = FLAT.indexOf(cur) + d; if (i < 0 || i >= FLAT.length) return;
    go(FLAT[i], FLAT[i].j === cur.j ? (d > 0 ? 'forward' : 'back') : 'fade');
  }
  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input,select')) return;
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'Escape') navClose();
  });
  function navOpen() { $('#app').classList.add('navopen'); }
  function navClose() { $('#app').classList.remove('navopen'); }
  $('#navOpen').addEventListener('click', navOpen);
  $('#navClose').addEventListener('click', navClose);
  $('#app').addEventListener('click', function (e) { if (e.target === $('#app')) navClose(); });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('rm');
  try { var sl = localStorage.getItem('flowLang'); if (sl === 'en' || sl === 'pt') LANG = sl; } catch (er) {}

  /* escala do aparelho no desktop */
  function fit() {
    var k = Math.min(1, (innerHeight - 56 - 96) / 852, (innerWidth - 312 - 48) / 393);
    $('#phone').style.setProperty('--k', k.toFixed(3));
  }
  addEventListener('resize', fit); fit();

  /* início */
  var first = fromPath();
  cur = first; if (TRJ[first.j.k]) OUTCOME = first.s.k === 'indisponivel' ? 'fail' : 'ok';
  scene = first.s.s();
  render('none');
  history.replaceState({ p: pathOf(first) }, '', pathOf(first));
  paintNav();
})();
