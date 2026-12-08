/* start.js — Sesión con Coco: siempre la misma rutina (crea hábito y orienta).
   1. Calentamiento (2-3 preguntas fáciles que ya domina: empezar con un acierto)
   2. Bloque principal: el siguiente paso del camino (teoría → práctica por niveles → exámenes → repasos)
   3. Juego o repaso ligero
   4. Cierre: "Hoy has conseguido…" + un dulce para la vitrina
   Objetivo del día en una frase y una mini lista de 3 casillas que se van marcando.
   El progreso del camino es el PRIMER PASO NO COMPLETADO (no la cuenta de pasos "hechos"). */
(function (PC) {
  'use strict';
  var h = PC.h;
  var D = function () { return PC.store.data; };
  function setDone(key, n) { return function () { var s = D().sets[key]; return !!s && s.count >= (n || 1); }; }
  function examDone(n, mode) { return function () { return D().exams.some(function (e) { return e.exam === n && (!mode || e.mode === mode); }); }; }
  function flash(ids, short, say) { var key = 'flash-' + ids.join('.'); return { id: key, kind: 'flash', icon: '🃏', title: 'Fichas: ' + ids.map(function (i) { return PC.lex.prep(i).fr; }).join(', '), short: short, say: say, route: '#/flash/' + ids.join('.'), done: setDone(key) }; }
  function card(id, short, say) { var c = PC.grammar.get(id); return { id: 'card-' + id, kind: 'card', icon: c.icon, title: c.title, short: short, say: say, route: '#/grammar/' + id + '/1', done: setDone('card-' + id) }; }
  function nb(topic, level, short, say) { var t = PC.content.topic(topic), L = PC.content.LEVELS[level - 1]; return { id: 'nb-' + topic + '-' + level, kind: 'nb', topic: topic, level: level, icon: t.icon, title: t.title + ' · ' + L.name, short: short, say: say, route: '#/practice/' + topic + '/' + level + '?coco=1', done: setDone('nb-' + topic + '-' + level) }; }
  function exam(n, mode, short, say) { return { id: 'exam' + n + mode, kind: 'exam', icon: mode === 'real' ? '📝' : '🏆', title: 'Examen ' + n + (mode === 'real' ? ' (de verdad)' : ' (entrenamiento)'), short: short, say: say, route: '#/exam/' + n + '/' + mode, done: examDone(n, mode) }; }
  function review(n) { return { id: 'review-' + n, kind: 'review', icon: '🎯', title: 'Repasar mis errores', short: 'Mis errores', say: 'Vamos a practicar otra vez lo que te costó. Así se aprende de verdad.', route: '#/review?coco=1', done: function () { return PC.picker.openErrorCount() === 0 || setDone('review', n)(); } }; }

  var PLAN = [
    flash(['sur', 'dans', 'a-cote'], 'Sur, dans…', 'Empezamos con tres preposiciones: sur, dans y à côté de. Mira el dibujo y escucha.'),
    card('prepositions', 'Preposiciones', 'Ahora la ficha de las preposiciones de lugar: para decir dónde está algo.'),
    nb('preps', 1, 'Practicar', 'Vamos a practicar: mira el dibujo y elige.'),
    flash(['sous', 'entre', 'devant'], 'Sous, entre…', 'Tres preposiciones nuevas: sous, entre y devant.'),
    card('avoir', 'Avoir', 'Cambiamos de tema: el verbo avoir, tener.'),
    nb('avoir', 1, 'Practicar avoir', 'Practicamos avoir. Si dudas, toca «Ver la tabla».'),
    flash(['derriere', 'pres', 'loin'], 'Derrière, près…', 'Tres más: derrière, près de y loin de.'),
    card('contractions', 'au, du…', 'Ahora un truco importante: au, aux, du y des.'),
    card('a-a', 'a o à', 'a o à: el error más típico del examen. Con un truco se acaba.'),
    flash(['en-face', 'milieu', 'gauche', 'droite'], 'En face, à gauche…', 'Las últimas: en face de, au milieu de, à gauche de y à droite de.'),
    card('villes', 'Ciudades y países', 'Ciudades y países: à Paris, en France, au Portugal.'),
    nb('preps', 2, 'Escribir preposiciones', 'Subimos de nivel: ahora escribes tú, con ayuda.'),
    card('expressions', 'J\'ai faim…', 'Expresiones con avoir: tengo hambre, tengo frío, tengo once años.'),
    card('negation', 'Negación', 'Cómo decir que no: ne … pas.'),
    nb('avoir', 2, 'Avoir nivel 2', 'Practicamos avoir un poco más.'),
    card('ont-sont', 'ont / sont', 'ils ont o ils sont: tienen o son.'),
    card('il-y-a', 'Il y a', 'Il y a: hay.'),
    card('questions', 'Preguntas', 'Cómo preguntar con Est-ce que.'),
    nb('sentence', 1, 'Ordenar frases', 'Vamos a construir frases tocando las fichas en orden.'),
    exam(1, 'train', 'Examen 1', 'Tu primer examen de práctica: con pistas y sin reloj.'),
    review(1),
    nb('mixed', 1, 'Mezcla', 'Un poco de todo mezclado.'),
    nb('preps', 3, 'Preposiciones 3', 'Último nivel de preposiciones: escribir sin ayuda.'),
    nb('avoir', 3, 'Avoir 3', 'Último nivel de avoir.'),
    exam(2, 'train', 'Examen 2', 'Examen 2 de práctica, un poco más difícil.'),
    nb('sentence', 2, 'Frases 2', 'Frases un poco más largas.'),
    nb('mixed', 2, 'Mezcla 2', 'Más mezcla.'),
    exam(3, 'real', 'Examen 3', 'Un examen como el de clase: sin pistas y con la nota al final. Puedes hacerlo en dos partes.'),
    review(2)
  ];

  /** Siguiente paso del camino (sin contar lo que queda a medias). */
  function nextStep() {
    var open = PC.picker.openErrorCount();
    if (open >= 10) return { id: 'review-x', kind: 'review', icon: '🎯', title: 'Repasar mis errores', short: 'Mis errores', say: 'Tienes unos cuantos ejercicios para repasar. Vamos a por ellos antes de seguir.', route: '#/review?coco=1', done: function () { return false; } };
    for (var i = 0; i < PLAN.length; i++) {
      if (!PLAN[i].done()) return Object.assign({ step: i + 1 }, PLAN[i]);
    }
    if (open >= 3) return { id: 'review-y', kind: 'review', icon: '🎯', title: 'Repasar mis errores', short: 'Mis errores', say: 'Repasamos lo que te costó.', route: '#/review?coco=1', done: function () { return false; } };
    var d = D();
    var weak = PC.exams.list.map(function (e) {
      var g = d.exams.filter(function (x) { return x.exam === e.n && x.mode === 'real'; }).map(function (x) { return x.grade; });
      return { n: e.n, best: g.length ? Math.max.apply(null, g) : -1 };
    }).sort(function (a, b) { return a.best - b.best; })[0];
    if (weak.best < 9) return { id: 'exam-weak', kind: 'exam', icon: '📝', title: 'Examen ' + weak.n + ' de verdad', short: 'Examen ' + weak.n, say: 'Vamos a intentar mejorar la nota del examen ' + weak.n + '.', route: '#/exam/' + weak.n + '/real', done: function () { return false; } };
    return { id: 'mix', kind: 'mix', icon: '🎲', title: 'Práctica sorpresa', short: 'Sorpresa', say: 'Lo has hecho todo. Ahora repasamos un poco de todo para no olvidarlo.', route: '#/practice/mix?coco=1', done: function () { return false; } };
  }
  function doneCount() { for (var i = 0; i < PLAN.length; i++) { if (!PLAN[i].done()) return i; } return PLAN.length; }

  /* ---------- Sesión del día ---------- */
  function today() { return PC.today(); }
  function newSession() {
    var d = D();
    if (d.coco && !d.coco.closed) {
      d.sessions.push({ start: d.coco.started, end: d.coco.last || d.coco.started, minutes: Math.round((d.coco.activeSec || 0) / 60), done: false, stoppedAt: blockIndex(d.coco), mainTitle: d.coco.main.title });
    }
    var step = nextStep();
    d.coco = { day: today(), started: null, last: null, activeSec: 0, closed: false, rewarded: false, answeredAtStart: d.stats.answered, okAtStart: d.stats.correctFirst,
      main: { id: step.id, title: step.title, short: step.short, say: step.say, route: step.route, icon: step.icon, kind: step.kind },
      blocks: { warm: false, main: false, game: false } };
    PC.store.save();
    return d.coco;
  }
  function current() {
    var d = D();
    if (!d.coco || d.coco.closed || d.coco.day !== today()) return newSession();
    return d.coco;
  }
  function blockIndex(c) { return !c.blocks.warm ? 0 : !c.blocks.main ? 1 : !c.blocks.game ? 2 : 3; }
  function mainDone(c) {
    if (c.blocks.main) return true;
    var st = PLAN.filter(function (p) { return p.id === c.main.id; })[0];
    if (st && st.done()) { c.blocks.main = true; PC.store.save(); return true; }
    return false;
  }

  function pickWarm(n) {
    var d = D();
    var known = PC.content.notebook().filter(function (it) { var s = d.items[it.id]; return it.level === 1 && s && s.firstOk > 0 && it.type !== 'match' && it.type !== 'order'; });
    var list = PC.shuffle(known).slice(0, n);
    if (list.length < n) list = list.concat(PC.shuffle(PC.content.WARM).slice(0, n - list.length));
    return list;
  }
  function pickGame(n) {
    var d = D();
    var seen = function (t) { return d.srs[t] && d.srs[t].seen > 0; };
    var pool = PC.content.notebook().filter(function (it) { return (it.type === 'match' || it.type === 'scene-pick' || it.type === 'truefalse') && it.level <= 2 && (it.tags || []).filter(function (t) { return t !== 'lieu'; }).every(seen); });
    var matches = PC.shuffle(pool.filter(function (x) { return x.type === 'match'; }));
    var others = PC.shuffle(pool.filter(function (x) { return x.type !== 'match'; }));
    var list = [];
    if (matches.length) list.push(matches[0]);
    else {
      var nouns = PC.shuffle(PC.lex.NOUNS.filter(function (x) { return x.g !== 'pl'; })).slice(0, 4);
      var it = { id: 'game-' + nouns.map(function (x) { return x.id; }).join('-'), skill: 'warm', level: 1, type: 'match', speakLeft: true, rightEs: true, pairs: nouns.map(function (x) { return [x.fr, x.emoji + ' ' + x.es]; }), explain: 'Palabras de la casa y del cole.', tags: ['vocab'] };
      PC.content.register(it); list.push(it);
    }
    return list.concat(others.slice(0, Math.max(0, n - 1)));
  }

  function blockDone(kind) {
    var c = D().coco;
    if (!c) return;
    c.blocks[kind] = true; c.last = Date.now();
    PC.store.save();
  }

  function checklist(c) {
    var md = mainDone(c);
    var rows = [['warm', 'Calentar', c.blocks.warm], ['main', c.main.short, md], ['game', 'Juego', c.blocks.game]];
    return h('ol', { class: 'checklist', 'aria-label': 'Lista de hoy' }, rows.map(function (r) {
      return h('li', { class: r[2] ? 'done' : '' }, h('span', { class: 'box', 'aria-hidden': 'true' }, r[2] ? '✔' : ''), h('span', null, r[1]), h('span', { class: 'sr-only' }, r[2] ? ' (hecho)' : ' (pendiente)'));
    }));
  }

  function closeSession(main, c) {
    var d = D();
    var answered = d.stats.answered - (c.answeredAtStart || 0), ok = d.stats.correctFirst - (c.okAtStart || 0);
    var pastry = null;
    if (!c.rewarded) {
      c.rewarded = true; c.closed = true;
      d.sessions.push({ start: c.started || Date.now(), end: Date.now(), minutes: Math.max(1, Math.round((c.activeSec || 0) / 60)), done: true, stoppedAt: 3, mainTitle: c.main.title });
      pastry = PC.rewards.awardPastry('Sesión: ' + c.main.title);
      d.rewards.stars += 1;
      PC.store.save();
      PC.rewards.checkBadges();
    }
    var name = PC.settings.get().name;
    var said = '¡Sesión terminada' + (name ? ', ' + name : '') + '! Hoy has conseguido: ' + c.main.title + ', y ' + answered + ' ejercicios con ' + ok + ' aciertos a la primera.';
    main.appendChild(PC.ui.pageHead('Hoy has conseguido…', '#/home'));
    main.appendChild(PC.ui.guide(said.replace(c.main.title, '<b>' + c.main.title + '</b>')));
    main.appendChild(h('div', { class: 'card stack start-card' },
      checklist(c),
      pastry ? h('div', { class: 'pastry-new' }, h('span', { class: 'pastry-big', 'aria-hidden': 'true' }, pastry.icon), h('span', null, 'Nuevo dulce para tu vitrina: ', h('b', { lang: 'fr' }, pastry.name), ' · +1 ⭐')) : null,
      h('p', null, '📅 Días que has practicado: ', h('b', null, String(PC.rewards.studyDays(d)))),
      h('div', { class: 'btn-row' },
        h('a', { class: 'btn', href: '#/progress' }, '🧁 Ver mi vitrina'),
        h('button', { type: 'button', class: 'btn secondary', onclick: function () { D().coco = null; newSession(); PC.router.refresh(); } }, '▶ Otra sesión'),
        h('a', { class: 'btn ghost', href: '#/home' }, '🏠 Inicio'))));
    setTimeout(function () { PC.speech.say(said, { lang: 'es' }); }, 350);
    if (pastry) PC.ui.celebrate();
  }

  PC.router.add('start', 'Empezar', function (main) {
    var d = D();
    // 1) Algo a medias: continuar exactamente en el mismo punto
    if (d.resume && d.runs[d.resume.runKey]) {
      var rs = d.resume;
      var line = 'Ibas por el ejercicio ' + (rs.pos || 1) + ' de ' + (rs.total || '?') + ' de ' + rs.label + '.';
      main.appendChild(PC.ui.pageHead('Seguimos', '#/home'));
      main.appendChild(PC.ui.guide(line + ' ¿Seguimos justo ahí?'));
      main.appendChild(h('div', { class: 'card stack start-card' },
        h('a', { class: 'btn start-btn block', href: rs.route }, '▶ Continuar'),
        h('button', { type: 'button', class: 'btn ghost', onclick: function () { delete d.runs[rs.runKey]; d.resume = null; PC.store.save(); PC.router.refresh(); } }, 'Dejarlo y empezar otra cosa')));
      setTimeout(function () { PC.speech.say(line + ' ¿Seguimos?', { lang: 'es' }); }, 350);
      return;
    }
    var c = current();
    var idx = blockIndex(c);
    if (idx === 1 && mainDone(c)) idx = blockIndex(c);
    if (idx >= 3) return closeSession(main, c);

    var name = PC.settings.get().name;
    var cfg = PC.settings.session();
    var step = doneCount();
    var say, btnText, go;
    if (idx === 0) {
      say = (c.started ? '' : (name ? '¡Hola, ' + name + '! ' : '¡Hola! ')) + 'Objetivo de hoy: ' + c.main.title + '. Unos ' + cfg.min + ' minutos. Primero calentamos con preguntas fáciles.';
      btnText = c.started ? '▶ Calentar' : '▶ Empezar'; go = '#/session/warm';
    } else if (idx === 1) {
      say = c.main.say; btnText = '▶ ' + c.main.title; go = c.main.route;
    } else {
      say = '¡Muy bien! Para terminar, un juego corto.'; btnText = '▶ Juego'; go = '#/session/game';
    }
    main.appendChild(PC.ui.pageHead('Sesión con Coco', '#/home'));
    main.appendChild(PC.ui.guide(say));
    main.appendChild(h('div', { class: 'card stack start-card' },
      h('p', { class: 'goal' }, '🎯 Hoy: ', h('b', null, c.main.title)),
      checklist(c),
      h('a', { class: 'btn start-btn block', href: go, onclick: function () { if (!c.started) { c.started = Date.now(); c.answeredAtStart = d.stats.answered; c.okAtStart = d.stats.correctFirst; PC.store.save(); } } }, btnText),
      h('div', { class: 'small muted' }, 'Camino de estudio: vas por el paso ' + Math.min(step + 1, PLAN.length) + ' de ' + PLAN.length),
      PC.ui.progressBar(step, PLAN.length, 'Camino de estudio', step + ' de ' + PLAN.length + ' completados')));
    main.appendChild(h('div', { class: 'btn-row' }, h('a', { class: 'btn secondary', href: '#/home' }, '🏠 Prefiero elegir yo')));
    setTimeout(function () { PC.speech.say(say, { lang: 'es' }); }, 350);
  });

  /* Bloques de calentamiento y juego */
  PC.router.add('session', 'Sesión', function (main, params, query) {
    var kind = params[0] === 'game' ? 'game' : 'warm';
    var cfg = PC.settings.session();
    var runKey = 'coco-' + kind;
    var resume = !!query.resume && !!D().runs[runKey];
    var c = current();
    if (!c.started) { c.started = Date.now(); PC.store.save(); }
    var box = h('div');
    main.appendChild(box);
    PC.Runner(box, {
      key: runKey, runKey: runKey, title: kind === 'warm' ? 'Calentamiento' : 'Juego', label: kind === 'warm' ? 'el calentamiento' : 'el juego',
      items: resume ? null : (kind === 'warm' ? pickWarm(cfg.warm) : pickGame(cfg.game)), mode: 'practice',
      route: '#/session/' + kind, backHref: '#/start', resume: resume, session: kind
    });
  });

  PC.guided = { PLAN: PLAN, next: nextStep, total: PLAN.length, doneCount: doneCount, current: current };
  PC.session = { blockDone: blockDone, current: current, pickWarm: pickWarm, pickGame: pickGame };
})(window.PC);
