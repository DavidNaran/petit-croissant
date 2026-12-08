/* normalize.js — Normalización de respuestas escritas en francés.
   - Apóstrofos tipográficos (’ ‘ ´) → '   · "j' ai" → "j'ai"
   - Mayúsculas, espacios sobrantes y puntuación final no cuentan
   - Guion = espacio ("est-ce que" ≡ "est ce que")
   - fold(): además quita los acentos (para detectar un acento olvidado) */
(function (PC) {
  'use strict';
  function base(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/[’‘´`ʼ′]/g, "'")
      .replace(/[“”«»"]/g, '')
      .toLowerCase()
      .replace(/[‐-―-]/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/'\s+/g, "'")
      .replace(/\s+'/g, "'")
      .replace(/\s+([,.!?;:])/g, '$1')
      .trim()
      .replace(/[.!?¡¿;:]+$/g, '')
      .replace(/^[¡¿]+/g, '')
      .trim();
  }
  function strip(t) { return t.normalize ? t.normalize('NFD').replace(/[̀-ͯ]/g, '') : t; }
  /** Sin acentos (para comparar). */
  function fold(s) { return strip(base(s)); }
  /** Para respuestas en español: sin tildes ni artículo inicial. */
  function esFold(s) { return strip(base(s)).replace(/^(el|la|los|las|un|una|unos|unas)\s+/, '').trim(); }
  /** Solo letras (para comparar ortografía): conserva acentos y apóstrofo. */
  function letters(s) { return base(s).replace(/[^a-zà-ÿœæ']/g, ''); }
  /** Para frases: minúsculas, sin comas ni puntuación final. */
  function sentence(s) { return base(s).replace(/,/g, '').replace(/\s+/g, ' ').trim(); }

  PC.norm = { base: base, fold: fold, esFold: esFold, letters: letters, sentence: sentence, strip: strip };
})(window.PC);
