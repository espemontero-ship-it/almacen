# Almacén — hoja de proyecto

Este documento es la fuente de verdad del proyecto: qué es, qué se ha decidido y por qué, y qué queda pendiente. Cada decisión nueva de producto, alcance o diseño se apunta aquí con fecha, en el Registro de decisiones del final.

## Regla de trabajo

Las normas para trabajar con ella están en `CLAUDE.md`, en esta misma carpeta (7 normas, 2026-11-15). Sustituyen a las que había aquí.

## Qué es y para quién

App para el almacén de la asociación. Hay más de 150 cajas y miles de items.

La usan **varias personas a la vez**, **desde el móvil**, **dentro del almacén**, donde hay señal.

## Lo que hace

- **Cajas** nombradas con letra + número (P01, C12…). La letra dice qué tipo de cosas contiene:
  - **P** props
  - **C** cocina
  - **O** oficina
  - **M** matress
  - **L** lighting
  - **D** drawer (cajones)
  - **A** zonas del almacén ("Area 14" y A14 son lo mismo)
  - **U** uniformes
  - **R** rental (alquiler). U y R se unificarán más adelante; de momento se cargan tal cual.
- Las cajas **pueden llevar un nombre o no**, además del código (por ejemplo, P14 "latex weapons").
- También hay **sitios que no son cajas**, y la app los admite: casas (Espe House…) y sitios con nombre propio (MK1, Safety, "Lost- para buscar"…).
- **Etiquetas**: cada artículo puede llevar varias (Props, rentals, Uniforms, Electrical…), como en la hoja actual.
- **Ver una caja**: cada item con su cantidad, foto, estado (bueno / roto) y comentarios.
- **Buscar un item**: el total que hay sumando todas las cajas y, debajo, en qué cajas está y cuántos hay en cada una.
- **Ficha del artículo**: arriba la foto, el nombre (editable con doble clic), las etiquetas, "26 en total · U3, U5" y las rotas si las hay; en la ropa, botones de talla que filtran las cajas; debajo, cada caja en una tarjeta como las del inicio (código, nombre de la caja, talla, cantidad, rotas y comentario), que lleva a la caja.
- **Sugerencias al escribir**: desde la segunda letra salen debajo del buscador todos los artículos, etiquetas y cajas que coinciden. Al tocar una sugerencia se va directo a ella.
- **Inicio** (móvil y ordenador, el mismo diseño): arriba, una sola barra con Almacén (vuelve al inicio), el buscador, Historial, + Crear caja, Personas, Salir y ES / EN. Debajo, filtros de etiqueta, estado y "Con foto", y el botón Cuadrícula / Lista. Cuadrícula: tarjetas pequeñas con foto, nombre, etiquetas, tallas, total y cajas; el estado solo sale si hay algo roto; al pulsar una tarjeta se abre la ficha. Lista: tabla compacta (Artículo · Total · Cajas · Estado · Etiquetas) con desplegable por caja.
- **Búsqueda** (móvil y ordenador): los resultados salen con las mismas tarjetas y el mismo botón Cuadrícula / Lista que el inicio. En el móvil, las tarjetas van dos por fila y la Lista no enseña Estado ni Etiquetas, que no caben; los filtros van tras un botón "Filtros" (dice cuántos hay puestos) en la misma fila que Cuadrícula / Lista.
- **Resto de pantallas en el ordenador** (ficha, caja, historial, Personas, Crear caja, Entrar, Recuperar contraseña e invitación): la misma barra de arriba, la letra y los botones más pequeños y el contenido alineado a la izquierda, como el inicio.
- **Cabecera del móvil** (todas las pantallas): "Almacén" (vuelve al inicio) y el botón "Menú", que despliega Artículos (el inicio), Cajas, Inventario (administración), Historial, Usuarios (administración), Salir o Entrar y ES / EN (el mismo orden que la barra del ordenador); debajo, el buscador. Filas de 44 de alto, mismos márgenes y separaciones.
- **Editar el nombre** (quien edita): doble clic (o doble toque) sobre el nombre de un artículo en cualquier pantalla. Se escribe sobre el propio texto; debajo aparecen sus sinónimos, que solo se ven mientras se edita. Se edita el nombre del idioma que se está viendo; los sinónimos son una sola lista para los dos idiomas. Cada uno se guarda al salir de él; Enter guarda y cierra; Esc cancela. Queda en el historial y el buscador encuentra el nombre nuevo.
- **Dos idiomas**: botón ES / EN arriba; cada móvil recuerda el suyo. Cambian las pantallas, los nombres de los artículos y las etiquetas. El buscador encuentra en los dos idiomas a la vez.
- **Entrar**: cada persona con su usuario (o su correo) y contraseña. Arriba, "Entrar"; con sesión, "Usuarios" (solo administración) y "Salir". Menú de arriba en el ordenador: Artículos (el inicio) · Cajas · Inventario · Historial · Usuarios · Salir o Entrar, y después ES / EN; ya no hay "+ Crear caja" (está en el inicio como "Añadir caja"). Ver y buscar sigue abierto sin entrar.
- **Recuperar contraseña**: "¿Has olvidado tu contraseña?" → correo → enlace de 2 horas para elegir una nueva. Los correos salen por Gmail con SMTP_USER y SMTP_APP_PASSWORD (contraseña de aplicación de esa misma cuenta, que necesita la verificación en dos pasos activada).
- **Usuarios** (antes "Personas"; solo administración; la dirección sigue siendo /personas): lista del equipo con su acceso; invitar (nombre, usuario, correo, acceso: administración, edición o solo consulta) da un enlace de 7 días y lo manda por correo; "Nueva contraseña" da un enlace para mandárselo a mano.
- **Editar las cajas** (quien entra con acceso de edición o administración): arriba, en una sola línea, el código, el selector de llenado, "Revisada el … por …" o "Sin revisar", el recuento, "Añadir artículo", "Hacer inventario", Cuadrícula / Lista y el ✕ para borrar la caja. La Lista tiene el formato de la Lista del inicio (misma tabla, foto pequeña, nombre con doble clic, mismas letras y alto de fila), en dos columnas en el ordenador (un artículo a la izquierda y el siguiente a la derecha) y en una en el móvil; columnas Artículo · Total (− número +) · Rotas (− número +) · Comentario (casilla, sin texto de ayuda) · ✕. Los − +, el número y el ✕ van sin recuadro; la foto y el comentario, con él. La Cuadrícula tiene las tarjetas del inicio, con Cant. / Rotas / comentario a la misma altura en todas y el ✕ en un cuadrito montado sobre la esquina de arriba a la derecha de la tarjeta (fuera de la foto). En el móvil también hay Cuadrícula / Lista (iconos ▦ ☰). El ✕ de un artículo pide confirmación antes de quitarlo. "Añadir artículo" abre el catálogo entero (buscar, filtrar por etiqueta, Cuadrícula o Lista; cantidad y talla si es ropa) o crea uno nuevo (nombre en español e inglés, "Proponer con IA", sinónimos, etiquetas, si es ropa y su talla), en la caja o solo en el catálogo. Bajar la cantidad a 0 lo manda a la papelera.
- **Inventario de una caja** (quien edita): "Hacer inventario" en la caja. Mientras dura, en la línea de arriba pone "Quedan X de Y" en lugar del recuento y "Caja revisada"; debajo, la leyenda "Haz click para marcarlo como revisado o pulsa Caja revisada si la caja está correcta". Tocar un artículo fuera de la foto, los − +, el comentario y el ✕ lo marca: baja a "Revisados (n)" al final; tocarlo otra vez lo desmarca. Si no tiene foto, al marcarlo sale "Falta foto · cámara · Saltar". Es compartido: lo marcado se guarda en la base de datos al momento, cualquiera que abra la caja (en cualquier aparato) la ve en inventario con lo mismo marcado, la pantalla se actualiza sola cada 5 segundos (solo con la pantalla a la vista), en "Revisados" sale quién marcó cada artículo ("✓ Ana") y arriba "Ana también está revisando esta caja" mientras otra persona la tiene abierta en inventario. Si dos tocan el mismo artículo, vale el último toque. Con un inventario abierto que incluye la caja y aún no la tiene revisada, la caja entra sola en modo inventario. "Caja revisada" termina para todos (sin preguntar si hay alguien dentro); si quedan artículos sin marcar pregunta "Quedan N sin comprobar" con "Están bien" (los da por buenos), "Quitarlos" y "Volver". Al terminar se apunta la revisión (quién y cuándo, también en el historial) y sale "Caja revisada. Gracias."; si la caja está en algún inventario abierto, vuelve sola a la lista del inventario.
- **Inventario** (pantalla y enlace solo para administración; el enlace va junto a Historial y Cajas en la barra del ordenador y en el Menú del móvil): sin inventario abierto, "Abrir inventario" con tres formas (General: todas las cajas · Por tipo de caja, con casillas · Cajas individuales, con casillas), cada opción con su volumen ("48 cajas · 286 artículos · 1.552 unidades"; en cada caja suelta, artículos y unidades), encima de "Abrir" el total de lo elegido ("Vas a inventariar: …") y "Abrir"; debajo, "Inventarios anteriores", y cada uno abre su resumen (revisadas con quién y cuándo, y las que quedaron sin revisar). Puede haber varios abiertos a la vez (uno debajo de otro, el más reciente arriba). Cada uno abierto: qué es y quién lo abrió, "32 de 171 revisadas", las revisadas con quién y cuándo (cada una lleva a su caja) y "Cerrar inventario", que pregunta cuántas quedan sin revisar y lleva al resumen. Mientras está abierto, sus cajas entran solas en modo inventario; al cerrarlo dejan de estarlo. Una caja creada con un inventario abierto no entra en él. Abrir y cerrar no se apuntan en el Historial.
- **Borrar una caja** (edición y administración): con el ✕ de la caja o el de su fila en Cajas, tras "¿Borrar la caja … y todo lo que tiene?". Desaparece de Cajas, del inicio y de las búsquedas. Las cajas borradas se guardan para siempre: salen en la pantalla "Cajas borradas" (botón pequeño al final de la fila de filtros de Cajas, solo edición y administración): una tabla como la de Cajas con Caja · Artículos · Unidades · Borrada el · Por · Recuperar, títulos que ordenan y la más reciente arriba (la devuelve con todo lo que tenía); en el Historial sigue también "Caja borrada" con "Recuperar". Se puede crear una caja con el código de una borrada: la borrada pasa a llamarse "borrada<código>-<día><mes>" (el día en que se borró, p. ej. "borradaL19-13dic"; si ya existe, "-2"), queda en su historial y se recupera con ese código. Su número cuenta como libre al crear caja.
- **Cambiar código** (quien edita): lápiz ✎ justo después del nombre de la caja, en el título. Abre lo mismo que "Crear caja" (tipo, número con el siguiente libre, números libres y el código en grande) con "Guardar" y "Cancelar". No deja poner el código de otra caja; si es el de una borrada, esa cambia de nombre como al crear. Queda en el historial ("Código cambiado: borradaL19-13dic → L27").
- **Fotos**: una por artículo. Quien edita tiene el botón de cámara en la esquina de abajo a la derecha de cada foto (caja, inicio, búsqueda, ficha y catálogo; en las listas no): abre la cámara (o la galería), la app reduce la foto (lado máximo 1200 px, JPEG) y la sube a Cloudflare R2. Al tocar una foto se ve en grande. Miniatura en la tabla del inicio, y foto en la ficha y en la caja.
- **Llenado de la caja**: junto al título de cada caja, un selector que muestra lo marcado (Vacía · A medias · Llena); se guarda al elegir y queda en el historial. Las cajas sin marcar se marcaron como "Llena" (2026-11-15) y una caja sin valor sale como "Llena". Quien solo consulta ve la palabra. Sale también en las sugerencias del buscador ("P14 latex weapons · a medias").
- **Cajas** (barra de arriba y Menú del móvil, junto a Historial): todas las cajas en una lista por código; cada una lleva a la caja. Quien edita tiene en cada fila el selector de llenado y el ✕ para borrar la caja; quien solo consulta ve el llenado como texto. En gris, "Revisada el 15 nov" si la caja se ha revisado alguna vez (lo ve todo el mundo). Es una tabla con títulos que ordenan al tocarlos: Caja · Artículos · Unidades (sin lo quitado) · Revisada · Llenado (en el móvil, la fecha de revisión va bajo el nombre). Filtros arriba, con el estilo de los del inicio: Tipo de caja (Todos, P · Props… y Otros sitios), "Sin revisar desde" con calendario (las que no se han revisado desde ese día, incluidas las que nunca) y la casilla "Sin revisar" (solo las que nunca); se combinan, y al lado sale cuántas cajas quedan.
- **Inicio, quien edita**: junto a "744 artículos", "Añadir artículo" (el mismo formulario de la caja con un selector "Caja" arriba; al añadir dice "Añadido a C1." y sigue abierto) y "Añadir caja" (lleva a Crear caja).
- **Abrir una caja desde su código**: en el inicio y la búsqueda (Cuadrícula: "1 en total · C1"; Lista: columna Cajas) y en la ficha del artículo ("21 en total · L1, L2…"), cada código lleva a su caja (con subrayado gris suave); el resto de la tarjeta sigue abriendo el artículo.
- **Ordenar por los títulos**: en la Lista del inicio y la búsqueda, en la Lista de la caja y en Cajas, tocar un título ordena de menor a mayor (▲) y otra vez al revés (▼); lo vacío va al final; al entrar, el orden de siempre.
- **Crear caja** (desde "Añadir caja" en el inicio, quien edita): tipo de caja, número propuesto (el siguiente libre) y nombre opcional.
- **Historial** (lo ve todo el mundo): cada cambio queda apuntado con quién, cuándo y qué (cantidades, rotas, comentarios, añadir, quitar, recuperar, artículo nuevo, caja nueva, caja revisada, caja borrada y recuperada, fotos, nombres y sinónimos). Botón "Historial" en el inicio con todos los cambios; "Historial de esta caja" al final de cada caja. El enlace "Historial de este artículo" se quitó. Empieza a contar desde el 2026-11-14.
- **Papelera** (quien edita): al final de cada caja, "Quitado de esta caja (últimos 30 días)", con botón Recuperar que lo devuelve tal como estaba.
- **Ropa con tallas**: cada prenda es un solo artículo, con la cantidad de cada talla. Al buscarla, las tallas salen como botones con su total (S 9 · M 19…); al tocar uno salen las cajas de esa talla. XXL = 2XL, XXXL = 3XL; W es mujer y M hombre.
- **Crear y editar** desde la app: cajas, items, cantidades, estado, comentarios y fotos hechas con el móvil. Se empieza solo con ver.
- **Permisos por persona**: administración (gestiona usuarios), edición (crea y edita) y solo consulta.
- **Historial de cambios**: quién cambió qué y cuándo.
- **Papelera**: lo borrado se puede recuperar durante un tiempo.

