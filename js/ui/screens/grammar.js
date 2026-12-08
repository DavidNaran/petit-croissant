/* grammar.js — Fichas de gramática en 4 pasos (una idea por pantalla).
   Los pasos 1-3 terminan con un "¿Lo has pillado?" de un toque: nunca hay pantallas solo para leer. */
(function (PC) {
  'use strict';
  var h = PC.h;
  var GROUPS = [['preps', '📍 Preposiciones'], ['avoir', '🎵 El verbo avoir']];

  PC.router.add('grammar', 'Gramática', function (main, params) {
    if (params[0]) return card(main, params[0], params[1]);
    main.appendChild(PC.ui.pageHead('🧩 Gramática', '#/home'));
    main.appendChild(PC.ui.guide('Cada ficha tiene 4 pasos cortos: <b>explicación</b>, <b>ejemplos</b>, <b>errores y truco</b> y <b>práctica</b>.'));
    GROUPS.forEach(function (g) {
      main.appendChild(h('h2', { style: { marginTop: '1.2rem' } }, g[1]));
      var grid = h('div', { class: 'grid' });
      PC.grammar.list.filter(function (c) { return c.group === g[0]; }).forEach(function (c) {
        var done = PC.store.data.sets['card-' + c.id];
        grid.appendChild(h('a', { class: 'tile grammar', href: '#/grammar/' + c.id },
          h('span', { class: 'tile-icon', 'aria-hidden': 'true' }, c.icon),
          h('span', { class: 'tile-title', lang: 'fr' }, c.title),
          h('span', { class: 'tile-sub' }, c.short),
          h('span', { class: 'badge-pill ' + (done ? 'ok' : 'new') }, done ? '✔ Hecha' : '✨ Nueva')));
      });
      main.appendChild(grid);
    });
  });

  var STEPS = [['1', 'Explicación'], ['2', 'Ejemplos'], ['3', 'Errores y truco'], ['4', 'Práctica']];

  function block(b) {
    if (b.k === 'arrow') return h('span', { class: 'blk arrow', 'aria-hidden': 'true' }, b.t);
    return h('span', { class: 'blk ' + b.k, lang: 'fr' }, b.s ? h('small', { lang: 'es' }, b.s) : null, h('span', { html: b.t }));
  }

  /** "¿Lo has pillado?": una pregunta de un toque con respuesta inmediata. */
  function check(c) {
    if (!c) return null;
    var fb = h('p', { class: 'quick-fb', 'aria-live': 'polite' });
    var row = h('div', { class: 'options two' });
    PC.shuffle(c.options).forEach(function (o) {
      var b = h('button', { type: 'button', class: 'opt' }, h('span', { class: 'opt-mark', 'aria-hidden': 'true' }), h('span', { lang: /[áéíóúñ¿]|^(El |Tengo|tener|hay|un sándwich|es )/.test(o) ? 'es' : 'fr' }, o));
      b.addEventListener('click', function () {
        if (o === c.answer) {
          b.classList.add('is-correct');
          Array.prototype.forEach.call(row.children, function (x) { x.disabled = true; });
          fb.textContent = '✅ ¡Eso es! ' + c.why;
        } else {
          b.classList.add('is-wrong'); b.disabled = true;
          fb.textContent = '🔁 Esa no. Prueba con la otra.';
        }
      });
      row.appendChild(b);
    });
    return h('div', { class: 'card quick' }, h('h3', null, '¿Lo has pillado?'), h('p', { class: 'quick-q', lang: /^(¿|Si |Paris |la |le |je )/.test(c.q) ? 'es' : 'fr' }, c.q), row, fb);
  }

  function card(main, id, stepParam) {
    var c = PC.grammar.get(id);
    if (!c) { location.hash = '#/grammar'; return; }
    var step = Math.max(1, Math.min(4, parseInt(stepParam, 10) || 1));
    main.appendChild(PC.ui.pageHead(c.icon + ' ' + c.title, '#/grammar'));
    var nav = h('nav', { class: 'steps', 'aria-label': 'Pasos de la ficha' });
    STEPS.forEach(function (s, i) {
      nav.appendChild(h('a', { class: 'step-btn', href: '#/grammar/' + id + '/' + (i + 1), 'aria-current': step === i + 1 ? 'step' : null }, s[0] + '. ' + s[1]));
    });
    main.appendChild(nav);
    var body = h('div', { class: 'card stack' });
    main.appendChild(body);

    if (step === 1) {
      body.appendChild(h('div', { class: 'row' }, h('h2', { style: { margin: 0 } }, '¿Qué es?'), PC.speech.button(c.explain.join(' ').replace(/<[^>]+>/g, ''), { lang: 'es', label: 'Leer la explicación' })));
      body.appendChild(h('ul', { class: 'idea-list' }, c.explain.map(function (t) { return h('li', { html: t }); })));
      if (c.table) body.appendChild(h('div', null, h('h3', null, '📋 La tabla'), PC.avoirTable()));
      c.scheme.forEach(function (row) {
        var s = h('div', { class: 'scheme' });
        row.forEach(function (b) { s.appendChild(block(b)); });
        body.appendChild(s);
      });
      main.appendChild(check(c.checks[0]));
    } else if (step === 2) {
      body.appendChild(h('h2', null, 'Ejemplos'));
      c.examples.forEach(function (ex) {
        body.appendChild(h('div', { class: 'example' }, PC.speech.button(ex[0]), PC.speech.button(ex[0], { slow: true }), h('div', null, h('div', { class: 'fr', lang: 'fr' }, ex[0]), h('div', { class: 'es', lang: 'es' }, ex[1]))));
      });
      body.appendChild(h('h2', null, 'Ejercicios resueltos'));
      c.solved.forEach(function (s) {
        var ans = h('div', { hidden: true }, h('p', null, '✔ ', h('b', { lang: 'fr' }, s.a)), h('p', { class: 'muted' }, s.why));
        body.appendChild(h('div', { class: 'mistake', style: { gridTemplateColumns: '1fr' } },
          h('div', { class: 'row' }, PC.speech.button(s.q.replace(/_{2,}/g, '…').replace(/\(.*?\)/g, '')), h('span', { class: 'fr', lang: 'fr' }, s.q)),
          h('button', { type: 'button', class: 'btn secondary small', onclick: function (e) { ans.hidden = false; e.currentTarget.hidden = true; } }, '👀 Ver la solución'),
          ans));
      });
      main.appendChild(check(c.checks[1]));
    } else if (step === 3) {
      body.appendChild(h('h2', null, 'Errores frecuentes'));
      c.mistakes.forEach(function (m) {
        body.appendChild(h('div', { class: 'mistake' },
          h('span', { class: 'lbl' }, '✘ No:'), h('span', { class: 'wrong', lang: 'fr' }, m.wrong),
          h('span', { class: 'lbl' }, '✔ Sí:'), h('span', { lang: 'fr' }, h('b', null, m.right), ' ', PC.speech.button(m.right)),
          h('span'), h('span', { class: 'muted' }, m.why)));
      });
      body.appendChild(h('h2', null, 'Truco para recordarlo'));
      body.appendChild(h('div', { class: 'trick' }, h('span', { class: 'big', 'aria-hidden': 'true' }, c.trick.icon), h('p', null, c.trick.text), PC.speech.button(c.trick.text, { lang: 'es' })));
      main.appendChild(check(c.checks[2]));
    } else {
      var box = h('div');
      body.appendChild(h('h2', null, '¡A practicar!'));
      body.appendChild(box);
      var start = function () {
        PC.Runner(box, { key: 'card-' + id, runKey: null, title: c.title, items: PC.shuffle(c.practice), mode: 'practice', backHref: '#/grammar/' + id + '/1', again: start });
      };
      start();
    }

    var nextRow = h('div', { class: 'btn-row' });
    if (step > 1) nextRow.appendChild(h('a', { class: 'btn secondary', href: '#/grammar/' + id + '/' + (step - 1) }, '◀ Anterior'));
    nextRow.appendChild(h('span', { class: 'spacer' }));
    if (step < 4) nextRow.appendChild(h('a', { class: 'btn grammar', href: '#/grammar/' + id + '/' + (step + 1) }, 'Siguiente paso ▶'));
    else nextRow.appendChild(h('a', { class: 'btn grammar', href: '#/practice/' + c.group }, '✏️ Más ejercicios'));
    main.appendChild(nextRow);
  }
})(window.PC);
