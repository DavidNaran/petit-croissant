/* checker.js — Corrección automática adaptada al francés.
   Devuelve: { correct, kind, msg, note, diff, points, typed, target }
   kind: 'ok' | 'spelling' (1-2 letras) | 'grammar' (forma de avoir, contracción, preposición,
         elisión, a/à) | 'comprehension' (otra palabra) | 'order' | 'empty'
   Reglas:
   - Mayúsculas, espacios de más, apóstrofo ' o ’ y guion de est-ce que: siempre tolerados.
   - Acento olvidado: se acepta con nota ("Se escribe à côté de")…
     …salvo si el acento cambia el significado (a / à, ou / où, la / là): error gramatical.
   - "je ai", "à le", "à les", "de le", "de les": error gramatical con el motivo.
   - Una falta leve de escritura NO se trata como no saber la respuesta. */
(function (PC) {
  'use strict';
  var N = PC.norm, D = PC.diff;
  var MEANING_ACCENT = ['a', 'à', 'ou', 'où', 'la', 'là'];
  var CONTRACTIONS = ['au', 'aux', 'du', 'des', 'à la', "à l'", 'de la', "de l'", 'en', 'à'];

  function arr(x) { return Array.isArray(x) ? x : [x]; }
  function known() {
    var k = {};
    PC.lex.AVOIR_FORMS.concat(PC.lex.ETRE_FORMS, CONTRACTIONS, ['a', 'on', 'ou', 'où', 'sous', 'sur', 'de', 'le', 'la', 'les'])
      .concat(PC.lex.PREPS.map(function (p) { return p.fr; }))
      .forEach(function (w) { k[N.base(w)] = 1; });
    return k;
  }
  var KNOWN = null;

  /** Patrones que nunca son correctos en francés. */
  var PATTERNS = [
    { re: /(^|\s)je (ai|a|as)(\s|$)/, rule: 'elision', fix: "j'ai", msg: "Delante de vocal, je se convierte en j': se escribe j'ai." },
    { re: /(^|\s)à le(\s|$)/, rule: 'contraction', fix: 'au', msg: 'à + le se convierte en au.' },
    { re: /(^|\s)à les(\s|$)/, rule: 'contraction', fix: 'aux', msg: 'à + les se convierte en aux.' },
    { re: /(^|\s)de le(\s|$)/, rule: 'contraction', fix: 'du', msg: 'de + le se convierte en du.' },
    { re: /(^|\s)de les(\s|$)/, rule: 'contraction', fix: 'des', msg: 'de + les se convierte en des.' },
    { re: /(^|\s)ne (a|ai|as|avons|avez|ont)(\s|$)/, rule: 'elision', fix: "n'", msg: "Delante de vocal, ne se convierte en n': je n'ai pas, nous n'avons pas." }
  ];
  function badPattern(t, main) {
    for (var i = 0; i < PATTERNS.length; i++) {
      var p = PATTERNS[i];
      if (p.re.test(t) && !p.re.test(main)) return p;
    }
    // "a le" sin acento solo cuenta como contracción olvidada si se esperaba au / aux
    if (/^(au|aux)( |$)/.test(main) && /^a les?( |$)/.test(t)) return t.indexOf('a les') === 0 ? PATTERNS[2] : PATTERNS[1];
    return null;
  }

  function spellingDiff(typed, target) {
    var u = N.letters(typed), c = N.letters(target);
    var ops = D.align(u, c);
    return { ops: ops, info: D.describe(ops), user: u, target: c };
  }

  /* ---------- Opciones, V/F, escena ---------- */
  function checkChoice(item, resp) {
    if (resp === null || resp === undefined) return { correct: false, kind: 'empty', points: 0 };
    if (resp === item.answer) return { correct: true, kind: 'ok', points: 1 };
    return { correct: false, kind: item.ck || (item.type === 'scene-pick' ? 'comprehension' : 'grammar'), points: 0 };
  }
  function checkTF(item, resp) {
    if (resp === null || resp === undefined) return { correct: false, kind: 'empty', points: 0 };
    if (resp === item.answer) return { correct: true, kind: 'ok', points: 1 };
    return { correct: false, kind: 'grammar', points: 0 };
  }

  /* ---------- Escribir (huecos, escribir, escuchar y escribir) ---------- */
  function checkText(item, resp) {
    var typed = String(resp === null || resp === undefined ? '' : resp);
    if (!N.letters(typed)) return { correct: false, kind: 'empty', points: 0 };
    if (!KNOWN) KNOWN = known();
    var t = N.base(typed);
    var raw = arr(item.answer).concat(item.accept || []);
    var targets = raw.map(N.base);
    var main = targets[0], shown = arr(item.answer)[0];
    if (targets.indexOf(t) >= 0) return { correct: true, kind: 'ok', points: 1 };

    // 1) Formas que nunca son correctas (je ai, à le, de les…)
    var bad = badPattern(t, main);
    if (bad) return { correct: false, kind: 'grammar', rule: bad.rule, msg: bad.msg, points: 0, typed: typed, target: shown };

    // 2) Solo cambia un acento
    var folded = targets.map(N.strip);
    var fi = folded.indexOf(N.strip(t));
    if (fi >= 0) {
      var strict = item.strictAccent || MEANING_ACCENT.indexOf(targets[fi]) >= 0;
      if (strict) return { correct: false, kind: 'grammar', rule: 'accent-meaning', points: 0, typed: typed, target: raw[fi] };
      return { correct: true, kind: 'ok', points: 1, note: 'accent', typed: typed, target: raw[fi] };
    }

    // 3) Le falta "de" (à côté → à côté de)
    if (/ de$/.test(main) && N.strip(t) === N.strip(main.replace(/ de$/, ''))) {
      return { correct: false, kind: 'grammar', rule: 'missing-de', msg: 'Casi: no olvides el «de» del final → ' + shown + '.', points: 0.5, typed: typed, target: shown };
    }

    // 4) Ha escrito otra forma conocida (otra persona de avoir, être, otra preposición o contracción)
    var inBank = (item.bank || []).map(N.base).indexOf(t) >= 0;
    if (KNOWN[t] || inBank) return { correct: false, kind: 'grammar', rule: 'other-form', points: 0, typed: typed, target: shown };

    // 5) Falta de escritura cerca de la respuesta
    var sd = spellingDiff(t, main);
    var dist = D.distance(N.letters(t), N.letters(main));
    if (dist <= D.threshold(N.letters(main).length)) {
      return { correct: false, kind: 'spelling', points: 0.5, diff: sd, typed: typed, target: shown, msg: sd.info.msg };
    }
    // 6) Otra cosa: todavía no lo recuerda
    return { correct: false, kind: 'comprehension', points: 0, typed: typed, target: shown, diff: N.letters(main).length <= 12 ? sd : null };
  }

  function checkTranslate(item, resp) {
    var typed = String(resp || '');
    if (!typed.trim()) return { correct: false, kind: 'empty', points: 0 };
    var t = N.esFold(typed);
    var accepted = arr(item.answer).map(N.esFold);
    if (accepted.indexOf(t) >= 0) return { correct: true, kind: 'ok', points: 1 };
    var close = accepted.filter(function (a) { return D.distance(t, a) <= (a.length <= 4 ? 1 : 2); })[0];
    if (close) return { correct: true, kind: 'ok', points: 1, note: 'spanish', target: arr(item.answer)[accepted.indexOf(close)], typed: typed };
    return { correct: false, kind: 'comprehension', points: 0, typed: typed, target: arr(item.answer)[0] };
  }

  function spellTarget(item) { return arr(item.answer)[0]; }

  function checkOrder(item, resp) {
    var s = Array.isArray(resp) ? resp.join(' ') : String(resp || '');
    if (!s.trim()) return { correct: false, kind: 'empty', points: 0 };
    var t = N.sentence(s);
    var targets = [item.answer].concat(item.accept || []).map(N.sentence);
    if (targets.indexOf(t) >= 0) return { correct: true, kind: 'ok', points: 1 };
    var chunks = Array.isArray(resp) ? resp.map(N.sentence) : t.split(' ');
    var right = chunksOf(item).map(N.sentence);
    var firstBad = 0;
    while (firstBad < chunks.length && chunks[firstBad] === right[firstBad]) firstBad++;
    return { correct: false, kind: 'order', points: 0, firstBad: firstBad, incomplete: chunks.length < right.length, typed: s, target: item.answer };
  }
  function chunksOf(item) { return item.chunks || item.answer.replace(/[.?!]$/, '').replace(/\s+\?$/, '').split(' '); }

  function check(item, resp) {
    switch (item.type) {
      case 'choice': case 'listen-choice': case 'scene-pick': return checkChoice(item, resp);
      case 'truefalse': return checkTF(item, resp);
      case 'gap': case 'write': case 'listen-write': return checkText(item, resp);
      case 'translate': return checkTranslate(item, resp);
      case 'order': return checkOrder(item, resp);
      case 'match': return { correct: !!(resp && resp.mistakes === 0), kind: resp && resp.mistakes === 0 ? 'ok' : 'comprehension', points: resp && resp.mistakes === 0 ? 1 : 0.5 };
      default: return { correct: false, kind: 'empty', points: 0 };
    }
  }

  PC.checker = { check: check, spellTarget: spellTarget, spellingDiff: spellingDiff, chunksOf: chunksOf };
})(window.PC);
