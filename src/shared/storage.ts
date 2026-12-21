// El acceso al navegador se aplaza hasta cada operación. Así se conservan
// los manejadores de errores de cada página si el almacenamiento está bloqueado.
interface StorageAdapter {
  read(key: string): string | null;
  write(key: string, value: string): void;
  watch(key: string, notify: (value: string | null) => void): () => void;
}

const localAdapter: StorageAdapter = {
  read: key => localStorage.getItem(key),
  write(key, value) {
    // Comparar con el valor real evita perder cambios de otra pestaña.
    if (localStorage.getItem(key) !== value) localStorage.setItem(key, value);
  },
  watch(key, notify) {
    const listener = (event: StorageEvent) => {
      if (event.key === key) notify(event.newValue);
    };
    window.addEventListener('storage', listener);
    return () => window.removeEventListener('storage', listener);
  }
};

function createToolkitStorage(adapter: StorageAdapter) {
  function text(key: string, legacyKey?: string) {
    return {
      read: () => adapter.read(key) ?? (legacyKey ? adapter.read(legacyKey) : null),
      write: (value: string) => adapter.write(key, value),
      watch: (notify: (value: string | null) => void) => adapter.watch(key, notify)
    };
  }

  // La normalización pertenece al sistema. Solo se copia un formato antiguo
  // después de que su lector haya devuelto una biblioteca válida.
  function library(key: string, legacyKey?: string) {
    const save = (data: object) => adapter.write(key, JSON.stringify(data));
    return {
      load<T extends object>(normalize: (raw: unknown) => T | null): T | null {
        const current = adapter.read(key);
        const raw = current ?? (legacyKey ? adapter.read(legacyKey) : null);
        const data = normalize(JSON.parse(raw ?? 'null'));
        if (data && current === null && legacyKey && raw !== null) save(data);
        return data;
      },
      save,
      watch: (notify: (value: string | null) => void) => adapter.watch(key, notify)
    };
  }

  const themeKey = 'quibbolRpgToolkit:theme';
  const oldTheme = 'appsRolTheme';
  const oldDnd = 'dnd2024CharacterManagerV1';
  const menuTheme = text('appsRolMenuTheme');
  const oldWorldTheme = 'ulpeTheme';
  const worldTheme = text('quibbolRpgToolkit:worldbuilding:theme', oldWorldTheme);
  const language = text('quibbolRpgToolkit:worldbuilding:language', 'ulpeLanguage');
  const worlds = library('quibbolRpgToolkit:worldbuilding:worlds:v1', 'ulpeWorldClockLibraryV1');
  const activeWorld = text('ulpeWorldClock');

  return {
    game: text('quibbolRpgToolkit:game'),
    theme: {
      ...text(themeKey, oldTheme),
      readCurrent: () => adapter.read(themeKey),
      windowPrefix: themeKey + ':',
      legacyWindowPrefix: oldTheme + ':',
      legacy(page?: string): string | null {
        if (page === 'menu') return menuTheme.read();
        if (page === 'world') return adapter.read(oldWorldTheme);
        if (page === 'dnd') return JSON.parse(adapter.read(oldDnd) ?? 'null')?.theme ?? null;
        return null;
      }
    },
    dnd: library('quibbolRpgToolkit:dnd-5e-2024:characters:v1', oldDnd),
    imperium: library('quibbolRpgToolkit:imperium-maledictum:characters:v1'),
    worlds: {
      ...worlds,
      theme: worldTheme,
      language,
      savePreferences(theme: Theme, locale: string) {
        worldTheme.write(theme);
        language.write(locale);
      },
      loadLegacyWorld(fallback: () => object) {
        const raw = activeWorld.read();
        return raw ? JSON.parse(raw) : fallback();
      },
      saveWithActiveWorld(data: object, active: object) {
        worlds.save(data);
        activeWorld.write(JSON.stringify(active));
      }
    }
  };
}

const toolkitStorage = createToolkitStorage(localAdapter);
