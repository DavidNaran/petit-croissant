/* bank-sentences.js — Cuaderno: 30 frases para ordenar (tocar → colocar, sin arrastrar).
   Las preposiciones compuestas (à côté de, en face de, près de…), «Est-ce que» 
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
    [1, ['Ils', 'ont', 'deux chiens'], ['avoir']],
    [1, ['Tu', 'as', 'un vélo'], ['avoir']],
    [1, ['Le chien', 'est', 'au', 'parc'], ['contraction']],
    [1, ['Elle a', 'un chat', 'dans le jardin'], ['avoir', 'dans']],
    // Nivel 2 · Practico
    [2, ['Le sac', 'est', 'à côté du', 'lit'], ['contraction', 'a-cote']],
    [2, ['La boulangerie', 'est', 'en face de', "l'école"], ['en-face', 'lieu']],
    [2, ['Le chat', 'est', 'entre', 'les deux boîtes'], ['entre', 'lieu']],
    [2, ['Je', "n'ai", 'pas', 'de chien'], ['negation']],
    [2, ['Est-ce que', 'tu', 'as', 'un sac', '?'], ['questions']],
    [2, ['Tom', 'est', 'à la', 'piscine'], ['contraction']],
    [2, ['Le chat', 'est', 'à droite du', 'canapé'], ['contraction', 'droite']],
    [2, ['Est-ce que', 'elle', 'a', 'un vélo', '?'], ['questions']],
    [2, ['Ils', 'ont', 'un chat', 'dans', 'la cuisine'], ['avoir', 'dans']],
    [2, ['La maison', 'est', 'loin des', 'magasins'], ['contraction', 'loin']],
    // Nivel 3 · Domino
    [3, ['La maison', 'est', 'loin de', 'la plage'], ['loin', 'lieu']],
    [3, ['Nous', "n'avons", 'pas', 'de', 'canapé'], ['negation']],
    [3, ['Est-ce que', 'vous', 'avez', 'une maison', 'près du', 'parc', '?'], ['questions', 'pres', 'contraction']],
    [3, ['Nous avons', 'deux livres', 'sur', 'le bureau'], ['avoir', 'sur']],
    [3, ['Mes amis', 'ont', 'un ballon', 'près des', 'arbres'], ['avoir', 'pres', 'contraction']],
    [3, ['Mon frère', 'a', 'un ordinateur', 'sur', 'le bureau'], ['avoir', 'sur']],
    [3, ['Le chien', 'est', 'derrière', 'la porte'], ['derriere', 'lieu']],
    [3, ['Elles', 'ont', 'un chat', 'et', 'un chien'], ['avoir'], [['Elles', 'ont', 'un chien', 'et', 'un chat']]],
    [3, ["Ils n'ont pas", 'de chat', 'sous', 'le lit'], ['negation', 'sous']],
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
