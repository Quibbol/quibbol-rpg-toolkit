function persistWorldLibrary(){
  const current=worldLibrary.worlds.find(file=>file.id===activeWorldId);
  if(current) current.state=structuredClone(state);
  worldLibrary.activeId=activeWorldId;
  toolkitStorage.worlds.saveWithActiveWorld(worldLibrary,state);
  const indicator=document.getElementById("worldSaveState");
  if(indicator) indicator.textContent=currentLanguage==="en"?"Saved":"Guardado";
}

function renderWorldSelector(){
  fillSelector("worldFileSelect", worldLibrary.worlds, activeWorldId, file =>
    file.state?.settings?.worldName || (currentLanguage==="en"?"Untitled world":"Mundo sin nombre"));
}

function selectWorldFile(id){
  const next=worldLibrary.worlds.find(file=>file.id===id);
  if(!next || id===activeWorldId) return;
  autoSave();
  activeWorldId=id;
  worldLibrary.activeId=id;
  state=normalizeState(structuredClone(next.state));
  state.settings.theme=currentTheme;
  currentLanguage=state.settings.language;
  resetActiveWorldUndoTracking(false);
  toolkitStorage.worlds.savePreferences(currentTheme,currentLanguage);
  persistWorldLibrary();
  render();
}

function addWorldFile(){
  const fallback=currentLanguage==="en"?"World "+(worldLibrary.worlds.length+1):"Mundo "+(worldLibrary.worlds.length+1);
  const requested=prompt(currentLanguage==="en"?"New world name:":"Nombre del nuevo mundo:",fallback);
  if(requested===null) return;
  autoSave();
  const fresh=structuredClone(DEFAULT_STATE);
  fresh.settings.worldName=String(requested).trim() || fallback;
  fresh.settings.theme=currentTheme;
  fresh.settings.language=currentLanguage;
  const id=createWorldFileId();
  const normalized=normalizeState(fresh);
  worldLibrary.worlds.push({id,state:normalized});
  activeWorldId=id;
  worldLibrary.activeId=id;
  state=normalized;
  resetActiveWorldUndoTracking(true);
  persistWorldLibrary();
  render();
}

function renameWorldFile(){
  const currentName=state.settings.worldName || "Mundo";
  const requested=prompt(currentLanguage==="en"?"World name:":"Nombre del mundo:",currentName);
  if(requested===null) return;
  state.settings.worldName=String(requested).trim() || currentName;
  state.settings.editingWorldName=false;
  autoSave();
  render();
}

function deleteWorldFile(){
  if(worldLibrary.worlds.length===1){
    alert(currentLanguage==="en"?"At least one world must exist.":"Debe existir al menos un mundo.");
    return;
  }
  const name=state.settings.worldName || "Mundo";
  if(!confirm((currentLanguage==="en"?"Delete ":"¿Eliminar ")+name+"?")) return;
  worldLibrary.worlds=worldLibrary.worlds.filter(file=>file.id!==activeWorldId);
  const next=worldLibrary.worlds[0];
  activeWorldId=next.id;
  worldLibrary.activeId=next.id;
  state=normalizeState(structuredClone(next.state));
  state.settings.theme=currentTheme;
  currentLanguage=state.settings.language;
  resetActiveWorldUndoTracking(false);
  persistWorldLibrary();
  render();
}
currentTheme = readThemePreference(currentTheme);
state.settings.theme = currentTheme;
writeThemePreference(currentTheme);
currentLanguage = state.settings.language;
toolkitStorage.worlds.savePreferences(currentTheme,currentLanguage);
document.documentElement.dataset.theme = currentTheme;
requestAnimationFrame(()=>document.documentElement.classList.remove("theme-booting"));

function saveState(){
  if(document.activeElement?.id === "worldNameInput"){
    saveWorldName(document.activeElement.value);
  }
  syncPreferencesToState();
  persistWorldLibrary();
  toolkitStorage.worlds.savePreferences(currentTheme,currentLanguage);
  alert(currentLanguage === "en" ? "State saved." : "Estado guardado.");
}
