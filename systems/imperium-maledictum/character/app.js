'use strict';
document.getElementById('importInput').addEventListener('change',importCharacterFile);
document.getElementById('dialogModal').addEventListener('click',event=>{if(event.target.id==='dialogModal')closeDialog()});
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape')return;
  if(quickOpen&&!quickElement('burnConfirm').hidden)cancelBurn();
  else if(quickOpen)toggleQuickManager(false);
  else closeDialog();
});
state.theme=readTheme();writeTheme(state.theme);requestAnimationFrame(()=>document.documentElement.classList.remove('theme-booting'));render();

bindSheetTabs(id => { activeTab=id; creationOpen=false; render(); });

bindActions({
  goHome: () => goHome(),
  selectCharacter: event => selectCharacter(event.currentTarget.value),
  addCharacter: () => addCharacter(),
  openDeleteModal: () => openDeleteModal(),
  exportCharacter: () => exportCharacter(),
  toggleTheme: () => toggleTheme(),
  toggleQuickManager: () => toggleQuickManager(),
  damage: () => adjustWounds(1),
  heal: () => adjustWounds(-1),
  addQuickCritical: () => addQuickCritical(),
  spendFate: () => adjustFate(-1),
  restoreFate: () => adjustFate(1),
  confirmBurn: () => confirmBurn(),
  cancelBurn: () => cancelBurn(),
  burnFate: () => burnFate(),
  gainCorruption: () => adjustCorruption(1),
  removeCorruption: () => adjustCorruption(-1),
  addMutation: () => addMutation(),
  setCondition: event => setCondition(event.currentTarget.value,1),
  restoreSession: () => restoreSession()
});
