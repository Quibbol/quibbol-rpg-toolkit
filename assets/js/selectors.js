const selectorItems = new WeakMap();
const LibraryOptions = Vue.defineComponent({
    name: 'LibraryOptions',
    props: {
        items: { type: Array, required: true },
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
function fillSelector(id, items, activeId, label) {
    const select = document.getElementById(id);
    if (!select)
        return;
    const previous = selectorItems.get(select);
    if (previous?.activeId === activeId && select.value === activeId && previous.options.length === items.length &&
        items.every((item, i) => item.id === previous.options[i].id && label(item) === previous.options[i].label))
        return;
    const options = items.map(item => ({ id: item.id, label: label(item) }));
    // Mantener el select nativo y sus eventos. Las opciones se actualizan
    // síncronamente antes de restaurar la selección de la biblioteca.
    Vue.render(Vue.h(LibraryOptions, {
        items: options,
        defaultId: id === 'characterSelect' ? activeId : undefined
    }), select);
    selectorItems.set(select, { activeId, options });
    select.value = activeId;
}
function mountGamePicker(container, initial, choose) {
    const selected = Vue.ref(initial);
    // El HTML inicial sigue siendo la única fuente de nombres y valores.
    const games = Array.from(container.querySelectorAll('input[name="game"]'), input => ({
        game: input.value,
        label: input.nextElementSibling.textContent,
        defaultChecked: input.defaultChecked
    }));
    Vue.createApp({
        name: 'GamePicker',
        setup() {
            return () => games.map(({ game, label, defaultChecked }) => Vue.h('label', { key: game }, [
                Vue.h('input', {
                    type: 'radio', name: 'game', value: game,
                    defaultChecked, checked: selected.value === game,
                    onChange: () => choose(game)
                }),
                Vue.h('span', label)
            ]));
        }
    }).mount(container);
    return (game) => { selected.value = game; };
}
