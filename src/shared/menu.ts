// Fuente de assets/js/menu.js. Editar en src/shared y ejecutar pnpm compile.
const root=document.documentElement;
const toggle=document.getElementById('themeToggle')!;

function renderThemeButton(){
  showTheme(root.dataset.theme as Theme);
}

function syncSharedTheme(){
  const sharedTheme=readThemePreference(root.dataset.theme);
  if(sharedTheme!==root.dataset.theme){
    writeThemePreference(sharedTheme);
    root.dataset.theme=sharedTheme;
    renderThemeButton();
  }
}

root.dataset.theme=readThemePreference(toolkitStorage.theme.legacy('menu'));
writeThemePreference(root.dataset.theme as Theme);
requestAnimationFrame(()=>root.classList.remove('theme-booting'));

toggle.addEventListener('click',()=>withRadialReveal(()=>{
  root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
  writeThemePreference(root.dataset.theme as Theme);
  renderThemeButton();
}));
document.querySelectorAll<HTMLAnchorElement>('.app-card').forEach(link=>link.addEventListener('click',()=>{
  writeThemePreference(root.dataset.theme as Theme);
  const destination=new URL(link.href,location.href);
  if(destination.protocol==='file:'&&/\/$/.test(destination.pathname))destination.pathname+='index.html';
  if(destination.protocol==='file:' && !link.dataset.sheet)destination.searchParams.set('game',root.dataset.game!);
  destination.searchParams.set('theme',root.dataset.theme!);
  link.href=destination.href;
}));
watchTheme(syncSharedTheme);
renderThemeButton();
