/* bank-avoir.js — Cuaderno: verbo avoir (≈65): conjugación, negación, preguntas, expresiones,
   a / à (≥15) e ils ont / ils sont (≥10).
   Homófonos (a/à, ont/on): la pista es de SIGNIFICADO, no de sonido. */
(function (PC) {
  'use strict';
  var items = [];
  var n = 0;
  function add(o) { n++; o.id = 'v' + String(n).padStart(2, '0'); o.skill = 'avoir'; items.push(o); }
  var SUBJ = { ai: 'je', as: 'tu', a: 'il / elle / on', avons: 'nous', avez: 'vous', ont: 'ils / elles' };

  /* ---------- Nivel 1 · Conjugación (sin avons/avez juntos) ---------- */
  [["J'", 'ai', 'un chat.', ['ai', 'ont']], ['Tu', 'as', 'un sac.', ['as', 'avons']], ['Il', 'a', 'un chien.', ['a', 'ont']],
   ['Elle', 'a', 'une lampe.', ['a', 'avez']], ['On', 'a', 'un jardin.', ['a', 'ai']], ['Nous', 'avons', 'une maison.', ['avons', 'ont']],
   ['Vous', 'avez', 'un livre.', ['avez', 'ai']], ['Ils', 'ont', 'deux chats.', ['ont', 'as']], ['Elles', 'ont', 'un canapé.', ['ont', 'a']]].forEach(function (r) {
    var sep = r[0].slice(-1) === "'" ? '' : ' ';
    add({ level: 1, type: 'choice', prompt: r[0] + sep + '___ ' + r[2], options: r[3], answer: r[1], subj: r[0],
      explain: r[0] + sep + r[1] + ' ' + r[2] + ' (' + SUBJ[r[1]] + ' → ' + r[1] + ')', hint: 'Mira quién tiene: ' + r[0].replace("'", '') + '.', tags: ['avoir'] });
  });

  /* ---------- Nivel 1 · Expresiones (significado) ---------- */
  [["J'ai faim.", 'Tengo hambre.', 'Tengo frío.'], ['Il a soif.', 'Tiene sed.', 'Tiene miedo.'], ["J'ai froid.", 'Tengo frío.', 'Tengo sueño.'],
   ['Elle a peur.', 'Tiene miedo.', 'Tiene calor.'], ["J'ai onze ans.", 'Tengo once años.', 'Soy once.']].forEach(function (r) {
    add({ level: 1, type: 'choice', ck: 'comprehension', prompt: '¿Qué significa «' + r[0] + '»?', options: [r[1], r[2]], answer: r[1],
      explain: r[0] + ' = ' + r[1], hint: 'En francés estas cosas se «tienen» con avoir.', tags: ['expressions'] });
  });

  /* ---------- Nivel 1 · a / à ---------- */
  [['Il ___ un chien.', 'a', 'Il avait un chien ✔ → a (tiene).'], ['Je vais ___ Paris.', 'à', 'Je vais avait Paris ✘ → à (a / en).'],
   ['Elle ___ onze ans.', 'a', 'Elle avait onze ans ✔ → a.'], ['Le chat est ___ côté du lit.', 'à', 'à côté de lleva acento.'],
   ['Tom ___ faim.', 'a', 'Tom avait faim ✔ → a.'], ['Nous allons ___ Madrid.', 'à', 'Ciudad: à Madrid.']].forEach(function (r) {
    add({ level: 1, type: 'choice', prompt: r[0], options: ['a', 'à'], answer: r[1], explain: r[2], hint: '¿Significa «tiene»? ¿Puedes poner avait?', tags: ['a-a'] });
  });

  /* ---------- Nivel 1 · ils ont / ils sont (escuchar) ---------- */
  [['Ils ont un chat.', 'ils ont', 'Tienen un gato.'], ['Ils sont dans le parc.', 'ils sont', 'Están en el parque.'],
   ['Elles ont onze ans.', 'elles ont', 'Tienen once años.'], ['Elles sont à Paris.', 'elles sont', 'Están en París.']].forEach(function (r) {
    var opts = /^ils/.test(r[1]) ? ['ils ont', 'ils sont'] : ['elles ont', 'elles sont'];
    add({ level: 1, type: 'listen-choice', say: r[0], fallbackPrompt: r[2], prompt: null, options: opts, answer: r[1],
      explain: r[0] + ' = ' + r[2] + (/ont/.test(r[1]) ? ' Se oye la z: «il-z-on».' : ' Se oye la s: «il-s-on».'), hint: '¿Oyes una z (ont) o una s (sont)?', tags: ['ont-sont'] });
  });

  /* ---------- Nivel 2 · Conjugación con banco ---------- */
  [['Nous', 'avons', 'un chien.', ['avons', 'avez', 'ont']], ['Vous', 'avez', 'une boîte.', ['avez', 'avons', 'as']], ['Tu', 'as', 'un ordinateur.', ['as', 'a', 'ai']],
   ['Mon frère', 'a', 'une chaise bleue.', ['a', 'as', 'ont']], ['Mes amis', 'ont', 'un chat.', ['ont', 'a', 'avons']], ["J'", 'ai', 'un livre.', ['ai', 'as', 'a']]].forEach(function (r) {
    var sep = r[0].slice(-1) === "'" ? '' : ' ';
    add({ level: 2, type: 'gap', prompt: r[0] + sep + '___ ' + r[2], bank: r[3], answer: r[1],
      explain: r[0] + sep + r[1] + ' ' + r[2], hint: r[0] === 'Mon frère' ? 'Mon frère = il.' : r[0] === 'Mes amis' ? 'Mes amis = ils.' : 'Sujeto: ' + r[0].replace("'", '') + '.', tags: ['avoir'] });
  });

  /* ---------- Nivel 2 · Negación ---------- */
  add({ level: 2, type: 'gap', prompt: 'Je ___ pas de chat.', bank: ["n'ai", 'ne ai', "n'a"], answer: "n'ai", explain: "je + ne + ai → je n'ai pas.", hint: 'Delante de vocal, ne → n\'.', tags: ['negation'] });
  add({ level: 2, type: 'gap', prompt: 'Il ___ pas de sac.', bank: ["n'a", 'ne a', "n'as"], answer: "n'a", explain: "Il n'a pas de sac.", hint: 'il → a.', tags: ['negation'] });
  add({ level: 2, type: 'gap', prompt: "Nous n'avons pas ___ jardin.", bank: ['de', 'un', 'le'], answer: 'de', explain: 'Después de pas: de.', hint: 'Después de pas…', tags: ['negation'] });
  add({ level: 2, type: 'choice', prompt: 'No tienen perro =', options: ["Ils n'ont pas de chien.", "Ils n'ont pas un chien.", 'Ils ne ont pas de chien.'], answer: "Ils n'ont pas de chien.", explain: "ne → n' + ont + pas + de.", hint: 'Mira el sándwich y el de.', tags: ['negation', 'ont-sont'] });
  add({ level: 2, type: 'truefalse', prompt: "Je n'ai pas de livre.", answer: true, explain: "Bien: n'ai + pas + de.", hint: 'Revisa el sándwich.', tags: ['negation'] });

  /* ---------- Nivel 2 · Preguntas ---------- */
  add({ level: 2, type: 'choice', prompt: 'Elige la pregunta correcta.', options: ['Est-ce que vous avez un chat ?', 'Est-ce que vous avons un chat ?', 'Est-ce vous avez un chat ?'], answer: 'Est-ce que vous avez un chat ?', explain: 'Est-ce que + vous avez.', hint: 'Puerta completa y vous → avez.', tags: ['questions', 'avoir'] });
  add({ level: 2, type: 'gap', prompt: '___ tu as un chien ?', bank: ['Est-ce que', 'Est-ce', 'Que'], answer: 'Est-ce que', accept: ['est ce que'], explain: 'Las preguntas empiezan por Est-ce que.', hint: 'Tres palabras juntas.', tags: ['questions'] });

  /* ---------- Nivel 2 · Expresiones ---------- */
  add({ level: 2, type: 'gap', prompt: "J'ai ___ : je veux de l'eau.", bank: ['soif', 'faim', 'froid'], answer: 'soif', explain: 'Quiero agua → tengo sed → soif.', hint: "l'eau = el agua.", tags: ['expressions'] });
  add({ level: 2, type: 'gap', prompt: 'Il a ___ : il veut dormir.', bank: ['sommeil', 'peur', 'chaud'], answer: 'sommeil', explain: 'Quiere dormir → tiene sueño → sommeil.', hint: 'dormir = dormir.', tags: ['expressions'] });
  add({ level: 2, type: 'gap', prompt: "J'ai mal ___ tête. (la tête)", bank: ['à la', 'au', 'aux'], answer: 'à la', explain: "J'ai mal à la tête: la tête es femenino.", hint: 'la tête es femenino.', tags: ['expressions', 'contraction'] });

  /* ---------- Nivel 2 · Conjugación en frase ---------- */
  add({ level: 2, type: 'choice', prompt: 'Ella tiene un gato debajo de la mesa =', options: ['Elle a un chat sous la table.', 'Elle as un chat sous la table.', 'Elle ont un chat sous la table.'], answer: 'Elle a un chat sous la table.', explain: 'elle → a: Elle a un chat.', hint: 'elle = ella.', tags: ['avoir', 'sous'] });
  add({ level: 2, type: 'choice', prompt: 'Tenemos tres libros =', options: ['Nous avons trois livres.', 'Nous avez trois livres.', 'Nous ont trois livres.'], answer: 'Nous avons trois livres.', explain: 'nous → avons.', hint: 'nous = nosotros.', tags: ['avoir'] });

  /* ---------- Nivel 2 · a / à ---------- */
  [['Elle ___ un sac rouge.', 'a', 'Elle avait un sac ✔ → a.'], ['Je vais ___ la boulangerie.', 'à', 'Je vais avait la boulangerie ✘ → à.'],
   ['Mon chien ___ peur du chat.', 'a', 'Mon chien avait peur ✔ → a.'], ["J'habite ___ Barcelone.", 'à', 'Ciudad → à.']].forEach(function (r) {
    add({ level: 2, type: 'gap', prompt: r[0], bank: ['a', 'à'], answer: r[1], strictAccent: true, explain: r[2], hint: '¿Puedes poner avait?', tags: ['a-a'] });
  });

  /* ---------- Nivel 2 · ont / sont ---------- */
  [['Ils ___ un canapé. (tienen)', 'ont'], ['Elles ___ à la piscine. (están)', 'sont'], ['Mes amis ___ soif. (tienen sed)', 'ont']].forEach(function (r) {
    add({ level: 2, type: 'choice', prompt: r[0], options: ['ont', 'sont'], answer: r[1], explain: r[1] === 'ont' ? 'Tienen → avoir → ont.' : 'Están → être → sont.', hint: '¿Tienen o están?', tags: ['ont-sont'] });
  });

  /* ---------- Nivel 3 · Escribir sin ayuda ---------- */
  [['Nous', 'avons', 'un ordinateur.'], ['Vous', 'avez', 'faim ?'], ['Elles', 'ont', 'douze ans.'], ['Tu', 'as', 'un chien ?'], ["J'", 'ai', 'froid.'], ['Ma sœur', 'a', 'peur des chiens.']].forEach(function (r) {
    var sep = r[0].slice(-1) === "'" ? '' : ' ';
    add({ level: 3, type: 'gap', prompt: r[0] + sep + '___ ' + r[2], answer: r[1], explain: r[0] + sep + r[1] + ' ' + r[2], hint: r[0] === 'Ma sœur' ? 'Ma sœur = elle.' : 'Sujeto: ' + r[0].replace("'", '') + '.', tags: ['avoir'] });
  });
  [['Il ___ un vélo.', 'a'], ['Nous allons ___ Rome.', 'à'], ['Le chat est ___ gauche de la boîte.', 'à']].forEach(function (r) {
    add({ level: 3, type: 'gap', prompt: r[0], answer: r[1], strictAccent: true, explain: r[1] === 'a' ? 'Se puede decir avait → a.' : 'No se puede decir avait → à.', hint: '¿Puedes poner avait?', tags: ['a-a'] });
  });
  add({ level: 3, type: 'truefalse', prompt: 'Il à onze ans.', answer: false, explain: 'Il avait onze ans ✔ → Il a onze ans.', hint: '¿Puedes poner avait?', tags: ['a-a'] });
  add({ level: 3, type: 'truefalse', prompt: 'Elle va à Paris.', answer: true, explain: 'Bien: à Paris, con acento.', hint: '¿Puedes poner avait?', tags: ['a-a'] });
  add({ level: 3, type: 'gap', prompt: "Je ___ pas de sac. (no tengo)", answer: "n'ai", explain: "Je n'ai pas de sac.", hint: "ne + ai → …", tags: ['negation'] });
  add({ level: 3, type: 'gap', prompt: "Vous n'avez pas ___ chat.", answer: 'de', explain: 'Después de pas: de.', hint: 'Después de pas…', tags: ['negation'] });
  [['Ils ___ dans la cuisine. (están)', 'sont'], ['Elles ___ un jardin. (tienen)', 'ont'], ['Ils ___ chaud. (tienen calor)', 'ont']].forEach(function (r) {
    add({ level: 3, type: 'gap', prompt: r[0], answer: r[1], explain: r[1] === 'ont' ? 'Tienen → ont (suena con z).' : 'Están → sont (suena con s).', hint: '¿Tienen o están?', tags: ['ont-sont'] });
  });
  add({ level: 3, type: 'gap', prompt: "J'ai ___ : je veux manger.", answer: 'faim', explain: "J'ai faim = tengo hambre.", hint: 'manger = comer.', tags: ['expressions'] });
  add({ level: 3, type: 'choice', prompt: '¿Cuál está bien?', options: ["Il a un chien mais il n'a pas de jardin.", 'Il a un chien mais il ne a pas de jardin.', "Il a un chien mais il n'a pas un jardin.", "Il as un chien mais il n'a pas de jardin."], answer: "Il a un chien mais il n'a pas de jardin.",
    explain: "Il a (tiene) + il n'a pas de (no tiene).", hint: "Revisa il a, n' y de.", tags: ['avoir', 'negation'] });

  PC.bank = PC.bank || {};
  PC.bank.avoir = items;
})(window.PC);