## Inventario: resumen de todo

**Para qué sirve.** Abrir cada caja, comprobar lo que hay, añadir lo que falta en la app y quitar lo que ya no está, de forma rápida y entre varias personas a la vez.

**Quién puede hacer qué**
- **Administración:** abre y cierra inventarios (pantalla "Inventario"), revisa cajas y borra cajas.
- **Edición:** revisa cajas (también sueltas, con "Hacer inventario") y borra cajas.
- **Solo consulta:** ve "Revisada el … por …" o "Sin revisar" junto al título de cada caja y "Revisada el …" en Cajas; no revisa ni borra.

**1. Abrir un inventario** (pantalla "Inventario", enlace junto a Historial y Cajas en la barra y en el Menú del móvil, solo administración)
- "Abrir inventario" y se elige una forma: **General** (todas las cajas), **Por tipo de caja** (casillas con cada tipo y cuántas cajas tiene: P, C, O, M, L, D, A, U, R y Otros sitios) o **Cajas individuales** (lista de cajas con casilla). Después, "Abrir".
- Puede haber varios inventarios abiertos a la vez, y una caja puede estar en más de uno: al revisarla cuenta para todos los abiertos que la incluyen. Cerrar uno no deshace nada ni toca los demás. Una caja creada con el inventario ya abierto no entra en él, salvo si se crea con "Añadir caja" de ese inventario.

**2. Mientras está abierto**
- La pantalla "Inventario" enseña qué es y quién lo abrió, "32 de 171 revisadas" y las cajas revisadas con quién y cuándo (cada una lleva a su caja).
- Las cajas del inventario que aún no están revisadas en él **entran solas en modo inventario** al abrirlas.

**3. Revisar una caja**
- Con un inventario abierto, la caja ya está en modo inventario; si no, quien edita pulsa "Hacer inventario" (inventario suelto de una caja; cuenta igual para el inventario abierto si lo incluye).
- Arriba: "Quedan X de Y" (en lugar del recuento), "Caja revisada" y la leyenda "Haz click para marcarlo como revisado o pulsa Caja revisada si la caja está correcta".
- **Marcar:** tocar un artículo (fuera de la foto, los − +, el comentario y el ✕) lo marca; baja a "Revisados (n)" con quién lo marcó ("✓ Ana"). Tocarlo otra vez lo desmarca.
- **Foto:** si el artículo no tiene foto, al marcarlo sale "Falta foto · cámara · Saltar".
- **Corregir** lo que no cuadra: − + de Total y Rotas, comentario, "Añadir artículo" para lo que no está en la app, y el ✕ (con confirmación) para quitar lo que ya no está.
- **Terminar:** "Caja revisada". Si quedan artículos sin marcar pregunta "Quedan N sin comprobar" con "Están bien" (los da por buenos), "Quitarlos" o "Volver". Al terminar se apunta quién y cuándo (también en el Historial: "Caja revisada (inventario)"), sale "Caja revisada. Gracias."; si la caja está en algún inventario abierto, se vuelve a la lista del inventario.
- **Llenado:** junto al título, el selector Vacía · A medias · Llena.

**4. Varias personas a la vez**
- Lo marcado se guarda en la base de datos al momento; cualquiera que abra la caja, desde cualquier aparato, ve lo mismo.
- La caja se actualiza sola cada 5 segundos mientras está en inventario y la pantalla está a la vista.
- Arriba sale "Ana también está revisando esta caja" mientras otra persona la tiene abierta en inventario (se quita unos 15 segundos después de que salga).
- Si dos personas tocan el mismo artículo, vale el último toque. "Caja revisada" termina la revisión para todos, sin preguntar si hay alguien dentro.

**5. Cerrar el inventario** (administración)
- "Cerrar inventario" pregunta cuántas cajas quedan sin revisar; se puede cerrar igualmente.
- Lleva al resumen: cajas revisadas (quién y cuándo) y las que quedaron sin revisar. Pasa a "Inventarios anteriores", donde se puede volver a ver. Las cajas que estaban en modo inventario por él dejan de estarlo.
- Abrir y cerrar un inventario no se apuntan en el Historial.

**6. Si falta una caja entera: borrarla**
- Con el ✕ de la caja (arriba a la derecha) o el de su fila en Cajas, tras "¿Borrar la caja … y todo lo que tiene?". Desaparece de Cajas, del inicio y de las búsquedas.
- Se guarda para siempre: se recupera desde "Cajas borradas" (botón en la fila de filtros de Cajas) o desde "Caja borrada" en el Historial, con todo lo que tenía. Si se crea otra caja con su código, la borrada pasa a llamarse "borrada<código>-<día><mes>".

**Dónde se ve que una caja está revisada**
- Junto al título de la caja: "Revisada el 15 nov por Ana" o "Sin revisar".
- En Cajas: "Revisada el 15 nov" en gris.
- En la pantalla Inventario y en los resúmenes de los anteriores.

**Coste**: actualizar cada 5 segundos mantiene despierta la base de datos (Neon, plan gratis: 100 horas de cómputo al mes); un día de inventario de 8 horas gasta unas 2.

## Cómo se organizan los datos

- **Tipos**: P, C, O, M, L, D, A, U y R.
- **Cajas y sitios**: un código cada una (P01…), con nombre opcional. El tipo sale de la letra. Los sitios que no son cajas se identifican por su nombre.
- **Etiquetas**: varias por artículo.
- **Catálogo de artículos**: cada artículo existe una sola vez, con **una foto por artículo**, que se ve en todas las cajas donde está.
- **Contenido**: qué artículo hay en qué caja, con cantidad, cuántas están rotas, comentarios y talla (solo en ropa). Lo quitado queda marcado como borrado, no se elimina (para la papelera).
- **Tallas posibles de cada prenda**: guardadas para elegirlas de una lista al añadir ropa (letras S–6XL; números y W/M + número, los que existen en la hoja).
- **Nombres en español e inglés** de cada artículo y etiqueta, guardados aparte unidos al nombre original de la hoja. Al recargar la hoja no se pierden ni hay que volver a hacerlos.

