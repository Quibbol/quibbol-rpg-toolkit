function syncSharedTheme(){
  const sharedTheme=readThemePreference(currentTheme);
  if(sharedTheme===currentTheme)return;
  writeThemePreference(sharedTheme);
  currentTheme=sharedTheme;
  state.settings.theme=currentTheme;
  toolkitStorage.worlds.theme.write(currentTheme);
  persistWorldLibrary();
  applyTheme();
}
watchTheme(syncSharedTheme);
document.addEventListener("keydown",event=>{
  if(!(event.ctrlKey||event.metaKey) || event.shiftKey || event.key.toLowerCase()!=="z") return;
  if(document.querySelector(".import-conflict-overlay.open")) return;
  const target=event.target;
  if(target instanceof HTMLElement && (target.matches("input,textarea,[contenteditable='true']") || target.isContentEditable)) return;
  event.preventDefault();
  undoLastWorldChange();
});
render();
