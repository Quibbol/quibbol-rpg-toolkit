function chooseImportConflict(kind, name, language = 'es') {
    let overlay = document.getElementById('importConflictOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'importConflictOverlay';
        overlay.className = 'import-conflict-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-hidden', 'true');
        overlay.innerHTML = `<div class="import-conflict-dialog"><div class="import-conflict-heading"><span class="import-conflict-symbol" aria-hidden="true">!</span><div><h3 data-role="title"></h3></div></div><p class="import-conflict-message" data-role="message"></p><div class="import-conflict-actions"><button type="button" data-choice="cancel"></button><button type="button" class="import-conflict-copy" data-choice="copy"></button><button type="button" class="primary" data-choice="update"></button></div></div>`;
        document.body.appendChild(overlay);
    }
    const english = language === 'en';
    overlay.querySelector('[data-role="title"]').textContent = english ? 'Import conflict' : 'Conflicto de importación';
    overlay.querySelector('[data-role="message"]').textContent = english
        ? `The ${kind === 'world' ? 'world' : 'character'} "${name}" already exists, but the imported file contains changes. What would you like to do?`
        : `El ${kind === 'world' ? 'mundo' : 'personaje'} "${name}" ya existe, pero el archivo importado contiene cambios. ¿Qué quieres hacer?`;
    overlay.querySelector('[data-choice="cancel"]').textContent = english ? 'Cancel' : 'Cancelar';
    overlay.querySelector('[data-choice="copy"]').textContent = english ? 'Create new entry' : 'Crear nueva entrada';
    overlay.querySelector('[data-choice="update"]').textContent = english ? 'Update local copy' : 'Actualizar copia local';
    return new Promise(resolve => {
        let settled = false;
        const finish = (choice) => {
            if (settled)
                return;
            settled = true;
            overlay.classList.remove('open');
            overlay.setAttribute('aria-hidden', 'true');
            document.removeEventListener('keydown', handleKey);
            resolve(choice);
        };
        const handleKey = (event) => { if (event.key === 'Escape')
            finish('cancel'); };
        overlay.querySelectorAll('[data-choice]').forEach(button => { button.onclick = () => finish(button.dataset.choice); });
        overlay.onclick = event => { if (event.target === overlay)
            finish('cancel'); };
        document.addEventListener('keydown', handleKey);
        overlay.classList.add('open');
        overlay.setAttribute('aria-hidden', 'false');
        requestAnimationFrame(() => overlay.querySelector('[data-choice="update"]')?.focus());
    });
}
