// Fuente de assets/js/actions.js. Editar en src/shared y ejecutar pnpm compile.
// Vincula los controles fijos una vez que su HTML ya existe.
function bindActions(actions) {
    const handlers = {
        openImport: () => document.querySelector('input[type=file][accept*="json"]').click(),
        print: () => window.print(),
        ...actions
    };
    for (const element of document.querySelectorAll('[data-action]')) {
        const name = element.dataset.action;
        if (!name || !Object.hasOwn(handlers, name))
            throw new Error('Missing action: ' + name);
        const type = element.matches('select, input') ? 'change' : 'click';
        element.addEventListener(type, handlers[name]);
    }
}
