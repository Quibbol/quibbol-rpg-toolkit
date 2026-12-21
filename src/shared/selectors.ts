// Vue solo recibe identificadores y textos. Los objetos de partida permanecen
// fuera del estado reactivo para conservar structuredClone y la exportación.
type SelectorItem = { id: string; label: string };
const selectorItems = new WeakMap<HTMLSelectElement, {activeId: string; options: SelectorItem[]}>();

const LibraryOptions = Vue.defineComponent({
  name: 'LibraryOptions',
  props: {
    items: { type: Array as import('vue').PropType<SelectorItem[]>, required: true },
    defaultId: String
  },
  setup(props) {
    return () => props.items.map(item => Vue.h('option', {
      key: item.id,
      value: item.id,
      defaultSelected: item.id === props.defaultId
    }, item.label));
  }
});

function fillSelector<T extends {id: string}>(
  id: string, items: T[], activeId: string, label: (item: T) => string
) {
  const select = document.getElementById(id) as HTMLSelectElement | null;
  if (!select) return;
  const previous = selectorItems.get(select);
  if (previous?.activeId === activeId && select.value === activeId && previous.options.length === items.length &&
      items.every((item,i) => item.id === previous.options[i].id && label(item) === previous.options[i].label)) return;
  const options = items.map(item => ({id:item.id, label:label(item)}));
  // Mantener el select nativo y sus eventos. Las opciones se actualizan
  // síncronamente antes de restaurar la selección de la biblioteca.
  Vue.render(Vue.h(LibraryOptions, {
    items: options,
    defaultId: id === 'characterSelect' ? activeId : undefined
  }), select);
  selectorItems.set(select, {activeId, options});
  select.value = activeId;
}

function mountGamePicker(container: HTMLElement, initial: GameSystem, choose: (game: GameSystem) => void) {
  const selected = Vue.ref(initial);
  // El HTML inicial sigue siendo la única fuente de nombres y valores.
  const games = Array.from(container.querySelectorAll<HTMLInputElement>('input[name="game"]'), input => ({
    game: input.value as GameSystem,
    label: input.nextElementSibling!.textContent,
    defaultChecked: input.defaultChecked
  }));
  Vue.createApp({
    name: 'GamePicker',
    setup() {
      return () => games.map(({game, label, defaultChecked}) => Vue.h('label', {key: game}, [
        Vue.h('input', {
          type: 'radio', name: 'game', value: game,
          defaultChecked, checked: selected.value === game,
          onChange: () => choose(game)
        }),
        Vue.h('span', label)
      ]));
    }
  }).mount(container);
  return (game: GameSystem) => { selected.value = game; };
}