El catálogo existe para que los totales salgan bien. Si cada caja tuviera su propio texto libre, "Silla plegable" y "sillas plegables" contarían como dos cosas distintas.

La búsqueda no distingue mayúsculas, tildes ni plurales, y tolera alguna errata.

## Dónde vive (y por qué)

**Dirección de la app (entorno de prueba):** https://almacen-nu-eosin.vercel.app — proyecto almacen en Vercel, base de datos Neon almacen-db (plan gratuito, Frankfurt).

| Pieza | Dónde | Coste |
|---|---|---|
| App | Vercel, en la misma cuenta que punteo-trimestral y loose-ends | 0 € |
| Base de datos | Neon (PostgreSQL), proyecto nuevo y propio | 0 € |
| Fotos | Cloudflare R2 | 0 € dentro del plan gratis |
| Código | Repositorio privado en GitHub | 0 € |

Alternativas descartadas, con su motivo:

- **Hoja de cálculo como base de datos**: no sirve para varias personas editando a la vez con miles de items.
- **Supabase**: su plan gratuito ya está al límite de 2 proyectos con otras apps.
- **Cualquier opción con cuota mensual**: la asociación no asume ese coste.
- **Vercel Blob para las fotos**: su plan gratis se comparte entre todos los proyectos de la cuenta. Tiene 1 GB, 2.000 subidas al mes y 10.000 lecturas sin caché. La carga inicial de miles de fotos lo superaría, y Vercel bloquearía Blob 30 días **para todos los proyectos**, punteo-trimestral incluido.

**Sobre R2**, aceptado sabiéndolo:
- Pide tarjeta para activarse.
- **No tiene tope de gasto**: lo que pase del plan gratis se cobra.
- Plan gratis: 10 GB, 1.000.000 de subidas y 10.000.000 de lecturas al mes, sin coste por descargas.
- Con 6.000 fotos de unos 150 KB, el almacén usaría menos del 10 %.
- La app limita el tamaño de cada foto.

**Sobre Neon**: el plan gratis da 1 GB por proyecto, y miles de items en texto ocupan unos pocos MB.

## Carga de la hoja de cálculo actual

1. Se lee la hoja sin modificarla.
2. Informe con:
   - cuántas cajas y artículos hay;
   - filas con errores;
   - nombres que parecen el mismo artículo escrito de formas distintas.
3. Ella decide qué se une y qué no. No se unifica nada por cuenta propia.
4. Carga en el entorno de prueba y revisión en el móvil.
5. Carga en el entorno real.

**Hoja actual** (Warehouse items - Organization - Not Only Larp.xlsx, revisada el 2026-11-13): 949 líneas, 824 artículos distintos, 6.032 unidades y 175 sitios. Columnas: nombre, cantidad, descripción, contenedor, etiquetas y foto.

Cómo se carga en el entorno de prueba:
- **Sin unir nada.** Los artículos escritos de formas distintas (cushion / Cushions…) se cargan tal cual.
- **Códigos de caja en mayúscula**, así l18 y L18 son la misma caja.
- **Descripción** pasa a comentarios.
- **Etiquetas** pasan tal cual.
- **Estado**: todo empieza como "bueno", porque la hoja no lo tiene.
- **Las 4 líneas sin cantidad** pasan con cantidad 1.
- **"Area N"** se carga como la zona **AN** (Area 14 → A14).
- **Fotos**: existen, pero no vienen en la exportación. Aparcadas de momento.

## Fases

Cada fase se sube a prueba con dos listas: lo que se va a ver y dónde, y lo que se ha tocado y no se ve. Ella lo mira en su móvil, y solo con su sí pasa al entorno real.

- **Fase 0, preparación**:
  - carpeta y repositorio;
  - este documento;
  - informe de la hoja;
  - cuenta de R2.
- **Fase 1, consultar**:
  - entrada con usuario y contraseña;
  - inicio con buscador y cajas por tipo;
  - pantalla de caja;
  - búsqueda con total y desglose por caja;
  - datos reales importados.
- **Fase 2, editar**:
  - crear cajas;
  - añadir y editar items, buscando primero en el catálogo para no duplicar;
  - fotos con la cámara;
  - quitar, con confirmación;
  - permisos, historial y papelera.
- **Fase 3, puesta en marcha**:
  - alta de voluntarios;
  - copia de seguridad con una restauración probada;
  - guía de una página para voluntarios.

## Guía de diseño

Una sola guía (aprobada por ella el 2026-11-28). Describe la web tal como está, medida pantalla a pantalla en el ordenador (1200 de ancho) y en el móvil (340 de ancho). Sustituye a las tres versiones anteriores.

### Lo que decían las versiones anteriores y la web no hace (quitado de la guía; la web no se tocó)
- Color de acento índigo `#4e4f74`: no hay índigo en ninguna parte; todo lo principal es negro.
- Botones del móvil de 48 de alto: solo los formularios (Crear caja, Entrar) miden 48; el resto, entre 28 y 32.
- Letra de 16 en todo el móvil: el texto normal es de 16, pero barra, botones, filtros y tablas van a 13.
- "Lo que más se usa, en la mitad de abajo de la pantalla": los botones están arriba; solo la barra de lo elegido (Mover, Quitar, ✓ Está) sale abajo.
- "Un único tamaño de botón": hay varios (ver "Diferencias entre pantallas").

### Base

- **Fondo** blanco en todo. Sin tema oscuro.
- **Letra**: la del sistema de cada aparato.
- **Colores**: solo tres.
  - Texto: casi negro `#1a1a1a`.
  - Texto secundario (fechas, quién, "en total", títulos de columna): gris oscuro `#444444`.
  - Bordes y líneas: gris claro `#d6d6d6`.
- **Esquinas rectas** en todo: buscador, botones, desplegables, tarjetas.
- **Bordes** de 1 px gris claro. Sin sombras ni fondos grises.
- **Lo elegido** (ES/EN, Cuadrícula/Lista) y los botones principales (Buscar, Crear caja, Entrar): relleno negro con letra blanca.
- **Negrita solo** en nombres de artículo, totales y rotas. El resto, grosor normal (también títulos, códigos de caja y nombres de quién hizo algo).
- **Enlaces** como texto, sin subrayar. Excepción que hay hoy: en la ficha del artículo, los códigos de caja salen subrayados.
- **"Roto"** se marca con negrita, no con rojo.
- **Lo que se toca se ve siempre**; nada aparece al pasar el ratón.

### Tamaños

| | Ordenador | Móvil |
|---|---|---|
| Título de pantalla | 24 | 20 en Caja y Cajas; 24 en el resto |
| Texto normal | 16 | 16 |
| Barra de arriba (enlaces, buscador, botones) | 13 | 13 (buscador 16, "Almacén" 14) |
| Buscador y Buscar, alto | 34 | 32 |
| Filtros y desplegables, alto | 34 en el inicio; 28 en Caja y Cajas | 30 |
| Botones de la caja (Añadir artículo, Hacer inventario), alto | 28 | 30 |
| − y + de la caja | 22 | 28 |
| Formularios (Crear caja, Entrar): campos y botón | 40 de alto, letra 16 | 48 de alto, letra 16 |
| Títulos de columna | 12–14, gris | 11–13, gris |

### Estructura

- **Barra de arriba, ordenador**: una fila con Almacén, el buscador con Buscar, los enlaces Artículos · Cajas · Inventario · Historial · Usuarios · Salir (como texto) y ES / EN.
- **Barra de arriba, móvil**: una fila con Almacén, el buscador, Buscar y "Menú ▾". El menú abre Artículos, Cajas, Inventario, Historial, Salir y ES / EN, en filas de 38.
- **Inicio y búsqueda, móvil**: debajo de la barra, una fila con Filtros ▾, Añadir artículo, Añadir caja y Cuadrícula / Lista (▦ ☰).
- **Inicio, ordenador**: filtros Etiqueta, Estado y Con foto; Añadir artículo y Añadir caja; Cuadrícula / Lista.

### Componentes

- **Tarjeta de artículo** (inicio, búsqueda, catálogo): borde fino, sin fondo, foto arriba con la cámara en la esquina, nombre en negrita, debajo "N en total · cajas" a 12 en gris con el número en negrita. En el móvil sin la etiqueta de categoría.
  - Por fila: 8 en el ordenador, 3 en el móvil. Separación de 10 en el ordenador y 8 en el móvil.
- **Lista** (inicio y caja): una fila por artículo con foto pequeña, separadas por una línea fina.
- **Tabla de Cajas**: títulos que ordenan al tocarlos (▲ ▼); en cada fila, código, artículos, unidades, revisada, llenado y ✕. En el móvil, "Art." y "Ud.".
- **Caja**: Total y Rotas con − número +; comentario en una línea; ✕ para quitar.
- **Historial**: cada cambio en dos líneas; arriba qué pasó (16, negro), debajo quién y cuándo (15, gris).
- **Borrar o quitar**: siempre con una ventana de confirmación propia de la app.

### Diferencias entre pantallas (están así hoy; se quedan mientras no digas otra cosa)

- Altos de botón distintos: 34 (inicio, barra), 33 (ES/EN), 30 (botones de la caja en el móvil), 28 (botones de la caja en el ordenador, desplegables de Cajas), 23 (números libres en Crear caja, ordenador).
- Letra de las filas de Cajas: 16 en el ordenador, 13 en el móvil.
- Título: 20 en Caja y Cajas en el móvil, 24 en el resto.
- Formularios más altos que el resto (40 / 48).
- Códigos de caja subrayados solo en la ficha del artículo.

### No medido

- Usuarios (la cuenta de prueba no es de administración), Recuperar contraseña, Inventario con uno abierto (ahora no hay ninguno), el catálogo de "Añadir artículo" y las ventanas de confirmación.

## Qué falta (para recordárselo cuando pregunte)

