---
name: InteliPro
description: Gestión de ventas por rol de Comercializadora InteliPro, compuesta como un ticket de caja térmico.
colors:
  ground: "#ECECE7"
  paper: "#FBFBF8"
  paper-2: "#F4F4EF"
  ink: "#1C1C1C"
  ink-2: "#3A3A37"
  thermal: "#63635E"
  rule: "#CFCFC8"
  rule-soft: "#E2E2DC"
  seal: "#2347A8"
  seal-dark: "#1A3786"
  seal-tint: "#E6EBF6"
  alert: "#B8321C"
  alert-tint: "#F8E7E3"
  warn: "#8F4A0A"
  warn-tint: "#F7EDDF"
  ok: "#2B6440"
  ok-tint: "#E4EFE7"
  rail-muted: "#A9A9A2"
  rail-text: "#C9C9C3"
typography:
  display:
    fontFamily: "Public Sans, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Public Sans, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Public Sans, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
  body:
    fontFamily: "Public Sans, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Public Sans, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
  figure:
    fontFamily: "JetBrains Mono, ui-monospace, Cascadia Mono, monospace"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontFeature: "tnum"
  ticket:
    fontFamily: "JetBrains Mono, ui-monospace, Cascadia Mono, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.45
    fontFeature: "tnum"
  ticket-title:
    fontFamily: "JetBrains Mono, ui-monospace, Cascadia Mono, monospace"
    fontSize: "0.875rem"
    fontWeight: 700
    letterSpacing: "0.12em"
rounded:
  chip: "2px"
  control: "3px"
  panel: "4px"
spacing:
  gutter-mobile: "20px"
  gutter-tablet: "32px"
  gutter-desktop: "40px"
  section-gap: "24px"
  panel-x: "20px"
  control-height: "40px"
  control-height-sm: "32px"
components:
  button-seal:
    backgroundColor: "{colors.seal}"
    textColor: "#FFFFFF"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  button-seal-hover:
    backgroundColor: "{colors.seal-dark}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  button-ink-hover:
    backgroundColor: "{colors.ink-2}"
  button-line:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  button-ghost:
    textColor: "{colors.ink-2}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  button-ghost-hover:
    backgroundColor: "{colors.paper-2}"
    textColor: "{colors.ink}"
  field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "40px"
  panel:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.panel}"
  chip-ok:
    backgroundColor: "{colors.ok-tint}"
    textColor: "{colors.ok}"
    rounded: "{rounded.chip}"
    padding: "0 8px"
    height: "24px"
  chip-warn:
    backgroundColor: "{colors.warn-tint}"
    textColor: "{colors.warn}"
    rounded: "{rounded.chip}"
    padding: "0 8px"
    height: "24px"
  chip-alert:
    backgroundColor: "{colors.alert-tint}"
    textColor: "{colors.alert}"
    rounded: "{rounded.chip}"
    padding: "0 8px"
    height: "24px"
  rail-link:
    textColor: "{colors.rail-text}"
    rounded: "{rounded.control}"
    padding: "9px 12px"
  rail-link-active:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  ticket:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.ticket}"
    padding: "24px 24px 32px"
---

# Design System: InteliPro

## Overview

**Creative North Star: "Ticket de caja"**

InteliPro se compone como el papel que sale de una caja registradora. La venta es el centro del producto, así que todo lo que suma dinero (la bolsa del cliente, el checkout, el comprobante, el ticket de mostrador del vendedor y el corte de periodo del gerente) se dibuja como un ticket térmico: papel claro con borde perforado, cifras en monoespaciada alineadas a la derecha, líneas guía punteadas entre concepto y monto, cortes con línea discontinua y un sello de estado ligeramente girado. El resto de la interfaz es el mostrador alrededor de ese papel: un fondo gris papel, superficies planas con bordes de 1px y un riel carbón para la navegación del personal.

Es una interfaz de operación, densa y exacta. Cada rol entra por su propia puerta (cliente con barra superior carbón; vendedor, gerente y corporativo con riel carbón lateral) y encuentra su número principal en mono, grande y sin adornos. La profundidad no viene de sombras sino de tinta, líneas y tonos de papel. El color es escaso a propósito: el azul sello marca lo único que se puede accionar, y rojo, ámbar y verde solo hablan de estado.

El sistema rechaza explícitamente el panel SaaS de tarjetas blancas con sombra suave: aquí las superficies son planas y las separaciones son líneas.

