const WORLD_UNDO_LIMIT=25;
const worldUndoHistory=new Map();
const worldUndoBaselines=new Map();
const WORLD_UNDO_IGNORED_KEYS=new Set([
  "theme","language","editingWorldName","editingTitle","editingName","editingDiagnosis",
  "expanded","cardExpanded","traitsSectionExpanded","actionsSectionExpanded",
  "defensesSectionExpanded","actionSubsectionsExpanded","selectedDay"
]);
let worldUndoSuppressed=false;

function cloneUndoComparable(value){
  if(Array.isArray(value)) return value.map(cloneUndoComparable);
  if(!value || typeof value!=="object") return value;
  return Object.fromEntries(Object.entries(value)
    .filter(([key])=>!WORLD_UNDO_IGNORED_KEYS.has(key) && !key.startsWith("editing") && !key.endsWith("Expanded"))
    .map(([key,item])=>[key,cloneUndoComparable(item)]));
}

function createWorldUndoSnapshot(value=state){
  return structuredClone(value);
}

// Las instantáneas son inmutables. Reutiliza la última comparación sin
// retener los textos de todo el historial.
let comparedSnapshot, comparedSignature;
function worldUndoSignature(snapshot){
  if(snapshot!==comparedSnapshot){
    comparedSignature=JSON.stringify(cloneUndoComparable(snapshot));
    comparedSnapshot=snapshot;
  }
  return comparedSignature;
}

function getActiveWorldUndoStack(){
  if(!worldUndoHistory.has(activeWorldId)) worldUndoHistory.set(activeWorldId,[]);
  return worldUndoHistory.get(activeWorldId);
}

function ensureWorldUndoBaseline(){
  if(!worldUndoBaselines.has(activeWorldId)){
    worldUndoBaselines.set(activeWorldId,createWorldUndoSnapshot());
  }
}

function resetActiveWorldUndoTracking(clearHistory=false){
  if(clearHistory) worldUndoHistory.set(activeWorldId,[]);
  worldUndoBaselines.set(activeWorldId,createWorldUndoSnapshot());
  updateUndoButton();
}

function updateUndoButton(){
  const button=document.getElementById("undoButton");
  if(!button) return;
  const available=getActiveWorldUndoStack().length>0;
  button.disabled=!available;
  const label=available
    ? (currentLanguage==="en" ? "Undo last change" : "Deshacer último cambio")
    : (currentLanguage==="en" ? "No changes to undo" : "No hay cambios que deshacer");
  button.title=label;
  button.setAttribute("aria-label",label);
}

function captureWorldUndoStep(){
  const current=createWorldUndoSnapshot();
  const previous=worldUndoBaselines.get(activeWorldId);
  if(previous && worldUndoSignature(previous)!==worldUndoSignature(current)){
    const stack=getActiveWorldUndoStack();
    stack.push(previous);
    if(stack.length>WORLD_UNDO_LIMIT) stack.splice(0,stack.length-WORLD_UNDO_LIMIT);
  }
  worldUndoBaselines.set(activeWorldId,current);
  updateUndoButton();
}

function undoLastWorldChange(){
  const stack=getActiveWorldUndoStack();
  if(!stack.length){
    updateUndoButton();
    return;
  }
  const previous=stack.pop();
  worldUndoSuppressed=true;
  state=normalizeState(createWorldUndoSnapshot(previous));
  state.settings.theme=currentTheme;
  state.settings.language=currentLanguage;
  worldUndoBaselines.set(activeWorldId,createWorldUndoSnapshot());
  persistWorldLibrary();
  render();
  worldUndoSuppressed=false;
  const indicator=document.getElementById("worldSaveState");
  if(indicator) indicator.textContent=currentLanguage==="en" ? "Change undone" : "Cambio deshecho";
}
