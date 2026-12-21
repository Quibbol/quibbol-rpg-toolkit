'use strict';
function changeCreationXp(key,value){
  const c=ch(),previous=c.creation[key];
  if(key)c.creation[key]=value;
  const earned=creationXp(c),delta=earned-(Number(c.creation.credited)||0);
  const balance=Number(c.xp.current)+delta;
  if(balance<0){
    c.creation[key]=previous;
    render();
    showNotice('PX insuficientes',`Este cambio restaría ${-delta} PX y solo quedan ${c.xp.current}. Se mantiene la selección anterior.`);
    return;
  }
  c.xp.current=balance;
  c.creation.credited=earned;
  save();render();
}
function generateAttributes(){
  const c=ch(),die=()=>1+Math.floor(Math.random()*10);
  Object.values(c.attributes).forEach(a=>{a.base=20+die()+die()});
  save();render();
}
function renderDerived(c){return `<div class="derived-list">${derivedRow('Heridas máximas',woundsMax(c),'BFue + 2 × BRes + BVol')} ${derivedRow('Heridas críticas',criticalMax(c),'Máximo seguro: BRes',untreatedCritical(c)>criticalMax(c))} ${derivedRow('Iniciativa',initiative(c),'BPer + BAg')} ${derivedRow('Impedimenta máxima',encumbranceMax(c),(hasTalent(c,'porteador')?'2 × BFue':'BFue')+' + BRes'+(c.packWorn?' + 4':''))} ${derivedRow('Umbral de Corrupción',corruptionThreshold(c),'BVol + BRes')}</div>`}
function updateAttribute(key,field,input){
  const c=ch();
  const points=field==='base' && c.creation.method==='points';
  c.attributes[key][field]=points?clamp(input.value,24,38):clamp(input.value,Number(input.min),Number(input.max));
  save();

  // Keep the active input in place, including the caret and incomplete negative values.
  const actual=totalAttribute(key,c);
  document.getElementById('actual-'+key).textContent=actual;
  document.getElementById('cost-'+key).textContent=nextAttributeCost(key,c);
  document.getElementById('attribute-limit').textContent=limitNotice(c);
  document.querySelectorAll(`[data-attribute="${key}"]`).forEach(cell=>{
    cell.textContent=ATTRIBUTES[key][1]+' '+actual;
  });
  document.querySelectorAll('[data-skill]').forEach(cell=>{
    cell.textContent=skillTotal(cell.dataset.skill,c);
  });
  document.querySelectorAll('[data-specialisation]').forEach(cell=>{
    cell.textContent=specialisationTotal(c.specialisations[cell.dataset.specialisation],c);
  });
  document.querySelector('.status-panel').outerHTML=renderStatus(c);
  document.querySelector('.derived-list').outerHTML=renderDerived(c);
  document.querySelector('.resource-line').outerHTML=resourceControl('Corrupción actual',c.corruption.current,corruptionThreshold(c),'setCorruption');
  if(points && creationOpen)document.getElementById('creation-guide').outerHTML=renderCreation(c);
}
function advancePrice(n){return n>=4?'Máximo de avances':`Siguiente avance: ${(Number(n)+1)*50} PX`}
function setSkill(name,value){
  const c=ch(),free=creationRanks(name,c);
  c.skills[name].advances=Math.trunc(clamp(value,free,4))-free;
  save();render();
}
function getList(path){if(path==='patron.contacts')return selectedPatron().contacts;return path.split('.').reduce((value,key)=>value[key],ch())}
function updateList(path,index,key,value,rerender=false){const target=getList(path)[index];if(!target)return;target[key]=value;save();if(rerender)render()}
function removeList(path,index){getList(path).splice(index,1);save();render()}
function moveList(path,index,direction){const items=getList(path),target=index+direction;if(target<0||target>=items.length)return;[items[index],items[target]]=[items[target],items[index]];save();render()}
function addSpecialisation(){ch().specialisations.push({skill:SKILLS[0][0],name:'',advances:1,open:true});save();render()}
function addWeapon(){ch().weapons.push({name:'Nueva arma',specialisation:'',test:'',damage:'',range:'',magazine:'',encumbrance:0,traits:'',open:true});save();render()}
function addArmour(){ch().armour.push({name:'Nuevo blindaje',locations:'',rating:'',carried:false,packed:'',encumbrance:0,traits:'',open:true});save();render()}
function addInventory(){ch().inventory.push({name:'Nuevo objeto',qty:1,encumbrance:0,equipped:true,notes:''});save();render()}
function addCritical(){ch().criticalWounds.push({location:'Cuerpo',effect:'',treated:false,open:true});save();render()}
function addTalent(){ch().talents.push({name:'Nuevo talento',effect:'',open:true});save();render()}
function addPower(){ch().psychic.powers.push({name:'Nuevo poder',warpCharge:'',difficulty:'',range:'',target:'',duration:'',effect:'',open:true});save();render()}
function addInfluence(){ch().influence.push({faction:'',value:0,contacts:'',open:false});save();render()}
function addPatronContact(){selectedPatron().contacts.push({name:'Nuevo contacto',faction:'',influence:0,intel:'',open:true});save();render()}
function recordWounds(c,value){
  const amount=Math.max(0,Math.trunc(Number(value)||0)),max=woundsMax(c);
  c.wounds.current=Math.min(amount,max);
  return Math.max(0,amount-max);
}
function reportExcess(excess){
  if(!excess)return;
  openDialog('Herida crítica',`<p>Daño en exceso: <strong>${excess}</strong>. Tira 1d10 + ${excess} para determinar la gravedad en la ubicación del impacto (pág. 215).</p>`,
    `<button class="btn" onclick="closeDialog()">Cerrar</button><button class="btn primary" onclick="closeDialog();activeTab='combate';addCritical()">+ Registrar Herida Crítica</button>`);
}
function setWounds(value){const excess=recordWounds(ch(),value);save();render();reportExcess(excess)}
// Psychic powers, pp. 162–163. The player supplies the outcome, including +0 / −0.
function manifestationCharge(value,success,ne,extra=0){
  return (success?value:Math.min(value,Math.abs(ne)))+extra;
}
function openManifest(i){
  const power=ch().psychic.powers[i];
  openDialog('Registrar manifestación',`<p>${esc(power.name)}</p><div class="grid2">
    <div><label>Valor de Disformidad</label><input id="powerValue" type="number" min="0" value="${attr(power.warpCharge)}"></div>
    <div><label>Resultado</label><select id="outcome"><option value="success">Éxito</option><option value="failure">Fallo</option></select></div>
    <div><label>NE del fallo</label><input id="failureNE" type="number" value="0"></div>
    <div><label>Forzar · resultado del d10 (0 si no)</label><input id="forced" type="number" min="0" max="10" value="0"></div></div>`,
    `<button class="btn" onclick="closeDialog()">Cancelar</button><button class="btn primary" onclick="applyManifest()">Aplicar</button>`);
}
function applyManifest(){
  const input=document.getElementById('powerValue');
  if(!input.value||!input.checkValidity()){input.required=true;input.reportValidity();return}
  const gain=manifestationCharge(Number(input.value),document.getElementById('outcome').value==='success',
    Number(document.getElementById('failureNE').value),clamp(document.getElementById('forced').value,0,10));
  closeDialog();setWarp(ch().psychic.warpCurrent+gain);
}
function openPurge(){
  openDialog('Purgación',`<label>Situación</label><select id="purgeMode"><option value="success">Chequeo superado</option><option value="rest">Fuera de tensión</option></select>
    <label>NE del éxito</label><input id="purgeNE" type="number" min="0" value="0"><p>Un chequeo fallido no elimina carga.</p>`,
    '<button class="btn" onclick="closeDialog()">Cancelar</button><button class="btn primary" onclick="purge()">Purgar</button>');
}
function purge(){
  const before=ch().psychic.warpCurrent,rest=document.getElementById('purgeMode').value==='rest';
  const ne=Math.max(0,Number(document.getElementById('purgeNE').value));
  setWarp(rest?0:before-attributeBonus('wil')-ne);
  const removed=before-ch().psychic.warpCurrent;
  showNotice('Purgación',`Carga eliminada: ${removed}. Tira en la tabla de Fenómenos psíquicos con +${rest?0:10*removed}.`);
}
function setWarp(value){ch().psychic.warpCurrent=Math.max(warpFloor(ch()),Number(value)||0);save();render()}
function setCorruption(value){ch().corruption.current=clamp(value,0,999);save();render()}
function formatNumber(value){return Number.isInteger(value)?String(value):Number(value).toFixed(1)}
function addCharacter(){const character=blankCharacter(`Agente ${state.characters.length+1}`);state.characters.push(character);state.activeId=character.id;activeTab='perfil';save();render()}
function selectCharacter(id){state.activeId=id;save();render()}
function toggleTheme(){withRadialReveal(()=>{state.theme=state.theme==='dark'?'light':'dark';writeTheme(state.theme);save();render()})}
function goHome(){returnToMenu('../../../', save)}
function openDialog(title,body,actions){document.getElementById('dialogTitle').textContent=title;document.getElementById('dialogBody').innerHTML=body;document.getElementById('dialogActions').innerHTML=actions;document.getElementById('dialogModal').classList.add('open')}
function closeDialog(){document.getElementById('dialogModal').classList.remove('open');pendingImport=null}
function openDeleteModal(){if(state.characters.length===1){openDialog('No se puede eliminar','<p>Debe existir al menos un personaje.</p>','<button class="btn primary" onclick="closeDialog()">Aceptar</button>');return}openDialog('Eliminar personaje',`<p>¿Quieres eliminar a <strong>${esc(ch().name)}</strong>? Esta acción no se puede deshacer.</p>`,`<button class="btn" onclick="closeDialog()">Cancelar</button><button class="btn danger" onclick="deleteCharacter()">Eliminar</button>`)}
function deleteCharacter(){const previous=ch().patron;state.characters=state.characters.filter(c=>c.id!==state.activeId);keepPreviousPatron(previous);state.activeId=state.characters[0].id;closeDialog();save();render()}
