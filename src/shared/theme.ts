// Fuente de assets/js/theme.js. Editar en src/shared y ejecutar pnpm compile.
type Theme = 'light' | 'dark';
interface ThemePreference { theme: Theme; updatedAt: number }
function parseThemePreference(raw: string | null): ThemePreference | null{
  if(!raw)return null;
  try{
    const value=JSON.parse(raw);
    if(value&&(value.theme==='dark'||value.theme==='light'))return {theme:value.theme,updatedAt:Number(value.updatedAt)||0};
  }catch(error){
    if(raw==='dark'||raw==='light')return {theme:raw,updatedAt:0};
  }
  return null;
}
function readThemePreference(fallback: string | null = 'dark'): Theme{
  const urlTheme=new URLSearchParams(location.search).get('theme');
  if(urlTheme==='dark'||urlTheme==='light'){
    try{const cleanUrl=new URL(location.href);cleanUrl.searchParams.delete('theme');history.replaceState(null,'',cleanUrl.href);}catch(error){}
    return urlTheme;
  }
  return savedTheme() || (fallback==='light'?'light':'dark');
}
function savedTheme(allowLegacyWindow=false){
  let stored=null;
  try{stored=parseThemePreference(toolkitStorage.theme.read());}catch(error){}
  const name=String(window.name||'');
  const prefixes=[toolkitStorage.theme.windowPrefix];
  if(allowLegacyWindow) prefixes.push(toolkitStorage.theme.legacyWindowPrefix);
  const prefix=prefixes.find(value=>name.startsWith(value));
  const fromWindow=prefix ? parseThemePreference(name.slice(prefix.length)) : null;
  const newest=[stored,fromWindow].filter(value => value !== null).sort((a,b)=>b.updatedAt-a.updatedAt)[0];
  return newest?.theme;
}
function writeThemePreference(theme: Theme){
  const preference: ThemePreference={theme:theme==='light'?'light':'dark',updatedAt:Date.now()};
  const serialized=JSON.stringify(preference);
  try{toolkitStorage.theme.write(serialized);}catch(error){}
  try{window.name=toolkitStorage.theme.windowPrefix+serialized;}catch(error){}
  return preference.theme;
}

// Antes del primer pintado se conserva el parámetro de tema para la aplicación.
(()=>{
  const root=document.documentElement;
  root.classList.add('theme-booting');
  if(location.protocol!=='file:'&&/\/index\.html$/i.test(location.pathname)){
    const cleanMenuUrl=new URL(location.href);
    cleanMenuUrl.pathname=cleanMenuUrl.pathname.replace(/index\.html$/i,'');
    history.replaceState(null,'',cleanMenuUrl.href);
  }
  const page = (document.currentScript as HTMLScriptElement).dataset.page;
  let fallback = 'dark';
  try {
    const legacy = toolkitStorage.theme.legacy(page);
    if (legacy === 'dark' || legacy === 'light') fallback = legacy;
  } catch {}
  const urlTheme=page!=='imperium' && new URLSearchParams(location.search).get('theme');
  root.dataset.theme=urlTheme==='light'||urlTheme==='dark'?urlTheme:(savedTheme(page!=='imperium')||fallback);
})();
