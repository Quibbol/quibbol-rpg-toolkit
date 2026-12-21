# Quibbol’s RPG Toolkit

Aplicación web local para gestionar herramientas de partidas y fichas de distintos sistemas de rol.

## Estructura

- index.html: menú principal.
- tools/worldbuilding/: Panel de Mundo independiente de cualquier sistema.
- systems/dnd-5e-2024/character/: ficha de personaje de D&D 5e 2024.
- systems/imperium-maledictum/character/: ficha de personaje de Imperium Maledictum.
- assets/: recursos y utilidades compartidas.
- schemas/: contratos de las nuevas exportaciones JSON.

## Desarrollo local

Abre `index.html` directamente en el navegador. Conserva la estructura de carpetas al copiar la aplicación. Cada HTML enlaza recursos relativos y carga scripts clásicos en orden para funcionar también con `file://`, sin servidor ni compilación.

### Vite, TypeScript y Vue 3

Para desarrollar se ha probado Node.js 24 y pnpm 11.25.0. Desde la raíz del proyecto ejecuta `pnpm install --frozen-lockfile` al preparar una copia nueva.

| Comando | Resultado |
|---|---|
| `pnpm dev` | Compila TypeScript e inicia Vite. Al guardar una fuente TypeScript se recompila y se recarga la página. |
| `pnpm typecheck` | Comprueba los tipos sin escribir archivos. |
| `pnpm compile` | Compila TypeScript, prepara la copia local de Vue y actualiza las cabeceras estáticas. |
| `pnpm test` | Compila y verifica las páginas, los cálculos de Imperium Maledictum y los formatos JSON. |
| `pnpm build` | Genera y comprueba las cuatro páginas en `dist/`. |
| `pnpm preview` | Sirve la última compilación en local. |

Edita el menú y las utilidades compartidas en `src/shared/*.ts`. Los archivos correspondientes de `assets/js/` se generan automáticamente y deben acompañar a las fuentes para mantener la apertura directa de la aplicación. Los scripts específicos de las fichas y del Panel de Mundo se editan en sus carpetas JavaScript. Vite conserva su orden de carga y las rutas relativas.

El navegador separa los datos de las direcciones locales, los archivos y el sitio publicado. Para probar una partida en otro entorno, exporta e importa su JSON.

### Distribución optimizada

GitHub Actions ejecuta las pruebas y empaqueta `dist/` al actualizar `refactor-arquitectura`, `control` o `main`. Solo `main` despliega en GitHub Pages después de una compilación correcta. Antes de promover una versión, comprueba el resultado de `control` para el mismo contenido.

`pnpm build` genera una copia autónoma en `dist/`. Para distribuirla, copia la carpeta completa conservando las rutas relativas. Puedes abrir `dist/index.html` directamente o usar `pnpm preview` para probarla por HTTP.

`tools/distribution.mjs` agrupa los scripts clásicos, conserva el arranque del tema en la cabecera y mantiene los nombres globales que usan las plantillas. Vite minimiza el CSS y Terser el JavaScript de la aplicación. Los nombres de los recursos incluyen una huella de su contenido para reutilizar la caché entre versiones. Edita las fuentes y vuelve a compilar después de cada cambio.

### Integración progresiva de Vue

- `src/shared/selectors.ts` contiene los dos componentes de Vue. `GamePicker` toma los nombres y valores del menú inicial. `LibraryOptions` actualiza las opciones de los selectores de mundos y personajes sin reemplazar el control nativo.
- `game-preference.ts` sigue gestionando el sistema elegido, su persistencia y la animación. Las bibliotecas conservan sus propios datos. Vue recibe solo identificadores, etiquetas y la selección.
- `tools/vue-runtime.mjs` genera `assets/js/vue.runtime.js` con las funciones de Vue exportadas en `tools/vue-entry.js` y la licencia de Vue. Si se necesitan más funciones, añádelas a esa entrada y ejecuta `pnpm compile`. No se descarga nada al abrir las páginas.
- Las pruebas de componentes y de Imperium Maledictum usan jsdom. Para ejecutarlas instala antes las dependencias de desarrollo con pnpm.

