// Preferencia visual independiente del tema y de los datos de las partidas.
(() => {
  const key = 'quibbolRpgToolkit:game';
  const root = document.documentElement;
  const normalize = value => value === 'imperium-maledictum' ? value : 'dnd-5e-2024';
  const read = () => {
    try { return normalize(localStorage.getItem(key)); }
    catch { return 'dnd-5e-2024'; }
  };
  // Al abrir HTML locales, cada archivo puede tener su propio almacenamiento.
  const fileGame = location.protocol === 'file:' && new URLSearchParams(location.search).get('game');
  function display(game) {
    root.dataset.game = game;
    const radio = document.querySelector('input[name="game"][value="' + game + '"]');
    if (radio) radio.checked = true;
  }
  function sync() { display(fileGame ? normalize(fileGame) : read()); }
  sync();
  document.addEventListener('change', event => {
    if (!event.target.matches('#gamePicker input[name="game"]')) return;
    const game = normalize(event.target.value);
    if (document.startViewTransition && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      document.startViewTransition(() => display(game));
    } else {
      display(game);
    }
    try { localStorage.setItem(key, game); } catch {}
  });
  window.addEventListener('pageshow', sync);
  window.addEventListener('storage', event => {
    if (event.key === key) sync();
  });
})();
