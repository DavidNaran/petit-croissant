/* exams.js — Simulacros de examen (20 preguntas, 1 punto cada una), dificultad creciente.
   Solo dos temas: preposiciones de lugar y el verbo avoir (presente, negación y preguntas).
   A Prépositions de lieu (con imagen) · B au / à la / aux / du / de la / des · C Preposiciones en frases
   · D Conjugación de avoir · E Negación con avoir · F Preguntas con avoir y ordenar frases.
   El examen real se puede hacer en dos partes: A-C y D-F. */
(function (PC) {
  'use strict';
  var L = PC.lex;
  var SECTIONS = {
    lieu: { letter: 'A', title: 'Prépositions de lieu' },
    contr: { letter: 'B', title: 'au · à la · aux · du · de la · des' },
    frase: { letter: 'C', title: 'Preposiciones en frases' },
    avoir: { letter: 'D', title: 'El verbo avoir' },
    expr: { letter: 'E', title: 'Negación con avoir' },
    aa: { letter: 'F', title: 'Preguntas con avoir y ordenar frases' }
  };
  var ORDER = ['lieu', 'contr', 'frase', 'avoir', 'expr', 'aa'];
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
  /** "Le chien est ___ parc. (le parc)" → au (à + le = au) */
  function ca(who, nounId, mode) {
    var nn = L.noun(nounId), rest = nn.g === 'v' ? nn.word : nn.fr.replace(/^(le|la|les) /, '');
    var subj = L.cap(L.noun(who).fr);
    var o = { prompt: subj + ' est ___ ' + rest + '. (' + nn.fr + ')', answer: L.aArt(nn), explain: { m: 'à + le = au', f: 'à + la = à la', v: "à + l' = à l'", pl: 'à + les = aux' }[nn.g] + ' → ' + subj + ' est ' + L.aN(nn) + '.', hint: { m: 'Masculino.', f: 'Femenino.', v: 'Vocal.', pl: 'Plural.' }[nn.g], tags: ['contraction'] };
    if (mode === 'write') o.type = 'gap'; else { o.type = 'choice'; o.options = ['au', 'à la', 'aux']; if (nn.g === 'v') o.options = ["à l'", 'au', 'à la']; }
    return o;
  }
  /** Preposición dentro de una frase: "Le chien est ___ la table. (debajo de)" → sous.
      Con «… de» + le/les la contracción ya va escrita: "Le chat est ___ du lit. (al lado de)" → à côté. */
  function pf(who, prepId, nounId, opts) {
    var p = L.prep(prepId), nn = L.noun(nounId), contracts = p.de && (nn.g === 'm' || nn.g === 'pl');
    var ans = contracts ? p.fr.replace(/ de$/, '') : p.fr, tail = contracts ? L.deN(nn) : nn.fr;
    var subj = L.cap(L.noun(who).fr);
    var o = { prompt: subj + ' est ___ ' + tail + '. (' + p.es + ')', answer: ans, explain: subj + ' est ' + L.place(p, nn) + ' (' + p.es + ').', hint: p.fr + ' = ' + p.es + '.', tags: [prepId, 'lieu'] };
    if (contracts) o.explain += ' ' + L.deArt(nn) + ' ya lleva el «de».';
    if (opts) { o.type = 'choice'; o.options = [ans].concat(opts); } else { o.type = 'gap'; o.hint = 'Significa «' + p.es + '».'; }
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
  /** "Est-ce que tu ___ un chien ?" → as */
  function qa(subj, form, obj, opts) {
    var lead = /^[aeiou]/.test(subj) ? "Est-ce qu'" + subj : 'Est-ce que ' + subj;
    var o = { prompt: lead + ' ___ ' + obj + ' ?', answer: form, explain: lead + ' ' + form + ' ' + obj + ' ? (' + subj + ' → ' + form + ')', hint: 'Est-ce que + sujeto + avoir.', tags: ['questions', 'avoir'] };
    if (opts) { o.type = 'choice'; o.options = [form].concat(opts); } else o.type = 'gap';
    return o;
  }
  function neg(prompt, answer, explain, extra) { return gp(prompt, answer, explain, ['negation'], extra); }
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
        contr: [cde('sac', 'a-cote', 'lit'), cde('chat', 'pres', 'fenetre'), ca('chien', 'parc'), ca('sac', 'piscine')],
        frase: [pf('chien', 'sous', 'table', ['sur', 'dans']), pf('livre', 'dans', 'sac', ['sous', 'devant']), pf('lampe', 'pres', 'fenetre', ['loin de', 'en face de'])],
        avoir: [av("J'", 'ai', 'un chat.', ['ont']), av('Nous', 'avons', 'un jardin.', ['ont']), av('Tu', 'as', 'un sac.', ['a']), av('Ils', 'ont', 'deux chiens.', ['as'])],
        expr: [ch("Je ___ pas de chien.", ["n'ai", 'ne ai'], "n'ai", "Delante de vocal: n'ai.", ['negation']),
          ch('No tengo bici =', ["Je n'ai pas de vélo.", "J'ai un vélo."], "Je n'ai pas de vélo.", "n'ai pas de = no tengo.", ['negation']),
          ch("Il n'a pas ___ sac.", ['de', 'un'], 'de', 'Después de pas: de.', ['negation'])],
        aa: [qa('tu', 'as', 'un chien', ['a', 'ont']), ord(['Le chat', 'est', 'sous', 'la table'], ['sous'])]
      }
    },
    {
      n: 2, title: 'Examen 2', sub: 'Un paso más: escribir con ayuda y comparar',
      parts: {
        lieu: [sChoice('devant', ['derrière', 'sous']), sChoice('entre', ['dans', 'devant']), sPick('derriere', ['devant', 'sur']), sWrite('sur')],
        contr: [cde('chien', 'loin', 'magasins'), cde('livre', 'a-cote', 'ordinateur'), ca('livre', 'ecole'), cde('lampe', 'pres', 'canape', 'write')],
        frase: [pf('sac', 'devant', 'porte', ['derrière', 'sous']), pf('chat', 'entre', 'boites', ['dans', 'sur']), pf('chaise', 'loin', 'fenetre')],
        avoir: [av('Vous', 'avez', 'un ordinateur.', ['avons', 'as']), av('Elle', 'a', 'une sœur.', ['as', 'ont']), av('Nous', 'avons', 'une boîte.'), av('Ils', 'ont', 'un chat.')],
        expr: [neg("Nous n'avons pas ___ jardin.", 'de', 'Después de pas: de.'),
          ch('Ella no tiene perro =', ["Elle n'a pas de chien.", "Elle n'a pas un chien.", 'Elle ne a pas de chien.'], "Elle n'a pas de chien.", "n' + a + pas + de.", ['negation']),
          neg('Tu ___ pas de livre. (no tienes)', "n'as", "Tu n'as pas de livre (ne + as → n'as).")],
        aa: [qa('vous', 'avez', 'un vélo', ['avons', 'ont']), ord(['Est-ce que', 'tu', 'as', 'un chien', '?'], ['questions'])]
      }
    },
    {
      n: 3, title: 'Examen 3', sub: 'Reto: escribir sin ayuda',
      parts: {
        lieu: [sWrite('a-cote'), sWrite('derriere'), sChoice('en-face', ['à côté de', 'sous', 'loin de']), sPick('gauche', ['droite', 'devant', 'sous'])],
        contr: [cde('sac', 'a-cote', 'lit', 'write'), cde('maison', 'loin', 'arbres', 'write'), ca('sac', 'cinema', 'write'), cde('boulangerie', 'en-face', 'ecole', 'write')],
        frase: [pf('chien', 'derriere', 'canape'), pf('ordinateur', 'sur', 'bureau'), pf('chat', 'a-cote', 'lit')],
        avoir: [av('Vous', 'avez', 'un chien ?'), av("J'", 'ai', 'un vélo.'), av('Elles', 'ont', 'deux livres.'), ch('Ils ___ un chien. (tienen)', ['ont', 'a', 'avez'], 'ont', 'Ils → ont: ils ont un chien.', ['avoir'])],
        expr: [neg('Il ___ pas de sac. (no tiene)', "n'a", "Il n'a pas de sac."),
          ch('No tenemos perro =', ["Nous n'avons pas de chien.", 'Nous ne avons pas de chien.', "Nous n'avons pas un chien."], "Nous n'avons pas de chien.", "n'avons pas de = no tenemos.", ['negation']),
          neg('Elles ___ pas de maison. (no tienen)', "n'ont", "Elles n'ont pas de maison.")],
        aa: [qa('il', 'a', 'un frère'), ord(['Nous', "n'avons", 'pas', 'de', 'canapé'], ['negation'])]
      }
    },
    {
      n: 4, title: 'Examen 4', sub: 'Repaso general: mitad elegir, mitad escribir',
      parts: {
        lieu: [sChoice('derriere', ['devant', 'entre']), sWrite('pres'), sPick('dans', ['sous', 'entre']), sWrite('gauche')],
        contr: [cde('chien', 'a-cote', 'armoire'), ca('chien', 'place', 'write'), cde('livre', 'pres', 'tableau', 'write'), ca('sac', 'magasins')],
        frase: [pf('boite', 'gauche', 'porte'), pf('livre', 'sous', 'lit', ['sur', 'dans', 'devant']), pf('sac', 'pres', 'bureau')],
        avoir: [av('Tu', 'as', 'une lampe.', ['a', 'avez']), av('Nous', 'avons', 'deux chats.'), av('Vous', 'avez', 'un livre ?'), av('Ils', 'ont', 'une piscine.', ['avons', 'a'])],
        expr: [neg("Vous n'avez pas ___ sac.", 'de', "Después de pas va de (no un): vous n'avez pas de sac.", { hint: 'Después de pas, una palabra muy corta.' }),
          neg('Je ___ pas de chaise. (no tengo)', "n'ai", "Je n'ai pas de chaise (ne + ai → n'ai)."),
          ch('No tienen ordenador =', ["Ils n'ont pas d'ordinateur.", "Ils n'ont pas de ordinateur.", "Ils ne ont pas d'ordinateur."], "Ils n'ont pas d'ordinateur.", "Delante de vocal: n'ont y d'ordinateur.", ['negation'])],
        aa: [qa('elles', 'ont', 'un jardin'), ord(['Mon frère', 'a', 'un vélo', 'dans', 'le jardin'], ['avoir'])]
      }
    },
    {
      n: 5, title: 'Examen 5', sub: 'Examen final: como el de clase',
      parts: {
        lieu: [sWrite('en-face'), sWrite('droite'), sWrite('entre'), sPick('loin', ['pres', 'a-cote', 'en-face'])],
        contr: [cde('chat', 'pres', 'hopital', 'write'), ca('chat', 'boulangerie', 'write'), ca('chien', 'jardin', 'write'), cde('maison', 'en-face', 'magasins', 'write')],
        frase: [pf('chat', 'droite', 'armoire'), pf('chien', 'loin', 'ecole'), pf('maison', 'en-face', 'parc')],
        avoir: [av("J'", 'ai', 'deux sœurs.'), gp('Mes cousins ___ un chien. (tienen)', 'ont', 'Mes cousins = ils → ont: mes cousins ont un chien.', ['avoir'], { hint: 'Mes cousins = ils.' }),
          av('On', 'a', 'un chat.'), av('Vous', 'avez', 'un vélo.')],
        expr: [neg("Je n'ai pas ___ ordinateur.", "d'", "Después de pas va de, y delante de vocal se escribe d' → je n'ai pas d'ordinateur.", { hint: 'Ordinateur empieza por vocal.' }),
          neg('Tu ___ pas de chat ? (no tienes)', "n'as", "Tu n'as pas de chat ? (ne + as → n'as).", { hint: 'Ne delante de vocal pierde la e.' }),
          neg('Nous ___ pas de jardin. (no tenemos)', "n'avons", "Nous n'avons pas de jardin.")],
        aa: [qa('vous', 'avez', 'un chat'), ord(['Est-ce que', 'vous', 'avez', 'un jardin', '?'], ['questions'])]
      }
    }
  ];

  EXAMS.forEach(function (ex) {
    var list = [];
    ORDER.forEach(function (sec) {
      ex.parts[sec].forEach(function (it) {
        it.section = sec;
        it.skill = sec === 'lieu' || sec === 'contr' || sec === 'frase' ? 'preps' : sec === 'aa' && it.type === 'order' ? 'sentence' : 'avoir';
        it.level = ex.n;
        it.id = 'e' + ex.n + '-' + (list.length + 1);
        list.push(it);
      });
    });
    ex.list = list;
  });

  PC.exams = { list: EXAMS, SECTIONS: SECTIONS, ORDER: ORDER, PART2: PART2, get: function (n) { return EXAMS[n - 1]; } };
})(window.PC);