- **Inventario (terminado el 2026-11-16).** Hecho y subido todo: inventario de una caja, compartido, borrar caja, pantalla "Inventario", enlace y "Revisada el …" en Cajas (ver "Lo que hace"). Decidido por ella:
  - Se abre cada caja, se mira qué hay, se añade lo que no está en la app y se quita lo que no está. Tiene que ser rápido y cómodo para quien lo hace.
  - Un inventario empieza y acaba. Puede ser general (todo el almacén) o parcial (por tipo de caja o eligiendo cajas una a una). Puede haber varios abiertos a la vez (cambiado por ella el 2026-11-28). Lo abre y lo cierra administración. Se cierra aunque queden cajas sin revisar; el resumen dice cuáles.
  - Inventario suelto de una caja: quien edita puede hacerlo desde la propia caja. Si hay un inventario abierto que incluye esa caja, cuenta para él.
  - Al revisar: "✓ Está" artículo a artículo o "Todo está bien" para la caja entera, y se corrige lo distinto (− +, rotas, "No está", "Añadir artículo"). Si un artículo no tiene foto, la app la pide (se puede saltar).
  - Si falta una caja entera, se puede borrar: con confirmación, a una papelera de 30 días, y queda en el historial. Pueden edición y administración.
  - Junto al título de cada caja: "Revisada el … por …" o "Sin revisar". En Cajas, qué cajas están revisadas.
  - "Inventario" va como enlace propio junto a Historial y Cajas, en la barra del ordenador y en el Menú del móvil.
  - Forma de trabajo: una pantalla cada vez, describirla, hacerla con su sí, enseñarla y seguir.
- **Eventos (aparcado el 2026-11-15, para otro momento).** Todo lo hablado con ella:
  - **Cómo se trabaja hoy (lo contó ella):** para cada evento se hace una lista de recogida y cada cosa va asignada a una zona del evento. La gente recoge y monta las cajas por zona. Al volver, las cosas se suelen guardar en otras cajas para que no lleve tanto rato. A veces se llevan cajas enteras.
  - **Por qué lo pide:** poder quitar del almacén lo que se lleva cuando se carga y volver a meterlo al volver; saber si una caja está llena (hecho: llenado de la caja); y ver qué cajas se han ido enteras a un evento.
  - **Qué va en la lista:** artículos con su cantidad y cajas enteras.
  - **Evento:** solo nombre. Estado activo o antiguo, que se cambia a mano. Se puede borrar (papelera de 30 días, con Recuperar). El nombre se cambia con doble clic, solo desde la lista de eventos.
  - **Zonas:** se escriben en cada evento (no hay una lista fija). Se crean, se renombran y se quitan desde la lista de eventos, al desplegar cada evento.
  - **Entrada:** "Eventos" como enlace junto a Cajas, en la barra del ordenador y en el Menú del móvil. No es un botón en el inicio (se hizo así primero por un malentendido y se corrigió).
  - **Lista de eventos:** filtros Estado (Activos / Antiguos / Todos) y Buscar por nombre; la ve todo el mundo.
  - **Permisos:** administración crea eventos y zonas y marca objetos; edición (y administración) marca lo recogido y lo que vuelve; quien solo consulta, ve.
  - **Marcar objetos para un evento:**
    - Se hace desde el buscador principal (inicio y búsqueda), no en una pantalla aparte.
    - Elegido por ella, viéndolo descrito: forma B, un desplegable "Evento: …" en el inicio y en la búsqueda, solo con eventos activos y solo para administración, que activa una casilla en cada objeto. (La forma A, un botón "Añadir objetos" en el evento con un aviso "Añadiendo a…", quedó descartada.)
    - Al marcar se eligen las unidades con las que entra, y se pueden repartir entre zonas.
    - No se puede marcar más de lo que hay en el almacén.
    - Marcar no toca las cajas: las cosas no salen de las cajas hasta que se recogen, y se puede recoger distinto de lo marcado.
    - Cómo se eligen unidades y zonas al marcar (debajo de la tarjeta o en una ventana): ella quiere verlo antes de decidir.
  - **Hacer muchas cosas a la vez:** poner la misma zona a varias líneas; marcar varias como recogidas; y añadir muchas cosas de golpe de tres formas: con casillas en el inicio y la búsqueda, pegando una lista de texto (las líneas que no se encuentren se le enseñan para que elija; sin IA) o copiando la lista de otro evento.
  - **Ver los objetos por zonas:** cada objeto con cuántos se piden y la caja donde está ahora, para que quien recoge lo encuentre.
  - **Recoger:** al marcar "Recogido", quien recoge pone cuántas coge de cada caja (puede ser distinto de lo marcado y de otra caja), y eso se resta de esas cajas al momento y queda en el historial. Las cajas que se van enteras quedan marcadas "en el evento".
  - **Si quien recoge se equivoca:** corrige el número con − y +; la diferencia vuelve a esa caja o se resta. Lo pueden hacer los mismos que recogen. Con todo a 0, el objeto se puede desmarcar.
  - **Al volver:** de las dos formas: desde la lista del evento, eligiendo para cada cosa la caja donde se guarda (la que sea) y cuántas; y desde cada caja, con "Añadir artículo" como ahora. Lo que falte queda pendiente.
  - **Subido el 2026-12-13:** la pantalla de lista de eventos con lo anterior (filtros, crear, renombrar, estado, borrar y recuperar, zonas), el enlace "Eventos" (en el menú, justo después de Cajas), sus datos y sus pruebas. Es la tabla de Cajas tal cual (pedido por ella; la primera versión, con flecha, botones Activo / Antiguo y filas propias, la rechazó): mismo marco y filtros que Cajas, columnas Evento · Estado (desplegable como el de Llenado) · ✕ (solo administración), títulos que ordenan; el nombre lleva a la pantalla del evento, copiada de la de una caja, con su tabla de zonas.
  - **Lo que se hizo mal y se borró:** se construyeron todas las pantallas y las dos formas de marcar sin enseñarle ninguna, con datos de prueba y cambios de tamaño que no pidió; se borró todo.
  - **Forma de trabajo:** una pantalla cada vez; preguntar qué lleva y cómo se usa, describirla, hacerla con su sí, enseñarla en el panel y seguir.
- **Diseño (aparcado el 2026-11-15, para otro momento).**
  - **Guía única:** hecha el 2026-11-28 (ver "Guía de diseño"). Sin medir todavía: Usuarios, Recuperar contraseña, Inventario con uno abierto, el catálogo de "Añadir artículo" y las ventanas de confirmación.
  - **Medidas:** ya se midió la web aprobada en ordenador y móvil (tamaños de letra y altos de cada elemento por pantalla); en el ordenador se midieron también colores, espacios y componentes. Falta el móvil completo.
  - **Lo que salió mal hoy:** se intentó igualar todas las pantallas al inicio con reglas que afectaban a varias pantallas a la vez; se miraron solo números y se subió; la caja quedó descuadrada al editar y se deshizo. Hay diferencias de tamaño entre pantallas (el comentario de la caja más pequeño, los formularios más altos…) que se quedan como están mientras ella no pida cambiarlas.
  - **Prueba de diseño:** se probó una prueba automática con un navegador de verdad (Playwright) que mide tamaños; se quitó con la vuelta atrás. Si se recupera, tiene que comprobar también que nada se descuadra, no solo los tamaños.
  - **Base de datos del ordenador:** se dañó con un corte; la dañada está apartada en la carpeta .pglite-danada y la actual es una copia de la web, más el usuario "prueba" vuelto a crear.
- **Listas de recogida para eventos**: plan aprobado el 2026-11-15, por partes. Hecha la parte 1 (llenado de la caja). Faltan: 2 eventos y lista con zonas, 3 añadir muchas cosas a la vez, 4 cargar (resta de las cajas), 5 volver. Cada parte se pregunta antes de hacerla.
- **Desarrollos posteriores**: permisos finos.
- **Datos definitivos**: cargarlos cuando termine la reorganización del almacén. La carga une la ropa por tallas y reutiliza los nombres ya revisados.
- **Revisión de pantallas**: terminada el 2026-11-14 (inicio, búsqueda, caja, historial, Crear caja, Personas, Entrar, Recuperar y ficha del artículo).
- **Sinónimos en inglés**: hecho el 2026-11-18 (ver el registro de decisiones).

## Pruebas automáticas

- 99 pruebas en la carpeta "pruebas", como las de punteo-trimestral. Usan una base de datos de prueba vacía que se crea y se borra sola, con datos inventados: no tocan ni la base del ordenador ni la de la web.
- **De lo que hace la app (52):** buscar (español, inglés, etiqueta, tallas, código de caja, sugerencias, erratas, lo quitado no cuenta); editar una caja (cantidad, bajar a 0 manda a la papelera, rotas, comentario, quitar y recuperar, añadir, artículo nuevo, solo en el catálogo, sinónimos al crear, llenado, historial); "Proponer con IA" (con una IA de mentira, sin gastar); cajas (número siguiente, sin repetir, orden de "Cajas"); nombres y sinónimos; inventario; usuarios (entrar, enlace de un solo uso, sesión manipulada) y permisos (consulta no edita, Personas solo administración).
- **De pantalla (47):** inicio y búsqueda (tarjetas, Lista, filtros, inglés, cámara en las tarjetas), caja (sin usuario no hay botones; +, Quitar con confirmación, error vuelve al valor de antes), catálogo de "Añadir artículo", llenado, ficha (tallas), historial, menú del móvil y buscador.
- **No cubren** cómo se pintan las pantallas que leen directamente de la base de datos ("Cajas", Personas y la página de la caja entera); lo que hay detrás sí está probado.

## Pendiente de decidir

- **Unificar U y R**: más adelante.

## Registro de decisiones

