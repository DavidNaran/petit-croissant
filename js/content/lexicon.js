/* lexicon.js — Vocabulario fijo y pequeño (para no cargar la lectura) y utilidades de gramática.
   Cada sustantivo va SIEMPRE con su artículo: el artículo decide au / à la / du / de la. */
(function (PC) {
  'use strict';

  /* ---------- Preposiciones de lugar (núcleo) ---------- */
  // ref: sustantivo de su escena fija · de: la preposición termina en "de" (contrae con le/les)
  var PREPS = [
    { id: 'sur', fr: 'sur', es: 'encima de / sobre', ref: 'table', icon: '⬆️' },
    { id: 'sous', fr: 'sous', es: 'debajo de', ref: 'table', icon: '⬇️' },
    { id: 'dans', fr: 'dans', es: 'dentro de', ref: 'boite', icon: '📥' },
    { id: 'devant', fr: 'devant', es: 'delante de', ref: 'boite', icon: '🔜' },
    { id: 'derriere', fr: 'derrière', es: 'detrás de', ref: 'boite', icon: '🔙' },
    { id: 'entre', fr: 'entre', es: 'entre', ref: 'boites', icon: '↔️' },
    { id: 'a-cote', fr: 'à côté de', es: 'al lado de', de: true, ref: 'boite', icon: '👫' },
    { id: 'pres', fr: 'près de', es: 'cerca de', de: true, ref: 'maison', icon: '📍' },
    { id: 'loin', fr: 'loin de', es: 'lejos de', de: true, ref: 'maison', icon: '🔭' },
    { id: 'en-face', fr: 'en face de', es: 'enfrente de', de: true, ref: 'ecole', icon: '🪞' },
    { id: 'milieu', fr: 'au milieu de', es: 'en medio de', de: true, ref: 'place', icon: '🎯' },
    { id: 'gauche', fr: 'à gauche de', es: 'a la izquierda de', de: true, ref: 'boite', icon: '⬅️' },
    { id: 'droite', fr: 'à droite de', es: 'a la derecha de', de: true, ref: 'boite', icon: '➡️' }
  ];

  /* ---------- Sustantivos (28) ---------- */
  // g: m | f | v (empieza por vocal o h muda: l') | pl
  var NOUNS = [
    ['chat', 'le chat', 'm', 'el gato', '🐱'], ['chien', 'le chien', 'm', 'el perro', '🐶'],
    ['boite', 'la boîte', 'f', 'la caja', '📦'], ['boites', 'les deux boîtes', 'pl', 'las dos cajas', '📦'],
    ['table', 'la table', 'f', 'la mesa', '🍽️'], ['chaise', 'la chaise', 'f', 'la silla', '🪑'],
    ['lit', 'le lit', 'm', 'la cama', '🛏️'], ['sac', 'le sac', 'm', 'la mochila', '🎒'],
    ['fenetre', 'la fenêtre', 'f', 'la ventana', '🪟'], ['porte', 'la porte', 'f', 'la puerta', '🚪'],
    ['canape', 'le canapé', 'm', 'el sofá', '🛋️'], ['armoire', "l'armoire", 'v', 'el armario', '🗄️'],
    ['bureau', 'le bureau', 'm', 'el escritorio', '🖊️'], ['livre', 'le livre', 'm', 'el libro', '📕'],
    ['lampe', 'la lampe', 'f', 'la lámpara', '💡'], ['tableau', 'le tableau', 'm', 'la pizarra', '🧑‍🏫'],
    ['ordinateur', "l'ordinateur", 'v', 'el ordenador', '💻'], ['ecole', "l'école", 'v', 'el colegio', '🏫'],
    ['maison', 'la maison', 'f', 'la casa', '🏠'], ['parc', 'le parc', 'm', 'el parque', '🌳'],
    ['place', 'la place', 'f', 'la plaza', '⛲'], ['boulangerie', 'la boulangerie', 'f', 'la panadería', '🥐'],
    ['piscine', 'la piscine', 'f', 'la piscina', '🏊'], ['cinema', 'le cinéma', 'm', 'el cine', '🎬'],
    ['hopital', "l'hôpital", 'v', 'el hospital', '🏥'], ['magasins', 'les magasins', 'pl', 'las tiendas', '🏪'],
    ['arbres', 'les arbres', 'pl', 'los árboles', '🌳'], ['jardin', 'le jardin', 'm', 'el jardín', '🌷']
  ].map(function (r) {
    var word = r[1].replace(/^(le|la|les deux|les|l')\s?/, '');
    return { id: r[0], fr: r[1], word: word, g: r[2], es: r[3], emoji: r[4] };
  });

  /* ---------- Ciudades y países ---------- */
  var CITIES = [['Paris', 'París'], ['Madrid', 'Madrid'], ['Londres', 'Londres'], ['Rome', 'Roma'], ['Lisbonne', 'Lisboa'], ['Barcelone', 'Barcelona'], ['Berlin', 'Berlín']];
  var COUNTRIES = [
    ['France', 'la France', 'f', 'Francia', '🇫🇷'], ['Espagne', "l'Espagne", 'f', 'España', '🇪🇸'], ['Italie', "l'Italie", 'f', 'Italia', '🇮🇹'],
    ['Angleterre', "l'Angleterre", 'f', 'Inglaterra', '🏴'], ['Allemagne', "l'Allemagne", 'f', 'Alemania', '🇩🇪'], ['Belgique', 'la Belgique', 'f', 'Bélgica', '🇧🇪'],
    ['Portugal', 'le Portugal', 'm', 'Portugal', '🇵🇹'], ['Canada', 'le Canada', 'm', 'Canadá', '🇨🇦'], ['Maroc', 'le Maroc', 'm', 'Marruecos', '🇲🇦'],
    ['Japon', 'le Japon', 'm', 'Japón', '🇯🇵'], ['Brésil', 'le Brésil', 'm', 'Brasil', '🇧🇷'], ['Mexique', 'le Mexique', 'm', 'México', '🇲🇽'],
    ['États-Unis', 'les États-Unis', 'pl', 'Estados Unidos', '🇺🇸'], ['Pays-Bas', 'les Pays-Bas', 'pl', 'Países Bajos', '🇳🇱']
  ].map(function (r) { return { name: r[0], fr: r[1], g: r[2], es: r[3], flag: r[4] }; });

  /* ---------- Avoir y être ---------- */
  var AVOIR = [
    { subj: 'je', form: 'ai', full: "j'ai", es: 'yo tengo' }, { subj: 'tu', form: 'as', full: 'tu as', es: 'tú tienes' },
    { subj: 'il', form: 'a', full: 'il a', es: 'él tiene' }, { subj: 'elle', form: 'a', full: 'elle a', es: 'ella tiene' },
    { subj: 'on', form: 'a', full: 'on a', es: 'nosotros tenemos (informal)' },
    { subj: 'nous', form: 'avons', full: 'nous avons', es: 'nosotros tenemos' }, { subj: 'vous', form: 'avez', full: 'vous avez', es: 'vosotros tenéis / usted tiene' },
    { subj: 'ils', form: 'ont', full: 'ils ont', es: 'ellos tienen' }, { subj: 'elles', form: 'ont', full: 'elles ont', es: 'ellas tienen' }
  ];
  var AVOIR_FORMS = ['ai', 'as', 'a', 'avons', 'avez', 'ont'];
  var ETRE_FORMS = ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'];

  function noun(id) { return NOUNS.filter(function (n) { return n.id === id; })[0]; }
  function prep(id) { return PREPS.filter(function (p) { return p.id === id; })[0]; }
  function country(name) { return COUNTRIES.filter(function (c) { return c.name === name; })[0]; }

  /** "de" + sustantivo con contracción: du lit, de la table, de l'école, des magasins */
  function deN(n) {
    if (n.g === 'm') return 'du ' + n.word;
    if (n.g === 'f') return 'de la ' + n.word;
    if (n.g === 'v') return "de l'" + n.word;
    return 'des ' + n.fr.replace(/^les /, '');
  }
  /** "à" + sustantivo con contracción: au parc, à la piscine, à l'école, aux magasins */
  function aN(n) {
    if (n.g === 'm') return 'au ' + n.word;
    if (n.g === 'f') return 'à la ' + n.word;
    if (n.g === 'v') return "à l'" + n.word;
    return 'aux ' + n.fr.replace(/^les /, '');
  }
  /** Solo la parte que contrae: du / de la / de l' / des */
  function deArt(n) { return { m: 'du', f: 'de la', v: "de l'", pl: 'des' }[n.g]; }
  function aArt(n) { return { m: 'au', f: 'à la', v: "à l'", pl: 'aux' }[n.g]; }
  /** Preposición + sustantivo: "sur la table", "à côté du lit", "au milieu de la place" */
  function place(p, n) {
    if (typeof p === 'string') p = prep(p);
    if (typeof n === 'string') n = noun(n);
    if (!p.de) return p.fr + ' ' + n.fr;
    return p.fr.replace(/ de$/, '') + ' ' + deN(n);
  }
  /** Preposición para un país o ciudad: en France, au Portugal, aux États-Unis, à Paris */
  function countryPrep(c) { return c.g === 'pl' ? 'aux' : c.g === 'm' ? 'au' : 'en'; }
  function countryPlace(c) { return countryPrep(c) + ' ' + (c.g === 'pl' ? c.fr.replace(/^les /, '') : c.name); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  PC.lex = {
    PREPS: PREPS, NOUNS: NOUNS, CITIES: CITIES, COUNTRIES: COUNTRIES, AVOIR: AVOIR,
    AVOIR_FORMS: AVOIR_FORMS, ETRE_FORMS: ETRE_FORMS,
    noun: noun, prep: prep, country: country, deN: deN, aN: aN, deArt: deArt, aArt: aArt,
    place: place, countryPrep: countryPrep, countryPlace: countryPlace, cap: cap,
    /** Frase fija de la escena de cada preposición. */
    sceneSentence: function (id) { var p = prep(id); return 'Le chat est ' + place(p, noun(p.ref)) + '.'; }
  };
  /** Compatibilidad: la lista "vocab" de la app son las 13 preposiciones (fichas con escena). */
  PC.vocab = {
    list: PREPS, ids: PREPS.map(function (p) { return p.id; }),
    get: function (id) { return prep(id) || null; }
  };
})(window.PC);
