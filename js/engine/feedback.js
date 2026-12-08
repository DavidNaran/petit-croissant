/* feedback.js — Mensajes de corrección: breves (1-2 frases), amables y con el motivo.
   Nunca solo color: cada estado lleva icono y texto. La explicación larga, solo en "¿Por qué?". */
(function (PC) {
  'use strict';
  var h = PC.h;
  var KIND_LABEL = { spelling: '✏️ Ortografía', grammar: '🧩 Gramática', comprehension: '💭 Significado', order: '🧱 Orden' };
  var OK = ['¡Bien hecho!', '¡Correcto!', '¡Eso es!', '¡Muy bien!', '¡Perfecto!', 'Exacto.'];
  var RETRY = ['Todavía no. Mira la pista y prueba otra vez.', 'Esta no es. Tienes otro intento.', 'Casi. Vuelve a mirarlo con calma.'];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  var SUBJ_OF = { ai: "je (j')", as: 'tu', a: 'il / elle / on', avons: 'nous', avez: 'vous', ont: 'ils / elles' };
  var CONTR = {
    'au': 'El sustantivo es masculino (le …): à + le = au.',
    'à la': 'Es femenino (la …): à la, sin contracción.',
    "à l'": "Empieza por vocal o h muda: à l'.",
    'aux': 'Es plural (les …): à + les = aux.',
    'du': 'El sustantivo es masculino (le …): de + le = du.',
    'de la': 'Es femenino (la …): de la, sin contracción.',
    "de l'": "Empieza por vocal o h muda: de l'.",
    'des': 'Es plural (les …): de + les = des.'
  };

  function has(item, tag) { return (item.tags || []).indexOf(tag) >= 0; }

  function grammarReason(item, resp, res) {
    if (item.why && resp !== null && resp !== undefined && item.why[resp]) return item.why[resp];
    if (res && res.msg) return res.msg;
    if (item.type === 'truefalse') return resp === true ? 'Fíjate bien: esta frase tiene un error.' : 'Esta frase está bien. Léela otra vez despacio.';
    var N = PC.norm;
    var a = N.base(answerText(item)), r = N.base(resp || '');
    if (res && res.rule === 'accent-meaning' || (a === 'a' && r === 'à') || (a === 'à' && r === 'a')) {
      if (a === 'a') return 'Aquí es el verbo avoir (tiene). Truco: si puedes cambiarlo por «avait», es a sin acento.';
      if (a === 'à') return 'Aquí no es el verbo tener: es «a / en» (lugar). No se puede cambiar por «avait» → à, con acento.';
      if (a === 'où') return 'où con acento = dónde. ou sin acento = o.';
      if (a === 'ou') return 'ou sin acento = o. où con acento = dónde.';
      return 'Aquí el acento cambia el significado.';
    }
    if (a === 'ont' && r === 'sont') return 'ils ont = tienen (avoir), suena con z: «il-z-on». ils sont = son / están (être), suena con s.';
    if (a === 'sont' && r === 'ont') return 'ils sont = son / están (être), suena con s. ils ont = tienen.';
    if (a === 'ont' && r === 'on') return 'on es un pronombre. El verbo tener con ils / elles es ont, con t al final.';
    if (SUBJ_OF[a] && SUBJ_OF[r]) return '«' + r + '» va con ' + SUBJ_OF[r] + '. Aquí el sujeto es ' + SUBJ_OF[a] + ' → ' + a + '.';
    if (PC.lex.ETRE_FORMS.indexOf(r) >= 0 && SUBJ_OF[a]) return '«' + r + '» es del verbo être (ser / estar). Aquí hace falta avoir (tener) → ' + a + '.';
    if (has(item, 'pays') || has(item, 'villes')) {
      if (a === 'en') return 'Los países femeninos (la France, l\'Espagne) llevan en.';
      if (a === 'au') return 'Los países masculinos (le Portugal, le Canada) llevan au.';
      if (a === 'aux') return 'Los países en plural (les États-Unis) llevan aux.';
      if (a === 'à') return 'Con las ciudades se usa siempre à: à Paris, à Madrid.';
    }
    if (CONTR[a]) return CONTR[a];
    var p = PC.lex.PREPS.filter(function (x) { return N.base(x.fr) === a; })[0];
    if (p) return 'Mira el dibujo: el gato está ' + p.es + ' → ' + p.fr + '.';
    return 'Revisa la frase con calma. Puedes pedir una pista 💡';
  }

  function reason(item, resp, res) {
    switch (res.kind) {
      case 'empty': return 'Primero elige o escribe una respuesta.';
      case 'spelling': return res.msg || (res.diff && res.diff.info.msg) || 'Revisa cómo se escribe.';
      case 'order':
        if (res.incomplete) return 'Te faltan fichas por colocar.';
        return 'Las fichas están bien, pero el orden no. Revisa a partir de la ficha n.º ' + (res.firstBad + 1) + '.';
      case 'comprehension':
        if (item.type === 'scene-pick') return 'Ese dibujo muestra otra posición. Lee la frase otra vez.';
        if (item.type === 'listen-choice') return 'Escúchalo otra vez, despacio 🐢.';
        if (item.type === 'write' || item.type === 'listen-write' || item.type === 'gap') return 'Todavía no lo recuerdas: mira la pista y vuelve a intentarlo.';
        return 'Eso significa otra cosa. Mira bien el dibujo o la frase.';
      default: return grammarReason(item, resp, res);
    }
  }

  /** Letras de la respuesta y de la forma correcta, marcadas (no solo con color). */
  function diffView(diff) {
    if (!diff) return null;
    var userRow = h('div', { class: 'diff-word', 'aria-label': 'Tu respuesta: ' + diff.user.toUpperCase() });
    var rightRow = h('div', { class: 'diff-word', 'aria-label': 'Correcta: ' + diff.target.toUpperCase() });
    diff.ops.forEach(function (o) {
      if (o.op === 'eq') { userRow.appendChild(h('span', { class: 'dl ok' }, o.u)); rightRow.appendChild(h('span', { class: 'dl ok' }, o.c)); }
      else if (o.op === 'sub') { userRow.appendChild(h('span', { class: 'dl sub', title: 'letra cambiada' }, o.u)); rightRow.appendChild(h('span', { class: 'dl miss', title: 'letra correcta' }, o.c)); }
      else if (o.op === 'miss') { userRow.appendChild(h('span', { class: 'dl gap', title: 'falta una letra' }, '_')); rightRow.appendChild(h('span', { class: 'dl miss', title: 'esta letra faltaba' }, o.c)); }
      else if (o.op === 'extra') { userRow.appendChild(h('span', { class: 'dl extra', title: 'esta letra sobra' }, o.u)); }
    });
    return h('div', null,
      h('div', { class: 'diff', lang: 'fr' },
        h('span', { class: 'lbl', lang: 'es' }, 'Tu respuesta:'), userRow,
        h('span', { class: 'lbl', lang: 'es' }, 'Correcta:'), rightRow),
      h('div', { class: 'diff-legend' }, 'Ondulado = letra cambiada · Tachado = sobra · _ = falta · Recuadro = letra correcta'));
  }

  function answerText(item) {
    if (item.type === 'truefalse') return item.answer ? 'Está bien ✔' : 'Tiene un error ✘';
    if (item.type === 'scene-pick') return PC.art.sceneLabel(item.answer);
    if (Array.isArray(item.answer)) return item.answer[0];
    return item.answer;
  }

  function whyButton(text) {
    if (!text) return null;
    var box = h('p', { class: 'fb-explain', hidden: true }, text);
    var b = h('button', { type: 'button', class: 'btn ghost small', onclick: function () { box.hidden = false; b.remove(); } }, '❓ ¿Por qué?');
    return h('div', null, b, box);
  }

  /** state: 'ok' | 'retry' | 'solution' */
  function render(item, resp, res, state, attempt) {
    var box = h('div', { class: 'feedback ' + state, role: 'status', 'aria-live': 'polite' });
    if (state === 'ok') {
      box.appendChild(h('div', { class: 'fb-title' }, '✅ ', attempt > 1 ? '¡Bien! Lo has corregido tú 💪' : pick(OK)));
      if (res.note === 'accent') box.appendChild(h('p', null, 'Solo un detalle: se escribe ', h('b', { lang: 'fr' }, res.target), ' (con acento).'));
      if (res.note === 'spanish') box.appendChild(h('p', null, 'Se escribe así: ', h('b', null, res.target)));
      box.appendChild(whyButton(item.explain));
    } else if (state === 'retry') {
      box.appendChild(h('div', { class: 'fb-title' }, '🔁 ', res.kind === 'spelling' ? 'Lo sabes: solo hay que revisar las letras.' : pick(RETRY)));
      if (KIND_LABEL[res.kind]) box.appendChild(h('span', { class: 'fb-kind' }, KIND_LABEL[res.kind]));
      box.appendChild(h('p', { class: 'fb-explain' }, reason(item, resp, res)));
      if (res.diff && res.kind === 'spelling') box.appendChild(diffView(res.diff));
    } else {
      box.appendChild(h('div', { class: 'fb-title' }, '💡 Vamos a verlo'));
      if (KIND_LABEL[res.kind]) box.appendChild(h('span', { class: 'fb-kind' }, KIND_LABEL[res.kind]));
      box.appendChild(h('p', null, 'La respuesta correcta es: ', h('b', { lang: 'fr' }, answerText(item))));
      if (res.diff && res.kind === 'spelling') box.appendChild(diffView(res.diff));
      if (item.explain) box.appendChild(h('p', { class: 'fb-explain' }, item.explain));
      box.appendChild(h('p', { class: 'small muted' }, 'Este ejercicio volverá a salir más adelante.'));
    }
    return box;
  }

  PC.feedback = { render: render, reason: reason, diffView: diffView, answerText: answerText, KIND_LABEL: KIND_LABEL };
})(window.PC);
