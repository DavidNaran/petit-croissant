/* timer.js — Tiempo de estudio activo y sesiones.
   Solo cuenta mientras la pestaña está visible y ha habido interacción en el último minuto. */
(function (PC) {
  'use strict';
  var TICK = 5000;          // ms
  var IDLE = 60000;         // ms sin tocar = inactiva
  var SESSION_GAP = 30 * 60 * 1000; // 30 min sin uso = nueva sesión
  var lastAct = Date.now();
  var activeSec = 0;        // segundos activos desde que se abrió la app (para las pausas)

  function day() {
    var d = PC.store.data.stats.daily, t = PC.today();
    if (!d[t]) d[t] = { sec: 0, answered: 0, ok: 0 };
    return d[t];
  }

  function startSession() {
    var s = PC.store.data.session;
    var now = Date.now();
    if (!s.last || now - s.last > SESSION_GAP) s.n = (s.n || 0) + 1;
    s.last = now;
    PC.store.save();
  }

  function activity() {
    var now = Date.now();
    if (now - PC.store.data.session.last > SESSION_GAP) startSession();
    lastAct = now;
  }

  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, activity, { passive: true });
  });

  setInterval(function () {
    if (document.visibilityState !== 'visible') return;
    if (Date.now() - lastAct > IDLE) return;
    day().sec += TICK / 1000;
    activeSec += TICK / 1000;
    if (PC.store.data.coco) PC.store.data.coco.activeSec = (PC.store.data.coco.activeSec || 0) + TICK / 1000;
    PC.store.data.session.last = Date.now();
    PC.store.save();
  }, TICK);

  PC.timer = {
    start: startSession,
    day: day,
    session: function () { return PC.store.data.session.n || 1; },
    active: function () { return activeSec; },
    /** Segundos activos desde una marca de tiempo (para sugerir pausas). */
    activeSince: function (sinceMs) { return Math.round((Date.now() - sinceMs) / 1000); }
  };
})(window.PC);
