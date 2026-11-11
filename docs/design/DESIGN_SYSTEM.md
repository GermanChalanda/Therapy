# Therapy: sistema de diseño

> **Cálido, tranquilo y ordenado, como un consultorio donde te sientes bien atendido.**

Este sistema combina dos fuentes:

| Fuente | Qué se toma |
|---|---|
| `inspiracion/paleta-vino-salvia.png` y `inspiracion/paleta-navy-beige.png` (las elegió ella) | **La paleta**: vino, rosa, navy, salvia, oliva, teal y beige |
| `referencia-estilo/DESIGN.md` (guía de estilo de referencia) | **La estructura visual**: lienzo cálido en lugar de blanco puro, superficies planas tipo papel, líneas finas en vez de sombras fuertes, títulos de peso ligero y un solo color de acento para las acciones |

**Lo que se cambió de la referencia y por qué:** la referencia usa esquinas de 4 px (se siente técnico) y no tiene gente ni calidez. Para que sea **acogedor** se suben las esquinas a 8–12 px, los chips quedan en forma de píldora y los textos se hacen un poco más grandes para usarse con una mano durante la consulta.

> La lámina de inspiración trae el logotipo y el nombre de otra profesional. **Solo se toman sus colores**: la app no usa ese logotipo, ese nombre ni esas fotos.

---

## 1. Color

Todos los colores viven en un solo archivo: `frontend/src/theme/tokens.ts`. Vuetify los publica como `--v-theme-<nombre>`.

### Base

| Token | Hex | Uso |
|---|---|---|
| `canvas` | `#F5EFEB` | Fondo de la app (beige). **Nunca blanco puro** |
| `surface` | `#FBF8F5` | Tarjetas y hojas, como papel sobre el beige |
| `surface-variant` | `#EDE4DE` | Botones secundarios, campos y zonas agrupadas |
| `outline` | `#E2D6CF` | Líneas finas de 1 px, divisores y bordes de tarjeta |
| `ink` | `#2F4156` | Texto principal (navy). **Nunca negro puro** |
| `ink-soft` | `#5C6675` | Texto secundario |
| `ink-muted` | `#7A7F88` | Ayudas y metadatos. No se usa para texto importante |

### Marca

| Token | Hex | Uso |
|---|---|---|
| `primary` (vino) | `#934D56` | **La acción principal** de cada pantalla, la navegación activa y los enlaces. Contraste sobre el beige de 5.3:1 ✅ |
| `primary-darken` | `#7A3E47` | Hover y pressed |
| `rose` | `#BA9796` | Decorativo: fondos de selección, ilustraciones. **Nunca como texto** (contraste 2.3:1) |
| `rose-tint` | `#F1E6E5` | Fondo de chips seleccionados y del ítem activo del menú |
| `secondary` (navy) | `#35445B` | Encabezados de tarjeta y botones secundarios rellenos |
| `sage` | `#A3A57E` | Relleno decorativo y la parte baja de la EVA |
| `olive` | `#606757` | Texto sobre fondos salvia y el estado "bien / completado" |
| `teal` | `#567C8D` | Información y enlaces secundarios |
| `sky` | `#C8D9E6` | Fondo de los avisos informativos |

### Estados (suaves, **sin alarmas rojas por todos lados**)

| Token | Hex | Fondo tint | Uso |
|---|---|---|---|
| `success` | `#606757` | `#E9EADD` | Cita completada, guardado, dentro del rango normal |
| `warning` | `#A8712F` | `#F6EBDD` | Goniometría bajo el rango normal, reevaluación pendiente |
| `error` | `#A63D40` | `#F5E1E1` | Errores de formulario y **banderas rojas clínicas** (marcapasos, anticoagulantes…) |
| `info` | `#567C8D` | `#E3ECF2` | Avisos neutros |

### Escala EVA (0–10)

El slider usa un degradado continuo y la etiqueta toma el color del tramo:

| Tramo | Color | Hex |
|---|---|---|
| 0–3 Leve | Salvia | `#8E9A6B` |
| 4–6 Moderado | Ocre | `#C9A063` |
| 7–10 Intenso | Vino | `#934D56` |

---

## 2. Tipografía

La lámina usa **Brastag** (para títulos) y **Century Gothic** (para texto). Las dos son fuentes de pago, así que se usan sustitutos libres que se incluyen dentro de la app (`@fontsource`) para que funcionen sin conexión:

| Rol | Fuente | Sustituye a | Pesos |
|---|---|---|---|
| **Display** (nombre de la app, saludo "Buenos días", títulos de página grandes) | **Cormorant Garamond** | Brastag | 500, 600 |
| **UI y texto** (todo lo demás) | **Jost** (geométrica, de la misma familia visual que Century Gothic) | Century Gothic | 400, 500, 600 |

