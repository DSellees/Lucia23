---
name: L23
description: Una carta-regalo que se transforma en un diario de viaje ilustrado.
colors:
  travel-ink: "#2c2317"
  letter-ink: "#372c1b"
  muted-ink: "#7a6842"
  map-paper: "#e6d6b3"
  map-paper-deep: "#dcc99f"
  letter-paper: "#fffdf9"
  illustration-paper: "#f8f1de"
  wax-gold: "#c4a65f"
  wax-gold-light: "#d8bd82"
  rule-gold: "#c9b08a"
typography:
  display:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "clamp(3rem, 16vw, 5rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.06em"
  handwritten:
    fontFamily: "Caveat, cursive"
    fontSize: "2.5rem"
    fontWeight: 700
    lineHeight: 1.1
  body:
    fontFamily: "Cormorant Garamond, Georgia, serif"
    fontSize: "clamp(1.05rem, 4.6vw, 1.3rem)"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Cormorant Garamond, Georgia, serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "0.03em"
rounded:
  pill: "999px"
  circle: "50%"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  xxl: "40px"
components:
  journey-button:
    backgroundColor: "{colors.wax-gold}"
    textColor: "{colors.letter-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    padding: "13px 30px"
  text-button:
    backgroundColor: "#00000000"
    textColor: "{colors.muted-ink}"
    typography: "{typography.label}"
    padding: "10px 8px"
  wax-seal:
    backgroundColor: "{colors.wax-gold}"
    textColor: "{colors.letter-ink}"
    typography: "{typography.display}"
    rounded: "{rounded.circle}"
    size: "clamp(88px, 26vw, 130px)"
---

# Design System: L23

## 1. Overview

**Creative North Star: "El diario de viaje ilustrado"**

L23 debe sentirse como una pieza personal encontrada entre las páginas de un diario: papel, tinta, caligrafía y pequeños objetos que cobran vida. La interfaz utiliza la coreografía para cambiar de soporte —sobre, carta, mapa, coche y paseo— sin abandonar nunca la sensación de objeto hecho con cuidado.

El sistema es romántico, juguetón y artesanal, con controles delicados y táctiles. Rechaza la apariencia genérica de una aplicación comercial, las interfaces densas, los recursos que rompen el carácter ilustrado y cualquier exceso visual que enfríe la historia.

**Key Characteristics:**
- Composición vertical y de una sola acción principal por escena.
- Papeles claros, tinta marrón muy oscura y oro envejecido.
- Ilustración monocromática de línea fina.
- Movimiento narrativo, pausado y continuo.
- Capas de papel con sombras ambientales suaves.

## 2. Colors

La paleta combina papel envejecido, tinta de viaje y oro de sello; ningún color compite con la narración.

### Primary
- **Tinta de viaje:** color estructural para ilustraciones, caminos y texto principal.
- **Oro de cera:** reservado para el sello y la llamada principal de la carta.

### Secondary
- **Papel de mapa:** superficie cálida que diferencia el recorrido de la carta.
- **Papel de ilustración:** relleno claro de coche, castillo y nodos para conservar la apariencia dibujada.

### Neutral
- **Papel de carta:** la superficie más luminosa y limpia de la experiencia.
- **Tinta atenuada:** subtítulos, pistas y controles secundarios.
- **Oro de regla:** divisores finos y bordes discretos.

### Named Rules

**The Ink-on-Paper Rule.** Toda ilustración del recorrido usa una sola tinta oscura y rellenos tomados del papel; quedan prohibidos los iconos multicolor.

**The Rare Gold Rule.** El oro pertenece al sello, al CTA y a detalles físicos de la carta. Nunca se usa como decoración repartida por toda la pantalla.

## 3. Typography

**Display Font:** Playfair Display (con Georgia como respaldo)  
**Body Font:** Cormorant Garamond (con Georgia como respaldo)  
**Label Font:** Caveat para la voz manuscrita del mapa

