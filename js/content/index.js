/* content/index.js — Índice de contenidos, temas y etiquetas. */
(function (PC) {
  'use strict';
  var L = PC.lex;

  /* Calentamiento: preguntas muy fáciles (vocabulario con dibujo) para empezar con un acierto. */
  var WARM = [['chat', 'chien'], ['boite', 'lit'], ['maison', 'sac'], ['table', 'porte'], ['ecole', 'parc'], ['chien', 'chaise'], ['lit', 'fenetre'], ['sac', 'boulangerie']].map(function (r, i) {
    var a = L.noun(r[0]), b = L.noun(r[1]);
    return { id: 'w' + (i + 1), skill: 'warm', level: 1, type: 'choice', ck: 'comprehension', icon: a.emoji, instr: '¿Cómo se dice en francés? Elige.',
      prompt: a.emoji + ' = ' + a.es, options: [a.fr, b.fr], answer: a.fr, explain: a.es + ' = ' + a.fr + '.', hint: 'Mira el dibujo.', tags: ['vocab'] };
  });

  var TOPICS = [
    { id: 'preps', title: 'Prépositions', sub: 'sur, sous, au, du, en France…', icon: '📍', color: 'vocab', bank: PC.bank.preps },
    { id: 'avoir', title: 'Le verbe avoir', sub: "j'ai, a / à, ils ont…", icon: '🎵', color: 'grammar', bank: PC.bank.avoir },
    { id: 'sentence', title: 'Construir frases', sub: 'Toca las fichas en orden', icon: '🧱', color: 'practice', bank: PC.bank.sentences },
    { id: 'mixed', title: 'Mezcla de todo', sub: 'Parejas, escenas y frases', icon: '🎲', color: 'practice', bank: PC.bank.mixed }
  ];
  var LEVELS = [
    { n: 1, name: 'Aprendo', icon: '🌱' },
    { n: 2, name: 'Practico', icon: '🌿' },
    { n: 3, name: 'Domino', icon: '🌳' }
  ];
  /** Etiquetas → nombre legible y ficha de teoría a la que remiten. */
  var GRAMMAR_TAGS = {};
  L.PREPS.forEach(function (p) { GRAMMAR_TAGS[p.id] = { label: p.fr, card: 'prepositions', prep: true }; });
  [['contraction', 'Contracciones (au, du…)', 'contractions'], ['villes', 'Ciudades (à)', 'villes'], ['pays', 'Países (en, au, aux)', 'villes'],
   ['avoir', 'Avoir: conjugación', 'avoir'], ['negation', 'Negación', 'negation'], ['questions', 'Preguntas', 'questions'],
   ['expressions', 'Expresiones con avoir', 'expressions'], ['il-y-a', 'Il y a', 'il-y-a'], ['a-a', 'a / à', 'a-a'], ['ont-sont', 'ils ont / ils sont', 'ont-sont'],
   ['order', 'Orden de las palabras', null]].forEach(function (r) { GRAMMAR_TAGS[r[0]] = { label: r[1], card: r[2] }; });

  var byId = {};
  function index(list) { list.forEach(function (it) { byId[it.id] = it; }); }
  TOPICS.forEach(function (t) { index(t.bank); });
  index(WARM);
  PC.grammar.list.forEach(function (c) { index(c.practice); });
  PC.exams.list.forEach(function (e) { index(e.list); });

  /* Idioma de enunciados y opciones (para la voz y el atributo lang). */
  var FR_CUE = /(^|\s)(j'|je|tu|il|elle|on|nous|vous|ils|elles|le|la|les|un|une|est|ai|a|au|du|des|de|dans|sur|sous)(\s|$)/i;
  Object.keys(byId).forEach(function (k) {
    var it = byId[k];
    if (it.skill === 'warm') { it.promptEs = true; return; }
    if (it.type === 'match') return; // rightEs se indica en el propio ejercicio
    if (!it.prompt || !it.options) return;
    if (/^¿Qué significa/.test(it.prompt)) { it.optEs = true; return; }
    if (/=\s*$/.test(it.prompt)) {
      var a = String(it.answer);
      var ansFr = FR_CUE.test(a) && !/[¿¡ñáíóú]|(Tengo|Tiene|Tienes|Ella|Ellos|tener|hay)/i.test(a);
      if (ansFr) it.promptEs = true; else it.optEs = true;
    }
    if (/^(Tengo|No |Hay|Mi |Ellos|Elige)/.test(it.prompt)) it.promptEs = true;
  });

  PC.content = {
    TOPICS: TOPICS,
    LEVELS: LEVELS,
    GRAMMAR_TAGS: GRAMMAR_TAGS,
    WARM: WARM,
    topic: function (id) { return TOPICS.filter(function (t) { return t.id === id; })[0]; },
    item: function (id) { return byId[id]; },
    register: function (it) { if (it && it.id && !byId[it.id]) byId[it.id] = it; },
    notebook: function () { var all = []; TOPICS.forEach(function (t) { all = all.concat(t.bank); }); return all; },
    all: function () { return Object.keys(byId).map(function (k) { return byId[k]; }); }
  };
})(window.PC);
