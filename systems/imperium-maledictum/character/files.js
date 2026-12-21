'use strict';
function exportCharacter(){save();const c=structuredClone(ch());const payload=window.ArchivoRolJSON?ArchivoRolJSON.tag({character:c},{module:'character-sheet',system:'imperium-maledictum',entity:'character',schemaVersion:1}):{character:c};
  downloadJson(payload, `imperium-maledictum-${(c.name||'personaje').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'personaje'}.json`);
}
function importCharacterFile(event){const file=event.target.files?.[0];event.target.value='';if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const documentData=JSON.parse(reader.result),read=window.ArchivoRolJSON?ArchivoRolJSON.read(documentData,{module:'character-sheet',system:'imperium-maledictum',entity:'character'}):{data:documentData};const source=read.data.character||read.data;if(!source||typeof source!=='object')throw new Error('No se encontró un personaje válido.');const imported=normalizeCharacter(source),existing=state.characters.find(x=>x.id===imported.id);if(!existing){pendingImport=imported;resolveImport('new');return}if(characterSignature(existing)===characterSignature(imported)){showNotice('Ya está actualizado','La copia local y el archivo importado son idénticos.');return}pendingImport=imported;openDialog('El personaje ya existe',`<p>Ya hay un personaje con el identificador de <strong>${esc(imported.name)}</strong>. ¿Qué quieres hacer?</p>`,`<button class="btn" onclick="closeDialog()">Cancelar</button><button class="btn" onclick="resolveImport('copy')">Crear copia nueva</button><button class="btn primary" onclick="resolveImport('update')">Actualizar copia local</button>`)}catch(error){showNotice('No se pudo importar',esc(error.message||'El archivo no es compatible.'))}};reader.readAsText(file)}
function characterSignature(value){const copy=structuredClone(value);delete copy.id;return JSON.stringify(copy)}
function resolveImport(mode,choice){
  const imported=pendingImport;
  if(!imported)return;
  const local=patronsInLibrary().find(p=>p.id===imported.patron.id);
  if(local && !choice && JSON.stringify(local)!==JSON.stringify(imported.patron)){
    openDialog('El Patrón tiene cambios',`<p>La ficha de <strong>${esc(patronLabel(local))}</strong> difiere de la del archivo. Puedes usar el Patrón local o conservar el del archivo como copia independiente.</p>`,
      `<button class="btn" onclick="closeDialog()">Cancelar</button><button class="btn" onclick="resolveImport('${mode}','copy')">Separar Patrón</button><button class="btn primary" onclick="resolveImport('${mode}','local')">Usar Patrón local</button>`);
    return;
  }
  if(choice==='copy')imported.patron.id=uid();
  else if(local){
    imported.patron=local;
    state.unassigned=state.unassigned.filter(p=>p!==local);
  }
  if(mode==='copy'){imported.id=uid();imported.name+=' (copia)'}
  if(mode==='update'){
    const index=state.characters.findIndex(c=>c.id===imported.id);
    if(index<0)return;
    const previous=state.characters[index].patron;
    state.characters[index]=imported;
    keepPreviousPatron(previous);
  }else state.characters.push(imported);
  state.activeId=imported.id;
  closeDialog();save();render();
  if(mode==='new')showNotice('Personaje importado','Se ha añadido el personaje a la biblioteca local.');
}
function showNotice(title,message){openDialog(title,`<p>${message}</p>`,`<button class="btn primary" onclick="closeDialog()">Aceptar</button>`)}
