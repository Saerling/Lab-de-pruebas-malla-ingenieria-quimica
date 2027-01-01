# MallaIQ — Sistema visual "Minimal Apple / Mochy" (v7.0)

Neutros puros, vidrio translúcido, cápsulas y transiciones suaves con curva iOS. Inspirado en la estética de Mochy Music (solo el lenguaje visual; su código es GPL-3 y no se copió).

## Tokens (bloque v7.0 al final del CSS)
- **Fondo:** `#000` de noche, `#f5f5f7` de día. Arriba hay un brillo de dos colores, verde a la izquierda y naranja a la derecha (como HomeTopGlow de Mochy).
- **Superficies:** blancas translúcidas (6–10% de noche, 78% de día), con `backdrop-filter: blur(16–40px) saturate(1.5–1.8)` y un filete de 1px.
- **Texto:** `#f5f5f7` / `#a1a1a6` de noche, `#1d1d1f` / `#6e6e73` de día (neutros de Apple).
- **Acento:** verde de marca `--primary`. Ámbar para parcial, rojo para reprobada, verde suave para aprobada.
- **Radios:** 999px en botones, chips, pestañas y badges; 16px en materias; 20px en paneles; 24px en modales.

## Tipografía
Inter (con -apple-system y SF Pro en Apple), `letter-spacing: -0.011em`, cifras tabulares. Los títulos van en peso 700 con `-0.03em`.

## Componentes
- **Pestañas:** control segmentado de vidrio en cápsula. El indicador blanco o negro se desliza con `--ease-ios`, y la barra se queda pegada al hacer scroll.
- **Encabezados de semestre y agrupación:** texto suave sin fondo, más un punto de color por componente.
- **Materias:** al pasar el mouse suben 2px; al presionar bajan a escala 0.97; al aprobar, rebote con `--ease-bounce`.

## Movimiento
- `--ease-ios: cubic-bezier(0.32, 0.72, 0, 1)`, duraciones de 0.25–0.5s.
- **Vista:** fundido, escala 0.985 y desenfoque de 6px. **Modal:** sube como una hoja. **Tema:** View Transitions.
- Todo se desactiva con `prefers-reduced-motion`.

## v8 · Movimiento con los valores de Mochy
Se leyeron los parámetros de animación de Mochy Music (github.com/realidkroo/Mochy-Music) y se reescribieron en CSS; no se copió código (es Kotlin y GPL-3).
- **Curvas:** `--ease-emph: cubic-bezier(0.2, 0, 0, 1)` (principal) y `--ease-menu: cubic-bezier(0.57, 0.53, 0, 1)` a 440 ms (menús y hojas).
- **Resortes** (como `linear()`): `--spring-smooth` (amortiguación 0.8, rigidez 500), `--spring-bounce` (0.55 / 380) y `--spring-snap` (0.54 / 720).
- **Presión:** botones a escala 0.94 y materias a 0.96, bajan en 110 ms y vuelven con resorte.
- **Modales:** entran y salen; en celular son hojas que suben desde abajo.
- **Malla:** los semestres entran escalonados (32 ms) solo al abrir la pestaña; ya no se re-animan en cada clic.
- **Estados:** "disponible" va en contorno verde y "aprobada" rellena.
- **Avisos flotantes:** fondo casi opaco; el de comentarios es una cápsula fija abajo a la derecha.

## v9 · Azul, requisitos por color y varias carreras
- **Acento:** azul (`#6ea8ff` de noche, `#2f6fed` de día); brillo superior azul y violeta. Verde solo para "aprobada".
- **Requisitos:** ya no hay líneas permanentes. Al pasar el cursor, o con ⋮ → Ver requisitos, la materia se enfoca: sus requisitos en morado (`--req`), lo que abre en azul, lo demás atenuado, y solo esas líneas.
- **Emergentes:** `--glass` casi opaco (90%) con desenfoque en menús, avisos y modales.
- **Ventanas:** cupos hasta 1040 px con los grupos en rejilla; reseñas y libre elección 720 px; en celular, hoja inferior.
- **Carreras:** `PROG` define la carrera activa; las que no son Química guardan su estado con prefijo `<id>:`.

## v10 · Planificar
- Botón **Planificar** en la barra de la malla: cada materia se arrastra a otro semestre (ratón de inmediato; en táctil, tras mantener presionado 320 ms para no bloquear el desplazamiento) o se mueve con ‹ ›.
- Hasta 14 semestres; siempre hay uno vacío al final para soltar. Créditos por semestre en el encabezado (ámbar si pasa de 21).
- Avisos no bloqueantes con **Deshacer**: prerrequisito después o en el mismo semestre, y requisitos de créditos (108, 53, 60). Las materias con problema quedan con borde rojo.
- Se guarda por carrera en `malla_iq_plan_v1` / `malla_iq_plan_on`; al salir se ve la malla oficial.

