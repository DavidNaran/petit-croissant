/* runner.js — Motor de tandas: una tarea por pantalla, corrección, pistas, reintentos,
   guardado continuo y pantalla final. Pensado también para la ATENCIÓN:
   - Modo concentración: durante el ejercicio solo se ve la instrucción, la tarea, Comprobar,
     el contador ("Te quedan 3") y un "Salir" discreto. Nada se mueve ni salta.
   - Reenganche amable: tras 50 s sin tocar nada, Coco propone seguir, relee la instrucción
     y ofrece la pista (sin reproches). Una sola vez por ejercicio.
   - Pausa activa cada ~9 min de tiempo activo (entre ejercicios, nunca a mitad). Se puede saltar.
   - Examen real en dos partes (A-C y D-F) con pausa guardada en medio.
   Modos: 'practice' (cuaderno, fichas, repaso) · 'train' (examen con pistas) · 'real' (sin pistas). */
(function (PC) {
  'use strict';
  var h = PC.h;
  var MAX_ATTEMPTS = 3;
  var PAUSE_EVERY = 9 * 60;   // s de tiempo activo
  var IDLE_MS = 50 * 1000;
  var AVOIR_TAGS = ['avoir', 'negation', 'questions', 'ont-sont', 'a-a', 'expressions'];
  var STRETCH = [
    'Levántate y estira los brazos hacia arriba 20 segundos 🙆',
    'Gira los hombros hacia atrás cinco veces 🔄',
    'Bebe un poco de agua 💧',
    'Mira por la ventana algo lejano y cuenta hasta diez 🪟',
    'Ponte de pie y da cinco saltitos suaves 🦘'
  ];

  function newState(opts) {
    return {
      key: opts.key, title: opts.title, mode: opts.mode || 'practice', route: opts.route || location.hash,
      ids: opts.items.map(function (it) { return it.id; }), idx: 0, results: {},
      runId: 'r' + Date.now().toString(36), started: Date.now(), lastPause: PC.timer.active(), halfShown: false
    };
  }

  function avoirTable() {
    var liaison = PC.settings.get().liaison;
    var rows = [["j'", 'ai'], ['tu', 'as'], ['il / elle / on', 'a'], ['nous', 'av', 'ons'], ['vous', 'av', 'ez'], ['ils / elles', 'ont']];
    return h('table', { class: 'conj', lang: 'fr' }, h('tbody', null, rows.map(function (r) {
      var verb = r.length === 3 ? [r[1], h('u', { class: 'end' }, r[2])] : [h('u', { class: 'end' }, r[1])];
      var link = liaison && /^(nous|vous|ils)/.test(r[0]) ? h('span', { class: 'liaison', 'aria-hidden': 'true' }, '‿') : (r[0] === "j'" ? null : ' ');
      return h('tr', null, h('td', null, PC.speech.button((r[0] === "j'" ? "j'ai" : r[0].split(' / ')[0] + ' ' + r.slice(1).join('')), { label: 'Escuchar' })),
        h('td', { class: 'conj-subj' }, r[0]), h('td', { class: 'conj-verb' }, link, verb));
    })));
  }
  PC.avoirTable = avoirTable;

  /**
   * opts: { key, runKey, title, items, mode, route, backHref, label,
   *         onFinish(state, items, list), again(), session (bloque de la sesión con Coco) }
   */
  function Runner(el, opts) {
    var data = PC.store.data;
    var saved = opts.runKey && data.runs[opts.runKey];
    var resuming = !!(opts.resume && saved);
    var state = resuming ? saved : newState(opts);
    if (resuming) state.lastPause = PC.timer.active();
    (opts.items || []).forEach(PC.content.register);
    var items = resuming ? state.ids.map(PC.content.item).filter(Boolean) : opts.items;
    if (!items.length) { el.appendChild(h('p', null, 'No hay ejercicios aquí todavía.')); return; }
    if (state.idx >= items.length) state.idx = items.length - 1;
    var idleTimer = null;

    function persist() {
      if (!opts.runKey) return;
      data.runs[opts.runKey] = state;
      var rt = state.route.replace(/[?&]resume=1/, '');
      data.resume = { route: rt + (rt.indexOf('?') >= 0 ? '&' : '?') + 'resume=1', label: opts.label || state.title, runKey: opts.runKey, ts: Date.now(), pos: state.idx + 1, total: items.length };
      PC.store.save();
    }
    function clearPersist() {
      if (!opts.runKey) return;
      delete data.runs[opts.runKey];
      if (data.resume && data.resume.runKey === opts.runKey) data.resume = null;
      PC.store.save();
    }
    function result(id) { return state.results[id] || (state.results[id] = { attempts: 0, correct: false, firstCorrect: false, points: 0, kind: null, resp: null, usedHint: false, done: false }); }
    function stopIdle() { clearTimeout(idleTimer); idleTimer = null; }

    function top() {
      var left = items.length - state.idx - 1;
      var count = 'Ejercicio ' + (state.idx + 1) + ' de ' + items.length + ' · ' + (left === 0 ? '¡Es el último!' : 'Te quedan ' + left);
      return h('div', { class: 'runner-top' },
        h('a', { class: 'btn ghost small exit-btn', href: opts.backHref || '#/home', onclick: function () { stopIdle(); PC.speech.stop(); }, 'aria-label': 'Salir (se guarda tu progreso)' }, '✖ Salir'),
        h('div', { class: 'run-count' }, h('span', { class: 'run-count-text' }, count), PC.ui.progressBar(state.idx + 1, items.length, count, ' ')),
        h('button', { type: 'button', class: 'btn ghost small secondary-ctl', onclick: restart, 'aria-label': 'Empezar de nuevo' }, '🔄'));
    }

    function restart() {
      PC.ui.confirm('¿Empezar de nuevo?', 'Volverás a la primera pregunta. Lo que ya has aprendido se queda guardado.', 'Sí, empezar', 'No').then(function (yes) {
        if (!yes) return;
        clearPersist();
        if (opts.again) { opts.again(); return; }
        state = newState(opts); items = opts.items; render();
      });
    }

    function interlude(text, primary, secondary) {
      stopIdle();
      PC.clear(el);
      el.appendChild(h('div', { class: 'runner' },
        h('div', { class: 'card pause-card stack' },
          PC.ui.guide(text, { autoRead: true }),
          h('div', { class: 'btn-row' }, primary, secondary))));
    }

    function maybePause() {
      if (state.mode === 'real' || !PC.settings.get().pauses) return false;
      if (PC.timer.active() - state.lastPause < PAUSE_EVERY) return false;
      state.lastPause = PC.timer.active(); persist();
      var d = PC.store.data; d.stats.pausesOffered = (d.stats.pausesOffered || 0) + 1;
      interlude('Llevas un buen rato concentrada. Pausa activa: <b>' + STRETCH[Math.floor(Math.random() * STRETCH.length)] + '</b>',
        h('button', { type: 'button', class: 'btn', onclick: render }, '✔ Ya estoy'),
        h('button', { type: 'button', class: 'btn ghost', onclick: render }, 'Saltar la pausa'));
      return true;
    }

    function maybeHalf() {
      if (state.mode !== 'real' || state.halfShown) return false;
      var it = items[state.idx], prev = items[state.idx - 1];
      if (!it || !prev || it.section !== PC.exams.PART2 || prev.section === PC.exams.PART2) return false;
      state.halfShown = true; persist();
      interlude('¡Parte 1 terminada (A, B y C)! Puedes seguir ahora o descansar y hacer la parte 2 (D, E y F) más tarde. Se guarda todo.',
        h('button', { type: 'button', class: 'btn exam', onclick: render }, '▶ Seguir con la parte 2'),
        h('a', { class: 'btn secondary', href: '#/home' }, '☕ Descansar (se guarda)'));
      return true;
    }

    function render() {
      PC.speech.stop();
      stopIdle();
      PC.clear(el);
      document.body.classList.add('in-run');
      var item = items[state.idx];
      var r = result(item.id);
      var wrap = h('div', { class: 'runner' });
      wrap.appendChild(top());

      if (item.section && PC.exams.SECTIONS[item.section]) {
        var sec = PC.exams.SECTIONS[item.section];
        wrap.appendChild(h('div', { class: 'section-banner' }, h('span', { class: 'section-title' }, 'Parte ' + sec.letter + ' · ' + sec.title)));
      }

      var card = h('div', { class: 'runner-card' });
      var instrText = PC.exerciseInstruction(item);
      card.appendChild(h('div', { class: 'instr' }, PC.speech.button(instrText, { lang: 'es', label: 'Leer la instrucción' }), h('div', { class: 'instr-text' }, instrText)));
      var area = h('div', { class: 'task' });
      card.appendChild(area);
      var helpBox = h('div');
      card.appendChild(helpBox);
      var hintBox = h('div');
      card.appendChild(hintBox);
      var actions = h('div', { class: 'ex-actions' });
      card.appendChild(actions);
      var fb = h('div');
      card.appendChild(fb);
      wrap.appendChild(card);
      el.appendChild(wrap);

      var checkBtn;
      var ctx = {
        changed: function () { if (checkBtn) checkBtn.disabled = ren.get() === null || ren.get() === ''; armIdle(); },
        submit: function () { if (checkBtn && !checkBtn.disabled) checkBtn.click(); },
        done: function (resp) { onCheck(resp); }
      };
      var ren = PC.renderers[item.type](item, area, ctx);

      if (PC.settings.get().autoRead) setTimeout(function () { if (item.type !== 'listen-choice') PC.speech.say(instrText, { lang: 'es' }); }, 250);

      // Tabla de avoir a un toque (solo nivel Aprendo, nunca en el examen real)
      if (state.mode !== 'real' && item.level === 1 && (item.tags || []).some(function (t) { return AVOIR_TAGS.indexOf(t) >= 0; })) {
        helpBox.appendChild(h('button', { type: 'button', class: 'btn ghost small', onclick: function () { PC.ui.modal('📋 Tabla de avoir', avoirTable()); } }, '📋 Ver la tabla de avoir'));
      }

      function showHint() {
        if (!item.hint) return;
        r.usedHint = true; persist();
        PC.clear(hintBox);
        hintBox.appendChild(h('div', { class: 'hint-box', role: 'note' }, item.hint));
      }

      // Reenganche amable
      var idleShown = false;
      function armIdle() {
        stopIdle();
        if (idleShown || r.done) return;
        idleTimer = setTimeout(function () {
          if (!document.body.contains(card) || document.visibilityState !== 'visible') return;
          idleShown = true;
          var d = PC.store.data;
          var ts = d.typeStats[item.type] || (d.typeStats[item.type] = { n: 0, ok: 0, idle: 0 });
          ts.idle++; d.stats.idlePrompts = (d.stats.idlePrompts || 0) + 1; PC.store.save();
          PC.clear(hintBox);
          hintBox.appendChild(h('div', { class: 'nudge', role: 'note' },
            h('span', { class: 'nudge-avatar', html: PC.art.guide }),
            h('span', null, '¿Seguimos? Esta es fácil 😉 ', item.hint && state.mode !== 'real' ? h('button', { type: 'button', class: 'btn ghost small', onclick: showHint }, '💡 Ver pista') : null)));
          PC.speech.say('¿Seguimos? ' + instrText, { lang: 'es', volume: 0.6 });
        }, IDLE_MS);
      }
      card.addEventListener('pointerdown', armIdle);
      card.addEventListener('keydown', armIdle);

      function buttonsFor(stage) {
        PC.clear(actions);
        if (stage === 'answer') {
          if (state.mode !== 'real' && item.hint) actions.appendChild(h('button', { type: 'button', class: 'btn secondary', onclick: showHint }, '💡 Pista'));
          if (ren.selfChecking) return;
          if (state.mode === 'real') {
            actions.appendChild(h('button', { type: 'button', class: 'btn ghost', onclick: function () { onCheck(null); } }, 'No lo sé, siguiente'));
            checkBtn = h('button', { type: 'button', class: 'btn exam', disabled: true, onclick: function () { onCheck(ren.get()); } }, 'Siguiente ▶');
          } else {
            checkBtn = h('button', { type: 'button', class: 'btn', disabled: true, onclick: function () { onCheck(ren.get()); } }, '✔ Comprobar');
          }
          actions.appendChild(checkBtn);
          ctx.changed();
        } else if (stage === 'retry') {
          if (item.hint && !r.usedHint) actions.appendChild(h('button', { type: 'button', class: 'btn secondary', onclick: function () { showHint(); this.remove(); } }, '💡 Pista'));
          actions.appendChild(h('button', { type: 'button', class: 'btn accent', onclick: function () {
            PC.clear(fb); ren.retry(); buttonsFor('answer'); ren.focus();
          } }, '🔁 Intentar otra vez'));
        } else if (stage === 'next') {
          var last = state.idx >= items.length - 1;
          actions.appendChild(h('button', { type: 'button', class: 'btn', onclick: next }, last ? '🏁 Terminar' : 'Siguiente ▶'));
          setTimeout(function () { var b = actions.querySelector('.btn'); if (b) b.focus({ preventScroll: true }); }, 50);
        }
      }

      function track(res) {
        var d = PC.store.data;
        var ts = d.typeStats[item.type] || (d.typeStats[item.type] = { n: 0, ok: 0, idle: 0 });
        ts.n++; if (res.correct) ts.ok++;
      }

      function onCheck(resp) {
        stopIdle();
        var res = PC.checker.check(item, resp);
        if (state.mode === 'real') {
          r.attempts = 1; r.resp = resp; r.kind = res.kind; r.correct = res.correct; r.firstCorrect = res.correct;
          r.points = res.correct ? 1 : (res.points || 0); r.done = true; r.typed = res.typed;
          PC.srs.record(item, res, { attempt: 1, runId: state.runId }); track(res);
          persist(); next();
          return;
        }
        if (res.kind === 'empty') { PC.ui.toast('Primero elige o escribe una respuesta.'); return; }
        if (ren.selfChecking) {
          r.attempts = 1; r.done = true; r.correct = true; r.firstCorrect = res.correct; r.points = res.points; r.kind = res.kind;
          PC.srs.record(item, res, { attempt: 1, runId: state.runId }); track(res);
          PC.clear(fb);
          fb.appendChild(PC.feedback.render(item, resp, { correct: true, kind: 'ok' }, 'ok', res.correct ? 1 : 2));
          buttonsFor('next'); persist();
          return;
        }
        r.attempts++;
        var first = r.attempts === 1;
        if (first) { r.points = res.correct ? 1 : (res.points || 0); r.kind = res.kind; r.resp = resp; track(res); }
        PC.srs.record(item, res, { attempt: r.attempts, runId: state.runId });
        ren.showResult(res);
        PC.clear(fb);
        PC.clear(hintBox);
        if (res.correct) {
          r.correct = true; r.firstCorrect = first; r.done = true;
          ren.lock();
          fb.appendChild(PC.feedback.render(item, resp, res, 'ok', r.attempts));
          buttonsFor('next');
        } else if (r.attempts < MAX_ATTEMPTS) {
          ren.lock();
          fb.appendChild(PC.feedback.render(item, resp, res, 'retry', r.attempts));
          buttonsFor('retry');
        } else {
          r.done = true;
          ren.lock(); ren.showSolution();
          fb.appendChild(PC.feedback.render(item, resp, res, 'solution', r.attempts));
          buttonsFor('next');
        }
        persist();
        if (fb.scrollIntoView) fb.scrollIntoView({ behavior: PC.settings.get().motion ? 'smooth' : 'auto', block: 'nearest' });
      }

      buttonsFor('answer');
      ren.focus();
      armIdle();
      persist();
    }

    function next() {
      PC.speech.stop();
      stopIdle();
      if (state.idx < items.length - 1) {
        state.idx++;
        persist();
        if (!maybeHalf() && !maybePause()) render();
        window.scrollTo(0, 0);
        return;
      }
      finish();
    }

    function finish() {
      clearPersist();
      document.body.classList.remove('in-run');
      var list = items.map(function (it) { return Object.assign({ id: it.id }, result(it.id)); });
      if (opts.onFinish) { opts.onFinish(state, items, list); return; }
      var rw = PC.rewards.onRunEnd({ key: state.key, results: list });
      if (opts.session) PC.session.blockDone(opts.session, rw);
      PC.ui.updateStars();
      doneScreen(rw, list);
    }

    function doneScreen(rw, list) {
      PC.clear(el);
      var wrong = list.filter(function (x) { return !x.firstCorrect; }).map(function (x) { return x.id; });
      var inSession = !!opts.session;
      var box = h('div', { class: 'runner done-screen' },
        h('div', { class: 'card stack' },
          h('div', { class: 'big-emoji', 'aria-hidden': 'true' }, rw.firstOk === rw.total ? '🏆' : '🎉'),
          h('h1', null, inSession ? '¡Bloque terminado!' : '¡Tanda terminada!'),
          h('p', null, 'Has acertado ', h('b', null, rw.firstOk + ' de ' + rw.total), ' a la primera' + (rw.fixed ? ' y has corregido ' + rw.fixed + ' tú sola.' : '.')),
          h('div', null, h('h2', null, '+' + rw.stars + ' ' + (rw.stars === 1 ? 'estrella' : 'estrellas')), h('ul', { class: 'list-plain' }, rw.reasons.map(function (t) { return h('li', null, t); }))),
          rw.badges.length ? h('div', { class: 'notice' }, h('b', null, '¡Nueva insignia! '), rw.badges.map(function (b) { return b.icon + ' ' + b.name; }).join(' · ')) : null,
          h('a', { class: 'btn start-btn block', href: '#/start' }, '🥐 Siguiente con Coco ▶'),
          h('div', { class: 'btn-row' },
            !inSession && opts.again ? h('button', { type: 'button', class: 'btn secondary', onclick: opts.again }, '🔁 Otra tanda') : null,
            !inSession && wrong.length ? h('button', { type: 'button', class: 'btn accent', onclick: function () { PC.store.data.tmpReview = wrong; location.hash = '#/review?ids=last'; } }, '🎯 Practicar lo que he fallado') : null,
            h('a', { class: 'btn secondary', href: inSession ? '#/home' : (opts.backHref || '#/home') }, inSession ? '☕ Seguir otro día' : '◀ Volver'))));
      el.appendChild(box);
      if (rw.firstOk / Math.max(1, rw.total) >= 0.6 || rw.fixed > 0) PC.ui.celebrate();
    }

    if (!opts.resume || !saved) persist();
    if (resuming && maybeHalf()) return;
    render();
  }

  PC.Runner = Runner;
})(window.PC);