**Key Characteristics:**
- Ticket térmico perforado como firma visual de todo lo que involucra dinero.
- Cifras, folios y fechas siempre en JetBrains Mono con números tabulares.
- Superficies planas, esquinas de 2–4px, divisores de 1px sólidos o punteados, sin sombras de tarjeta.
- Azul sello reservado para la acción; color semántico solo para estado de inventario y avisos.
- Tinta carbón como estructura: rieles, encabezados de tabla, base de gráficas, botones secundarios.

## Colors

Paleta de papel y tinta casi acromática, con un único acento azul de sello y tres colores de estado apagados.

### Primary
- **Azul sello** (`seal`): el color de lo accionable y nada más. Botón principal (Agregar, Pagar, Guardar corte, Entrar, Imprimir), anillo de foco, cursor de texto, selección de texto, barra o mes resaltado en las gráficas y el sello "Sin guardar". `seal-dark` es su estado hover; `seal-tint` es su fondo suave.

### Neutral
- **Gris papel** (`ground`): el fondo de toda la aplicación, el mostrador sobre el que descansan papeles y paneles. También es el fondo del cajón de la bolsa.
- **Papel** (`paper`): superficie de paneles, campos, tickets, celdas de indicadores y encabezados fijos de tabla. Es además el fondo del enlace activo en el riel carbón.
- **Papel hundido** (`paper-2`): hover de filas y botones fantasma, pista de las barras horizontales, chip neutro, esqueletos de carga y fondo de imágenes de producto.
- **Tinta carbón** (`ink`): texto principal, rieles y barras superiores, botón secundario sólido, línea base de gráficas, línea inferior del encabezado de página y de las tablas, tooltips. Velo de modales a 45–55% de opacidad.
- **Tinta secundaria** (`ink-2`): texto secundario fuerte, etiquetas de formulario y las barras de datos en reposo.
- **Gris térmico** (`thermal`): texto terciario, notas de panel, metadatos, encabezados de columna, ejes. Ajustado a 5.6:1 sobre papel.
- **Línea** (`rule`) y **línea suave** (`rule-soft`): bordes de paneles y campos, y divisores internos (filas de tabla, separación bajo el encabezado del panel, cuadrícula de gráficas).
- **Texto de riel** (`rail-text`) y **riel atenuado** (`rail-muted`): texto sobre la tinta carbón; el primero para enlaces y acciones, el segundo para metadatos (rol, sucursal, correo).

### Estado
- **Rojo agotado** (`alert`, fondo `alert-tint`): producto agotado, errores, acción de quitar al hover.
- **Ámbar por agotarse** (`warn`, fondo `warn-tint`): existencia en o bajo el mínimo, "Reordenar", producto menos vendido.
- **Verde correcto** (`ok`, fondo `ok-tint`): existencia OK, avisos de éxito, sellos "Pagado" y "Corte guardado".

### Named Rules
**The Sello Rule.** El azul sello solo aparece en lo que el usuario puede accionar o en lo que acaba de señalar. Nunca como fondo decorativo, titular ni ilustración.

**The Estado Rule.** Rojo, ámbar y verde existen para el estado del inventario, de una venta o de un aviso; no se usan para categorizar ni para decorar series de datos. Las gráficas son de una sola tinta (`ink-2`) con el elemento señalado en azul sello.

## Typography

**Display Font:** Public Sans (con system-ui, -apple-system, Segoe UI)
**Label/Mono Font:** JetBrains Mono (con ui-monospace, Cascadia Mono)

**Character:** Public Sans es una sans institucional, sobria y legible, que carga toda la UI con pesos altos (600–800) en titulares y etiquetas. JetBrains Mono es la voz de la caja registradora: toda cifra, folio, fecha, cantidad y el ticket entero se componen en ella con números tabulares.

### Hierarchy
- **Display** (800, 2.5rem, 1.08, -0.03em): solo el titular de la puerta de acceso, sobre el panel carbón del login.
- **Headline** (800, 1.75rem, tight, -0.02em): título de página del personal y del formulario de acceso, con `text-wrap: balance`.
- **Title** (700, 0.9375rem): títulos de panel; nombres de producto en tarjetas a peso 700 en tamaño de cuerpo.
- **Body** (400, 0.875rem): texto de tablas, campos y botones (botones a 600). Descripciones a 13px con interlineado relajado.
- **Label** (600, 0.8125rem): etiquetas de formulario, etiquetas de indicadores, enlaces del riel; chips a 0.75rem/600.
- **Figure** (mono 700, 1.5rem, 1, -0.03em): el número principal de cada indicador. Precios de tarjeta en mono 700 a 1.125rem, -0.02em.
- **Ticket** (mono 400, 0.8125rem, 1.45): cuerpo del ticket; total del ticket en mono 700 a 1.125rem; encabezado del ticket en mono 700, 0.875rem, 0.12em y mayúsculas.

