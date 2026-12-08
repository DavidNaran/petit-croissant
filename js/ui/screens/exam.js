/* exam.js — Simulacros de examen: entrenamiento y examen real, con resultados detallados. */
(function (PC) {
  'use strict';
  var h = PC.h;
  var MODES = { train: { name: 'Entrenamiento', icon: '🧭', desc: 'Con pistas y corrección en cada pregunta.' }, real: { name: 'Examen real', icon: '📝', desc: 'Sin pistas. Ves la corrección al terminar. Sin reloj.' } };

  function fmt(g) { return String(g).replace('.', ','); }
  function best(n, mode) {
    var list = PC.store.data.exams.filter(function (e) { return e.exam === n && (!mode || e.mode === mode); });
    return list.length ? Math.max.apply(null, list.map(function (e) { return e.grade; })) : null;
  }

  PC.router.add('exam', 'Examen', function (main, params, query) {
    if (params[0] && params[1]) return run(main, parseInt(params[0], 10), params[1], query);
    main.appendChild(PC.ui.pageHead('Simulacros de examen', '#/home'));
    main.appendChild(PC.ui.guide('Cada examen tiene <b>20 preguntas</b> en 6 partes. Empieza con <b>Entrenamiento</b> y, cuando te sientas preparada, prueba el <b>Examen real</b>: sin reloj y en <b>dos partes</b> con descanso en medio.'));
    var grid = h('div', { class: 'grid two' });
    PC.exams.list.forEach(function (ex) {
      var bt = best(ex.n, 'train'), br = best(ex.n, 'real');
      grid.appendChild(h('div', { class: 'card exam-card stack' },
        h('h2', null, '🏆 ' + ex.title), h('p', { class: 'muted' }, ex.sub + ' · dificultad ' + '★'.repeat(ex.n) + '☆'.repeat(PC.exams.list.length - ex.n)),
        h('p', { class: 'small' }, 'Mejor nota: entrenamiento ', h('b', null, bt === null ? '—' : fmt(bt)), ' · real ', h('b', null, br === null ? '—' : fmt(br))),
        h('div', { class: 'btn-row' },
          h('a', { class: 'btn secondary', href: '#/exam/' + ex.n + '/train' }, MODES.train.icon + ' Entrenamiento'),
          h('a', { class: 'btn exam', href: '#/exam/' + ex.n + '/real' }, MODES.real.icon + ' Examen real'))));
    });
    main.appendChild(grid);
    var hist = PC.store.data.exams;
    if (hist.length) {
      main.appendChild(h('div', { class: 'card', style: { marginTop: '14px' } }, h('h2', null, 'Mis últimos exámenes'),
        h('ul', { class: 'list-plain' }, hist.slice(-6).reverse().map(function (e, i) {
          var idx = hist.length - 1 - i;
          return h('li', null, h('a', { href: '#/exam-result/' + idx }, 'Examen ' + e.exam + ' · ' + MODES[e.mode].name + ' · nota ' + fmt(e.grade) + ' · ' + new Date(e.ts).toLocaleDateString('es-ES')));
        }))));
    }
  });

  function run(main, n, mode, query) {
    var ex = PC.exams.get(n);
    if (!ex || !MODES[mode]) { location.hash = '#/exam'; return; }
    var runKey = 'exam-' + n + '-' + mode;
    var box = h('div');
    main.appendChild(box);
    var resume = !!query.resume && !!PC.store.data.runs[runKey];
    if (!resume && mode === 'real') {
      box.appendChild(h('div', { class: 'card stack' },
        h('h1', null, '📝 ' + ex.title + ' · Examen real'),
        PC.ui.guide('Lee cada pregunta con calma. Puedes escuchar todo las veces que quieras. <b>No hay reloj.</b> Son dos partes: preposiciones y luego avoir, con un descanso en medio. Al final verás tu nota y la explicación de cada respuesta. ¡Tú puedes! 💪', { autoRead: true }),
        h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn exam', onclick: function () { PC.clear(box); start(false); } }, '▶ Empezar'), h('a', { class: 'btn secondary', href: '#/exam' }, '◀ Volver'))));
    } else start(resume);

    function start(res) {
      PC.Runner(box, {
        key: runKey, runKey: runKey, title: ex.title + ' · ' + MODES[mode].name, label: ex.title + ' (' + MODES[mode].name + ')',
        items: res ? null : ex.list.slice(), mode: mode, route: '#/exam/' + n + '/' + mode, backHref: '#/exam', resume: res,
        again: function () { PC.clear(box); start(false); },
        onFinish: function (state, items, list) { finish(n, mode, items, list); }
      });
    }
  }

  function finish(n, mode, items, list) {
    var bySection = {}, total = 0, wrongIds = [], answers = [];
    items.forEach(function (it, i) {
      var r = list[i];
      var pts = r.points || 0;
      total += pts;
      var s = bySection[it.section] || (bySection[it.section] = [0, 0]);
      s[0] += pts; s[1] += 1;
      if (pts < 1) wrongIds.push(it.id);
      answers.push({ id: it.id, resp: r.resp, typed: r.typed, points: pts, kind: r.kind, fixed: !r.firstCorrect && r.correct });
    });
    var grade = Math.round((total / items.length) * 100) / 10;
    var d = PC.store.data;
    d.exams.push({ exam: n, mode: mode, grade: grade, ts: Date.now(), bySection: bySection, wrongIds: wrongIds, answers: answers });
    if (d.exams.length > 100) d.exams.shift();
    d.rewards.stars += 2 + (grade >= 5 ? 1 : 0);
    var pastry = PC.rewards.awardPastry('exam' + n);
    if (d.coco && !d.coco.closed && d.coco.main && d.coco.main.route === '#/exam/' + n + '/' + mode) d.coco.blocks.main = true;
    d.stats.runsDone++;
    PC.store.save();
    var badges = PC.rewards.checkBadges();
    PC.ui.updateStars();
    setTimeout(function () { PC.ui.toast(pastry.icon + ' ¡Un dulce nuevo para tu vitrina: ' + pastry.name + '!', 4000); }, 300);
    if (badges.length) setTimeout(function () { PC.ui.toast('¡Nueva insignia! ' + badges.map(function (b) { return b.icon + ' ' + b.name; }).join(' · '), 5000); }, 600);
    location.hash = '#/exam-result/' + (d.exams.length - 1);
  }

  function describe(it) {
    if (it.prompt && it.type !== 'translate') return it.prompt;
    if (it.type === 'translate') return 'Traduce: ' + it.prompt;
    if (it.type === 'order') return 'Ordena las palabras';
    return PC.exerciseInstruction(it);
  }
  function respText(it, a) {
    if (a.resp === null || a.resp === undefined || a.resp === '') return '(sin respuesta)';
    if (it.type === 'truefalse') return a.resp ? 'Está bien' : 'Tiene un error';
    if (it.type === 'scene-pick') return 'el dibujo de «' + (PC.lex.prep(a.resp) ? PC.lex.prep(a.resp).fr : a.resp) + '»';
    if (Array.isArray(a.resp)) return a.resp.join(' ');
    return String(a.resp);
  }

  PC.router.add('exam-result', 'Resultado', function (main, params) {
    var d = PC.store.data;
    var idx = parseInt(params[0], 10);
    var e = d.exams[idx];
    if (!e) { location.hash = '#/exam'; return; }
    var ex = PC.exams.get(e.exam);
    var prev = d.exams.slice(0, idx).filter(function (x) { return x.exam === e.exam && x.mode === e.mode; }).pop();
    var msg = e.grade >= 9 ? '¡Estás preparadísima! 🌟' : e.grade >= 7 ? '¡Muy buen trabajo! 💪' : e.grade >= 5 ? '¡Vas por buen camino! 🌱' : '¡Cada intento te hace aprender más! Vamos a repasar juntos. 🥐';
    var ok = e.answers.filter(function (a) { return a.points >= 1; }).length;
    var half = e.answers.filter(function (a) { return a.points > 0 && a.points < 1; }).length;

    main.appendChild(PC.ui.pageHead('Resultado · ' + ex.title, '#/exam'));
    main.appendChild(h('div', { class: 'card stack' },
      h('div', { class: 'row' },
        h('div', null, h('div', { class: 'grade-big' }, fmt(e.grade)), h('div', { class: 'muted' }, 'sobre 10')),
        h('div', { style: { flex: 1, minWidth: '220px' } },
          h('p', { style: { fontSize: '1.2rem', fontWeight: 700 } }, msg),
          h('p', null, '✔ ' + ok + ' correctas' + (half ? ' · ½ ' + half + ' casi (medio punto por una letra)' : '') + ' · ✘ ' + (e.answers.length - ok - half) + ' para repasar'),
          prev ? h('p', null, e.grade > prev.grade ? '📈 ¡Has mejorado ' + fmt(Math.round((e.grade - prev.grade) * 10) / 10) + ' puntos respecto a la última vez!' : e.grade === prev.grade ? 'Misma nota que la última vez. ¡Constancia!' : 'La última vez sacaste ' + fmt(prev.grade) + '. ¡Repasa los errores y lo verás!') : null,
          h('p', { class: 'small muted' }, (e.mode === 'real' ? 'Examen real' : 'Entrenamiento (cuenta el primer intento)') + ' · ' + new Date(e.ts).toLocaleString('es-ES'))))));

    // Resultados por parte
    var secBox = h('div', { class: 'card stack', style: { marginTop: '14px' } }, h('h2', null, 'Por partes'));
    var toReview = [];
    PC.exams.ORDER.forEach(function (sec) {
      var s = e.bySection[sec]; if (!s) return;
      var S = PC.exams.SECTIONS[sec];
      secBox.appendChild(h('div', null, h('div', { class: 'small', style: { fontWeight: 700 } }, S.letter + '. ' + S.title), PC.ui.progressBar(s[0], s[1], S.title, String(s[0]).replace('.', ',') + ' / ' + s[1])));
      if (s[0] / s[1] < 0.75) toReview.push(sec);
    });
    main.appendChild(secBox);

    // Temas a repasar
    var tagCount = {};
    e.wrongIds.forEach(function (id) { var it = PC.content.item(id); if (it) (it.tags || []).forEach(function (t) { tagCount[t] = (tagCount[t] || 0) + 1; }); });
    var gramTags = Object.keys(tagCount).filter(function (t) { return PC.content.GRAMMAR_TAGS[t] && PC.content.GRAMMAR_TAGS[t].card; });
    var wordTags = Object.keys(tagCount).filter(function (t) { return PC.lex.prep(t); });
    var rev = h('div', { class: 'card stack', style: { marginTop: '14px' } }, h('h2', null, '🎯 Qué repasar'));
    if (!e.wrongIds.length) rev.appendChild(h('p', null, '¡Nada! Lo has hecho todo bien. 🎉 Prueba con otro examen.'));
    else {
      if (gramTags.length) rev.appendChild(h('div', null, h('p', null, 'Gramática:'), h('div', { class: 'btn-row' }, gramTags.map(function (t) { var c = PC.grammar.get(PC.content.GRAMMAR_TAGS[t].card); return h('a', { class: 'btn grammar small', href: '#/grammar/' + c.id }, c.icon + ' ' + c.title); }))));
      if (wordTags.length) rev.appendChild(h('div', null, h('p', null, 'Preposiciones:'), h('div', { class: 'btn-row' }, wordTags.map(function (t) { var v = PC.lex.prep(t); return h('a', { class: 'btn secondary small', href: '#/vocab/' + t, lang: 'fr' }, v.fr); }))));
      var SEC_TOPIC = { lieu: ['preps', 'Preposiciones'], contr: ['preps', 'Preposiciones'], villes: ['preps', 'Preposiciones'], avoir: ['avoir', 'Avoir'], expr: ['avoir', 'Avoir'], aa: ['avoir', 'Avoir'] };
      var tops = {};
      toReview.forEach(function (sec) { var t = SEC_TOPIC[sec]; if (t) tops[t[0]] = t[1]; });
      if (Object.keys(tops).length) rev.appendChild(h('div', null, h('p', null, 'Partes del examen que conviene practicar:'), h('div', { class: 'btn-row' }, Object.keys(tops).map(function (k) { return h('a', { class: 'btn practice small', href: '#/practice/' + k }, '✏️ ' + tops[k]); }), toReview.indexOf('aa') >= 0 ? h('a', { class: 'btn practice small', href: '#/practice/sentence' }, '🧱 Ordenar frases') : null)));
    }
    rev.appendChild(h('a', { class: 'btn start-btn block', href: '#/start' }, '🥐 Siguiente con Coco ▶'));
    rev.appendChild(h('div', { class: 'btn-row' },
      e.wrongIds.length ? h('button', { type: 'button', class: 'btn accent', onclick: function () { d.tmpReview = e.wrongIds.slice(); PC.store.save(); location.hash = '#/review?ids=last'; } }, '🎯 Practicar mis errores') : null,
      h('a', { class: 'btn exam', href: '#/exam/' + e.exam + '/' + e.mode }, '🔄 Repetir este examen'),
      e.exam < PC.exams.list.length ? h('a', { class: 'btn secondary', href: '#/exam/' + (e.exam + 1) + '/train' }, 'Siguiente examen ▶') : null));
    main.appendChild(rev);

    // Pregunta por pregunta
    var list = h('div', { class: 'card', style: { marginTop: '14px' } }, h('h2', null, 'Pregunta por pregunta'));
    e.answers.forEach(function (a, i) {
      var it = PC.content.item(a.id); if (!it) return;
      var mark = a.points >= 1 ? '✔' : a.points > 0 ? '½' : '✘';
      var label = a.points >= 1 ? 'correcta' : a.points > 0 ? 'casi correcta' : 'para repasar';
      list.appendChild(h('div', { class: 'result-row' },
        h('span', { class: 'result-mark', 'aria-label': label }, mark),
        h('div', null,
          h('div', null, h('b', null, (i + 1) + '. '), h('span', { lang: it.promptEs ? 'es' : 'fr' }, describe(it))),
          h('div', { class: 'small' }, 'Tu respuesta: ', h('b', null, respText(it, a)), a.fixed ? ' (la corregiste después ✔)' : ''),
          a.points < 1 ? h('div', { class: 'small' }, 'Respuesta correcta: ', h('b', { lang: 'fr' }, PC.feedback.answerText(it))) : null,
          a.points < 1 && a.kind && PC.feedback.KIND_LABEL[a.kind] ? h('div', { class: 'small muted' }, 'Tipo de fallo: ' + PC.feedback.KIND_LABEL[a.kind]) : null,
          it.explain ? h('div', { class: 'small muted' }, it.explain) : null)));
    });
    main.appendChild(list);
    if (e.grade >= 7) PC.ui.celebrate();
  });
})(window.PC);
