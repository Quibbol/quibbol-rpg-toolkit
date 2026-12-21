import { readFileSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';

// Solo se usan textos y acciones fijos del proyecto. Los nombres de las partidas
// se insertan en el selector en tiempo de ejecución mediante textContent.
const pages = {
  'index.html': {
    title: 'Quibbol&rsquo;s RPG Toolkit', subtitle: 'Herramientas para tus partidas',
    icon: 'icons8-icosahedron-64.png', menu: true
  },
  'tools/worldbuilding/index.html': {
    title: 'Panel de Mundo', subtitle: 'Archivo de mundos', icon: 'favicon-light.png',
    world: true, home: 'goToMainMenu', remove: 'deleteWorldFile', download: 'exportState'
  },
  'systems/dnd-5e-2024/character/index.html': {
    title: 'Dungeons &amp; Dragons', icon: 'favicon-light.png',
    home: 'goToMainMenu', remove: 'deleteCharacter', download: 'exportState'
  },
  'systems/imperium-maledictum/character/index.html': {
    title: 'Imperium Maledictum', icon: 'icons8-icosahedron-64.png',
    home: 'goHome', remove: 'openDeleteModal', download: 'exportCharacter'
  }
};

function iconButton(action, title, symbol, variant = '', label = title) {
  return `<button class="btn icon${variant}" type="button" data-action="${action}" title="${title}" aria-label="${label}">${symbol}</button>`;
}

function toolbar(page) {
  const {world, home, remove, download} = page;
  const item = world ? 'mundo' : 'personaje';
  const file = world ? 'mundo' : 'ficha';
  const controls = [
    iconButton(home, 'Volver al menú principal', '<span class="home-glyph" aria-hidden="true">⌂</span>'),
    world
      ? '<select id="worldFileSelect" aria-label="Mundo activo" data-action="selectWorldFile"></select>'
      : '<select id="characterSelect" aria-label="Personaje activo" data-action="selectCharacter"></select>',
    world && iconButton('renameWorldFile', 'Renombrar mundo', '✎'),
    iconButton(world ? 'addWorldFile' : 'addCharacter', 'Nuevo ' + item, '<span class="header-create-glyph" aria-hidden="true">＋</span>', ' primary'),
    iconButton(remove, 'Eliminar ' + item, '<span class="header-delete-glyph" aria-hidden="true">×</span>', ' danger'),
    `<button class="btn" type="button" data-action="${download}" title="Exportar ${file}">⇩ <span>JSON</span></button>`,
    iconButton('openImport', 'Importar ' + file, '⇧'),
    iconButton('print', 'Imprimir o guardar como PDF', '▣', '', 'Imprimir'),
    '<button id="themeToggle" class="btn icon" type="button" data-action="toggleTheme" title="Cambiar tema" aria-label="Cambiar tema"><span class="theme-glyphs" aria-hidden="true">◐</span></button>',
    world && '<button id="languageToggle" class="btn icon" type="button" data-action="toggleLanguage" title="Cambiar idioma" aria-label="Cambiar idioma" hidden><span class="language-glyph">ES</span></button>',
    '<span class="save-state" aria-hidden="true"></span>'
  ];
  return `<div class="toolbar">
    ${controls.filter(Boolean).join('\n    ')}
  </div>`;
}

function header(page, file) {
  const icon = posix.relative(posix.dirname(file), 'assets/icons/' + page.icon);
  const controls = page.menu
    ? '<button id="themeToggle" class="theme-toggle" type="button" title="Cambiar a modo claro" aria-label="Cambiar a modo claro"><span aria-hidden="true">☾</span></button>'
    : toolbar(page);
  const input = page.menu ? '' : page.world
    ? '<input id="importFile" type="file" accept=".json,application/json" hidden data-action="importState">'
    : '<input id="importInput" type="file" accept=".json,application/json" hidden>';
  return `<header class="topbar">
  <div class="brand">
    <div class="seal" aria-hidden="true"><img src="${icon}" alt=""></div>
    <div><h1>${page.title}</h1><small>${page.subtitle ?? 'Archivo de personajes'}</small></div>
  </div>
  ${controls}${page.world ? '\n  ' + input : ''}
</header>${!page.world && input ? '\n' + input : ''}`;
}

for (const [file, page] of Object.entries(pages)) {
  const html = readFileSync(file, 'utf8');
  const region = /<!-- header:begin -->[\s\S]*?<!-- header:end -->/;
  if (!region.test(html)) throw new Error('Falta la cabecera de ' + file);
  const result = html.replace(region, () => `<!-- header:begin -->
${header(page, file)}
<!-- header:end -->`);
  if (result !== html) {
    if (process.argv.includes('--check')) throw new Error('Ejecuta pnpm compile para actualizar ' + file);
    writeFileSync(file, result);
  }
}
