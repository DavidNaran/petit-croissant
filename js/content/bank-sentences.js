/* bank-sentences.js — Cuaderno: 30 frases para ordenar (tocar → colocar, sin arrastrar).
   Las preposiciones compuestas (à côté de, en face de, au milieu de…), «Est-ce que» e «Il y a»
   van en UNA sola ficha. La primera ficha lleva mayúscula como pista. */
(function (PC) {
  'use strict';
  // [nivel, fichas, etiquetas, otras respuestas aceptadas (como fichas)]
  var S = [
    // Nivel 1 · Aprendo (3-4 fichas, una sola dificultad)
    [1, ['Le chat', 'est', 'sur', 'la table'], ['sur', 'lieu']],
    [1, ['Le chien', 'est', 'sous', 'la chaise'], ['sous', 'lieu']],
    [1, ['Le livre', 'est', 'dans', 'le sac'], ['dans', 'lieu']],
    [1, ['La lampe', 'est', 'à côté de', 'la porte'], ['a-cote', 'lieu']],
    [1, ["J'ai", 'un chat'], ['avoir']],
    [1, ['Nous', 'avons', 'un jardin'], ['avoir']],
    [1, ['Ils', 'ont', 'deux chiens'], ['avoir', 'ont-sont']],
    [1, ["J'ai", 'onze', 'ans'], ['expressions']],
    [1, ["J'habite", 'à', 'Madrid'], ['villes']],
    [1, ['Il y a', 'un chat', 'dans le jardin'], ['il-y-a']],
    // Nivel 2 · Practico
    [2, ['Le sac', 'est', 'à côté du', 'lit'], ['contraction', 'a-cote']],
    [2, ['La boulangerie', 'est', 'en face de', "l'école"], ['en-face', 'lieu']],
    [2, ['Le chat', 'est', 'entre', 'les deux boîtes'], ['entre', 'lieu']],
    [2, ['Je', "n'ai", 'pas', 'de chien'], ['negation']],
    [2, ['Est-ce que', 'tu', 'as', 'un sac', '?'], ['questions']],
    [2, ['Je vais', 'en', 'France'], ['pays']],
    [2, ['Mon oncle', 'habite', 'au', 'Portugal'], ['pays']],
    [2, ['Elle', 'a', 'peur', 'du chien'], ['expressions', 'a-a']],
    [2, ['Ils', 'sont', 'dans', 'le parc'], ['ont-sont', 'dans']],
    [2, ['La maison', 'est', 'loin des', 'magasins'], ['contraction', 'loin']],
    // Nivel 3 · Domino
    [3, ['Le chat', 'est', 'au milieu de', 'la place'], ['milieu', 'lieu']],
    [3, ['Nous', "n'avons", 'pas', 'de', 'canapé'], ['negation']],
    [3, ['Est-ce que', 'vous', 'avez', 'faim', '?'], ['questions', 'expressions']],
    [3, ['Il y a', 'deux livres', 'sur', 'le bureau'], ['il-y-a', 'sur']],
    [3, ['Mes amis', 'vont', 'aux', 'États-Unis'], ['pays']],
    [3, ["J'ai", 'mal', 'à la', 'tête'], ['expressions']],
    [3, ['Le chien', 'est', 'derrière', 'la porte'], ['derriere', 'lieu']],
    [3, ['Elles', 'ont', 'soif', 'et', 'faim'], ['expressions', 'ont-sont'], [['Elles', 'ont', 'faim', 'et', 'soif']]],
    [3, ["Il n'y a pas", 'de chat', 'sous', 'le lit'], ['il-y-a', 'negation', 'sous']],
    [3, ['Le chat', 'est', 'à gauche de', 'la boîte'], ['gauche', 'lieu']]
  ];
  function sentence(chunks) {
    var last = chunks[chunks.length - 1];
    if (last === '?') return chunks.slice(0, -1).join(' ') + ' ?';
    return chunks.join(' ') + '.';
  }
  var items = S.map(function (r, i) {
    var ans = sentence(r[1]);
    return {
      id: 's' + String(i + 1).padStart(2, '0'), skill: 'sentence', level: r[0], type: 'order',
      chunks: r[1].filter(function (c) { return c !== '?'; }), punct: r[1][r[1].length - 1] === '?' ? '?' : '.',
      answer: ans, accept: (r[3] || []).map(sentence),
      explain: 'La frase correcta es: ' + ans, hint: 'La ficha con mayúscula va primero.', tags: ['order'].concat(r[2])
    };
  });
  PC.bank = PC.bank || {};
  PC.bank.sentences = items;
})(window.PC);
