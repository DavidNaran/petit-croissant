/* speech.js — Síntesis de voz (Web Speech API) con alternativa si no hay voz.
   - Francés: voz fr-FR (se prefieren las voces locales; elegible en Ajustes)
   - Español: voz es-ES para leer instrucciones y lo que dice Coco */
(function (PC) {
  'use strict';
  var synth = window.speechSynthesis || null;
  var supported = !!(synth && window.SpeechSynthesisUtterance);
  var voices = [];
  var current = null;

  function loadVoices() {
    if (!supported) return;
    try { voices = synth.getVoices() || []; } catch (e) { voices = []; }
  }
  if (supported) {
    loadVoices();
    if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', loadVoices);
    else synth.onvoiceschanged = loadVoices;
  }

  function frenchVoices() {
    return voices.filter(function (v) { return /^fr([-_]|$)/i.test(v.lang); });
  }
  function pickVoice(lang) {
    if (!voices.length) loadVoices();
    if (lang === 'fr') {
      var pref = PC.settings.get().voiceFr;
      var list = frenchVoices();
      if (pref) { var p = list.filter(function (v) { return v.voiceURI === pref; })[0]; if (p) return p; }
      var order = [/fr[-_]FR/i, /fr[-_](BE|CH)/i, /fr[-_]CA/i, /^fr/i];
      for (var i = 0; i < order.length; i++) {
        var local = list.filter(function (v) { return order[i].test(v.lang) && v.localService; })[0];
        if (local) return local;
        var any = list.filter(function (v) { return order[i].test(v.lang); })[0];
        if (any) return any;
      }
      return null;
    }
    var es = voices.filter(function (v) { return /^es[-_]ES/i.test(v.lang); })[0] || voices.filter(function (v) { return /^es/i.test(v.lang); })[0];
    return es || null;
  }

  /** ¿Se puede reproducir francés? Si la lista de voces aún no ha cargado, se asume que sí (Safari). */
  function canSpeakFrench() {
    if (!supported) return false;
    if (!voices.length) return true;
    return frenchVoices().length > 0;
  }

  function say(text, opts) {
    opts = opts || {};
    var lang = opts.lang || 'fr';
    if (!supported || !text) return Promise.resolve(false);
    return new Promise(function (resolve) {
      try {
        if (synth.speaking || synth.pending) synth.cancel();
        var u = new SpeechSynthesisUtterance(text);
        u.lang = lang === 'fr' ? 'fr-FR' : 'es-ES';
        var v = pickVoice(lang);
        if (v) { u.voice = v; u.lang = v.lang; }
        var rate = lang === 'fr' ? (PC.settings.get().rate || 0.85) : 1;
        if (opts.slow) rate = Math.max(0.5, rate - 0.3);
        u.rate = rate;
        u.pitch = 1;
        u.volume = opts.volume || 1;
        u.onend = function () { current = null; resolve(true); };
        u.onerror = function () { current = null; resolve(false); };
        current = u;
        synth.speak(u);
        // Algunos navegadores se "atascan" en pausa: reanudar por si acaso.
        if (synth.paused) synth.resume();
      } catch (e) { resolve(false); }
    });
  }

  function stop() { if (supported) { try { synth.cancel(); } catch (e) {} } }

  /** Botón 🔊 reutilizable. text puede ser función (texto dinámico). */
  function button(text, opts) {
    opts = opts || {};
    var label = opts.label || (opts.slow ? 'Escuchar despacio' : 'Escuchar');
    var btn = PC.h('button', {
      type: 'button',
      class: 'speak-btn' + (opts.slow ? ' slow' : '') + (opts.className ? ' ' + opts.className : ''),
      'aria-label': label,
      title: label
    }, opts.slow ? '🐢' : '🔊', opts.showLabel ? PC.h('span', null, opts.showLabel) : null);
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      if (!supported || (opts.lang !== 'es' && !canSpeakFrench())) {
        PC.ui.toast(opts.lang === 'es' ? 'Este dispositivo no tiene voz. Puedes leerlo tú o pedir ayuda.' : 'No hay voz en francés en este dispositivo. En Ajustes te explico cómo instalarla.');
        return;
      }
      var t = typeof text === 'function' ? text() : text;
      btn.classList.add('speaking');
      say(t, { lang: opts.lang || 'fr', slow: !!opts.slow }).then(function () { btn.classList.remove('speaking'); });
    });
    return btn;
  }

  PC.speech = {
    supported: supported,
    say: say,
    stop: stop,
    button: button,
    canSpeakFrench: canSpeakFrench,
    frenchVoices: function () { loadVoices(); return frenchVoices(); },
    /** Fuerza el modo sin voz (para pruebas): PC.speech.disable() */
    disable: function () { supported = false; PC.speech.supported = false; }
  };
})(window.PC);
