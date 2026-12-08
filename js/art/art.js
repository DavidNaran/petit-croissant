/* art.js — Ilustraciones SVG propias: Coco (la guía), escenas de preposiciones e iconos.
   Las escenas son FIJAS: cada preposición tiene siempre el mismo dibujo (sur y sous usan la
   misma mesa, devant y derrière la misma caja vista desde el mismo sitio) para no crear
   interferencias visuales. Todo el punto de vista es el de quien mira la pantalla (👁). */
(function (PC) {
  'use strict';

  /* ---------- Piezas ---------- */
  var GREY = '#7d8594', GREY_D = '#5b6270', INK = '#2a2430';

  /** Gato de perfil. (x, y) = punto entre las patas, en el suelo. flip: mira a la izquierda. */
  function cat(x, y, s, flip) {
    var t = 'translate(' + x + ',' + y + ') scale(' + (flip ? -s : s) + ',' + s + ')';
    return '<g transform="' + t + '">' +
      '<path d="M-24,-14 q-18,-4 -14,-30" fill="none" stroke="' + GREY_D + '" stroke-width="6" stroke-linecap="round"/>' +
      '<ellipse cx="-4" cy="-17" rx="23" ry="15" fill="' + GREY + '" stroke="' + GREY_D + '" stroke-width="2"/>' +
      '<rect x="-20" y="-8" width="7" height="8" rx="3" fill="' + GREY_D + '"/><rect x="6" y="-8" width="7" height="8" rx="3" fill="' + GREY_D + '"/>' +
      '<polygon points="9,-42 11,-58 20,-46" fill="' + GREY + '" stroke="' + GREY_D + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="22,-46 30,-58 31,-41" fill="' + GREY + '" stroke="' + GREY_D + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="20" cy="-35" r="14" fill="' + GREY + '" stroke="' + GREY_D + '" stroke-width="2"/>' +
      '<circle cx="25" cy="-38" r="2.6" fill="' + INK + '"/>' +
      '<polygon points="31,-33 34,-31 31,-29" fill="#e07a95"/>' +
      '<path d="M27,-29 q3,2 6,0" fill="none" stroke="' + INK + '" stroke-width="1.5"/>' +
      '</g>';
  }
  function box(x, y, w, hgt, open) {
    // (x, y) = esquina inferior izquierda
    var top = y - hgt;
    var out = '<rect x="' + x + '" y="' + top + '" width="' + w + '" height="' + hgt + '" rx="3" fill="#c99a5b" stroke="#80592b" stroke-width="2.5"/>' +
      '<rect x="' + (x + w / 2 - 6) + '" y="' + top + '" width="12" height="' + hgt + '" fill="#e0bd85" opacity=".8"/>';
    if (open) {
      out += '<polygon points="' + x + ',' + top + ' ' + (x - 14) + ',' + (top - 14) + ' ' + (x + w * 0.35) + ',' + (top - 10) + ' ' + (x + w * 0.4) + ',' + top + '" fill="#b5864a" stroke="#80592b" stroke-width="2"/>' +
        '<polygon points="' + (x + w) + ',' + top + ' ' + (x + w + 14) + ',' + (top - 14) + ' ' + (x + w * 0.65) + ',' + (top - 10) + ' ' + (x + w * 0.6) + ',' + top + '" fill="#b5864a" stroke="#80592b" stroke-width="2"/>';
    }
    return out;
  }
  function table(x, y, w, hgt) {
    // (x, y) = suelo bajo la pata izquierda
    var top = y - hgt;
    return '<rect x="' + (x + 6) + '" y="' + top + '" width="9" height="' + hgt + '" fill="#7a4f2a"/>' +
      '<rect x="' + (x + w - 15) + '" y="' + top + '" width="9" height="' + hgt + '" fill="#7a4f2a"/>' +
      '<rect x="' + x + '" y="' + (top - 10) + '" width="' + w + '" height="12" rx="4" fill="#9c6b3f" stroke="#6b4423" stroke-width="2"/>';
  }
  function house(x, y, w) {
    var hgt = w * 0.75;
    return '<rect x="' + x + '" y="' + (y - hgt) + '" width="' + w + '" height="' + hgt + '" fill="#f4e3c3" stroke="#8a6a3a" stroke-width="2"/>' +
      '<polygon points="' + (x - 8) + ',' + (y - hgt) + ' ' + (x + w / 2) + ',' + (y - hgt - w * 0.5) + ' ' + (x + w + 8) + ',' + (y - hgt) + '" fill="#c4574f" stroke="#8a3a34" stroke-width="2"/>' +
      '<rect x="' + (x + w * 0.38) + '" y="' + (y - hgt * 0.5) + '" width="' + (w * 0.24) + '" height="' + (hgt * 0.5) + '" fill="#6b8fc7"/>' +
      '<rect x="' + (x + w * 0.1) + '" y="' + (y - hgt * 0.8) + '" width="' + (w * 0.2) + '" height="' + (w * 0.18) + '" fill="#cfe3f7" stroke="#8a6a3a"/>';
  }
  function school(x, y, w) {
    var hgt = w * 0.7;
    return '<rect x="' + x + '" y="' + (y - hgt) + '" width="' + w + '" height="' + hgt + '" fill="#e8d3b0" stroke="#7a5a30" stroke-width="2"/>' +
      '<rect x="' + (x - 4) + '" y="' + (y - hgt - 10) + '" width="' + (w + 8) + '" height="12" fill="#2d5ea8"/>' +
      '<line x1="' + (x + w / 2) + '" y1="' + (y - hgt - 10) + '" x2="' + (x + w / 2) + '" y2="' + (y - hgt - 34) + '" stroke="#444" stroke-width="2"/>' +
      '<rect x="' + (x + w / 2) + '" y="' + (y - hgt - 34) + '" width="7" height="12" fill="#2d5ea8"/><rect x="' + (x + w / 2 + 7) + '" y="' + (y - hgt - 34) + '" width="7" height="12" fill="#fff" stroke="#999" stroke-width=".5"/><rect x="' + (x + w / 2 + 14) + '" y="' + (y - hgt - 34) + '" width="7" height="12" fill="#d84a4a"/>' +
      '<rect x="' + (x + w * 0.4) + '" y="' + (y - hgt * 0.45) + '" width="' + (w * 0.2) + '" height="' + (hgt * 0.45) + '" fill="#7a5a30"/>' +
      '<rect x="' + (x + w * 0.1) + '" y="' + (y - hgt * 0.8) + '" width="' + (w * 0.2) + '" height="' + (w * 0.16) + '" fill="#cfe3f7" stroke="#7a5a30"/>' +
      '<rect x="' + (x + w * 0.7) + '" y="' + (y - hgt * 0.8) + '" width="' + (w * 0.2) + '" height="' + (w * 0.16) + '" fill="#cfe3f7" stroke="#7a5a30"/>';
  }
  function tree(x, y, s) {
    s = s || 1;
    return '<rect x="' + (x - 4 * s) + '" y="' + (y - 22 * s) + '" width="' + (8 * s) + '" height="' + (22 * s) + '" fill="#7a5530"/>' +
      '<circle cx="' + x + '" cy="' + (y - 34 * s) + '" r="' + (17 * s) + '" fill="#5aa469" stroke="#3d7a4a" stroke-width="2"/>';
  }
  function ground(y) { return '<rect x="0" y="' + y + '" width="240" height="' + (170 - y) + '" fill="#efe3c8"/><line x1="0" y1="' + y + '" x2="240" y2="' + y + '" stroke="#cdb98f" stroke-width="2"/>'; }
  /** Suelo en perspectiva + ojo: "tú miras desde aquí". */
  function floorPersp() {
    return '<polygon points="40,96 200,96 236,166 4,166" fill="#efe3c8" stroke="#cdb98f" stroke-width="2"/>' +
      '<text x="120" y="164" text-anchor="middle" font-size="11" fill="#5d5a55" font-family="Verdana,sans-serif">👁 tú miras desde aquí</text>';
  }
  function arrow(x1, x2, y, label) {
    var dir = x2 > x1 ? 1 : -1;
    return '<line x1="' + x1 + '" y1="' + y + '" x2="' + (x2 - dir * 8) + '" y2="' + y + '" stroke="#2d5ea8" stroke-width="4" stroke-dasharray="' + (label === 'lejos' ? '8 6' : '0') + '"/>' +
      '<polygon points="' + x2 + ',' + y + ' ' + (x2 - dir * 12) + ',' + (y - 8) + ' ' + (x2 - dir * 12) + ',' + (y + 8) + '" fill="#2d5ea8"/>' +
      (label ? '<text x="' + ((x1 + x2) / 2) + '" y="' + (y - 8) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#2d5ea8" font-family="Verdana,sans-serif">' + label + '</text>' : '');
  }
  function wrap(body, label) {
    return '<svg viewBox="0 0 240 170" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + label + '"><rect width="240" height="170" rx="14" fill="#fdf9f1"/>' + body + '</svg>';
  }

  /* ---------- Escenas: una por preposición ---------- */
  var SCENES = {
    sur: { label: 'El gato está encima de la mesa', draw: function () { return ground(140) + table(60, 140, 120, 46) + cat(118, 84, 0.9); } },
    sous: { label: 'El gato está debajo de la mesa', draw: function () { return ground(140) + table(60, 140, 120, 46) + cat(118, 140, 0.62); } },
    dans: { label: 'El gato está dentro de la caja', draw: function () { return ground(140) + cat(122, 128, 0.85) + box(78, 140, 84, 42, true); } },
    devant: { label: 'El gato está delante de la caja (más cerca de ti)', draw: function () { return floorPersp() + '<ellipse cx="130" cy="112" rx="42" ry="6" fill="#d8c8a6"/>' + box(92, 112, 76, 56) + '<ellipse cx="120" cy="150" rx="34" ry="6" fill="#d8c8a6"/>' + cat(118, 150, 1.1); } },
    derriere: { label: 'El gato está detrás de la caja (más lejos de ti)', draw: function () { return floorPersp() + '<ellipse cx="124" cy="112" rx="26" ry="5" fill="#d8c8a6"/>' + cat(118, 112, 0.75) + '<ellipse cx="128" cy="150" rx="50" ry="6" fill="#d8c8a6"/>' + box(80, 150, 96, 62); } },
    entre: { label: 'El gato está entre dos cajas', draw: function () { return ground(140) + box(18, 140, 64, 48) + box(158, 140, 64, 48) + cat(118, 140, 0.8); } },
    'a-cote': { label: 'El gato está al lado de la caja', draw: function () { return ground(140) + box(52, 140, 76, 52) + cat(160, 140, 0.85, true); } },
    pres: { label: 'El gato está cerca de la casa', draw: function () { return ground(140) + house(34, 140, 78) + cat(142, 140, 0.8, true) + arrow(140, 118, 152, 'cerca'); } },
    loin: { label: 'El gato está lejos de la casa', draw: function () { return ground(140) + house(10, 140, 58) + cat(212, 140, 0.6, true) + arrow(196, 74, 154, 'lejos'); } },
    'en-face': { label: 'El gato está enfrente del colegio, al otro lado de la calle', draw: function () { return ground(140) + school(14, 140, 84) + '<rect x="114" y="140" width="40" height="30" fill="#9aa0a8"/><line x1="134" y1="142" x2="134" y2="170" stroke="#fff" stroke-width="3" stroke-dasharray="6 5"/><rect x="114" y="132" width="40" height="8" fill="#9aa0a8"/>' + cat(196, 140, 0.8, true); } },
    milieu: { label: 'El gato está en medio de la plaza', draw: function () { return ground(140) + tree(22, 140, 0.9) + tree(52, 146, 0.8) + tree(188, 146, 0.8) + tree(218, 140, 0.9) + '<ellipse cx="120" cy="146" rx="40" ry="9" fill="none" stroke="#2d5ea8" stroke-width="3" stroke-dasharray="6 5"/>' + cat(118, 144, 0.8); } },
    gauche: { label: 'El gato está a la izquierda de la caja (tu izquierda)', draw: function () { return ground(140) + box(124, 140, 76, 52) + cat(62, 140, 0.8) + arrow(118, 26, 156, '⬅ izquierda'); } },
    droite: { label: 'El gato está a la derecha de la caja (tu derecha)', draw: function () { return ground(140) + box(40, 140, 76, 52) + cat(176, 140, 0.8, true) + arrow(122, 214, 156, 'derecha ➡'); } }
  };

  /* ---------- Coco: un croissant con lacito rosa ---------- */
  function croissant(cx, cy, s, face) {
    var g = '<g transform="translate(' + cx + ',' + cy + ') scale(' + s + ')" stroke="#9a5d17" stroke-width="2.2">' +
      '<ellipse cx="-34" cy="10" rx="11" ry="8" transform="rotate(-38 -34 10)" fill="#d99634"/>' +
      '<ellipse cx="34" cy="10" rx="11" ry="8" transform="rotate(38 34 10)" fill="#d99634"/>' +
      '<ellipse cx="-20" cy="-2" rx="14" ry="13" fill="#e3a64a"/>' +
      '<ellipse cx="20" cy="-2" rx="14" ry="13" fill="#e3a64a"/>' +
      '<ellipse cx="0" cy="-6" rx="18" ry="17" fill="#efb85c"/>' +
      '<path d="M-10,-20 q10,8 20,0" fill="none" stroke="#c98a2e" stroke-width="2"/>';
    if (face) {
      g += '<circle cx="-6" cy="-6" r="2.6" fill="#2a2430" stroke="none"/><circle cx="6" cy="-6" r="2.6" fill="#2a2430" stroke="none"/>' +
        '<path d="M-5,2 q5,5 10,0" fill="none" stroke="#2a2430" stroke-width="2"/>' +
        '<circle cx="-11" cy="0" r="3" fill="#f2a0b4" stroke="none" opacity=".8"/><circle cx="11" cy="0" r="3" fill="#f2a0b4" stroke="none" opacity=".8"/>';
    }
    return g + '</g>';
  }
  function bow(cx, cy, s) {
    return '<g transform="translate(' + cx + ',' + cy + ') scale(' + s + ')" stroke="#a83a5c" stroke-width="1.8" stroke-linejoin="round">' +
      '<polygon points="0,0 -14,-9 -14,9" fill="#ef7fa0"/><polygon points="0,0 14,-9 14,9" fill="#ef7fa0"/>' +
      '<circle cx="0" cy="0" r="4" fill="#d9557c"/></g>';
  }
  var COCO = '<svg viewBox="0 0 100 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + croissant(50, 48, 1.2, true) + bow(50, 21, 1) + '</svg>';

  PC.art = {
    guide: COCO,
    croissant: croissant, bow: bow,
    SCENES: SCENES,
    hasScene: function (id) { return !!SCENES[id]; },
    scene: function (id) { var s = SCENES[id]; return s ? wrap(s.draw(), s.label) : ''; },
    sceneLabel: function (id) { return SCENES[id] ? SCENES[id].label : ''; },
    /** Compatibilidad con los renderizadores: ilustración por id (escena o emoji). */
    has: function (id) { return !!SCENES[id]; },
    icon: function (id) { return SCENES[id] ? wrap(SCENES[id].draw(), SCENES[id].label) : ''; }
  };
})(window.PC);