### Almacenamiento local

`src/shared/storage.ts` define el servicio `toolkitStorage` y su adaptador síncrono de `localStorage`. Se carga antes del tema en las cuatro páginas. Usa `theme` y `game` para preferencias, y `worlds`, `dnd` e `imperium` para las bibliotecas. Los cambios de otras pestañas se reciben mediante `watch`, que devuelve una función para cancelar la suscripción.

Las bibliotecas siguen guardándose completas, con las mismas claves y formatos. Cada aplicación aporta su función de normalización a `load`. Las claves anteriores de D&D y mundos solo se consultan cuando falta la clave actual. El Panel también mantiene la copia compatible del mundo activo al llamar a `saveWithActiveWorld`. Los errores de lectura y escritura se propagan a los manejadores existentes de cada página.

Ejecuta `node tools/storage.test.cjs` después de compilar para probar el servicio con almacenamiento aislado. Un futuro adaptador asíncrono requerirá adaptar también la carga inicial y el autoguardado.

### Organización del código

- `tools/headers.mjs` contiene la plantilla y las variantes de cabecera. Edita ahí los títulos, iconos y controles fijos. Al compilar se sustituye únicamente la región entre `header:begin` y `header:end`. Vite también la regenera al guardar la plantilla durante el desarrollo.
- `assets/css/brand.css` define el sello, el título y la disposición general. `toolbar.css` añade la barra de herramientas de las fichas y del Panel. `application-header.css` conserva los botones de D&D y del Panel. Los colores y tamaños exclusivos del menú e Imperium Maledictum siguen en sus hojas propias.
- `src/shared/components.ts` reúne selectores, pestañas de ficha, indicador de tema, navegación al menú, descarga de JSON y controles de paneles laterales. El contenido de cada pestaña, las reglas de juego y los datos exportados los sigue decidiendo cada aplicación.
- `assets/js/theme.js` aplica el tema antes del primer pintado. `game-preference.js` conserva el sistema elegido. La transición se comparte mediante `radial-reveal.js` y `radial-reveal.css`.
- `assets/js/actions.js` conecta los controles fijos con las funciones de cada página mediante `data-action`. Los controles generados al renderizar se definen en sus propias vistas.
- `assets/js/json-formats.js` identifica y valida formatos. El Panel de Mundo y D&D también comparten el diálogo `import-conflict.js` y los estilos de diálogo y cabecera en `assets/css/`.
- El menú usa `assets/css/menu.css` y `assets/js/menu.js`. Las fichas y el Panel tienen su propio `styles.css`, vistas en `views.js`, edición en `editing.js` e importación y exportación en `files.js`.
- Cada ficha conserva sus reglas en `rules.js` y la normalización de personajes en `characters.js`. Los gestores están en `combat.js` (D&D) y `quick-manager.js` (Imperium Maledictum).
- En el Panel, `library.js` carga y normaliza los mundos. `generation.js`, `undo.js` y `log.js` gestionan la generación, el historial y el Registro del Director. Los paneles laterales se inicializan después de su marcado en `side-panels.js`.

Los scripts de una misma página comparten ámbito. Respeta el orden de carga de cada HTML, en especial las dependencias de las reglas antes de recuperar datos guardados.

### Comprobaciones con Node.js

```sh
node tools/pages.test.cjs
node tools/imperium-maledictum/calculos.test.cjs
```

Los JSON anteriores siguen siendo admitidos. Las nuevas exportaciones incorporan `_quibbolRpgToolkit` para identificar el módulo, el sistema y la versión del formato. También se siguen admitiendo `_archivoRol` y el identificador `archivo-de-rol` en archivos anteriores.
