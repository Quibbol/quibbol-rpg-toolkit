function openCombatManager(){
  const overlay=document.getElementById('combatModal');
  const button=document.getElementById('combatFab');
  overlay.classList.add('open');
  document.body.classList.add('combat-panel-open');
  setPanelButton(button, true, '♥', 'gestor de combate');
  const c=ch(),body=document.getElementById('combatManagerBody');body.innerHTML=`<div class="combat-modal-grid"><div><label>PG actuales</label><input type="number" min="${-c.hp.max}" max="${c.hp.max}" value="${c.hp.current}" onchange="setCurrentHP(this.value);openCombatManager()"></div><div><label>PG máximos</label><input type="number" min="1" max="999" value="${c.hp.max}" onchange="setMaxHP(this.value);openCombatManager()"></div><div><label>PG temporales</label><input type="number" min="0" value="${c.hp.temp}" onchange="setTempHP(this.value);openCombatManager()"></div></div><div class="combat-modal-section"><label for="hpAdjustment">Cantidad de daño o curación</label><input id="hpAdjustment" type="number" min="0" step="1" value="1" onkeydown="if(event.key==='Enter') adjustHPFromModal(-1)"><div class="combat-modal-actions"><button onclick="adjustHPFromModal(-1)">− Restar PG</button><button onclick="adjustHPFromModal(1)">+ Sumar PG</button><button onclick="restoreHPFromModal()">Restaurar</button></div></div><div class="combat-modal-section"><h4>Dados de golpe</h4><div class="combat-modal-grid"><div><label>Dado</label><input value="${attr(c.hitDice.die)}" onchange="set('hitDice.die',this.value,true);openCombatManager()"></div><div><label>Actuales</label><input type="number" min="1" max="${c.hitDice.max}" value="${c.hitDice.current}" onchange="setCurrentHitDice(this.value);openCombatManager()"></div><div><label>Máximos</label><input type="number" min="1" max="20" value="${c.hitDice.max}" onchange="setMaxHitDice(this.value);openCombatManager()"></div></div></div><div class="combat-modal-section"><div class="combat-modal-actions"><button onclick="closeCombatManager();openRest('short')">Descanso corto</button><button onclick="closeCombatManager();openRest('long')">Descanso largo</button><button onclick="closeCombatManager()">Cerrar</button></div></div>`;document.getElementById('combatModal').classList.add('open')}
function updateCombatButtonPosition(){
  const header=document.querySelector('header');
  let buttonTop=14;

  if(header){
    const style=getComputedStyle(header);
    const rect=header.getBoundingClientRect();
    const isVisible=style.display!=='none' && style.visibility!=='hidden' && rect.height>0;

    if(isVisible){
      buttonTop=Math.max(14,Math.ceil(rect.bottom)+12);
    }
  }

  document.documentElement.style.setProperty('--floating-nav-button-top',`${buttonTop}px`);
}

function initCombatOverlay(){
  closeOnBackdrop('combatModal', closeCombatManager, '.combat-side-panel');
}

function toggleCombatManager(){
  const overlay=document.getElementById('combatModal');
  overlay.classList.contains('open')?closeCombatManager():openCombatManager();
}
function closeCombatManager(){
  const overlay=document.getElementById('combatModal');
  const button=document.getElementById('combatFab');
  overlay.classList.remove('open');
  document.body.classList.remove('combat-panel-open');
  setPanelButton(button, false, '♥', 'gestor de combate');
}
function adjustHPFromModal(direction){adjustHP(direction);openCombatManager()}
function restoreHPFromModal(){restoreHP();openCombatManager()}
function openRest(type){restType=type;document.getElementById('restTitle').textContent=type==='short'?'Descanso corto':'Descanso largo';const c=ch(),eligible=c.resources.map((r,i)=>({r,i})).filter(x=>type==='short'?x.r.short:(x.r.long||x.r.short));document.getElementById('restOptions').innerHTML=`<label><input class="check" id="restDeath" type="checkbox" ${type==='long'?'checked':''}> Reiniciar salvaciones contra muerte</label>${type==='long'?'<label><input class="check" id="restHp" type="checkbox" checked> Recuperar todos los puntos de golpe</label><label><input class="check" id="restHit" type="checkbox" checked> Recuperar la mitad de los dados de golpe máximos</label>':'<label><input class="check" id="restHp" type="checkbox"> Ajustar manualmente los PG después del descanso</label>'}<label><input class="check" id="restSlots" type="checkbox" ${type==='long'?'checked':''}> Recuperar espacios de conjuro</label><h4 style="margin-top:14px">Recursos</h4>${eligible.length?eligible.map(x=>`<label><input class="check rest-resource" type="checkbox" value="${x.i}" checked> Recuperar ${esc(x.r.name)}</label>`).join(''):'<div class="empty">No hay recursos configurados para este descanso.</div>'}`;document.getElementById('restModal').classList.add('open')}
function closeRest(){document.getElementById('restModal').classList.remove('open')}
function applyRest(){const c=ch();if(document.getElementById('restDeath')?.checked)c.death={success:0,fail:0};if(restType==='long'){if(document.getElementById('restHp')?.checked){c.hp.current=c.hp.max;c.hp.temp=0}if(document.getElementById('restHit')?.checked)c.hitDice.current=Math.min(c.hitDice.max,c.hitDice.current+Math.max(1,Math.floor(c.hitDice.max/2)))}if(document.getElementById('restSlots')?.checked){Object.values(c.spellcasting.slots).forEach(s=>{s.spent=0;s.used=Array.from({length:Math.max(0,Number(s.total)||0)},()=>false)})}document.querySelectorAll('.rest-resource:checked').forEach(el=>{const r=c.resources[Number(el.value)];if(r)r.current=r.max});autoSave();closeRest();render()}
