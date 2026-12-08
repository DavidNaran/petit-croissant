/* bank-avoir.js — Cuaderno: verbo avoir en presente (≈65): conjugación con todas las personas
   (j'ai, tu as, il/elle/on a, nous avons, vous avez, ils/elles ont), negación (ne…pas de)
   y preguntas con Est-ce que. Objetos concretos: un chien, un vélo, une sœur, un livre… */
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

  /* ---------- Nivel 1 · Significado ---------- */
  [["J'ai un chien.", 'Tengo un perro.', 'Tiene un perro.', ['avoir']], ['Nous avons une maison.', 'Tenemos una casa.', 'Tenéis una casa.', ['avoir']],
   ['Ils ont deux chats.', 'Tienen dos gatos.', 'Tiene dos gatos.', ['avoir']], ["Je n'ai pas de vélo.", 'No tengo bici.', 'Tengo una bici.', ['negation']],
   ['Est-ce que tu as un livre ?', '¿Tienes un libro?', 'Tengo un libro.', ['questions']]].forEach(function (r) {
    add({ level: 1, type: 'choice', ck: 'comprehension', prompt: '¿Qué significa «' + r[0] + '»?', options: [r[1], r[2]], answer: r[1],
      explain: r[0] + ' = ' + r[1], hint: 'Mira quién tiene y si hay «pas» o «Est-ce que».', tags: r[3] });
  });

  /* ---------- Nivel 1 · Conjugación con más sujetos ---------- */
  [['Mon frère ___ un vélo.', 'a', ['a', 'avons'], 'Mon frère = il → a.'], ['Tu ___ une sœur.', 'as', ['as', 'a'], 'tu → as.'],
   ['Léa ___ un livre.', 'a', ['a', 'avez'], 'Léa = elle → a.'], ['Vous ___ une maison.', 'avez', ['avez', 'as'], 'vous → avez.'],
   ['Mes parents ___ une voiture.', 'ont', ['ont', 'a'], 'Mes parents = ils → ont.'], ['Nous ___ deux vélos.', 'avons', ['avons', 'ont'], 'nous → avons.']].forEach(function (r) {
    add({ level: 1, type: 'choice', prompt: r[0], options: r[2], answer: r[1], explain: r[3], hint: '¿Quién tiene? ¿Uno o varios?', tags: ['avoir'] });
  });

  /* ---------- Nivel 1 · ils ont / il a (escuchar) ---------- */
  [['Ils ont un chat.', 'ils ont', 'Tienen un gato.'], ['Il a un chien.', 'il a', 'Tiene un perro.'],
   ['Elles ont deux livres.', 'elles ont', 'Tienen dos libros.'], ['Elle a un jardin.', 'elle a', 'Tiene un jardín.']].forEach(function (r) {
    var opts = /^ils? /.test(r[1]) ? ['ils ont', 'il a'] : ['elles ont', 'elle a'];
    add({ level: 1, type: 'listen-choice', say: r[0], fallbackPrompt: r[2], prompt: null, options: opts, answer: r[1],
      explain: r[0] + ' = ' + r[2] + (/ont/.test(r[1]) ? ' Se oye la z: «il-z-on».' : ' Se oye «i-la», sin z.'), hint: '¿Oyes una z y «on» (ont) o una «a» (a)?', tags: ['avoir'] });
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
  add({ level: 2, type: 'choice', prompt: 'No tienen perro =', options: ["Ils n'ont pas de chien.", "Ils n'ont pas un chien.", 'Ils ne ont pas de chien.'], answer: "Ils n'ont pas de chien.", explain: "ne → n' + ont + pas + de.", hint: 'Mira el sándwich y el de.', tags: ['negation', 'avoir'] });
  add({ level: 2, type: 'truefalse', prompt: "Je n'ai pas de livre.", answer: true, explain: "Bien: n'ai + pas + de.", hint: 'Revisa el sándwich.', tags: ['negation'] });

  /* ---------- Nivel 2 · Preguntas ---------- */
  add({ level: 2, type: 'choice', prompt: 'Elige la pregunta correcta.', options: ['Est-ce que vous avez un chat ?', 'Est-ce que vous avons un chat ?', 'Est-ce vous avez un chat ?'], answer: 'Est-ce que vous avez un chat ?', explain: 'Est-ce que + vous avez.', hint: 'Puerta completa y vous → avez.', tags: ['questions', 'avoir'] });
  add({ level: 2, type: 'gap', prompt: '___ tu as un chien ?', bank: ['Est-ce que', 'Est-ce', 'Que'], answer: 'Est-ce que', accept: ['est ce que'], explain: 'Las preguntas empiezan por Est-ce que.', hint: 'Tres palabras juntas.', tags: ['questions'] });

  /* ---------- Nivel 2 · Preguntas y negación con banco ---------- */
  add({ level: 2, type: 'gap', prompt: 'Est-ce que vous ___ un jardin ?', bank: ['avez', 'avons', 'ont'], answer: 'avez', explain: 'Est-ce que + vous avez + un jardin ?', hint: 'vous → ¿?', tags: ['questions'] });
  add({ level: 2, type: 'gap', prompt: 'Elle ___ pas de sœur.', bank: ["n'a", 'ne a', "n'ont"], answer: "n'a", explain: "Elle n'a pas de sœur.", hint: "elle → a; ne → n' delante de vocal.", tags: ['negation'] });
  add({ level: 2, type: 'gap', prompt: "Est-ce qu'il ___ un vélo ?", bank: ['a', 'as', 'ont'], answer: 'a', explain: "Est-ce qu'il a un vélo ? (il → a)", hint: "Est-ce que + il → Est-ce qu'il. il → ¿?", tags: ['questions'] });

  /* ---------- Nivel 2 · Conjugación en frase ---------- */
  add({ level: 2, type: 'choice', prompt: 'Ella tiene un gato debajo de la mesa =', options: ['Elle a un chat sous la table.', 'Elle as un chat sous la table.', 'Elle ont un chat sous la table.'], answer: 'Elle a un chat sous la table.', explain: 'elle → a: Elle a un chat.', hint: 'elle = ella.', tags: ['avoir', 'sous'] });
  add({ level: 2, type: 'choice', prompt: 'Tenemos tres libros =', options: ['Nous avons trois livres.', 'Nous avez trois livres.', 'Nous ont trois livres.'], answer: 'Nous avons trois livres.', explain: 'nous → avons.', hint: 'nous = nosotros.', tags: ['avoir'] });

  /* ---------- Nivel 2 · Conjugación: escribir con banco ---------- */
  [['Ils ___ une maison.', 'ont', ['ont', 'a', 'avons']], ['Elle ___ un frère.', 'a', ['a', 'as', 'ont']],
   ['Vous ___ deux livres.', 'avez', ['avez', 'avons', 'ont']], ['Tu ___ une chaise rouge.', 'as', ['as', 'a', 'ai']]].forEach(function (r) {
    add({ level: 2, type: 'gap', prompt: r[0], bank: r[2], answer: r[1], explain: r[0].replace('___', r[1]), hint: 'Mira el sujeto.', tags: ['avoir'] });
  });

  /* ---------- Nivel 2 · ils ont / elles ont ---------- */
  [['Ils ___ un canapé. (tienen)', 'ont', ['ont', 'a']], ['Ma sœur ___ un vélo. (tiene)', 'a', ['a', 'ont']], ['Mes amis ___ un chien. (tienen)', 'ont', ['ont', 'avons']]].forEach(function (r) {
    add({ level: 2, type: 'choice', prompt: r[0], options: r[2], answer: r[1], explain: r[1] === 'ont' ? 'Tienen (ils / elles) → ont.' : 'Tiene (il / elle) → a.', hint: '¿Uno o varios?', tags: ['avoir'] });
  });

  /* ---------- Nivel 3 · Escribir sin ayuda ---------- */
  [['Nous', 'avons', 'un ordinateur.'], ['Vous', 'avez', 'un vélo ?'], ['Elles', 'ont', 'deux chats.'], ['Tu', 'as', 'un chien ?'], ["J'", 'ai', 'une sœur.'], ['Ma sœur', 'a', 'un livre.']].forEach(function (r) {
    var sep = r[0].slice(-1) === "'" ? '' : ' ';
    add({ level: 3, type: 'gap', prompt: r[0] + sep + '___ ' + r[2], answer: r[1], explain: r[0] + sep + r[1] + ' ' + r[2], hint: r[0] === 'Ma sœur' ? 'Ma sœur = elle.' : 'Sujeto: ' + r[0].replace("'", '') + '.', tags: ['avoir'] });
  });
  [['Il ___ un vélo.', 'a', 'il → a.'], ['Nous ___ une boîte.', 'avons', 'nous → avons.'], ['Mes amis ___ un ballon.', 'ont', 'Mes amis = ils → ont.']].forEach(function (r) {
    add({ level: 3, type: 'gap', prompt: r[0], answer: r[1], explain: r[2], hint: 'Sujeto → forma de avoir.', tags: ['avoir'] });
  });
  add({ level: 3, type: 'truefalse', prompt: 'Nous avez un chien.', answer: false, explain: 'nous → avons: Nous avons un chien.', hint: 'nous → -ons.', tags: ['avoir'] });
  add({ level: 3, type: 'truefalse', prompt: 'Est-ce que tu as un vélo ?', answer: true, explain: 'Bien: Est-ce que + tu as.', hint: 'Revisa la puerta y el verbo.', tags: ['questions'] });
  add({ level: 3, type: 'gap', prompt: "Je ___ pas de sac. (no tengo)", answer: "n'ai", explain: "Je n'ai pas de sac.", hint: "ne + ai → …", tags: ['negation'] });
  add({ level: 3, type: 'gap', prompt: "Vous n'avez pas ___ chat.", answer: 'de', explain: 'Después de pas: de.', hint: 'Después de pas…', tags: ['negation'] });
  [['Ils ___ deux chiens. (tienen)', 'ont'], ['Elles ___ un jardin. (tienen)', 'ont'], ['Ils ___ une maison. (tienen)', 'ont']].forEach(function (r) {
    add({ level: 3, type: 'gap', prompt: r[0], answer: r[1], explain: 'ils / elles → ont (suena con z: «il-z-on»).', hint: 'ils / elles → ¿?', tags: ['avoir'] });
  });
  add({ level: 3, type: 'gap', prompt: 'Est-ce que vous ___ un chat ?', answer: 'avez', explain: 'Est-ce que vous avez un chat ?', hint: 'vous → ¿?', tags: ['questions'] });
  add({ level: 3, type: 'choice', prompt: '¿Cuál está bien?', options: ["Il a un chien mais il n'a pas de jardin.", 'Il a un chien mais il ne a pas de jardin.', "Il a un chien mais il n'a pas un jardin.", "Il as un chien mais il n'a pas de jardin."], answer: "Il a un chien mais il n'a pas de jardin.",
    explain: "Il a (tiene) + il n'a pas de (no tiene).", hint: "Revisa il a, n' y de.", tags: ['avoir', 'negation'] });

  PC.bank = PC.bank || {};
  PC.bank.avoir = items;
})(window.PC);
