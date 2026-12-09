/*
 * Treino Certo — Landing page VSL
 * Relógio da oferta, pop-up do cupom, VSL animada, prévia do app, animação do glúteo, CTAs com UTM.
 * JavaScript puro, sem dependências. Configuração em js/config.js.
 */
(function () {
  'use strict';

  var CFG = window.TC_CONFIG || {};
  var DEMOS = window.TC_DEMOS || {};
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* armazenamento indisponível */ } },
    sget: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    sset: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* idem */ } },
  };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var setText = function (sel, txt) { $$(sel).forEach(function (el) { el.textContent = txt; }); };
  var money = function (s) { return parseFloat(String(s).replace(/[^\d,]/g, '').replace(',', '.')) || 0; };
  var fmtBRL = function (n) { return 'R$ ' + n.toFixed(2).replace('.', ','); };

  /* ═════════ 1. Dados da oferta no HTML ═════════ */
  var price = CFG.price || {};
  var coupon = CFG.coupon || {};
  function fillOffer() {
    if (price.from) setText('[data-price-from]', price.from);
    if (price.now) setText('[data-price-now]', price.now);
    setText('[data-price-note]', price.note || '');
    if (!price.note) $$('[data-price-note]').forEach(function (e) { e.hidden = true; });
    if (coupon.code) setText('[data-coupon-code]', coupon.code);
    if (CFG.guaranteeDays) setText('[data-guarantee]', String(CFG.guaranteeDays));
    var save = money(price.from) - money(price.now);
    if (save > 0) {
      setText('[data-savings]', fmtBRL(save));
      var pctN = Math.round((save / money(price.from)) * 100);
      $$('.offer-ribbon').forEach(function (e) { e.textContent = pctN + '% OFF'; });
      setText('[data-pct]', pctN + '%'); // "96%" na faixa do topo, selos e pop-up
      // "Menos de R$ X por dia no primeiro mês" (30 dias, arredondado para cima no centavo)
      setText('[data-per-day]', fmtBRL(Math.ceil((money(price.now) / 30) * 100) / 100));
    }
    fillFooter();
  }

  /* Rodapé: empresa, responsável pelo site (Beriz Digital), e-mail e logo */
  function fillFooter() {
    var l = CFG.legal || {};
    setText('[data-year]', String(new Date().getFullYear()));
    if (l.company) setText('[data-company]', l.company);
    if (l.siteOwner) setText('[data-owner]', l.siteOwner);
    if (l.email) {
      setText('[data-email]', l.email);
      $$('[data-email-link]').forEach(function (a) { a.href = 'mailto:' + l.email; });
    }
    var extra = [];
    if (l.document) extra.push(l.document);
    if (l.responsible) extra.push('Responsável técnico: ' + l.responsible);
    $$('[data-legal-extra]').forEach(function (e) { e.textContent = extra.join(' · '); e.hidden = !extra.length; });
    // logo da Beriz: só aparece se o arquivo existir; senão fica o nome em texto
    $$('[data-owner-logo]').forEach(function (img) {
      if (!l.ownerLogo) return;
      img.onload = function () { img.hidden = false; img.parentNode.classList.add('has-logo'); };
      img.src = l.ownerLogo;
    });
  }

  /* ═════════ 2. Relógio da oferta (real: ao zerar, o desconto acaba) ═════════ */
  var timer = CFG.timer || {};
  var deadline = (function () {
    if (timer.deadline) {
      var d = Date.parse(timer.deadline);
      if (!isNaN(d)) return d;
    }
    var KEY = 'tc-vsl-deadline';
    var saved = Number(store.get(KEY));
    if (saved && saved > 0) return saved;
    var dl = Date.now() + (timer.hours || 3) * 3600 * 1000;
    store.set(KEY, String(dl));
    return dl;
  })();
  var expired = false;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  // dia final no letreiro ("25/12"), a partir do prazo
  (function () {
    var dd = new Date(deadline);
    setText('[data-deadline-day]', pad(dd.getDate()) + '/' + pad(dd.getMonth() + 1));
  })();
  function tickClock() {
    var left = Math.max(0, deadline - Date.now());
    var s = Math.floor(left / 1000);
    var d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    // relógio compacto: "16d 05:23:11" quando falta mais de 1 dia; senão "05:23:11"
    setText('[data-countdown]', (d ? d + 'd ' : '') + pad(h) + ':' + pad(m) + ':' + pad(sec));
    // caixas da contagem de Natal (dias / horas / min / seg)
    setText('[data-cd="d"]', pad(d));
    setText('[data-cd="h"]', pad(h));
    setText('[data-cd="m"]', pad(m));
    setText('[data-cd="s"]', pad(sec));
    if (left <= 0 && !expired) expire();
  }

  /* ═════════ Natal: árvore (SVG) e neve ═════════ */
  var TREE =
    '<svg viewBox="0 0 80 100" role="img" aria-label="Árvore de Natal">' +
    '<defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fbf7f"/><stop offset="1" stop-color="#17704a"/></linearGradient></defs>' +
    '<rect x="35" y="82" width="10" height="12" rx="2" fill="#7a4a2a"/>' +
    '<path d="M40 14 L62 44 H52 L68 64 H56 L72 86 H8 L24 64 H12 L28 44 H18 Z" fill="url(#tg)"/>' +
    '<path d="M26 50 Q40 58 56 47 M20 70 Q40 80 62 67" fill="none" stroke="#f5c451" stroke-width="2" stroke-linecap="round" opacity=".9"/>' +
    '<g class="tree-lights">' +
    '<circle cx="33" cy="40" r="3" fill="#ff4d5e"/><circle cx="48" cy="52" r="3" fill="#f5c451"/>' +
    '<circle cx="28" cy="60" r="3" fill="#d4a5f2"/><circle cx="52" cy="66" r="3.2" fill="#ff4d5e"/>' +
    '<circle cx="38" cy="74" r="3" fill="#f5c451"/><circle cx="22" cy="80" r="3" fill="#ff4d5e"/>' +
    '<circle cx="60" cy="80" r="3" fill="#d4a5f2"/></g>' +
    '<path class="tree-star" d="M40 2l3.2 6.6 7.2 1-5.2 5.1 1.2 7.2L40 18.5l-6.4 3.4 1.2-7.2-5.2-5.1 7.2-1z" fill="#f5c451"/>' +
    '</svg>';
  function initXmas() {
    $$('[data-tree]').forEach(function (el) { el.innerHTML = TREE; });
    if (reduce) return; // sem neve para quem pede menos movimento
    $$('.snow').forEach(function (box) {
      var html = '';
      for (var k = 0; k < 26; k++) {
        var size = 3 + Math.random() * 5;
        html += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;width:' + size.toFixed(1) + 'px;height:' + size.toFixed(1) +
          'px;animation-duration:' + (7 + Math.random() * 9).toFixed(1) + 's;animation-delay:-' + (Math.random() * 14).toFixed(1) +
          's;opacity:' + (0.35 + Math.random() * 0.5).toFixed(2) + '"></i>';
      }
      box.innerHTML = html;
    });
  }
  function expire() {
    expired = true;
    $$('[data-active-only]').forEach(function (e) { e.hidden = true; });
    $('#topbar').hidden = true;
    $('#topbar-expired').hidden = false;
    if (timer.priceAfterExpire) setText('[data-price-now]', timer.priceAfterExpire);
    $$('.price-teaser').forEach(function (e) { e.textContent = 'A oferta de Natal terminou.'; });
    $$('[data-expire-text]').forEach(function (e) { e.textContent = e.getAttribute('data-expire-text'); });
    $$('#sticky .st-time').forEach(function (e) { e.textContent = 'acesso imediato'; });
    $$('[data-coupon-status]').forEach(function (e) { e.hidden = true; });
    closeModal();
    updateCheckoutLinks();
  }

  /* ═════════ 3. Botões de compra (UTMs + cupom) ═════════ */
  var PASS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid', 'src', 'sck'];
  var couponApplied = store.get('tc-vsl-coupon') === '1';
  function checkoutHref() {
    if (!CFG.checkoutUrl) return '#oferta';
    // depois que o relógio zera, pode ir para outra oferta (preço cheio) — ver timer.checkoutUrlAfterExpire
    var base = expired && timer.checkoutUrlAfterExpire ? timer.checkoutUrlAfterExpire : CFG.checkoutUrl;
    try {
      var url = new URL(base);
      var here = new URLSearchParams(window.location.search);
      PASS.forEach(function (k) {
        var v = here.get(k);
        if (v && !url.searchParams.has(k)) url.searchParams.set(k, v);
      });
      // Enquanto a oferta vale, o cupom vai junto (o preço da oferta depende dele)
      if (!expired && coupon.code && coupon.urlParam) url.searchParams.set(coupon.urlParam, coupon.code);
      return url.toString();
    } catch (e) {
      return base;
    }
  }
  function updateCheckoutLinks() {
    $$('[data-cta="checkout"]').forEach(function (a) { a.href = checkoutHref(); });
  }
  function showCouponApplied() {
    if (expired) return;
    $$('[data-coupon-status]').forEach(function (e) { e.hidden = false; });
  }

  /* ═════════ 4. Pop-up do cupom ═════════ */
  var modal = $('#coupon-modal');
  var lastFocus = null;
  function openModal() {
    if (!modal || expired || !modal.hidden || store.sget('tc-vsl-popup') === '1') return;
    store.sset('tc-vsl-popup', '1');
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    // já girou antes (nesta máquina)? mostra direto o presente; senão, a roleta
    if (store.get('tc-vsl-spun') === '1') showResult(false);
    var first = $('[data-step]:not([hidden]) [data-spin], [data-step]:not([hidden]) [data-copy], [data-step]:not([hidden]) [data-apply]', modal);
    if (first) first.focus();
  }

  /* ═════════ 4b. Roleta de Natal ═════════
     A roleta SEMPRE para no desconto real da oferta (o único preço que o checkout cobra).
     Por isso a página diz "todo giro ganha um presente" e nunca fala em sorte ou sorteio. */
  var spun = false;
  function buildWheel() {
    var el = $('[data-wheel]', modal);
    if (!el) return null;
    var pctN = Math.round(((money(price.from) - money(price.now)) / money(price.from)) * 100) || 0;
    // fatias decorativas sempre MENORES que o desconto real; a de ouro é o desconto da oferta
    var vals = [10, 30, pctN, 20, 50, 15, 70, 40].map(function (v, k) { return k === 2 ? v : Math.min(v, pctN - 5); });
    var JACK = 2, N = vals.length, step = 360 / N, R = 92;
    var colors = ['#e63946', '#1f8a5b', '#f5c451', '#3d1a48', '#e63946', '#1f8a5b', '#6d35a2', '#3d1a48'];
    var pt = function (deg, r) { var a = (deg * Math.PI) / 180; return (Math.sin(a) * r).toFixed(2) + ' ' + (-Math.cos(a) * r).toFixed(2); };
    var svg = '<svg viewBox="-100 -100 200 200">';
    svg += '<circle r="99" fill="#f5c451"/><circle r="94" fill="#1b0820"/>';
    vals.forEach(function (v, k) {
      var a0 = k * step - step / 2, a1 = k * step + step / 2;
      svg += '<path d="M0 0 L' + pt(a0, R) + ' A' + R + ' ' + R + ' 0 0 1 ' + pt(a1, R) + ' Z" fill="' + colors[k] + '" stroke="#1b0820" stroke-width="1.5"/>';
      var dark = k === JACK;
      svg += '<g transform="rotate(' + k * step + ')"><text y="-60" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-weight="900" font-size="' + (dark ? 17 : 15) + '" fill="' + (dark ? '#1b0820' : '#fff') + '">' + v + '%</text>' +
        '<text y="-46" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="8" fill="' + (dark ? '#1b0820' : '#fff') + '" opacity=".85">OFF</text></g>';
    });
    for (var b = 0; b < 16; b++) svg += '<circle class="wheel-bulb" cx="' + pt(b * 22.5 + 11.25, 96.5).split(' ')[0] + '" cy="' + pt(b * 22.5 + 11.25, 96.5).split(' ')[1] + '" r="2.3" fill="' + (b % 2 ? '#fff6d6' : '#ff8c95') + '"/>';
    svg += '</svg>';
    el.innerHTML = svg;
    return { el: el, target: 360 - JACK * step };
  }
  var wheel = null;
  function burstConfetti() {
    var box = $('.confetti', modal);
    if (!box || reduce) return;
    var cols = ['#e63946', '#f5c451', '#1f8a5b', '#d4a5f2', '#ffffff'];
    var html = '';
    for (var k = 0; k < 44; k++) {
      var ang = Math.random() * Math.PI * 2, dist = 90 + Math.random() * 120;
      html += '<i style="--x:' + (Math.cos(ang) * dist).toFixed(0) + 'px;--y:' + (Math.sin(ang) * dist - 40).toFixed(0) + 'px;--r:' + (Math.random() * 720 - 360).toFixed(0) +
        'deg;background:' + cols[k % cols.length] + ';animation-delay:' + (Math.random() * 0.12).toFixed(2) + 's"></i>';
    }
    box.innerHTML = html;
  }
  function showResult(focus) {
    var a = $('[data-step="spin"]', modal), b = $('[data-step="result"]', modal);
    if (a) a.hidden = true;
    if (b) b.hidden = false;
    if (focus) { var c = $('[data-copy]', modal) || $('[data-apply]', modal); if (c) c.focus(); }
  }
  function spin() {
    if (spun || !wheel) return;
    spun = true;
    var btn = $('[data-spin]', modal);
    if (btn) { btn.setAttribute('aria-disabled', 'true'); btn.textContent = 'Girando…'; } // sem disabled: o foco não se perde
    var jitter = Math.random() * 24 - 12; // para não parar sempre no mesmo pixel
    var dur = reduce ? 600 : 5200;
    wheel.el.style.transition = 'transform ' + dur + 'ms cubic-bezier(0.12, 0.7, 0.1, 1)';
    wheel.el.style.transform = 'rotate(' + (360 * 6 + wheel.target + jitter) + 'deg)';
    setTimeout(function () {
      wheel.el.classList.add('won');
      if (btn) btn.textContent = 'Você ganhou ' + ($('[data-pct]') ? $('[data-pct]').textContent : '') + ' OFF!';
      burstConfetti();
      store.set('tc-vsl-spun', '1');
      setTimeout(function () { showResult(true); }, reduce ? 300 : 1300);
    }, dur + 100);
  }
  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function initModal() {
    if (!modal) return;
    wheel = buildWheel();
    modal.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) closeModal();
      var copy = e.target.closest('[data-copy]');
      if (copy) {
        var code = coupon.code || '';
        var done = function () {
          var lab = $('[data-copy-label]', modal);
          if (lab) lab.textContent = 'Copiado! ✓';
        };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, done);
        else done();
      }
      if (e.target.closest('[data-spin]')) spin();
      if (e.target.closest('[data-apply]')) {
        // marca o cupom e deixa o link seguir direto para o checkout (já leva o cupom na URL)
        couponApplied = true;
        store.set('tc-vsl-coupon', '1');
        showCouponApplied();
        if (!CFG.checkoutUrl) closeModal();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (modal.hidden) return;
      if (e.key === 'Escape') closeModal();
      if (e.key === 'Tab') {
        var f = $$('button, a[href]', modal).filter(function (x) { return x.offsetParent !== null; });
        if (!f.length) return;
        var i = f.indexOf(document.activeElement);
        if (e.shiftKey && (i <= 0)) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    // Quando aparece: após X segundos, ou quando o mouse sai pelo topo (intenção de sair, no computador)
    setTimeout(openModal, (coupon.popupAfterSeconds || 12) * 1000);
    document.addEventListener('mouseout', function (e) {
      if (!e.relatedTarget && e.clientY <= 0) openModal();
    });
  }

  /* ═════════ 5. Tutorial animado (pose-player.js) ═════════ */
  function mountPose(el) {
    var key = el.getAttribute('data-demo');
    if (!DEMOS[key] || !window.TCPose) return;
    el.setAttribute('data-pose', JSON.stringify(DEMOS[key]));
    if (el.getAttribute('data-thumb') === '1') el.classList.add('pose-thumb');
    window.TCPose.mount(el);
  }

  /* ═════════ 6. VSL: vídeo real ou VSL animada (stories) ═════════ */
  var SCENES = [
    { k: 'Você treina.', t: 'Sua, se dedica,<br>não falta um dia…', d: 'squat' },
    { k: 'Mas…', t: 'sente tudo <em>na coxa</em><br>e quase nada no glúteo?', d: 'legPress' },
    { k: 'A verdade', t: 'O problema quase nunca<br>é <em>falta de esforço</em>.', x: 'É o exercício, a execução e a falta de progressão.' },
    { k: 'Execução', t: 'Veja cada exercício<br><em>quadro a quadro</em>.', d: 'hipThrustDb' },
    { k: 'Foco', t: 'Saiba exatamente onde<br>você deve <em>sentir</em>.', x: 'O músculo-alvo aparece em destaque.', d: 'abdLean' },
    { k: 'Método', t: 'Programas prontos,<br><em>semana a semana</em>.', x: 'Séries, repetições, descanso e quando aumentar a carga.', d: 'bulgarian' },
    { k: 'Em menos de 1 mês', t: 'Sinta o glúteo<br><em>trabalhar de verdade</em>.', x: 'Mais ativação, mais força, mais firmeza.', d: 'bridgeBand' },
    { k: 'Treino Certo', t: 'Pare de treinar no escuro.<br><em>Comece a treinar certo.</em>', cta: true },
  ];
  /* ═════════ 6b. Vídeos da equipe em formato stories (config.videos) ═════════
     Prévia sem som quando o player aparece na tela → toque para ouvir do início.
     Ao terminar, passa para o próximo; no fim mostra o botão de compra. */
  function fmtTime(s) {
    s = Math.max(0, Math.floor(s || 0));
    return Math.floor(s / 60) + ':' + pad(s % 60);
  }
  function initReels(box, list) {
    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var n = list.length;
    box.classList.add('has-reels');
    box.innerHTML =
      (n > 1
        ? '<div class="reel-tabs" role="tablist" aria-label="Vídeos">' +
          list.map(function (v, k) {
            return '<button type="button" role="tab" class="reel-tab" data-k="' + k + '" aria-selected="' + (k === 0) + '">' +
              '<span class="reel-ring"><img src="' + esc(v.poster) + '" alt="" width="44" height="44" loading="lazy" decoding="async"></span>' +
              '<span class="reel-tab-txt"><b>' + esc(v.titulo) + '</b><small>' + esc(v.subtitulo || '') + '</small></span>' +
              '<span class="reel-num">' + (k + 1) + '/' + n + '</span></button>';
          }).join('') +
          '</div>'
        : '') +
      '<div class="reel">' +
      '<div class="reel-bars" aria-hidden="true">' + list.map(function () { return '<i><b></b></i>'; }).join('') + '</div>' +
      '<div class="reel-head"><img src="assets/logo-192.png" alt="" width="30" height="30"><span><b>Treino Certo</b><small class="reel-title"></small></span>' +
      '<svg class="reel-verified" viewBox="0 0 24 24" aria-label="Equipe Treino Certo" role="img"><path d="M12 1.5l2.6 2 3.2-.3 1 3.1 2.8 1.6-.8 3.1 1.3 3-2.6 1.9-.4 3.2-3.2.5-2 2.6-3-1.3-3 1.3-2-2.6-3.2-.5-.4-3.2L.6 14l1.3-3-.8-3.1 2.8-1.6 1-3.1 3.2.3z" fill="#D4A5F2"/><path d="M7.5 12.3l3 3 6-6.2" fill="none" stroke="#1B0820" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
      '<video class="reel-video" playsinline webkit-playsinline preload="none" muted></video>' +
      '<button type="button" class="reel-tap" aria-label="Pausar ou continuar"></button>' +
      '<button type="button" class="reel-sound"><span class="reel-sound-ico" aria-hidden="true"></span>Toque para ouvir com som</button>' +
      '<button type="button" class="reel-play" aria-label="Assistir ao vídeo"><span aria-hidden="true"></span></button>' +
      '<div class="reel-ctrl"><button type="button" class="reel-btn reel-pp" aria-label="Pausar">❚❚</button>' +
      '<span class="reel-time">0:00</span>' +
      '<button type="button" class="reel-btn reel-mute" aria-label="Ativar som">🔇</button></div>' +
      '<div class="reel-end" hidden><p class="reel-end-k">Gostou? Agora é com você.</p>' +
      '<p class="reel-end-t">Treine do jeito certo por <b data-price-now>' + esc(price.now || '') + '</b></p>' +
      '<a class="cta cta-bf cta-lg" data-cta="checkout" href="' + checkoutHref() + '">EU QUERO!</a>' +
      '<button type="button" class="reel-again">↺ Assistir de novo</button></div>' +
      '</div>' +
      '<p class="reel-trust"><i class="ico-check"></i> Vídeos da equipe Treino Certo</p>';

    var video = $('.reel-video', box);
    var reel = $('.reel', box);
    var bars = $$('.reel-bars b', box);
    var tabs = $$('.reel-tab', box);
    var title = $('.reel-title', box);
    var time = $('.reel-time', box);
    var pp = $('.reel-pp', box);
    var muteBtn = $('.reel-mute', box);
    var endBox = $('.reel-end', box);
    var cur = 0;
    var mode = 'preview'; // preview (sem som, automático) → watching (a pessoa escolheu assistir)
    var inView = false, raf = 0;

    function setState() {
      reel.classList.toggle('is-preview', mode === 'preview');
      reel.classList.toggle('is-paused', video.paused && endBox.hidden);
      pp.textContent = video.paused ? '▶' : '❚❚';
      pp.setAttribute('aria-label', video.paused ? 'Continuar' : 'Pausar');
      muteBtn.textContent = video.muted ? '🔇' : '🔊';
      muteBtn.setAttribute('aria-label', video.muted ? 'Ativar som' : 'Tirar o som');
    }
    function paintBars() {
      var p = video.duration ? video.currentTime / video.duration : 0;
      bars.forEach(function (b, k) { b.style.transform = 'scaleX(' + (k < cur ? 1 : k === cur ? p : 0) + ')'; });
      time.textContent = fmtTime(video.currentTime) + ' / ' + fmtTime(video.duration);
    }
    function loop() {
      paintBars();
      raf = video.paused ? 0 : requestAnimationFrame(loop);
    }
    function load(k) {
      cur = k;
      var v = list[k];
      endBox.hidden = true;
      video.poster = v.poster || '';
      video.src = v.src;
      title.textContent = v.titulo || '';
      tabs.forEach(function (t, j) { t.setAttribute('aria-selected', String(j === k)); t.classList.toggle('seen', j < k); });
      paintBars();
    }
    function play() {
      var p = video.play();
      if (p && p.catch) p.catch(function () { setState(); });
    }
    function watch(k) { // começa a assistir de verdade: do início e com som
      mode = 'watching';
      if (k != null && k !== cur) load(k);
      else video.currentTime = 0;
      video.muted = false;
      play();
      setState();
    }

    video.addEventListener('play', function () { setState(); if (!raf) loop(); });
    video.addEventListener('pause', setState);
    video.addEventListener('loadedmetadata', paintBars);
    video.addEventListener('ended', function () {
      if (cur < n - 1) {
        load(cur + 1);
        if (mode === 'watching') { video.muted = false; play(); }
        else if (inView) play();
      } else if (mode === 'watching') {
        endBox.hidden = false;
        setState();
      } else {
        load(0);
        if (inView) play();
      }
    });

    $('.reel-sound', box).addEventListener('click', function () { watch(); });
    $('.reel-play', box).addEventListener('click', function () { if (mode === 'preview') watch(); else play(); });
    $('.reel-tap', box).addEventListener('click', function () {
      if (mode === 'preview') return watch();
      if (video.paused) play(); else video.pause();
    });
    pp.addEventListener('click', function () {
      if (mode === 'preview') return watch();
      if (video.paused) play(); else video.pause();
    });
    muteBtn.addEventListener('click', function () {
      if (mode === 'preview') return watch();
      video.muted = !video.muted;
      setState();
    });
    $('.reel-again', box).addEventListener('click', function () { watch(0); });
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { watch(+t.getAttribute('data-k')); });
    });

    // prévia sem som só enquanto o player está na tela (economiza dados); pausa ao sair
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        inView = en[0].isIntersecting;
        document.body.classList.toggle('reel-visible', inView); // a barra fixa não cobre os controles do vídeo
        if (!inView && !video.paused) video.pause();
        else if (inView && mode === 'preview' && !reduce && video.paused) play();
      }, { threshold: 0.5 }).observe(reel);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden && !video.paused) video.pause(); });

    load(0);
    setState();
  }

  function initVsl() {
    var box = $('#vsl');
    if (!box) return;
    if (CFG.videos && CFG.videos.length) return initReels(box, CFG.videos);
    var url = CFG.videoUrl || '';
    if (url) {
      var yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/);
      var vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
      if (yt) box.innerHTML = '<iframe class="vsl-embed" src="https://www.youtube-nocookie.com/embed/' + yt[1] + '?rel=0&modestbranding=1&playsinline=1" title="Vídeo de apresentação" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
      else if (vm) box.innerHTML = '<iframe class="vsl-embed" src="https://player.vimeo.com/video/' + vm[1] + '?title=0&byline=0&portrait=0" title="Vídeo de apresentação" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>';
      else box.innerHTML = '<video class="vsl-embed" src="' + url + '" controls playsinline preload="metadata"></video>';
      return;
    }
    var n = SCENES.length;
    var DUR = 5200;
    box.innerHTML =
      '<div class="story" role="region" aria-roledescription="apresentação" aria-label="Apresentação do Treino Certo">' +
      '<div class="story-bars" aria-hidden="true">' + SCENES.map(function () { return '<i><b></b></i>'; }).join('') + '</div>' +
      '<div class="scene-holder" aria-live="polite"></div>' +
      '<button type="button" class="story-tap prev" aria-label="Cena anterior"></button>' +
      '<button type="button" class="story-tap next" aria-label="Próxima cena"></button>' +
      '<div class="story-ctrl"><button type="button" class="story-btn" aria-label="Pausar">❚❚</button><span class="story-count"></span></div>' +
      '</div>';
    var holder = $('.scene-holder', box);
    var bars = $$('.story-bars b', box);
    var btn = $('.story-btn', box);
    var count = $('.story-count', box);
    var i = 0, prog = 0, last = 0, paused = reduce, ended = false, raf = 0;

    function render() {
      var s = SCENES[i];
      if (holder.firstChild) $$('[data-pose]', holder).forEach(function (el) { window.TCPose && window.TCPose.unmount(el); });
      holder.innerHTML =
        '<div class="scene' + (s.d ? '' : ' solo') + '">' +
        '<span class="scene-kicker">' + s.k + '</span>' +
        '<p class="scene-title">' + s.t + '</p>' +
        (s.x ? '<p class="scene-text">' + s.x + '</p>' : '') +
        (s.cta ? '<div class="scene-cta"><a class="cta cta-lg" href="' + checkoutHref() + '" data-cta="checkout">EU QUERO!</a></div>' : '') +
        (s.d ? '<div class="scene-fig"><div class="pose" data-demo="' + s.d + '" data-bare="1" data-name="' + s.k + '"></div></div>' : '') +
        '</div>';
      var p = $('[data-demo]', holder);
      if (p) mountPose(p);
      count.textContent = i + 1 + '/' + n;
      bars.forEach(function (b, k) { b.style.transform = 'scaleX(' + (k < i ? 1 : k === i ? prog : 0) + ')'; });
    }
    function go(k) {
      i = Math.max(0, Math.min(n - 1, k));
      prog = 0; last = 0; ended = false;
      setBtn();
      render();
      loop();
    }
    function setBtn() {
      btn.textContent = ended ? '↺' : paused ? '▶' : '❚❚';
      btn.setAttribute('aria-label', ended ? 'Assistir de novo' : paused ? 'Continuar' : 'Pausar');
    }
    function frame(now) {
      raf = 0;
      if (paused || ended) return;
      var dt = last ? now - last : 0;
      last = now;
      prog += dt / DUR;
      if (prog >= 1) {
        if (i < n - 1) { go(i + 1); return; }
        prog = 1; ended = true; setBtn();
      }
      bars[i].style.transform = 'scaleX(' + prog + ')';
      if (!ended) loop();
    }
    function loop() { if (!raf && !paused && !ended) raf = requestAnimationFrame(frame); }

    $('.story-tap.prev', box).addEventListener('click', function () { go(i - 1); });
    $('.story-tap.next', box).addEventListener('click', function () { go(i + 1); });
    btn.addEventListener('click', function () {
      if (ended) { paused = false; go(0); return; }
      paused = !paused; last = 0; setBtn(); loop();
    });
    render();
    setBtn();
    loop();
  }

  /* ═════════ 7. Prévia do app (abas do celular) ═════════ */
  function initPhone() {
    var tabs = $$('.phone-tabs [data-tab]');
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        var id = t.getAttribute('data-tab');
        tabs.forEach(function (x) { x.setAttribute('aria-selected', String(x === t)); });
        $$('.phone-body').forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== id; });
      });
    });
    $$('.phone .pose[data-demo], #diferenca .pose[data-demo]').forEach(mountPose);
  }

  /* ═════════ 8. Animação do glúteo ganhando forma ═════════ */
  function glutePath(g) {
    var a = 58 - 22 * g; // ponto mais projetado do glúteo (quanto menor o x, mais volume)
    var ay = 132 + 4 * g;
    return (
      'M92 34 C 86 58, 82 78, ' + (78 - 6 * g) + ' 96 ' +
      'C ' + (66 - 14 * g) + ' 108, ' + a + ' ' + (ay - 16) + ', ' + a + ' ' + ay + ' ' +
      'C ' + a + ' ' + (ay + 26) + ', ' + (72 - 4 * g) + ' ' + (174 + 6 * g) + ', 88 ' + (182 + 4 * g) + ' ' +
      'C 91 208, 93 238, 97 272 L 141 272 C 145 240, 151 206, 151 176 ' +
      'C 151 146, 146 118, 140 92 C 136 70, 134 52, 132 34 Z'
    );
  }
  function initGlute() {
    var svg = $('#glute-anim');
    if (!svg) return;
    var NS = 'http://www.w3.org/2000/svg';
    svg.innerHTML =
      '<defs><clipPath id="shorts"><polygon points="0,0 220,0 220,204 0,180"/></clipPath>' +
      '<linearGradient id="fadeV" x1="0" y1="0" x2="0" y2="1"><stop offset="0.06" stop-color="#fff" stop-opacity="0"/><stop offset="0.2" stop-color="#fff"/><stop offset="0.8" stop-color="#fff"/><stop offset="0.98" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<mask id="fade"><rect width="220" height="280" fill="url(#fadeV)"/></mask>' +
      '<radialGradient id="shine" cx="0.35" cy="0.35" r="0.6"><stop offset="0" stop-color="#fff" stop-opacity="0.35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>' +
      '<ellipse cx="112" cy="268" rx="60" ry="5" fill="rgba(212,165,242,0.14)"/>' +
      '<g mask="url(#fade)">' +
      '<path id="g-body" fill="#D4A5F2"/>' +
      '<path id="g-shorts" fill="#6D35A2" clip-path="url(#shorts)"/>' +
      '<path id="g-band" fill="none" stroke="#D4A5F2" stroke-width="5" stroke-linecap="round"/>' +
      '<path id="g-fold" fill="none" stroke="#1B0820" stroke-width="3" stroke-linecap="round" opacity="0.5"/>' +
      '<ellipse id="g-shine" fill="url(#shine)"/></g>' +
      '<g id="g-spark" fill="#F7F0FA" opacity="0">' +
      '<path d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2Z" transform="translate(40 96)"/>' +
      '<path d="M0 -6 L1.5 -1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5 -1.5Z" transform="translate(26 150)"/>' +
      '<path d="M0 -5 L1.2 -1.2 L5 0 L1.2 1.2 L0 5 L-1.2 1.2 L-5 0 L-1.2 -1.2Z" transform="translate(60 196)"/></g>';
    var body = $('#g-body', svg), shorts = $('#g-shorts', svg), band = $('#g-band', svg), fold = $('#g-fold', svg), shine = $('#g-shine', svg), spark = $('#g-spark', svg);
    var meters = $$('[data-meter]');
    var tag = $('#grow-tag');
    function draw(g) {
      var d = glutePath(g);
      body.setAttribute('d', d);
      shorts.setAttribute('d', d);
      band.setAttribute('d', 'M' + (86 - 2 * g) + ' 62 Q 110 70 136 62');
      fold.setAttribute('d', 'M' + (84 - 2 * g) + ' ' + (178 + 5 * g) + ' Q 92 ' + (184 + 5 * g) + ' 102 ' + (183 + 4 * g));
      shine.setAttribute('cx', String(76 - 14 * g));
      shine.setAttribute('cy', String(124 + 2 * g));
      shine.setAttribute('rx', String(18 + 8 * g));
      shine.setAttribute('ry', String(24 + 8 * g));
      spark.setAttribute('opacity', String(Math.max(0, (g - 0.8) * 5)));
      meters.forEach(function (m, k) {
        var v = Math.max(0, Math.min(1, g * 1.15 - k * 0.08));
        m.style.width = 12 + 86 * v + '%';
      });
      if (tag) tag.textContent = g < 0.5 ? 'Hoje' : 'Treinando certo';
    }
    if (reduce) { draw(1); return; }
    var visible = true, t0 = 0, raf = 0, lastPaint = 0;
    var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    function frame(now) {
      raf = 0;
      if (!visible) return;
      if (!t0) t0 = now;
      if (now - lastPaint < 32) { raf = requestAnimationFrame(frame); return; } // 30 quadros/s bastam
      lastPaint = now;
      var t = ((now - t0) / 1000) % 6.4; // ciclo de 6,4 s
      var g = t < 0.9 ? 0 : t < 4 ? ease((t - 0.9) / 3.1) : t < 5.8 ? 1 : 1 - ease((t - 5.8) / 0.6);
      draw(g);
      raf = requestAnimationFrame(frame);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(frame);
      }).observe(svg);
    }
    draw(0);
    raf = requestAnimationFrame(frame);
    void NS;
  }

  /* ═════════ 9. Carrossel de depoimentos (só com depoimentos reais em js/depoimentos.js) ═════════ */
  function initTestimonials() {
    var list = window.TC_DEPOIMENTOS || [];
    var sec = $('#depoimentos');
    if (!sec) return;
    // VISUALIZAÇÃO LOCAL (só no computador): ?visualizar=1 carrega exemplos de uma pasta FORA do projeto publicado.
    // No GitHub esse arquivo não existe, então nada aparece.
    if (!list.length && /[?&]visualizar=1/.test(location.search)) {
      var base = '../previa-depoimentos/';
      var s = document.createElement('script');
      s.src = base + 'depoimentos-previa.js';
      s.onload = function () {
        var prev = (window.TC_DEPOIMENTOS_PREVIA || []).map(function (d) {
          var c = {};
          for (var k in d) c[k] = d[k];
          if (c.foto) c.foto = base + c.foto;
          return c;
        });
        if (prev.length) renderTestimonials(sec, prev);
      };
      document.head.appendChild(s);
      return;
    }
    if (!list.length) return;
    renderTestimonials(sec, list);
  }

  function renderTestimonials(sec, list) {
    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var star = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';
    var track = $('.car-track', sec);
    track.innerHTML = list.map(function (d) {
      var n = Math.max(0, Math.min(5, Number(d.estrelas) || 0));
      return (
        '<figure class="testi">' +
        (d.foto ? '<img src="' + esc(d.foto) + '" alt="Foto enviada por ' + esc(d.nome) + '" loading="lazy" decoding="async">' : '') +
        (n ? '<div class="testi-stars" aria-label="' + n + ' de 5 estrelas">' + new Array(n + 1).join(star) + '</div>' : '') +
        (d.texto ? '<blockquote>“' + esc(d.texto) + '”</blockquote>' : '') +
        '<figcaption><span class="testi-avatar" aria-hidden="true">' + esc(String(d.nome || '?').charAt(0)) + '</span>' +
        '<span><b>' + esc(d.nome) + '</b>' + (d.detalhe ? '<small>' + esc(d.detalhe) + '</small>' : '') + '</span></figcaption>' +
        '</figure>'
      );
    }).join('');
    sec.hidden = false;
    var dotsBox = $('.car-dots', sec);
    var cards = $$('.testi', track);
    dotsBox.innerHTML = cards.map(function () { return '<i></i>'; }).join('');
    var dots = $$('i', dotsBox);
    var step = function () { return cards[0].getBoundingClientRect().width + 16; };
    $('.car-prev', sec).addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    $('.car-next', sec).addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
    var ticking = false;
    track.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var k = Math.round(track.scrollLeft / step());
        dots.forEach(function (d, j) { d.classList.toggle('on', j === k); });
        ticking = false;
      });
    }, { passive: true });
    if (dots[0]) dots[0].classList.add('on');
    // avança sozinho a cada 5 s enquanto visível e sem interação
    var paused = reduce, visible = false;
    ['pointerdown', 'focusin', 'mouseenter'].forEach(function (ev) { track.addEventListener(ev, function () { paused = true; }); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(track);
    setInterval(function () {
      if (paused || !visible || document.hidden) return;
      var end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      track.scrollTo({ left: end ? 0 : track.scrollLeft + step(), behavior: 'smooth' });
    }, 5000);
  }

  /* ═════════ 10. Barra fixa do celular ═════════ */
  function initSticky() {
    var sticky = $('#sticky');
    // aparece assim que o bloco de compra do 1º scroll sai da tela (antes: só depois do topo inteiro)
    var buy = $('#hero-buy') || $('#topo');
    var offerEl = $('#oferta');
    if (!sticky || !buy || !('IntersectionObserver' in window)) return;
    var buyIn = true, offerIn = false;
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        // acima da tela (ainda não chegou) conta como "visível" para não mostrar a barra no carregamento
        if (e.target === buy) buyIn = e.isIntersecting || e.boundingClientRect.top > 0;
        if (e.target === offerEl) offerIn = e.isIntersecting;
      });
      var show = !buyIn && !offerIn;
      sticky.classList.toggle('show', show);
      sticky.setAttribute('aria-hidden', String(!show));
      if (show) sticky.removeAttribute('inert');
      else sticky.setAttribute('inert', '');
    });
    io.observe(buy);
    if (offerEl) io.observe(offerEl);
  }

  /* ═════════ ANTES × DEPOIS (arrastar a barra) ═════════ */
  function placeholderImg(label, c1, c2) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs><rect width="400" height="500" fill="url(#g)"/><text x="200" y="240" text-anchor="middle" font-family="Arial" font-weight="700" font-size="34" fill="#fff" opacity=".9">' + label + '</text><text x="200" y="280" text-anchor="middle" font-family="Arial" font-size="16" fill="#fff" opacity=".7">(sua imagem aqui)</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function initBeforeAfter() {
    var box = document.getElementById('antes-depois');
    if (!box) return;
    var ad = (window.TC_CONFIG && TC_CONFIG.antesDepois) || {};
    var antes = ad.antes, depois = ad.depois, legenda = ad.legenda, previa = false;
    if (!(antes && depois)) {
      // VISUALIZAÇÃO LOCAL (?visualizar=1): usa as imagens da pasta FORA do projeto publicado
      // (../previa-depoimentos/antes-depois/); se não existirem, mostra imagens de exemplo.
      if (!/[?&]visualizar=1/.test(location.search)) return;
      previa = true;
      antes = '../previa-depoimentos/antes-depois/antes.jpg';
      depois = '../previa-depoimentos/antes-depois/depois.jpg';
      legenda = 'Resultados variam de pessoa para pessoa.';
    }
    var frame = box.querySelector('.ba-frame');
    var range = box.querySelector('.ba-range');
    var imgA = box.querySelector('.ba-antes');
    var imgD = box.querySelector('.ba-depois');
    // a moldura assume o formato da foto (sem cortar demais fotos verticais)
    imgD.addEventListener('load', function () {
      var r = imgD.naturalWidth / imgD.naturalHeight;
      if (!r) return;
      r = Math.max(r, 0.5);
      frame.style.aspectRatio = String(r);
      frame.style.width = 'min(100%, calc(72svh * ' + r + '))';
    });
    if (previa) {
      imgA.onerror = function () { imgA.onerror = null; imgA.src = placeholderImg('ANTES', '#4a2a55', '#2d1236'); };
      imgD.onerror = function () { imgD.onerror = null; imgD.src = placeholderImg('DEPOIS', '#8a4fc4', '#6d35a2'); };
    }
    imgA.src = antes;
    imgD.src = depois;
    var cap = box.querySelector('.ba-caption');
    if (legenda) cap.textContent = legenda; else cap.remove();
    box.hidden = false;
    function set(v) {
      v = Math.max(0, Math.min(100, v));
      frame.style.setProperty('--pos', v + '%');
      range.value = v;
    }
    range.addEventListener('input', function () { set(+range.value); });
    // arrastar em qualquer ponto da moldura (dedo ou mouse)
    var drag = false;
    function fromEvent(e) {
      var r = frame.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 100);
    }
    frame.addEventListener('pointerdown', function (e) {
      drag = true;
      try { frame.setPointerCapture(e.pointerId); } catch (_) {}
      fromEvent(e);
    });
    frame.addEventListener('pointermove', function (e) { if (drag) fromEvent(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) {
      frame.addEventListener(t, function () { drag = false; });
    });
  }

  /* ═════════ PIXEL DO META ═════════
     PageView (acesso) + ViewContent (página de vendas) ao abrir; InitiateCheckout no clique de compra.
     A compra (Purchase) é registrada pela Kiwify com o mesmo Pixel. */
  var px = CFG.metaPixel || {};
  function initPixel() {
    var pid = String(px.id || '').replace(/\D/g, '');
    if (!pid) return;
    /* código-base oficial do Meta Pixel */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', pid);
    fbq('track', 'PageView');
    var data = { content_name: 'Treino Certo', content_type: 'product', value: px.value || money(price.now), currency: px.currency || 'BRL' };
    fbq('track', 'ViewContent', data);
    // clique em qualquer botão de compra → InitiateCheckout (uma vez por visita), depois segue para o checkout
    var sent = false;
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-cta="checkout"]');
      if (!a || !/^https?:/.test(a.href) || sent) return;
      sent = true;
      fbq('track', 'InitiateCheckout', data);
      if (e.ctrlKey || e.metaKey || e.shiftKey || a.target === '_blank') return;
      e.preventDefault(); // pequena espera para o evento sair antes de trocar de página
      var href = a.href;
      setTimeout(function () { window.location.href = href; }, 300);
    }, true);
  }

  /* ═════════ início ═════════ */
  function init() {
    initPixel();
    fillOffer();
    initXmas();
    tickClock();
    setInterval(tickClock, 1000);
    updateCheckoutLinks();
    if (couponApplied) showCouponApplied();
    initModal();
    initVsl();
    initPhone();
    initTestimonials();
    initBeforeAfter();
    initGlute();
    initSticky();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
