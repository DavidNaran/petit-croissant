/* renderers.js — Un renderizador por tipo de ejercicio.
   Contrato: PC.renderers[type](item, el, ctx) → {
     get(): respuesta | null, lock(), retry(), showResult(res), showSolution(), focus()
   }
   ctx.changed(): la respuesta ha cambiado · ctx.submit(): pulsar Intro
   Todo se hace tocando (sin arrastrar). Disposición fija: instrucción arriba, tarea en el centro. */
(function (PC) {
  'use strict';
  var h = PC.h;

  var INSTR = {
    'choice': 'Elige la respuesta correcta.',
    'truefalse': '¿La frase está bien escrita?',
    'gap': 'Escribe lo que falta.',
    'translate': '¿Qué significa en español? Escríbelo.',
    'listen-choice': 'Escucha y elige lo que oyes.',
    'order': 'Toca las fichas en orden para formar la frase.',
    'match': 'Une cada pareja: toca una de cada lado.',
    'scene-pick': 'Lee la frase y toca el dibujo que le corresponde.'
  };
  function instruction(item) {
    if (item.instr) return item.instr;
    if (item.type === 'choice' && item.scene) return '¿Dónde está el gato? Elige.';
    if (item.type === 'gap' && item.scene) return 'Mira el dibujo y escribe dónde está.';
    if (item.type === 'gap' && item.bank) return 'Escribe lo que falta. Puedes tocar una palabra de abajo.';
    return INSTR[item.type] || '';
  }
  function isSpanish(text) { return /^[¿¡]/.test(text) || /=\s*$/.test(text) || /^(Elige|Escribe|Toca|Mira|Lee)\b/.test(text); }
  function speakable(text) { return String(text).replace(/_{2,}/g, ' … ').replace(/\(.*?\)/g, ' ').replace(/[=→]/g, ' '); }

  /** Frase con huecos ___ resaltados + botón de audio (en francés o en español). */
  function promptLine(text, forceEs) {
    if (!text) return null;
    var es = forceEs || isSpanish(text);
    var span = h('span', { class: 'fr-text', lang: es ? 'es' : 'fr' });
    String(text).split(/(_{2,})/).forEach(function (part) {
      if (/^_{2,}$/.test(part)) span.appendChild(h('span', { class: 'gap-mark', 'aria-label': 'hueco' }, ' '));
      else span.appendChild(document.createTextNode(part));
    });
    return h('div', { class: 'prompt' }, PC.speech.button(speakable(text), { lang: es ? 'es' : 'fr' }), es ? null : PC.speech.button(speakable(text), { slow: true }), span);
  }
  function scenePic(id) { return id && PC.art.hasScene(id) ? h('div', { class: 'scene-pic', html: PC.art.scene(id) }) : null; }
  function emojiPic(e) { return e ? h('div', { class: 'emoji-pic', 'aria-hidden': 'true' }, e) : null; }

  /** Teclas de acentos: el teclado de la tablet los esconde (mantener pulsado). */
  function accentKeys(inp, ctx) {
    var row = h('div', { class: 'accent-keys', 'aria-label': 'Letras con acento' });
    ['à', 'é', 'è', 'ê', 'ç', "'"].forEach(function (c) {
      row.appendChild(h('button', { type: 'button', class: 'key-btn', lang: 'fr', 'aria-label': 'Escribir ' + c, onclick: function () {
        if (inp.disabled) return;
        var s = inp.selectionStart != null ? inp.selectionStart : inp.value.length, e = inp.selectionEnd != null ? inp.selectionEnd : s;
        inp.value = inp.value.slice(0, s) + c + inp.value.slice(e);
        try { inp.setSelectionRange(s + 1, s + 1); } catch (er) {}
        ctx.changed();
      } }, c));
    });
    return row;
  }
  function input(ctx, label) {
    var inp = h('input', { class: 'answer-input', type: 'text', lang: 'fr', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': label || 'Tu respuesta', inputmode: 'text', enterkeyhint: 'done' });
    inp.addEventListener('input', function () { ctx.changed(); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ctx.submit(); } });
    return inp;
  }
  function noVoice() { return !PC.speech.supported || !PC.speech.canSpeakFrench(); }
  function touch() { return 'ontouchstart' in window; }

  /* ---------- Opción múltiple (también escuchar y elegir) ---------- */
  function choice(item, el, ctx) {
    var selected = null, buttons = [];
    if (item.type === 'listen-choice') {
      if (noVoice()) {
        el.appendChild(h('p', { class: 'fallback-note' }, '🔇 No hay voz en francés en este dispositivo: lee el significado y elige.'));
        el.appendChild(promptLine('Significa: «' + item.fallbackPrompt + '»', true));
      } else {
        el.appendChild(h('div', { class: 'listen-big' }, PC.speech.button(item.say, { label: 'Escuchar' }), PC.speech.button(item.say, { slow: true }), h('span', { class: 'small muted' }, 'Puedes escucharlo todas las veces que quieras.')));
        setTimeout(function () { PC.speech.say(item.say); }, 350);
      }
    } else {
      if (item.scene) el.appendChild(scenePic(item.scene));
      if (item.icon) el.appendChild(emojiPic(item.icon));
      if (item.prompt) el.appendChild(promptLine(item.prompt, item.promptEs));
    }
    var opts = PC.shuffle(item.options);
    var short = opts.every(function (o) { return String(o).length <= 16; });
    var group = h('div', { class: 'options' + (short && opts.length <= 4 ? ' two' : ''), role: 'radiogroup', 'aria-label': 'Opciones' });
    opts.forEach(function (o) {
      var es = !!item.optEs;
      var b = h('button', { type: 'button', class: 'opt', role: 'radio', 'aria-checked': 'false', 'data-value': o },
        h('span', { class: 'opt-mark', 'aria-hidden': 'true' }), h('span', { lang: es ? 'es' : 'fr' }, o));
      b.addEventListener('click', function () {
        if (b.disabled) return;
        selected = o;
        buttons.forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
        if (!es && PC.settings.get().speakOptions) PC.speech.say(o);
        ctx.changed();
      });
      buttons.push(b); group.appendChild(b);
    });
    el.appendChild(group);
    return {
      get: function () { return selected; },
      lock: function () { buttons.forEach(function (b) { b.disabled = true; }); },
      retry: function () {
        selected = null;
        buttons.forEach(function (b) { b.setAttribute('aria-checked', 'false'); if (!b.classList.contains('is-wrong')) b.disabled = false; });
      },
      showResult: function (res) {
        buttons.forEach(function (b) {
          if (b.getAttribute('data-value') !== selected) return;
          b.classList.add(res.correct ? 'is-correct' : 'is-wrong');
          b.setAttribute('aria-label', b.textContent + (res.correct ? ' — correcta' : ' — no es correcta'));
        });
      },
      showSolution: function () { buttons.forEach(function (b) { if (b.getAttribute('data-value') === item.answer) b.classList.add('is-correct'); b.disabled = true; }); },
      focus: function () { if (buttons[0] && !touch()) buttons[0].focus(); }
    };
  }

  /* ---------- Lee la frase y toca la escena correcta ---------- */
  function scenePick(item, el, ctx) {
    el.appendChild(promptLine(item.prompt));
    var selected = null, buttons = [];
    var group = h('div', { class: 'options scenes', role: 'radiogroup', 'aria-label': 'Dibujos' });
    PC.shuffle(item.options).forEach(function (id, i) {
      var b = h('button', { type: 'button', class: 'opt pic', role: 'radio', 'aria-checked': 'false', 'aria-label': 'Dibujo ' + (i + 1), 'data-value': id },
        h('span', { class: 'opt-mark', 'aria-hidden': 'true' }), h('span', { class: 'scene-mini', html: PC.art.scene(id).replace('role="img"', 'aria-hidden="true"') }));
      b.addEventListener('click', function () {
        if (b.disabled) return;
        selected = id;
        buttons.forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
        ctx.changed();
      });
      buttons.push(b); group.appendChild(b);
    });
    el.appendChild(group);
    return {
      get: function () { return selected; },
      lock: function () { buttons.forEach(function (b) { b.disabled = true; }); },
      retry: function () { selected = null; buttons.forEach(function (b) { b.setAttribute('aria-checked', 'false'); if (!b.classList.contains('is-wrong')) b.disabled = false; }); },
      showResult: function (res) { buttons.forEach(function (b) { if (b.getAttribute('data-value') === selected) b.classList.add(res.correct ? 'is-correct' : 'is-wrong'); }); },
      showSolution: function () { buttons.forEach(function (b) { if (b.getAttribute('data-value') === item.answer) b.classList.add('is-correct'); b.disabled = true; }); },
      focus: function () {}
    };
  }

  /* ---------- ¿Está bien escrita? ---------- */
  function truefalse(item, el, ctx) {
    el.appendChild(promptLine(item.prompt, item.promptEs));
    var selected = null, buttons = [];
    var group = h('div', { class: 'options two', role: 'radiogroup', 'aria-label': 'Opciones' });
    [[true, '✔ Está bien'], [false, '✘ Tiene un error']].forEach(function (p) {
      var b = h('button', { type: 'button', class: 'opt', role: 'radio', 'aria-checked': 'false' }, h('span', { class: 'opt-mark', 'aria-hidden': 'true' }), p[1]);
      b._v = p[0];
      b.addEventListener('click', function () {
        if (b.disabled) return;
        selected = p[0];
        buttons.forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
        ctx.changed();
      });
      buttons.push(b); group.appendChild(b);
    });
    el.appendChild(group);
    return {
      get: function () { return selected; },
      lock: function () { buttons.forEach(function (b) { b.disabled = true; }); },
      retry: function () { selected = null; buttons.forEach(function (b) { b.setAttribute('aria-checked', 'false'); if (!b.classList.contains('is-wrong')) b.disabled = false; }); },
      showResult: function (res) { buttons.forEach(function (b) { if (b._v === selected) b.classList.add(res.correct ? 'is-correct' : 'is-wrong'); }); },
      showSolution: function () { buttons.forEach(function (b) { if (b._v === item.answer) b.classList.add('is-correct'); b.disabled = true; }); },
      focus: function () {}
    };
  }

  /* ---------- Escribir (hueco) ---------- */
  function gap(item, el, ctx) {
    if (item.scene) el.appendChild(scenePic(item.scene));
    el.appendChild(promptLine(item.prompt));
    var inp = input(ctx, 'Lo que falta');
    el.appendChild(inp);
    el.appendChild(accentKeys(inp, ctx));
    if (item.bank) {
      var bank = h('div', { class: 'word-bank' }, h('span', { class: 'lbl' }, 'Toca para escribir:'));
      PC.shuffle(item.bank).forEach(function (w) {
        bank.appendChild(h('button', { type: 'button', class: 'chip', lang: 'fr', onclick: function () { if (inp.disabled) return; inp.value = w; ctx.changed(); } }, w));
      });
      el.appendChild(bank);
    }
    return {
      get: function () { return inp.value; },
      lock: function () { inp.disabled = true; },
      retry: function () { inp.disabled = false; inp.value = ''; ctx.changed(); if (!touch()) inp.focus(); },
      showResult: function () {}, showSolution: function () { inp.disabled = true; },
      focus: function () { if (!touch()) inp.focus(); }
    };
  }

  /* ---------- Fichas que se tocan para colocar ---------- */
  function tileBuilder(el, ctx, tokens, opts) {
    var placed = [];
    var zone = h('div', { class: 'build-zone empty', 'data-placeholder': opts.placeholder, 'aria-label': 'Tu respuesta', 'aria-live': 'polite' });
    var tray = h('div', { class: 'tiles', 'aria-label': 'Fichas disponibles' });
    var locked = false;
    var tiles = tokens.map(function (t, i) {
      var b = h('button', { type: 'button', class: 'tile-btn', lang: 'fr' }, t);
      b.addEventListener('click', function () {
        if (locked || b.classList.contains('used')) return;
        b.classList.add('used');
        placed.push(i);
        if (PC.settings.get().speakOptions) PC.speech.say(t);
        draw(); ctx.changed();
      });
      tray.appendChild(b);
      return b;
    });
    function draw() {
      PC.clear(zone);
      zone.classList.toggle('empty', placed.length === 0);
      placed.forEach(function (idx, pos) {
        var b = h('button', { type: 'button', class: 'tile-btn placed', 'aria-label': tokens[idx] + ' (toca para quitar)', lang: 'fr' }, tokens[idx]);
        b.addEventListener('click', function () {
          if (locked) return;
          placed.splice(pos, 1);
          tiles[idx].classList.remove('used');
          draw(); ctx.changed();
        });
        zone.appendChild(b);
      });
      if (opts.endPunct) zone.appendChild(h('span', { class: 'end-punct' }, opts.endPunct));
    }
    draw();
    el.appendChild(zone);
    el.appendChild(tray);
    el.appendChild(h('div', { class: 'btn-row' },
      h('button', { type: 'button', class: 'btn secondary small', onclick: function () { if (locked) return; placed = []; tiles.forEach(function (t) { t.classList.remove('used'); }); draw(); ctx.changed(); } }, '↺ Quitar todas')));
    return {
      value: function () { return placed.map(function (i) { return tokens[i]; }); },
      lock: function () { locked = true; },
      reset: function () { locked = false; placed = []; tiles.forEach(function (t) { t.classList.remove('used'); }); draw(); },
      setAll: function (list) { placed = list; tiles.forEach(function (t, i) { t.classList.toggle('used', list.indexOf(i) >= 0); }); draw(); }
    };
  }

  function order(item, el, ctx) {
    var words = PC.checker.chunksOf(item);
    var shuffled = PC.shuffleDifferent(words);
    var tb = tileBuilder(el, ctx, shuffled, { placeholder: 'Toca las fichas de abajo en orden…', endPunct: item.punct || '.' });
    return {
      get: function () { var v = tb.value(); return v.length ? v : null; },
      lock: tb.lock,
      retry: function () { tb.reset(); ctx.changed(); },
      showResult: function () {},
      showSolution: function () {
        var used = [], idx = words.map(function (w) { var i = shuffled.findIndex(function (s, k) { return s === w && used.indexOf(k) < 0; }); used.push(i); return i; });
        tb.setAll(idx); tb.lock();
      },
      focus: function () {}
    };
  }

  /* ---------- Unir parejas (se corrige sola) ---------- */
  function match(item, el, ctx) {
    var pairs = item.pairs;
    var left = PC.shuffle(pairs.map(function (p, i) { return { i: i, t: p[0] }; }));
    var right = PC.shuffle(pairs.map(function (p, i) { return { i: i, t: p[1] }; }));
    var selL = null, selR = null, done = 0, mistakes = 0, locked = false;
    var colL = h('div', { class: 'match-col' }), colR = h('div', { class: 'match-col' });
    function mk(x, side) {
      var b = h('button', { type: 'button', class: 'match-item', 'aria-pressed': 'false', lang: side === 'L' || !item.rightEs ? 'fr' : 'es' }, x.t);
      b._i = x.i;
      b.addEventListener('click', function () {
        if (locked || b.classList.contains('done')) return;
        if (side === 'L') { if (selL) selL.setAttribute('aria-pressed', 'false'); selL = b; } else { if (selR) selR.setAttribute('aria-pressed', 'false'); selR = b; }
        b.setAttribute('aria-pressed', 'true');
        if (side === 'L' && item.speakLeft) PC.speech.say(x.t);
        if (selL && selR) {
          if (selL._i === selR._i) {
            [selL, selR].forEach(function (z) { z.classList.add('done'); z.setAttribute('aria-pressed', 'false'); z.disabled = true; });
            done++;
            if (done === pairs.length) ctx.done({ mistakes: mistakes });
          } else {
            mistakes++;
            [selL, selR].forEach(function (z) { z.classList.add('nope'); z.setAttribute('aria-pressed', 'false'); (function (q) { setTimeout(function () { q.classList.remove('nope'); }, 450); })(z); });
            PC.ui.toast('Esas dos no son pareja. Prueba otra vez.', 1800);
          }
          selL = selR = null;
        }
      });
      return b;
    }
    left.forEach(function (x) { colL.appendChild(mk(x, 'L')); });
    right.forEach(function (x) { colR.appendChild(mk(x, 'R')); });
    el.appendChild(h('div', { class: 'match' }, colL, colR));
    return {
      selfChecking: true,
      get: function () { return done === pairs.length ? { mistakes: mistakes } : null; },
      lock: function () { locked = true; }, retry: function () {}, showResult: function () {}, showSolution: function () {}, focus: function () {}
    };
  }

  PC.renderers = {
    'choice': choice, 'listen-choice': choice, 'truefalse': truefalse, 'gap': gap,
    'order': order, 'match': match, 'scene-pick': scenePick
  };
  PC.exerciseInstruction = instruction;
  PC.promptLine = promptLine;
})(window.PC);
