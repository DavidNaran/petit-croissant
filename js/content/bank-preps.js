/* bank-preps.js — Cuaderno: prepositions de lieu y contracciones (du/de la/de l'/des, au/à la/à l'/aux) (≈80).
   Nivel 1 Aprendo: elegir (2-3 opciones), sin pares que se parecen a la vista (sur/sous, dans/devant, au/aux, du/des).
   Nivel 2 Practico: escribir con banco de palabras; ya se comparan sur/sous.
   Nivel 3 Domino: escribir sin ayuda; hasta 4 opciones. */
(function (PC) {
  'use strict';
  var L = PC.lex;
  var items = [];
  var n = 0;
  function add(o) { n++; o.id = 'p' + String(n).padStart(2, '0'); o.skill = 'preps'; items.push(o); }

  /** Frase de la escena con hueco en la preposición: "Le chat est ___ la table." */
  function scenePrompt(id) {
    var p = L.prep(id), s = L.sceneSentence(id);
    var head = p.de ? p.fr.replace(/ de$/, '') : p.fr;
    var out = s.replace(head + ' ', '___ ');
    if (p.de) out = out.replace('___ de ', '___ ').replace('___ du ', '___ le ').replace("___ de l'", "___ l'");
    return out;
  }
  function sceneExplain(id) { return L.sceneSentence(id) + ' → ' + PC.art.sceneLabel(id).toLowerCase() + '.'; }

  /* ---------- Nivel 1 · ¿Dónde está? (escena + elegir) ---------- */
  var L1D = { sur: ['dans', 'entre'], sous: ['à côté de', 'derrière'], dans: ['sur', 'entre'], devant: ['sous', 'loin de'],
    derriere: ['sur', 'à côté de'], entre: ['sous', 'dans'], 'a-cote': ['sous', 'entre'], pres: ['sur', 'dans'],
    loin: ['sous', 'entre'], 'en-face': ['sous', 'dans'], gauche: ['sous', 'dans'], droite: ['sur', 'entre'] };
  L.PREPS.forEach(function (p) {
    add({ level: 1, type: 'choice', scene: p.id, instr: '¿Dónde está el gato? Elige.', prompt: scenePrompt(p.id), options: [p.fr].concat(L1D[p.id]), answer: p.fr,
      explain: sceneExplain(p.id), hint: p.fr + ' = ' + p.es + '. Mira el dibujo.', tags: [p.id, 'lieu'] });
  });

  /* ---------- Nivel 1 · Lee y toca la escena (3 dibujos) ---------- */
  [['sur', ['dans', 'entre']], ['sous', ['a-cote', 'loin']], ['dans', ['sur', 'gauche']], ['entre', ['dans', 'pres']], ['a-cote', ['sous', 'loin']], ['loin', ['dans', 'sur']]].forEach(function (r) {
    add({ level: 1, type: 'scene-pick', prompt: L.sceneSentence(r[0]), options: [r[0]].concat(r[1]), answer: r[0],
      explain: sceneExplain(r[0]), hint: L.prep(r[0]).fr + ' = ' + L.prep(r[0]).es + '.', tags: [r[0], 'lieu'] });
  });

  /* ---------- Nivel 1 · Significado ---------- */
  [['sous', ['al lado de', 'lejos de']], ['derriere', ['encima de', 'entre']], ['pres', ['debajo de', 'dentro de']], ['en-face', ['debajo de', 'encima de']], ['loin', ['debajo de', 'dentro de']]].forEach(function (r) {
    var p = L.prep(r[0]);
    add({ level: 1, type: 'choice', ck: 'comprehension', prompt: '¿Qué significa «' + p.fr + '»?', options: [p.es].concat(r[1]), answer: p.es,
      explain: p.fr + ' = ' + p.es + '.', hint: 'Piensa en su dibujo.', tags: [p.id, 'lieu'] });
  });

  /* ---------- Nivel 1 · Contracciones (2 opciones, sin du/des ni au/aux juntos) ---------- */
  [['a-cote', 'lit', ['du', 'de la']], ['pres', 'fenetre', ['de la', 'du']], ['loin', 'parc', ['du', 'de la']], ['a-cote', 'porte', ['de la', 'du']]].forEach(function (r) {
    var p = L.prep(r[0]), nn = L.noun(r[1]);
    var head = p.fr.replace(/ de$/, '');
    var art = L.deArt(nn);
    add({ level: 1, type: 'choice', prompt: 'Le sac est ' + head + ' ___ ' + nn.word + '. (' + nn.fr + ')', options: r[2], answer: art,
      explain: 'Le sac est ' + L.place(p, nn) + '. ' + (nn.g === 'm' ? 'de + le = du.' : 'Femenino: de la.'), hint: '¿' + nn.fr.split(' ')[0] + '? Masculino o femenino…', tags: ['contraction'] });
  });
  [['parc', ['au', 'à la'], 'Le chien est'], ['piscine', ['à la', 'au'], 'Tom est']].forEach(function (r) {
    var nn = L.noun(r[0]);
    add({ level: 1, type: 'choice', prompt: r[2] + ' ___ ' + nn.word + '. (' + nn.fr + ')', options: r[1], answer: L.aArt(nn),
      explain: r[2] + ' ' + L.aN(nn) + '. ' + (nn.g === 'm' ? 'à + le = au.' : 'Femenino: à la.'), hint: nn.fr, tags: ['contraction'] });
  });

  /* ---------- Nivel 2 · Escena + escribir con banco (comparaciones) ---------- */
  var L2B = { sur: ['sur', 'sous'], sous: ['sous', 'sur'], dans: ['dans', 'devant'], devant: ['devant', 'derrière'], derriere: ['derrière', 'devant'],
    entre: ['entre', 'dans'], 'a-cote': ['à côté de', 'en face de'], pres: ['près de', 'loin de'], loin: ['loin de', 'près de'],
    'en-face': ['en face de', 'à côté de'], gauche: ['à gauche de', 'à droite de'], droite: ['à droite de', 'à gauche de'] };
  var CMP = { sur: 'sur = encima · sous = debajo (s-OU-s, la «ou» es el agujero de abajo).', sous: 'sous = debajo · sur = encima.', dans: 'dans = dentro · devant = delante.',
    devant: 'devant = delante (más cerca de ti) · derrière = detrás.', derriere: 'derrière = detrás (más lejos de ti) · devant = delante.', gauche: 'Tu izquierda: la mano con la que haces una L con el pulgar y el índice.', droite: 'Tu derecha: la otra mano, no la de la L.' };
  L.PREPS.forEach(function (p) {
    add({ level: 2, type: 'gap', scene: p.id, instr: 'Mira el dibujo y escribe dónde está. Puedes tocar una palabra.', prompt: scenePrompt(p.id), bank: L2B[p.id], answer: p.fr,
      explain: sceneExplain(p.id) + (CMP[p.id] ? ' ' + CMP[p.id] : ''), hint: CMP[p.id] || (p.fr + ' = ' + p.es + '.'), tags: [p.id, 'lieu'] });
  });

  /* ---------- Nivel 2 · Contracciones con banco ---------- */
  [['chien', 'pres', 'porte'], ['livre', 'a-cote', 'ordinateur'], ['chat', 'loin', 'magasins'], ['sac', 'a-cote', 'canape'], ['lampe', 'pres', 'lit'],
   ['chaise', 'en-face', 'tableau'], ['boulangerie', 'pres', 'ecole'], ['maison', 'loin', 'arbres']].forEach(function (r) {
    var who = L.noun(r[0]), p = L.prep(r[1]), nn = L.noun(r[2]);
    var head = p.fr.replace(/ de$/, '');
    var bank = nn.g === 'pl' ? ['des', 'du', 'de la'] : nn.g === 'v' ? ["de l'", 'de la', 'du'] : ['du', 'de la', "de l'"];
    add({ level: 2, type: 'gap', prompt: L.cap(who.fr) + ' est ' + head + ' ___ ' + (nn.g === 'v' ? nn.word : nn.fr.replace(/^(le|la|les) /, '')) + '. (' + nn.fr + ')', bank: bank, answer: L.deArt(nn),
      explain: L.cap(who.fr) + ' est ' + L.place(p, nn) + '.', hint: { m: 'Masculino: de + le…', f: 'Femenino: de la.', v: 'Empieza por vocal…', pl: 'Plural: de + les…' }[nn.g], tags: ['contraction'] });
  });
  [['parc', 'Le chien est'], ['ecole', 'Ma sœur est'], ['magasins', 'Papa est'], ['cinema', 'Tom est']].forEach(function (r) {
    var nn = L.noun(r[0]);
    add({ level: 2, type: 'gap', prompt: r[1] + ' ___ ' + (nn.g === 'v' ? nn.word : nn.fr.replace(/^(le|la|les) /, '')) + '. (' + nn.fr + ')', bank: ['au', 'aux', 'à la', "à l'"], answer: L.aArt(nn),
      explain: r[1] + ' ' + L.aN(nn) + '.', hint: { m: 'Masculino: à + le…', f: 'Femenino: à la.', v: 'Empieza por vocal…', pl: 'Plural: à + les…' }[nn.g], tags: ['contraction'] });
  });

  /* ---------- Nivel 2 · Contracciones: elegir (au/à la/à l'/aux y du/de la/de l'/des) ---------- */
  var A_SET = ['au', 'à la', "à l'", 'aux'], DE_SET = ['du', 'de la', "de l'", 'des'];
  /** Opciones: la respuesta + las dos siguientes del mismo grupo (sin repetir). */
  function contrOpts(set, ans) { var i = set.indexOf(ans); return [ans, set[(i + 1) % 4], set[(i + 2) % 4]]; }
  function nounTail(nn) { return nn.g === 'v' ? nn.word : nn.fr.replace(/^(le|la|les) /, ''); }
  // [quién, preposición (null = à + lugar), sustantivo]
  [['Le chien', null, 'jardin'], ['Léa', null, 'place'], ['Mon grand-père', null, 'hopital'],
   ['La lampe', 'droite', 'armoire'], ['Le sac', 'gauche', 'chaise'], ['Le chat', 'en-face', 'canape'],
   ['Le chien', 'pres', 'arbres'], ['Le cinéma', 'loin', 'ecole']].forEach(function (r) {
    var nn = L.noun(r[2]);
    if (!r[1]) {
      add({ level: 2, type: 'choice', prompt: r[0] + ' est ___ ' + nounTail(nn) + '. (' + nn.fr + ')', options: contrOpts(A_SET, L.aArt(nn)), answer: L.aArt(nn),
        explain: r[0] + ' est ' + L.aN(nn) + '.', hint: { m: 'Masculino: à + le…', f: 'Femenino: à la.', v: 'Empieza por vocal…', pl: 'Plural: à + les…' }[nn.g], tags: ['contraction'] });
      return;
    }
    var p = L.prep(r[1]), head = p.fr.replace(/ de$/, '');
    add({ level: 2, type: 'choice', prompt: r[0] + ' est ' + head + ' ___ ' + nounTail(nn) + '. (' + nn.fr + ')', options: contrOpts(DE_SET, L.deArt(nn)), answer: L.deArt(nn),
      explain: r[0] + ' est ' + L.place(p, nn) + '.', hint: { m: 'Masculino: de + le…', f: 'Femenino: de la.', v: 'Empieza por vocal…', pl: 'Plural: de + les…' }[nn.g], tags: ['contraction', p.id] });
  });

  /* ---------- Nivel 3 · Escribir sin ayuda ---------- */
  ['sous', 'derriere', 'entre', 'pres', 'en-face', 'droite', 'gauche'].forEach(function (id) {
    var p = L.prep(id);
    add({ level: 3, type: 'gap', scene: id, instr: 'Mira el dibujo y escribe dónde está.', prompt: scenePrompt(id), answer: p.fr,
      explain: sceneExplain(id), hint: 'Empieza por «' + p.fr.split(' ')[0] + '».', tags: [id, 'lieu'] });
  });
  [['sac', 'a-cote', 'lit'], ['chat', 'pres', 'arbres'], ['chien', 'loin', 'ecole'], ['livre', 'sur', 'bureau'], ['lampe', 'a-cote', 'fenetre'], ['chat', 'en-face', 'hopital']].forEach(function (r) {
    var who = L.noun(r[0]), p = L.prep(r[1]), nn = L.noun(r[2]);
    if (!p.de) {
      add({ level: 3, type: 'choice', prompt: L.cap(who.fr) + ' est ___ (encima del escritorio)', options: ['sur le bureau', 'sur du bureau', 'sous le bureau', 'au bureau'], answer: 'sur le bureau',
        explain: 'sur no lleva de: sur le bureau.', hint: '¿sur lleva de?', tags: ['contraction', 'sur'] });
      return;
    }
    var head = p.fr.replace(/ de$/, '');
    add({ level: 3, type: 'gap', prompt: L.cap(who.fr) + ' est ' + head + ' ___ ' + (nn.g === 'v' ? nn.word : nn.fr.replace(/^(le|la|les) /, '')) + '. (' + nn.fr + ')', answer: L.deArt(nn),
      explain: L.cap(who.fr) + ' est ' + L.place(p, nn) + '.', hint: { m: 'de + le = ?', f: 'Femenino.', v: 'Empieza por vocal.', pl: 'de + les = ?' }[nn.g], tags: ['contraction'] });
  });
  // [quién, preposición (null = à + lugar), sustantivo]
  [['Léa', null, 'ecole'], ['Papa', null, 'magasins'], ['Le chat', null, 'jardin'],
   ['Le chien', 'gauche', 'canape'], ['La lampe', 'droite', 'armoire'], ['Le vélo', 'pres', 'maison']].forEach(function (r) {
    var nn = L.noun(r[2]);
    if (!r[1]) {
      add({ level: 3, type: 'gap', prompt: r[0] + ' est ___ ' + nounTail(nn) + '. (' + nn.fr + ')', answer: L.aArt(nn),
        explain: r[0] + ' est ' + L.aN(nn) + '.', hint: { m: 'à + le = ?', f: 'Femenino.', v: 'Empieza por vocal.', pl: 'à + les = ?' }[nn.g], tags: ['contraction'], strictAccent: true });
      return;
    }
    var p = L.prep(r[1]), head = p.fr.replace(/ de$/, '');
    add({ level: 3, type: 'gap', prompt: r[0] + ' est ' + head + ' ___ ' + nounTail(nn) + '. (' + nn.fr + ')', answer: L.deArt(nn),
      explain: r[0] + ' est ' + L.place(p, nn) + '.', hint: { m: 'de + le = ?', f: 'Femenino.', v: 'Empieza por vocal.', pl: 'de + les = ?' }[nn.g], tags: ['contraction', p.id] });
  });
  add({ level: 3, type: 'choice', prompt: '¿Cuál está bien?', options: ['Le chat est à côté du lit.', 'Le chat est à côté de le lit.', 'Le chat est à côté le lit.', 'Le chat est à côté de lit.'], answer: 'Le chat est à côté du lit.',
    explain: 'de + le = du: à côté du lit.', hint: 'de + le se juntan.', tags: ['contraction', 'a-cote'] });
  add({ level: 3, type: 'choice', prompt: '¿Cuál está bien?', options: ['La maison est loin des magasins.', 'La maison est loin de les magasins.', 'La maison est loin du magasins.', 'La maison est loin magasins.'], answer: 'La maison est loin des magasins.',
    explain: 'de + les = des.', hint: 'de + les se juntan.', tags: ['contraction', 'loin'] });

  PC.bank = PC.bank || {};
  PC.bank.preps = items;
})(window.PC);
