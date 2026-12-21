'use strict';
function patronsInLibrary(){
  return [...new Set([...state.characters.map(c=>c.patron),...state.unassigned])];
}
function agentsOf(p){return state.characters.filter(c=>c.patron===p)}
function patronLabel(p){
  const names=agentsOf(p).map(c=>c.name||'Sin nombre');
  return (p.name||'Patrón sin nombre')+' · '+(names.join(', ')||'Sin personajes');
}
function keepPreviousPatron(p){
  if(!agentsOf(p).length && Object.entries(p).some(([k,v])=>k!=='id' && (Array.isArray(v)?v.length:v))){
    state.unassigned.push(p);
  }
}
let selectedPatronId=null;
function selectedPatron(c=ch()){
  return patronsInLibrary().find(p=>p.id===selectedPatronId)||c.patron;
}
function renamePatron(name,p=ch().patron){
  p.name=name;
  if(p===ch().patron)document.querySelectorAll('[data-patron-name]').forEach(input=>input.value=name);
  const option=document.getElementById('patronChoice')?.querySelector('[aria-current="true"]');
  if(option && option.value===p.id)option.textContent=patronLabel(p);
  save();
}
function editPatron(key,value){
  const p=selectedPatron();
  if(key==='name')return renamePatron(value,p);
  p[key]=value;
  save();
}
function positionPatronPicker(menu){
  const rect=document.getElementById('browsePatrons').getBoundingClientRect();
  const below=window.innerHeight-rect.bottom;
  const above=below<220 && rect.top>below;
  menu.style.maxHeight=Math.min(320,(above?rect.top:below)-18)+'px';
  menu.style.left=Math.max(8,Math.min(rect.left,document.documentElement.clientWidth-menu.offsetWidth-8))+'px';
  menu.style.top=(above?rect.top-menu.offsetHeight-5:rect.bottom+5)+'px';
}
function browsePatron(id){
  selectedPatronId=id===ch().patron.id?null:id;
  render();
  document.getElementById('browsePatrons')?.focus?.({preventScroll:true});
}
function renderLinks(c,p){
  const shared=agentsOf(c.patron).length>1;
  return `<div class="patron-tools">
    ${p!==c.patron?'<button class="btn primary" onclick="linkSelectedPatron()">Vincular</button>':shared?'<button class="btn" onclick="detachPatron()">Desvincular y conservar copia</button>':''}
    <button class="btn" id="browsePatrons" popovertarget="patronChoice">Cambiar patrón <span aria-hidden="true">▾</span></button>
    <div id="patronChoice" class="patron-picker" popover ontoggle="if(event.newState==='open')positionPatronPicker(this)">
      ${patronsInLibrary().map(item=>`<button value="${attr(item.id)}" aria-current="${item===p}" onclick="browsePatron(this.value)">${esc(patronLabel(item))}</button>`).join('')}
    </div>
    <button class="btn" onclick="openNewPatron()">+ Nuevo patrón</button>
  </div>`;
}
function openNewPatron(){
  openDialog('Nuevo patrón',`<p>Se guardará en la biblioteca. Pulsa «Vincular» después de crearlo para asignarlo a ${esc(ch().name)}.</p>
    <form id="newPatronForm" onsubmit="event.preventDefault();createPatron(this.elements.patronName.value)">
      <label for="newPatronName">Nombre del patrón</label>
      <input id="newPatronName" name="patronName" required pattern=".*\\S.*" autocomplete="off">
    </form>`,
    '<button class="btn" onclick="closeDialog()">Cancelar</button><button class="btn primary" type="submit" form="newPatronForm">Crear patrón</button>');
  document.getElementById('newPatronName').focus();
}
function createPatron(name){
  if(!name.trim())return;
  const p=blankPatron(name.trim());
  state.unassigned.push(p);
  closeDialog();save();browsePatron(p.id);
}
function linkSelectedPatron(){
  const p=selectedPatron();
  if(p && p!==ch().patron)assignPatron(p);
}
function assignPatron(p){
  selectedPatronId=null;
  const previous=ch().patron;
  ch().patron=p;
  state.unassigned=state.unassigned.filter(other=>other!==p);
  keepPreviousPatron(previous);
  closeDialog();save();render();
}
function detachPatron(){
  const c=ch();
  if(agentsOf(c.patron).length<2)return;
  c.patron={...structuredClone(c.patron),id:uid()};
  save();render();
}
