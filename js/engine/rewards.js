/* rewards.js — Estrellas, insignias y la vitrina de pastelería.
   Premian el esfuerzo, terminar lo empezado, volver otro día y mejorar.
   Sin vidas, sin rankings, sin reloj, y la constancia nunca "se pierde". */
(function (PC) {
  'use strict';
  var PASTRIES = [
    { id: 'croissant', icon: '🥐', name: 'Croissant' }, { id: 'macaron', icon: '🧁', name: 'Macaron' },
    { id: 'eclair', icon: '🍫', name: 'Éclair' }, { id: 'crepe', icon: '🥞', name: 'Crêpe' },
    { id: 'madeleine', icon: '🐚', name: 'Madeleine' }, { id: 'tarte', icon: '🥧', name: 'Tarte aux fraises' },
    { id: 'brioche', icon: '🍞', name: 'Brioche' }, { id: 'chouquette', icon: '🍪', name: 'Chouquette' },
    { id: 'millefeuille', icon: '🍰', name: 'Mille-feuille' }, { id: 'canele', icon: '🍮', name: 'Canelé' },
    { id: 'painchoc', icon: '🥖', name: 'Pain au chocolat' }, { id: 'paris-brest', icon: '🍩', name: 'Paris-Brest' }
  ];
  var BADGES = [
    { id: 'first', icon: '🌱', name: 'Primeros pasos', desc: 'Terminar tu primera tanda.', test: function (d) { return d.stats.runsDone >= 1; } },
    { id: 'session1', icon: '🥐', name: 'Sesión completa', desc: 'Terminar una sesión entera con Coco.', test: function (d) { return sessionsDone(d) >= 1; } },
    { id: 'brave', icon: '🦁', name: 'Valiente', desc: 'Corregir 10 respuestas después de equivocarte.', test: function (d) { return d.stats.fixedAfterError >= 10; } },
    { id: 'days2', icon: '📅', name: 'Vuelvo otro día', desc: 'Practicar 2 días distintos.', test: function (d) { return studyDays(d) >= 2; } },
    { id: 'days5', icon: '🗓️', name: 'Constancia', desc: 'Practicar 5 días distintos.', test: function (d) { return studyDays(d) >= 5; } },
    { id: 'explorer', icon: '🧭', name: 'Exploradora', desc: 'Abrir todas las fichas de preposiciones.', test: function (d) { return PC.lex.PREPS.every(function (p) { return (d.stats.vocabVisited || {})[p.id]; }); } },
    { id: 'writer', icon: '✏️', name: 'Buena escritura', desc: 'Escribir bien 20 respuestas a la primera.', test: function (d) { return spellOk(d) >= 20; } },
    { id: 'preps', icon: '📍', name: 'Sé dónde está', desc: 'Acertar 25 ejercicios de preposiciones.', test: function (d) { return tagOk(d, PC.vocab.ids.concat(['contraction'])) >= 25; } },
    { id: 'avoir', icon: '🎵', name: 'Reina de avoir', desc: 'Acertar 25 ejercicios de avoir.', test: function (d) { return tagOk(d, ['avoir', 'negation', 'questions']) >= 25; } },
    { id: 'neg', icon: '🥪', name: 'Ne … pas y preguntas', desc: 'Acertar 12 ejercicios de negación o preguntas.', test: function (d) { return tagOk(d, ['negation', 'questions']) >= 12; } },
    { id: 'exam1', icon: '📝', name: 'Primer examen', desc: 'Terminar un simulacro de examen.', test: function (d) { return d.exams.length >= 1; } },
    { id: 'improve', icon: '📈', name: '¡Mejorando!', desc: 'Sacar más nota que la vez anterior en un examen.', test: function (d) { return improvedExam(d); } },
    { id: 'allexams', icon: '🏆', name: 'Lista para el examen', desc: 'Hacer todos los simulacros en modo real.', test: function (d) { var s = {}; d.exams.forEach(function (e) { if (e.mode === 'real') s[e.exam] = 1; }); return Object.keys(s).length >= PC.exams.list.length; } }
  ];

  function studyDays(d) { return Object.keys(d.stats.daily).filter(function (k) { return d.stats.daily[k].answered > 0; }).length; }
  function sessionsDone(d) { return (d.sessions || []).filter(function (s) { return s.done; }).length; }
  function spellOk(d) { var n = 0; Object.keys(d.srs).forEach(function (k) { n += d.srs[k].spell[0]; }); return n; }
  function tagOk(d, tags) { var n = 0; tags.forEach(function (t) { if (d.srs[t]) n += d.srs[t].ok; }); return n; }
  function mastered() { return PC.vocab.ids.filter(function (id) { return PC.srs.status(id) === 'mastered'; }).length; }
  function improvedExam(d) {
    var last = {};
    return d.exams.some(function (e) {
      var k = e.exam + e.mode, prev = last[k]; last[k] = e.grade;
      return prev !== undefined && e.grade > prev;
    });
  }

  function checkBadges() {
    var d = PC.store.data, got = [];
    BADGES.forEach(function (b) {
      if (!d.rewards.badges[b.id] && b.test(d)) { d.rewards.badges[b.id] = Date.now(); got.push(b); }
    });
    if (got.length) PC.store.save();
    return got;
  }

  /** Un dulce nuevo para la vitrina (al terminar una sesión o un examen). */
  function awardPastry(reason) {
    var d = PC.store.data;
    var list = d.rewards.pastries || (d.rewards.pastries = []);
    var p = PASTRIES[list.length % PASTRIES.length];
    list.push({ id: p.id, ts: Date.now(), reason: reason || '' });
    PC.store.save();
    return p;
  }

  /** Al terminar una tanda: estrellas por terminar, por perseverar y por mejorar. */
  function onRunEnd(summary) {
    var d = PC.store.data;
    var res = summary.results || [];
    var n = res.length || 1;
    var firstOk = res.filter(function (r) { return r.firstCorrect; }).length;
    var fixed = res.filter(function (r) { return !r.firstCorrect && r.correct; }).length;
    var ratio = firstOk / n;
    var reasons = [];
    var stars = 1; reasons.push('⭐ por terminar');
    if (fixed > 0) { stars++; reasons.push('⭐ por no rendirte y corregir ' + fixed + (fixed === 1 ? ' respuesta' : ' respuestas')); }
    var set = d.sets[summary.key] || { best: 0, last: null, count: 0 };
    if (set.last !== null && ratio > set.last + 0.001) { stars++; reasons.push('⭐ por mejorar respecto a la última vez'); }
    else if (set.last === null && ratio >= 0.8) { stars++; reasons.push('⭐ por un gran trabajo'); }
    set.last = ratio; set.best = Math.max(set.best, ratio); set.count++;
    d.sets[summary.key] = set;
    d.rewards.stars += stars;
    d.stats.runsDone++;
    d.rewards.log.push({ ts: Date.now(), stars: stars, key: summary.key });
    if (d.rewards.log.length > 300) d.rewards.log.shift();
    PC.store.save();
    var badges = checkBadges();
    return { stars: stars, reasons: reasons, badges: badges, firstOk: firstOk, fixed: fixed, total: res.length };
  }

  PC.rewards = { BADGES: BADGES, PASTRIES: PASTRIES, onRunEnd: onRunEnd, checkBadges: checkBadges, mastered: mastered, studyDays: studyDays, awardPastry: awardPastry, sessionsDone: sessionsDone };
})(window.PC);
