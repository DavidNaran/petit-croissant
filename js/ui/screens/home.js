/* home.js — Pantalla de inicio: un botón grande con Coco y el resto, a mano. */
(function (PC) {
  'use strict';
  var h = PC.h;
  function tile(cls, href, icon, title, sub) {
    return h('a', { class: 'tile ' + cls, href: href }, h('span', { class: 'tile-icon', 'aria-hidden': 'true' }, icon), h('span', { class: 'tile-title' }, title), h('span', { class: 'tile-sub' }, sub));
  }
  function mini(href, icon, title, sub) {
    return h('a', { class: 'tile mini', href: href }, h('span', { class: 'tile-icon', 'aria-hidden': 'true' }, icon), h('span', null, h('span', { class: 'tile-title' }, title), h('br'), h('span', { class: 'tile-sub' }, sub)));
  }

  PC.router.add('home', 'Inicio', function (main) {
    var d = PC.store.data;
    var errors = PC.picker.openErrorCount();
    var mastered = PC.rewards.mastered();
    var hour = new Date().getHours();
    var name = (PC.settings.get().name || '').trim();
    var hello = (hour < 19 ? '¡Bonjour' : '¡Bonsoir') + (name ? ', ' + PC.esc(name) : '') + '!';
    var first = !d.stats.answered;
    main.appendChild(PC.ui.guide(first
      ? hello + ' Soy <b>Coco</b>, un cruasán muy francés 🥐. Vamos a preparar juntos el examen de francés. Toca <b>Empezar</b> y yo te digo qué hacer.'
      : hello + ' ¡Qué bien verte otra vez! Ya dominas <b>' + mastered + ' de ' + PC.lex.PREPS.length + '</b> preposiciones. Toca <b>Empezar</b> y seguimos.', { autoRead: true }));

    var resume = d.resume && d.runs[d.resume.runKey] ? d.resume : null;
    var nx = PC.guided.next();
    main.appendChild(h('a', { class: 'tile start-tile', href: resume ? resume.route : '#/start', 'aria-label': resume ? 'Continuar: ' + resume.label : 'Empezar. Hoy toca: ' + nx.title },
      h('span', { class: 'start-play', 'aria-hidden': 'true' }, '▶'),
      h('span', null,
        h('span', { class: 'tile-title' }, resume ? 'Continuar' : (first ? 'Empezar' : 'Empezar con Coco')),
        h('br'),
        h('span', { class: 'tile-sub' }, resume ? resume.label : 'Hoy toca: ' + nx.title))));

    main.appendChild(h('div', { class: 'grid two' },
      tile('vocab', '#/vocab', '📍', 'Fichas', 'Las ' + PC.lex.PREPS.length + ' preposiciones con su dibujo'),
      tile('grammar', '#/grammar', '🧩', 'Gramática', 'Preposiciones, au/du y el verbo avoir'),
      tile('practice', '#/practice', '✏️', 'Practicar', 'Cuaderno de ejercicios en tandas cortas'),
      tile('exam', '#/exam', '🏆', 'Examen', PC.exams.list.length + ' simulacros sin reloj')));

    main.appendChild(h('div', { class: 'grid two', style: { marginTop: '14px' } },
      mini('#/review', '🎯', 'Repasar mis errores', errors ? errors + ' para repasar' : 'Nada pendiente 🎉'),
      mini('#/practice/mix', '🎲', 'Práctica sorpresa', 'Mezcla lo que más te cuesta'),
      mini('#/print', '🖨️', 'Fichas para imprimir', 'Con solucionario aparte'),
      mini('#/progress', '🧁', 'Mi progreso', (d.rewards.stars || 0) + ' estrellas · ' + ((d.rewards.pastries || []).length) + ' dulces'),
      mini('#/settings', '⚙️', 'Ajustes', 'Letra, colores y voz'),
      mini('#/parents', '👪', 'Zona de padres', 'Resultados y consejos')));
  });
})(window.PC);
