'use strict';
let quickOpen=false;
function quickElement(id){return document.getElementById(id)}
function showQuickExcess(excess){
  quickElement('quickExcess').hidden=!excess;
  quickElement('quickSeverity').textContent=excess?`Daño en exceso: ${excess}. Registra una crítica y tira 1d10 + ${excess} para la gravedad.`:'';
}
function adjustWounds(direction){
  const field=quickElement('quickAmount');
  if(!field.reportValidity())return;
  const c=ch(),amount=field.valueAsNumber;
  showQuickExcess(recordWounds(c,currentWounds(c)+direction*amount));
  save();render();
}
function adjustCorruption(direction){
  const field=quickElement('corruptionAmount');
  if(!field.reportValidity())return;
  setCorruption(Number(ch().corruption.current)+direction*field.valueAsNumber);
}
function addQuickCritical(){
  showQuickExcess(0);
  addCritical();
  quickElement('quickCriticalList').querySelector('.list-item:last-child select')?.focus();
}
function setCondition(name,level){
  if(!Object.hasOwn(CONDITIONS,name))return;
  if(level===0)delete ch().conditions[name];
  else ch().conditions[name]=clamp(Number(level),1,CONDITIONS[name].length);
  save();render();
}
function renderQuickConditions(c){
  const active=Object.entries(c.conditions);
  const available=Object.keys(CONDITIONS).filter(name=>!c.conditions[name]);
  quickElement('conditionCount').textContent=active.length;
  const picker=quickElement('conditionPicker');
  picker.disabled=!available.length;
  picker.innerHTML=`<option value="">${available.length?'＋ Añadir estado':'Todos los estados activos'}</option>`+
    available.map(name=>`<option>${name}</option>`).join('');
  quickElement('quickConditions').innerHTML=active.map(([name,level])=>{
    const effects=CONDITIONS[name];
    return `<div class="condition-entry">
      <div class="quick-line"><strong>${name}</strong><div class="actions">
        ${effects.length===2?`<select aria-label="Gravedad de ${name}" onchange="setCondition('${name}',this.value)">
          <option value="1" ${level===1?'selected':''}>Menor</option>
          <option value="2" ${level===2?'selected':''}>Mayor</option></select>`:''}
        <button class="mini danger" aria-label="Quitar ${name}" onclick="setCondition('${name}',0)">×</button>
      </div></div><p class="small">${effects[level-1]}</p></div>`;
  }).join('');
}
function adjustFate(delta){
  const f=ch().fate;
  f.current=clamp(f.current+delta,0,f.total);
  save();render();
}
function confirmBurn(){
  const f=ch().fate;
  if(!f.total)return;
  quickElement('burnMessage').textContent=`¿Quemar un punto de Destino? El máximo bajará de ${f.total} a ${f.total-1}. Iniciar otra sesión no recupera los puntos quemados.`;
  quickElement('burnConfirm').hidden=false;
  quickElement('cancelBurn').focus();
}
function cancelBurn(){
  quickElement('burnConfirm').hidden=true;
  quickElement('burnPoint').focus();
}
function burnFate(){
  const f=ch().fate;
  if(quickElement('burnConfirm').hidden||!f.total)return;
  f.total--;
  f.current=Math.min(f.current,f.total);
  f.burned++;
  save();render();
}
function recoverBurnedFate(){
  const f=ch().fate;
  if(f.burned<=0||f.total>=99)return;
  f.burned--;
  f.total++;
  f.current++;
  save();render();
}
function renderQuickFate(c){
  const {current,total,burned}=c.fate;
  quickElement('quickFateCount').textContent=`${current} / ${total}${burned?' · Quemados: '+burned:''}`;
  quickElement('fatePoints').innerHTML=Array.from({length:total},(_,i)=>{
    const available=i<current,label=available?'Gastar':'Recuperar';
    return `<button class="${available?'available':''}" title="${label} 1 punto" aria-label="${label} un punto de Destino · ${i+1}" onclick="adjustFate(${available?-1:1})"></button>`;
  }).join('')+Array.from({length:Math.min(burned,12)},(_,i)=>
    `<button type="button" class="burned-point" title="Recuperar un punto de Destino quemado" aria-label="Recuperar Destino quemado · ${i+1}" onclick="recoverBurnedFate()" ${total>=99?'disabled':''}>×</button>`
  ).join('');
  quickElement('spendPoint').disabled=current<=0;
  quickElement('recoverPoint').disabled=current>=total;
  quickElement('burnPoint').disabled=total<=0;
  quickElement('burnConfirm').hidden=true;
}
function updateQuickMeter(labelId,barId,current,limit,danger){
  quickElement(labelId).textContent=`${current} / ${limit}`;
  const meter=quickElement(barId);
  meter.classList.toggle('danger',danger);
  meter.querySelector('span').style.width=(limit>0?Math.min(100,100*current/limit):current>0?100:0)+'%';
}
function renderQuickResources(c){
  const wounds=currentWounds(c),max=woundsMax(c),critical=untreatedCritical(c),limit=criticalMax(c);
  const corruption=c.corruption.current,threshold=corruptionThreshold(c);
  updateQuickMeter('quickMax','quickMeter',wounds,max,wounds>=max);
  updateQuickMeter('quickThreshold','corruptionMeter',corruption,threshold,corruption>threshold);
  quickElement('corruptionWarning').textContent=corruption>threshold?'Has superado el umbral de corrupción.':'';
  quickElement('quickWoundNotice').textContent=wounds>=max?'Al máximo. Elige movimiento o acción y comprueba Fortaleza (Dolor).':'';
  quickElement('quickCriticalCount').textContent=`${critical} / ${limit} sin tratar`;
  quickElement('quickCriticalWarning').textContent=critical>limit?'Muriendo · Las críticas sin tratar superan BRes.':'';
  quickElement('quickCriticalList').innerHTML=c.criticalWounds.length?renderCards(c.criticalWounds,'criticalWounds',renderCritical,''):'';
  quickElement('quickMutationList').innerHTML=mutationCards(c);
  renderQuickFate(c);
  renderQuickConditions(c);
}
function positionQuickButton(){
  const header=document.querySelector?.('header');
  if(header)document.documentElement.style.setProperty('--quick-top',Math.max(14,Math.ceil(header.getBoundingClientRect().bottom)+12)+'px');
}
function toggleQuickManager(open=!quickOpen){
  const overlay=document.getElementById('quickManager'),button=document.getElementById('quickFab');
  quickOpen=open;
  overlay.classList.toggle('open',open);
  overlay.inert=!open;
  setPanelButton(button, open, '⚙︎', 'gestor rápido');
  document.querySelectorAll('header,main').forEach(el=>el.inert=open);
  if(open){
    showQuickExcess(0);
    quickElement('quickAmount').value=1;
    quickElement('corruptionAmount').value=1;
    overlay.querySelector('aside').scrollTop=0;
    renderQuickResources(ch());
  }
  button.focus({preventScroll:true});
}
function restoreSession(){
  ch().fate.current=ch().fate.total;
  save();render();
}
closeOnBackdrop('quickManager', () => toggleQuickManager(false));
window.addEventListener('resize',positionQuickButton);
window.addEventListener('scroll',positionQuickButton,{passive:true});
if(typeof ResizeObserver!=='undefined')new ResizeObserver(positionQuickButton).observe(document.querySelector('header'));
positionQuickButton();
