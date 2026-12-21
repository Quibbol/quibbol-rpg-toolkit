function exportState(){
  const currentCharacter=ch();
  syncAutoWeapons(currentCharacter);
  const characterName=String(currentCharacter?.name||'Personaje').trim()||'Personaje';
  const safeName=characterName.replace(/[\\/:*?"<>|]+/g,'-').replace(/\s+/g,' ').trim();
  const exportedState=ArchivoRolJSON.tag({
    theme:state.theme,
    activeId:currentCharacter.id,
    characters:[structuredClone(currentCharacter)]
  },CHARACTER_JSON_DESCRIPTOR);
  downloadJson(exportedState, `Ficha-${safeName}.json`);
}
function characterImportSignature(source,index=0){
  const comparable=normalizeCharacter(structuredClone(source),index);
  Object.values(comparable.spellcasting.slots).forEach(slot=>delete slot.used);
  comparable.spells.forEach(spell=>{spell.prepared=!!spell.prepared});
  return JSON.stringify(comparable);
}
const importInput=document.getElementById('importInput');
if(importInput)importInput.addEventListener('change',event=>{
  const file=event.target.files[0];
  if(!file)return;
  const reader=new FileReader();
  reader.onload=async()=>{
    try{
      const document=JSON.parse(reader.result);
      const {data}=ArchivoRolJSON.read(document,CHARACTER_JSON_DESCRIPTOR);
      if(!Array.isArray(data.characters)||!data.characters.length)throw new Error('La ficha no contiene personajes.');
      const addedCharacters=[];
      const updatedCharacters=[];
      let unchangedCount=0;
      let cancelledCount=0;
      for(const [index,character] of data.characters.entries()){
        const imported=normalizeCharacter(structuredClone(character),state.characters.length+index);
        imported.id=String(imported.id||uid());
        const existingIndex=state.characters.findIndex(current=>String(current.id)===imported.id);
        if(existingIndex>=0){
          const current=normalizeCharacter(structuredClone(state.characters[existingIndex]),existingIndex);
          if(characterImportSignature(current,existingIndex)===characterImportSignature(imported,existingIndex)){
            unchangedCount++;
            continue;
          }
          const name=imported.name||current.name||'Sin nombre';
          const choice=await chooseImportConflict('character',name,'es');
          if(choice==='update'){
            state.characters[existingIndex]=imported;
            updatedCharacters.push(imported);
          }else if(choice==='copy'){
            const usedIds=new Set([...state.characters,...addedCharacters].map(character=>String(character.id)));
            do{imported.id=uid()}while(usedIds.has(imported.id));
            addedCharacters.push(imported);
          }else{
            cancelledCount++;
          }
          continue;
        }
        addedCharacters.push(imported);
      }
      if(!addedCharacters.length&&!updatedCharacters.length){
        const message=cancelledCount
          ?'No se realizó ningún cambio.'
          :'No se añadieron personajes: todos los del archivo ya estaban actualizados.';
        alert(message);
        return;
      }
      state.characters.push(...addedCharacters);
      const changedCharacters=[...updatedCharacters,...addedCharacters];
      const requestedActiveId=String(data.activeId||'');
      state.activeId=changedCharacters.find(character=>character.id===requestedActiveId)?.id||changedCharacters[0].id;
      autoSave();
      render();
      const messages=[];
      if(addedCharacters.length)messages.push(`${addedCharacters.length} personaje${addedCharacters.length===1?' añadido':'s añadidos'}.`);
      if(updatedCharacters.length)messages.push(`${updatedCharacters.length} personaje${updatedCharacters.length===1?' actualizado':'s actualizados'}.`);
      if(unchangedCount)messages.push(`${unchangedCount} ya ${unchangedCount===1?'estaba actualizado':'estaban actualizados'}.`);
      if(cancelledCount)messages.push(`${cancelledCount} ${cancelledCount===1?'actualización cancelada':'actualizaciones canceladas'}.`);
      alert(messages.join(' '));
    }catch(error){
      if(error?.code==='INCOMPATIBLE_DOCUMENT'||error?.code==='INCOMPATIBLE_APPLICATION'){
        alert('Este archivo JSON pertenece a otra herramienta o sistema de juego.');
      }else if(error?.code==='UNSUPPORTED_FORMAT_VERSION'){
        alert('Este archivo fue creado con una versión más reciente de Quibbol’s RPG Toolkit.');
      }else{
        alert('El archivo JSON no es válido o no contiene una ficha de D&D compatible.');
      }
    }
  };
  reader.readAsText(file);
  event.target.value='';
});
