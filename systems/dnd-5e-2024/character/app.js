function syncSharedTheme(){
  const sharedTheme=readThemePreference(state.theme);
  if(sharedTheme===state.theme)return;
  writeThemePreference(sharedTheme);
  state.theme=sharedTheme;
  autoSave();
  render();
}
watchTheme(syncSharedTheme);
render();
window.addEventListener('load',()=>{
  updateCombatButtonPosition();
  initCombatOverlay();
});
window.addEventListener('resize',updateCombatButtonPosition);
window.addEventListener('scroll',updateCombatButtonPosition,{passive:true});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&document.getElementById('combatModal')?.classList.contains('open')){
    closeCombatManager();
  }
});

bindSheetTabs(id => { activeTab=id; render(); });

bindActions({
  goToMainMenu: () => goToMainMenu(),
  selectCharacter: event => selectCharacter(event.currentTarget.value),
  addCharacter: () => addCharacter(),
  deleteCharacter: () => deleteCharacter(),
  exportState: () => exportState(),
  toggleTheme: () => toggleTheme(),
  closeRest: () => closeRest(),
  applyRest: () => applyRest(),
  toggleCombatManager: () => toggleCombatManager()
});
