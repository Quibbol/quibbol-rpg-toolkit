function togglePlayerPanel(force){
  const overlay=document.getElementById('playerOverlay');
  const button=document.getElementById('playerButton');
  const open=(typeof force==='boolean') ? force : !overlay.classList.contains('open');

  if(open){ toggleNotesPanel(false); toggleNpcCodexPanel(false); }

  overlay.classList.toggle('open',open);
  button.classList.toggle('open',open);
  document.body.classList.toggle('player-panel-open',open);
  setPanelButton(button, open, '♟', 'personajes jugadores');

  if(open) renderPlayerCharacters();
}

function toggleNotesPanel(force){
  const overlay=document.getElementById('notesOverlay');
  const button=document.getElementById('notesButton');
  const open=(typeof force==='boolean') ? force : !overlay.classList.contains('open');

  if(open){ togglePlayerPanel(false); toggleNpcCodexPanel(false); }

  overlay.classList.toggle('open',open);
  button.classList.toggle('open',open);
  document.body.classList.toggle('notes-panel-open',open);
  setPanelButton(button, open, '🕮', 'notas');
}


closeOnBackdrop('playerOverlay', () => togglePlayerPanel(false), undefined, true);
closeOnBackdrop('npcCodexOverlay', () => toggleNpcCodexPanel(false), undefined, true);
closeOnBackdrop('notesOverlay', () => toggleNotesPanel(false), undefined, true);

bindActions({
  goToMainMenu: () => goToMainMenu(),
  selectWorldFile: event => selectWorldFile(event.currentTarget.value),
  renameWorldFile: () => renameWorldFile(),
  addWorldFile: () => addWorldFile(),
  deleteWorldFile: () => deleteWorldFile(),
  exportState: () => exportState(),
  toggleTheme: () => toggleTheme(),
  toggleLanguage: () => toggleLanguage(),
  importState: importState,
  openEventCreationDialog: () => openEventCreationDialog(),
  openRegionCreationDialog: () => openRegionCreationDialog(),
  toggleFloatingNav: () => toggleFloatingNav(),
  togglePlayerPanel: () => togglePlayerPanel(),
  addPlayerCharacter: () => addPlayerCharacter(),
  toggleNpcCodexPanel: () => toggleNpcCodexPanel(),
  addImportantNpc: () => addImportantNpc(),
  toggleNotesPanel: () => toggleNotesPanel(),
  addLog: () => addLog()
});