### Named Rules
**The Cifra Mono Rule.** Toda cantidad de dinero, conteo, folio `INT-YYYY-NNNNNN`, fecha en campo o eje de gráfica se compone en mono con `font-variant-numeric: tabular-nums` y -0.01em, y se alinea a la derecha en columnas. Los textos de etiqueta permanecen en Public Sans.

**The Mayúsculas del Ticket Rule.** Las mayúsculas espaciadas pertenecen solo al papel: el encabezado del ticket, el total ("TOTAL", "VENTA GLOBAL") y el sello. La UI fuera del ticket usa minúsculas de oración.

## Layout

Dos estructuras según la puerta de entrada. El personal (vendedor, gerente, corporativo) usa un riel carbón fijo de 240px a la izquierda en escritorio (marca, rol, contexto de sucursal entre líneas, navegación, usuario y salida al pie); por debajo de `lg` el riel se convierte en una barra superior carbón con las secciones como pestañas desplazables. El cliente usa una barra superior carbón de 64px con navegación subrayada por una barra de 3px en papel, y un contenido centrado a `max-w-7xl`. El login divide la pantalla 5/7: panel carbón con un ticket de sucursales a la izquierda y formulario centrado (`max-w-md`) a la derecha; en móvil solo queda el formulario.

Las páginas de análisis usan una columna principal flexible y una columna derecha fija para el ticket (360px en el tablero del gerente, 380px y 300px en otras vistas), que se vuelve fija al hacer scroll en `xl`. La rejilla de indicadores es de 2 columnas en móvil y 4 desde `md`, con celdas separadas por 1px de línea (gap de 1px sobre fondo `rule`), no por espacio. Ritmo: márgenes laterales de 20 / 32 / 40px (móvil / `sm` / `lg`), 24px entre secciones, 20px de padding horizontal en paneles. Controles de 40px de alto (32px en la variante chica, 44px en el login).

## Elevation & Depth

Sistema plano. No hay sombras de tarjeta ni de botón. La jerarquía se construye con tres recursos: tono de papel (`ground` bajo `paper`, `paper-2` hundido), línea (1px `rule` / `rule-soft`, y 1px de tinta para los bordes que cierran un encabezado de página, de tabla o la base de una gráfica) y tinta sólida (rieles y barras carbón). Los modales y el cajón se separan con un velo de tinta al 45–55%, no con sombra. El ticket se distingue por su silueta perforada (máscara de radiales de 6px cada 16px), no por elevación.

### Named Rules
**The Sin Sombra Rule.** Ninguna superficie lleva `box-shadow` para elevarse. La única sombra del sistema es el anillo de foco de 1px en azul sello de los campos.

## Shapes

Esquinas casi rectas, en tres pasos: 2px para chips y piezas mínimas (contador de la bolsa, botones del selector de periodo), 3px para controles (botones, campos, avisos, rieles, tooltips, imágenes en miniatura) y 4px para paneles y la punta de las barras de datos. Los bordes son de 1px; los cortes del ticket son línea discontinua de 1px y las líneas guía son punteadas de 1px. Silueta propia: el borde perforado del ticket (abajo, o arriba y abajo con la variante de borde superior) y el sello con borde de 2px girado -2.5°. Las imágenes de producto van a 4:3 recortadas.

## Components

### Buttons
Directos y compactos, con un peso de texto de 600 y un ligero hundimiento al presionar.
- **Shape:** esquinas casi rectas (3px), 40px de alto, 16px de padding horizontal; variante chica de 32px y 13px de texto; variante de ícono cuadrada de 32px.
- **Sello (principal):** fondo azul sello, texto blanco; hover a `seal-dark`. Una acción principal por vista.
- **Tinta:** fondo carbón, texto papel; hover a `ink-2`. Acción fuerte no transaccional.
- **Línea:** fondo papel, borde 1px `rule`, hover con borde en tinta. Acciones secundarias ("Seguir comprando").
- **Fantasma:** texto `ink-2`, hover con fondo `paper-2`. Sobre carbón, los fantasmas usan `rail-text` y hover blanco al 10%.
- **Hover / Focus / Active:** transición de color de 160ms; `:active` escala a 0.98 con 120ms `ease-out-expo`; foco con contorno de 2px azul sello desplazado 2px; deshabilitado al 45% de opacidad.

### Chips
- **Style:** 24px de alto, esquinas de 2px, 0.75rem/600, fondo tinte con texto del mismo color de estado; sin borde.
- **State:** `ok` (disponible), `warn` ("Últimas N", reordenar), `alert` ("Agotado"), neutro en `paper-2`/`ink-2`.

