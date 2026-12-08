/* grammar-cards.js — 10 fichas de gramática en 4 pasos.
   1 Explicación con esquema · 2 Ejemplos y resueltos · 3 Errores frecuentes y truco · 4 Práctica.
   Cada paso 1-3 termina con un mini "¿Lo has pillado?" de un toque (checks[0..2]).
   scheme: filas de bloques {t: texto (admite <u class="end">), k: subj|verb|neg|prep|contr|other|arrow, s: etiqueta}
   Las terminaciones de avoir y las contracciones se marcan con subrayado + color (nunca solo color). */
(function (PC) {
  'use strict';
  function ch(prompt, options, answer, explain, hint, extra) { return Object.assign({ type: 'choice', prompt: prompt, options: options, answer: answer, explain: explain, hint: hint }, extra || {}); }
  function sc(scene, options, hint) {
    var s = PC.lex.sceneSentence(scene), p = PC.lex.prep(scene);
    return { type: 'choice', scene: scene, prompt: s.replace(p.fr.replace(/ de$/, ''), '___').replace('___ de ', '___ ').replace('___ du ', '___ '), options: options, answer: p.fr, explain: s + ' = ' + PC.art.sceneLabel(scene) + '.', hint: hint || 'Mira dónde está el gato respecto a ' + PC.lex.noun(p.ref).fr + '.', tags: [scene, 'lieu'] };
  }
  function gap(prompt, bank, answer, explain, hint, extra) { return Object.assign({ type: 'gap', prompt: prompt, bank: bank, answer: answer, explain: explain, hint: hint }, extra || {}); }
  function tf(prompt, answer, explain, hint) { return { type: 'truefalse', prompt: prompt, answer: answer, explain: explain, hint: hint }; }
  function chk(q, options, answer, why) { return { q: q, options: options, answer: answer, why: why }; }
  var E = function (t) { return '<u class="end">' + t + '</u>'; };
  var K = function (t) { return '<u class="contr">' + t + '</u>'; };

  var C = [
    /* ===================== PREPOSICIONES ===================== */
    {
      id: 'prepositions', title: 'Prépositions de lieu', icon: '📍', group: 'preps', tag: 'lieu',
      short: 'Dónde está algo: sur, sous, dans…',
      explain: [
        'Las <b>prépositions de lieu</b> dicen <b>dónde está</b> algo.',
        'Se usan así: <b>quién + est + preposición + lugar</b>.',
        'Algunas terminan en <b>de</b>: à côté de, près de, loin de, en face de, au milieu de, à gauche de, à droite de.'
      ],
      scheme: [[{ t: 'Le chat', k: 'subj', s: 'quién' }, { t: 'est', k: 'verb', s: 'está' }, { t: 'sous', k: 'prep', s: 'dónde' }, { t: 'la table', k: 'other', s: 'lugar' }],
               [{ t: 'Le sac', k: 'subj', s: 'quién' }, { t: 'est', k: 'verb', s: 'está' }, { t: 'à côté de', k: 'prep', s: 'dónde (un bloque)' }, { t: 'la porte', k: 'other', s: 'lugar' }]],
      examples: [
        ['Le chat est sur la table.', 'El gato está encima de la mesa.'],
        ['Le chat est dans la boîte.', 'El gato está dentro de la caja.'],
        ['Le chien est devant la porte.', 'El perro está delante de la puerta.'],
        ['La lampe est à côté de la fenêtre.', 'La lámpara está al lado de la ventana.'],
        ["La boulangerie est en face de l'école.", 'La panadería está enfrente del colegio.']
      ],
      solved: [
        { q: 'Le chat est ___ la table. (encima)', a: 'sur', why: 'Encima de = sur.' },
        { q: 'Le livre est ___ le sac. (dentro)', a: 'dans', why: 'Dentro de = dans.' },
        { q: 'La chaise est ___ la porte. (al lado)', a: 'à côté de', why: 'Al lado de = à côté de (tres palabras, un solo bloque).' }
      ],
      mistakes: [
        { wrong: 'Le chat est sur de la table.', right: 'Le chat est sur la table.', why: 'sur, sous, dans, devant, derrière y entre NO llevan de.' },
        { wrong: 'Le sac est à côté la porte.', right: 'Le sac est à côté de la porte.', why: 'à côté de lleva siempre de.' },
        { wrong: 'Le chat est sous la table. (si está encima)', right: 'Le chat est sur la table.', why: 'sur = encima · sous = debajo.' }
      ],
      trick: { icon: '🕳️', text: 'En sOUs, la «ou» es como un agujero: el gato se esconde DEBAJO. Sur es corto y está arriba, como un sombrero.' },
      checks: [
        chk('¿Cuál termina en «de»?', ['à côté de', 'sur'], 'à côté de', 'à côté de lleva de; sur no.'),
        chk('Le chat est dans la boîte =', ['El gato está dentro de la caja.', 'El gato está detrás de la caja.'], 'El gato está dentro de la caja.', 'dans = dentro de.'),
        chk('¿Cuál está bien?', ['Le chat est dans la boîte.', 'Le chat est dans de la boîte.'], 'Le chat est dans la boîte.', 'dans no lleva de.')
      ],
      practice: [
        sc('sur', ['sur', 'dans']), sc('dans', ['dans', 'entre']), sc('a-cote', ['à côté de', 'sous']),
        sc('devant', ['devant', 'loin de']),
        tf('Le chat est sur de la table.', false, 'Sobra de: Le chat est sur la table.', '¿sur lleva de?')
      ]
    },
    {
      id: 'contractions', title: 'Contractions', icon: '🧲', group: 'preps', tag: 'contraction',
      short: 'au · aux · du · des',
      explain: [
        'Cuando <b>à</b> o <b>de</b> van delante de <b>le</b> o <b>les</b>, se juntan en una sola palabra.',
        'à + le = ' + K('au') + ' · à + les = ' + K('aux') + ' · de + le = ' + K('du') + ' · de + les = ' + K('des'),
        'Con <b>la</b> y con <b>l\'</b> no se juntan: à la, à l\', de la, de l\'.'
      ],
      scheme: [
        [{ t: 'à', k: 'prep' }, { t: '+', k: 'arrow' }, { t: 'le', k: 'other', s: 'masculino' }, { t: '=', k: 'arrow' }, { t: K('au'), k: 'contr', s: 'au parc' }],
        [{ t: 'à', k: 'prep' }, { t: '+', k: 'arrow' }, { t: 'les', k: 'other', s: 'plural' }, { t: '=', k: 'arrow' }, { t: K('aux'), k: 'contr', s: 'aux magasins' }],
        [{ t: 'de', k: 'prep' }, { t: '+', k: 'arrow' }, { t: 'le', k: 'other', s: 'masculino' }, { t: '=', k: 'arrow' }, { t: K('du'), k: 'contr', s: 'à côté du lit' }],
        [{ t: 'de', k: 'prep' }, { t: '+', k: 'arrow' }, { t: 'les', k: 'other', s: 'plural' }, { t: '=', k: 'arrow' }, { t: K('des'), k: 'contr', s: 'loin des magasins' }],
        [{ t: 'à la · à l\' · de la · de l\'', k: 'other', s: 'femenino o vocal: no se juntan' }]
      ],
      examples: [
        ['Le sac est à côté du lit.', 'La mochila está al lado de la cama.'],
        ['Le chat est près de la fenêtre.', 'El gato está cerca de la ventana.'],
        ["La boulangerie est en face de l'école.", 'La panadería está enfrente del colegio.'],
        ['La maison est loin des magasins.', 'La casa está lejos de las tiendas.'],
        ['Je vais au parc.', 'Voy al parque.']
      ],
      solved: [
        { q: 'Le sac est à côté ___ lit. (le lit)', a: 'du', why: 'de + le = du.' },
        { q: 'Je vais ___ piscine. (la piscine)', a: 'à la', why: 'Femenino: à la, sin contracción.' },
        { q: 'La maison est loin ___ magasins. (les magasins)', a: 'des', why: 'de + les = des.' }
      ],
      mistakes: [
        { wrong: 'Le sac est à côté de le lit.', right: 'Le sac est à côté du lit.', why: 'de + le se convierte en du.' },
        { wrong: 'Je vais à le parc.', right: 'Je vais au parc.', why: 'à + le se convierte en au.' },
        { wrong: 'La maison est loin de les magasins.', right: 'La maison est loin des magasins.', why: 'de + les se convierte en des.' }
      ],
      trick: { icon: '🧲', text: 'le y les son imanes: se pegan a «à» y a «de». la y l\' no se pegan nunca.' },
      checks: [
        chk('à + le =', ['au', 'à la'], 'au', 'à + le = au.'),
        chk('de + les =', ['des', 'de la'], 'des', 'de + les = des.'),
        chk('¿Cuál está bien?', ['près de la porte', 'près du la porte'], 'près de la porte', 'Con la no hay contracción.')
      ],
      practice: [
        ch('Le sac est à côté ___ lit. (le lit)', ['du', 'de la'], 'du', 'de + le = du.', '¿le o la?', { tags: ['contraction'] }),
        ch('Je vais ___ parc. (le parc)', ['au', 'à la'], 'au', 'à + le = au.', 'le parc es masculino.', { tags: ['contraction'] }),
        ch('Le chat est près ___ fenêtre. (la fenêtre)', ['de la', 'du'], 'de la', 'Femenino: de la.', 'la fenêtre es femenino.', { tags: ['contraction'] }),
        ch("La boulangerie est en face ___ école. (l'école)", ["de l'", 'du'], "de l'", "Vocal: de l'.", 'école empieza por vocal.', { tags: ['contraction'] }),
        tf('Je vais à le cinéma.', false, 'à + le = au: Je vais au cinéma.', '¿Se juntan à y le?')
      ]
    },
    {
      id: 'villes', title: 'Villes et pays', icon: '🌍', group: 'preps', tag: 'pays',
      short: 'à Paris · en France · au Portugal',
      explain: [
        'Ciudades: siempre <b>à</b> → à Paris, à Madrid.',
        'Países femeninos (casi todos los que acaban en -e): <b>en</b> → en France, en Espagne.',
        'Países masculinos: ' + K('au') + ' → au Portugal. Países en plural: ' + K('aux') + ' → aux États-Unis.'
      ],
      scheme: [
        [{ t: 'ciudad', k: 'other', s: 'Paris' }, { t: '→', k: 'arrow' }, { t: 'à', k: 'prep', s: 'à Paris' }],
        [{ t: 'la France', k: 'other', s: 'femenino' }, { t: '→', k: 'arrow' }, { t: 'en', k: 'prep', s: 'en France' }],
        [{ t: 'le Portugal', k: 'other', s: 'masculino' }, { t: '→', k: 'arrow' }, { t: K('au'), k: 'contr', s: 'au Portugal' }],
        [{ t: 'les États-Unis', k: 'other', s: 'plural' }, { t: '→', k: 'arrow' }, { t: K('aux'), k: 'contr', s: 'aux États-Unis' }]
      ],
      examples: [
        ["J'habite à Madrid.", 'Vivo en Madrid.'],
        ['Je vais en France.', 'Voy a Francia.'],
        ['Mon oncle habite au Canada.', 'Mi tío vive en Canadá.'],
        ['Elle va aux États-Unis.', 'Ella va a Estados Unidos.'],
        ['Nous allons à Paris, en France.', 'Vamos a París, en Francia.']
      ],
      solved: [
        { q: "J'habite ___ Londres.", a: 'à', why: 'Londres es una ciudad → à.' },
        { q: 'Je vais ___ Italie.', a: 'en', why: "l'Italie es femenino → en." },
        { q: 'Il va ___ Japon.', a: 'au', why: 'le Japon es masculino → au.' }
      ],
      mistakes: [
        { wrong: 'Je vais à France.', right: 'Je vais en France.', why: 'País femenino → en.' },
        { wrong: "J'habite en Paris.", right: "J'habite à Paris.", why: 'Ciudad → à.' },
        { wrong: 'Il va à le Portugal.', right: 'Il va au Portugal.', why: 'à + le = au.' }
      ],
      trick: { icon: '🌍', text: 'Ciudad → à. País en -e → en. País masculino → au. Plural → aux. (Ojo: le Mexique acaba en -e pero es masculino → au Mexique.)' },
      checks: [
        chk('Paris es una ciudad →', ['à Paris', 'en Paris'], 'à Paris', 'Ciudad → à.'),
        chk('la France →', ['en France', 'au France'], 'en France', 'Femenino → en.'),
        chk('le Canada →', ['au Canada', 'en Canada'], 'au Canada', 'Masculino → au.')
      ],
      practice: [
        ch("J'habite ___ Madrid.", ['à', 'en'], 'à', 'Ciudad → à.', '¿Ciudad o país?', { tags: ['villes'] }),
        ch('Je vais ___ Espagne.', ['en', 'au'], 'en', "l'Espagne es femenino → en.", 'Acaba en -e.', { tags: ['pays'] }),
        ch('Il habite ___ Portugal.', ['au', 'en'], 'au', 'le Portugal es masculino → au.', 'le Portugal', { tags: ['pays'] }),
        ch('Elle va ___ États-Unis.', ['aux', 'au'], 'aux', 'Plural → aux.', 'les États-Unis', { tags: ['pays'] }),
        tf("J'habite en Paris.", false, "Ciudad → à: J'habite à Paris.", '¿Paris es ciudad o país?')
      ]
    },

    /* ===================== AVOIR ===================== */
    {
      id: 'avoir', title: 'Avoir au présent', icon: '🎵', group: 'avoir', tag: 'avoir', table: true,
      short: "j'ai, tu as, il a…",
      explain: [
        '<b>Avoir</b> = tener.',
        'La forma cambia según <b>quién</b> tiene.',
        "Con je, como ai empieza por vocal, se escribe <b>j'ai</b>."
      ],
      scheme: [[{ t: 'Nous', k: 'subj', s: 'quién' }, { t: 'av' + E('ons'), k: 'verb', s: 'tenemos' }, { t: 'un chat', k: 'other', s: 'qué' }]],
      examples: [
        ["J'ai un chat.", 'Tengo un gato.'],
        ['Tu as un sac.', 'Tienes una mochila.'],
        ['Elle a douze ans.', 'Ella tiene doce años.'],
        ['Nous avons une maison.', 'Tenemos una casa.'],
        ['Vous avez un chien.', 'Tenéis un perro.'],
        ['Ils ont deux livres.', 'Ellos tienen dos libros.']
      ],
      solved: [
        { q: 'Nous ___ un jardin.', a: 'avons', why: 'nous → avons (termina en -ons).' },
        { q: 'Tu ___ un chien.', a: 'as', why: 'tu → as.' },
        { q: 'Ils ___ un canapé.', a: 'ont', why: 'ils → ont.' }
      ],
      mistakes: [
        { wrong: 'Je ai un chat.', right: "J'ai un chat.", why: "Delante de vocal, je se convierte en j'." },
        { wrong: 'Nous avez un chien.', right: 'Nous avons un chien.', why: 'nous → -ons; vous → -ez.' },
        { wrong: 'Ils a un sac.', right: 'Ils ont un sac.', why: 'ils / elles → ont.' }
      ],
      trick: { icon: '🎵', text: "Dilo como una canción: j'ai, tu as, il a, nous avons, vous avez, ils ont. Nous → -ons; vous → -ez." },
      checks: [
        chk('nous ___', ['avons', 'ont'], 'avons', 'nous avons.'),
        chk('je + ai =', ["j'ai", 'je ai'], "j'ai", "Delante de vocal: j'ai."),
        chk('ils ___', ['ont', 'a'], 'ont', 'ils ont.')
      ],
      practice: [
        ch("___ un chat.", ["J'ai", 'Je ai'], "J'ai", "Delante de vocal: j'ai.", 'je + vocal…', { tags: ['avoir'] }),
        ch('Nous ___ un jardin.', ['avons', 'ont'], 'avons', 'nous → avons.', 'Termina en -ons.', { tags: ['avoir'] }),
        ch('Elle ___ un chien.', ['a', 'as'], 'a', 'il / elle / on → a.', 'elle = él/ella.', { tags: ['avoir'] }),
        ch('Vous ___ une boîte.', ['avez', 'ai'], 'avez', 'vous → avez.', 'Termina en -ez.', { tags: ['avoir'] }),
        tf('Ils a un sac.', false, 'ils → ont: Ils ont un sac.', '¿Cómo va ils?')
      ]
    },
    {
      id: 'negation', title: 'Négation avec avoir', icon: '🥪', group: 'avoir', tag: 'negation',
      short: "Je n'ai pas de…",
      explain: [
        'Para decir que no: <b>ne … pas</b> alrededor del verbo.',
        "Delante de vocal, ne se convierte en <b>n'</b>: je <b>n'</b>ai <b>pas</b>.",
        'Después de pas va <b>de</b> (no un / une): Je n\'ai pas <b>de</b> chien.'
      ],
      scheme: [[{ t: 'Je', k: 'subj', s: 'quién' }, { t: "n'", k: 'neg', s: 'no' }, { t: 'ai', k: 'verb', s: 'tengo' }, { t: 'pas', k: 'neg', s: '(no)' }, { t: 'de chien', k: 'other', s: 'perro' }]],
      examples: [
        ["Je n'ai pas de chat.", 'No tengo gato.'],
        ["Il n'a pas de sac.", 'Él no tiene mochila.'],
        ["Nous n'avons pas de jardin.", 'No tenemos jardín.'],
        ["Ils n'ont pas de chien.", 'Ellos no tienen perro.']
      ],
      solved: [
        { q: "Je ___ pas de chien.", a: "n'ai", why: "ne + ai → n'ai." },
        { q: "Il n'a pas ___ sac.", a: 'de', why: 'Después de pas: de.' },
        { q: "Vous ___ avez pas de chat.", a: "n'", why: "ne delante de vocal → n'." }
      ],
      mistakes: [
        { wrong: 'Je ne ai pas de chat.', right: "Je n'ai pas de chat.", why: "Delante de vocal: n'." },
        { wrong: "Je n'ai pas un chien.", right: "Je n'ai pas de chien.", why: 'Después de pas: de.' },
        { wrong: "Je n'ai de chat.", right: "Je n'ai pas de chat.", why: 'Falta pas: el sándwich necesita sus dos panes.' }
      ],
      trick: { icon: '🥪', text: 'ne … pas es un sándwich: el verbo va en medio. Y después de pas, siempre de.' },
      checks: [
        chk('¿Cuál está bien?', ["Je n'ai pas", 'Je ne ai pas'], "Je n'ai pas", "Delante de vocal: n'."),
        chk('Je n\'ai pas ___ chien.', ['de', 'un'], 'de', 'Después de pas: de.'),
        chk('ne … pas es como…', ['un sándwich con el verbo en medio', 'dos palabras juntas al final'], 'un sándwich con el verbo en medio', 'ne + verbo + pas.')
      ],
      practice: [
        ch("Je ___ pas de chien.", ["n'ai", 'ne ai'], "n'ai", "ne + ai = n'ai.", 'Delante de vocal…', { tags: ['negation'] }),
        ch("Il n'a pas ___ sac.", ['de', 'un'], 'de', 'Después de pas: de.', 'Después de pas…', { tags: ['negation'] }),
        ch("Elles ___ pas de chat.", ["n'ont", "n'a"], "n'ont", "elles → ont → n'ont.", 'elles = ellas.', { tags: ['negation', 'avoir'] }),
        tf("Nous n'avons pas de jardin.", true, 'Está bien: ne + avons + pas + de.', 'Mira el sándwich.'),
        tf("Je n'ai pas un livre.", false, "Después de pas va de: Je n'ai pas de livre.", '¿Qué va después de pas?')
      ]
    },
    {
      id: 'questions', title: 'Questions', icon: '❓', group: 'avoir', tag: 'questions',
      short: 'Est-ce que tu as… ?',
      explain: [
        'Para preguntar, pon <b>Est-ce que</b> delante de la frase.',
        'Tu as un chat. → <b>Est-ce que</b> tu as un chat ?',
        'Ampliación (solo para reconocerla): <b>As-tu</b> un chat ? significa lo mismo.'
      ],
      scheme: [[{ t: 'Est-ce que', k: 'prep', s: 'pregunta (un bloque)' }, { t: 'tu', k: 'subj', s: 'quién' }, { t: 'as', k: 'verb', s: 'tienes' }, { t: 'un chat ?', k: 'other', s: 'qué' }]],
      examples: [
        ['Est-ce que tu as un chien ?', '¿Tienes perro?'],
        ['Est-ce que vous avez un sac ?', '¿Tenéis mochila?'],
        ["Est-ce qu'elle a un chat ?", '¿Ella tiene gato?'],
        ['As-tu un livre ?', '¿Tienes un libro?']
      ],
      solved: [
        { q: '___ tu as un chat ?', a: 'Est-ce que', why: 'La pregunta empieza por Est-ce que.' },
        { q: 'Est-ce que vous ___ un jardin ?', a: 'avez', why: 'vous → avez.' },
        { q: "Est-ce ___ il a un chien ?", a: "qu'", why: "Delante de vocal (il), que → qu'." }
      ],
      mistakes: [
        { wrong: 'Est-ce que il a un chat ?', right: "Est-ce qu'il a un chat ?", why: "Delante de il / elle: qu'." },
        { wrong: 'Est-ce tu as un chien ?', right: 'Est-ce que tu as un chien ?', why: 'Falta que: Est-ce que va siempre junto.' },
        { wrong: 'Est-ce que tu a un chat ?', right: 'Est-ce que tu as un chat ?', why: 'tu → as.' }
      ],
      trick: { icon: '🚪', text: 'Est-ce que es la puerta de la pregunta: detrás va la frase normal, sin cambiar nada.' },
      checks: [
        chk('¿Cuál es una pregunta?', ['Est-ce que tu as un chat ?', 'Tu as un chat.'], 'Est-ce que tu as un chat ?', 'Empieza por Est-ce que y lleva ?.'),
        chk('Est-ce que ___ as un chien ?', ['tu', 'nous'], 'tu', 'tu as.'),
        chk('Delante de il:', ["Est-ce qu'il", 'Est-ce que il'], "Est-ce qu'il", "que + vocal → qu'.")
      ],
      practice: [
        ch('Elige la pregunta correcta.', ['Est-ce que tu as un chien ?', 'Est-ce tu as un chien ?'], 'Est-ce que tu as un chien ?', 'Est-ce que va siempre junto.', 'Busca las tres palabras de la puerta.', { tags: ['questions'] }),
        ch('Est-ce que vous ___ un chat ?', ['avez', 'as'], 'avez', 'vous → avez.', 'vous…', { tags: ['questions', 'avoir'] }),
        ch("Est-ce ___ elle a un sac ?", ["qu'", 'que'], "qu'", "Delante de vocal: qu'.", 'elle empieza por vocal.', { tags: ['questions'] }),
        ch('As-tu un livre ? =', ['¿Tienes un libro?', 'Tengo un libro.'], '¿Tienes un libro?', 'As-tu… ? es una pregunta con tu (inversión): ¿tienes…?', 'tu = tú. Y termina en «?».', { tags: ['questions'] }),
        tf('Est-ce que tu as un chat ?', true, 'Bien: Est-ce que + tu as + un chat ?', 'Revisa la puerta y el verbo.')
      ]
    },
    {
      id: 'expressions', title: 'Expressions avec avoir', icon: '🍽️', group: 'avoir', tag: 'expressions',
      short: "J'ai faim, j'ai onze ans…",
      explain: [
        'En francés se usa <b>avoir</b> donde en español decimos «tener» (y a veces «estar»).',
        "J'ai faim = tengo hambre · J'ai froid = tengo frío.",
        "La edad también: J'ai <b>onze ans</b> = tengo once años."
      ],
      scheme: [
        [{ t: 'avoir faim', k: 'verb', s: 'tener hambre' }, { t: 'avoir soif', k: 'verb', s: 'tener sed' }, { t: 'avoir chaud', k: 'verb', s: 'tener calor' }, { t: 'avoir froid', k: 'verb', s: 'tener frío' }],
        [{ t: 'avoir peur', k: 'verb', s: 'tener miedo' }, { t: 'avoir sommeil', k: 'verb', s: 'tener sueño' }, { t: 'avoir raison', k: 'verb', s: 'tener razón' }],
        [{ t: 'avoir … ans', k: 'verb', s: 'tener … años' }, { t: 'avoir besoin de', k: 'verb', s: 'necesitar' }, { t: 'avoir mal à', k: 'verb', s: 'doler' }]
      ],
      examples: [
        ["J'ai onze ans.", 'Tengo once años.'],
        ['Il a soif.', 'Él tiene sed.'],
        ['Nous avons froid.', 'Tenemos frío.'],
        ['Elle a peur du chien.', 'Ella tiene miedo del perro.'],
        ["J'ai mal à la tête.", 'Me duele la cabeza.'],
        ["J'ai besoin de mon sac.", 'Necesito mi mochila.']
      ],
      solved: [
        { q: "J'ai ___ : je veux de l'eau.", a: 'soif', why: 'Quiero agua → tengo sed → soif.' },
        { q: 'Elle a douze ___.', a: 'ans', why: 'La edad: avoir … ans.' },
        { q: 'Tu as ___ : tu veux dormir.', a: 'sommeil', why: 'Quieres dormir → tienes sueño → sommeil.' }
      ],
      mistakes: [
        { wrong: 'Je suis onze ans.', right: "J'ai onze ans.", why: 'La edad va con avoir.' },
        { wrong: 'Je suis faim.', right: "J'ai faim.", why: 'El hambre se tiene: avoir faim.' },
        { wrong: "J'ai mal à le ventre.", right: "J'ai mal au ventre.", why: 'à + le = au.' }
      ],
      trick: { icon: '🍽️', text: 'Hambre, sed, frío, calor, miedo, sueño y años: en francés se TIENEN, con avoir.' },
      checks: [
        chk("J'ai faim =", ['Tengo hambre.', 'Tengo frío.'], 'Tengo hambre.', 'faim = hambre.'),
        chk('Tengo once años =', ["J'ai onze ans.", 'Je suis onze ans.'], "J'ai onze ans.", 'Edad → avoir.'),
        chk('avoir peur =', ['tener miedo', 'tener sueño'], 'tener miedo', 'peur = miedo.')
      ],
      practice: [
        ch("J'ai ___ : je veux manger.", ['faim', 'froid'], 'faim', 'Quiero comer → tengo hambre → faim.', 'manger = comer.', { tags: ['expressions'] }),
        ch('Il a ___ : il veut de l\'eau.', ['soif', 'peur'], 'soif', 'Quiere agua → sed → soif.', "l'eau = el agua.", { tags: ['expressions'] }),
        ch('Tengo doce años =', ["J'ai douze ans.", 'Je suis douze ans.'], "J'ai douze ans.", 'La edad va con avoir.', 'Edad → avoir.', { tags: ['expressions'] }),
        ch('Elle a peur =', ['Ella tiene miedo.', 'Ella tiene sueño.'], 'Ella tiene miedo.', 'peur = miedo.', 'peur…', { tags: ['expressions'] }),
        tf('Je suis froid.', false, "El frío se tiene: J'ai froid.", '¿Frío con être o con avoir?')
      ]
    },
    {
      id: 'il-y-a', title: 'Il y a', icon: '👉', group: 'avoir', tag: 'il-y-a',
      short: 'Il y a = hay',
      explain: [
        '<b>Il y a</b> = hay.',
        'No cambia nunca: il y a un chat, il y a deux chats.',
        "Para decir que no hay: <b>Il n'y a pas de</b> …"
      ],
      scheme: [[{ t: 'Il y a', k: 'verb', s: 'hay (un bloque)' }, { t: 'un chat', k: 'other', s: 'qué' }, { t: 'sous la table', k: 'prep', s: 'dónde' }],
               [{ t: "Il n'y a pas de", k: 'neg', s: 'no hay' }, { t: 'chien', k: 'other', s: 'qué' }]],
      examples: [
        ['Il y a un chat sous la table.', 'Hay un gato debajo de la mesa.'],
        ['Il y a deux livres sur le bureau.', 'Hay dos libros encima del escritorio.'],
        ["Il n'y a pas de chien dans le jardin.", 'No hay perro en el jardín.'],
        ['Dans la maison, il y a un canapé.', 'En la casa hay un sofá.']
      ],
      solved: [
        { q: '___ un sac sous la chaise.', a: 'Il y a', why: 'Hay = il y a.' },
        { q: "Il n'y a pas ___ chat.", a: 'de', why: 'Después de pas: de.' },
        { q: 'Il y a deux chats. ¿Cambia «a»?', a: 'No', why: 'Il y a no cambia aunque haya muchos.' }
      ],
      mistakes: [
        { wrong: 'Il a un chat sous la table. (= hay)', right: 'Il y a un chat sous la table.', why: 'hay = il y a. il a = él tiene.' },
        { wrong: 'Il y ont deux chats.', right: 'Il y a deux chats.', why: 'Il y a no cambia.' },
        { wrong: "Il n'y a pas un chien.", right: "Il n'y a pas de chien.", why: 'Después de pas: de.' }
      ],
      trick: { icon: '👉', text: 'il · y · a: tres palabritas que van siempre juntas y no cambian. Significan «hay».' },
      checks: [
        chk('Il y a =', ['hay', 'él tiene'], 'hay', 'Il y a = hay.'),
        chk('Hay dos libros =', ['Il y a deux livres.', 'Il y ont deux livres.'], 'Il y a deux livres.', 'No cambia.'),
        chk('No hay perro =', ["Il n'y a pas de chien.", "Il n'a pas de chien."], "Il n'y a pas de chien.", "Il n'y a pas de = no hay.")
      ],
      practice: [
        ch('___ un chat sous la table. (Hay)', ['Il y a', 'Il a'], 'Il y a', 'Hay = il y a.', 'Hay…', { tags: ['il-y-a'] }),
        ch('___ deux sacs sur le lit. (Hay)', ['Il y a', 'Il y ont'], 'Il y a', 'Il y a no cambia.', '¿Cambia con plural?', { tags: ['il-y-a'] }),
        ch("Il n'y a pas ___ chien.", ['de', 'un'], 'de', 'Después de pas: de.', 'pas…', { tags: ['il-y-a', 'negation'] }),
        tf('Il y a trois livres dans le sac.', true, 'Bien: il y a = hay, no cambia.', '¿Cambia il y a?'),
        tf('Il y ont deux chiens.', false, 'Il y a no cambia: Il y a deux chiens.', '¿Cambia il y a?')
      ]
    },
    {
      id: 'a-a', title: 'a ou à ?', icon: '🔄', group: 'avoir', tag: 'a-a',
      short: 'il a (tiene) · à Paris (a / en)',
      explain: [
        '<b>a</b> sin acento = verbo avoir: il a = él tiene.',
        '<b>à</b> con acento = a / en (lugar): à Paris, à côté de.',
        'Truco: si puedes cambiarlo por <b>avait</b> (tenía), es <b>a</b> sin acento.'
      ],
      scheme: [[{ t: 'il a', k: 'verb', s: 'él tiene → avait ✔' }], [{ t: 'à', k: 'prep', s: 'a / en → avait ✘' }]],
      examples: [
        ['Il a un chien.', 'Él tiene un perro.'],
        ['Je vais à Paris.', 'Voy a París.'],
        ['Elle a onze ans.', 'Ella tiene once años.'],
        ['Le sac est à côté du lit.', 'La mochila está al lado de la cama.'],
        ['Il a mal à la tête.', 'A él le duele la cabeza.']
      ],
      solved: [
        { q: 'Elle ___ un chat.', a: 'a', why: '«Elle avait un chat» funciona → a.' },
        { q: 'Je vais ___ la piscine.', a: 'à', why: '«Je vais avait la piscine» no funciona → à.' },
        { q: 'Il ___ faim.', a: 'a', why: '«Il avait faim» funciona → a.' }
      ],
      mistakes: [
        { wrong: 'Il à un chien.', right: 'Il a un chien.', why: 'Es el verbo tener → a sin acento.' },
        { wrong: 'Je vais a Paris.', right: 'Je vais à Paris.', why: 'Es «a» de lugar → à con acento.' },
        { wrong: 'Le chat est a côté du lit.', right: 'Le chat est à côté du lit.', why: 'à côté de lleva acento.' }
      ],
      trick: { icon: '🔄', text: '¿Puedes decir «il avait un chien»? Sí → a. ¿«Je vais avait Paris»? No → à.' },
      checks: [
        chk('Il ___ un chat. (tiene)', ['a', 'à'], 'a', 'Il avait un chat ✔ → a.'),
        chk('Je vais ___ Paris.', ['à', 'a'], 'à', 'Je vais avait Paris ✘ → à.'),
        chk('Si se puede cambiar por avait…', ['es a, sin acento', 'es à, con acento'], 'es a, sin acento', 'Es el verbo tener.')
      ],
      practice: [
        ch('Il ___ un chien.', ['a', 'à'], 'a', 'Il avait un chien ✔ → a.', '¿Puedes decir avait?', { tags: ['a-a'] }),
        ch('Je vais ___ Madrid.', ['à', 'a'], 'à', 'Je vais avait Madrid ✘ → à.', '¿Puedes decir avait?', { tags: ['a-a'] }),
        ch('Elle ___ douze ans.', ['a', 'à'], 'a', 'Elle avait douze ans ✔ → a.', 'La edad va con avoir.', { tags: ['a-a'] }),
        ch('Le sac est ___ côté du lit.', ['à', 'a'], 'à', 'à côté de lleva acento.', 'Es un lugar.', { tags: ['a-a'] }),
        tf('Il à faim.', false, 'Il avait faim ✔ → a: Il a faim.', '¿Puedes decir avait?')
      ]
    },
    {
      id: 'ont-sont', title: 'ils ont / ils sont', icon: '🐝', group: 'avoir', tag: 'ont-sont', liaison: true,
      short: 'tienen / son, están',
      explain: [
        '<b>ils ont</b> = tienen (avoir). Suena «il-<b>z</b>-on»: la s se une a la o y suena como una z.',
        '<b>ils sont</b> = son / están (être). Suena «il-<b>s</b>-on», con s fuerte.',
        'Piensa en el significado: ¿tienen algo? → ont. ¿Son o están? → sont.'
      ],
      scheme: [[{ t: 'ils‿ont', k: 'verb', s: 'tienen · «il-z-on»' }], [{ t: 'ils sont', k: 'other', s: 'son / están · «il-s-on»' }]],
      examples: [
        ['Ils ont un chat.', 'Ellos tienen un gato.'],
        ['Ils sont dans le jardin.', 'Ellos están en el jardín.'],
        ['Elles ont onze ans.', 'Ellas tienen once años.'],
        ['Elles sont à Paris.', 'Ellas están en París.'],
        ['Ils ont faim.', 'Ellos tienen hambre.']
      ],
      solved: [
        { q: 'Ils ___ deux chiens. (tienen)', a: 'ont', why: 'Tienen → avoir → ont.' },
        { q: 'Elles ___ dans la maison. (están)', a: 'sont', why: 'Están → être → sont.' },
        { q: 'Ils ___ froid. (tienen frío)', a: 'ont', why: 'El frío se tiene → ont.' }
      ],
      mistakes: [
        { wrong: 'Ils sont un chien.', right: 'Ils ont un chien.', why: 'Tienen → ont.' },
        { wrong: 'Ils ont dans la maison.', right: 'Ils sont dans la maison.', why: 'Están → sont.' },
        { wrong: 'Ils on un chat.', right: 'Ils ont un chat.', why: 'on (sin t) es otra palabra; tienen = ont.' }
      ],
      trick: { icon: '🐝', text: 'ils ont zumba como una abeja (zzz): ¡tienen! ils sont silba (sss): ¡son o están!' },
      checks: [
        chk('Ils ___ un chat. (tienen)', ['ont', 'sont'], 'ont', 'Tienen → ont.'),
        chk('Ils ___ à Paris. (están)', ['sont', 'ont'], 'sont', 'Están → sont.'),
        chk('«il-z-on» es…', ['ils ont', 'ils sont'], 'ils ont', 'La z de la abeja: ils ont.')
      ],
      practice: [
        ch('Ils ___ un chien. (tienen)', ['ont', 'sont'], 'ont', 'Tienen → ont.', '¿Tienen o están?', { tags: ['ont-sont'] }),
        ch('Elles ___ dans le parc. (están)', ['sont', 'ont'], 'sont', 'Están → sont.', '¿Tienen o están?', { tags: ['ont-sont'] }),
        ch('Ils ___ faim.', ['ont', 'sont'], 'ont', 'El hambre se tiene → ont.', 'avoir faim', { tags: ['ont-sont', 'expressions'] }),
        tf('Ils sont un sac.', false, 'Tienen → Ils ont un sac.', '¿Tienen o son?'),
        tf('Elles sont à Madrid.', true, 'Bien: están → sont.', '¿Tienen o están?')
      ]
    }
  ];

  C.forEach(function (card) {
    card.practice.forEach(function (it, i) {
      it.id = 'g-' + card.id + '-' + (i + 1);
      it.skill = card.group;
      it.level = it.level || 1;
      it.tags = it.tags || [card.tag];
    });
  });

  var byId = {};
  C.forEach(function (c) { byId[c.id] = c; });
  PC.grammar = { list: C, get: function (id) { return byId[id]; } };
})(window.PC);
