/* exams.js — Simulacros de examen (20 preguntas, 1 punto cada una), dificultad creciente.
   A Prépositions de lieu (con imagen) · B au / à la / aux / du / de la / des · C Villes et pays
   · D Conjugación de avoir · E Expresiones con avoir y negación · F a / à y ordenar frases.
   El examen real se puede hacer en dos partes: A-C y D-F. */
(function (PC) {
  'use strict';
  var L = PC.lex;
  var SECTIONS = {
    lieu: { letter: 'A', title: 'Prépositions de lieu' },
    contr: { letter: 'B', title: 'au · à la · aux · du · de la · des' },
    villes: { letter: 'C', title: 'Villes et pays' },
    avoir: { letter: 'D', title: 'El verbo avoir' },
    expr: { letter: 'E', title: 'Expresiones con avoir y negación' },
    aa: { letter: 'F', title: 'a / à y ordenar frases' }
  };
  var ORDER = ['lieu', 'contr', 'villes', 'avoir', 'expr', 'aa'];
  var PART2 = 'avoir'; // la parte 2 del examen real empieza aquí

  function scenePrompt(id) {
    var p = L.prep(id), s = L.sceneSentence(id), head = p.de ? p.fr.replace(/ de$/, '') : p.fr;
    var out = s.replace(head + ' ', '___ ');
    return p.de ? out.replace('___ de ', '___ ') : out;
  }
  /* --- Constructores por sección --- */
  function sChoice(id, opts) { var p = L.prep(id); return { type: 'choice', scene: id, prompt: scenePrompt(id), options: [p.fr].concat(opts), answer: p.fr, explain: L.sceneSentence(id) + ' (' + p.es + ').', hint: 'Mira el dibujo.', tags: [id, 'lieu'] }; }
  function sWrite(id) { var p = L.prep(id); return { type: 'gap', scene: id, prompt: scenePrompt(id), answer: p.fr, explain: L.sceneSentence(id) + ' (' + p.es + ').', hint: 'Empieza por «' + p.fr.split(' ')[0] + '».', tags: [id, 'lieu'] }; }
  function sPick(id, others) { var p = L.prep(id); return { type: 'scene-pick', prompt: L.sceneSentence(id), options: [id].concat(others), answer: id, explain: L.sceneSentence(id) + ' (' + p.es + ').', hint: p.fr + ' = ' + p.es + '.', tags: [id, 'lieu'] }; }
  function cde(who, prepId, nounId, mode) {
    var p = L.prep(prepId), nn = L.noun(nounId), head = p.fr.replace(/ de$/, '');
    var rest = nn.g === 'v' ? nn.word : nn.fr.replace(/^(le|la|les) /, '');
    var o = { prompt: L.cap(L.noun(who).fr) + ' est ' + head + ' ___ ' + rest + '. (' + nn.fr + ')', answer: L.deArt(nn), explain: L.cap(L.noun(who).fr) + ' est ' + L.place(p, nn) + '.', hint: { m: 'Masculino.', f: 'Femenino.', v: 'Vocal.', pl: 'Plural.' }[nn.g], tags: ['contraction'] };
    if (mode === 'write') o.type = 'gap';
    else { o.type = 'choice'; o.options = nn.g === 'pl' ? ['des', 'du', 'de la'] : nn.g === 'v' ? ["de l'", 'du', 'de la'] : nn.g === 'm' ? ['du', 'de la', 'des'] : ['de la', 'du', 'des']; }
    return o;
  }
  function ca(lead, nounId, mode) {
    var nn = L.noun(nounId), rest = nn.g === 'v' ? nn.word : nn.fr.replace(/^(le|la|les) /, '');
    var o = { prompt: lead + ' ___ ' + rest + '. (' + nn.fr + ')', answer: L.aArt(nn), explain: lead + ' ' + L.aN(nn) + '.', hint: { m: 'Masculino.', f: 'Femenino.', v: 'Vocal.', pl: 'Plural.' }[nn.g], tags: ['contraction'] };
    if (mode === 'write') o.type = 'gap'; else { o.type = 'choice'; o.options = ['au', 'à la', 'aux']; if (nn.g === 'v') o.options = ["à l'", 'au', 'à la']; }
    return o;
  }
  function place(lead, name, mode) {
    var c = L.country(name), ans = c ? L.countryPrep(c) : 'à';
    var shown = c ? (c.g === 'pl' ? c.fr.replace(/^les /, '') : c.name) : name;
    var o = { prompt: lead + ' ___ ' + shown + '.', answer: ans, explain: c ? c.fr + ' → ' + L.countryPlace(c) + '.' : 'Ciudad → à ' + name + '.', hint: c ? 'País: ' + c.fr + '.' : 'Es una ciudad.', tags: [c ? 'pays' : 'villes'] };
    if (mode === 'write') { o.type = 'gap'; o.strictAccent = !c; } else { o.type = 'choice'; o.options = c && c.g === 'pl' ? ['aux', 'au', 'en'] : ['à', 'en', 'au']; }
    return o;
  }
  var SUBJ = { ai: 'je', as: 'tu', a: 'il / elle / on', avons: 'nous', avez: 'vous', ont: 'ils / elles' };
  function av(subject, form, rest, opts) {
    var sep = subject.slice(-1) === "'" ? '' : ' ';
    var o = { prompt: subject + sep + '___ ' + rest, answer: form, explain: subject + sep + form + ' ' + rest + ' (' + SUBJ[form] + ' → ' + form + ')', hint: 'Mira quién tiene.', tags: ['avoir'] };
    if (opts) { o.type = 'choice'; o.options = [form].concat(opts); } else o.type = 'gap';
    return o;
  }
  function ch(prompt, options, answer, explain, tags) { return { type: 'choice', prompt: prompt, options: options, answer: answer, explain: explain, hint: 'Lee con calma.', tags: tags }; }
  function gp(prompt, answer, explain, tags, extra) { return Object.assign({ type: 'gap', prompt: prompt, answer: answer, explain: explain, hint: 'Lee con calma.', tags: tags }, extra || {}); }
  function aa(prompt, answer, mode) {
    var o = { prompt: prompt, answer: answer, strictAccent: true, explain: answer === 'a' ? 'Se puede poner avait → a (tiene).' : 'No se puede poner avait → à (lugar).', hint: '¿Puedes poner avait?', tags: ['a-a'] };
    if (mode === 'write') o.type = 'gap'; else { o.type = 'choice'; o.options = ['a', 'à']; }
    return o;
  }
  function ord(chunks, tags) {
    var q = chunks[chunks.length - 1] === '?';
    var c = q ? chunks.slice(0, -1) : chunks;
    var ans = c.join(' ') + (q ? ' ?' : '.');
    return { type: 'order', chunks: c, punct: q ? '?' : '.', answer: ans, explain: 'La frase correcta es: ' + ans, hint: 'La ficha con mayúscula va primero.', tags: ['order'].concat(tags || []) };
  }

  var EXAMS = [
    {
      n: 1, title: 'Examen 1', sub: 'Para empezar: casi todo es elegir',
      parts: {
        lieu: [sChoice('sur', ['dans', 'entre']), sChoice('sous', ['à côté de', 'derrière']), sChoice('dans', ['sur', 'entre']), sPick('a-cote', ['sous', 'loin'])],
        contr: [cde('sac', 'a-cote', 'lit'), cde('chat', 'pres', 'fenetre'), ca('Je vais', 'parc'), ca('Nous allons', 'piscine')],
        villes: [place("J'habite", 'Paris'), place('Je vais', 'France'), place('Il habite', 'Portugal')],
        avoir: [av("J'", 'ai', 'un chat.', ['ont']), av('Nous', 'avons', 'un jardin.', ['ont']), av('Tu', 'as', 'un sac.', ['a']), av('Ils', 'ont', 'deux chiens.', ['as'])],
        expr: [ch("J'ai faim =", ['Tengo hambre.', 'Tengo frío.'], 'Tengo hambre.', 'faim = hambre.', ['expressions']), ch('Tengo once años =', ["J'ai onze ans.", 'Je suis onze ans.'], "J'ai onze ans.", 'La edad va con avoir.', ['expressions']),
          ch("Je ___ pas de chien.", ["n'ai", 'ne ai'], "n'ai", "Delante de vocal: n'ai.", ['negation'])],
        aa: [aa('Il ___ un chien.', 'a'), ord(['Le chat', 'est', 'sous', 'la table'], ['sous'])]
      }
    },
    {
      n: 2, title: 'Examen 2', sub: 'Un paso más: escribir con ayuda y comparar',
      parts: {
        lieu: [sChoice('devant', ['derrière', 'sous']), sChoice('entre', ['dans', 'devant']), sPick('derriere', ['devant', 'sur']), sWrite('sur')],
        contr: [cde('chien', 'loin', 'magasins'), cde('livre', 'a-cote', 'ordinateur'), ca('Elle va', 'ecole'), cde('lampe', 'pres', 'canape', 'write')],
        villes: [place('Mon oncle habite', 'Canada'), place('Elle va', 'États-Unis'), place("J'habite", 'Barcelone', 'write')],
        avoir: [av('Vous', 'avez', 'un ordinateur.', ['avons', 'as']), av('Elle', 'a', 'onze ans.', ['as', 'ont']), av('Nous', 'avons', 'une boîte.'), av('Ils', 'ont', 'un chat.')],
        expr: [ch("Il a ___ : il veut de l'eau.", ['soif', 'peur', 'froid'], 'soif', 'Quiere agua → sed → soif.', ['expressions']),
          gp("Nous n'avons pas ___ jardin.", 'de', 'Después de pas: de.', ['negation']), ch('___ un chat sous la table. (Hay)', ['Il y a', 'Il a', 'Il y ont'], 'Il y a', 'Hay = il y a.', ['il-y-a'])],
        aa: [aa('Je vais ___ Madrid.', 'à'), ord(['Est-ce que', 'tu', 'as', 'un chien', '?'], ['questions'])]
      }
    },
    {
      n: 3, title: 'Examen 3', sub: 'Reto: escribir sin ayuda',
      parts: {
        lieu: [sWrite('a-cote'), sWrite('derriere'), sChoice('en-face', ['à côté de', 'au milieu de', 'loin de']), sPick('gauche', ['droite', 'devant', 'sous'])],
        contr: [cde('sac', 'a-cote', 'lit', 'write'), cde('maison', 'loin', 'arbres', 'write'), ca('Ils vont', 'cinema', 'write'), cde('boulangerie', 'en-face', 'ecole', 'write')],
        villes: [place('Mon amie habite', 'Japon', 'write'), place('Nous allons', 'Allemagne', 'write'), place('Ils vont', 'Pays-Bas', 'write')],
        avoir: [av('Vous', 'avez', 'froid ?'), av("J'", 'ai', 'un vélo.'), av('Elles', 'ont', 'douze ans.'), ch('Ils ___ dans le jardin. (están)', ['sont', 'ont', 'a'], 'sont', 'Están → être → sont.', ['ont-sont'])],
        expr: [gp("J'ai ___ : je veux dormir.", 'sommeil', 'Quiero dormir → sueño → sommeil.', ['expressions']), gp("Il ___ pas de sac. (no tiene)", "n'a", "Il n'a pas de sac.", ['negation']),
          ch('No hay perro en el parque =', ["Il n'y a pas de chien dans le parc.", "Il n'a pas de chien dans le parc.", "Il n'y a pas un chien dans le parc."], "Il n'y a pas de chien dans le parc.", "Il n'y a pas de = no hay.", ['il-y-a', 'negation'])],
        aa: [aa('Elle ___ peur du chat.', 'a', 'write'), ord(['Nous', "n'avons", 'pas', 'de', 'canapé'], ['negation'])]
      }
    },
    {
      n: 4, title: 'Examen 4', sub: 'Repaso general: mitad elegir, mitad escribir',
      parts: {
        lieu: [sChoice('derriere', ['devant', 'entre']), sWrite('pres'), sPick('dans', ['sous', 'entre']), sWrite('gauche')],
        contr: [cde('chien', 'a-cote', 'armoire'), ca('Tu vas', 'place', 'write'), cde('livre', 'pres', 'tableau', 'write'), ca('Elles vont', 'magasins')],
        villes: [place('Mon cousin habite', 'Maroc'), place('Nous allons', 'Lisbonne', 'write'), place('Vous allez', 'Italie', 'write')],
        avoir: [av('Tu', 'as', 'une lampe.', ['a', 'avez']), av('Nous', 'avons', 'deux chats.'), av('Vous', 'avez', 'un livre ?'), av('Ils', 'ont', 'une piscine.', ['sont', 'a'])],
        expr: [Object.assign(ch('Elle a ___ : elle veut un pull.', ['froid', 'chaud', 'faim'], 'froid', 'Quiere un jersey → tiene frío → froid.', ['expressions']), { hint: '¿Para qué sirve un jersey?' }),
          gp("Vous n'avez pas ___ sac.", 'de', "Después de pas va de (no un): vous n'avez pas de sac.", ['negation'], { hint: 'Después de pas, una palabra muy corta.' })],
        aa: [aa('Mon chien ___ soif.', 'a'), aa('Elles vont ___ Berlin.', 'à', 'write'), ord(['Mon frère', 'a', 'un vélo', 'dans', 'le jardin'], ['avoir'])]
      }
    },
    {
      n: 5, title: 'Examen 5', sub: 'Examen final: como el de clase',
      parts: {
        lieu: [sWrite('en-face'), sWrite('droite'), sWrite('milieu'), sPick('loin', ['pres', 'a-cote', 'en-face'])],
        contr: [cde('chat', 'pres', 'hopital', 'write'), ca('Nous allons', 'boulangerie', 'write'), ca('On va', 'jardin', 'write'), cde('maison', 'en-face', 'magasins', 'write')],
        villes: [place('Ma tante habite', 'Mexique', 'write'), place('Ils vont', 'Espagne', 'write'), place('Tu habites', 'Londres', 'write')],
        avoir: [av("J'", 'ai', 'deux sœurs.'), gp('Mes cousins ___ un chien. (tienen)', 'ont', 'Ellos tienen → avoir → ils ont un chien.', ['ont-sont'], { hint: '¿Tienen o están? Tienen = avoir.' }),
          Object.assign(ch('Elles ___ à la piscine. (están)', ['ont', 'sont', 'a', 'est'], 'sont', 'Están → être → elles sont.', ['ont-sont']), { hint: '¿Tienen o están? Están = être.' })],
        expr: [gp("Je n'ai pas ___ ordinateur.", "d'", "Después de pas va de, y delante de vocal se escribe d' → je n'ai pas d'ordinateur.", ['negation'], { hint: 'Ordinateur empieza por vocal.' }),
          gp('Tu ___ pas peur ? (no tienes)', "n'as", "Tu n'as pas peur ? (ne + as → n'as).", ['negation', 'expressions'], { hint: 'Ne delante de vocal pierde la e.' }),
          Object.assign(ch('Tenemos sueño =', ['Nous avons sommeil.', 'Nous sommes sommeil.', 'Nous avez sommeil.', 'Nous avons faim.'], 'Nous avons sommeil.', 'Tener sueño → avoir sommeil → nous avons sommeil.', ['expressions']), { hint: 'Sueño = sommeil, y nous → avons.' })],
        aa: [aa("Nous sommes ___ l'école.", 'à', 'write'), ord(['Est-ce que', 'vous', 'avez', 'un jardin', '?'], ['questions']), ord(['Elles', "n'ont", 'pas', 'de', 'vélo'], ['negation'])]
      }
    }
  ];

  EXAMS.forEach(function (ex) {
    var list = [];
    ORDER.forEach(function (sec) {
      ex.parts[sec].forEach(function (it) {
        it.section = sec;
        it.skill = sec === 'lieu' || sec === 'contr' || sec === 'villes' ? 'preps' : sec === 'aa' && it.type === 'order' ? 'sentence' : 'avoir';
        it.level = ex.n;
        it.id = 'e' + ex.n + '-' + (list.length + 1);
        list.push(it);
      });
    });
    ex.list = list;
  });

  PC.exams = { list: EXAMS, SECTIONS: SECTIONS, ORDER: ORDER, PART2: PART2, get: function (n) { return EXAMS[n - 1]; } };
})(window.PC);
