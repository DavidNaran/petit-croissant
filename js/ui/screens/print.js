/* print.js — Elegir e imprimir fichas A4 (vista previa en pantalla). */
(function (PC) {
  'use strict';
  var h = PC.h;
  var state = { id: 'preps', key: true, seed: 1 };

  PC.router.add('print', 'Fichas para imprimir', function (main) {
    main.appendChild(PC.ui.pageHead('🖨️ Fichas para imprimir', '#/home'));
    main.appendChild(PC.ui.guide('Elige una ficha y pulsa <b>Imprimir</b>. Así puedes practicar también con <b>lápiz y papel</b>. El solucionario sale en una hoja aparte.'));

    var chooser = h('div', { class: 'choice-row' });
    PC.sheets.SHEETS.forEach(function (s) {
      chooser.appendChild(h('button', { type: 'button', class: 'choice-chip', 'aria-pressed': state.id === s.id ? 'true' : 'false', title: s.desc,
        onclick: function () { state.id = s.id; PC.router.refresh(); } }, s.icon + ' ' + s.title));
    });
    var meta = PC.sheets.SHEETS.filter(function (s) { return s.id === state.id; })[0];
    var keyInp = h('input', { type: 'checkbox' });
    keyInp.checked = state.key;
    keyInp.addEventListener('change', function () { state.key = keyInp.checked; PC.router.refresh(); });

    main.appendChild(h('div', { class: 'card stack' },
      h('p', null, 'Elige la ficha:'), chooser,
      meta ? h('p', { class: 'small muted' }, meta.icon + ' ' + meta.desc) : null,
      h('label', { class: 'switch' }, keyInp, 'Con solucionario (en una hoja aparte)'),
      h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn', onclick: doPrint }, '🖨️ Imprimir'),
        h('button', { type: 'button', class: 'btn secondary', onclick: function () { state.seed = 1 + Math.floor(Math.random() * 9999); PC.router.refresh(); } }, '🔀 Otra versión')),
      h('p', { class: 'small muted' }, 'En la ventana de impresión elige tamaño A4 y, si aparece, desactiva «encabezados y pies de página». En la tablet también puedes «Guardar como PDF».')));

    var preview = h('div', { class: 'sheet-preview', 'aria-label': 'Vista previa' });
    PC.sheets.build(state.id, state.seed, state.key).forEach(function (p) { preview.appendChild(p); });
    main.appendChild(h('h2', { style: { marginTop: '1rem' } }, 'Vista previa'));
    main.appendChild(preview);
  });

  function doPrint() {
    var root = document.getElementById('print-root');
    if (!root) return;
    PC.clear(root);
    PC.sheets.build(state.id, state.seed, state.key).forEach(function (p) { root.appendChild(p); });
    setTimeout(function () { window.print(); }, 60);
  }
})(window.PC);
