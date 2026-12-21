'use strict';
let state=loadState(),activeTab='perfil',pendingImport=null;
// Keep other open sheets up to date without switching their selected agent.
toolkitStorage.imperium.watch(value=>{
  if(!value)return;
  const next=loadState();
  const selected=next.characters.find(c=>c.id===state.activeId);
  const changed=!selected || JSON.stringify(state.characters)!==JSON.stringify(next.characters) ||
    state.theme!==next.theme || JSON.stringify(state.unassigned)!==JSON.stringify(next.unassigned);
  if(!changed)return;
  if(selected)next.activeId=selected.id;
  state=next;
  if(selected)lastAgent=selected;
  closeDialog();
  render();
});
function ch(){return state.characters.find(c=>c.id===state.activeId)||state.characters[0]}
function save(){
  for(const c of state.characters)c.patronName=c.patron.name;
  toolkitStorage.imperium.save(state);
}

function set(path,value,rerender=false){const parts=path.split('.');let target=ch();for(let i=0;i<parts.length-1;i++)target=target[parts[i]];target[parts.at(-1)]=value;save();if(rerender)render()}
function setNum(path,value,min=-999,max=999,rerender=false){set(path,clamp(value,min,max),rerender)}