### Cards / Containers
- **Corner Style:** 4px.
- **Background:** papel sobre gris papel.
- **Shadow Strategy:** ninguna (ver Elevation & Depth).
- **Border:** 1px `rule`; encabezado del panel separado por 1px `rule-soft`, con título a la izquierda y nota en gris térmico a la derecha, alineados por línea base.
- **Internal Padding:** encabezado 14px × 20px; cuerpo 20px.
- **Tarjeta de producto:** panel con imagen 4:3 sobre `paper-2`; en hover el borde pasa a tinta y la imagen escala a 1.03 en 500ms. Agotado: imagen al 50% y en escala de grises.

### Inputs / Fields
- **Style:** 40px de alto (44px en login), fondo papel, borde 1px `rule`, esquinas de 3px, placeholder `#8C8C86`; las fechas en mono.
- **Focus:** borde azul sello más anillo de 1px azul sello; hover con borde `#A9A9A2`.
- **Error:** aviso en bloque (`notice-error`) con fondo `alert-tint`, texto `alert`, borde de 1px y esquinas de 3px; el éxito usa el mismo patrón en verde.

### Navigation
- **Riel del personal:** fondo carbón, enlaces de 0.875rem/600 en `rail-text` con ícono de 16px; hover a `#2A2A28` con texto blanco; el activo se vuelve una pieza de papel (fondo `paper`, texto `ink`).
- **Barra del cliente:** carbón de 64px; enlaces en `rail-muted`, el activo en papel con barra inferior de 3px; botón de bolsa en papel con contador mono en carbón.
- **Pestañas:** texto gris térmico 0.875rem/600 sobre una línea de 1px; la activa en tinta con barra de 2px de tinta.

### Tablas
Encabezado fijo en papel, 0.75rem/600 en gris térmico, cerrado por 1px de tinta; filas con divisor 1px `rule-soft` y hover en `paper-2`; columnas numéricas en mono y alineadas a la derecha.

### Gráficas
Una sola serie en `ink-2`, barras finas ancladas a una base de 1px de tinta, 2px de separación, punta redondeada a 4px; la barra señalada o resaltada pasa a azul sello. Guías horizontales en `rule-soft`, ejes en mono de 11px gris térmico, tooltip carbón de esquinas 3px. Barras horizontales con valor directo sobre una pista `paper-2` de 8px.

### Ticket térmico (firma)
El papel de la caja. Fondo papel, todo en mono tabular a 0.8125rem/1.45, padding de 24px y 32px abajo, borde inferior perforado (con `ticket-top`, también arriba). Encabezado centrado en mayúsculas espaciadas con metadatos en gris térmico; cortes con línea discontinua `#9B9B95`; cada renglón es una línea guía (concepto, puntos de 1px `#A9A9A2`, monto a la derecha); el total sube a 1.125rem/700. Cierra con un sello de borde 2px girado -2.5° (verde "Pagado"/"Corte guardado", azul "Sin guardar") y, si aplica, un botón sello a lo ancho. Al emitirse, el ticket se "imprime": se despliega de arriba abajo con `clip-path` y 12px de desplazamiento en 700ms `ease-out-expo`; con `prefers-reduced-motion` aparece sin animación. Al imprimir, solo el comprobante queda visible a 80mm de ancho y sin máscara.

## Do's and Don'ts

### Do:
- **Do** componer en ticket todo lo que sume dinero: bolsa, checkout, comprobante, ticket de mostrador y corte de periodo.
- **Do** poner cada cifra, folio y fecha en JetBrains Mono tabular, alineada a la derecha en columnas.
- **Do** separar con líneas de 1px (`rule`, `rule-soft`, tinta para cierres) y tonos de papel, no con sombras.
- **Do** reservar el azul sello para la acción principal y el foco; una acción sello por vista.
- **Do** mantener las esquinas en 2px (chips), 3px (controles) y 4px (paneles).
- **Do** respetar `prefers-reduced-motion`: las entradas (`rise` 240ms, `fade` 180ms, cajón 260ms, impresión 700ms) se apagan por completo.

### Don't:
- **Don't** construir el panel SaaS de tarjetas blancas con sombra suave.
- **Don't** añadir `box-shadow` de elevación a paneles, tarjetas, botones o modales.
- **Don't** usar el azul sello, el rojo, el ámbar o el verde como decoración o para distinguir series de una gráfica.
- **Don't** usar mayúsculas espaciadas fuera del ticket y el sello.
- **Don't** redondear por encima de 4px ni usar formas de píldora.
