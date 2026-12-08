# Petit Croissant · Français 6.º de Primaria

App web para preparar el examen de francés de 6.º de Primaria: **preposiciones de lugar** (con contracciones y ciudades/países) y el **verbo avoir** (conjugación, elisión, negación, preguntas, expresiones, il y a, a/à, ont/sont).

Pensada para una alumna con dislexia y dificultades de atención: letra Verdana grande, sin cursivas, una idea por pantalla, audio en todo, sesiones cortas guiadas por **Coco** (un cruasán con lazo rosa), modo concentración y corrección que separa la ortografía de la comprensión.

Funciona sin conexión (PWA), sin cuentas y sin enviar datos a ningún sitio: todo se guarda en el `localStorage` del dispositivo (clave `pc.v1`).

## Cómo abrirla

- **En local:** `python -m http.server 8766` dentro de esta carpeta y abrir <http://localhost:8766>.
- Abriendo `index.html` directamente también funciona, pero sin modo offline.
- **Tests:** <http://localhost:8766/tests/tests.html> (se ejecutan solos y no tocan el progreso guardado).

## Qué hay dentro

| Parte | Contenido |
|---|---|
| Sesión con Coco | Calentamiento → bloque principal (el siguiente paso del camino) → juego → cierre con un dulce para la vitrina. Duración 6, 10 o 15 min. |
| Fichas | 13 preposiciones, cada una con **siempre la misma escena**, audio normal y lento, frase de ejemplo y «Escucha y repite». |
| Gramática | 10 fichas en 4 pasos (explicación, ejemplos, errores y truco, práctica) con un «¿Lo has pillado?» en cada paso. |
| Cuaderno | ≈ 210 ejercicios en 3 niveles: preposiciones, avoir, construir frases y mezcla. |
| Exámenes | 3 simulacros de 20 preguntas en 6 partes, en modo entrenamiento o real (sin reloj, en dos partes con descanso). |
| Progreso | Vitrina de dulces, preposiciones dominadas, gramática e insignias. |
| Zona de padres | Tiempo, aciertos, preposiciones dominadas, gramática, errores de ortografía, sesiones (completas, a medias, dónde se para), acierto por tipo de ejercicio, recomendación, exportar/importar progreso. |

### Corrector

- Mayúsculas, espacios, apóstrofo `'`/`’` y guion de *est-ce que*: siempre tolerados.
- Acento olvidado: se acepta con nota, **salvo** cuando cambia el significado (*a/à, ou/où, la/là*).
- *je ai, à le, à les, de le, de les, ne a…*: error gramatical con el motivo.
- 1-2 letras mal en una palabra conocida = ortografía (medio punto y se marca la letra); mensajes específicos para b/d, p/q, n/u, m/n.
- Otra forma de avoir/être u otra preposición = gramática. Algo muy distinto = no la recuerda todavía.

### Dominio («preposición dominada»)

Caja ≥ 3 en la repetición espaciada, escrita bien en **dos sesiones distintas**, vista al menos 4 veces y ≥ 70 % de acierto. Elegir entre opciones no basta.

## Estructura

```
index.html · sw.js · manifest.webmanifest
css/      tokens.css (colores y accesibilidad) · app.css · exercises.css
js/core   store (localStorage) · timer · router · app
js/a11y   settings (letra, fondo, voz, sesión, concentración) · speech (voz francesa)
js/art    art.js (Coco y las 13 escenas en SVG)
js/content lexicon · grammar-cards · bank-preps · bank-avoir · bank-sentences · bank-mixed · exams · index
js/engine normalize · diff · checker · srs · picker · feedback · rewards
js/exercises renderers.js (choice, listen-choice, truefalse, gap, order, match, scene-pick)
js/ui     dom · components · runner · screens/*
tests/    tests.html + tests.js
```

JavaScript sin dependencias ni compilación. Todo cuelga de `window.PC`.

## Voz en francés

Usa la síntesis de voz del dispositivo. Si no hay voz francesa, la app lo dice y los ejercicios de escuchar muestran el texto. Para instalarla:

- **iPad / iPhone:** Ajustes › Accesibilidad › Contenido leído › Voces › Francés.
- **Windows:** Configuración › Hora e idioma › Voz › Agregar voces › Français.
- **Android:** Ajustes › Idioma › Salida de texto a voz.

## Publicar una versión nueva

1. Subir el número de `VERSION` en `sw.js` (si no, los dispositivos siguen con la copia guardada).
2. Pasar los tests.
3. Publicar. Al abrir la app, el service worker descarga la versión nueva y recarga una vez sin perder el progreso.

## Privacidad

No hay nombres reales en el código. El campo «¿Cómo te llamas?» de Ajustes es opcional y solo se guarda en el dispositivo.

## OpenDyslexic (opcional)

Si se quiere esta letra, copiar `OpenDyslexic-Regular.woff2` y `OpenDyslexic-Bold.woff2` en `fonts/` (licencia SIL OFL). Si no está, se usa Verdana.
