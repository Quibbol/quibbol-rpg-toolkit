// Controles compartidos. Cada página conserva la gestión de sus datos.
function showTheme(theme: Theme, language = 'es') {
  document.documentElement.dataset.theme = theme;
  const button = document.getElementById('themeToggle');
  if (!button) return;
  const dark = theme === 'dark';
  const icon = button.querySelector('span');
  if (icon) icon.textContent = dark ? '☾' : '☀';
  button.title = language === 'en'
    ? (dark ? 'Switch to light mode' : 'Switch to dark mode')
    : (dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
  button.setAttribute('aria-label', button.title);
}

function watchTheme(sync: () => void) {
  window.addEventListener('pageshow', sync);
  toolkitStorage.theme.watch(sync);
}

function returnToMenu(path: string, save: () => void) {
  save();
  const url = new URL(path, location.href);
  if (url.protocol === 'file:') url.pathname += 'index.html';
  location.assign(url.href);
}

function showCharacterSelector(library: {characters: {id:string, name:string}[], activeId:string}) {
  fillSelector('characterSelect', library.characters, library.activeId, c => c.name || 'Sin nombre');
}

// Las pestañas se reconstruyen al renderizar. El manejador permanece en el contenedor.
function sheetTabs(tabs: [string, string][], active: string, extra = '') {
  const buttons = tabs.map(([id, label]) => {
    const selected = id === active;
    return `<button class="tab ${selected ? 'active' : ''}" aria-current="${selected ? 'page' : 'false'}" data-tab="${id}">${label}</button>`;
  });
  return `<nav class="tabs" aria-label="Secciones de la ficha">${buttons.join('')}${extra}</nav>`;
}

function bindSheetTabs(select: (id: string) => void) {
  document.getElementById('app')!.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const tab = event.target.closest<HTMLButtonElement>('nav.tabs button[data-tab]');
    if (tab?.dataset.tab) select(tab.dataset.tab);
  });
}

function setPanelButton(button: HTMLElement, open: boolean, symbol: string, name: string) {
  button.textContent = open ? '✕' : symbol;
  button.title = (open ? 'Cerrar ' : 'Abrir ') + name;
  button.setAttribute('aria-label', button.title);
  button.setAttribute('aria-expanded', String(open));
}

// Un arrastre iniciado dentro del panel no debe cerrarlo al soltar fuera.
const wiredOverlays = new WeakSet<HTMLElement>();
function closeOnBackdrop(id: string, close: () => void, panelSelector?: string, capture = false) {
  const overlay = document.getElementById(id);
  if (!overlay || wiredOverlays.has(overlay)) return;
  const panel = panelSelector ? overlay.querySelector(panelSelector) : null;
  if (panelSelector && !panel) return;
  wiredOverlays.add(overlay);
  let outside = false;
  overlay.addEventListener('pointerdown', event => {
    outside = panel ? !panel.contains(event.target as Node) : event.target === overlay;
  }, capture);
  overlay.addEventListener('pointercancel', () => { outside = false; }, capture);
  overlay.addEventListener('click', event => {
    if (outside && event.target === overlay) close();
    outside = false;
  });
}

function downloadJson(payload: object, filename: string, type = 'application/json') {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {type});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
