// Preferencia visual independiente del tema y de los datos de las partidas.
(() => {
    const root = document.documentElement;
    const normalize = (value) => value === 'imperium-maledictum' ? value : 'dnd-5e-2024';
    const read = () => {
        try {
            return normalize(toolkitStorage.game.read());
        }
        catch {
            return 'dnd-5e-2024';
        }
    };
    // Al abrir HTML locales, cada archivo puede tener su propio almacenamiento.
    const fileGame = location.protocol === 'file:' && new URLSearchParams(location.search).get('game');
    let updatePicker;
    function display(game) {
        root.dataset.game = game;
        updatePicker?.(game);
    }
    function sync() { display(fileGame ? normalize(fileGame) : read()); }
    sync();
    document.addEventListener('DOMContentLoaded', () => {
        const picker = document.getElementById('gamePicker');
        if (!picker)
            return;
        updatePicker = mountGamePicker(picker, normalize(root.dataset.game ?? null), game => {
            withRadialReveal(() => display(game));
            try {
                toolkitStorage.game.write(game);
            }
            catch { }
        });
    }, { once: true });
    window.addEventListener('pageshow', sync);
    toolkitStorage.game.watch(sync);
})();