| Rol | Fuente | Tamaño / interlineado | Peso | Tracking |
|---|---|---|---|---|
| display | Cormorant | 34 / 1.1 | 500 | -0.01em |
| title-lg | Jost | 22 / 1.3 | 500 | -0.005em |
| title | Jost | 18 / 1.35 | 500 | 0 |
| body | Jost | 16 / 1.5 | 400 | 0 |
| body-sm | Jost | 14 / 1.5 | 400 | 0.01em |
| label | Jost | 13 / 1.4 | 500 | 0.02em |
| eyebrow | Jost | 12 / 1.4 | 500 | 0.12em, MAYÚSCULAS |

**Reglas:**
- **Los títulos no van en negritas** (600 como máximo). La jerarquía sale del tamaño y del espacio.
- El texto mínimo en el teléfono es de **14 px**. El cuerpo es de **16 px**, que además evita el zoom automático de iOS en los campos.
- Las cifras clínicas (grados, EVA, puntajes) usan **números tabulares** (`font-variant-numeric: tabular-nums`) para que se alineen en las tablas.

---

## 3. Forma, espacio y elevación

| Token | Valor | Uso |
|---|---|---|
| `--radius-sm` | 8px | Botones, campos, tags cuadrados |
| `--radius-md` | 12px | Tarjetas |
| `--radius-lg` | 20px | Hojas inferiores (bottom sheets) y diálogos |
| `--radius-pill` | 999px | **Solo** chips de selección y el avatar |
| Unidad de espacio | 4px | Escala 4 · 8 · 12 · 16 · 20 · 24 · 32 · 48 |
| Objetivo táctil | **44px como mínimo** | Botones, chips y filas tocables |
| Padding de tarjeta | 16px en el teléfono, 24px en la laptop | |
| Ancho máximo de contenido | 1200px | |

**Elevación cálida.** La profundidad sale primero del **borde de 1 px `outline`**, y la sombra solo se usa donde algo flota:

| Nivel | Sombra | Uso |
|---|---|---|
| 0 | ninguna, solo borde | Tarjetas en lista |
| 1 | `0 1px 2px rgb(78 52 46 / .06), 0 4px 14px rgb(78 52 46 / .06)` | Tarjeta destacada, barra inferior |
| 2 | `0 12px 40px rgb(78 52 46 / .14)` | Diálogos, menús y hojas |

Las sombras son **cálidas** (marrón), nunca azuladas.

---

## 4. Componentes base

| Componente | Especificación |
|---|---|
| **Botón primario** | Fondo vino, texto `surface`, radio 8, alto 44, Jost 15/500, **sin mayúsculas**. **Uno por pantalla** |
| **Botón secundario** | Fondo `surface-variant`, texto `ink` |
| **Botón fantasma** | Sin fondo, texto vino. Para acciones de baja prioridad |
| **Chip seleccionable** | Píldora con borde `outline` y texto `ink-soft`. **Seleccionado:** fondo `rose-tint`, borde vino y texto vino, con ícono ✓ |
| **Tarjeta** | Fondo `surface`, borde 1 px `outline`, radio 12, sin sombra |
| **Campo de texto** | Variante *outlined*, fondo `surface`, radio 8. La etiqueta siempre se ve (no solo como placeholder) |
| **Referencia clínica** (goniometría) | Texto `ink-muted` 13 px junto al campo, por ejemplo `Ref. 0–180°`. Si el valor queda por debajo, el borde y el % se ponen en `warning`, nunca en rojo |
| **Bandera clínica** | Píldora con fondo `error`-tint, texto `error` e ícono ⚠, en la cabecera del paciente |
| **Navegación del teléfono** | Barra inferior en `surface` con borde superior `outline`. El ítem activo lleva ícono y texto vino sobre una píldora `rose-tint` |
| **Navegación de la laptop** | Riel lateral de 256 px en `surface`, con el ítem activo en `rose-tint` y texto vino |

---

## 5. Voz y contenido

- Se le habla de **tú** a ella y de **usted o tú** al paciente, según la plantilla que ella elija.
- Los mensajes son cortos y amables: *"Guardado"*, *"Listo, se envió el recordatorio"*, nunca *"Operación exitosa"*.
- Las fechas van en formato mexicano: `lun 10 nov · 16:30`.
- Los estados vacíos son cálidos e invitan a actuar: *"Aún no hay pacientes. Agrega el primero ➕"*.

---

## 6. Sí y no

**Sí**
- Usar el beige `canvas` de fondo y `surface` para las tarjetas.
- Usar una sola acción en vino por pantalla.
- Separar con líneas finas y espacio, antes que con sombras.
- Dejar `rose` y `sage` como colores de **relleno decorativo**.
- Usar textos grandes y zonas táctiles generosas.

**No**
- No usar blanco puro (`#FFF`) ni negro puro (`#000`).
- No usar degradados decorativos. El único degradado es el **slider EVA**, porque comunica información.
- No usar mayúsculas en los botones (Vuetify las pone por defecto y se desactivan en el tema).
- No usar rojo para valores "bajos" en la exploración: se usa `warning` (ocre).
- No poner texto en `rose` o `sage`, porque no tienen contraste suficiente.