**2026-11-13**
- App de almacén nueva, en carpeta y repositorio propios.
- Varias personas, en el móvil, dentro del almacén. Hay señal, así que no hace falta que funcione sin conexión.
- Datos iniciales desde la hoja de cálculo actual.
- Se empieza solo con ver; crear y editar llegan después.
- Estado bueno / roto, más comentarios.
- Descartadas la hoja de cálculo como base de datos y cualquier cuota mensual.
- Misma infraestructura que punteo-trimestral (Vercel + Neon), con las fotos en Cloudflare R2 en vez de Vercel Blob, por los límites compartidos. R2 aceptado sabiendo que pide tarjeta y no tiene tope de gasto.
- Una foto por artículo, no por caja.
- Sí a permisos por persona, historial de cambios y papelera.
- Guía de diseño nueva, para el móvil. Color de acento índigo, de momento. Letra propia de cada móvil.
- La forma de mostrar las unidades rotas se decide viendo las pantallas.
- Revisada la hoja actual. A son zonas del almacén y D son drawers (cajones). Se admiten sitios que no son cajas. Las cajas pueden llevar nombre o no. Las etiquetas pasan a la app.
- Carga de prueba sin unir ningún artículo: es un entorno de pruebas. Códigos de caja en mayúscula, descripción a comentarios, todo empieza como "bueno" y las 4 líneas sin cantidad pasan con 1.
- Las fotos se aparcan de momento. Se está reorganizando el almacén, así que hasta que esté acabado todo es entorno de prueba: los datos actuales no son definitivos.
- U son uniformes y R rental; se unificarán más adelante, ahora se cargan tal cual. "Area N" y AN son la misma zona. Separar caja, zona, cajón y otros sitios queda para más adelante.
- Pantallas de la Fase 1, tras preguntarle cómo se usa (buscar, guardar lo que vuelve, revisar una caja, hacer inventario; lo usan todos): el inicio es solo el buscador. El buscador entiende un artículo, una etiqueta o el código de una caja, que abre la caja. Cada resultado muestra foto, nombre, etiquetas, total y rotos, y debajo cada sitio con cantidad, estado y comentarios. La caja muestra código, nombre, artículos y unidades, y de cada cosa foto, nombre, cantidad, estado, comentarios y etiquetas. Se rechazó un resumen por tipos en el inicio. Ella avisa de que se acabará cambiando.
- Guardar lo que vuelve y hacer inventario necesitan editar: van en la Fase 2.
- Cada cosa se llama de mil maneras, así que buscar solo por el nombre no basta. Se rechaza que la gente añada sinónimos a mano. Los otros nombres se generarán con IA más adelante (1 a 2 € en total).
- Fase 1 publicada en Vercel con la hoja cargada en Neon. Cuenta de administración para Espe, que elige su contraseña con un enlace de invitación.
- Su contraseña no funcionaba al entrar, y pidió quitar la contraseña de momento. La app queda abierta a quien tenga el enlace.
- Echaba de menos ver la lista de todo y filtrarla. En el inicio, debajo del buscador, va una tabla por artículo (Artículo · Total · Cajas), de la A a la Z, con filtros de tipo de caja, etiqueta y estado. Al tocar una fila se despliega cuántos hay en cada caja. Rechazado: una tabla caja por caja, porque busca objetos, no cajas.
- Regla: preguntar antes de subir cualquier cosa, y no comprobarlo todo en cada cambio pequeño.
- Tabla del inicio: etiquetas y estado. En el móvil van debajo del nombre; en pantallas anchas, como columnas propias (Artículo · Etiquetas · Estado · Total · Cajas). Los artículos de una sola unidad no tienen desplegable.
- Subido: sugerencias al escribir en el buscador (artículos, etiquetas y cajas), todas las que coincidan, en una lista que se desliza.
- Subido: botón ES / EN con las pantallas en los dos idiomas.
- Nombres en español e inglés generados con IA (Claude, unos 1 $): el resultado fue malo (categorías como traducción, marcas como sinónimos) y se paró en 800 de 863. Ella no se fía de que la IA invente; los 863 los repasó Claude a mano con reglas estrictas (nombre normal en España; sinónimos solo equivalentes exactos, sin marcas ni categorías) y los que no sabía qué eran se le preguntaron.
- Revisión de nombres: página privada por grupos, todo dado por bueno y solo se toca lo que está mal. Ella corrigió 20 y se dieron todos por revisados. El Excel de 863 filas no servía para revisar.
- Ropa: cada prenda pasa a ser un solo artículo con la cantidad por talla (129 artículos → 29 prendas). "Camisetas Conscience" y "Camiseta Conscience negra" son la misma prenda; "Abrigo Aleph plot" y "Abrigo Aleph" también.
- Subido: ropa unida por tallas y nombres en el idioma elegido.
- En el buscador, las tallas de cada prenda salen como botones con su total; al tocar uno se ven las cajas de esa talla. Rechazado: una línea por caja y talla, y una línea por talla desplegable ("un follón").
- La tabla del inicio solo tiene desplegable si el artículo está en más de una caja o tiene varias tallas.
- Regla: cada vez que se sube algo, se apunta en este documento en ese momento.
- Fase 2 planificada: 2a usuarios (con recuperar contraseña), 2b editar las cajas al entrar en ellas (cantidad, rotas como "8 buenas · 2 rotas", comentarios, quitar, añadir, icono de cámara para la foto, crear caja), 2c fotos con R2, 2d historial y papelera. Fuera: guardar lo que vuelve, pickup lists y permisos finos.
- Subido 2a: entrar, recuperar contraseña por correo y pantalla Personas. Su contraseña nunca llegó a guardarse: el enlace de invitación no se usó.
- Fotos: se queda Cloudflare R2 aunque con ~744 artículos cabría en Vercel Blob, para no compartir límites con punteo-trimestral (decisión suya).
- Subido 2b: editar las cajas al entrar en ellas (cantidad, rotas, comentarios, quitar, añadir o crear artículo) y crear caja. Las rotas pasan a ser un número por línea en vez de un estado.
- (Resuelto el 2026-11-14, ver abajo.) El envío de correos de recuperación fallaba: Gmail rechazaba las credenciales.
- Subido 2c: fotos con Cloudflare R2. El bucket almacen-fotos está en la jurisdicción europea, así que la dirección lleva .eu. (con la normal da Access Denied). Las fotos no son públicas: se enseñan con enlaces temporales de 6 horas. Claves en Vercel: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET.
- Subido 2d: historial (lo ve todo el mundo, con sección general además de por caja y por artículo) y papelera de 30 días en cada caja. Con esto queda terminada la Fase 2.
- 2026-11-14: el correo de recuperación funciona y ha llegado. El fallo eran las credenciales de Gmail en Vercel (contraseña de aplicación).