**Character:** Playfair aporta el peso ceremonial del sello y la carta; Cormorant mantiene una lectura íntima y editorial; Caveat convierte el recorrido en una anotación personal.

### Hierarchy
- **Display** (700, `clamp(3rem, 16vw, 5rem)`, 1): monograma y título central de la carta.
- **Handwritten title** (700, `2.5rem`, 1.1): título y marcadores del mapa.
- **Body** (400, `clamp(1.05rem, 4.6vw, 1.3rem)`, 1.6): mensaje de la carta.
- **Label** (400, `1rem`, 1.2): controles secundarios y subtítulos.

### Named Rules

**The Three Voices Rule.** Playfair habla en momentos ceremoniales, Cormorant explica y Caveat anota el viaje. No intercambiar sus funciones.

## 4. Elevation

La profundidad procede de capas de papel con sombras amplias, cálidas y de baja opacidad. El sobre y la carta pueden elevarse físicamente; el mapa permanece casi plano para que el camino y los personajes sean protagonistas.

### Shadow Vocabulary
- **Capa de carta** (`0 -12px 40px rgba(60, 45, 20, 0.25)`): separa la carta abierta del sobre.
- **Sello de cera** (`0 8px 18px rgba(70, 50, 12, 0.4)`): comunica un objeto táctil y pulsable.
- **Botón de viaje** (`0 6px 16px rgba(120, 90, 30, 0.25)`): eleva únicamente la acción principal.

### Named Rules

**The Paper Layers Rule.** Las sombras describen una capa física. Si una sombra no explica qué papel está por encima de otro, debe eliminarse.

## 5. Components

### Buttons
- **Shape:** la acción principal es una cápsula completa (`999px`); los controles secundarios son texto subrayado.
- **Primary:** degradado de oro envejecido, tinta oscura y relleno táctil de `13px 30px`.
- **Hover / Focus:** la interacción no desplaza el layout; el foco de teclado usa un contorno visible y separado.
- **Secondary:** fondo transparente, subrayado fino y objetivo táctil mínimo de `44px`.

### Cards / Containers
- **Corner Style:** las escenas ocupan toda la pantalla; no se usan tarjetas flotantes.
- **Background:** cada soporte tiene su propio papel mediante gradientes radiales o lineales discretos.
- **Shadow Strategy:** solo las capas físicas reciben elevación.
- **Internal Padding:** el contenido principal mantiene márgenes móviles amplios, normalmente entre `12px` y `32px`.

### Navigation
- Una única acción de avance domina cada escena. Volver o cerrar aparece como texto discreto en la zona inferior, sin competir con la narrativa.

### Illustrated Journey

El mapa usa un lienzo SVG vertical de `360 × 720`, camino punteado de tinta, nodos claros y actores ilustrados. El coche recorre el primer tramo, desaparece en el castillo y la pareja continúa a pie por las dos paradas siguientes. Los actores mantienen escala, orientación y ritmo coherentes con el trazado.

## 6. Do's and Don'ts

### Do:
- **Do** mantener una sola acción principal por escena.
- **Do** utilizar la tinta de viaje para todo actor o destino nuevo del mapa.
- **Do** conservar la continuidad entre sobre, carta, coche y paseo mediante transiciones narrativas.
- **Do** diseñar primero para móvil vertical y objetivos táctiles de al menos `44px`.
- **Do** aplicar sombras solo cuando representen capas físicas de papel, cera o controles.

### Don't:
- **Don't** introducir una estética genérica de aplicación comercial.
- **Don't** crear interfaces densas ni añadir controles que compitan con la sorpresa.
- **Don't** usar elementos que rompan el carácter ilustrado de la carta.
- **Don't** añadir cambios bruscos respecto al ritmo de animación existente.
- **Don't** hacer que la experiencia se sienta fría, técnica ni recargada.
- **Don't** usar tarjetas anidadas, iconos multicolor, glassmorphism o efectos decorativos sin función narrativa.
