/* tests.js — Tests del corrector francés, de la repetición espaciada y validador de contenidos. */
(function (PC) {
  'use strict';
  var results = [], groups = [];
  var current = null;
  function group(name, fn) { current = { name: name, items: [] }; groups.push(current); try { fn(); } catch (e) { ok(false, 'Excepción: ' + e.message + '\n' + e.stack); } }
  function ok(cond, msg) { current.items.push({ pass: !!cond, msg: msg }); results.push(!!cond); }
  function eq(a, b, msg) { ok(a === b, msg + ' (esperado: ' + JSON.stringify(b) + ', obtenido: ' + JSON.stringify(a) + ')'); }
  var C = PC.checker.check;
  function gap(answer, extra) { return Object.assign({ id: 'tg', type: 'gap', prompt: '___', answer: answer, tags: [] }, extra || {}); }

  /* ======================= Corrector ======================= */
  group('Corrector: apóstrofos, mayúsculas y espacios', function () {
    var g = gap("j'ai");
    eq(C(g, "j'ai").correct, true, "j'ai");
    eq(C(g, 'j’ai').correct, true, 'j’ai (apóstrofo tipográfico)');
    eq(C(g, "J'AI").correct, true, 'mayúsculas');
    eq(C(g, "  j' ai ").correct, true, "j' ai con espacio tras el apóstrofo");
    var r = C(g, 'je ai');
    eq(r.kind, 'grammar', '«je ai» = error gramatical (elisión)');
    eq(r.rule, 'elision', 'motivo: elisión');
    var a = gap('à côté de');
    eq(C(a, 'à  côté   de').correct, true, 'espacios de más en «à côté de»');
    var q = gap('Est-ce que tu as un chat ?');
    eq(C(q, 'est ce que tu as un chat').correct, true, 'Est-ce que sin guion ni interrogación');
    eq(C(q, 'Est-ce que tu as un chat?').correct, true, 'interrogación pegada');
    eq(C(gap('ont'), '').kind, 'empty', 'vacío');
  });

  group('Corrector: acentos', function () {
    var a = gap('à côté de');
    var r = C(a, 'a cote de');
    eq(r.correct, true, 'acento olvidado en «à côté de» → aceptado…');
    eq(r.note, 'accent', '…con nota de acento');
    var r2 = C(a, 'à côté');
    eq(r2.kind, 'grammar', 'falta el «de» final → gramática');
    eq(r2.points, 0.5, 'falta el «de» → medio punto');
    eq(C(gap('à'), 'a').kind, 'grammar', 'a en vez de à → gramática (cambia el significado)');
    eq(C(gap('à'), 'a').rule, 'accent-meaning', 'motivo: el acento cambia el significado');
    eq(C(gap('a'), 'à').kind, 'grammar', 'à en vez de a → gramática');
    eq(C(gap('derrière'), 'derriere').correct, true, 'derriere sin acento → aceptado con nota');
    eq(C(gap('derrière', { strictAccent: true }), 'derriere').correct, false, 'strictAccent: el acento cuenta');
  });

  group('Corrector: contracciones y negación', function () {
    eq(C(gap('au'), 'à le').kind, 'grammar', 'à le → gramática');
    eq(C(gap('au'), 'à le').rule, 'contraction', 'motivo: contracción');
    eq(C(gap('au'), 'a le').rule, 'contraction', '«a le» (sin acento) cuando se espera au → contracción');
    eq(C(gap('aux'), 'à les').rule, 'contraction', 'à les → aux');
    eq(C(gap('du'), 'de le').rule, 'contraction', 'de le → du');
    eq(C(gap('des'), 'de les').rule, 'contraction', 'de les → des');
    eq(C(gap('au'), 'aux').kind, 'grammar', 'aux en vez de au → otra forma (gramática)');
    var n = gap("je n'ai pas de chat");
    eq(C(n, "je n'ai pas de chat").correct, true, "je n'ai pas: correcto (no lo confunde con «ne a»)");
    eq(C(n, 'je ne ai pas de chat').rule, 'elision', 'je ne ai pas → elisión');
    var la = gap('il a le livre');
    ok(C(la, 'il a le livr').kind !== 'grammar', '«il a le…» no se toma por «à le» (es ' + C(la, 'il a le livr').kind + ')');
  });

  group('Corrector: avoir, ortografía y significado', function () {
    eq(C(gap('avons'), 'avez').kind, 'grammar', 'avez en vez de avons → otra persona (gramática)');
    eq(C(gap('ont'), 'sont').kind, 'grammar', 'sont en vez de ont → gramática');
    var r = C(gap('avons'), 'avont');
    eq(r.kind, 'spelling', 'avont → ortografía');
    eq(r.points, 0.5, 'ortografía = medio punto');
    eq(r.msg, '¡Casi lo tienes! Hay una letra cambiada.', 'mensaje «letra cambiada»');
    var b = C(gap('dans'), 'bans');
    eq(b.kind, 'spelling', 'bans → ortografía');
    ok(/es una d/.test(b.msg || ''), 'mensaje específico b/d: ' + b.msg);
    eq(C(gap('sous'), 'maison').kind, 'comprehension', 'otra palabra → significado');
    eq(C(gap('près de'), 'pré de').kind, 'spelling', 'pré de → ortografía');
  });

  group('Corrector: opciones, escenas y orden', function () {
    var ch = { id: 'c1', type: 'choice', options: ['sur', 'dans'], answer: 'sur', tags: [] };
    eq(C(ch, 'sur').correct, true, 'opción correcta');
    eq(C(ch, 'dans').kind, 'grammar', 'opción incorrecta → gramática');
    var sp = { id: 'c2', type: 'scene-pick', options: ['sur', 'loin'], answer: 'sur', tags: [] };
    eq(C(sp, 'loin').kind, 'comprehension', 'dibujo incorrecto → significado');
    var o = { id: 'c3', type: 'order', chunks: ['Le chat', 'est', 'à côté de', 'la boîte'], punct: '.', answer: 'Le chat est à côté de la boîte.' };
    eq(C(o, ['Le chat', 'est', 'à côté de', 'la boîte']).correct, true, 'orden correcto');
    var w = C(o, ['Le chat', 'à côté de', 'est', 'la boîte']);
    eq(w.kind, 'order', 'orden incorrecto');
    eq(w.firstBad, 1, 'señala la primera ficha mal colocada');
    eq(C({ id: 'c4', type: 'match' }, { mistakes: 0 }).correct, true, 'parejas sin fallos');
  });

  group('Normalización', function () {
    eq(PC.norm.base('  Le Chat   est SUR la table !  '), 'le chat est sur la table', 'espacios, mayúsculas y puntuación final');
    eq(PC.norm.base('Est-ce que'), 'est ce que', 'guion = espacio');
    eq(PC.norm.fold('À côté'), 'a cote', 'fold quita acentos');
    eq(PC.norm.esFold('La Mesa'), 'mesa', 'español: tildes y artículo');
  });

  /* ======================= Repetición espaciada ======================= */
  group('Repetición espaciada y maestría', function () {
    var d = PC.store.data;
    d.srs = {}; d.items = {}; d.errors = {};
    var mc = { id: 'x1', type: 'scene-pick', options: ['sur', 'loin'], answer: 'sur', tags: ['sur'] };
    PC.srs.record(mc, { correct: true, kind: 'ok' }, { attempt: 1 });
    PC.srs.record(Object.assign({}, mc, { id: 'x2' }), { correct: true, kind: 'ok' }, { attempt: 1 });
    PC.srs.record(Object.assign({}, mc, { id: 'x3' }), { correct: true, kind: 'ok' }, { attempt: 1 });
    eq(PC.srs.get('sur').box, 3, 'tres aciertos → caja 3');
    ok(PC.srs.status('sur') !== 'mastered', 'NO está dominada solo eligiendo dibujos');
    var wr = { id: 'x4', type: 'gap', prompt: 'Le chat est ___ la table.', answer: 'sur', tags: ['sur'] };
    d.session.n = 1;
    PC.srs.record(wr, { correct: true, kind: 'ok' }, { attempt: 1 });
    ok(PC.srs.status('sur') !== 'mastered', 'escrita bien en una sola sesión → todavía no dominada');
    d.session.n = 2;
    PC.srs.record(Object.assign({}, wr, { id: 'x5' }), { correct: true, kind: 'ok' }, { attempt: 1 });
    eq(PC.srs.status('sur'), 'mastered', 'reconocida + escrita en 2 sesiones → dominada');
    PC.srs.record(Object.assign({}, wr, { id: 'x6', tags: ['sous'], answer: 'sous' }), { correct: false, kind: 'spelling', typed: 'sou', target: 'sous' }, { attempt: 1, runId: 'a' });
    ok(d.errors.x6 && d.errors.x6.open, 'el fallo queda pendiente de repaso');
    ok(d.spelling.some(function (s) { return s.wrote === 'sou'; }), 'se registra el error ortográfico');
    ok(PC.srs.weakness('sous') > PC.srs.weakness('sur'), 'lo fallado pesa más que lo dominado');
    PC.srs.record(Object.assign({}, wr, { id: 'x6', tags: ['sous'] }), { correct: true, kind: 'ok' }, { attempt: 1, runId: 'b' });
    eq(d.errors.x6.open, false, 'acertarlo después cierra el error');
    d.srs = {}; d.items = {}; d.errors = {}; d.spelling = []; d.session.n = 1;
  });

  /* ======================= Contenidos ======================= */
  function tagged(list, t) { return list.filter(function (x) { return (x.tags || []).indexOf(t) >= 0; }); }
  group('Contenidos: cantidades', function () {
    var P = PC.bank.preps, A = PC.bank.avoir;
    ok(P.length >= 80, 'preposiciones: ' + P.length + ' ejercicios (mín. 80)');
    ok(tagged(P, 'contraction').length >= 20, 'contracciones: ' + tagged(P, 'contraction').length + ' (mín. 20)');
    ok(A.length >= 60, 'avoir: ' + A.length + ' ejercicios (mín. 60)');
    ['expressions', 'a-a', 'ont-sont', 'villes', 'pays'].forEach(function (t) { eq(PC.content.notebook().concat(PC.exams.list.reduce(function (a, e) { return a.concat(e.list); }, [])).filter(function (x) { return (x.tags || []).indexOf(t) >= 0; }).length, 0, 'sin ejercicios fuera de temario: ' + t); });
    eq(PC.bank.sentences.length, 30, '30 de construir frases');
    eq(PC.bank.mixed.length, 30, '30 mixtos');
    PC.content.TOPICS.forEach(function (t) {
      [1, 2].forEach(function (l) { ok(t.bank.some(function (x) { return x.level === l; }), t.title + ': tiene nivel ' + l); });
    });
    eq(PC.grammar.list.length, 5, '5 fichas de gramática');
    PC.grammar.list.forEach(function (c) {
      eq(c.checks.length, 3, c.id + ': 3 preguntas «¿Lo has pillado?»');
      c.checks.forEach(function (q, i) { ok(q.options.indexOf(q.answer) >= 0, c.id + ': check ' + (i + 1) + ' tiene su respuesta entre las opciones'); });
      ok(c.practice.length >= 5, c.id + ': ' + c.practice.length + ' ejercicios de práctica');
    });
    eq(PC.exams.list.length, 5, '5 exámenes');
  });

  group('Contenidos: preposiciones y escenas', function () {
    eq(PC.lex.PREPS.length, 12, '12 preposiciones (sin au milieu de)');
    var nb = PC.content.notebook();
    PC.lex.PREPS.forEach(function (p) {
      ok(PC.art.hasScene(p.id), p.fr + ': tiene escena fija');
      var sentence = PC.norm.base(PC.lex.sceneSentence(p.id));
      ok(sentence.indexOf(PC.norm.base(p.fr.replace(/ de$/, ''))) >= 0, p.fr + ': la frase de la escena la contiene → ' + sentence);
      ok(/<svg[\s\S]*<\/svg>/.test(PC.art.scene(p.id)), p.fr + ': el dibujo se genera');
      var its = tagged(nb, p.id);
      ok(its.some(function (x) { return PC.srs.skillKind(x) === 'recog'; }), p.fr + ': ejercicio de reconocimiento');
      ok(its.some(function (x) { return PC.srs.skillKind(x) === 'spell'; }), p.fr + ': ejercicio de escritura');
    });
  });

  group('Contenidos: exámenes', function () {
    PC.exams.list.forEach(function (e) {
      eq(e.list.length, 20, e.title + ': 20 preguntas');
      PC.exams.ORDER.forEach(function (s) { ok(e.list.some(function (x) { return x.section === s; }), e.title + ': sección ' + PC.exams.SECTIONS[s].letter); });
      var firstAvoir = e.list.map(function (x) { return x.section; }).indexOf(PC.exams.PART2);
      ok(firstAvoir > 0 && e.list.slice(firstAvoir).every(function (x) { return ['avoir', 'expr', 'aa'].indexOf(x.section) >= 0; }), e.title + ': la segunda parte (avoir) va entera al final');
    });
  });

  function correctResponse(it) {
    switch (it.type) {
      case 'choice': case 'listen-choice': case 'truefalse': case 'scene-pick': return it.answer;
      case 'gap': case 'translate': return Array.isArray(it.answer) ? it.answer[0] : it.answer;
      case 'order': return PC.checker.chunksOf(it);
      case 'match': return { mistakes: 0 };
      default: return PC.checker.spellTarget(it);
    }
  }
  /** Texto que se presenta como correcto (para revisar la gramática). */
  function correctTexts(it) {
    var out = [];
    var ans = Array.isArray(it.answer) ? it.answer[0] : it.answer;
    if (it.type === 'gap' && it.prompt) out.push(it.prompt.replace(/_{2,}/, ans).replace(/\(.*?\)/g, ''));
    else if ((it.type === 'choice' || it.type === 'listen-choice') && it.prompt && /_{2,}/.test(it.prompt)) out.push(it.prompt.replace(/_{2,}/, ans));
    else if (it.type === 'choice' && !it.optEs && /\s/.test(ans)) out.push(ans);
    else if (it.type === 'truefalse' && it.answer === true) out.push(it.prompt);
    else if (it.type === 'order') out.push(it.answer);
    if (it.explain && !it.promptEs) out.push(String(it.explain).split(/[(=]/)[0]);
    return out;
  }
  var NEVER = /(^|[\s'’¿])(je (ai|a|as)|à le|à les|de le|de les|ne (a|ai|as|avons|avez|ont))(\s|$|[.,?!])/i;
  var FORM = { "j'": 'ai', je: 'ai', tu: 'as', il: 'a', elle: 'a', on: 'a', nous: 'avons', vous: 'avez', ils: 'ont', elles: 'ont' };
  var AVOIR_RE = /(^|[\s¿«])(j'|tu|il|elle|on|nous|vous|ils|elles) (n')?(ai|as|a|avons|avez|ont)(?=[\s.,?!»]|$)/gi;
  var AVOIR_RE2 = /(^|[\s¿«])(j')(n')?(ai|as|a|avons|avez|ont)(?=[\s.,?!»]|$)/gi;
  function avoirProblems(txt) {
    var bad = [], m, t = txt.replace(/[’]/g, "'");
    [AVOIR_RE, AVOIR_RE2].forEach(function (re) {
      re.lastIndex = 0;
      while ((m = re.exec(t))) { if (FORM[m[2].toLowerCase()] !== m[4].toLowerCase()) bad.push(m[0].trim()); }
    });
    return bad;
  }

  group('Contenidos: coherencia de cada ejercicio', function () {
    var all = PC.content.all();
    var ids = {};
    var problems = 0;
    function fail(msg) { ok(false, msg); problems++; }
    all.forEach(function (it) {
      if (ids[it.id]) fail('id repetido: ' + it.id);
      ids[it.id] = 1;
      if (!PC.renderers[it.type]) fail(it.id + ': tipo sin renderizador (' + it.type + ')');
      if (!it.explain && it.type !== 'match') fail(it.id + ': falta la explicación');
      if (it.type === 'choice' || it.type === 'listen-choice' || it.type === 'scene-pick') {
        if (it.options.indexOf(it.answer) < 0) fail(it.id + ': la respuesta no está entre las opciones');
        var uniq = {}; it.options.forEach(function (o) { uniq[PC.norm.base(o)] = (uniq[PC.norm.base(o)] || 0) + 1; });
        if (Object.keys(uniq).some(function (k) { return uniq[k] > 1; })) fail(it.id + ': opciones repetidas');
        var max = it.level >= 3 ? 4 : 3;
        if (it.options.length > max) fail(it.id + ': ' + it.options.length + ' opciones en nivel ' + it.level + ' (máx. ' + max + ')');
        if (it.type === 'scene-pick') it.options.forEach(function (o) { if (!PC.art.hasScene(o)) fail(it.id + ': escena inexistente ' + o); });
        it.options.forEach(function (o) {
          if (o !== it.answer && PC.checker.check(it, o).correct) fail(it.id + ': dos opciones correctas');
        });
      }
      if (it.type === 'gap' && (it.prompt.match(/_{2,}/g) || []).length !== 1) fail(it.id + ': el hueco debe aparecer una vez');
      if (it.type === 'listen-choice' && (!it.say || !it.fallbackPrompt)) fail(it.id + ': escuchar sin texto alternativo para cuando no hay voz');
      var res = PC.checker.check(it, correctResponse(it));
      if (!res.correct) fail(it.id + ': el corrector no acepta su propia respuesta (' + JSON.stringify(correctResponse(it)) + ')');
      correctTexts(it).forEach(function (txt) {
        if (NEVER.test(txt)) fail(it.id + ': texto correcto con una forma imposible → «' + txt + '»');
        var av = avoirProblems(txt);
        if (av.length) fail(it.id + ': avoir mal conjugado → ' + av.join(', ') + ' («' + txt + '»)');
      });
    });
    PC.grammar.list.forEach(function (c) {
      c.examples.forEach(function (e) {
        if (NEVER.test(e[0])) fail(c.id + ': ejemplo con forma imposible: ' + e[0]);
        var av = avoirProblems(e[0]); if (av.length) fail(c.id + ': ejemplo con avoir mal conjugado: ' + av.join(', '));
      });
      c.solved.forEach(function (x) { if (NEVER.test(x.a)) fail(c.id + ': solución con forma imposible: ' + x.a); });
    });
    ok(problems === 0, 'Revisados ' + all.length + ' ejercicios: ' + problems + ' problemas');
  });

  group('Contenidos: nivel 1 sin parejas que se confunden', function () {
    var PAIRS = [['sur', 'sous'], ['dans', 'devant'], ['au', 'aux'], ['du', 'des'], ['avons', 'avez']];
    var nb = PC.content.notebook();
    var problems = 0;
    nb.filter(function (x) { return x.level === 1 && x.options; }).forEach(function (it) {
      var opts = it.options.map(function (o) { return PC.norm.base(o); });
      PAIRS.forEach(function (p) {
        if (opts.indexOf(p[0]) >= 0 && opts.indexOf(p[1]) >= 0) { ok(false, it.id + ': nivel 1 con ' + p.join(' / ') + ' juntos'); problems++; }
      });
    });
    ok(problems === 0, 'Nivel 1 revisado: ' + problems + ' problemas');
  });

  group('Contenidos: privacidad', function () {
    var name = PC.settings.DEFAULTS.name;
    eq(name, '', 'el nombre por defecto está vacío (solo lo escribe la niña, si quiere)');
  });

  /* ======================= Informe ======================= */
  var out = document.getElementById('out');
  var fails = results.filter(function (x) { return !x; }).length;
  groups.forEach(function (g) {
    var f = g.items.filter(function (i) { return !i.pass; }).length;
    var sec = document.createElement('section');
    sec.innerHTML = '<h2 class="' + (f ? 'fail' : 'pass') + '">' + (f ? '✘ ' : '✔ ') + g.name + ' (' + (g.items.length - f) + '/' + g.items.length + ')</h2>';
    var ul = document.createElement('ul');
    g.items.forEach(function (i) {
      if (i.pass && !/Revisados|ejercicios distintos/.test(i.msg)) return;
      var li = document.createElement('li'); li.className = i.pass ? 'pass' : 'fail';
      li.textContent = (i.pass ? '✔ ' : '✘ ') + i.msg; ul.appendChild(li);
    });
    sec.appendChild(ul); out.appendChild(sec);
  });
  var sum = document.getElementById('summary');
  sum.textContent = (fails ? '✘ ' + fails + ' fallos de ' : '✔ Todo correcto: ') + results.length + ' comprobaciones';
  sum.className = fails ? 'fail' : 'pass';
  window.__TEST_RESULT = { total: results.length, fails: fails, failures: [].concat.apply([], groups.map(function (g) { return g.items.filter(function (i) { return !i.pass; }).map(function (i) { return g.name + ': ' + i.msg; }); })) };
})(window.PC);
