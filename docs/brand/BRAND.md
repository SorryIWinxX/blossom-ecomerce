# Blossom: colores y marca

Brand guide extracted from the assignment brief (10 pages).

El PDF no es un manual de marca oficial, así que cada valor indica su origen:

- **Exacto**: leído directamente del PDF (texto, logo o degradado).
- **Muestreado**: tono representativo de las fotos de pétalos y hojas. Es aproximado.
- **Propuesta**: no aparece en el PDF; es una sugerencia para la web.

## Los colores más importantes

| Color | Hex | Uso en el PDF | Origen |
|---|---|---|---|
| Azul marino texto | `#002958` | Casi todo el texto de las páginas claras | Exacto |
| Azul marino título | `#000951` | Títulos (págs. 2, 7, 8 y 9) | Exacto |
| Azul marino logo | `#001D3D` | Isotipo sobre fondo blanco | Exacto |
| Noche | `#070721` | Inicio del degradado | Exacto |
| Ciruela | `#342B56` | Final del degradado | Exacto |
| Blanco | `#FFFFFF` | Fondo claro; texto y logo sobre oscuro | Exacto |
| Lavanda | `#8A84E6` | Pétalos y flores | Muestreado |
| Verde lima | `#96BF05` | Hojas | Muestreado |

En resumen: **azul marino y blanco** son la base, el **degradado noche → ciruela** da el tono de marca, y **lavanda y lima** son los acentos.

### Colores secundarios

| Color | Hex | Uso | Origen |
|---|---|---|---|
| Azul medio | `#1A336A` | Introducción (pág. 2) y encabezados de "Technical Requirements" (págs. 3 y 4) | Exacto |
| Violeta | `#5C4DBF` | Sombras de los pétalos | Muestreado |
| Lila | `#B2AAEC` | Luces de los pétalos | Muestreado |
| Lima claro | `#BDD636` | Luces de las hojas | Muestreado |
| Verde hoja | `#347801` | Hojas oscuras | Muestreado |

Los títulos de las páginas 5 y 6 usan `#000746` y `#00084C`, variantes casi idénticas de `#000951`. Conviene unificarlas en `#000951`.

## Degradados

### Degradado principal

Es el único degradado definido en el PDF. Cubre el fondo de la portada y del cierre (págs. 1 y 10): lineal, de arriba a la izquierda hacia abajo a la derecha, unos 157°.

```css
background: linear-gradient(157deg, #070721 0%, #342B56 100%);
```

| Posición | 0% | 25% | 50% | 75% | 100% |
|---|---|---|---|---|---|
| Hex | `#070721` | `#12102E` | `#1E193C` | `#292249` | `#342B56` |

La transición es uniforme: bastan los dos colores extremos.

### Degradados de acento (propuesta)

Inspirados en los tonos de los pétalos y las hojas. No existen como degradados en el PDF.

```css
/* Pétalo */
background: linear-gradient(135deg, #5C4DBF 0%, #8A84E6 50%, #B2AAEC 100%);

/* Hoja */
background: linear-gradient(135deg, #347801 0%, #96BF05 60%, #BDD636 100%);
```

## Marca

### Logo

- **Isotipo:** una flor simplificada, con un anillo y dos hojas debajo. Aparece abajo a la derecha en todas las páginas.
- **Logotipo:** "blossom" en minúsculas. La segunda "o" lleva las dos hojas del isotipo. Solo aparece en la página 10, en blanco.
- **Versiones:** `#001D3D` sobre blanco y `#FFFFFF` sobre el degradado. El logo siempre va en un solo color.

### Tipografía

La fuente es **Greycliff CF**, una sans serif geométrica de formas redondeadas.

| Elemento | Peso | Tamaño en el PDF |
|---|---|---|
| Mensaje de cierre | Bold | 46 pt |
| Portada | Demi Bold | 30 pt |
| Títulos | Bold | 28–30 pt |
| Texto | Regular | 23–24 pt |
| Énfasis | Bold | 24 pt |

Greycliff CF es una fuente comercial: hay que comprobar la licencia antes de usarla en la web. **Propuesta** de alternativa gratuita: Nunito Sans o Outfit. Los números de lista en Times parecen un descuido de la presentación, no parte de la marca.

### Estilo visual

- Pétalos, flores y hojas reales que parecen flotar, algunos desenfocados para dar profundidad.
- Se colocan sobre todo en los bordes y suelen cortarse con el límite de la página.
- Mucho espacio en blanco en las páginas de contenido.
- Fondo oscuro para abrir y cerrar; fondo blanco para el contenido.

## Contraste

Relación de contraste WCAG. El texto normal necesita al menos 4.5 y el texto grande, 3.

| Color | Sobre blanco | Sobre `#070721` | Sobre `#342B56` |
|---|---|---|---|
| `#002958` azul marino texto | 14.4 ✅ | 1.3 ❌ | 1.1 ❌ |
| `#5C4DBF` violeta | 6.4 ✅ | 3.0 ⚠️ | 2.0 ❌ |
| `#347801` verde hoja | 5.4 ✅ | 3.6 ⚠️ | 2.3 ❌ |
| `#8A84E6` lavanda | 3.2 ⚠️ | 6.1 ✅ | 4.0 ⚠️ |
| `#B2AAEC` lila | 2.1 ❌ | 9.2 ✅ | 6.0 ✅ |
| `#96BF05` lima | 2.1 ❌ | 9.1 ✅ | 5.9 ✅ |

⚠️ = solo texto grande, iconos o bordes.

- **Sobre blanco:** violeta o verde hoja para enlaces y botones. Lima, lila y lavanda, solo como decoración.
- **Sobre el degradado:** texto blanco, con lila o lima como acentos.
- **Botón lima:** texto `#001D3D` (contraste 7.8), nunca blanco.

## Aplicación en el e-commerce (propuesta)

| Elemento | Color |
|---|---|
| Hero, login y footer | Degradado principal con texto blanco |
| Catálogo, detalle y carrito | Fondo blanco |
| Títulos / texto | `#000951` / `#002958` |
| Botón principal y enlaces | `#5C4DBF` con texto blanco / `#5C4DBF` |
| Botón destacado sobre fondo oscuro | `#96BF05` con texto `#001D3D` |
| Disponible / éxito | `#347801` |

El PDF no define un color de error. Habrá que elegir uno, por ejemplo `#C62828`.

### Variables CSS

```css
:root {
  /* Exactos */
  --blossom-text: #002958;
  --blossom-heading: #000951;
  --blossom-logo: #001D3D;
  --blossom-blue: #1A336A;
  --blossom-night: #070721;
  --blossom-plum: #342B56;
  --blossom-white: #FFFFFF;

  /* Muestreados */
  --blossom-violet: #5C4DBF;
  --blossom-lavender: #8A84E6;
  --blossom-lilac: #B2AAEC;
  --blossom-leaf: #347801;
  --blossom-lime: #96BF05;
  --blossom-lime-light: #BDD636;

  /* Degradado principal (exacto) */
  --blossom-gradient: linear-gradient(157deg, #070721 0%, #342B56 100%);

  /* Degradados de acento (propuesta) */
  --blossom-gradient-petal: linear-gradient(135deg, #5C4DBF 0%, #8A84E6 50%, #B2AAEC 100%);
  --blossom-gradient-leaf: linear-gradient(135deg, #347801 0%, #96BF05 60%, #BDD636 100%);
}
```
