// Fuente de assets/js/radial-reveal.js. Editar en src/shared y ejecutar pnpm compile.
function withRadialReveal(update) {
    if (!document.startViewTransition || !matchMedia('(prefers-reduced-motion: no-preference)').matches) {
        update();
        return;
    }
    const root = document.documentElement;
    document.startViewTransition(() => {
        // Evita que los colores sigan cambiando bajo la máscara radial.
        root.classList.add('revealing');
        try {
            update();
            void root.offsetWidth;
        }
        finally {
            root.classList.remove('revealing');
        }
    });
}
