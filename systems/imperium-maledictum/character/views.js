'use strict';
const pages={perfil:['Personaje',renderProfile],combate:['Combate',renderCombat],equipo:['Equipo',renderEquipment],psiquico:['Poderes psíquicos',renderPsychic],patron:['Patrón',renderPatron]};
let lastTab,creationOpen=false, lastAgent;
function render(){
  const c=ch();
  const sameAgent=lastAgent===c;
  if(!sameAgent){creationOpen=false;lastAgent=c}
  if(!sameAgent)selectedPatronId=null;
  showTheme(state.theme);
  renderSelect();
  const expanded=sameAgent && lastTab===activeTab ? Array.from(document.querySelectorAll('#app details.panel'),el=>el.open) : [];
  lastTab=activeTab;
  document.getElementById('app').innerHTML=renderHeader(c)+renderTabs()+pages[activeTab][1](c);
  document.querySelectorAll('#app details.panel').forEach((el,i)=>el.open=!!expanded[i]);
  if(quickOpen)renderQuickResources(c);
}
function renderSelect(){showCharacterSelector(state)}
function renderHeader(c){return `<div class="sheet-head"><section class="identity"><div class="identity-grid"><div class="name-field"><label>Nombre del personaje</label><input class="name-input" value="${attr(c.name)}" onchange="set('name',this.value,true)"></div><div class="identity-background">${[['origin','Origen'],['faction','Facción'],['role','Rol']].map(([key,label])=>`<div><label for="agent-${key}">${label}</label><input id="agent-${key}" type="text" value="${attr(c[key])}" onchange="set('${key}',this.value)"></div>`).join('')}</div><div class="wide"><label>Patrón${agentsOf(c.patron).length>1?' · Compartido':''}</label><input data-patron-name value="${attr(c.patron.name)}" onchange="renamePatron(this.value)"></div><div><label for="xp-current">PX actuales</label><input id="xp-current" type="number" min="0" value="${c.xp.current}" onchange="setNum('xp.current',this.value,0,Number.MAX_SAFE_INTEGER)"></div><div><label for="xp-spent">PX gastados</label><input id="xp-spent" type="number" min="0" value="${c.xp.spent}" onchange="setNum('xp.spent',this.value,0,Number.MAX_SAFE_INTEGER)"></div></div></section>${renderStatus(c)}</div>`}
function currentWounds(c){return Math.min(woundsMax(c),Math.max(0,Number(c.wounds.current)||0))}
function conditionName(name,level){
  return name+(CONDITIONS[name].length===2?(level===2?' · Mayor':' · Menor'):'');
}
function conditionTags(c){
  return Object.entries(c.conditions).map(([name,level])=>`<span title="${attr(CONDITIONS[name][level-1])}">${conditionName(name,level)}</span>`).join('');
}
function renderStatus(c){const danger=c.wounds.current>=woundsMax(c)||untreatedCritical(c)>criticalMax(c);return `<aside class="status-panel"><h2>Estado del agente</h2><div class="status-grid"><div class="status-box"><label>Heridas</label><div class="status-value ${c.wounds.current>=woundsMax(c)?'warn':''}">${currentWounds(c)}/${woundsMax(c)}</div><div class="status-sub">acumuladas</div></div><div class="status-box"><label>Críticas</label><div class="status-value ${untreatedCritical(c)>criticalMax(c)?'warn':''}">${untreatedCritical(c)}/${criticalMax(c)}</div><div class="status-sub">sin tratar</div></div><div class="status-box"><label>Destino</label><div class="status-value">${c.fate.current}/${c.fate.total}</div><div class="status-sub">actual / total</div></div><div class="status-box"><label>Iniciativa</label><div class="status-value">${initiative(c)}</div><div class="status-sub">BPer + BAg</div></div><div class="status-box"><label>Corrupción</label><div class="status-value ${c.corruption.current>corruptionThreshold(c)?'warn':''}">${c.corruption.current}/${corruptionThreshold(c)}</div><div class="status-sub">actual / umbral</div></div></div>${danger?'<div class="warning" style="margin-top:10px">Revisa las heridas y las críticas sin tratar.</div>':''}<div class="condition-tags">${conditionTags(c)}</div></aside>`}
function renderTabs(){
  const guide=`<button class="btn create-guide" aria-expanded="${creationOpen}" onclick="activeTab='perfil';creationOpen=!creationOpen;render()">Creación de personaje ${creationOpen?'▴':'▾'}</button>`;
  return sheetTabs(Object.entries(pages).map(([id,[label]])=>[id,label]), activeTab, guide);
}
function renderProfile(c){
  return `<div class="stack">
    ${creationOpen?renderCreation(c):''}
    ${renderAttributes(c)}
    <div class="skills-layout"><section class="panel skills-panel"><div class="panel-head"><h3>Habilidades</h3><span class="small">${Object.keys(c.creation.bonuses.skills).length?'C = avances de creación incluidos · ':''}+5 por avance · máximo 4</span></div><div class="skills-key"><div class="skills-key-group"><span>Habilidad</span><span>Atributo</span><span>Avances</span><span>Total</span></div><div class="skills-key-group" aria-hidden="true"><span>Habilidad</span><span>Atributo</span><span>Avances</span><span>Total</span></div></div><div class="table-wrap"><table><thead><tr><th>Habilidad</th><th>Atributo</th><th>Avances</th><th>Total</th></tr></thead><tbody>${SKILLS.map(([name,key])=>`<tr><td class="skill-name">${name}${creationRanks(name,c)?` <span class="creation-mark" title="Avances de creación incluidos">(${creationRanks(name,c)} C)</span>`:''}</td><td class="skill-attribute" data-attribute="${key}">${ATTRIBUTES[key][1]} ${totalAttribute(key,c)}</td><td><input aria-label="Avances de ${name}" title="${advancePrice(skillRanks(name,c))} · ${creationRanks(name,c)} de creación incluidos" class="number" type="number" min="${creationRanks(name,c)}" max="4" value="${skillRanks(name,c)}" onchange="setSkill('${name}',this.value)"></td><td><strong data-skill="${attr(name)}">${skillTotal(name,c)}</strong></td></tr>`).join('')}</tbody></table></div></section><section class="panel specialisations-panel"><div class="panel-head"><h3>Especializaciones</h3><button class="btn" onclick="addSpecialisation()">＋ Añadir</button></div>${c.specialisations.length?`<div class="table-wrap"><table><thead><tr><th>Habilidad</th><th>Especialización</th><th>Avances</th><th>Total</th><th></th></tr></thead><tbody>${c.specialisations.map((x,i)=>`<tr><td><select onchange="updateList('specialisations',${i},'skill',this.value,true)">${SKILLS.map(([name,key])=>`<option ${x.skill===name?'selected':''} value="${attr(name)}">${name} · ${ATTRIBUTES[key][1]}</option>`).join('')}</select></td><td><input value="${attr(x.name)}" onchange="updateList('specialisations',${i},'name',this.value)"></td><td><input title="${advancePrice(x.advances)}" class="number" type="number" min="0" max="4" value="${x.advances}" onchange="updateList('specialisations',${i},'advances',clamp(this.value,0,4),true)"></td><td><strong data-specialisation="${i}">${specialisationTotal(x,c)}</strong></td><td><button class="mini danger" onclick="removeList('specialisations',${i})" aria-label="Eliminar especialización">×</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Añade las especializaciones adquiridas por Facción, Rol o experiencia.</div>'}</section></div>
    <div class="grid2">
      <section class="panel"><div class="panel-head"><h3>Talentos</h3><button class="btn" onclick="addTalent()">＋ Añadir</button></div>${renderCards(c.talents,'talents',renderTalent,'No hay Talentos registrados.')}</section>
      <section class="panel influence"><div class="panel-head"><h3>Influencia</h3><button class="btn" onclick="addInfluence()">＋ Añadir relación</button></div>${renderInfluence(c)}</section>
      <section class="panel"><h3>Ambiciones</h3><textarea onchange="set('ambitions',this.value)">${esc(c.ambitions)}</textarea></section>
      <section class="panel"><h3>Vínculos</h3><textarea onchange="set('connections',this.value)">${esc(c.connections)}</textarea></section>
      <section class="panel"><h3>Presagio</h3><textarea onchange="set('divination',this.value)">${esc(c.divination)}</textarea></section>
      <section class="panel"><h3>Notas</h3><textarea onchange="set('notes',this.value)">${esc(c.notes)}</textarea></section>
    </div>
    <div class="layout">
      <section class="panel"><div class="panel-head"><h3>Corrupción</h3></div>${resourceControl('Corrupción actual',c.corruption.current,corruptionThreshold(c),'setCorruption')}
        <div class="panel-head" style="margin-top:12px"><h4>Mutaciones y depravaciones</h4><button class="btn" onclick="addMutation()">+ Añadir</button></div>
        <div id="profileMutationList">${mutationCards(c)}</div>
        <label style="margin-top:12px">Notas de corrupción</label><textarea onchange="set('corruption.notes',this.value)">${esc(c.corruption.notes)}</textarea></section>
      <details class="panel"><summary>Características derivadas y ajustes</summary>${renderDerived(c)}<div class="grid2" style="margin-top:12px"><div><label>Bono a Heridas máximas</label><input type="number" value="${c.wounds.bonus}" onchange="setNum('wounds.bonus',this.value,-99,99,true)"></div><div><label>Máximo manual</label><input type="number" min="1" placeholder="Automático" value="${attr(c.wounds.maxOverride)}" onchange="set('wounds.maxOverride',this.value===''?'':Number(this.value),true)"></div><div><label>Bono a Iniciativa</label><input type="number" value="${c.initiativeBonus}" onchange="setNum('initiativeBonus',this.value,-99,99,true)"></div><div><label>Bono a Impedimenta</label><input type="number" value="${c.encumbranceBonus}" onchange="setNum('encumbranceBonus',this.value,-99,99,true)"></div></div></details>
    </div>
    <details class="panel"><summary>Datos físicos y características distintivas</summary><div class="grid4"><div><label>Edad</label><input value="${attr(c.age)}" onchange="set('age',this.value)"></div><div><label>Ojos</label><input value="${attr(c.eyes)}" onchange="set('eyes',this.value)"></div><div><label>Pelo</label><input value="${attr(c.hair)}" onchange="set('hair',this.value)"></div><div><label>Lateralidad</label><select onchange="set('handedness',this.value)">${['Derecha','Izquierda','Ambidiestro'].map(x=>`<option ${c.handedness===x?'selected':''}>${x}</option>`).join('')}</select></div><div><label>Altura</label><input value="${attr(c.height)}" onchange="set('height',this.value)"></div><div><label>Peso</label><input value="${attr(c.weight)}" onchange="set('weight',this.value)"></div><div class="wide"><label>Características distintivas</label><input value="${attr(c.features)}" onchange="set('features',this.value)"></div></div></details>
  </div>`;
}
function renderCreation(c){
  return `<section class="panel" id="creation-guide"><div class="panel-head"><h3>Itinerario de creación</h3><span class="small">Guía de referencia</span></div><div class="creation-path">${['1 · Atributos','2 · Origen','3 · Facción','4 · Rol','5 · Equipo','6 · Otros detalles','7 · Dar vida','8 · Toques finales'].map((x,i)=>`<div class="creation-step"><strong>${x}</strong><span>${i===0?'Determina los nueve valores':i===7?'Revisa cálculos derivados':'Completa sus beneficios y detalles'}</span></div>`).join('')}</div><div class="method-bar"><div><label>Método de atributos</label><select onchange="changeCreationXp('method',this.value)"><option value="manual" ${c.creation.method==='manual'?'selected':''}>Manual</option><option value="ordered" ${c.creation.method==='ordered'?'selected':''}>2d10 + 20 en orden · +50 PX</option><option value="arranged" ${c.creation.method==='arranged'?'selected':''}>2d10 + 20 y reordenar · +25 PX</option><option value="reroll" ${c.creation.method==='reroll'?'selected':''}>Repetir y reordenar · +0 PX</option><option value="points" ${c.creation.method==='points'?'selected':''}>Asignar 90 puntos · +0 PX</option></select></div><div class="budget"><label>${c.creation.method==='points'?'Puntos usados':'PX por atributos'}</label><strong>${c.creation.method==='points'?pointBudget(c):methodXp(c)}</strong></div><button class="btn primary" onclick="generateAttributes()" ${c.creation.method==='manual'||c.creation.method==='points'?'disabled':''}>Tirar atributos</button></div>${c.creation.method==='points'&&(pointBudget(c)!==90||Object.values(c.attributes).some(a=>a.base<24||a.base>38))?`<div class="warning" style="margin-top:9px">Debes asignar exactamente 90 puntos: entre +4 y +18 sobre la base 20 en cada atributo.</div>`:''}
    <div class="xp-options">
      ${[['randomOrigin','Origen al azar · +25 PX'],['randomFaction','Facción al azar · +75 PX'],['patronRole','Rol elegido por el Patrón · +50 PX']].map(([key,label])=>`<label class="check-row"><input type="checkbox" ${c.creation[key]?'checked':''} onchange="changeCreationXp('${key}',this.checked)"> ${label}</label>`).join('')}
      <span class="xp-total" role="status">Total de creación · ${creationXp(c)} PX</span>
    </div>
    <div class="small">Al cambiar el método o marcar y desmarcar opciones, la diferencia se aplica a PX actuales. Los PX gastados se mantienen.</div>
    ${creationXp(c)>(c.creation.credited||0)?`<button class="btn" onclick="changeCreationXp()">Aplicar ${creationXp(c)-(c.creation.credited||0)} PX pendientes de esta ficha anterior</button>`:''}
    ${creationXp(c)<(c.creation.credited||0)?'<p class="warning">El saldo disponible no cubre la reducción. Revisa los PX actuales antes de ajustar las opciones.</p>':''}
    <div class="xp-options">
      <label class="check-row"><input type="checkbox" ${c.creation.exceptional?'checked':''} onchange="set('creation.exceptional',this.checked,true)"> Permitir valores superiores a 60</label>
      <label class="check-row"><input type="checkbox" ${c.creation.expandedBonuses?'checked':''} onchange="set('creation.expandedBonuses',this.checked,true)"> Permitir bonos de atributo adicionales</label>
    </div>
    ${renderCreationBonuses(c)}
  </section>`;
}
function renderBonusPicker(c,type,label,entries){
  const counts=c.creation.bonuses[type];
  const id='bonus-'+type;
  const attribute=type==='attributes',expanded=!!c.creation.expandedBonuses;
  const {used,remaining,over}=bonusUsage(c);
  const locked=attribute&&!expanded&&(over||remaining===0);
  return `<div class="bonus-source">
    <div class="bonus-heading"><label for="${id}">${label}</label>
      ${attribute?`<span class="xp-total" role="status">${expanded?`Sin límite de bonos · ${used} asignados`:`Disponibles · ${remaining} de ${ATTRIBUTE_BONUS_TOTAL}`}</span>`:''}
    </div>
    <div class="bonus-picker">
      <select id="${id}" ${locked?'disabled':''} onchange="this.nextElementSibling.disabled=!this.value">
        <option value="">${locked?'Sin bonos disponibles':attribute?'Elige un atributo':'Elige una habilidad'}</option>
        ${entries.map(([key,name])=>{
          const full=attribute&&bonusBlocked(c,key);
          return `<option value="${attr(key)}" ${full?'disabled':''}>${esc(name)}${full&&!locked?' · +10 asignado':''}</option>`;
        }).join('')}
      </select>
      <button class="btn primary" disabled aria-label="Añadir +5 a ${label.toLowerCase()}" onclick="changeBonus('${type}',document.getElementById('${id}').value,1)">Añadir +5</button>
    </div>
    <div class="bonus-picks">${entries.filter(([key])=>counts[key]).map(([key,name])=>
      `<button class="btn" title="Quitar un bono de +5" aria-label="Quitar 5 de ${esc(name)}" onclick="changeBonus('${type}','${key}',-1)">${esc(name)} <b>+${5*counts[key]}</b> ×</button>`
    ).join('')}</div>
    <p class="small">${attribute
      ?expanded?'Puedes superar los límites de reparto. El máximo del atributo se controla por separado.':'Cuatro bonos de +5 en total, hasta dos por atributo.'
      :'Cada +5 equivale a un avance gratuito. Máximo de dos por habilidad.'}</p>
    ${attribute&&over&&!expanded?'<p class="warning">Se conservan los bonos que superan los límites. Retira los adicionales o activa «Permitir bonos de atributo adicionales» para seguir repartiendo.</p>':''}
  </div>`;
}
function renderCreationBonuses(c){
  return `<div class="creation-bonuses">
    <h3>Bonos de creación</h3>
    <div class="small">Añade los +5 que concedan tu origen, facción o rol. Pulsa un bono para quitar un +5.</div>
    <div class="bonus-panels">
      ${renderBonusPicker(c,'attributes','Atributo',Object.entries(ATTRIBUTES).map(([key,[name]])=>[key,name]))}
      ${renderBonusPicker(c,'skills','Habilidad',SKILLS.map(([name])=>[name,name]))}
    </div>
  </div>`;
}
function limitNotice(c){
  const capped=Object.keys(ATTRIBUTES).filter(k=>rawAttribute(k,c)>totalAttribute(k,c));
  return capped.length?`Límite base de ${c.creation.exceptional?100:60} aplicado a ${capped.map(k=>ATTRIBUTES[k][1]).join(', ')}. Se conservan los valores introducidos.`:'';
}
function renderAttributes(c){
  const attributes=Object.entries(ATTRIBUTES);
  const fields=[['base','Inicial',1,100],['bonus','Bonos',-99,99],['advances','Avances',0,80]];
  return `<section class="panel stats">
    <div class="panel-head" style="flex-wrap:wrap;gap:8px"><h3>Atributos</h3>
      <span class="small">Inicial + bonos + avances · +1 por avance</span></div>
    <div class="stat-tables">${[0,3,6].map(start=>{
      const group=attributes.slice(start,start+3);
      return `<table><thead><tr><th scope="col">Atributo</th>${group.map(([, [name,short]])=>`<th scope="col" title="${name}">${short}</th>`).join('')}</tr></thead>
      <tbody>${Object.keys(c.creation.bonuses.attributes).length?`<tr><th scope="row" title="Bonos de creación">Creación</th>${group.map(([key])=>`<td>+${creationBonus(key,c)}</td>`).join('')}</tr>`:''}${fields.map(([field,label,min,max])=>`<tr><th scope="row">${label}</th>${group.map(([key,[name]])=>`<td><input aria-label="${name} · ${label}" type="number" min="${min}" max="${max}" value="${attr(c.attributes[key][field])}" oninput="updateAttribute('${key}','${field}',this)" onblur="this.value=ch().attributes['${key}']['${field}']"></td>`).join('')}</tr>`).join('')}
      ${armourBonus('str',c)?`<tr><th scope="row">Equipo</th>${group.map(([key])=>`<td>+${armourBonus(key,c)}</td>`).join('')}</tr>`:''}
      <tr class="stat-total"><th scope="row">Actual</th>${group.map(([key])=>`<td id="actual-${key}" aria-live="polite">${totalAttribute(key,c)}</td>`).join('')}</tr><tr class="small"><th scope="row" title="Coste del siguiente avance en PX">PX sig.</th>${group.map(([key])=>`<td id="cost-${key}">${nextAttributeCost(key,c)}</td>`).join('')}</tr></tbody></table>`
    }).join('')}</div>
    <div class="small" id="attribute-limit" role="status">${limitNotice(c)}</div>
  </section>`
}
function derivedRow(label,value,note,warn=false){return `<div class="derived-row ${warn?'warn':''}"><div><span class="field-label">${label}</span><span class="small">${note}</span></div><strong>${value}</strong></div>`}
function renderCombat(c){
  return `<div class="stack">
    <div class="grid2"><section class="panel"><div class="panel-head"><h3>Heridas</h3><button class="btn" onclick="toggleQuickManager(true)">Gestor rápido</button></div>${resourceControl('Heridas acumuladas',currentWounds(c),woundsMax(c),'setWounds')}<div class="actions" style="flex-wrap:wrap;margin-top:8px"><button class="btn" onclick="setWounds(currentWounds(ch())-attributeBonus('tgh'))">Descanso (−${attributeBonus('tgh',c)})</button><button class="btn" onclick="setWounds(currentWounds(ch())-2*attributeBonus('tgh'))">Día completo (−${2*attributeBonus('tgh',c)})</button></div><p class="small">Al alcanzar el máximo, el personaje solo puede moverse o actuar. Chequeo de Fortaleza (Dolor) +0 para seguir consciente. El daño en exceso causa una crítica.</p></section><section class="panel"><div class="panel-head"><h3>Heridas críticas</h3><button class="btn" onclick="addCritical()">＋ Añadir</button></div><div class="resource-line"><div><label>Sin tratar / límite</label><strong class="${untreatedCritical(c)>criticalMax(c)?'warn':''}">${untreatedCritical(c)} / ${criticalMax(c)}</strong></div><span class="small">Si las no tratadas superan BRes, el personaje está Muriendo.</span></div>${renderCards(c.criticalWounds,'criticalWounds',renderCritical,'No hay Heridas críticas registradas.')}</section></div>
    <section class="panel"><div class="panel-head"><h3>Armas</h3><button class="btn" onclick="addWeapon()">＋ Añadir</button></div>${renderWeapons(c)}</section>
    <div class="layout"><section class="panel"><div class="panel-head"><h3>Blindaje</h3><button class="btn" onclick="addArmour()">＋ Añadir</button></div>${renderCards(c.armour,'armour',renderArmour,'No hay piezas de blindaje registradas.')}</section>${renderImpacts(c)}</div>
    <div class="grid2"><section class="panel"><h3 style="margin-bottom:10px">Notas de combate</h3><textarea onchange="set('combatNotes',this.value)">${esc(c.combatNotes)}</textarea></section>
      <section class="panel"><h3>Talentos</h3>${c.talents.map(t=>`<p><strong>${esc(t.name)}</strong> · ${esc(t.effect)}</p>`).join('')||'<p class="empty">No hay talentos registrados.</p>'}</section>
    </div>
  </div>`
}
function renderEquipment(c){const current=encumbranceCurrent(c),maximum=encumbranceMax(c);return `<div class="stack"><section class="panel"><div class="panel-head"><h3>Impedimenta</h3><strong class="${current>maximum?'text-danger':''}">${formatNumber(current)} / ${maximum}</strong></div><div class="bar ${current>maximum?'danger':''}"><span style="width:${Math.min(100,maximum?current/maximum*100:100)}%"></span></div>${current>maximum?`<div class="warning" style="margin-top:10px">${loadWarning(current,maximum)}</div>`:''}
  <p class="small">${hasTalent(c,'porteador')?'Porteador · 2 × BFue':'BFue'} + BRes · Incluye armas, blindajes y objetos marcados como llevados.</p>
  <label class="check-row"><input type="checkbox" ${c.packWorn?'checked':''} onchange="set('packWorn',this.checked,true)"> Mochila o cinchas puestas (+4 al máximo)</label>
  <label class="check-row"><input type="checkbox" ${c.countSmall?'checked':''} onchange="set('countSmall',this.checked,true)"> Contar 10 objetos de impedimenta 0 como 1 (opcional)</label>
  </section><section class="panel"><div class="panel-head"><h3>Equipo</h3><button class="btn" onclick="addInventory()">＋ Añadir</button></div>${c.inventory.length?`<div class="table-wrap"><table><thead><tr><th>Objeto</th><th>Cant.</th><th>Imp./u.</th><th>Llevado</th><th>Notas</th><th></th></tr></thead><tbody>${c.inventory.map((x,i)=>`<tr><td><input value="${attr(x.name)}" onchange="updateList('inventory',${i},'name',this.value)"></td><td><input class="number" type="number" min="0" value="${x.qty}" onchange="updateList('inventory',${i},'qty',Math.max(0,Number(this.value)||0),true)"></td><td><input class="number" type="number" min="0" step="0.1" value="${x.encumbrance}" onchange="updateList('inventory',${i},'encumbrance',Math.max(0,Number(this.value)||0),true)"></td><td><input type="checkbox" ${x.equipped?'checked':''} onchange="updateList('inventory',${i},'equipped',this.checked,true)"></td><td><input value="${attr(x.notes)}" onchange="updateList('inventory',${i},'notes',this.value)"></td><td><div class="actions"><button class="mini" onclick="moveList('inventory',${i},-1)" ${i===0?'disabled':''}>↑</button><button class="mini" onclick="moveList('inventory',${i},1)" ${i===c.inventory.length-1?'disabled':''}>↓</button><button class="mini danger" onclick="removeList('inventory',${i})">×</button></div></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">No hay equipo registrado.</div>'}</section><section class="panel"><h3 style="margin-bottom:12px">Divisas</h3><div class="grid2"><div><label>Solares</label><input type="number" min="0" value="${c.solars}" onchange="setNum('solars',this.value,0)"></div><div><label>Otras monedas</label><input value="${attr(c.currencies)}" onchange="set('currencies',this.value)"></div></div></section></div>`}
function renderPsychic(c){const threshold=warpThreshold(c);return `<div class="stack"><div class="layout"><section class="panel"><div class="panel-head"><h3>Carga de Disformidad</h3><label class="check-row"><input type="checkbox" ${sanctioned(c)?'checked':''} ${hasTalent(c,'psíquico autorizado')?'disabled':''} onchange="set('psychic.sanctioned',this.checked,true)"> Psíquico autorizado</label></div>${resourceControl('Carga actual',c.psychic.warpCurrent,threshold,'setWarp')}<div style="margin-top:10px"><label>Umbral manual</label><input type="number" min="0" placeholder="BVol · doble si está autorizado" value="${attr(c.psychic.warpThresholdOverride)}" onchange="set('psychic.warpThresholdOverride',this.value===''?'':Number(this.value),true)"></div></section><section class="panel"><h3 style="margin-bottom:12px">Resumen</h3>${derivedRow('Umbral',threshold,c.psychic.warpThresholdOverride!==''?'Manual':sanctioned(c)?'2 × BVol':'BVol')}${derivedRow('Carga mínima',warpFloor(c),'Poderes mantenidos · valores numéricos')}${c.psychic.warpCurrent>threshold?'<p class="warning">Si sigues por encima del umbral al final del turno, haz un chequeo de Dominio psíquico (+0).</p>':''}<p class="small">Resuelve los Fenómenos y Peligros con el DJ.</p><button class="btn" onclick="openPurge()">Purgar carga</button><p class="small">La purgación respeta los poderes mantenidos.</p></section></div><section class="panel"><div class="panel-head"><h3>Poderes psíquicos</h3><button class="btn" onclick="addPower()">＋ Añadir</button></div>${renderCards(c.psychic.powers,'psychic.powers',renderPower,'No hay Poderes psíquicos registrados.')}</section></div>`}
function renderPatron(c){
  const p=selectedPatron(c);
  const field=(key,label,tag='input')=>{
    const value=p[key]||'';
    const action=`${key==='name' && p===c.patron?'data-patron-name ':''}oninput="editPatron('${key}',this.value)"`;
    const id='patron-'+key;
    if(tag==='input')return `<div><label for="${id}">${label}</label><input id="${id}" type="text" value="${attr(value)}" ${action}></div>`;
    return `<section class="panel"><h3>${label}</h3><textarea aria-label="${label}" ${action}>${esc(value)}</textarea></section>`;
  };
  const notes=(key,label)=>field(key,label,'textarea');
  const agents=agentsOf(p);
  const contacts=renderCards(p.contacts,'patron.contacts',renderPatronContact,'No hay contactos del Patrón registrados.');
  return `<div class="stack">
    <section class="panel">
      <div class="panel-head"><h3>Identidad del Patrón</h3>${renderLinks(c,p)}</div>
      ${agents.length>1||p!==c.patron?`<p class="small" style="overflow-wrap:anywhere">Personajes vinculados · ${agents.map(a=>esc(a.name||'Sin nombre')).join(', ')||'Ninguno'}</p>`:''}
      <div class="grid3">${field('name','Nombre')}${field('faction','Facción')}${field('duty','Cometido')}${field('payGrade','Remuneración')}${field('motivation','Motivación')}${field('demeanour','Actitud')}</div>
    </section>
    <div class="grid2">${notes('privileges','Privilegios')}${notes('liabilities','Inconvenientes')}${notes('boons','Ventajas y recursos')}${notes('assets','Activos')}</div>
    <section class="panel"><div class="panel-head"><h3>Influencia, contactos e información</h3><button class="btn" onclick="addPatronContact()">＋ Añadir</button></div>${contacts}</section>
    <div class="grid2">${notes('honouredDead','Muertos de honor')}${notes('notes','Notas del Patrón')}</div>
  </div>`;
}
function renderCards(items,path,renderer,empty){return items.length?`<div class="list">${items.map((item,i)=>renderer(item,i,path)).join('')}</div>`:`<div class="empty">${empty}</div>`}
function renderCard(item,i,path,title,subtitle,body){return `<article class="list-item ${item.open?'open':''}"><div class="list-head"><button class="list-title" onclick="updateList('${path}',${i},'open',!getList('${path}')[${i}].open,true)"><strong>${esc(title)}</strong><span class="small">${esc(subtitle)}</span></button><div class="actions"><button class="mini" onclick="moveList('${path}',${i},-1)" ${i===0?'disabled':''}>↑</button><button class="mini" onclick="moveList('${path}',${i},1)" ${i===getList(path).length-1?'disabled':''}>↓</button><button class="mini" onclick="updateList('${path}',${i},'open',!getList('${path}')[${i}].open,true)">${item.open?'▴':'▾'}</button><button class="mini danger" onclick="removeList('${path}',${i})">×</button></div></div><div class="list-body">${body}</div></article>`}
function renderWeapons(c){
  if(!c.weapons.length)return '<div class="empty">No hay armas registradas.</div>';
  const fields={name:'Nombre',specialisation:'Especialización',test:'Chequeo',damage:'Daño',range:'Alcance',magazine:'Cargador',encumbrance:'Imp.',traits:'Rasgos'};
  return `<div class="table-wrap"><table class="weapons"><thead><tr>${Object.values(fields).map(label=>`<th>${label}</th>`).join('')}<th></th></tr></thead>
    <tbody>${c.weapons.map((x,i)=>`<tr>
      ${Object.entries(fields).map(([field,label])=>`<td data-label="${label}"><input aria-label="${label} · arma ${i+1}" value="${attr(x[field])}" ${field==='encumbrance'?'type="number" min="0" step="0.1"':''}
        onchange="updateList('weapons',${i},'${field}',${field==='encumbrance'?'Math.max(0,Number(this.value)||0),true':'this.value'})"></td>`).join('')}
      <td><div class="actions">
        <button class="mini" aria-label="Subir arma" onclick="moveList('weapons',${i},-1)" ${i===0?'disabled':''}>↑</button>
        <button class="mini" aria-label="Bajar arma" onclick="moveList('weapons',${i},1)" ${i===c.weapons.length-1?'disabled':''}>↓</button>
        <button class="mini danger" aria-label="Eliminar arma" onclick="removeList('weapons',${i})">×</button>
      </div></td>
    </tr>`).join('')}</tbody></table></div>`
}
function armourZones(value){
  const zones=String(value).toLowerCase().split(/[,;/+]|\s+y\s+/).map(s=>s.trim());
  return IMPACT_LOCATIONS.filter(zone=>zones.includes(zone.toLowerCase())||zones.includes('todas')||
    (zone.startsWith('Brazo')&&zones.includes('brazos'))||(zone.startsWith('Pierna')&&zones.includes('piernas')));
}
function renderImpacts(c){
  return `<section id="impactSummary" class="panel"><div class="panel-head"><h3>Localizaciones de impacto</h3></div>
    <table class="impacts"><thead><tr><th>Unidades</th><th>Ubicación</th><th>Blindaje por pieza</th></tr></thead>
    <tbody>${IMPACT_LOCATIONS.map((zone,i)=>{
      const pieces=c.armour.filter(x=>!x.carried&&armourZones(x.locations).includes(zone));
      return `<tr><td>${i===5?'6–0':i+1}</td><td>${zone}</td><td>${pieces.map(x=>`<strong>${esc(x.rating||'—')}</strong> · ${esc(x.name)}`).join('<br>')||'—'}</td></tr>`
    }).join('')}</tbody></table></section>`
}
function armourSubtitle(x){
  return [x.locations,x.rating&&`Blindaje ${x.rating}`].filter(Boolean).join(' · ');
}
function armourPicker(x,i){
  const zones=armourZones(x.locations);
  const caption=zones.length===IMPACT_LOCATIONS.length?'Todas las ubicaciones':x.locations||'Elige ubicaciones';
  return `<div><label id="zoneLabel-${i}">Ubicaciones</label>
    <details class="armour-picker" name="armour-zones" onkeydown="if(event.key==='Escape'){this.open=false;this.querySelector('summary').focus();event.stopPropagation()}">
      <summary aria-labelledby="zoneLabel-${i} zoneText-${i}"><span id="zoneText-${i}">${esc(caption)}</span></summary>
      <div class="armour-options" role="group" aria-labelledby="zoneLabel-${i}">
        <label><input type="checkbox" ${zones.length===IMPACT_LOCATIONS.length?'checked':''} onchange="toggleZone(${i},'Todas',this)">Todas las ubicaciones</label>
        ${IMPACT_LOCATIONS.map(zone=>`<label><input type="checkbox" ${zones.includes(zone)?'checked':''} onchange="toggleZone(${i},'${zone}',this)">${zone}</label>`).join('')}
      </div>
    </details></div>`;
}
function refreshArmourCard(input,x){
  const card=input.closest('.list-item');
  card.querySelector('.list-title strong').textContent=x.name||'Blindaje sin nombre';
  card.querySelector('.list-title span').textContent=armourSubtitle(x);
  document.getElementById('impactSummary').outerHTML=renderImpacts(ch());
}
function renderArmour(x,i,path){return renderCard(x,i,path,x.name||'Blindaje sin nombre',armourSubtitle(x),`<div class="grid2"><div><label>Nombre</label><input value="${attr(x.name)}" onchange="updateList('${path}',${i},'name',this.value);refreshArmourCard(this,ch().armour[${i}])"></div>${armourPicker(x,i)}<div><label>Blindaje</label><input value="${attr(x.rating)}" onchange="updateList('${path}',${i},'rating',this.value);refreshArmourCard(this,ch().armour[${i}])"></div><div><label>Impedimenta puesta</label><input type="number" min="0" step="0.1" value="${x.encumbrance}" onchange="updateList('${path}',${i},'encumbrance',Math.max(0,Number(this.value)||0),true)"></div><div><label>Impedimenta transportada</label><input type="number" min="0" placeholder="Igual que puesta" value="${attr(x.packed)}" onchange="updateList('${path}',${i},'packed',this.value===''?'':Math.max(0,Number(this.value)),true)"></div>
  <label class="check-row"><input type="checkbox" ${x.carried?'checked':''} onchange="updateList('${path}',${i},'carried',this.checked,true)"> Transportada sin vestir</label>
    <label class="check-row"><input type="checkbox" ${x.powered?'checked':''} ${x.carried?'disabled':''} onchange="updateList('${path}',${i},'powered',this.checked,true)"> Servoarmadura activa (+10 Fue, Imp. 0)</label></div><label style="margin-top:9px">Rasgos</label><textarea onchange="updateList('${path}',${i},'traits',this.value)">${esc(x.traits)}</textarea>`) }
function updatedLocations(previous,zone,checked){
  const unknown=previous.split(/[,;/+]|\s+y\s+/i).map(x=>x.trim()).filter(x=>x&&!armourZones(x).length);
  const before=armourZones(previous);
  const selected=IMPACT_LOCATIONS.filter(name=>zone==='Todas'||zone===name?checked:before.includes(name));
  return [...unknown,...selected].join(', ');
}
function toggleZone(i,zone,input){
  const x=ch().armour[i],picker=input.closest('.armour-picker');
  x.locations=updatedLocations(x.locations,zone,input.checked);
  save();
  const zones=armourZones(x.locations),all=zones.length===IMPACT_LOCATIONS.length;
  picker.querySelector('summary span').textContent=all?'Todas las ubicaciones':x.locations||'Elige ubicaciones';
  picker.querySelectorAll('input').forEach((box,index)=>{
    box.checked=index===0?all:zones.includes(IMPACT_LOCATIONS[index-1]);
  });
  refreshArmourCard(input,x);
}
function closeOtherPickers(event){
  document.querySelectorAll('.armour-picker[open]').forEach(picker=>{
    if(!picker.contains(event.target))picker.open=false;
  });
}
document.addEventListener('pointerdown',closeOtherPickers);
document.addEventListener('focusin',closeOtherPickers);
function renderCritical(x,i,path){return renderCard(x,i,path,x.location||'Herida crítica',x.noTreatment?'Sin tratamiento requerido':x.treated?'Tratada':'Sin tratar',`<div class="grid2"><div><label>Ubicación</label><select onchange="updateList('${path}',${i},'location',this.value,true)">${IMPACT_LOCATIONS.map(y=>`<option ${x.location===y?'selected':''}>${y}</option>`).join('')}</select></div><label class="check-row"><input type="checkbox" ${x.noTreatment?'disabled':''} ${x.treated?'checked':''} onchange="updateList('${path}',${i},'treated',this.checked,true)"> Tratada</label><label class="check-row"><input type="checkbox" ${x.noTreatment?'checked':''} onchange="updateList('${path}',${i},'noTreatment',this.checked,true)"> No requiere tratamiento</label></div><label style="margin-top:9px">Efecto y tratamiento</label><textarea oninput="updateList('${path}',${i},'effect',this.value)">${esc(x.effect)}</textarea>`) }
function mutationTitle(x){return x.name.trim()||'Mutación o depravación'}
function mutationSummary(x){return x.effect.length>70?x.effect.slice(0,70)+'…':x.effect}
function mutationCards(c){
  return c.corruption.mutations.length?renderCards(c.corruption.mutations,'corruption.mutations',renderMutation,''):'';
}
function renderMutation(x,i,path){
  return renderCard(x,i,path,mutationTitle(x),mutationSummary(x),`<div data-mutation="${i}">
    <label>Nombre<input value="${attr(x.name)}" oninput="editMutation(${i},'name',this.value)"></label>
    <label style="margin-top:9px">Efecto<textarea oninput="editMutation(${i},'effect',this.value)">${esc(x.effect)}</textarea></label>
  </div>`);
}
function addMutation(){
  ch().corruption.mutations.push({name:'',effect:'',open:true});
  save();render();
  document.getElementById(quickOpen?'quickMutationList':'profileMutationList')?.querySelector('.list-item:last-child input')?.focus();
}
function editMutation(i,key,value){
  updateList('corruption.mutations',i,key,value);
  const x=ch().corruption.mutations[i];
  document.querySelectorAll(`[data-mutation="${i}"]`).forEach(body=>{
    const title=body.closest('.list-item').querySelector('.list-title');
    title.querySelector('strong').textContent=mutationTitle(x);
    title.querySelector('span').textContent=mutationSummary(x);
    const field=body.querySelector(key==='name'?'input':'textarea');
    if(field.value!==value)field.value=value;
  });
}
function renderTalent(x,i,path){return renderCard(x,i,path,x.name||'Talento sin nombre',x.effect||'Talento',`<label>Nombre</label><input value="${attr(x.name)}" onchange="updateList('${path}',${i},'name',this.value,true)"><label style="margin-top:9px">Efecto</label><textarea onchange="updateList('${path}',${i},'effect',this.value)">${esc(x.effect)}</textarea>`) }
function renderPower(x,i,path){return renderCard(x,i,path,x.name||'Poder sin nombre',[x.warpCharge&&'Carga '+x.warpCharge,x.difficulty,x.range,x.target,x.duration].filter(Boolean).join(' · '),`<div class="grid3"><div><label>Nombre</label><input value="${attr(x.name)}" onchange="updateList('${path}',${i},'name',this.value,true)"></div><div><label>Valor de Disformidad</label><input value="${attr(x.warpCharge)}" onchange="changePower(${i},'warpCharge',this.value)"></div><div><label>Dificultad</label><input value="${attr(x.difficulty)}" onchange="updateList('${path}',${i},'difficulty',this.value,true)"></div><div><label>Alcance</label><input value="${attr(x.range)}" onchange="updateList('${path}',${i},'range',this.value,true)"></div><div><label>Objetivo</label><input value="${attr(x.target)}" onchange="updateList('${path}',${i},'target',this.value)"></div><div><label>Duración</label><input value="${attr(x.duration)}" onchange="updateList('${path}',${i},'duration',this.value)"></div></div><label class="check-row"><input type="checkbox" ${x.maintained?'checked':''} onchange="changePower(${i},'maintained',this.checked)"> Poder mantenido</label><button class="btn" onclick="openManifest(${i})">Registrar manifestación</button><label style="margin-top:9px">Efecto</label><textarea onchange="updateList('${path}',${i},'effect',this.value)">${esc(x.effect)}</textarea>`) }
function renderPatronContact(x,i,path){return renderCard(x,i,path,x.name||'Contacto sin nombre',[x.faction,`Influencia ${x.influence}`].filter(Boolean).join(' · '),`<div class="grid3"><div><label>Contacto</label><input value="${attr(x.name)}" onchange="updateList('${path}',${i},'name',this.value,true)"></div><div><label>Facción</label><input value="${attr(x.faction)}" onchange="updateList('${path}',${i},'faction',this.value,true)"></div><div><label>Influencia</label><input type="number" value="${x.influence}" onchange="updateList('${path}',${i},'influence',Number(this.value)||0,true)"></div></div><label style="margin-top:9px">Información</label><textarea onchange="updateList('${path}',${i},'intel',this.value)">${esc(x.intel)}</textarea>`) }
function renderInfluence(c){return c.influence.length?`<div class="table-wrap"><table><thead><tr><th>Facción</th><th>Influencia</th><th>Contactos</th><th></th></tr></thead><tbody>${c.influence.map((x,i)=>`<tr><td><input value="${attr(x.faction)}" onchange="updateList('influence',${i},'faction',this.value)"></td><td><input class="number" type="number" value="${x.value}" onchange="updateList('influence',${i},'value',Number(this.value)||0)"></td><td><input value="${attr(x.contacts)}" onchange="updateList('influence',${i},'contacts',this.value)"></td><td><button class="mini danger" onclick="removeList('influence',${i})">×</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">No hay Influencia registrada.</div>'}
function resourceControl(label,current,max,setter){const percent=max?Math.min(100,current/max*100):0;return `<div class="resource-line"><div><label>${label}</label><div class="track"><button onclick="${setter}(${Number(current)-1})">−</button><input type="number" min="0" value="${current}" onchange="${setter}(this.value)"><button onclick="${setter}(${Number(current)+1})">＋</button></div><div class="bar ${(setter==='setWounds'?current>=max:current>max)?'danger':''}"><span style="width:${percent}%"></span></div></div><strong>${current} / ${max}</strong></div>`}
function methodXp(c){
  return c.creation.method==='ordered'?50:c.creation.method==='arranged'?25:0;
}
function creationXp(c=ch()){
  const m=c.creation;
  return methodXp(c)+(m.randomOrigin?25:0)+(m.randomFaction?75:0)+(m.patronRole?50:0);
}
