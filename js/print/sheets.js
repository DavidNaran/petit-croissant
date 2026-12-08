/* sheets.js — Fichas A4 imprimibles con solucionario en página aparte.
   Cada ficha usa una semilla: la misma semilla produce exactamente la misma ficha.
   El francés se construye con las utilidades de PC.lex (au/du/de la…) para que siempre sea correcto. */
(function (PC) {
  'use strict';
  var h = PC.h;
  var L = PC.lex;

  var SHEETS = [
    { id: 'preps', title: 'Preposiciones con dibujos', icon: '📍', desc: 'Mira el dibujo y escribe dónde está el gato.' },
    { id: 'contr', title: 'au, à la, aux, du, de la, des', icon: '🧩', desc: 'Completa las frases con la palabra que se junta.' },
    { id: 'avoir', title: 'El verbo avoir', icon: '🎵', desc: 'Tabla para rellenar, huecos y negaciones.' },
    { id: 'aa', title: 'Negación y preguntas con avoir', icon: '❓', desc: 'Frases con ne… pas de y preguntas con Est-ce que.' },
    { id: 'mini', title: 'Mini examen', icon: '📝', desc: 'Una hoja con las seis partes del examen (A-F).' }
  ];

  /* ---------- Piezas comunes ---------- */
  function head(title, grade) {
    return h('div', { class: 'sheet-head' },
      h('div', null, h('h1', null, title), h('div', { class: 'name-line' }, 'Français · 6.º de Primaria')),
      grade ? h('div', { class: 'grade-p' }, 'Nota: ____ / 10') : null,
      h('div', { class: 'name-line' }, 'Nombre: ____________________', h('br'), 'Fecha: ______________'));
  }
  function keyHead(title, seed) {
    return h('div', { class: 'sheet-head' },
      h('div', null, h('h1', null, 'Solucionario · ' + title), h('div', { class: 'name-line' }, 'Para el profesor o la familia · ficha n.º ' + seed)));
  }
  function foot(seed) { return h('p', { class: 'foot' }, 'Petit Croissant · ficha n.º ' + seed); }
  function line(cls) { return h('span', { class: 'line' + (cls ? ' ' + cls : '') }); }
  /** Convierte "Il ___ un chien." en texto con una raya para escribir. */
  function withLines(text) {
    var span = h('span');
    String(text).split(/(_{3,})/).forEach(function (p) {
      if (/^_{3,}$/.test(p)) span.appendChild(line());
      else if (p) span.appendChild(document.createTextNode(p));
    });
    return span;
  }
  function bankBox(words) {
    return h('div', { class: 'bank-p' }, h('b', null, 'Palabras: '), words.map(function (w) { return h('span', { class: 'tile-p' }, w); }));
  }
  function pick(list, n, rnd) { return PC.shuffle(list, rnd).slice(0, n); }
  /** Toma n elementos procurando variedad de género (m, f, v, pl). */
  function pickByGender(list, plan, rnd) {
    var out = [];
    Object.keys(plan).forEach(function (g) {
      out = out.concat(pick(list.filter(function (x) { return x.g === g; }), plan[g], rnd));
    });
    return PC.shuffle(out, rnd);
  }

  /** Un bloque: título con instrucción + lista numerada. items: [{prompt, answer, full}] */
  function block(title, items, opts) {
    opts = opts || {};
    var frag = document.createDocumentFragment();
    frag.appendChild(h('h2', null, title));
    if (opts.bank) frag.appendChild(bankBox(opts.bank));
    var ol = h('ol', { class: opts.cls || null });
    items.forEach(function (it) {
      var li = h('li');
      if (it.node) li.appendChild(it.node);
      else li.appendChild(withLines(it.prompt));
      if (it.long) li.appendChild(line('long'));
      ol.appendChild(li);
    });
    frag.appendChild(ol);
    return { node: frag, key: { title: title, items: items } };
  }
  function keyPage(meta, seed, blocks) {
    var page = h('section', { class: 'sheet key-sheet' }, keyHead(meta.title, seed));
    blocks.forEach(function (b) {
      page.appendChild(h('h2', null, b.title));
      page.appendChild(h('ol', { class: 'key' }, b.items.map(function (it) {
        return h('li', null, h('span', { class: 'ans' }, it.answer), it.full && it.full !== it.answer ? h('span', { class: 'why' }, ' — ' + it.full) : null);
      })));
    });
    return page;
  }

  /* ---------- Generadores de ejercicios (devuelven {prompt, answer, full}) ---------- */
  var DE_PREPS = ['a-cote', 'pres', 'loin', 'en-face', 'gauche', 'droite'];
  var WHO = ['Le chat', 'Le chien', 'Le sac', 'Le livre'];
  var PLACES = ['parc', 'cinema', 'jardin', 'piscine', 'boulangerie', 'maison', 'ecole', 'hopital', 'magasins'];
  var OBJECTS = ['lit', 'bureau', 'canape', 'sac', 'table', 'fenetre', 'porte', 'chaise', 'lampe', 'armoire', 'ordinateur', 'ecole', 'magasins', 'arbres'];

  /** Escena: "Le chat est ___ la table." → respuesta "sur". */
  function sceneItem(id) {
    var p = L.prep(id), n = L.noun(p.ref);
    // Con femenino, l' o les no hay contracción: "à côté de la boîte" = "à côté de" + "la boîte".
    var tail = p.de && n.g !== 'm' && n.g !== 'pl' ? n.fr : (p.de ? L.deN(n) : n.fr);
    var gapAns = p.de && (n.g === 'm' || n.g === 'pl') ? p.fr.replace(/ de$/, '') : p.fr;
    return { scene: id, prompt: 'Le chat est ___ ' + tail + '.', answer: gapAns, full: L.sceneSentence(id) };
  }
  function sceneNode(it) {
    return h('div', { class: 'scene-cell' }, h('span', { class: 'scene-p', html: PC.art.scene(it.scene) }), h('div', null, withLines(it.prompt)));
  }
  /** "Le chien est à côté ___ lit. (le lit)" → "du" */
  function deItem(who, prepId, n) {
    var p = L.prep(prepId), headP = p.fr.replace(/ de$/, '');
    var art = L.deArt(n), word = n.g === 'pl' ? n.fr.replace(/^les /, '') : n.word;
    return { prompt: who + ' est ' + headP + ' ___ ' + word + '. (' + n.fr + ')', answer: art, full: who + ' est ' + L.place(p, n) + '.' };
  }
  /** "Le chien est ___ parc. (le parc)" → "au" */
  function aItem(who, n) {
    var word = n.g === 'pl' ? n.fr.replace(/^les /, '') : n.word;
    return { prompt: who + ' est ___ ' + word + '. (' + n.fr + ')', answer: L.aArt(n), full: who + ' est ' + L.aN(n) + '.' };
  }
  /** Preposición en una frase: "Le chien est ___ la table. (debajo de)" → "sous". */
  function prepSentence(who, p, n) {
    var contracts = p.de && (n.g === 'm' || n.g === 'pl');
    var tail = contracts ? L.deN(n) : n.fr;
    return { prompt: who + ' est ___ ' + tail + '. (' + p.es + ')', answer: contracts ? p.fr.replace(/ de$/, '') : p.fr, full: who + ' est ' + L.place(p, n) + '.' };
  }
  function prepSentences(rnd, n) {
    var preps = pick(L.PREPS.filter(function (p) { return p.id !== 'entre'; }), n, rnd);
    var nouns = pick(OBJECTS.filter(function (id) { return id !== 'sac'; }).map(L.noun), n, rnd), whos = PC.shuffle(WHO, rnd);
    return preps.map(function (p, i) { return prepSentence(whos[i % whos.length], p, nouns[i]); });
  }
  function contrDe(rnd, plan) {
    var nouns = pickByGender(OBJECTS.map(L.noun), plan, rnd);
    var preps = PC.shuffle(DE_PREPS, rnd), whos = PC.shuffle(WHO, rnd);
    return nouns.map(function (n, i) {
      var who = whos[i % whos.length];
      if (who === 'Le sac' && n.id === 'sac') who = 'Le chat';
      return deItem(who, preps[i % preps.length], n);
    });
  }
  function contrA(rnd, plan) {
    var nouns = pickByGender(PLACES.map(L.noun), plan, rnd), whos = PC.shuffle(WHO, rnd);
    return nouns.map(function (n, i) { return aItem(whos[i % whos.length], n); });
  }
  var SUBJ = [['Tu', 'as'], ['Il', 'a'], ['Elle', 'a'], ['Nous', 'avons'], ['Vous', 'avez'], ['Ils', 'ont'], ['Elles', 'ont'],
    ['Mon frère', 'a', 'il'], ['Ma sœur', 'a', 'elle'], ['Mes amis', 'ont', 'ils'], ['Mes cousines', 'ont', 'elles']];
  var COMP = ['un chien.', 'une boîte rouge.', 'un vélo.', 'une sœur.', 'un ordinateur.', 'deux livres.', 'un chat.', 'un jardin.', 'une maison.', 'un sac bleu.', 'un frère.', 'une lampe.'];
  function avoirItems(rnd, n) {
    var subs = pick(SUBJ, n, rnd), comps = pick(COMP, n, rnd);
    return subs.map(function (s, i) {
      return { prompt: s[0] + ' ___ ' + comps[i] + (s[2] ? ' (' + s[0].toLowerCase() + ' = ' + s[2] + ')' : ''), answer: s[1], full: s[0] + ' ' + s[1] + ' ' + comps[i] };
    });
  }
  var NEG = [["J'ai un chien.", "Je n'ai pas de chien."], ['Nous avons un jardin.', "Nous n'avons pas de jardin."], ['Elle a une lampe.', "Elle n'a pas de lampe."],
    ['Tu as un sac.', "Tu n'as pas de sac."], ['Vous avez un chat.', "Vous n'avez pas de chat."], ['Ils ont une maison.', "Ils n'ont pas de maison."],
    ['Il a un vélo.', "Il n'a pas de vélo."], ["J'ai une chaise.", "Je n'ai pas de chaise."]];
  function negItems(rnd, n) {
    return pick(NEG, n, rnd).map(function (r) { return { node: h('span', null, r[0], ' → '), long: true, answer: r[1], full: '' }; });
  }
  /** Huecos propios para la negación y las preguntas con avoir. */
  var NEG_OWN = [['Je ___ pas de chat. (no tengo)', "n'ai"], ['Tu ___ pas de sac. (no tienes)', "n'as"], ['Il ___ pas de vélo. (no tiene)', "n'a"],
    ['Nous ___ pas de jardin. (no tenemos)', "n'avons"], ['Vous ___ pas de lampe. (no tenéis)', "n'avez"], ['Elles ___ pas de chien. (no tienen)', "n'ont"],
    ["Elle n'a pas ___ livre.", 'de'], ["Je n'ai pas ___ ordinateur.", "d'"], ["Ils n'ont pas ___ maison.", 'de'], ["Tu n'as pas ___ frère.", 'de']];
  var QST_OWN = [['Est-ce que tu ___ un chien ?', 'as'], ["Est-ce qu'il ___ un vélo ?", 'a'], ["Est-ce qu'elle ___ une sœur ?", 'a'],
    ['Est-ce que nous ___ un livre ?', 'avons'], ['Est-ce que vous ___ un jardin ?', 'avez'], ["Est-ce qu'ils ___ un chat ?", 'ont'],
    ["Est-ce qu'elles ___ une maison ?", 'ont'], ['Est-ce que ta sœur ___ un ordinateur ?', 'a']];
  var QTR = [['Tu as un chien.', 'Est-ce que tu as un chien ?'], ['Vous avez un jardin.', 'Est-ce que vous avez un jardin ?'], ['Il a un vélo.', "Est-ce qu'il a un vélo ?"],
    ['Elles ont une maison.', "Est-ce qu'elles ont une maison ?"], ['Nous avons un livre.', 'Est-ce que nous avons un livre ?'], ['Elle a un frère.', "Est-ce qu'elle a un frère ?"]];
  function ownGaps(rows) {
    return rows.map(function (r) { return { prompt: r[0], answer: r[1], full: r[0].replace(/\s*\([^)]*\)\s*$/, '').replace('___', r[1]).replace("d' ", "d'") }; });
  }
  function questionItems(rnd, n) {
    return pick(QTR, n, rnd).map(function (r) { return { node: h('span', null, r[0], ' → '), long: true, answer: r[1], full: '' }; });
  }
  /** Frases para ordenar: solo avoir o «sustantivo + est + preposición». */
  var ORD_OWN = [['Le chat', 'est', 'sous', 'la table'], ['Mon frère', 'a', 'un vélo'], ['Le chien', 'est', 'devant', 'la maison'], ['Nous', 'avons', 'un jardin'],
    ['Le livre', 'est', 'dans', 'le sac'], ['Elles', 'ont', 'deux chats'], ['La lampe', 'est', 'sur', 'le bureau'], ['Tu', 'as', 'une sœur']];
  function orderItem(rnd) {
    var c = pick(ORD_OWN, 1, rnd)[0], s = { chunks: c, answer: c.join(' ') + '.' };
    var tiles = h('div', { class: 'tiles-p' }, PC.shuffleDifferent(s.chunks, rnd).map(function (c) { return h('span', { class: 'tile-p' }, c); }));
    return { node: tiles, long: true, answer: s.answer, full: '' };
  }

  /* ---------- Fichas ---------- */
  function sheetPreps(rnd) {
    var ids = pick(L.PREPS.map(function (p) { return p.id; }), 6, rnd);
    var items = ids.map(sceneItem);
    var bank = PC.shuffle(items.map(function (it) { return it.answer; }), rnd);
    var b1 = block('1. Mira el dibujo. Escribe dónde está el gato.', items.map(function (it) { return Object.assign({}, it, { node: sceneNode(it) }); }), { bank: bank, cls: 'scenes' });
    var rest = pick(L.PREPS.filter(function (p) { return ids.indexOf(p.id) < 0; }), 4, rnd);
    var b2 = block('2. Escribe la preposición en francés.', rest.map(function (p) { return { prompt: p.es + ' = ___', answer: p.fr, full: '' }; }), { cls: 'cols' });
    return [b1, b2];
  }
  function sheetContr(rnd) {
    var b1 = block('1. Completa con du, de la, de l\' o des.', contrDe(rnd, { m: 2, f: 2, v: 1, pl: 1 }), { bank: ['du', 'de la', "de l'", 'des'] });
    var b2 = block('2. Completa con au, à la, à l\' o aux.', contrA(rnd, { m: 2, f: 2, v: 1, pl: 1 }), { bank: ['au', 'à la', "à l'", 'aux'] });
    return [b1, b2];
  }
  function sheetAvoir(rnd) {
    var rows = [["j'", 'ai'], ['tu', 'as'], ['il / elle / on', 'a'], ['nous', 'avons'], ['vous', 'avez'], ['ils / elles', 'ont']];
    var table = h('table', { class: 'conj-p' }, [0, 1, 2].map(function (i) {
      return h('tr', null, [rows[i], rows[i + 3]].map(function (r) { return [h('td', { class: 'subj' }, r[0]), h('td', null, line())]; }));
    }));
    var b1 = block('1. Escribe el verbo avoir (tener).', [{ node: table, answer: rows.map(function (r) { return (r[0] === "j'" ? "j'" : r[0] + ' ') + r[1]; }).join(' · '), full: '' }], { cls: 'plain' });
    var b2 = block('2. Completa con as, a, avons, avez u ont.', avoirItems(rnd, 6), { bank: ['as', 'a', 'avons', 'avez', 'ont'] });
    var b3 = block('3. Escribe la frase en negativo (ne… pas de).', negItems(rnd, 3));
    return [b1, b2, b3];
  }
  function sheetAa(rnd) {
    var b1 = block('1. Completa la negación: ne… pas de (no tener).', pick(ownGaps(NEG_OWN), 6, rnd), { bank: ["n'ai", "n'as", "n'a", "n'avons", "n'avez", "n'ont", 'de', "d'"] });
    var b2 = block('2. Completa la pregunta con el verbo avoir.', pick(ownGaps(QST_OWN), 5, rnd), { bank: ['as', 'a', 'avons', 'avez', 'ont'] });
    var b3 = block('3. Escribe la pregunta con Est-ce que.', questionItems(rnd, 3));
    return [b1, b2, b3];
  }
  function sheetMini(rnd) {
    var S = PC.exams && PC.exams.SECTIONS ? PC.exams.SECTIONS : {};
    function t(k, fb, instr) { return (S[k] ? S[k].letter : fb) + '. ' + instr; }
    var scenes = pick(L.PREPS.map(function (p) { return p.id; }), 2, rnd).map(sceneItem);
    var bA = block(t('lieu', 'A', 'Escribe dónde está el gato.'), scenes.map(function (it) { return Object.assign({}, it, { node: sceneNode(it) }); }), { cls: 'scenes scenes-sm' });
    var bB = block(t('contr', 'B', 'Completa con du, de la, des, au, à la o aux.'), [contrDe(rnd, { m: 1 })[0], contrA(rnd, { pl: 1, f: 1 })[0]]);
    var bC = block(t('frase', 'C', 'Escribe la preposición en francés.'), prepSentences(rnd, 2));
    var bD = block(t('avoir', 'D', 'Completa con el verbo avoir.'), avoirItems(rnd, 2));
    var bE = block(t('expr', 'E', 'Escribe la frase en negativo.'), negItems(rnd, 1));
    var qs = pick(ownGaps(QST_OWN), 1, rnd);
    var bF = block(t('aa', 'F', 'Completa la pregunta. Después ordena la frase.'), qs.concat([orderItem(rnd)]));
    return [bA, bB, bC, bD, bE, bF];
  }
  var MAKERS = { preps: sheetPreps, contr: sheetContr, avoir: sheetAvoir, aa: sheetAa, mini: sheetMini };

  /** Genera las páginas de una ficha. Devuelve [página, (solucionario)] */
  function build(id, seed, withSolutions) {
    seed = seed || 1;
    var meta = SHEETS.filter(function (s) { return s.id === id; })[0] || SHEETS[0];
    var rnd = PC.rng(seed * 7919 + SHEETS.indexOf(meta) + 1);
    var blocks = MAKERS[meta.id](rnd);
    var sheet = h('section', { class: 'sheet' + (meta.id === 'mini' ? ' compact' : '') }, head(meta.title, meta.id === 'mini'));
    blocks.forEach(function (b) { sheet.appendChild(b.node); });
    sheet.appendChild(foot(seed));
    var pages = [sheet];
    if (withSolutions) pages.push(keyPage(meta, seed, blocks.map(function (b) { return b.key; })));
    return pages;
  }

  PC.sheets = { SHEETS: SHEETS, build: build };
})(window.PC);
