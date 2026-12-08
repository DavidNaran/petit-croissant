/* settings.js — Preferencias visuales y de audio. Se aplican como variables CSS. */
(function (PC) {
  'use strict';

  var FONTS = {
    verdana: { label: 'Verdana', css: 'Verdana, Tahoma, "DejaVu Sans", sans-serif' },
    arial: { label: 'Arial', css: 'Arial, Helvetica, "Liberation Sans", sans-serif' },
    opendyslexic: { label: 'OpenDyslexic', css: '"OpenDyslexic", Verdana, Tahoma, sans-serif' }
  };
  var BGS = [
    { id: 'cream', label: 'Crema', color: '#fbf6ec' },
    { id: 'pink', label: 'Rosa', color: '#fbecef' },
    { id: 'blue', label: 'Azul', color: '#e8f0fa' },
    { id: 'green', label: 'Verde', color: '#e7f4ea' },
    { id: 'grey', label: 'Gris', color: '#eeeeec' },
    { id: 'white', label: 'Blanco', color: '#ffffff' },
    { id: 'dark', label: 'Oscuro suave', color: '#232634' }
  ];
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var DEFAULTS = {
    font: 'verdana',
    size: 20,          // px (16-30)
    letter: 0.03,      // em (0 - 0.2)
    word: 0.12,        // em (0 - 0.6)
    line: 1.6,         // (1.3 - 2.2)
    bg: 'cream',
    motion: !reduced,
    rate: 0.85,        // velocidad de la voz en francés
    autoRead: true,    // leer instrucciones en voz alta (reduce la carga de lectura)
    voiceFr: '',       // voiceURI preferida
    celebrate: true,
    name: '',          // opcional, solo en este dispositivo
    sessionLen: 'normal', // short (6 min) | normal (10 min) | long (15 min)
    focus: true,       // modo concentración
    pauses: true,      // pausas activas
    liaison: true,     // ayuda visual de liaisons (nous‿avons)
    speakOptions: false // leer en voz alta la opción que se toca
  };
  var SESSION = { short: { label: 'Corta (6 min)', min: 6, warm: 2, main: 5, game: 3 }, normal: { label: 'Normal (10 min)', min: 10, warm: 3, main: 7, game: 4 }, long: { label: 'Larga (15 min)', min: 15, warm: 3, main: 8, game: 6 } };
  var LIMITS = { size: [16, 30, 2], letter: [0, 0.2, 0.03], word: [0, 0.6, 0.1], line: [1.3, 2.2, 0.15] };

  function get() {
    var s = PC.store.data.settings;
    Object.keys(DEFAULTS).forEach(function (k) { if (s[k] === undefined) s[k] = DEFAULTS[k]; });
    return s;
  }

  function apply() {
    var s = get();
    var root = document.documentElement.style;
    root.setProperty('--font', (FONTS[s.font] || FONTS.verdana).css);
    root.setProperty('--fs', s.size + 'px');
    root.setProperty('--ls', s.letter.toFixed(2) + 'em');
    root.setProperty('--ws', s.word.toFixed(2) + 'em');
    root.setProperty('--lh', String(s.line.toFixed(2)));
    document.documentElement.setAttribute('data-bg', s.bg);
    document.documentElement.setAttribute('data-motion', s.motion ? 'on' : 'off');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', s.bg === 'dark' ? '#232634' : '#2d5ea8');
    document.documentElement.setAttribute('data-focus', s.focus ? 'on' : 'off');
    document.documentElement.setAttribute('data-liaison', s.liaison ? 'on' : 'off');
  }

  function set(key, value) {
    var s = get();
    if (LIMITS[key]) {
      var l = LIMITS[key];
      value = Math.max(l[0], Math.min(l[1], Math.round(value * 100) / 100));
    }
    s[key] = value;
    PC.store.save();
    apply();
  }

  function reset() {
    var name = get().name;
    PC.store.data.settings = JSON.parse(JSON.stringify(DEFAULTS));
    PC.store.data.settings.name = name;
    PC.store.save();
    apply();
  }

  /** ¿Está disponible la fuente OpenDyslexic (instalada o en /fonts)? */
  function hasOpenDyslexic() {
    if (!document.fonts || !document.fonts.check) return false;
    try { return document.fonts.check('16px "OpenDyslexic"'); } catch (e) { return false; }
  }

  PC.settings = { get: get, set: set, apply: apply, reset: reset, FONTS: FONTS, BGS: BGS, SESSION: SESSION, session: function () { return SESSION[get().sessionLen] || SESSION.normal; }, LIMITS: LIMITS, DEFAULTS: DEFAULTS, hasOpenDyslexic: hasOpenDyslexic };
})(window.PC);
