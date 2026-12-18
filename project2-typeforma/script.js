(function () {
  'use strict';

  /* ---------- theme ---------- */
  var root = document.documentElement;
  var savedTheme = null;
  try { savedTheme = localStorage.getItem('tf-theme'); } catch (e) {}
  if (savedTheme === 'light' || savedTheme === 'dark') root.setAttribute('data-theme', savedTheme);
  function syncThemeBtn() {
    var light = root.getAttribute('data-theme') === 'light';
    document.querySelectorAll('.theme-btn').forEach(function (b) {
      b.setAttribute('aria-pressed', light ? 'true' : 'false');
      b.setAttribute('aria-label', light ? 'Включить тёмную тему' : 'Включить светлую тему');
    });
  }
  syncThemeBtn();
  document.querySelectorAll('.theme-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('tf-theme', next); } catch (e) {}
      syncThemeBtn();
    });
  });

  /* ---------- mobile menu ---------- */
  var burger = document.querySelector('.burger');
  var nav = document.querySelector('.nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        burger.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.1 });
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* ---------- 3D letters: layered CSS extrusion ---------- */
  var SIDE = {
    metal: [[34, 42, 54], [158, 174, 190]],
    neon: [[7, 66, 88], [24, 156, 188]],
    glass: [[74, 134, 180], [196, 232, 250]]
  };
  function lerp(a, b, t) { return Math.round(a + (b - a) * t); }
  function buildL3D(el) {
    var text = el.getAttribute('data-text') || 'A';
    var tex = el.getAttribute('data-tex') || 'metal';
    var n = parseInt(el.getAttribute('data-layers') || '18', 10);
    var palette = SIDE[tex] || SIDE.metal;
    var html = '<span class="l ghost" aria-hidden="true">' + escapeHtml(text) + '</span>';
    for (var i = 0; i < n; i++) {
      var t = i / (n - 1);
      if (i === n - 1) {
        html += '<span class="l front" style="--i:' + i + '" aria-hidden="true">' + escapeHtml(text) + '</span>';
      } else {
        var r = lerp(palette[0][0], palette[1][0], t);
        var g = lerp(palette[0][1], palette[1][1], t);
        var b = lerp(palette[0][2], palette[1][2], t);
        html += '<span class="l side" style="--i:' + i + ';color:rgb(' + r + ',' + g + ',' + b + ')" aria-hidden="true">' + escapeHtml(text) + '</span>';
      }
    }
    el.innerHTML = html;
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', 'Объёмная буква ' + text + ', текстура ' + tex);
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function rebuild(el, text, tex) {
    if (text !== undefined && text !== null) {
      if (String(text).trim() === '') text = 'TYPE';
      el.setAttribute('data-text', text);
    }
    if (tex) el.setAttribute('data-tex', tex);
    buildL3D(el);
  }

  document.querySelectorAll('.l3d').forEach(buildL3D);

  /* ---------- interactive rotation ---------- */
  document.querySelectorAll('[data-drag]').forEach(function (zone) {
    var letter = zone.querySelector('.l3d');
    if (!letter) return;
    var rx = parseFloat(letter.getAttribute('data-rx') || '-6');
    var ry = parseFloat(letter.getAttribute('data-ry') || '-24');
    function apply() {
      letter.style.setProperty('--rx', rx.toFixed(1) + 'deg');
      letter.style.setProperty('--ry', ry.toFixed(1) + 'deg');
      letter.style.transform = 'rotateX(' + rx.toFixed(1) + 'deg) rotateY(' + ry.toFixed(1) + 'deg)';
    }
    apply();
    var active = false, sx = 0, sy = 0, srx = 0, sry = 0, pid = null;
    zone.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.tex-btn')) return;
      active = true; pid = e.pointerId; sx = e.clientX; sy = e.clientY; srx = rx; sry = ry;
      try { zone.setPointerCapture(pid); } catch (err) {}
      zone.classList.add('dragging');
    });
    zone.addEventListener('pointermove', function (e) {
      if (!active) return;
      ry = sry + (e.clientX - sx) * 0.45;
      rx = Math.max(-55, Math.min(55, srx - (e.clientY - sy) * 0.35));
      apply();
    });
    function stop() {
      active = false; pid = null; zone.classList.remove('dragging');
    }
    zone.addEventListener('pointerup', stop);
    zone.addEventListener('pointercancel', stop);
    zone.addEventListener('dblclick', function (e) {
      if (e.target.closest('.tex-btn')) return;
      rx = -6; ry = -24; apply();
    });
    zone.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { ry -= 12; apply(); e.preventDefault(); }
      if (e.key === 'ArrowRight') { ry += 12; apply(); e.preventDefault(); }
      if (e.key === 'ArrowUp') { rx = Math.max(-55, rx - 8); apply(); e.preventDefault(); }
      if (e.key === 'ArrowDown') { rx = Math.min(55, rx + 8); apply(); e.preventDefault(); }
    });
    zone.setAttribute('tabindex', '0');
  });

  /* ---------- texture tabs inside viewers ---------- */
  document.querySelectorAll('.viewer .tex-tabs, .tester .tex-tabs').forEach(function (tabs) {
    tabs.querySelectorAll('.tex-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        tabs.querySelectorAll('.tex-btn').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var scope = tabs.closest('.viewer') || tabs.closest('.tester');
        var letter = scope ? scope.querySelector('.l3d') : null;
        if (letter) rebuild(letter, null, btn.getAttribute('data-tex'));
      });
    });
  });

  /* ---------- font tester ---------- */
  var testerInput = document.querySelector('#testerInput');
  var testerLetter = document.querySelector('#testerView .l3d');
  if (testerInput && testerLetter) {
    testerInput.addEventListener('input', function () {
      rebuild(testerLetter, testerInput.value.slice(0, 14) || 'TYPE');
    });
  }

  /* ---------- alphabet grid on 3D page ---------- */
  var alphaGrid = document.querySelector('#alphaGrid');
  if (alphaGrid) {
    var ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    var alphaViewer = document.querySelector('#glyphViewer');
    function renderAlphabet(tex) {
      alphaGrid.innerHTML = '';
      ALPHA.forEach(function (ch, idx) {
        var tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'alpha-tile';
        tile.setAttribute('aria-label', 'Буква ' + ch + ', текстура ' + tex);
        tile.innerHTML = '<span class="idx">' + ch + ' / ' + (idx < 9 ? '0' : '') + (idx + 1) + '</span>';
        var l = document.createElement('span');
        l.className = 'l3d';
        l.setAttribute('data-layers', '9');
        l.style.setProperty('--rx', '-6deg');
        l.style.setProperty('--ry', '-18deg');
        tile.appendChild(l);
        buildL3D(l); rebuild(l, ch, tex);
        tile.addEventListener('click', function () {
          if (alphaViewer) {
            rebuild(alphaViewer, ch, alphaViewer.getAttribute('data-tex') || tex);
            var lab = document.querySelector('#viewerGlyphLabel');
            if (lab) lab.textContent = 'Glyph ' + ch + ' / 26';
            alphaViewer.setAttribute('data-text', ch);
            if (alphaViewer.dataset.dragInit !== '1') initSingle(alphaViewer);
          }
        });
        alphaGrid.appendChild(tile);
      });
    }
    var tabsA = document.querySelector('#alphaTabs');
    if (tabsA) {
      tabsA.querySelectorAll('.tex-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          tabsA.querySelectorAll('.tex-btn').forEach(function (b) { b.classList.remove('active'); });
          btn.classList.add('active');
          renderAlphabet(btn.getAttribute('data-tex'));
        });
      });
    }
    renderAlphabet('metal');
  }
  function initSingle(letter) {
    letter.dataset.dragInit = '1';
  }

  /* ---------- scroll reveal for dynamically hidden states on load ---------- */
  window.addEventListener('load', function () {
    document.querySelectorAll('.reveal').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.95) el.classList.add('in');
    });
  });

  /* ---------- demo forms ---------- */
  document.querySelectorAll('form[data-ok]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var box = form.querySelector('.form-ok');
      if (box) {
        box.classList.add('show');
        box.textContent = form.getAttribute('data-ok') || 'Заявка отправлена. Ответим в течение рабочего дня.';
      }
      form.reset();
    });
  });

  /* ---------- current year (only in non-required marks) ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = '2025'; });
})();