**2026-11-14 (rediseño de ordenador)**
- En el ordenador todo era enorme y desordenado, no se veían las fotos y los filtros no tenían sentido. Se enseñaron 6 diseños completos en la app y eligió el 2 (catálogo de fotos con Cuadrícula / Lista), con la tarjeta más pequeña (C) y sin "Bueno" en las tarjetas: el estado solo sale si hay algo roto.
- Filtros: buscador, etiqueta, estado y casilla "Con foto". "Tipo de caja" se quita en todas partes, también en el móvil.
- La Lista del ordenador se hace compacta, con las columnas en orden nombre, unidades, caja y estado (Etiquetas queda al final) y sin hueco en el nombre.
- Búsqueda en el ordenador con las mismas tarjetas. Ficha, caja e historial con la barra de arriba y tamaño más pequeño.
- "Historial de este artículo" se quita de todas partes: no tenía sentido.
- Editar nombres con doble clic sobre el nombre, en cualquier pantalla, sin botones nuevos. Los sinónimos solo se ven mientras se edita. Sustituye a la decisión de no dejar añadir sinónimos a mano.
- Reglas nuevas: solo se hace exactamente lo que ella pide; no se mete nada sin preguntar y, ante cualquier duda, decide ella; antes de proponer nada se relee este documento.
- Subido: todo lo anterior.
- Barra de arriba del ordenador: elegida la forma G (una fila compacta, enlaces como texto) entre 8 opciones. Se ve el EN entero.
- Identidad visual: elegida la versión 3 entre varias (letra 13 sin negritas, bordes finos gris claro, esquinas rectas, sin fondos grises, elegido y Buscar en negro, alto 34). Se aplica a todo el sitio, también al móvil: sin morado, letra 16 en el móvil, negrita solo en nombres, totales y rotas, botones del móvil del tamaño de un dedo, enlaces sin subrayar. Detalle en la Guía de diseño.
- Sinónimos: 528 de los 745 artículos no tienen ninguno; queda para más adelante.
- Subido: barra G e identidad visual versión 3 en todo el sitio.
- Revisión de toda la web con la versión 3: Personas, Crear caja, Entrar, Recuperar e invitación con la barra de arriba en el ordenador; contenido a la izquierda en todas las pantallas; en el historial el código de la caja va en la misma línea del cambio; tarjetas sin doble marco; "Almacén" del móvil del mismo tamaño que el resto; el nombre de las personas sin negrita.
- Caja rehecha tras varias versiones descartadas: información a la vista sin pulsar nada, cantidad y rotas con − número + (elegida entre casilla, − + y las dos), comentario en una casilla siempre visible sin botón Guardar, cámara en la esquina de la foto, Cuadrícula / Lista como en el inicio con la Lista en dos columnas, y todo alineado a la línea de arriba de la foto. El estado "Bueno" / "8 buenas · 2 rotas" ya no sale aparte: lo da la columna Rotas.
- Subido: revisión de pantallas y caja nueva.
- Historial, Crear caja, Personas, Entrar y Recuperar: aprobadas tal como quedaron. En Entrar, en el ordenador, no salen "‹ Inicio" ni el título porque ya están en la barra.
- Ficha del artículo: elegida la opción de cajas en tarjetas (entre cabecera con tabla y dos columnas), con las cajas también listadas junto al total.
- Subido: ficha del artículo nueva.
- Error de Claude: lo aprobado se aplicó solo al ordenador sin preguntar, cuando ella había dicho que no se dejara el móvil como estaba. Corregido: inicio y búsqueda en el móvil con el mismo diseño (tarjetas y Cuadrícula / Lista), y la caja de quien no ha entrado con el diseño nuevo, solo para ver.
- Subido: el móvil con el diseño aprobado.
- Móvil: los filtros y botones ocupaban media pantalla y el menú estaba repartido. Elegida la versión 1: "Almacén" y "Menú" arriba, buscador, y "Filtros" con Cuadrícula / Lista en una fila. Las opciones se enseñaron con enlaces separados, sin franjas amarillas, que ensuciaban la comparación.
- Subido: cabecera y filtros del móvil.
- Recuperar contraseña: si el correo no se puede enviar, ahora lo dice ("No se ha podido enviar el correo…") en vez de "No hay conexión". Borrados los 2 archivos de prueba de la carpeta "prueba/" de Cloudflare. Quitados de pendientes, por decisión suya, "Unidades en la caja" y la ficha en el móvil. Comprobado por ella: guardar sinónimos funciona.
- Listas de recogida para eventos (decidido por ella): en la lista van artículos con cantidad y caja, y cajas enteras; las zonas del evento se escriben en cada evento; el evento solo lleva nombre; al marcar cargado se resta de la caja y las cajas enteras quedan "en el evento"; de golpe: poner zona a varias líneas, marcar varias como cargadas y añadir muchas cosas (casillas en inicio y búsqueda, pegar texto, copiar de otro evento); al volver, desde la lista eligiendo caja o desde cada caja; administración crea listas y zonas, edición carga y devuelve.
- Llenado de la caja: tres valores puestos a mano (vacía, a medias, llena); sin elegir no se ve nada; se ve en la caja y en las sugerencias; pantalla "Cajas" con todas por código, sin grupos. Los tres botones grandes ocupaban mucho: se enseñaron 6 versiones (A–F) en la app y eligió la F, pequeños junto al título.
- Subido: llenado de la caja, pantalla "Cajas" y mensaje de error de Recuperar contraseña.
- Pruebas automáticas, a petición suya antes de seguir con los eventos ("en otra aplicación tenemos pruebas para asegurar que no rompemos nada"). Eligió todos los bloques y también pruebas de pantalla; se lanzan antes de cada subida. Se instalaron vitest, happy-dom y @testing-library/react con su permiso.
- Subido: las pruebas automáticas.
- Deshecha la subida "tamaños iguales al inicio y prueba de diseño" (447811f): la caja quedó descuadrada al editar, porque se cambiaron los tamaños mirando solo los números sin revisar cómo quedaba. Por decisión suya, la web vuelve a la versión anterior.
- Subido: vuelta a la versión anterior.
- Eventos y diseño aparcados para otro momento, con todo lo hablado apuntado en "Qué falta" (ella lo ha revisado: "Está todo"). Quitada de la regla de trabajo la línea "No se comprueba todo en cada cambio pequeño", que ella no había aprobado.
- Subido: apuntes de eventos y diseño.
- Inventario de una caja, tras muchas versiones: se marca tocando el artículo (no hay casilla); lo marcado baja a "Revisados"; "Todo está bien" se juntó en "Caja revisada", que pregunta por lo que quede sin marcar ("Están bien", "Quitarlos", "Volver"); quitar es un ✕. Parte de arriba de la caja en una línea (opción 2 de tres), sin leyenda salvo en el inventario. Llenado con selector; las cajas sin marcar, "Llena". "Añadir artículo" arriba, con el estilo de los demás botones; fuera "Añadir comentario" de las casillas.
- Lista de la caja con el formato de la Lista del inicio, con − + en Total y Rotas, sin la columna Cajas, con Comentario y ✕, en dos columnas en el ordenador. El ✕ de la Cuadrícula, elegido entre 7 sitios: la F, en la esquina de la tarjeta.
- Borrar caja: desde la caja y desde Cajas; se recupera desde el Historial durante 30 días (eligió el Historial en vez de una papelera de cajas).
- Error de Claude: estuvo horas haciendo cambios del inventario sin poder verlos (el panel no tenía sesión) y sin decirlo como lo principal. Con su permiso se creó una cuenta de prueba solo en la base local para revisar las pantallas.
- Subido: inventario de una caja, borrar caja, Lista de la caja nueva, ✕ en lugar de "Quitar", llenado con selector y cajas sin marcar como llenas (también en la web).
- Inventario compartido (decidido por ella): con un inventario abierto la caja entra sola en modo inventario; lo marcado se guarda en la base de datos para que varias personas trabajen a la vez ("no es aceptable" que se quede en el navegador); se actualiza cada 5 segundos (le pareció bien; con el plan gratis de Neon, 100 horas de cómputo al mes, un día de inventario gasta unas 2); se ve quién marcó cada artículo y "Ana también está revisando esta caja"; al pulsar "Caja revisada" no se pregunta si hay alguien dentro.
- Normas de trabajo: por decisión suya, solo las 7 de `CLAUDE.md` (esta carpeta); se quitaron las de este documento y las de la memoria de Claude.
- Subido: inventario compartido y `CLAUDE.md`.
- Pantalla "Inventario" (decidido por ella): solo administración; sin inventario abierto, el botón para abrir y los anteriores; abrir general, por tipo (con casillas) o cajas individuales (con casillas); con uno abierto, "32 de 171 revisadas" y las revisadas con quién y cuándo (sin lista de las que faltan); al cerrar, nada más que las que quedaron sin revisar. En Cajas, "Revisada el …" en cada caja revisada.
- Subido: pantalla "Inventario", enlace "Inventario" y "Revisada el …" en Cajas. Con esto el inventario queda terminado.
- Resumen único del inventario en este documento (apartado "Inventario: resumen de todo"), a petición suya.
- Subido: resumen del inventario.
- Cajas (decidido por ella): resumen de artículos en cada caja; filtros por tipo de caja y por fecha de inventario ("Sin revisar desde" con calendario) más "Sin revisar"; las nunca revisadas siguen sin poner nada; el último inventario de una caja es su última revisión, dentro de un inventario o suelta.
- Subido: resumen de artículos y filtros en Cajas.
- Decidido por ella: abrir una caja al tocar su código en cualquier pantalla; ordenar por los títulos de las tablas; Cajas con títulos de columna; en el inicio "Añadir artículo" (eligiendo la caja) y "Añadir caja" junto al recuento; menú Artículos · Cajas · Inventario · Historial · Usuarios · Salir (Historial entre Inventario y Usuarios; ES / EN y Entrar se quedan; el móvil igual), sin "+ Crear caja"; "Personas" pasa a "Usuarios" en todas partes.
- Corregido de paso: el selector "Tipo de caja" de Cajas salía con esquinas redondas (el arreglo anterior no se aplicaba).
- Subido: enlaces a las cajas, ordenar por títulos, tabla de Cajas, botones del inicio, menú nuevo y Usuarios.
- Fotos (decidido por ella): el mismo botón de cámara aprobado, en la esquina de abajo a la derecha de la foto, en las tarjetas del inicio y la búsqueda, en la ficha y en las tarjetas del catálogo; en las listas no. Solo quien edita.
- Bajar a 0 (decidido por ella): bajar la cantidad a 0 con el − saca el artículo de la caja y lo deja en la papelera de la caja (se recupera con 1). El artículo, su foto y sus datos no se borran nunca: siguen en el catálogo. Excepción pedida por ella: los que ya estaban con 0 se quedan como están, para el inventario inicial.
- "Añadir artículo" es ahora el catálogo entero (en la caja y en el inicio): todos los artículos, también los que no están en ninguna caja; buscar por texto, filtrar por etiqueta, Cuadrícula o Lista; sin unidades. Al añadir sigue abierto ("Añadido a C1.").
- Crear artículo: "Crear y añadir a C1" o "Crear solo en el catálogo" (sin caja ni unidades; queda en el historial como "Artículo nuevo en el catálogo").
- "Proponer con IA" al crear un artículo (decidido por ella): botón junto al nombre en español, solo al pulsarlo; la IA (Claude Sonnet 5.5) rellena el nombre en inglés (editable) y propone sinónimos en español e inglés, que salen sin marcar; debajo, una casilla para añadir otros a mano, separados por comas. Se guardan los marcados y los escritos, y el buscador encuentra el artículo por ellos. Reglas para la IA: el nombre normal en España; solo sinónimos exactos; sin marcas ni categorías; tallas y medidas tal cual. De momento solo al crear. La clave de la IA (ANTHROPIC_API_KEY) se añadió en Vercel con su permiso.
- Subido: cámara en todas las fotos, bajar a 0 manda a la papelera, catálogo en "Añadir artículo", "Crear solo en el catálogo" y "Proponer con IA".
- Sinónimos en inglés (decidido por ella): la IA (Claude Sonnet 5.5) añadió 675 sinónimos en inglés a 431 artículos, en la web y en el ordenador. Reglas: solo se añade, no se borra nada; lo que ella hizo en español (nombres y sinónimos) no se toca, ni el nombre en inglés, ni las etiquetas, ni los 20 artículos que corrigió a mano; solo equivalentes exactos; ningún sinónimo lleva marca (tampoco la del nombre ni marcas usadas como nombre común, como Scotch); tallas y medidas tal cual (la app descarta cualquier sinónimo con otros números); fuera lo que solo cambia la ortografía, los guiones, el plural o el orden de las palabras. Antes de hacerlo todo vio tres muestras de 50.
- Móvil: las galerías (inicio, búsqueda, catálogo de "Añadir artículo" y cajas en la ficha) salían enormes a 2 por fila; pasan a 3 por fila, con el texto de las tarjetas a 12 px como en el ordenador. Ella prueba directamente en la web, porque no tiene otra forma de verlo en su móvil.
- Error de Claude: las 3 por fila también se aplicaron a la cuadrícula de la caja (usa las mismas tarjetas) y se descuadró, porque no caben los − + ni el comentario. La caja en el móvil pasa a 2 por fila; el resto de galerías sigue a 3.
- Caja en el móvil (pedido por ella): Cuadrícula a 3 por fila, con "Cant." y "Rotas" encima de su − número +, que ocupa todo el ancho de la tarjeta, y el comentario a lo ancho. Lista con filas más bajas y los − + más juntos, para que el nombre tenga más sitio y no quede hueco.
- Caja en el móvil (pedido por ella): la tarjeta de la Cuadrícula ya no enseña la etiqueta de categoría, para que sea más corta; la talla sigue saliendo. En el ordenador, igual que antes.
- Móvil (pedido por ella): las tarjetas del inicio, la búsqueda y el catálogo, sin la etiqueta de categoría, como la caja. La Lista del inicio y la búsqueda, más compacta (letra 13, filas de unos 44 en vez de 61, foto de 32) y sin salirse de la pantalla.
- Cabecera del móvil (pedido por ella: quitaba casi media pantalla): ya no se queda fija al bajar, y sus dos filas son más bajas (38 en vez de 44) y más juntas; pasa de 121 a 99 de alto. Los mismos botones ("no quites botones").
- Caja en el móvil, parte de arriba (pedido por ella: "un cachondeo" en el inventario): menos filas y más bajas, con los mismos botones. Los dos botones y Cuadrícula / Lista van en una sola fila (36 de alto), el llenado a 36 y la leyenda del inventario a 13 px. En C1, a 340 de ancho, los artículos empiezan en 264 en vez de 356 (en inventario) y en 246 sin inventario.
- Cabecera del móvil, letra más pequeña (pedido por ella: "enorme"): Almacén 15 (antes 17), Menú 13, Buscar 14, el desplegable 14 con filas de 38 (antes 15 y 44), ES / EN 13. El texto que se escribe en el buscador sigue a 16, porque con menos el iPhone amplía la pantalla al tocarlo (se le dijo; ella decide).
- Móvil rehecho (pedido por ella: "un follón de botones e información"; visto en capturas a 340 y 412 antes de subir): cabecera en una sola fila (Almacén · buscador con Buscar · Menú); todos los botones iguales, 32 de alto y letra 13; inicio y búsqueda con una sola fila (Filtros · Añadir artículo · Añadir caja · Cuadrícula / Lista), los artículos empiezan a 113 en vez de 233; caja con "C1", llenado y ✕ en una fila, revisión y recuento en gris pequeño, y los botones con Cuadrícula / Lista en otra; el ✕ de las tarjetas de la caja, dentro de la esquina. Ningún botón quitado.
- Caja en el móvil (decidido por ella, visto en capturas): "Revisada el … por …" y "24 artículos · 62 unidades" (o "Quedan 24 de 24" en inventario) a la derecha del llenado, en gris pequeño y uno encima de otro; lo de arriba de la caja pasa de 4 filas a 2. Tarjetas de la caja con esquinas rectas, como las del inicio.
- Inicio en el móvil, alineado (pedido por ella: "descuadre de líneas"): la cabecera, la fila de botones y las tarjetas empiezan y acaban en los mismos bordes (16 a cada lado); Filtros, Añadir artículo, Añadir caja y Cuadrícula / Lista llenan la fila con la misma separación (4).
- Inventario en el móvil (pedido por ella): botón ✓ abajo a la izquierda de la foto de cada tarjeta (la cámara va en la otra esquina); marca y desmarca; marcado sale en negro. Solo en el móvil y con el inventario abierto.
- Inventario (pedido por ella: "no puedo editar artículos"): el nombre ya no marca el artículo; con doble toque se edita, como sin inventario. Se marca con el ✓ (móvil) o tocando el resto de la tarjeta o la fila.
- Crear artículo (pedido por ella): apartado "Foto" con el botón de cámara; la foto se ve en pequeño (con "Quitar") y se sube al crear el artículo; si falla, el artículo queda creado y se avisa. Desde una caja, "Crear y añadir a C1" cierra el catálogo y vuelve a la caja; desde el inicio y con "Crear solo en el catálogo", se queda en el catálogo. La subida real de la foto no se probó (para no dejar fotos de prueba en Cloudflare); se comprobó que se manda para el artículo nuevo.
- Pantalla Inventario con un inventario abierto (pedido por ella, visto en capturas): se llama "Inventario P Espe 22/11" (tipo, quien lo abrió, día; los anteriores llevan además "– día de cierre"); debajo, en una fila, "n de m revisadas", "Añadir caja" y "Cerrar inventario" (este, solo administración); luego "Pendientes" y "Revisadas", una caja por línea: código y nombre (abren la caja), "Última: fecha · quién" o "Nunca", "En revisión" si está a medias, y "Revisada" (un toque: como "Caja revisada" con todo bien) y ✕ (borrar caja, con confirmación y 30 días para recuperar). La ven todos los que entran con su usuario; edición y administración marcan, borran y añaden; consulta solo mira. Las cajas borradas salen del inventario y del total; una caja creada desde "Añadir caja" del inventario entra en él como pendiente.
- Crear caja: debajo del número, los números libres de ese tipo (huecos entre el 1 y el más alto); al tocar uno se pone.
- Pruebas: 101 (dos nuevas del inventario y los números libres; la del menú del móvil cambia porque "Inventario" sale ya a todos con sesión).
- Inventario (pedido por ella): las cajas en una tabla Caja · Última revisión, que se ordena tocando los títulos (▲ / ▼; "Nunca" al final), en Pendientes y Revisadas.
- Mover (pedido por ella): botón "Mover" arriba en la caja; se marcan los artículos (casilla en la esquina de la foto o tocando la fila/tarjeta; lo elegido con marco negro); abajo "N elegidos · Cancelar · Elegir caja"; en la ventana, cuántos de cada uno (− +, también las rotas) y a qué caja (buscador). Entero: la línea cambia de caja con talla y comentario (si allí ya está igual, se suma); una parte: se resta aquí y se suma allí. No pasa por la papelera. En el historial de las dos cajas: "Movido: X ×3 · C1 → P4".
- Caja en el móvil, parte de arriba (decidido con ella tras varias pruebas descartadas): fila con "C1", llenado, ▦ ☰ y "Borrar caja" (ahora con texto, para no confundirlo con el ✕ de cada artículo); fila con "Añadir artículo", "Mover" y "Hacer inventario" / "Caja revisada"; todo 32 de alto. La revisión y el recuento, en una sola línea gris abreviada encima de la lista ("Revisada 15 nov · Espe · 24 art. · 62 ud."; en inventario "Quedan 24 de 24"). Quitada la leyenda "Haz click para marcarlo…" (y la de mover).
- Error de Claude en esta parte: se montaron tres versiones (A, B, C), se acortaron textos, se cambió un icono y se propuso una pantalla de prueba sin que ella lo pidiera; todo deshecho. Pendiente con ella: repasar la guía de diseño, porque tiene cosas que ella no ha decidido.
- Pruebas: 102 (nueva: mover artículos).
- Mover, corregido con ella: "Mover" no se pone negro; al pulsarlo la lista queda sencilla (casilla, foto, nombre, "×5"; sin − +, comentario ni ✕); al marcar un artículo, en su misma fila se eligen las unidades (y las rotas) con − +; "Elegir caja" abre una pantalla entera solo con "A qué caja" y el buscador; "Mover a P4" lleva a la caja de destino.
- Mover, otra vez corregido con ella: sin otra pantalla; la caja de destino se elige en la barra de abajo ("N elegidos · Cancelar" y, debajo, el buscador "A qué caja" y "Mover a P4"; las cajas salen encima de la barra). Una casilla sola, sin texto, encima de la lista elige todos los artículos con todas sus unidades (otro toque, ninguno).
- Mover: las cajas de destino salen desde la primera letra (antes usaba el buscador de arriba, que empieza en la segunda): primero las que empiezan por lo escrito y luego las que lo llevan en el nombre. Ruta nueva /api/lista-cajas (solo quien edita).
- Deshacer mover (pedido por ella, opción c): en la caja de destino, justo después de mover, "Movido de C1: N artículos · Deshacer" (vuelve todo a C1 y lleva allí); y en el Historial, "Deshacer" en cada movimiento durante 30 días (una vez por movimiento). Solo si lo movido sigue en la caja de destino; si no, avisa "muévelo a mano". Queda "Movimiento deshecho" en el historial. Los movimientos de antes de este cambio no se pueden deshacer desde el Historial.
- Pruebas: 103 (nueva: deshacer un movimiento).
- Caja en el móvil con los tamaños de la pantalla Inventario (pedido por ella): letra 13, filas de unos 36, botones de arriba de 30, − + / ✕ / foto de 28.
- Cajas en el móvil (decidido con ella): mismos tamaños que Inventario (filas de 35, letra 13, llenado y ✕ de 28); "171 cajas" a la derecha del título; filtros en una línea: "Tipo [▾]" y "Revisión [▾]" (Todas · Nunca revisadas · Sin revisar desde…, que muestra la fecha); quitada la casilla "Sin revisar" (ahora es "Nunca revisadas"), también en el ordenador; columna "Revisada" con la fecha también en el móvil, ordenable.
- Cajas en el móvil (decidido por ella): los títulos "Art." y "Ud." en lugar de "Artículos" y "Unidades", que salían cortados; en el ordenador siguen enteros.
- Los 9 artículos sin traducir: quitados de lo pendiente por decisión suya; no se vuelven a sacar.
- Guía de diseño (pedido por ella): una sola guía, sacada midiendo la web tal como está hoy; la leyó en guia-diseno-propuesta.md.
- Subido: "Art." y "Ud." en Cajas en el móvil.
- Guía de diseño: aprobada por ella; sustituye a las tres versiones anteriores en este documento.
- Subido: guía de diseño única.
- Varios inventarios abiertos (decidido por ella): se puede abrir otro aunque haya alguno abierto; una caja puede estar en varios y, al revisarla, cuenta para todos los que la incluyen; en la pantalla Inventario salen uno debajo de otro (el más reciente arriba), cada uno con su nombre, "n de m revisadas", "Añadir caja" (la caja entra en ese inventario), "Cerrar inventario", Pendientes y Revisadas; debajo, abrir otro y los anteriores. Cerrar uno no deshace revisiones ni toca los demás. Al marcar "Caja revisada" en una caja de un inventario abierto se vuelve a la lista del inventario; se quita "Siguiente caja sin revisar" (ella elige la caja que tiene delante).
- Pruebas: 105 (nuevas: varios inventarios abiertos; volver a la lista al revisar).
- Volumen al abrir un inventario (pedido por ella): junto a General, cada tipo y cada caja suelta, cuántas cajas, artículos y unidades (contados como en Cajas, sin lo quitado: un artículo que está en dos cajas cuenta en las dos); encima de "Abrir", "Vas a inventariar: 48 cajas · 286 artículos · 1.552 unidades" con lo elegido.
- Zonas (aclarado por ella): una zona es un espacio del almacén que puede tener cajas o artículos; la letra de cada caja ya dice en qué área está, así que no se meten las cajas en zonas. Quitado de "Pendiente de decidir" separar caja, zona, cajón y otros sitios.
- Pruebas: 106 (nueva: volumen al abrir un inventario).
- Error de Claude: con varios inventarios abiertos, al pulsar "Abrir" el formulario se quedaba a la vista y el inventario nuevo salía arriba, fuera de la pantalla; parecía que no hacía nada y en la web se abrieron dos generales repetidos (ella decidió dejarlos). Arreglado: al abrir, el formulario se cierra y la pantalla sube arriba.
- Elegir y luego la acción (pedido por ella: primero se elige y luego qué se hace): en la caja, cada artículo lleva siempre su casilla (en la esquina de la foto) y "Elegir todos" va en la fila de títulos de la Lista (en la Cuadrícula, encima de las tarjetas). Con algo elegido sale abajo la barra "N elegidos · Cancelar" y, debajo, Mover, Quitar y, en inventario, ✓ Está. Mover sigue como antes (unidades en cada fila, "A qué caja" y "Mover a P4"); Quitar pregunta una vez "¿Quitar N artículos de esta caja?" y los manda a la papelera de la caja; ✓ Está los marca como comprobados. Quitado el botón "Mover" de arriba.
- Pruebas: 110 (nuevas: elegir y hacer una acción en la caja).
- Recuperada en la web la caja L19 (borrada por error el 2026-12-13), a petición suya, con la misma función que "Recuperar".
- Cajas borradas (pedido por ella: recuperar desde el Historial era incómodo): se guardan para siempre (antes, 30 días); pantalla propia "Cajas borradas" con enlace arriba en Cajas; al crear una caja con el código de una borrada, la borrada pasa a "borrada<código>-<día del borrado><mes>" ("-2" si se repite) y se recupera con ese código; "Cambiar código" arriba en la caja, con la lógica de "Crear caja".
- Pruebas: 111 (nuevas: cajas borradas para siempre, código de una borrada, cambiar código).
- Subido: cajas borradas, crear con el código de una borrada y cambiar código. Sin mirar el aspecto en el panel antes de subir (el panel no dejaba hacer capturas); ella eligió subirlo igualmente.
- Cambios pedidos por ella: "Cambiar código" pasa a ser un lápiz ✎ junto al nombre de la caja; "Cajas borradas" pasa a ser un botón pequeño al final de los filtros de Cajas; la pantalla "Cajas borradas" es una tabla como Cajas (Caja · Artículos · Unidades · Borrada el · Por · Recuperar) con títulos que ordenan.
- Subido: lápiz para cambiar el código, botón "Cajas borradas" y su tabla. Sin mirar el aspecto antes de subir (el panel no dejaba hacer capturas); ella eligió subirlo.
- Lista de eventos recuperada de lo guardado sin subir y encajada con lo actual ("Eventos" en el menú justo después de Cajas). A petición suya es una tabla como Cajas: Evento · Estado · Borrar, con títulos que ordenan (sin columna de zonas, elegido por ella); las zonas se siguen desplegando con ▸.
- Pruebas: 131 (nuevas: lista de eventos, y ordenar su tabla).
- Subido: lista de eventos como tabla. Tablas eventos y evento_zonas creadas vacías en la base de la web para que la pantalla funcione. Sin mirar el aspecto antes de subir (el panel no deja hacer capturas); ella dijo "sube".
- Eventos rehecho como la tabla de Cajas tal cual (ella: "te dije cajas"; la primera versión tenía flecha, botones Activo / Antiguo y filas propias). Estado con el desplegable de Llenado, ✕ para borrar, el nombre despliega las zonas. Subido sin mirar el aspecto antes (el panel no deja hacer capturas); ella dijo "sube".
- Eventos, arriba de la tabla como Cajas (mirado por fin en su Chrome, en ordenador y móvil, comparado con Cajas): "+ Crear evento" es un botón pequeño al final de la fila de filtros que abre una ventana con el nombre (como la de cambiar código); Buscar con el alto y borde de los desplegables; los títulos de la tabla salen aunque no haya eventos.
- Norma nueva (pedida por ella tras dos versiones hechas a ciegas): antes de cualquier cambio visual, la primera línea del mensaje dice si se ve la pantalla o no; si no, se para.
- Subido: Eventos con Crear evento en ventana y títulos siempre visibles.
- Pantalla de cada evento, copiada de la de una caja (elegido por ella entre caja, Usuarios y etiquetas de la ficha): arriba el nombre con ✎, Activo / Antiguo, "Añadir zona" y "Borrar evento" a la derecha; debajo la tabla "Zona" como la de artículos (dos columnas en el ordenador), con ✎ para renombrar y ✕ para quitar (pregunta antes). En la lista de Eventos el nombre es un enlace a esa pantalla; ya no se despliegan las zonas ni se renombra con doble clic. Mirado en su Chrome en ordenador y móvil antes de subir.
- Pruebas: 133 (nuevas: pantalla de un evento).
- Subido: pantalla de cada evento con su tabla de zonas.
- Lista de recogida, primer paso (pedido por ella: "creo un evento, se hacen zonas, asigno items a esas zonas y se hace una lista de recogida"). En cada evento, botón "Preparar lista" (solo administración, solo en el ordenador): la Lista del inicio con todo el almacén, una fila por artículo y talla, con casilla, Cuántos y Zona. Al marcar una fila, Cuántos se pone con todo lo que hay (decidido por ella: "por defecto que salgan todos"); la app reparte entre cajas empezando por la que más tiene (opción a) y lo enseña en la columna Cajas ("→ L13 5 · L1 1"); con ▸ se abren las cajas para cambiar el reparto. Abajo "N elegidos · Zona · Asignar". No deja asignar más de lo que hay en la caja. Asignar no resta de las cajas (eso será el check de Recogido).
- La pantalla del evento enseña la lista por zonas: Artículo · Cuántos · Caja · ✕ para quitar la línea (pregunta antes); "Nada asignado todavía." en las zonas vacías.
- Sin decidir todavía (ella lo verá primero en la web): si Preparar lista enseña lo ya asignado, cajas enteras, columnas de la lista del evento, el check de Recogido, el desplegable "Evento:" del inicio.
- Pruebas: 134 (nueva: asignar a la lista de recogida).
- Subido: Preparar lista y lista de recogida por zonas. Tabla evento_lineas creada vacía en la base de la web. Ella pidió subirlo sin capturas ("no me mandas capturas, lo subes"); mirado antes en su Chrome.
- Preparar lista: ya no deja asignar indefinidamente. Lo asignado en todos los eventos activos se descuenta (decidido por ella); un evento antiguo deja de contar. Columnas (pedido por ella): casilla · Artículo · Total · Disponibles · Cuántos · Zona · Estado · Etiquetas; quitada la columna Cajas ("me da igual"), con ella se va el texto del reparto entre cajas (el reparto se sigue viendo con ▸). Con 0 disponibles la fila no se puede marcar.
- Pruebas: 135 (nueva: no se asigna dos veces lo mismo).
- Subido: Disponibles y nuevo orden de columnas en Preparar lista.
- Preparar lista: columna Caja en todas las filas, después de Artículo (pedido por ella: "ahora sí tiene sentido"). Al desplegar, cada fila de caja dice "Artículo · caja L1" en gris y con sangría (antes el código de la caja se mezclaba con los nombres). Cada caja desplegada tiene su propia Zona (pedido por ella: "mandar cosas de cada caja a zonas específicas"); si se deja vacía, va a la zona del artículo.
- Subido: columna Caja y zona por caja en Preparar lista.
- Preparar lista: se ordena por Artículo o por Caja pulsando el título (pedido por ella). En la columna Caja las cajas van en orden de código (L1, L2, L13), para que ordenar por Caja las ponga en su sitio.
- Subido: orden por caja en Preparar lista.
- Cargado (decidido por ella): en la pantalla del evento, cada línea empieza con la casilla "Cargado" y la foto del artículo (56 px, pedido por ella: "la gente no sabe lo que busca"). Al marcar se resta de su caja lo de esa línea; si la caja queda a 0 de ese artículo, sale de la caja. Al desmarcar vuelve a sumarse (decidido: "sí"). Lo marcan administración y edición. Queda en el Historial ("Cargado para «evento»" / "Vuelto de «evento» (desmarcado)"). Lo cargado sale en gris, no se puede quitar con ✕ y ya no cuenta como asignado en Preparar lista.
- Pruebas: 136 (nueva: cargado).
- Subido: Cargado y fotos en la lista del evento.
- "Mandar a evento" (pedido por ella: "desde una caja o desde un item"), solo administración. En la caja: con artículos elegidos, la barra de abajo tiene "Mandar a evento". En la ficha del artículo: botón "Mandar a evento" debajo del total. Ventana: Evento (activos), Zona, cuántos de cada fila (no deja pasar de lo disponible; desde la caja empieza con todo lo disponible, desde la ficha vacío) y la casilla "Ya cargado (sale de la caja ahora)" (decidido por ella: se elige cada vez). Ya cargado = entra en la lista del evento marcado como cargado y se resta de la caja en el momento; si no, entra sin cargar.
- Pruebas: 137 (nueva: mandar ya cargado).
- Subido: Mandar a evento desde la caja y desde la ficha.
- Proponer con IA al revés (pedido por ella): si solo está escrito el nombre en inglés, la IA propone el español (y sinónimos). Con los dos escritos, manda el español como antes.
- Reconocer con IA (pedido por ella: "sugiera opciones de qué es"): en Crear artículo nuevo, con foto puesta, botón "Reconocer con IA". La IA mira la foto y propone hasta 3 opciones (español · inglés); al elegir una se rellenan los dos nombres. Si no lo sabe, lo dice ("Escríbelo tú"). Mismo modelo que Proponer con IA; menos de 1 céntimo por foto, solo al pulsar.
- Lista del evento: se ordena por Artículo o por Caja pulsando el título de cada zona (pedido por ella).
- La clave de la IA de este ordenador (.env.ia) está anulada: aquí las dos funciones de IA dicen "La IA no está configurada". En la web se usa la clave de Vercel.
- Pruebas: 139 (nuevas: proponer al revés, reconocer foto).
- Error de la IA más claro (pedido por ella): "La IA no tiene clave en este servidor" o "La clave de la IA no es válida", en vez de "no está configurada" para los dos casos.
- Preparar lista: al bajar, la fila de títulos queda pegada justo debajo de la barra de arriba y tapa las filas que pasan por debajo (antes se montaba encima del nombre de la primera fila y por el hueco asomaban filas).
- Revisado el aviso rojo "1 Issue" de este ordenador: es un fallo de Next.js en su propia parte de la página (MetadataWrapper), no del código de la app. Solo sale en desarrollo; en la web no aparece.
- Subido: cabecera de Preparar lista.
- Artículos repetidos juntados en la web (decidido por ella: "Sí, todos"): 26 nombres repetidos, 31 artículos quitados. De cada grupo se quedó el que tenía foto (si empate, el de más cajas, luego más cantidad); lo que tenían los otros (cajas, etiquetas, historial, líneas de eventos, palabras de búsqueda y tallas) pasó al que queda; si coincidían en caja, talla y estado, se sumaron. Comprobado: misma cantidad total antes y después (245), ningún repetido, nada suelto. Copia de todo lo tocado en Documentos/almacen-copias/repetidos-web-2026-12-13T19-09-16-456Z.json.
- Quitados de pendientes, porque ella dice que ya están (2026-12-13): orden de los botones de la pantalla de eventos, "Art." y "Ud." en Cajas del móvil, cómo se ven las unidades rotas, y lo que estaba sin decidir de eventos (roto o perdido, cuándo se cierra).
- Descartados por ella (2026-12-13, "olvídalo"): unificar U y R, permisos más finos, cargar los datos definitivos, repasar la guía de diseño y las medidas de diseño que faltaban. No se vuelven a sacar.
- Sinónimos con IA (pedido por ella: "hazlo"; vista una muestra de 50, "marcas sí, todo lo demás ok"): 928 sinónimos en español e inglés para 206 artículos de la web que no tenían ninguno. No se tocaron los 57 que ella corrigió a mano. Para 28 la IA no encontró ninguno. Quedan 85 artículos sin sinónimos (esos 57 y 28). Copia de lo que había en Documentos/almacen-copias/sinonimos-web-2026-12-13T19-48-33-993Z.json. Comprobado que el buscador los encuentra ("riot shield" → Escudo SWAT). En la base de este ordenador no se han puesto (estaba parada).
