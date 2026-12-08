/* app.js — Arranque de la aplicación. */
(function (PC) {
  'use strict';
  PC.settings.apply();
  var logo = document.getElementById('logo');
  if (logo) logo.innerHTML = PC.art.guide;
  PC.timer.start();
  PC.store.onReset(function () { PC.settings.apply(); PC.ui.updateStars(); });
  PC.router.start();

  if (!PC.store.persistent) {
    setTimeout(function () { PC.ui.toast('Aviso: este navegador no deja guardar el progreso (¿modo privado?). Funciona, pero se perderá al cerrar.', 7000); }, 800);
  }

  // PWA: solo funciona servida por http(s), no abriendo el archivo directamente
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
        reg.update();
      }).catch(function (e) { console.warn('Service worker no registrado', e); });
    });
    // Cuando se instala una versión nueva, recargar una vez para mostrarla (sin perder el progreso).
    var hadController = !!navigator.serviceWorker.controller, reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController || reloaded) { hadController = true; return; }
      reloaded = true;
      PC.store.saveNow();
      location.reload();
    });
  }
})(window.PC);
