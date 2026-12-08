/* bank-mixed.js — Cuaderno: 30 ejercicios mixtos (parejas, escenas para comparar,
   ¿está bien escrita?, y frases que juntan avoir y preposiciones en el nivel Domino). */
(function (PC) {
  'use strict';
  var items = [];
  var n = 0;
  function add(o) { n++; o.id = 'm' + String(n).padStart(2, '0'); o.skill = 'mixed'; items.push(o); }
  var L = PC.lex;

  /* ---------- Unir parejas ---------- */
  add({ level: 1, type: 'match', speakLeft: true, rightEs: true, pairs: [['sur', 'encima de'], ['dans', 'dentro de'], ['à côté de', 'al lado de'], ['loin de', 'lejos de']], explain: 'Preposiciones y su significado.', tags: ['sur', 'dans', 'a-cote', 'loin'] });
  add({ level: 1, type: 'match', speakLeft: true, pairs: [["j'", 'ai'], ['nous', 'avons'], ['ils', 'ont'], ['tu', 'as']], explain: 'Cada persona con su forma de avoir.', tags: ['avoir'] });
  add({ level: 2, type: 'match', speakLeft: true, rightEs: true, pairs: [["J'ai un chien.", 'Tengo un perro.'], ["Je n'ai pas de chien.", 'No tengo perro.'], ['Est-ce que tu as un chat ?', '¿Tienes un gato?'], ['Nous avons une maison.', 'Tenemos una casa.']], explain: 'Avoir: afirmar, negar y preguntar.', tags: ['avoir', 'negation', 'questions'] });
  add({ level: 2, type: 'match', speakLeft: true, pairs: [['le parc', 'au parc'], ['la piscine', 'à la piscine'], ["l'école", "à l'école"], ['les magasins', 'aux magasins']], explain: "à + le = au · à + la = à la · à + l' = à l' · à + les = aux.", tags: ['contraction'] });
  add({ level: 3, type: 'match', speakLeft: false, pairs: [['à + le', 'au'], ['à + les', 'aux'], ['de + le', 'du'], ['de + les', 'des']], explain: 'Las cuatro contracciones.', tags: ['contraction'] });

  /* ---------- Comparar escenas (nivel Practico / Domino) ---------- */
  [[2, 'sous', ['sur', 'dans']], [2, 'derriere', ['devant', 'a-cote']], [3, 'droite', ['gauche', 'entre']], [3, 'pres', ['loin', 'entre']], [3, 'devant', ['derriere', 'dans']]].forEach(function (r) {
    var p = L.prep(r[1]);
    add({ level: r[0], type: 'scene-pick', prompt: L.sceneSentence(r[1]), options: [r[1]].concat(r[2]), answer: r[1],
      explain: L.sceneSentence(r[1]) + ' → ' + PC.art.sceneLabel(r[1]).toLowerCase() + '.', hint: p.fr + ' = ' + p.es + '.', tags: [r[1], 'lieu'] });
  });

  /* ---------- ¿Está bien escrita? ---------- */
  [[1, "J'ai un chien.", true, 'Bien: j\'ai.', ['avoir']],
   [1, 'Je ai un chat.', false, "Delante de vocal: J'ai un chat.", ['avoir']],
   [1, 'Le chat est sur la table.', true, 'Bien: sur la table.', ['sur']],
   [2, 'Le sac est à côté de le lit.', false, 'de + le = du: à côté du lit.', ['contraction']],
   [2, 'Nous avez un jardin.', false, 'nous → avons: Nous avons un jardin.', ['avoir']],
   [2, 'Le chien est au parc.', true, 'Bien: à + le parc = au parc.', ['contraction']],
   [2, 'Ils a un chat.', false, 'ils → ont: Ils ont un chat.', ['avoir']],
   [3, "Je n'ai pas de livre sur le bureau.", true, "Bien: je n'ai pas de + sur le bureau.", ['negation', 'sur']],
   [3, 'La maison est loin de les magasins.', false, 'de + les = des: loin des magasins.', ['contraction']],
   [3, 'Est-ce que vous avez un chien ?', true, 'Bien: Est-ce que + vous avez.', ['questions']]].forEach(function (r) {
    add({ level: r[0], type: 'truefalse', prompt: r[1], answer: r[2], explain: r[3], hint: 'Lee despacio, palabra por palabra.', tags: r[4] });
  });

  /* ---------- Elegir: mezcla ---------- */
  add({ level: 1, type: 'choice', prompt: 'Le chat ___ un ballon.', options: ['a', 'ont'], answer: 'a', explain: 'le chat = il → a.', hint: 'Un solo gato.', tags: ['avoir'] });
  add({ level: 1, type: 'choice', prompt: 'Nous ___ un chat.', options: ['avons', 'as'], answer: 'avons', explain: 'nous → avons.', hint: 'nous → -ons.', tags: ['avoir'] });
  add({ level: 2, type: 'choice', prompt: 'Le chien est ___ parc. (le parc)', options: ['à côté du', 'à côté de le', 'à côté de la'], answer: 'à côté du', explain: 'de + le = du: à côté du parc.', hint: 'le parc es masculino.', tags: ['contraction', 'a-cote'] });
  add({ level: 2, type: 'choice', prompt: 'Tom ___ un vélo.', options: ['a', 'as', 'ont'], answer: 'a', explain: 'Tom = il → a: Tom a un vélo.', hint: 'Tom = il.', tags: ['avoir'] });
  add({ level: 2, type: 'choice', prompt: 'Elles ___ une sœur. (tienen)', options: ['ont', 'a', 'avons'], answer: 'ont', explain: 'elles → ont.', hint: 'elles = ellas.', tags: ['avoir'] });
  add({ level: 3, type: 'choice', prompt: 'Tengo un gato debajo de la cama =', options: ["J'ai un chat sous le lit.", "J'ai un chat sur le lit.", 'Je ai un chat sous le lit.', "J'ai un chat sous du lit."], answer: "J'ai un chat sous le lit.", explain: "j'ai + sous (debajo) + le lit (sin de).", hint: 'Dos cosas: el verbo y la preposición.', tags: ['avoir', 'sous'] });
  add({ level: 3, type: 'choice', prompt: 'Mi casa está cerca del parque =', options: ['Ma maison est près du parc.', 'Ma maison est près de le parc.', 'Ma maison est loin du parc.', 'Ma maison a près du parc.'], answer: 'Ma maison est près du parc.', explain: 'près de + le parc = près du parc.', hint: 'cerca = près; de + le = du.', tags: ['pres', 'contraction'] });
  add({ level: 3, type: 'choice', prompt: '¿Tenéis un perro en el jardín? =', options: ['Est-ce que vous avez un chien dans le jardin ?', 'Est-ce que vous avons un chien dans le jardin ?', 'Est-ce vous avez un chien dans le jardin ?', 'Est-ce que vous avez un chien sur le jardin ?'], answer: 'Est-ce que vous avez un chien dans le jardin ?', explain: 'Est-ce que + vous avez + dans le jardin.', hint: 'Revisa la puerta, el verbo y la preposición.', tags: ['questions', 'avoir', 'dans'] });
  add({ level: 3, type: 'choice', prompt: 'Ellos tienen un perro y el perro está en el parque =', options: ['Ils ont un chien et le chien est au parc.', 'Ils a un chien et le chien est au parc.', 'Ils ont un chien et le chien est à le parc.', 'Ils on un chien et le chien est au parc.'], answer: 'Ils ont un chien et le chien est au parc.', explain: 'ils → ont · à + le parc = au parc.', hint: 'Dos cosas: el verbo y au.', tags: ['avoir', 'contraction'] });
  add({ level: 3, type: 'choice', prompt: 'No tenemos sofá en la casa =', options: ["Nous n'avons pas de canapé dans la maison.", "Nous n'avons pas un canapé dans la maison.", 'Nous ne avons pas de canapé dans la maison.', "Nous n'avez pas de canapé dans la maison."], answer: "Nous n'avons pas de canapé dans la maison.", explain: "nous n'avons pas de + dans la maison.", hint: "Revisa n', avons y de.", tags: ['negation', 'dans'] });

  PC.bank = PC.bank || {};
  PC.bank.mixed = items;
})(window.PC);
