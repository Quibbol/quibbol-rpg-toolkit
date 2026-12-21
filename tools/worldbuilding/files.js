function autoSave(){
  syncPreferencesToState();
  if(worldUndoSuppressed){
    worldUndoBaselines.set(activeWorldId,createWorldUndoSnapshot());
  }else{
    captureWorldUndoStep();
  }
  persistWorldLibrary();
  toolkitStorage.worlds.savePreferences(currentTheme,currentLanguage);
}

function formatWorldNameForFilename(value){
  const clean = String(value ?? "Mundo")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"")
    .trim()
    .replace(/\s+/g,"-")
    .replace(/[^A-Za-z0-9-]/g,"")
    .replace(/-+/g,"-")
    .replace(/^-+|-+$/g,"");

  if(!clean) return "Mundo";
  return clean.charAt(0).toUpperCase()+clean.slice(1);
}

function formatSaveDate(){
  const d=new Date();
  const dd=String(d.getDate()).padStart(2,"0");
  const mm=String(d.getMonth()+1).padStart(2,"0");
  const yyyy=String(d.getFullYear());
  return `${dd}-${mm}-${yyyy}`;
}

function exportState(){
  if(document.activeElement?.id === "worldNameInput"){
    saveWorldName(document.activeElement.value);
  }else if(document.activeElement && typeof document.activeElement.blur === "function"){
    document.activeElement.blur();
  }

  syncPreferencesToState();
  const completeState = normalizeState(structuredClone(state));
  state = completeState;
  autoSave();

  const exportedWorld=ArchivoRolJSON.tag({
    ...completeState,
    _worldFile:{id:activeWorldId,version:1}
  },WORLD_JSON_DESCRIPTOR);
  downloadJson(exportedWorld, `${formatWorldNameForFilename(completeState.settings.worldName)}-${formatSaveDate()}.json`, 'application/json;charset=utf-8');
}


function importState(event){
  const input = event.target;
  const file = input.files?.[0];
  if(!file) return;

  const reader = new FileReader();
  reader.onload=async()=>{
    try{
      const importedDocument = JSON.parse(String(reader.result ?? ""));
      const {data:imported}=ArchivoRolJSON.read(importedDocument,WORLD_JSON_DESCRIPTOR);
      const importedState = normalizeState(imported?.world ?? imported?.state ?? imported);
      const importedId = String(imported?._worldFile?.id ?? imported?.worldId ?? "");
      const importedName=importedState.settings.worldName || (currentLanguage==="en"?"Untitled world":"Mundo sin nombre");
      const importedNameKey=String(importedName).trim().toLocaleLowerCase();
      const importedSignature = JSON.stringify(importedState);
      autoSave();

      const matchingWorldById=importedId
        ?worldLibrary.worlds.find(world=>world.id===importedId)
        :null;
      const matchingWorld=matchingWorldById || (importedNameKey
        ?worldLibrary.worlds.find(world=>
          String(world?.state?.settings?.worldName ?? "").trim().toLocaleLowerCase()===importedNameKey
        )
        :null);
      if(matchingWorld){
        const localSignature=JSON.stringify(normalizeState(structuredClone(matchingWorld.state)));
        if(localSignature===importedSignature){
          alert(currentLanguage === "en" ? "This world is already up to date." : "Este mundo ya está actualizado.");
          return;
        }
        const choice=await chooseImportConflict("world",importedName,currentLanguage);
        if(choice==="copy"){
          const copyId=createWorldFileId();
          worldLibrary.worlds.push({id:copyId,state:importedState});
          activeWorldId=copyId;
          worldLibrary.activeId=copyId;
          state=importedState;
          state.settings.theme=currentTheme;
          currentLanguage=state.settings.language;
          resetActiveWorldUndoTracking(true);
          toolkitStorage.worlds.savePreferences(currentTheme,currentLanguage);
          persistWorldLibrary();
          render();
          updateFloatingNavActive();
          alert(currentLanguage === "en" ? "World imported as a new entry." : "Mundo importado como una nueva entrada.");
          return;
        }
        if(choice!=="update") return;
        matchingWorld.state=importedState;
        activeWorldId=matchingWorld.id;
        worldLibrary.activeId=matchingWorld.id;
        state=importedState;
        state.settings.theme=currentTheme;
        currentLanguage=state.settings.language;
        resetActiveWorldUndoTracking(true);
        toolkitStorage.worlds.savePreferences(currentTheme,currentLanguage);
        persistWorldLibrary();
        render();
        updateFloatingNavActive();
        alert(currentLanguage === "en" ? "World updated successfully." : "Mundo actualizado correctamente.");
        return;
      }

      const sameContents=worldLibrary.worlds.some(world=>
        JSON.stringify(normalizeState(structuredClone(world.state)))===importedSignature
      );
      if(sameContents){
        alert(currentLanguage === "en" ? "This world is already in the library." : "Este mundo ya está en la biblioteca.");
        return;
      }

      const id=importedId || createWorldFileId();
      worldLibrary.worlds.push({id,state:importedState});
      activeWorldId=id;
      worldLibrary.activeId=id;
      state=importedState;
      state.settings.theme=currentTheme;
      currentLanguage=state.settings.language;
      resetActiveWorldUndoTracking(true);
      toolkitStorage.worlds.savePreferences(currentTheme,currentLanguage);
      persistWorldLibrary();
      render();
      updateFloatingNavActive();
      alert(currentLanguage === "en" ? "World added successfully." : "Mundo añadido correctamente.");
    }catch(error){
      if(error?.code==="INCOMPATIBLE_DOCUMENT"||error?.code==="INCOMPATIBLE_APPLICATION"){
        alert(currentLanguage === "en" ? "This JSON file belongs to another tool or game system." : "Este archivo JSON pertenece a otra herramienta o sistema de juego.");
      }else if(error?.code==="UNSUPPORTED_FORMAT_VERSION"){
        alert(currentLanguage === "en" ? "This file was created with a newer version of Quibbol’s RPG Toolkit." : "Este archivo fue creado con una versión más reciente de Quibbol’s RPG Toolkit.");
      }else{
        alert(currentLanguage === "en" ? "The JSON file is invalid or does not contain a compatible world." : "El archivo JSON no es válido o no contiene un mundo compatible.");
      }
    }finally{
      input.value = "";
    }
  };
  reader.onerror=()=>{
    input.value = "";
    alert(currentLanguage === "en" ? "The JSON file could not be read." : "No se pudo leer el archivo JSON.");
  };
  reader.readAsText(file);
}
function resetState(){
  if(!confirm(currentLanguage === "en" ? "Reset everything to its initial state?" : "¿Restablecer todo al estado inicial?")) return;
  state=normalizeState(structuredClone(DEFAULT_STATE));
  state.settings.theme = currentTheme;
  currentLanguage = state.settings.language;
  autoSave();
  render();
}