## v11 · Thinking orbs
Indicadores de carga de [thinking-orbs](https://github.com/Jakubantalik/thinking-orbs) (MIT, Jakub Antalik). Se incrusta solo su motor de canvas 2D (~14 KB, sin React) y un elemento propio `<thinking-orb state size="64|20">`.
- `searching` 64: consultas al SIA (cupos, horario, libre elección). `weaving` 64: cargar reseñas.
- `solving` 20: revisión de una reseña. `composing` 20: enviar comentario. `connecting` 20: servidor dormido. `working` 20: lista de libre elección. `shaping` 20: aviso de carrera en construcción.
- Un solo `requestAnimationFrame` para todos; se pausan fuera de pantalla o con la pestaña oculta; cuadro fijo con "reducir movimiento"; siguen el modo día/noche.
- **Variación:** cada lugar tiene varios estados posibles (`state="searching connecting working"`) y cada espera elige uno distinto al anterior; si el mismo aviso se repinta en menos de 2,5 s (contadores) conserva el que tenía.

## v13 · Portada, NumberFlow y barra de lectura
- **Portada** (`#landing`): en la primera visita se elige carrera; tarjetas con créditos por semestre en barras, materias y estado. La cápsula de carrera la vuelve a abrir (con ✕ / Escape). Quien ya tenía avance en Química entra directo.
- **NumberFlow** (MIT, Maxwell Barvian): créditos aprobados, % completado, PAPA y créditos de la calculadora ruedan al cambiar (`nfSet`).
- **rough-notation** (MIT): resaltado a mano de «estudias» en la portada.
- **Barra de lectura** arriba (CSS `animation-timeline: scroll()`, con respaldo JS para Safari), idea de Magic UI Scroll Progress.

## v14 · Más piezas de las librerías
- **Buscador dinámico** (Motion Primitives, Toolbar Dynamic): la lupa de la barra se abre en un campo; resalta las coincidencias, atenúa el resto, salta a la primera; Enter recorre, Escape cierra, tecla `/` lo abre.
- **KPIs** (blocks.so): materias aprobadas, disponibles ahora, créditos disciplinares y PAPA, con NumberFlow.
- **Tablas** (coss ui): encabezado fijo con vidrio, mayúsculas pequeñas, filas que se resaltan.
- **Text Shimmer** en los textos de carga, **Border Beam** en la carrera actual de la portada y **Text Effect** (palabra por palabra) en el subtítulo de la portada.

## v17 · Andén web
Capa al final de `index.html` (`#anden-web` y `#anden-web-js`); la app (`html[data-app]`) no la usa.
- Color: Noche negro puro, Día crema, Automático según el equipo. Nord y los demás colores son opcionales.
- Letra: títulos en Instrument Serif, lo demás en Geist. Sin mayúsculas espaciadas ni emojis como íconos.
- Tocar aprueba; mantener presionado o clic derecho muestra qué necesita y qué abre, con sus líneas solo ahí.
- Lo secundario vive en Ajustes. En celular la barra va abajo y la lupa aparte.
- El cambio de tema nace del toque. Si cambia el equipo, sin onda: una transición de vista empezada en ese aviso congelaba Chrome.
- Pruebas y capturas: `.github/workflows/capturas.yml`, imágenes en la rama `capturas`.

## v18 · Luz verde, signo y portada (23 dic)
Misma capa, con el diseño aprobado para todas las apps. Si algo de arriba lo contradice, manda esta sección.
- Color: «Luz verde» es el color de siempre (`#04140e`, `#0c7d52`, `#cdf08a`): lo aprobado, la barra de avance y las clases llevan la luz; lo demás es tinta. «Blanco y negro», Nord y los otros siguen en Ajustes.
- Signo: un lado del hexágono, seis veces. En reposo cortado; al aprobar se cierra, abre los ojos y lo dice. No gira ni late solo.
- Portada: solo al abrir (una vez por sesión y con carrera elegida). Se va deslizando, con la rueda, tocando o con el teclado.
- Letra: Instrument Serif en títulos, planes y cifras; Geist en filas; Geist Mono 12 en mayúsculas solo en etiquetas.
- Qué abre qué: lo corto crece desde donde tocaste; lo largo llena la pantalla del celular. Nada sube desde abajo.
- Barra del celular: solo la elegida lleva su nombre.
- Consumo: sin motor de orbes (los puntos en órbita son CSS), Inter solo se baja si la eliges, la medición de visitas espera a que la página esté quieta y nada queda en bucle. Se mide con `.github/workflows/consumo.yml`.
- Las letras van en `fuentes/` (Geist, Geist Mono e Instrument Serif, licencia OFL), recortadas al español: 55 KB y ninguna petición a Google.
- Se edita `fuente/index.html`; `node pruebas/armar.cjs` lo comprime en `index.html`, que es lo publicado.

## v19 · Todo sobre la luz (24 dic)
La luz verde de la portada va detrás de toda la página y se queda quieta; lo que se mueve es el contenido. Si algo de arriba lo contradice, manda esta sección.
- Fondo: `--fa` (hondo), `--fb` y `--fc` (la luz) y `--fz` (cuánto se ve detrás del texto). Los demás colores salen de esos cuatro. Es una sola capa fija, sin animación.
- Noche y Día: los dos llevan letra clara. Noche es `#04140e` y Día un verde más abierto, `#0a3a29`. El modo guardado está en `data-modo`; `data-theme` queda siempre en `dark` en la web (en la app sigue siendo el modo).
- Otros colores: `luces()` arma la luz de cada paleta y la baja hasta que la letra más tenue dé 4,5 sobre el punto más encendido.
- Reprobada va sobre vino, para que no se pierda en el verde.
- Personalizar › Fondo › «Luz» es el de siempre; los otros fondos siguen ahí.
- Portada: al entrar, la cifra sube, la luz baja en su sitio y aparece la malla.
- `pruebas/extra.mjs` mide toda la letra de cada pestaña, de noche y de día.

## v20 · Lo de una materia sube desde abajo (27 dic)
Pedido de Juan sobre la 0.1.125. Si algo de arriba lo contradice («nada sube desde abajo»), manda esta sección.
- **Hoja:** lo que se abre de una materia (cupos y grupos, reseñas, elegir la libre y sus conexiones) sube desde abajo, de borde a borde, con asa y esquinas de 28 arriba. Se baja con el dedo, tocando fuera, con la ✕ o con Escape. En computador sigue siendo una ventana al centro.
- En la página, las ventanas con `data-hoja` toman la clase `hoja` en celular y dentro de la app (`#hojas` y `#hojas-js`, compartidos). Cuando llega lo que se consultaba, la hoja crece desde donde estaba.
- **Cupos en Libre:** columna al lado de los créditos. El catálogo del SIA no los trae: se piden materia por materia, de a una consulta y solo por las que están a la vista, y se guardan 30 minutos (`libre_cupos_v1`, fuera del respaldo). Verde si hay, rojo si es 0, «···» consultando y «—» si está sin programar, no tiene grupos o el SIA no dio el dato.
- **Recorrido (app):** elegir A o B solo la marca; el paso lo pasa «Siguiente».

## v21 · Cambiar de carrera en una hoja y la lupa que se estira (27 dic)
Las dos formas las escogió Juan entre tres de cada una. Si algo de arriba lo contradice, manda esta sección.
- **Cambiar de carrera:** el nombre, Ajustes, Info y la búsqueda abren la misma hoja con las nueve. La que tocas se llena de luz desde tu dedo, la malla vieja sale por la izquierda, el nombre rueda en su sitio y la nueva entra por la derecha. La portada grande queda solo para la primera visita.
- **Doble titulación:** en la misma hoja. Primero la principal (ya viene la tuya), luego la segunda con cuántas materias comparten, y antes de entrar «Tu camino» con sus cifras y sus seis pasos (`PROG.dtCamino` da los datos y `PROG.dtPasos` los dibuja).
- **Buscar:** la lupa se alarga en su sitio hasta ser el campo y los resultados crecen desde ahí: hacia arriba en celular, hacia abajo en computador. Con el teclado abierto, el campo queda encima. La equis primero borra y luego cierra. Ctrl K, flechas, Enter y Escape siguen igual.
- La app dibuja las dos con lo que le da la página (`carreras`, `camino` y `buscar` en el puente).
- Se prueba con `pruebas/elegir.mjs`.

## v22 · Papel (31 dic)

«Ya no me gusta la luz de fondo en todo, está bien solo al abrir.» Reemplaza a v19 (la luz detrás de todo).

- **Fondo**: papel con puntos cada 15 px, de día y de noche. La luz verde queda en la portada, que al entrar se encoge hasta caber en el ícono. Quien la quiera detrás la tiene en Personalizar › Fondo › Luz.
- **Color**: verde solo en lo encendido (aprobado, hoy, avance); la tinta en lo que se pulsa. Cada color de Personalizar cambia `--verde`, `--ac` y la luz de la portada, y tiñe apenas el papel (`luces()`).
- **`data-theme`** es ahora el modo (claro u oscuro). El CSS propio gana a los tokens.
- **Malla**: la carrera en pequeño (una rayita por materia; tocar un semestre lleva a él), la leyenda filtra, y «···» guarda reiniciar, dónde ver las conexiones y el recorrido.
- **En computador** la malla ocupa todo el ancho. Cupos, Personalizar, Ajustes, conexiones y reseñas se abren al lado sin taparla (desde 1024 px); el borde se arrastra y el doble clic lo devuelve.
- **Promedio** con su regla de 0 a 5, **Programa** con lo aprobado marcado, **Libre** con créditos y cupos en columnas, **Horario** con la semana entera en el celular.
