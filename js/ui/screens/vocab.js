/* vocab.js — Fichas de preposiciones: una por preposición, siempre con su MISMA escena,
   audio normal y lento, frase de ejemplo y "Escucha y repite".
   #/vocab            → las 13 fichas
   #/vocab/<id>       → una ficha
   #/flash/<a.b.c>    → fichas de un grupo, una por pantalla, con un "¿Lo has pillado?" de un toque */
(function (PC) {
  'use strict';
  var h = PC.h, L = PC.lex;
  var STATUS = { mastered: ['ok', '✔ Dominada'], learning: ['learn', '🌱 En camino'], 'new': ['new', '✨ Nueva'] };
  function statusPill(id) { var s = STATUS[PC.srs.status(id)]; return h('span', { class: 'badge-pill ' + s[0] }, s[1]); }

  /* Quiz de un toque: ¿cuál es el dibujo de «sur»? (con una escena que NO se parece a la vista) */
  var CONTRAST = { sur: 'dans', sous: 'entre', dans: 'a-cote', devant: 'loin', derriere: 'pres', entre: 'sur', 'a-cote': 'sous', pres: 'dans', loin: 'sur', 'en-face': 'sous', milieu: 'dans', gauche: 'sur', droite: 'sous' };

  function repeatButton(text) {
    var msg = h('p', { class: 'repeat-now', 'aria-live': 'polite' });
    var btn = h('button', { type: 'button', class: 'btn accent', onclick: function () {
      if (!PC.speech.supported || !PC.speech.canSpeakFrench()) { PC.ui.toast('No hay voz en francés en este dispositivo. En Ajustes te explico cómo instalarla.'); return; }
      btn.disabled = true;
      msg.textContent = '👂 Escucha…';
      PC.speech.say(text, { slow: true }).then(function () {
        msg.textContent = '🗣️ Ahora tú: dilo en voz alta.';
        setTimeout(function () {
          msg.textContent = '👂 Otra vez…';
          PC.speech.say(text).then(function () { msg.textContent = '🌟 Muy bien. Repítelo las veces que quieras.'; btn.disabled = false; });
        }, 2800);
      });
    } }, '🔁 Escucha y repite');
    return h('div', null, btn, msg);
  }

  function cardBody(p) {
    var ex = L.sceneSentence(p.id);
    var exEs = PC.art.sceneLabel(p.id).replace(/ \(.*\)$/, '') + '.';
    var showEs = h('p', { class: 'es', lang: 'es', hidden: true }, exEs);
    return h('div', { class: 'vocab-detail' },
      h('div', { class: 'big-pic scene', html: PC.art.scene(p.id) }),
      h('div', { class: 'stack' },
        h('div', { class: 'row' }, h('p', { class: 'big-word prep-block', lang: 'fr' }, p.fr), PC.speech.button(p.fr), PC.speech.button(p.fr, { slow: true })),
        h('p', { class: 'big-tr', lang: 'es' }, '= ' + p.es),
        p.de ? h('p', { class: 'small' }, '🧩 Es un solo bloque y termina en ', h('b', null, 'de'), ': con le → ', h('u', { class: 'contr' }, 'du'), ', con les → ', h('u', { class: 'contr' }, 'des'), '.') : null,
        h('div', { class: 'card' },
          h('div', { class: 'example' }, PC.speech.button(ex), PC.speech.button(ex, { slow: true }), h('div', null, h('p', { class: 'fr', lang: 'fr' }, ex), showEs)),
          h('button', { type: 'button', class: 'btn secondary small', onclick: function (e) { showEs.hidden = !showEs.hidden; e.currentTarget.textContent = showEs.hidden ? '👀 Ver traducción' : '🙈 Ocultar traducción'; } }, '👀 Ver traducción')),
        repeatButton(ex)));
  }

  /** "¿Lo has pillado?": dos escenas, toca la de la preposición. onDone(firstTry) */
  function quick(p, onDone) {
    var other = CONTRAST[p.id];
    var opts = PC.shuffle([p.id, other]);
    var tries = 0;
    var fb = h('p', { class: 'quick-fb', 'aria-live': 'polite' });
    var row = h('div', { class: 'options scenes two' });
    opts.forEach(function (id, i) {
      var b = h('button', { type: 'button', class: 'opt pic', 'aria-label': 'Dibujo ' + (i + 1) }, h('span', { class: 'scene-mini', html: PC.art.scene(id).replace('role="img"', 'aria-hidden="true"') }));
      b.addEventListener('click', function () {
        tries++;
        if (id === p.id) {
          b.classList.add('is-correct');
          Array.prototype.forEach.call(row.children, function (x) { x.disabled = true; });
          fb.textContent = '✅ ¡Eso es! ' + p.fr + ' = ' + p.es + '.';
          onDone(tries === 1);
        } else {
          b.classList.add('is-wrong'); b.disabled = true;
          fb.textContent = '🔁 Ese es otro sitio. Mira el otro dibujo.';
        }
      });
      row.appendChild(b);
    });
    return h('div', { class: 'card quick' }, h('h3', null, '¿Lo has pillado? Toca el dibujo de ', h('b', { lang: 'fr' }, p.fr)), row, fb);
  }

  /* ---------- Lista ---------- */
  PC.router.add('vocab', 'Fichas de preposiciones', function (main, params) {
    if (params[0]) return detail(main, params[0]);
    main.appendChild(PC.ui.pageHead('📍 Fichas de preposiciones', '#/home'));
    main.appendChild(PC.ui.guide('Cada preposición tiene <b>siempre el mismo dibujo</b>. Toca una para verla, escucharla y repetirla.'));
    var grid = h('div', { class: 'grid tight' });
    L.PREPS.forEach(function (p) {
      grid.appendChild(h('a', { class: 'card vocab-card', href: '#/vocab/' + p.id, 'aria-label': p.fr + ', ' + p.es },
        h('div', { class: 'pic', html: PC.art.scene(p.id).replace('role="img"', 'aria-hidden="true"') }),
        h('span', { class: 'word', lang: 'fr' }, p.fr),
        h('span', { class: 'tr', lang: 'es' }, p.es),
        statusPill(p.id)));
    });
    main.appendChild(grid);
  });

  function visit(id) { PC.store.data.stats.vocabVisited[id] = 1; PC.store.save(); }

  function detail(main, id) {
    var p = L.prep(id);
    if (!p) { location.hash = '#/vocab'; return; }
    visit(id);
    var i = PC.vocab.ids.indexOf(id), n = PC.vocab.ids.length;
    main.appendChild(PC.ui.pageHead('Ficha ' + (i + 1) + ' de ' + n, '#/vocab', statusPill(id)));
    main.appendChild(cardBody(p));
    main.appendChild(quick(p, function () { PC.rewards.checkBadges(); }));
    main.appendChild(h('div', { class: 'btn-row' },
      h('a', { class: 'btn secondary', href: '#/vocab/' + PC.vocab.ids[(i + n - 1) % n] }, '◀ Anterior'),
      h('span', { class: 'spacer' }),
      h('a', { class: 'btn', href: '#/vocab/' + PC.vocab.ids[(i + 1) % n] }, 'Siguiente ▶')));
  }

  /* ---------- Grupo de fichas (paso del camino) ---------- */
  PC.router.add('flash', 'Fichas', function (main, params) {
    var ids = String(params[0] || '').split('.').filter(function (x) { return L.prep(x); });
    if (!ids.length) { location.hash = '#/vocab'; return; }
    var key = 'flash-' + ids.join('.');
    var k = 0, results = [];
    function show() {
      PC.clear(main);
      document.body.classList.add('in-run');
      if (k >= ids.length) return end();
      var p = L.prep(ids[k]);
      visit(p.id);
      main.appendChild(h('div', { class: 'runner-top' },
        h('a', { class: 'btn ghost small exit-btn', href: '#/start' }, '✖ Salir'),
        h('div', { class: 'run-count' }, h('span', { class: 'run-count-text' }, 'Ficha ' + (k + 1) + ' de ' + ids.length + ' · ' + (ids.length - k - 1 ? 'Te quedan ' + (ids.length - k - 1) : '¡Es la última!')), PC.ui.progressBar(k + 1, ids.length, 'Fichas', ' '))));
      main.appendChild(cardBody(p));
      var nextBtn = h('button', { type: 'button', class: 'btn block', disabled: true, onclick: function () { k++; show(); window.scrollTo(0, 0); } }, k === ids.length - 1 ? '🏁 Terminar' : 'Siguiente ficha ▶');
      main.appendChild(quick(p, function (first) {
        results.push({ id: 'flash-' + p.id, firstCorrect: first, correct: true });
        PC.srs.record({ id: 'flash-' + p.id, type: 'scene-pick', tags: [p.id] }, { correct: first, kind: first ? 'ok' : 'comprehension' }, { attempt: 1, runId: key });
        nextBtn.disabled = false;
      }));
      main.appendChild(h('div', { class: 'ex-actions' }, nextBtn));
      if (PC.settings.get().autoRead) setTimeout(function () { PC.speech.say(p.fr + '.', { slow: true }); }, 400);
    }
    function end() {
      document.body.classList.remove('in-run');
      var rw = PC.rewards.onRunEnd({ key: key, results: results });
      PC.ui.updateStars();
      main.appendChild(h('div', { class: 'runner done-screen' }, h('div', { class: 'card stack' },
        h('div', { class: 'big-emoji', 'aria-hidden': 'true' }, '🃏'),
        h('h1', null, '¡Fichas vistas!'),
        h('p', null, 'Ya conoces: ', h('b', { lang: 'fr' }, ids.map(function (x) { return L.prep(x).fr; }).join(' · ')), '.'),
        h('h2', null, '+' + rw.stars + ' ' + (rw.stars === 1 ? 'estrella' : 'estrellas')),
        h('a', { class: 'btn start-btn block', href: '#/start' }, '🥐 Siguiente con Coco ▶'),
        h('div', { class: 'btn-row' }, h('a', { class: 'btn secondary', href: '#/vocab' }, '📍 Todas las fichas')))));
    }
    show();
  });
})(window.PC);
