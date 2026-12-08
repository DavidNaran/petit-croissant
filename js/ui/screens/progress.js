/* progress.js — "Mi progreso": la vitrina de dulces, las preposiciones, la gramática y las insignias.
   Todo en positivo: lo conseguido se ve; lo pendiente se llama "en camino" o "nueva". */
(function (PC) {
  'use strict';
  var h = PC.h;
  var STATUS = { mastered: ['ok', '✔ Dominada'], learning: ['learn', '🌱 En camino'], 'new': ['new', '✨ Nueva'] };

  PC.router.add('progress', 'Mi progreso', function (main) {
    var d = PC.store.data;
    var mastered = PC.rewards.mastered();
    var pastries = d.rewards.pastries || [];
    var days = PC.rewards.studyDays(d);
    main.appendChild(PC.ui.pageHead('🧁 Mi progreso', '#/home'));
    main.appendChild(PC.ui.guide('Tienes <b>' + (d.rewards.stars || 0) + ' estrellas</b> y has practicado <b>' + days + (days === 1 ? ' día' : ' días') + '</b>. Las estrellas se ganan por terminar, por no rendirte y por mejorar.'));

    // Vitrina
    var shelf = h('div', { class: 'vitrine', role: 'list', 'aria-label': 'Vitrina de dulces' });
    PC.rewards.PASTRIES.forEach(function (p, i) {
      var got = pastries.filter(function (x) { return x.id === p.id; }).length;
      shelf.appendChild(h('div', { class: 'pastry' + (got ? '' : ' locked'), role: 'listitem', 'aria-label': got ? p.name + (got > 1 ? ' (' + got + ')' : '') : 'Hueco vacío ' + (i + 1) },
        h('span', { class: 'p-icon', 'aria-hidden': 'true' }, got ? p.icon : '?'),
        h('span', { class: 'p-name', lang: 'fr' }, got ? p.name + (got > 1 ? ' ×' + got : '') : '…')));
    });
    main.appendChild(h('div', { class: 'card stack' },
      h('h2', null, '🥐 Mi vitrina de la pastelería'),
      h('p', { class: 'small muted' }, 'Ganas un dulce cada vez que terminas una sesión con Coco o un examen.'),
      shelf));

    // Preposiciones
    var g = h('div', { class: 'grid tight' });
    PC.lex.PREPS.forEach(function (p) {
      var st = STATUS[PC.srs.status(p.id)];
      g.appendChild(h('a', { class: 'card vocab-card', href: '#/vocab/' + p.id, 'aria-label': p.fr + ': ' + st[1] },
        h('div', { class: 'pic', html: PC.art.scene(p.id).replace('role="img"', 'aria-hidden="true"') }),
        h('span', { class: 'word', lang: 'fr' }, p.fr),
        h('span', { class: 'badge-pill ' + st[0] }, st[1])));
    });
    main.appendChild(h('div', { class: 'card stack', style: { marginTop: '14px' } },
      h('h2', null, '📍 Preposiciones dominadas'),
      PC.ui.progressBar(mastered, PC.lex.PREPS.length, 'Preposiciones dominadas', mastered + ' de ' + PC.lex.PREPS.length),
      h('p', { class: 'small muted' }, 'Una preposición está dominada cuando la reconoces en el dibujo y la escribes bien en dos sesiones distintas.'),
      g));

    // Gramática
    var gram = h('div', { class: 'card stack', style: { marginTop: '14px' } }, h('h2', null, '🧩 Gramática'));
    Object.keys(PC.content.GRAMMAR_TAGS).forEach(function (t) {
      var T = PC.content.GRAMMAR_TAGS[t];
      if (T.prep) return;
      var s = PC.srs.get(t);
      var acc = s && s.seen ? s.ok / s.seen : 0;
      gram.appendChild(h('div', null, h('div', { class: 'small', style: { fontWeight: 700 } }, T.label),
        PC.ui.progressBar(Math.round(acc * 100), 100, T.label, s && s.seen ? Math.round(acc * 100) + ' % de aciertos' : 'sin empezar')));
    });
    main.appendChild(gram);

    // Insignias
    var badges = h('div', { class: 'grid tight' });
    PC.rewards.BADGES.forEach(function (b) {
      var got = !!d.rewards.badges[b.id];
      badges.appendChild(h('div', { class: 'card medal' + (got ? '' : ' locked') },
        h('div', { class: 'm-icon', 'aria-hidden': 'true' }, b.icon),
        h('div', { class: 'm-name' }, b.name + (got ? ' ✔' : '')),
        h('div', { class: 'm-desc' }, got ? '¡Conseguida!' : b.desc)));
    });
    main.appendChild(h('div', { class: 'card', style: { marginTop: '14px' } }, h('h2', null, '🏅 Mis insignias'), badges));
  });
})(window.PC);
