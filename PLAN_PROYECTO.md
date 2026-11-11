# Therapy: PWA para consultorio de fisioterapia

> Documento de visión, requerimientos y arquitectura. Todavía no hay código: este documento es la base para decidir **qué** construir y **en qué orden**.
>
> Versión 0.4 · 2026-11-10. Fase 0 iniciada: estructura del proyecto y [sistema de diseño](docs/design/DESIGN_SYSTEM.md). Decisiones cerradas en la [sección 14](#14-decisiones-tomadas). En la v0.2 se integró el análisis de su formato en papel (`docs/referencias/HISTORIA_20CLINICA_20H_6610.pdf`), ver la [sección 3.1](#31-análisis-de-su-formato-actual-de-historia-clínica).

---

## Índice

1. [Visión](#1-visión)
2. [Usuarios y contexto de uso](#2-usuarios-y-contexto-de-uso)
3. [Requerimientos de ella (fuente original)](#3-requerimientos-de-ella-fuente-original)
4. [Módulos funcionales](#4-módulos-funcionales)
5. [Stack tecnológico recomendado](#5-stack-tecnológico-recomendado)
6. [Arquitectura](#6-arquitectura)
7. [Modelo de datos (borrador)](#7-modelo-de-datos-borrador)
8. [Motor de escalas clínicas](#8-motor-de-escalas-clínicas)
9. [Mensajería: WhatsApp y correo](#9-mensajería-whatsapp-y-correo)
10. [Diseño UX: teléfono y laptop](#10-diseño-ux-teléfono-y-laptop)
11. [Seguridad, privacidad y aspectos legales](#11-seguridad-privacidad-y-aspectos-legales)
12. [Roadmap por fases](#12-roadmap-por-fases)
13. [Estructura del repositorio](#13-estructura-del-repositorio)
14. [Decisiones tomadas](#14-decisiones-tomadas)
15. [Riesgos y decisiones técnicas](#15-riesgos-y-decisiones-técnicas)

---

## 1. Visión

Una app instalable (PWA) que funciona en el teléfono y en la laptop para que una fisioterapeuta pueda:

- Levantar una **historia clínica** rápido, tocando opciones en lugar de escribir todo.
- Registrar **dolor** en un modelo del cuerpo y con la escala EVA.
- Saber **qué escalas aplicar** según la zona afectada, y que la app calcule los puntajes.
- Medir **goniometría** con los valores normales como referencia.
- Ver el **avance** del paciente sesión tras sesión y enseñárselo.
- Mandar **recordatorios y mensajes** por WhatsApp y correo.
- Entregar el **plan de ejercicios en casa** solo cuando ella lo decida, normalmente al dar de alta.

**Principio rector:** cada pantalla tiene que poder llenarse durante la consulta, con una mano y en el teléfono. Si algo tarda más que escribirlo en papel, está mal diseñado.

---

## 2. Usuarios y contexto de uso

| Usuario | Qué hace | Dispositivo |
|---|---|---|
| **Fisioterapeuta** (usuaria principal) | Registra pacientes, evalúa, aplica escalas, ve el avance y manda mensajes | Teléfono durante la consulta, laptop para notas largas y revisar |
| **Paciente** (no inicia sesión) | Recibe mensajes, contesta cuestionarios si ella se los manda, ve su plan de ejercicios cuando se libera | Su propio teléfono, por medio de un enlace |
| **Admin técnico** (tú) | Mantenimiento, respaldos y catálogos | Panel de Django Admin |

Supuestos iniciales (confirmar con ella):
- Es **una sola fisioterapeuta**. El modelo de datos se dejará listo para varias por si algún día hay más.
- Atiende en consultorio y quizá a domicilio, así que a veces habrá **mala señal**.
- Los pacientes están en **México**, la app va en español y los teléfonos tienen formato +52.

---

## 3. Requerimientos de ella (fuente original)

Lo que pidió, ordenado y sin interpretar:

| # | Requerimiento | Notas / interpretación |
|---|---|---|
| R1 | Historia clínica con apartados **fijos**, apartados **editables** y apartados de **texto libre** | Plantilla de historia clínica configurable |
| R2 | Antecedentes patológicos **fáciles de seleccionar**, con **comentarios** y si está **controlado** | Chips/checkbox con estado y comentario |
| R3 | "Quiere **todas las enfermedades** pero que no sea **tanto**" | Mostrar las comunes como chips y tener un buscador para el catálogo completo (CIE-10) |
| R4 | **Goniometría** con valores normales, pero que no se vea saturado | El valor de referencia aparece como texto tenue y el valor bajo se marca sin alarmar |
| R5 | **EVA con monito 3D**: seleccionar la parte del cuerpo y que le duele | Mapa corporal interactivo con zonas y su intensidad |
| R6 | La escala EVA se **arrastra del 1 al 10** | Slider táctil con colores (en la práctica va de 0 a 10) |
| R7 | **No siempre usa las mismas escalas**. Que estén dentro de la historia y también por separado, con un menú para ver cuáles se pueden aplicar | Catálogo de escalas desacoplado de la historia clínica |
| R8 | **No siempre sabe qué le duele ni qué escala conviene**. Ejemplo: rodilla → que le sugiera escalas de rodilla | Sugerencias de escalas según la zona anatómica |
| R9 | Ejercicios para el paciente **sí**, pero **no regalarlos antes del alta** | El plan se libera con un botón explícito |
| R10 | Que vea su **avance** ("perrón") | Gráficas y comparación de la primera sesión contra la actual |
| R11 | **Mensajes por WhatsApp** y correo | Recordatorios, seguimiento y entrega del plan |
| R12 | *(sale de su formato)* **Exploración neurológica**: dermatomas con sensibilidad profunda y superficial | Sección de sensibilidad por dermatoma y lado (ver 4.6) |
| R13 | *(sale de su formato)* **Fuerza muscular con la escala de Daniels** | Registro por músculo o grupo, lado y grado (ver 4.5.1) |
| R14 | *(sale de su formato)* **Folio y fecha de ingreso** en cada expediente | Folio automático y consecutivo |

### 3.1 Análisis de su formato actual de historia clínica

Ella armó un formato de 8 páginas. Es su primera versión y ya trae una buena estructura clínica, así que **la plantilla de la v1 de la app va a seguir su mismo orden**. Así no tiene que reaprender nada. Abajo está el mapeo de cada apartado del papel a la app y las mejoras que se pueden hacer gracias al formato digital.

#### Mapeo papel → app

| Pág. | Apartado en su formato | Cómo queda en la app | Mejora |
|---|---|---|---|
| Todas | Folio y fecha de ingreso | **Folio automático** (`FT-2026-0001`) y fecha del día | Ya no hay que escribirlo en cada hoja |
| 1 | **Datos de identificación**: nombre, sexo, fecha de nacimiento, edad, teléfono (×2), estado civil, ocupación, escolaridad, contacto de emergencia y su teléfono | Datos fijos del paciente | La **edad se calcula sola**. Los dos teléfonos se vuelven *Celular (WhatsApp)* y *Otro*. **Se agrega el correo**, que hace falta para los recordatorios |
| 1 | **Heredofamiliares**: tabla de parentesco (madre, padre, hermanos, abuelos paternos y maternos, hijos) contra enfermedad | Cada parentesco tiene sus **chips de enfermedad** (diabetes, HTA, cáncer, cardiopatía, artritis…) y un campo de texto | Se toca en vez de escribir. "No refiere" se marca con un botón |
| 1 | "¿Existe algún antecedente familiar importante? Sí/No ¿Cuál?" | Interruptor Sí/No que despliega un campo de texto | — |
| 1–2 | **Patológicos personales**: 13 categorías con Sí/No/Comentarios, más "Otras ¿Cuál?" | **Chips de categoría** con estado y comentario (ver 4.3) | Se agrega el **estado *controlado / no controlado*** que ella pidió y **subopciones** en cada categoría |
| 2 | Especifique diagnóstico, fecha de diagnóstico y tratamiento actual | Se mueven **dentro de cada antecedente marcado**: cada enfermedad tiene su fecha y su tratamiento | En papel solo cabe un diagnóstico, en la app cabe uno por cada antecedente |
| 2 | **Alergias**: medicamento, alimentos, materiales y otras | Chips con detalle | **Materiales** (látex, adhesivo de kinesiotape, níquel) se vuelve **bandera de precaución** en las sesiones |
| 2–3 | **No patológicos**: 13 apartados de texto libre (higiene, alimentación, hidratación, actividad física, laboral, recreación, sueño, tabaco, alcohol, sustancias, con quién vive, barreras arquitectónicas, AVD) más dispositivos de apoyo y comentarios | **Selección rápida con texto opcional** en cada apartado (ver 4.2.1) | Pasa de escribir 15 renglones a hacer unos 15 toques |
| 3 | **Padecimiento actual** (texto libre grande) | Texto libre con **preguntas guía opcionales** y dictado por voz | Ver 4.2.2 |
| 3 | **Inspección general** (texto libre) | Chips de hallazgos frecuentes, texto y **fotos** | Ver 4.2.2 |
| 3 | **Pruebas complementarias**: región, prueba y resultado | **Catálogo de pruebas especiales filtrado por región**, con resultado +/− y lado | Se elige la región y aparecen solo sus pruebas |
| 4–5 | **Goniometría**: hombro, codo, cadera y rodilla, con columnas de rango normal, *Rango* y *Activo/Pasivo* | Formulario por articulación con referencia en texto tenue (ver 4.5) | **Se agregan los lados derecho e izquierdo**, que su formato no tiene. Se pueden agregar muñeca, tobillo y columna |
| 5 | **Escala de Daniels**: leyenda 0–5 y comentarios | Registro por músculo o grupo y lado (ver 4.5.1) | Su formato tiene la leyenda pero **no dónde anotar qué músculo** tiene qué grado |
| 5 | **Escala EVA**: tipo de dolor, intensidad, localización, comportamiento, monito de frente y espalda y línea del 0 al 10 | **Mapa corporal y slider EVA** (ver 4.4) | Ya contemplaba el mapa corporal, así que el diseño de la app coincide con su idea |
| 6 | **Dermatomas C4–T1** con sensibilidad profunda y superficial por lado, más el dibujo | Sección neurológica con **todos los dermatomas** (C2–S2) filtrados por región (ver 4.6) | En papel solo caben los del miembro superior |
| 6–8 | **QuickDASH** completo (11 ítems, módulo laboral y módulo de deporte/música) | **Sale de la historia clínica** (decisión de ella, 2026-11-10). Queda solo como una escala más en el **apartado de Escalas**, que se aplica cuando el caso lo pide (ver 4.7 y 8) | Hoy imprime 3 páginas de QuickDASH a **todos** los pacientes, aunque vengan por la rodilla |

#### Detalles del formato que la app corrige sola

Se los señalo para que ella los revise. Es normal en una primera versión y ninguno afecta su valor clínico.

1. **Dermatomas (pág. 6):** los encabezados *Derecho / Izquierdo* quedaron sobre *Sensibilidad profunda / superficial*, así que solo hay 2 columnas cuando hacen falta 4 (profunda y superficial para cada lado). La app lo resuelve con una cuadrícula de lado × tipo de sensibilidad.
2. **Goniometría:** no hay columnas para lado **derecho e izquierdo**, y comparar contra el lado sano es clave. La columna *Activo/Pasivo* es una sola. En la app se puede capturar **el valor activo y el pasivo por separado**.
3. **QuickDASH:**
   - Al ítem 6 (actividades recreativas con impacto) y al de **hormigueo** les faltan las casillas del 1 al 5.
   - Las opciones de los **síntomas** (dolor y hormigueo) en el QuickDASH oficial son *Ninguno / Leve / Moderado / Grave / Extremo*, no *Ninguna dificultad… Incapaz*. La pregunta de **sueño** también tiene sus propias opciones.
   - En la pág. 8 hay **3 filas vacías** con 1–5 que sobraron, y en el módulo de deporte la instrucción está repetida.
   - El puntaje no se calcula en el papel. La app lo hace con la fórmula oficial (ver 8.2).
4. **Escala de Daniels:** conviene revisar la redacción de los grados 2 y 3. En la versión clásica, el **2** es *movimiento completo con la gravedad eliminada* y el **3** es *movimiento completo **contra** la gravedad, sin resistencia*. En el formato, el 3 dice "que no vence la gravedad", que es la definición del 2.
5. **Antecedentes que conviene agregar** porque cambian lo que ella puede aplicar en sesión: **embarazo**, **marcapasos o implantes metálicos** (electroterapia, diatermia), **osteoporosis**, **anticoagulantes** (punción seca), **alteraciones de la sensibilidad** (termoterapia y crioterapia) y una lista de **medicamentos actuales** en general.
6. **Falta el seguimiento:** el formato cubre la **evaluación inicial**, pero no las **notas por sesión** ni las **reevaluaciones**. Eso es justo lo que necesita la app para mostrar el avance (R10).

---

## 4. Módulos funcionales

### 4.1 Pacientes y expediente

- Alta rápida con lo mínimo (nombre, teléfono y motivo de consulta). Lo demás se completa después.
- Buscador de pacientes con estado **Activo / En pausa / Alta**.
- Ficha del paciente con pestañas: *Resumen · Historia clínica · Sesiones · Escalas · Avance · Ejercicios · Mensajes · Archivos*.
- Archivos: fotos de postura, estudios (RX, RM, PDF) y consentimiento firmado.

### 4.2 Historia clínica modular (R1)

La historia clínica se arma con una **plantilla de secciones**. Cada campo es de uno de tres tipos:

| Tipo | Ejemplos | Comportamiento |
|---|---|---|
| **Fijo** (siempre igual) | Nombre, fecha de nacimiento, sexo, ocupación, teléfono, fecha de la evaluación | Se llena una vez y se reutiliza en cada evaluación |
| **Seleccionable / editable** | Antecedentes, lateralidad, tipo de dolor, actividad física, hábitos | Chips, checkboxes, listas y sliders |
| **Texto libre** | Motivo de consulta, padecimiento actual, observaciones, plan de tratamiento | Área de texto. En el teléfono permite dictado por voz con el teclado del sistema |

Secciones de la v1. **Siguen el orden de su formato en papel** (ver 3.1). Las marcadas con ➕ son agregados propuestos que ella debe aprobar:

1. **Datos de identificación y contacto** (fijo): folio, fecha de ingreso, nombre, sexo, fecha de nacimiento, edad automática, celular (WhatsApp), otro teléfono, ➕ correo, estado civil, ocupación, escolaridad, contacto de emergencia y su teléfono
2. ➕ **Motivo de consulta** (una línea, para la lista de pacientes)
3. **Antecedentes heredofamiliares**: chips por parentesco y la pregunta "¿algún antecedente familiar importante?"
4. **Antecedentes patológicos personales**: chips de categoría con estado, fecha, tratamiento y comentario (ver 4.3)
5. **Alergias**: medicamento, alimentos, materiales y otras
6. ➕ **Medicamentos actuales** (lista)
7. **Antecedentes personales no patológicos y dispositivos de apoyo** (selección rápida, ver 4.2.1)
8. **Padecimiento actual** (texto con guía, ver 4.2.2)
9. **Inspección general** (chips, texto y fotos, ver 4.2.2)
10. **Pruebas complementarias / especiales**: región, prueba, resultado y lado, filtradas por región
11. **Goniometría** (ver 4.5)
12. **Fuerza muscular, escala de Daniels** (ver 4.5.1)
13. **Dolor: mapa corporal y EVA** (ver 4.4)
14. **Exploración neurológica: dermatomas y sensibilidad** (ver 4.6)
15. **Escalas aplicadas**: aquí **no hay ninguna escala fija**. Solo aparece la lista de las escalas que ella aplicó desde el apartado de Escalas y un botón **"Aplicar escala"** que abre las sugerencias según la zona (ver 4.7)
16. ➕ **Diagnóstico fisioterapéutico** (texto, con CIE-10 opcional)
17. ➕ **Objetivos y plan de tratamiento** (texto y checklist)

> Las secciones 11 a 15 se pueden **llenar en el orden que ella quiera** y **saltar las que no aplican**. Por ejemplo, a un paciente de rodilla no le salen los dermatomas cervicales a menos que ella los abra.
>
> **Decisión de ella (2026-11-10):** las escalas **no van dentro de la historia clínica**. Van en un **apartado propio** y se aplican según el caso, porque no siempre usa las mismas (R7).

#### 4.2.1 Antecedentes no patológicos: de texto libre a selección rápida

Su formato tiene 15 renglones de texto libre. En la app cada apartado tiene **opciones rápidas** y siempre queda un campo de texto opcional:

| Apartado | Opciones rápidas |
|---|---|
| Higiene personal | Adecuada · Regular · Deficiente |
| Alimentación | Comidas al día (1–5+) · Balanceada / Regular / Deficiente · Dieta especial |
| Hidratación | Vasos o litros al día (slider) |
| Actividad física | Sedentario · Ligera · Moderada · Intensa, más el tipo (chips: caminar, gym, correr, fútbol, natación…) y la frecuencia por semana |
| Actividades laborales | De pie · Sentado · Carga de peso · Movimientos repetitivos · Computadora · Turnos, y las horas por día |
| Recreación / tiempo libre | Chips y texto |
| Sueño y descanso | Horas (slider) · Calidad buena / regular / mala · Postura al dormir · ¿El dolor lo despierta? |
| Tabaquismo | No · Exfumador · Sí, más los cigarros al día y los años, con el **índice tabáquico** calculado solo |
| Consumo de alcohol | No · Social · Semanal · Diario |
| Otras sustancias | No · Sí (¿cuál?) |
| Personas con las que vive | Solo · Pareja · Hijos · Padres · Otros, y si tiene cuidador |
| Barreras arquitectónicas | Escaleras · Sin elevador · Baño sin barras · Pisos irregulares · Sin rampas · Ninguna |
| Actividades de la vida diaria | Independiente · Requiere ayuda parcial · Dependiente, con la opción de aplicar el **Índice de Barthel** |
| Dispositivos de apoyo | Ninguno · Bastón · Muletas · Andadera · Silla de ruedas · Férula/órtesis · Plantillas · Faja · Prótesis |

#### 4.2.2 Padecimiento actual e inspección general

**Padecimiento actual:** se mantiene como texto libre, porque así lo usa ella. Arriba del campo aparecen **preguntas guía opcionales** que se pueden tocar para insertarlas como encabezado:
*¿Desde cuándo? · ¿Cómo empezó? (traumático / insidioso / postquirúrgico) · Mecanismo de lesión · Evolución · Tratamientos previos · Estudios de imagen · ¿Qué espera de la terapia?*

**Inspección general:** se combinan chips de hallazgos frecuentes y texto libre:
*Postura: normal / alterada (hiperlordosis, hipercifosis, escoliosis, anteriorización de cabeza…) · Marcha: normal / claudicante / con dispositivo · Edema · Cicatriz · Atrofia · Equimosis · Deformidad · Coloración · Temperatura.*
Tiene un botón para **tomar foto** con la cámara del teléfono, que queda adjunta a la evaluación.

> **Decisión de diseño:** las secciones se pueden **ocultar o reordenar** desde ajustes. Así ella adapta la plantilla sin que haya que programar. Para la v1 basta con una plantilla fija bien pensada. La plantilla configurable puede quedar para la fase 3.

### 4.3 Antecedentes patológicos (R2, R3)

**Problema:** ella quiere poder registrar cualquier enfermedad sin que la pantalla se llene de opciones.

**Solución en tres niveles.** Sale directo de su formato, que ya agrupa por **categorías amplias** en lugar de enfermedades sueltas:

1. **Chips de categoría**: son **sus 13 categorías** más "Otras". *Diabetes mellitus · Hipertensión arterial · Cardiovasculares · Neurológicas · Reumatológicas · Cáncer/Tumores · Respiratorias · Renales · Fracturas · Cirugías previas · Hospitalizaciones · Accidentes/traumatismos · Convulsiones*, más los agregados propuestos *Embarazo · Marcapasos/implantes · Osteoporosis · Anticoagulantes*.
2. **Subopciones de la categoría** (opcionales, aparecen al marcar "Sí"):
   - *Neurológicas* → EVC, Parkinson, esclerosis múltiple, neuropatía, lesión medular, parálisis facial…
   - *Reumatológicas* → artritis reumatoide, lupus, fibromialgia, gota, espondilitis anquilosante, osteoartrosis…
   - *Cardiovasculares* → cardiopatía isquémica, arritmia, insuficiencia cardiaca, várices, trombosis…
   - *Respiratorias* → asma, EPOC, COVID con secuelas…
   - *Diabetes mellitus* → tipo 1 / tipo 2 / gestacional
3. **Buscador predictivo** sobre el catálogo completo (CIE-10 en español) para lo que no esté en las subopciones. Lo que ella busque seguido se puede **fijar como chip**.

Así se cumple "todas las enfermedades, pero no tanto": en pantalla solo se ven unas 15 categorías y el detalle aparece solo cuando hace falta.

**Antecedentes con fecha y zona.** *Fracturas, Cirugías previas, Accidentes/traumatismos y Hospitalizaciones* se vuelven una **lista** donde cada elemento tiene fecha, zona del cuerpo (del mismo catálogo del mapa de dolor), descripción y si dejó secuelas. Por ejemplo: *"2021 · Rodilla derecha · Reconstrucción de LCA"*.

Al activar un chip se abre un mini-formulario:

```
[x] Hipertensión
    Estado:   ( ) Controlada  ( ) No controlada  ( ) En tratamiento  ( ) No sabe
    Desde:    [ 2019 ]
    Medicamento / comentario: [ Losartán 50 mg, la reporta estable      ]
```

- El estado lo puede **reportar el paciente**: "el paciente dice que está controlado".
- Algunos antecedentes se marcan como **banderas rojas o precauciones**. Cuando están activos aparece un aviso en la ficha y en la sesión. Ella define cuáles, pero algunos ejemplos son:
  - Marcapasos o implantes metálicos → electroterapia o diatermia
  - **Convulsiones** (ya está en su formato) → electroterapia
  - Anticoagulantes → punción seca
  - Embarazo → ciertas técnicas y zonas
  - Cáncer activo
  - Alteración de la sensibilidad → termoterapia y crioterapia
  - **Alergia a materiales** (látex, adhesivo) → vendaje neuromuscular

### 4.4 Mapa de dolor y EVA (R5, R6)

**Interacción:**
1. Ella toca una zona del cuerpo (por ejemplo, *rodilla derecha, cara medial*).
2. Aparece un **slider EVA de 0 a 10** que se arrastra con el dedo. Cambia de color: verde de 0 a 3, amarillo de 4 a 6 y rojo de 7 a 10, y muestra caritas de referencia.
3. Los campos de su formato (**tipo de dolor, intensidad, localización y comportamiento**) quedan como opciones rápidas:
   - **Tipo:** punzante, quemante, sordo, opresivo, eléctrico, irradiado, hormigueo
   - **Intensidad:** la EVA del slider
   - **Localización:** sale sola de la zona tocada
   - **Comportamiento:** constante o intermitente · mecánico (empeora con el movimiento) o inflamatorio (empeora en reposo y por la mañana) · nocturno · qué lo agrava · qué lo alivia
4. Se pueden marcar varias zonas por sesión. Cada una guarda su propia EVA.
5. Si ella **no sabe todavía qué duele**, puede marcar la zona general y afinarla después.

**Implementación del modelo corporal (recomendación por fases):**

| Fase | Opción | Pros | Contras |
|---|---|---|---|
| **MVP** | **Mapa 2D en SVG** (frente, espalda y laterales) con zonas clicables | Rápido, ligero, funciona perfecto en el teléfono y sin conexión, fácil de mantener | No es 3D |
| **Fase 2** | **3D con TresJS** (Three.js para Vue) y un modelo `.glb` con *meshes* por zona | Lo que ella pidió, se ve "perrón", se puede rotar | Hay que conseguir o modelar el cuerpo segmentado. Más pesado en teléfonos baratos |

Las dos opciones comparten **el mismo catálogo de zonas** (`ZonaCorporal`), así que el cambio de 2D a 3D solo afecta la vista y los datos no cambian.

**Para el modelo 3D** hay que conseguir un modelo humano neutro (no realista) en `.glb`, con cada región separada como *mesh* y nombrada con el código de la zona (`rodilla_der_medial`, etc.). Se puede tomar un modelo base con licencia CC0/CC-BY y segmentarlo en Blender. El raycasting de Three.js detecta qué *mesh* se tocó.

**Catálogo de zonas (borrador):** cabeza, cervical, dorsal, lumbar, sacro/coxis, y de cada lado (izquierdo y derecho): hombro (anterior/posterior/lateral), brazo, codo (medial/lateral), antebrazo, muñeca, mano/dedos, cadera, glúteo, muslo (anterior/posterior), rodilla (anterior/medial/lateral/posterior), pierna, tobillo, pie, además de tórax y abdomen. Cada zona pertenece a una **región anatómica** (rodilla, hombro, lumbar…) y esa región es la que dispara las sugerencias de escalas (R8).

### 4.5 Goniometría (R4)

- Primero se elige la **articulación** y después aparecen **solo sus movimientos**. Así no se ve todo junto.
- Cada campo muestra el **valor normal como texto tenue** (por ejemplo, `Ref. 0–135°`) y tiene lado izquierdo y derecho para comparar.
- Si el valor está debajo de lo normal se marca con un **color suave** (ámbar) y se muestra el porcentaje del rango normal. Nunca bloquea ni muestra alertas rojas.
- Se compara automáticamente con la **medición anterior** (`+15° vs sesión 3`).
- Las referencias se pueden editar en ajustes, porque cada escuela o autor usa valores un poco distintos.

- Cada movimiento captura **derecho e izquierdo**, y para cada lado **activo y pasivo** (opcional). Su formato tenía una sola columna "Activo/Pasivo".

**Captura en el teléfono** (ejemplo: hombro):

```
Hombro                      Der.   Izq.
Flexión       Ref. 0–180°  [ 120 ] [ 175 ]   ⚠ der 67%
Extensión     Ref. 0–60°   [  55 ] [  60 ]
Abducción     Ref. 0–180°  [  90 ] [ 180 ]   ⚠ der 50%
...                         (A)ctivo · (P)asivo
```

**Valores de referencia iniciales.** Son **los de su formato** (✅). Las articulaciones que no venían en su formato están marcadas con ➕ y son aproximadas, según AAOS / Norkin & White; **ella debe validarlas**.

| Articulación | Movimiento | Rango normal | Origen |
|---|---|---|---|
| Hombro | Flexión | 0–180° | ✅ |
| | Extensión | 0–60° | ✅ |
| | Abducción | 0–180° | ✅ |
| | Aducción | 0–30° | ✅ |
| | Rotación interna | 0–70° | ✅ |
| | Rotación externa | 0–90° | ✅ |
| Codo | Flexión | 0–150° | ✅ |
| | Extensión | 0° | ✅ |
| | Pronación / Supinación | 0–80° / 0–80° | ✅ |
| Cadera | Flexión | 0–120° | ✅ |
| | Extensión | 0–30° | ✅ |
| | Abducción / Aducción | 0–45° / 0–30° | ✅ |
| | Rotación interna / externa | 0–45° / 0–45° | ✅ |
| Rodilla | Flexión | 0–135° | ✅ |
| | Extensión (hiperextensión) | 0–10° | ✅ |
| Muñeca | Flexión / Extensión | 0–80° / 0–70° | ➕ |
| | Desviación radial / cubital | 0–20° / 0–30° | ➕ |
| Tobillo | Dorsiflexión / Plantiflexión | 0–20° / 0–50° | ➕ |
| | Inversión / Eversión | 0–35° / 0–15° | ➕ |
| Cervical | Flexión / Extensión | 0–45° / 0–45° | ➕ |
| | Inclinación lateral | 0–45° | ➕ |
| | Rotación | 0–60° | ➕ |
| Lumbar | Flexión / Extensión | 0–60° / 0–25° | ➕ |

#### 4.5.1 Fuerza muscular: escala de Daniels

Su formato trae la leyenda del 0 al 5 y un espacio para comentarios. En la app:

1. Se elige la **región** y aparecen sus **grupos musculares o músculos** (por ejemplo, rodilla → cuádriceps, isquiotibiales; hombro → deltoides, supraespinoso, rotadores externos…).
2. Cada uno tiene un selector **0–5 para el lado derecho y el izquierdo**, con botones grandes. El texto del grado aparece al tocarlo. Opcionalmente se puede usar la variante con **+/−** (4+, 3−).
3. Se puede agregar un comentario por músculo o uno general.
4. Se compara con la evaluación anterior y entra a la gráfica de avance.

Leyenda que se mostrará. **Pendiente de que ella confirme la redacción** (ver la nota 4 de la sección 3.1):

| Grado | Descripción (versión clásica) |
|---|---|
| 0 | Ausencia de contracción |
| 1 | Contracción visible o palpable sin movimiento |
| 2 | Movimiento completo con la gravedad eliminada |
| 3 | Movimiento completo contra la gravedad, sin resistencia |
| 4 | Movimiento completo contra resistencia parcial / moderada |
| 5 | Movimiento completo contra resistencia máxima (normal) |

### 4.6 Exploración neurológica: dermatomas y sensibilidad (R12)

Su formato incluye dermatomas de C4 a T1 con sensibilidad profunda y superficial, más el dibujo de referencia. En la app:

- **Mapa de dermatomas** (SVG de frente y espalda). Al tocar un dermatoma se registra el hallazgo. También se puede usar como **tabla** si ella lo prefiere.
- Se cubren **todos los dermatomas** (C2–C8, T1–T12, L1–L5 y S1–S2), pero **se filtran por región**. Para miembro superior se muestran C4–T1, igual que en su formato, y para lumbar o rodilla se muestran L1–S2.
- Cuadrícula **por dermatoma × lado (der/izq) × tipo (superficial/profunda)**, con los valores *Normal · Hipoestesia · Hiperestesia · Anestesia · Parestesia*. "Todo normal" se marca con un solo toque.
- **Ampliación opcional** (fase 2): miotomas (fuerza por raíz), reflejos osteotendinosos (0–4+) y pruebas neurodinámicas (ULTT, Slump, Lasègue).

### 4.7 Escalas clínicas (R7, R8)

Es el módulo más importante para que ella no tenga que memorizar nada. Se detalla en la [sección 8](#8-motor-de-escalas-clínicas).

- **Menú "Escalas"** independiente: catálogo con búsqueda y filtros por región, tipo (dolor, función, equilibrio, fuerza, neuro) y tiempo de aplicación.
- **Sugerencias por zona:** si en el mapa de dolor marcó *rodilla*, la app le sugiere KOOS, Lysholm, IKDC, Kujala y WOMAC, con una línea que explica para qué sirve cada una ("Kujala: dolor patelofemoral").
- **Aplicación** dentro de la evaluación o de forma suelta a cualquier paciente.
- **Cálculo automático** del puntaje y su interpretación (por ejemplo, Oswestry 42% = discapacidad severa).
- **Envío al paciente** (opcional): un enlace para que él mismo conteste el cuestionario desde su teléfono antes de la cita.
- **Reaplicación:** la app avisa cuando toca reevaluar ("KOOS aplicado hace 4 semanas").

### 4.8 Sesiones y evolución (R10)

Cada sesión registra:
- Fecha, duración y estado de la cita.
- **EVA de inicio y de cierre** (lo que más rápido demuestra que la sesión sirvió).
- Técnicas aplicadas, como chips: terapia manual, punción seca, ultrasonido, TENS, láser, vendaje neuromuscular, ejercicio terapéutico, crioterapia/termoterapia, etc.
- Nota SOAP corta (Subjetivo / Objetivo / Análisis / Plan) o nota libre.
- Mediciones opcionales: goniometría, fuerza y escalas.

**Tablero de avance:**
- Gráfica de **EVA a lo largo del tiempo** (por zona).
- Gráfica de **grados de goniometría** contra el valor normal.
- Gráfica de **puntaje de escalas** en cada reaplicación.
- **Tarjeta para enseñarle al paciente** en pantalla completa: "Tu dolor bajó de 8 a 3 (−62%) desde la primera sesión" y "Ganaste 40° de flexión de rodilla".
- Esa tarjeta se puede exportar como imagen o PDF y mandar por WhatsApp.

### 4.9 Ejercicios con liberación controlada (R9)

**Regla de negocio:** el paciente **no puede ver** el plan de casa hasta que ella lo libere.

Estados del plan:

```
Borrador ──► En consulta (solo ella lo ve y lo usa en sesión) ──► Liberado (el paciente lo ve por enlace) ──► Archivado
```

- **Biblioteca de ejercicios** propia, con nombre, región, objetivo, descripción, foto o video y dosificación por defecto.
- **Plan por paciente** con ejercicios, series, repeticiones, descanso, frecuencia y notas.
- Botón explícito **"Dar de alta y liberar plan de casa"**, que:
  1. Marca al paciente como *Alta*.
  2. Genera un **enlace único** (con token y fecha de expiración opcional) y un **PDF**.
  3. Abre la plantilla de WhatsApp de felicitación con el enlace.
- Opción intermedia para casos especiales: **liberar ejercicios sueltos** antes del alta (1 o 2 ejercicios), sin entregar todo.
- Opcional en una fase posterior: el paciente marca "lo hice hoy" y ella ve la adherencia.

### 4.10 Agenda y citas

- **Teléfono:** lista de citas del día en tarjetas, con botones grandes (Llegó, Iniciar sesión, WhatsApp).
- **Laptop:** calendario semanal y mensual con arrastrar y soltar.
- Estados: Programada, Confirmada, Completada, Cancelada, No asistió.
- Más adelante: sincronización con Google Calendar en una sola dirección.

### 4.11 Mensajes (R11)

Detallado en la [sección 9](#9-mensajería-whatsapp-y-correo).

### 4.12 Opcionales (valorar con ella)

- **Pagos y paquetes de sesiones:** cuánto debe el paciente, paquetes de 10 sesiones y recibos.
- **Consentimiento informado** con firma en pantalla (canvas) y su PDF.
- **Reportes:** pacientes por mes, diagnósticos más frecuentes, ingresos y tasa de asistencia.
- **Exportar el expediente completo** a PDF, para referir al médico o por si lo pide el paciente.

---

## 5. Stack tecnológico recomendado

### 5.1 Frontend

| Pieza | Elección | Por qué |
|---|---|---|
| Framework | **Vue 3 + TypeScript + Vite** | Es lo que quieres. TS evita errores en formularios grandes |
| PWA | **`vite-plugin-pwa`** (Workbox) | Manifest, service worker, instalación y modo sin conexión |
| UI | **Vuetify 3** (alternativa: PrimeVue) | Trae chips, sliders, tabs, data tables, date pickers y layout responsivo. Ahorra mucho trabajo |
| Estado | **Pinia** | Estándar en Vue 3 |
| Rutas | **Vue Router** | |
| Datos del servidor | **TanStack Query (Vue Query)** | Caché, reintentos y sincronización. Ayuda con la mala señal |
| Formularios | **VeeValidate + Zod** | Validación declarativa |
| Gráficas | **Chart.js + vue-chartjs** (o ECharts) | Ligero y suficiente |
| 3D | **TresJS** (`@tresjs/core`, `@tresjs/cientos`) | Three.js con sintaxis de Vue |
| Fechas | **date-fns** o **dayjs** | |
| Offline | **IndexedDB** con **Dexie.js** | Borradores de sesión cuando no hay señal |

### 5.2 Backend: ¿Django o FastAPI?

**Recomendación: Django + Django REST Framework.**

| Criterio | Django + DRF | FastAPI |
|---|---|---|
| Panel de administración listo | ✅ Django Admin: catálogos, ejercicios y escalas sin programar UI | ❌ Hay que hacerlo |
| Autenticación, permisos y sesiones | ✅ Incluido | ⚠️ Con librerías |
| ORM y migraciones | ✅ Maduro | ⚠️ SQLAlchemy y Alembic por separado |
| App CRUD con muchos modelos (es este caso) | ✅ Muy productivo | ⚠️ Más código repetitivo |
| Rendimiento bruto | Suficiente para 1 consultorio | Mejor, pero aquí no importa |
| Docs de la API automáticas | ✅ con `drf-spectacular` (OpenAPI) | ✅ Nativo |

Para una app con mucho CRUD clínico, catálogos que ella o tú van a editar y un solo consultorio, **Django gana por el Admin y por todo lo que ya trae**.

| Pieza backend | Elección |
|---|---|
| API | **Django 5 + DRF** |
| Docs API | **drf-spectacular** (OpenAPI 3). Además genera tipos TS para el frontend con `openapi-typescript` |
| Auth | **JWT** (`djangorestframework-simplejwt`) o sesión con cookie httpOnly; esta última es más segura para una PWA del mismo dominio |
| Base de datos | **PostgreSQL** (campos `JSONField` para las respuestas de escalas) |
| Tareas programadas | **django-q2** o **Celery + Redis**. Para empezar basta django-q2 o un *cron* que ejecute un management command |
| Archivos | Almacenamiento compatible con S3 (Cloudflare R2, Backblaze B2) con URLs firmadas |
| PDF | **WeasyPrint** (HTML → PDF) |
| Correo | **Resend**, **Brevo** o SMTP |
| WhatsApp | Fase 1: enlaces `wa.me`. Fase 2: **WhatsApp Cloud API (Meta)** o Twilio |

### 5.3 Infraestructura

| Opción | Costo aprox. | Comentario |
|---|---|---|
| **Railway / Render / Fly.io** (Django + Postgres administrado) | 5–20 USD/mes | Lo más fácil para empezar |
| **VPS** (Hetzner, DigitalOcean) con Docker Compose | 5–10 USD/mes | Más control, pero tú mantienes el servidor y los respaldos |
| Frontend | Gratis en **Cloudflare Pages / Netlify / Vercel**, o servido por el mismo backend | Mismo dominio = cookies más simples |

Lo importante sin importar la opción: **HTTPS** (obligatorio para PWA), **respaldos diarios automáticos** de Postgres y un **dominio propio**.

---

## 6. Arquitectura

```
┌──────────────────────────────────────────────────────────────┐
│                   PWA (Vue 3 + Vuetify)                      │
│  ┌───────────┐ ┌───────────┐ ┌──────────┐ ┌───────────────┐  │
│  │ Pacientes │ │ Historia  │ │ Escalas  │ │ Agenda/Msgs   │  │
│  └───────────┘ └───────────┘ └──────────┘ └───────────────┘  │
│  Pinia · Vue Query · Dexie (borradores offline)              │
│  Service Worker (Workbox): caché de app shell y catálogos    │
└───────────────────────────┬──────────────────────────────────┘
                            │ HTTPS / JSON (REST)
┌───────────────────────────▼──────────────────────────────────┐
│                 Django + DRF (API)                           │
│  apps: accounts · patients · clinical · scales · sessions    │
│        exercises · scheduling · messaging · files            │
│  Django Admin (catálogos, escalas, ejercicios)               │
└──────┬─────────────────┬──────────────────┬──────────────────┘
       │                 │                  │
┌──────▼─────┐   ┌───────▼───────┐   ┌──────▼──────────────────┐
│ PostgreSQL │   │ Almacenamiento│   │ Worker (django-q2/cron) │
│            │   │ S3 (fotos/PDF)│   │ recordatorios, correos  │
└────────────┘   └───────────────┘   └──────┬──────────────────┘
                                            │
                              ┌─────────────▼────────────┐
                              │ Resend/SMTP · WhatsApp   │
                              │ Cloud API (fase 2)       │
                              └──────────────────────────┘

Vista pública del paciente (sin login, por token):
  /p/<token>/plan        → plan de ejercicios liberado
  /p/<token>/escala/<id> → cuestionario autoaplicado
```

### Estrategia offline

- **Siempre disponible sin conexión:** la app shell, los catálogos (zonas, escalas, goniometría, ejercicios) y la agenda del día.
- **Borrador local:** si no hay señal durante una sesión, lo que se captura se guarda en IndexedDB y se sincroniza al volver la conexión. Un indicador muestra "pendiente de sincronizar".
- **No se guarda localmente** el expediente completo de todos los pacientes. Solo se guarda lo que se está editando, para reducir el riesgo si se pierde el teléfono.

---

## 7. Modelo de datos (borrador)

```
Usuario (fisioterapeuta)
 └─ Paciente
     ├─ datos fijos: folio (auto), fecha_ingreso, nombre, sexo, fecha_nac (→ edad), celular_whatsapp,
     │     telefono_otro, email, estado_civil, ocupacion, escolaridad,
     │     contacto_emergencia, tel_emergencia, estado(activo/pausa/alta)
     ├─ AntecedenteFamiliar* (parentesco: madre/padre/hermanos/abuelos_pat/abuelos_mat/hijos,
     │     padecimientos[], comentario)
     ├─ AntecedentePaciente* ── Padecimiento (catálogo: categoría → subopción → CIE-10)
     │     tiene(sí/no), estado(controlado/no_controlado/en_tratamiento/no_sabe),
     │     fecha_diagnostico, tratamiento_actual, comentario,
     │     reportado_por(paciente/fisio), es_bandera_roja
     ├─ EventoPrevio* (tipo: fractura/cirugía/hospitalización/accidente, fecha,
     │     ZonaCorporal, descripción, secuelas)
     ├─ Alergia* (tipo: medicamento/alimento/material/otra, detalle)
     ├─ Medicamento* (nombre, dosis, desde)
     ├─ NoPatologicos (1:1, JSON por apartado: opción + texto; dispositivos_apoyo[])
     ├─ Evaluacion* (inicial / reevaluación)
     │     motivo, padecimiento_actual, inspeccion (chips + texto), fotos[],
     │     diagnóstico, objetivos
     │     ├─ RegistroDolor* ── ZonaCorporal (catálogo) ── RegionAnatomica
     │     │     eva(0–10), tipo_dolor[], comportamiento{constante, mecanico, nocturno},
     │     │     agravantes, atenuantes
     │     ├─ MedicionGoniometria* ── MovimientoArticular (catálogo con rango normal)
     │     │     lado(izq/der), valor_activo, valor_pasivo
     │     ├─ MedicionFuerza* ── GrupoMuscular (catálogo por región)
     │     │     lado, grado(0–5, con +/− opcional), comentario
     │     ├─ RegistroSensibilidad* ── Dermatoma (catálogo C2–S2)
     │     │     lado, tipo(superficial/profunda), resultado(normal/hipo/hiper/anestesia/parestesia)
     │     ├─ PruebaEspecial* (catálogo por región, resultado +/−, lado, comentario)
     │     └─ AplicacionEscala* ── Escala (catálogo)
     │           respuestas(JSON), puntaje, interpretación, aplicada_por(fisio/paciente)
     ├─ Cita* (fecha_hora, duración, estado)
     │   └─ Sesion (0..1)
     │         eva_inicio, eva_fin, técnicas[], nota_soap, mediciones opcionales
     ├─ PlanEjercicios* (estado: borrador/en_consulta/liberado/archivado, token, expira)
     │   └─ EjercicioPrescrito* ── Ejercicio (biblioteca)
     │         series, reps, descanso, frecuencia, notas, liberado_individual
     ├─ Mensaje* (canal: whatsapp/email, plantilla, contenido, estado, enviado_en)
     └─ Archivo* (tipo: foto/estudio/consentimiento, url, fecha)

Catálogos (editables en Django Admin):
  RegionAnatomica, ZonaCorporal, MovimientoArticular, GrupoMuscular, Dermatoma,
  CategoriaPadecimiento, Padecimiento, Escala (+ definición JSON), PruebaEspecial,
  Tecnica, Ejercicio, PlantillaMensaje
```

Notas:
- `RegionAnatomica` es la pieza que une todo. La usan el mapa de dolor, la goniometría, las pruebas especiales, los ejercicios y las **sugerencias de escalas**.
- Las respuestas de las escalas van en `JSONField`, porque cada escala tiene una estructura distinta.
- **Auditoría:** las notas clínicas no se borran. Se versionan con `django-simple-history`, porque los expedientes clínicos deben conservarse.

---

## 8. Motor de escalas clínicas

### 8.1 Idea

Programar cada escala a mano no escala. Se define cada una como **datos (JSON)** y un solo motor:
- **Renderiza** el formulario (en Vue) a partir de la definición.
- **Calcula** el puntaje (en el backend, que es la fuente de verdad, y en el frontend para mostrarlo al instante).
- **Interpreta** el resultado con rangos.

### 8.2 Ejemplo de definición

```json
{
  "codigo": "ODI",
  "nombre": "Índice de Discapacidad de Oswestry",
  "regiones": ["lumbar"],
  "tipo": "funcion",
  "autoaplicable": true,
  "tiempo_min": 5,
  "descripcion_corta": "Discapacidad por dolor lumbar",
  "items": [
    {
      "id": "intensidad_dolor",
      "texto": "Intensidad del dolor",
      "tipo": "opcion_unica",
      "opciones": [
        { "valor": 0, "texto": "Puedo soportar el dolor sin analgésicos" },
        { "valor": 1, "texto": "..." },
        { "valor": 5, "texto": "..." }
      ]
    }
  ],
  "puntuacion": {
    "metodo": "porcentaje",
    "formula": "suma / (items_respondidos * 5) * 100"
  },
  "interpretacion": [
    { "min": 0,  "max": 20,  "texto": "Discapacidad mínima" },
    { "min": 21, "max": 40,  "texto": "Discapacidad moderada" },
    { "min": 41, "max": 60,  "texto": "Discapacidad severa" },
    { "min": 61, "max": 80,  "texto": "Incapacidad" },
    { "min": 81, "max": 100, "texto": "Postrado / exageración" }
  ]
}
```

**Ejemplo con una escala que ella ya conoce, el QuickDASH.** Aunque no vaya en la historia, queda en el catálogo para cuando un caso de miembro superior lo pida. Muestra los **módulos opcionales** y las **opciones distintas según el ítem**, que en el papel quedaron mezcladas:

```json
{
  "codigo": "QUICKDASH",
  "nombre": "QuickDASH",
  "regiones": ["hombro", "codo", "muneca", "mano"],
  "tipo": "funcion",
  "autoaplicable": true,
  "tiempo_min": 5,
  "instrucciones": "Marque el número que mejor indica su capacidad durante la semana pasada.",
  "conjuntos_opciones": {
    "dificultad": ["Ninguna dificultad", "Poca dificultad", "Dificultad moderada", "Mucha dificultad", "Incapaz"],
    "interferencia": ["En lo absoluto", "Poco", "Moderadamente", "Bastante", "Muchísimo"],
    "limitacion": ["En lo absoluto", "Poco", "Moderadamente", "Bastante", "Incapaz"],
    "sintoma": ["Ninguno", "Leve", "Moderado", "Grave", "Extremo"],
    "sueno": ["Ninguna dificultad", "Poca dificultad", "Dificultad moderada", "Mucha dificultad", "Tanta dificultad que no puedo dormir"]
  },
  "items": [
    { "id": "q1",  "texto": "Abrir un bote con la tapa apretada", "opciones": "dificultad" },
    { "id": "q2",  "texto": "Quehaceres del hogar pesados (lavar ventanas, trapear…)", "opciones": "dificultad" },
    { "id": "q3",  "texto": "Cargar una bolsa de compra o un maletín", "opciones": "dificultad" },
    { "id": "q4",  "texto": "Lavarse la espalda", "opciones": "dificultad" },
    { "id": "q5",  "texto": "Usar un cuchillo para cortar alimentos", "opciones": "dificultad" },
    { "id": "q6",  "texto": "Actividades recreativas con impacto en brazo, hombro o mano", "opciones": "dificultad" },
    { "id": "q7",  "texto": "¿El problema dificultó sus actividades sociales?", "opciones": "interferencia" },
    { "id": "q8",  "texto": "¿Tuvo que limitar su trabajo u otras actividades diarias?", "opciones": "limitacion" },
    { "id": "q9",  "texto": "Dolor de brazo, hombro o mano", "opciones": "sintoma" },
    { "id": "q10", "texto": "Hormigueo en brazo, hombro o mano", "opciones": "sintoma" },
    { "id": "q11", "texto": "Dificultad para dormir por el dolor", "opciones": "sueno" }
  ],
  "modulos_opcionales": [
    { "id": "trabajo", "titulo": "Trabajo / Ocupación", "pregunta_filtro": "¿Trabaja?", "items": ["t1", "t2", "t3", "t4"] },
    { "id": "deporte_musica", "titulo": "Atletas / Músicos", "pregunta_filtro": "¿Practica deporte o toca un instrumento?", "items": ["d1", "d2", "d3", "d4"] }
  ],
  "puntuacion": {
    "metodo": "personalizado",
    "principal": "((suma / n_respondidos) - 1) * 25   // válido solo si n_respondidos >= 10",
    "modulos": "((suma / 4) - 1) * 25               // requiere los 4 ítems",
    "rango": "0 (sin discapacidad) – 100 (discapacidad máxima)"
  }
}
```

En la app el paciente ve **una pregunta por pantalla con 5 botones grandes**. Los módulos de trabajo y deporte **solo aparecen si contesta que sí** a la pregunta filtro. El puntaje sale al terminar y se compara con la aplicación anterior.

Tipos de ítem soportados: `opcion_unica`, `opcion_multiple`, `slider` (0–10/0–100), `numero`, `si_no`, `texto`. Métodos de puntuación: `suma`, `porcentaje`, `promedio`, `subescalas` (KOOS tiene 5) y `personalizado` (función registrada en el backend para escalas con lógica especial).

### 8.3 Catálogo inicial sugerido por región

| Región | Escalas sugeridas |
|---|---|
| **Rodilla** | KOOS, WOMAC, Lysholm, IKDC subjetivo, Kujala (patelofemoral), Tegner (actividad) |
| **Hombro** | DASH / QuickDASH, SPADI, Constant-Murley, ASES |
| **Codo / muñeca / mano** | DASH / QuickDASH, PRWE (muñeca), Boston (túnel carpiano), PRTEE (epicondilitis) |
| **Cadera** | HOOS, WOMAC, Harris Hip Score, Lequesne |
| **Tobillo / pie** | FAAM, LEFS, AOFAS, Cumberland (inestabilidad) |
| **Lumbar** | Oswestry (ODI), Roland-Morris, STarT Back |
| **Cervical** | NDI (Neck Disability Index) |
| **Miembro inferior general** | LEFS |
| **Dolor (todas)** | EVA, EN (numérica), DN4 (neuropático) |
| **Equilibrio / marcha / adulto mayor** | Berg, Tinetti, Timed Up and Go, Barthel |
| **Fuerza / neuro** | Daniels/MRC, Ashworth modificada |

Prioridad para la v1:
**Decidido.** EVA y Daniels son parte de la exploración y no del catálogo. El catálogo de la v1 lleva **una escala por región**, para que siempre haya una sugerencia:

| Región | Escala v1 |
|---|---|
| Rodilla | KOOS (y Lysholm) |
| Hombro / codo / muñeca / mano | QuickDASH |
| Cadera | HOOS |
| Tobillo / pie y miembro inferior general | LEFS |
| Lumbar | Oswestry |
| Cervical | NDI |
| Equilibrio / adulto mayor | Berg |

El resto de la tabla se agrega después, según lo que ella vaya pidiendo.

### 8.4 Sugerencias según zona (R8)

```
Zonas marcadas en el mapa de dolor ─► RegionAnatomica(s)
     ─► Escalas cuyo campo "regiones" coincide
     ─► Ordenadas por: las que ella usa más > recomendadas > resto
     ─► Mostradas como tarjetas: nombre · para qué sirve · ~minutos · [Aplicar] [Enviar al paciente]
```

Si ella **no sabe qué le duele** al paciente todavía, puede empezar desde el menú de escalas con filtros por síntoma o tipo (dolor, función, equilibrio).

### 8.5 ⚠️ Licencias de escalas

Algunas escalas tienen derechos de autor o requieren permiso para usarse en software (por ejemplo DASH/QuickDASH, que es del Institute for Work & Health, WOMAC y SF-36). Otras son de uso libre (Oswestry en muchas versiones, NDI, LEFS, KOOS/HOOS y Lysholm, entre otras). **Antes de cargar cada escala hay que revisar su licencia** y usar la **versión validada en español**. Mientras sea para uso propio de ella no suele haber problema, pero importa si algún día se comparte o se vende la app.

> **QuickDASH** (ya lo conoce y queda en el catálogo): el IWH lo permite gratis para uso clínico no comercial, pero pide usar el **texto oficial de la traducción al español**. Al cargarlo en la app conviene tomar el texto de la versión oficial en lugar de transcribir su formato. Eso también corrige las opciones de respuesta de los ítems de síntomas y de sueño (ver 3.1).

---

## 9. Mensajería: WhatsApp y correo

### 9.1 Fase 1: un clic, sin costo (recomendada para empezar)

- Botón **"WhatsApp"** en la cita o en el paciente, que abre `https://wa.me/52XXXXXXXXXX?text=<mensaje codificado>`.
  - En el teléfono abre la app de WhatsApp y en la laptop abre WhatsApp Web o la app de escritorio.
  - Ella solo presiona **Enviar**.
- **Plantillas editables** con variables:

| Plantilla | Texto ejemplo |
|---|---|
| Recordatorio | "Hola {nombre}, te recuerdo tu sesión de fisioterapia {dia} a las {hora}. ¿Me confirmas tu asistencia? 🙌" |
| Post-sesión | "Hola {nombre}, ¿cómo sentiste {zona} después de la sesión de hoy? Recuerda {indicacion}." |
| Cuestionario | "Hola {nombre}, antes de tu próxima cita llena este cuestionario (5 min): {enlace}" |
| Avance | "¡{nombre}, mira tu avance! Tu dolor bajó de {eva_ini} a {eva_act} 💪" |
| Alta | "¡Felicidades por tu alta, {nombre}! Aquí está tu plan de ejercicios para casa: {enlace}" |
| Reagendar | "Hola {nombre}, vi que no pudiste venir. ¿Te acomoda {opcion}?" |

- Vista **"Recordatorios de mañana"**: lista de las citas de mañana, cada una con su botón de WhatsApp y un indicador de si ya se envió. Ella manda todos en un minuto.
- **Correo automático** desde el inicio, porque es barato y fácil: confirmación de cita, recordatorio 24 h antes y entrega del plan en PDF.

### 9.2 Fase 2: automático en segundo plano

- **WhatsApp Cloud API (Meta)**, directo o con un proveedor (Twilio, 360dialog).
  - Requisitos: cuenta de **Meta Business** verificada, un **número dedicado** (no puede ser el mismo que usa en la app normal de WhatsApp) y **plantillas aprobadas por Meta** para los mensajes que inicia el negocio.
  - Costo: se cobra **por mensaje o conversación** según la categoría (utilidad, marketing). Para recordatorios es barato, pero no es gratis.
  - El paciente puede **responder** (por ejemplo, "Sí confirmo"). Un webhook en Django marca la cita como confirmada.
- El **worker** (django-q2/Celery) revisa cada hora las citas próximas y envía el recordatorio.
- Registro de cada mensaje: enviado, entregado, leído, fallido.
- **Opt-in:** guardar que el paciente aceptó recibir mensajes. Meta lo exige y es buena práctica.

> **Recomendación:** empezar con `wa.me` y correo automático. Pasar a la API solo si ella de verdad siente la carga de mandar recordatorios uno por uno.

---

## 10. Diseño UX: teléfono y laptop

### 10.1 Navegación

| Teléfono | Laptop |
|---|---|
| **Barra inferior** de 4–5 iconos: Hoy · Pacientes · ➕ · Escalas · Más | **Menú lateral** fijo con todas las secciones |
| Pantallas de una columna, con tarjetas | De dos o tres columnas: lista, detalle y panel lateral |
| Botón flotante "➕" (nuevo paciente, nueva sesión, aplicar escala) | Atajos de teclado (`N` nuevo paciente, `/` buscar) |

### 10.2 Pantallas clave del teléfono (lo que se usa en consulta)

1. **Hoy:** citas del día con botones de llegada, iniciar sesión y WhatsApp.
2. **Sesión rápida:** EVA de inicio con slider, técnicas como chips, nota corta, EVA de cierre y guardar. **Objetivo: menos de 60 segundos.**
3. **Mapa de dolor:** cuerpo a pantalla completa, toque en la zona y slider.
4. **Aplicar escala:** una pregunta por pantalla con botones grandes, para pasarle el teléfono al paciente.
5. **Tarjeta de avance:** pantalla completa para enseñársela al paciente.

### 10.3 Principios

- **Tocar antes que escribir:** chips, sliders y opciones. El texto libre siempre es opcional.
- **Guardado automático** de los borradores, para no perder nada si suena el teléfono.
- **Divulgación progresiva:** primero se ve lo básico y los detalles se expanden.
- **Objetivos táctiles de 44 px o más**, para usarse con guantes o las manos con crema.
- **Modo oscuro** opcional.
- **Indicadores suaves**, sin alarmas rojas por todos lados (pedido explícito para la goniometría).

---

## 11. Seguridad, privacidad y aspectos legales

Esto son **datos de salud**, así que es lo más sensible que maneja la app.

### 11.1 Marco legal en México (revisar con ella o con asesoría)

- **LFPDPPP**: los datos de salud son **datos personales sensibles**. Se requiere un **aviso de privacidad** y el **consentimiento expreso por escrito** del paciente.
- **NOM-004-SSA3-2012** (expediente clínico): contenido mínimo del expediente y **conservación de al menos 5 años**. Por eso las notas no se borran.
- **NOM-024-SSA3-2012** (sistemas de información de registro electrónico para la salud): aplica a sistemas de expediente electrónico. Conviene conocerla aunque al inicio no se busque certificación.

### 11.2 Medidas técnicas

- HTTPS siempre, con HSTS.
- Login con contraseña robusta y **2FA** (TOTP) para la fisioterapeuta.
- Sesión con cookie `httpOnly` + `Secure` + `SameSite`, y protección CSRF.
- **Bloqueo de la app** por inactividad (PIN o biometría con WebAuthn) por si se pierde el teléfono.
- Cifrado en reposo de la base de datos (que lo dé el proveedor) y de los archivos.
- Enlaces públicos del paciente con **tokens largos aleatorios**, que se pueden revocar y que opcionalmente expiran. Muestran **solo** el plan o el cuestionario, nunca el expediente.
- Archivos privados con **URLs firmadas** de corta duración.
- **Respaldos diarios** cifrados, con al menos una prueba de restauración al mes.
- Bitácora de accesos y cambios (`django-simple-history` y logs).
- Nada de datos clínicos en los mensajes de WhatsApp o correo más allá de lo necesario (no mandar diagnósticos).

---

## 12. Roadmap por fases

### Fase 0: Preparación (1 semana)
- [x] Validar este documento con ella (ver las [decisiones tomadas](#14-decisiones-tomadas)).
- [x] **Sistema de diseño** con su paleta (vino, rosa, navy, salvia y beige): `docs/design/DESIGN_SYSTEM.md`.
- [x] Repositorio (monorepo) con backend Django + DRF y frontend Vue 3 + Vuetify + PWA (ver `README.md`).
- [x] Base funcionando de punta a punta: inicio de sesión por cookie con CSRF, pacientes con **folio automático**, edad calculada y número de WhatsApp normalizado, alta rápida, lista con búsqueda y ficha con pestañas.
- [x] Navegación adaptable: barra inferior y botón ➕ en el teléfono, menú lateral en la laptop.
- [x] Vista previa del apartado de **Escalas** (catálogo v1 por región, sin aplicar todavía).
- [x] Datos de demostración: `manage.py seed_demo`.
- [ ] Bocetos de las 5 pantallas clave del teléfono, validados con ella.
- [ ] CI básico (lint y tests en cada push).
- [ ] Docker Compose con Postgres (opcional: hoy en local se usa SQLite y no hay Docker instalado).

### Fase 1: MVP usable en consulta (4–6 semanas)
- [ ] Auth (login y 2FA más adelante).
- [ ] Layout responsivo con barra inferior en el teléfono y menú lateral en la laptop.
- [ ] Pacientes: alta rápida, búsqueda y ficha.
- [ ] Historia clínica con **las secciones de su formato** (4.2): identificación con folio automático, heredofamiliares, patológicos con chips, estado y comentario, alergias, no patológicos con selección rápida, padecimiento actual, inspección y pruebas complementarias.
- [ ] **Mapa de dolor 2D (SVG) + slider EVA** con tipo, localización y comportamiento.
- [ ] Goniometría de **hombro, codo, cadera y rodilla** (sus 4 articulaciones) con sus referencias y comparación entre lados.
- [ ] Fuerza muscular con la escala de Daniels.
- [ ] Dermatomas de C4 a T1 (la tabla mínima de su formato).
- [ ] **Exportar la historia clínica a PDF** con un diseño parecido a su formato, para imprimir o archivar.
- [ ] Sesiones con EVA de inicio y fin, técnicas y nota.
- [ ] Agenda simple (lista y vista semanal).
- [ ] WhatsApp por `wa.me` con plantillas.
- [ ] Instalable como PWA.

**Criterio de salida:** ella hace **una evaluación inicial completa en la app en lugar de su formato en papel**, con pacientes reales, durante una semana.

### Fase 2: Escalas y avance (3–4 semanas)
- [ ] **Apartado de Escalas** independiente de la historia clínica, con el motor genérico (definición JSON, render y cálculo).
- [ ] Las 8 escalas de la v1 (8.3).
- [ ] Dermatomas completos (C2–S2) con mapa visual, y goniometría de muñeca, tobillo y columna.
- [ ] Sugerencias de escalas por región.
- [ ] Menú de escalas independiente.
- [ ] Tablero de avance con gráficas y tarjeta para el paciente.
- [ ] Correo automático (recordatorios y confirmaciones).

### Fase 3: Ejercicios y alta (2–3 semanas)
- [ ] Biblioteca de ejercicios con fotos y videos.
- [ ] Plan por paciente con estados y liberación.
- [ ] "Dar de alta": enlace público y PDF con WhatsApp.
- [ ] Cuestionarios autoaplicados por el paciente vía enlace.

### Fase 4: Pulido "perrón" (continuo)
- [ ] **Modelo 3D** del cuerpo con TresJS.
- [ ] Offline completo con sincronización de borradores.
- [ ] Plantilla de historia clínica configurable.
- [ ] Consentimiento con firma digital.
- [ ] WhatsApp Cloud API automático.
- [ ] Pagos y paquetes, y reportes.

---

## 13. Estructura del repositorio

Monorepo. La estructura real y los comandos están en [`README.md`](README.md).

```
Therapy/
├─ PLAN_PROYECTO.md            ← este documento
├─ README.md                   cómo correrlo
├─ docs/
│  ├─ design/                  DESIGN_SYSTEM.md, inspiracion/ (sus paletas), referencia-estilo/
│  └─ referencias/             su formato de historia clínica (PDF)
├─ backend/
│  ├─ pyproject.toml           dependencias (uv)
│  ├─ config/settings/         base · dev · test · prod
│  └─ apps/
│     ├─ core/                 base de modelos, health, seed_demo
│     ├─ accounts/             usuario propio, login/logout/me/csrf          ✅
│     ├─ patients/             Paciente, folio automático, historial          ✅
│     ├─ catalogs/             Regiones, Zonas, Movimientos, Músculos, Dermatomas, Padecimientos, Técnicas
│     ├─ clinical/             Historia clínica: antecedentes, Evaluación, Dolor, Goniometría, Fuerza, Sensibilidad, Pruebas
│     ├─ scales/               Escala, AplicacionEscala, motor de puntuación (definitions/*.json)
│     ├─ appointments/         Cita, Sesión (no se llama "sessions" para no chocar con django.contrib.sessions)
│     ├─ exercises/            Biblioteca, Plan, enlaces públicos
│     └─ messaging/            Plantillas, Mensajes, envío de correo/WhatsApp
└─ frontend/
   ├─ vite.config.ts           PWA, proxy /api → :8010, puerto 5180
   ├─ public/logo.svg          fuente de los íconos PWA
   └─ src/
      ├─ api/                  client.ts (CSRF + cookie), types.ts, patients.ts (Vue Query)
      ├─ layouts/AppShell.vue  barra inferior / menú lateral
      ├─ views/                Login, Hoy, Pacientes, PacienteDetalle, Agenda, Escalas, Ajustes
      ├─ components/           BrandMark, PatientQuickCreate (+ por venir: body-map/, scales/, goniometry/, neuro/, history/, charts/)
      ├─ composables/          useWhatsApp, useGreeting (+ useOfflineDraft…)
      ├─ data/                 scalesCatalog.ts (vista previa hasta la fase 2)
      ├─ stores/               Pinia (auth)
      ├─ theme/tokens.ts       fuente única de color
      └─ styles/main.css       tipografía, radios, sombras
```

---

## 14. Decisiones tomadas

> **2026-11-10.** Ella revisó el resumen y pidió que yo eligiera la mejor opción en todo, **excepto en las escalas**: el QuickDASH **no va en la historia clínica**, y las escalas viven en un **apartado propio** que se usa según el caso. Todas las decisiones se pueden cambiar cuando ella use la app.

**Flujo de trabajo**
1. **Una sola fisioterapeuta.** Los modelos quedan ligados a `Usuario` por si algún día hay más.
2. **Guardado automático de borradores** desde la fase 1 por si falla la señal. El modo offline completo queda para la fase 4.
3. **Citas de 50 minutos** por defecto, configurables en ajustes.
4. **Aviso de reevaluación** cada 6 sesiones o cada 4 semanas, lo que pase primero. Es configurable.
5. ✅ La plantilla de la historia clínica se basa en su formato (ver 3.1).

**Clínico**
6. **Escalas:** van en un apartado propio y **ninguna va fija en la historia clínica**. El catálogo de la v1 lleva una escala por región (ver 8.3).
7. **Se agregan** embarazo, marcapasos/implantes, osteoporosis y anticoagulantes a sus 13 categorías, con aviso de precaución.
8. **Técnicas:** una lista por defecto de chips editables (terapia manual, punción seca, ultrasonido, TENS, láser, vendaje neuromuscular, ejercicio terapéutico, crio/termoterapia, masoterapia, estiramientos).
9. **Pruebas especiales:** un catálogo por defecto filtrado por región, que ella puede ampliar.
10. **Goniometría:** quedan sus valores. Muñeca, tobillo y columna se agregan, pero **solo aparecen si ella las abre**.
11. **EVA de 0 a 10 en números enteros.**

**Sobre su formato**
12. Cada movimiento lleva **lado derecho e izquierdo**. El valor **activo es obligatorio** y el **pasivo es opcional**.
13. **Daniels** con la redacción clásica (ver 4.5.1). Los grados +/− se pueden activar en ajustes y vienen apagados.
14. **Sensibilidad:** Normal · Hipoestesia · Hiperestesia · Anestesia · Parestesia, con un botón de "todo normal". Miotomas y reflejos quedan para la fase 2.
15. Los dos teléfonos se vuelven **Celular (WhatsApp)** y **Otro teléfono**.
16. **Sí al prellenado por el paciente:** recibe un enlace para llenar sus datos y antecedentes antes de la primera cita, y ella lo revisa antes de guardarlo. Entra en la fase 3, junto con las vistas públicas.

**Ejercicios y alta**
17. Se pueden **liberar ejercicios sueltos** antes del alta. El plan completo solo se libera al dar de alta.
18. **Biblioteca propia:** ella sube fotos o videos desde su teléfono con un texto corto. Se va llenando conforme la usa.
19. El plan liberado **no caduca**, pero ella **puede revocar** el enlace.

**Mensajes**
20. Lista de **recordatorios de mañana** (un día antes). El recordatorio del mismo día es opcional.
21. Se recomienda un **número de trabajo con WhatsApp Business**, que es gratis y separa lo personal.
22. **WhatsApp es el canal principal.** El correo es opcional: si el paciente tiene correo, se usa para las confirmaciones y para mandar el PDF.

**Negocio**
23. **Pagos:** un registro simple de pago por sesión y paquetes queda para la fase 4. No entra en el MVP.
24. **La app es solo para ella** (un solo consultorio). Si algún día se comparte, hay que revisar las licencias de las escalas (8.5).

---

## 15. Riesgos y decisiones técnicas

| Riesgo / decisión | Impacto | Mitigación |
|---|---|---|
| Hacer la app demasiado grande antes de que ella la use | Alto | MVP mínimo en la fase 1 y probarlo en consulta real antes de seguir |
| Modelo 3D segmentado difícil de conseguir | Medio | Empezar en 2D con el mismo catálogo de zonas y pasar a 3D después |
| Licencias de escalas | Medio | Revisar cada una antes de cargarla y usar versiones validadas en español |
| Costo y burocracia de la WhatsApp API | Bajo-medio | Empezar con `wa.me` |
| Pérdida de datos clínicos | **Muy alto** | Respaldos diarios automáticos y probados |
| Teléfono perdido | Alto | Bloqueo por PIN, nada de expedientes completos en caché y sesiones que se pueden revocar |
| Cumplimiento legal | Medio | Aviso de privacidad y consentimiento desde la fase 1 |

**Decisiones técnicas (tomadas):**
- [x] Backend: **Django + DRF**
- [x] UI: **Vuetify 3**
- [x] Hosting: **Railway** (Django + Postgres administrado) para empezar. Se puede migrar a un VPS después
- [x] Auth: **cookie de sesión** (httpOnly) con 2FA
- [x] Escalas de la v1: una por región, en un apartado propio (8.3)
- [x] Plantilla de historia clínica: basada en su formato (3.1 y 4.2), sin QuickDASH

---

*Siguiente paso: la fase 0. Hacer los bocetos de las 5 pantallas del teléfono y crear el repositorio con Django + Vue + PWA.*
