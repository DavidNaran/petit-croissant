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
  add({ level: 2, type: 'match', speakLeft: true, rightEs: true, pairs: [["J'ai faim.", 'Tengo hambre.'], ["J'ai soif.", 'Tengo sed.'], ["J'ai froid.", 'Tengo frío.'], ["J'ai peur.", 'Tengo miedo.']], explain: 'Expresiones con avoir.', tags: ['expressions'] });
  add({ level: 2, type: 'match', speakLeft: true, pairs: [['Paris', 'à'], ['la France', 'en'], ['le Portugal', 'au'], ['les États-Unis', 'aux']], explain: 'Ciudad → à · femenino → en · masculino → au · plural → aux.', tags: ['villes', 'pays'] });
  add({ level: 3, type: 'match', speakLeft: false, pairs: [['à + le', 'au'], ['à + les', 'aux'], ['de + le', 'du'], ['de + les', 'des']], explain: 'Las cuatro contracciones.', tags: ['contraction'] });

  /* ---------- Comparar escenas (nivel Practico / Domino) ---------- */
  [[2, 'sous', ['sur', 'dans']], [2, 'derriere', ['devant', 'a-cote']], [3, 'droite', ['gauche', 'entre']], [3, 'pres', ['loin', 'milieu']], [3, 'devant', ['derriere', 'dans']]].forEach(function (r) {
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
   [2, 'Je vais en France.', true, 'Bien: país femenino → en.', ['pays']],
   [2, 'Ils sont un chat.', false, 'Tienen → Ils ont un chat.', ['ont-sont']],
   [3, "Il n'y a pas de livre sur le bureau.", true, "Bien: il n'y a pas de + sur le bureau.", ['il-y-a', 'negation']],
   [3, 'La maison est loin de les magasins.', false, 'de + les = des: loin des magasins.', ['contraction']],
   [3, 'Elle a mal à la tête.', true, 'Bien: a (tiene) y à la (femenino).', ['a-a', 'expressions']]].forEach(function (r) {
    add({ level: r[0], type: 'truefalse', prompt: r[1], answer: r[2], explain: r[3], hint: 'Lee despacio, palabra por palabra.', tags: r[4] });
  });

  /* ---------- Elegir: mezcla ---------- */
  add({ level: 1, type: 'choice', prompt: 'Le chat ___ faim.', options: ['a', 'à'], answer: 'a', explain: 'Le chat avait faim ✔ → a.', hint: '¿Puedes poner avait?', tags: ['a-a', 'expressions'] });
  add({ level: 1, type: 'choice', prompt: 'Nous ___ un chat.', options: ['avons', 'as'], answer: 'avons', explain: 'nous → avons.', hint: 'nous → -ons.', tags: ['avoir'] });
  add({ level: 2, type: 'choice', prompt: 'Le chien est ___ parc. (le parc)', options: ['au milieu du', 'au milieu de le', 'au milieu de la'], answer: 'au milieu du', explain: 'de + le = du: au milieu du parc.', hint: 'le parc es masculino.', tags: ['contraction', 'milieu'] });
  add({ level: 2, type: 'choice', prompt: 'Tom ___ onze ans.', options: ['a', 'est', 'as'], answer: 'a', explain: "La edad va con avoir: il a → Tom a onze ans.", hint: 'Edad → avoir.', tags: ['expressions', 'avoir'] });
  add({ level: 2, type: 'choice', prompt: 'Elles ___ à la boulangerie. (están)', options: ['sont', 'ont', 'a'], answer: 'sont', explain: 'Están → sont.', hint: '¿Tienen o están?', tags: ['ont-sont'] });
  add({ level: 3, type: 'choice', prompt: 'Tengo un gato debajo de la cama =', options: ["J'ai un chat sous le lit.", "J'ai un chat sur le lit.", 'Je ai un chat sous le lit.', "J'ai un chat sous du lit."], answer: "J'ai un chat sous le lit.", explain: "j'ai + sous (debajo) + le lit (sin de).", hint: 'Dos cosas: el verbo y la preposición.', tags: ['avoir', 'sous'] });
  add({ level: 3, type: 'choice', prompt: 'Mi casa está cerca del parque =', options: ['Ma maison est près du parc.', 'Ma maison est près de le parc.', 'Ma maison est loin du parc.', 'Ma maison a près du parc.'], answer: 'Ma maison est près du parc.', explain: 'près de + le parc = près du parc.', hint: 'cerca = près; de + le = du.', tags: ['pres', 'contraction'] });
  add({ level: 3, type: 'choice', prompt: '¿Tenéis un perro en el jardín? =', options: ['Est-ce que vous avez un chien dans le jardin ?', 'Est-ce que vous avons un chien dans le jardin ?', 'Est-ce vous avez un chien dans le jardin ?', 'Est-ce que vous avez un chien sur le jardin ?'], answer: 'Est-ce que vous avez un chien dans le jardin ?', explain: 'Est-ce que + vous avez + dans le jardin.', hint: 'Revisa la puerta, el verbo y la preposición.', tags: ['questions', 'avoir', 'dans'] });
  add({ level: 3, type: 'choice', prompt: 'Ellos están en Portugal y tienen frío =', options: ['Ils sont au Portugal et ils ont froid.', 'Ils ont au Portugal et ils sont froid.', 'Ils sont en Portugal et ils ont froid.', 'Ils sont au Portugal et ils on froid.'], answer: 'Ils sont au Portugal et ils ont froid.', explain: 'Están → sont · le Portugal → au · tienen frío → ont froid.', hint: 'Tres cosas: sont/ont, au/en y ont.', tags: ['ont-sont', 'pays'] });
  add({ level: 3, type: 'choice', prompt: 'Il ___ un sac ___ côté de la porte.', options: ['a · à', 'à · a', 'a · a', 'à · à'], answer: 'a · à', explain: 'Il a (tiene) un sac à côté (lugar) de la porte.', hint: 'El primero es «tiene»; el segundo, lugar.', tags: ['a-a'] });

  PC.bank = PC.bank || {};
  PC.bank.mixed = items;
})(window.PC);
