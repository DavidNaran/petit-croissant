/* settings.js — Ajustes de lectura, color, movimiento y voz (con vista previa en vivo). */
(function (PC) {
  'use strict';
  var h = PC.h;

  PC.router.add('settings', 'Ajustes', function (main) {
    var S = PC.settings;
    var s = S.get();
    function rerender() { var y = window.scrollY; PC.router.refresh(); window.scrollTo(0, y); }
    function chip(label, pressed, onClick, extra) {
      return h('button', Object.assign({ type: 'button', class: 'choice-chip', 'aria-pressed': pressed ? 'true' : 'false', onclick: function () { onClick(); rerender(); } }, extra || {}), label);
    }
    function stepper(key, label, fmt) {
      var L = S.LIMITS[key];
      return h('div', { class: 'setting' },
        h('span', { class: 'setting-title', id: 'lbl-' + key }, label),
        h('div', { class: 'stepper', role: 'group', 'aria-labelledby': 'lbl-' + key },
          h('button', { type: 'button', class: 'btn secondary', 'aria-label': 'Menos', disabled: s[key] <= L[0] + 1e-9, onclick: function () { S.set(key, s[key] - L[2]); rerender(); } }, '−'),
          h('span', { class: 'value', 'aria-live': 'polite' }, fmt(s[key])),
          h('button', { type: 'button', class: 'btn secondary', 'aria-label': 'Más', disabled: s[key] >= L[1] - 1e-9, onclick: function () { S.set(key, s[key] + L[2]); rerender(); } }, '+')));
    }
    function toggle(key, label) {
      var inp = h('input', { type: 'checkbox' });
      inp.checked = !!s[key];
      inp.addEventListener('change', function () { S.set(key, inp.checked); rerender(); });
      return h('label', { class: 'switch' }, inp, label);
    }

    main.appendChild(PC.ui.pageHead('⚙️ Ajustes', '#/home'));
    main.appendChild(h('div', { class: 'preview-box', style: { marginBottom: '14px' } },
      h('p', { style: { fontWeight: 700 } }, 'Vista previa'),
      h('p', { lang: 'fr' }, 'Le chat est sous la table. J’ai onze ans.'),
      h('p', null, 'El gato está debajo de la mesa. Tengo once años.')));

    var fontRow = h('div', { class: 'choice-row' });
    Object.keys(S.FONTS).forEach(function (k) {
      fontRow.appendChild(chip(S.FONTS[k].label, s.font === k, function () { S.set('font', k); }, { style: { fontFamily: S.FONTS[k].css } }));
    });
    var odNote = (s.font === 'opendyslexic' && !S.hasOpenDyslexic())
      ? h('p', { class: 'notice warn small' }, 'OpenDyslexic no está instalada en este dispositivo, así que se usa Verdana. El README explica cómo añadirla.')
      : null;

    var bgRow = h('div', { class: 'choice-row' });
    S.BGS.forEach(function (b) {
      bgRow.appendChild(h('button', { type: 'button', class: 'swatch' + (b.id === 'dark' ? ' dark' : ''), style: { background: b.color }, 'aria-pressed': s.bg === b.id ? 'true' : 'false', 'aria-label': 'Fondo ' + b.label, title: b.label, onclick: function () { S.set('bg', b.id); rerender(); } }));
    });

    var rateRow = h('div', { class: 'choice-row' });
    [[0.65, '🐢 Muy despacio'], [0.85, '🙂 Despacio'], [1, '🐇 Normal']].forEach(function (r) {
      rateRow.appendChild(chip(r[1], Math.abs(s.rate - r[0]) < 0.01, function () { S.set('rate', r[0]); }));
    });

    var voiceBox = h('div');
    function fillVoices() {
      PC.clear(voiceBox);
      if (!PC.speech.supported) { voiceBox.appendChild(h('p', { class: 'notice warn' }, 'Este navegador no tiene síntesis de voz. Los ejercicios de escuchar enseñan el texto o el significado en su lugar.')); return; }
      var list = PC.speech.frenchVoices();
      if (!list.length) { voiceBox.appendChild(h('p', { class: 'notice warn small' }, 'No encuentro ninguna voz en francés. Puedes instalarla gratis: en iPad o iPhone, Ajustes › Accesibilidad › Contenido leído › Voces › Francés; en Windows, Configuración › Hora e idioma › Voz › Agregar voces › Français; en Android, Ajustes › Idioma › Salida de texto a voz. Mientras tanto, los ejercicios de escuchar enseñan el texto.')); return; }
      var sel = h('select', { class: 'big', 'aria-label': 'Voz en francés' });
      sel.appendChild(h('option', { value: '' }, 'Automática (recomendada)'));
      list.forEach(function (v) { var o = h('option', { value: v.voiceURI }, v.name + ' (' + v.lang + ')'); if (v.voiceURI === s.voiceFr) o.selected = true; sel.appendChild(o); });
      sel.addEventListener('change', function () { S.set('voiceFr', sel.value); PC.speech.say('Bonjour ! Le chat est sur la table.'); });
      voiceBox.appendChild(sel);
    }
    fillVoices();
    if (PC.speech.supported && !PC.speech.frenchVoices().length) setTimeout(fillVoices, 800);

    var nameInp = h('input', { type: 'text', id: 'name-inp', class: 'answer-input', maxlength: '20', autocomplete: 'off', placeholder: '(opcional)', style: { maxWidth: '260px' } });
    nameInp.value = s.name || '';
    nameInp.addEventListener('change', function () { var v = nameInp.value.trim().slice(0, 20); S.set('name', v); PC.ui.toast(v ? '¡Encantado, ' + v + '! 🥐' : 'Vale, sin nombre.'); });
    var lenRow = h('div', { class: 'choice-row' });
    [['short', '⏱️ Corta (6 min)'], ['normal', '🥐 Normal (10 min)'], ['long', '💪 Larga (15 min)']].forEach(function (r) {
      lenRow.appendChild(chip(r[1], s.sessionLen === r[0], function () { S.set('sessionLen', r[0]); }));
    });
    main.appendChild(h('div', { class: 'card', style: { marginBottom: '14px' } },
      h('div', { class: 'setting' }, h('label', { class: 'setting-title', for: 'name-inp' }, '🙂 ¿Cómo te llamas?'), nameInp,
        h('p', { class: 'small muted' }, 'Es opcional y solo se guarda en este dispositivo. Coco lo usa para saludarte.')),
      h('div', { class: 'setting' }, h('span', { class: 'setting-title' }, '🧭 Duración de la sesión con Coco'), lenRow),
      h('div', { class: 'setting' }, h('span', { class: 'setting-title' }, '🎯 Concentración'),
        toggle('focus', 'Modo concentración: en los ejercicios se esconde todo lo demás'), h('br'),
        toggle('pauses', 'Pausas activas: cada ~9 minutos, un momento para moverse'), h('br'),
        toggle('liaison', 'Ayuda de pronunciación: marcar las uniones (nous‿avons)'))));

    main.appendChild(h('div', { class: 'card' },
      h('div', { class: 'setting' }, h('span', { class: 'setting-title' }, '🔤 Tipo de letra'), fontRow, odNote),
      stepper('size', '🔠 Tamaño de letra', function (v) { return v + ' px'; }),
      stepper('letter', '↔️ Espacio entre letras', function (v) { return v.toFixed(2) + ' em'; }),
      stepper('word', '⬌ Espacio entre palabras', function (v) { return v.toFixed(1) + ' em'; }),
      stepper('line', '↕️ Espacio entre líneas', function (v) { return v.toFixed(2); }),
      h('div', { class: 'setting' }, h('span', { class: 'setting-title' }, '🎨 Color del fondo'), bgRow),
      h('div', { class: 'setting' }, h('span', { class: 'setting-title' }, '✨ Movimiento'), toggle('motion', 'Animaciones suaves'), h('br'), toggle('celebrate', 'Celebraciones con estrellas')),
      h('div', { class: 'setting' }, h('span', { class: 'setting-title' }, '🔊 Voz'),
        rateRow, h('div', { style: { marginTop: '10px' } }, toggle('autoRead', 'Leer las instrucciones en voz alta automáticamente')),
        h('div', { style: { marginTop: '10px' } }, voiceBox),
        h('div', { style: { marginTop: '10px' } }, toggle('speakOptions', 'Leer en voz alta cada opción al tocarla')),
        h('div', { class: 'btn-row' }, PC.speech.button('Bonjour ! Le chat est sur la table.', { showLabel: 'Probar francés' }), PC.speech.button('Hola, soy Coco. ¡Vamos a aprender francés!', { lang: 'es', showLabel: 'Probar español' }))),
      h('div', { class: 'setting' }, h('button', { type: 'button', class: 'btn secondary', onclick: function () { S.reset(); rerender(); PC.ui.toast('Ajustes como al principio ✔'); } }, '↺ Volver a los ajustes iniciales'))));
  });
})(window.PC);
