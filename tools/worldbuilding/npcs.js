const IMPORTANT_NPC_ABILITY_FIELDS=[
  ["str","FUE"],["dex","DES"],["con","CON"],["int","INT"],["wis","SAB"],["cha","CAR"]
];
const IMPORTANT_NPC_FEATURE_SECTIONS=[
  ["traits","Rasgos"],
  ["actions","Acciones"],
  ["bonusActions","Acciones adicionales"],
  ["reactions","Reacciones"],
  ["legendaryActions","Acciones legendarias"],
  ["lairActions","Acciones de guarida"]
];

function npcAbilityModifier(score){
  return Math.floor((Number(score || 10)-10)/2);
}
function signedNpcNumber(value){
  const n=Number(value);
  return Number.isFinite(n) ? `${n>=0?"+":""}${n}` : "";
}
function createImportantNpcFeature(label){
  return {
    id:`npc-feature-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,
    name:`Nueva ${label.toLowerCase()}`,
    type:"",
    activation:"",
    attackBonus:"",
    reach:"",
    damage:"",
    save:"",
    recharge:"",
    description:"",
    notes:"",
    expanded:true
  };
}
function addImportantNpc(){
  state.importantNpcs.push({
    id:`important-npc-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,
    name:"Nuevo Personaje del archivo",
    editingName:true,
    species:"",
    alignment:"",
    role:"",
    size:"Mediano",
    armorClass:"",
    hitPoints:"",
    hitDice:"",
    speed:"",
    initiative:"",
    challengeRating:"",
    proficiencyBonus:"",
    abilities:Object.fromEntries(IMPORTANT_NPC_ABILITY_FIELDS.map(([key])=>[key,{score:10,save:""}])),
    vulnerabilities:"",
    resistances:"",
    immunities:"",
    conditionImmunities:"",
    skills:"",
    senses:"",
    languages:"",
    traits:[],
    actions:[],
    bonusActions:[],
    reactions:[],
    legendaryActions:[],
    lairActions:[],
    cardExpanded:true,
    defensesSectionExpanded:true,
    traitsSectionExpanded:true,
    actionsSectionExpanded:true,
    actionSubsectionsExpanded:{
      actions:true,
      bonusActions:true,
      reactions:true,
      legendaryActions:true,
      lairActions:true
    },
    notes:""
  });
  autoSave();
  renderImportantNpcs();
}
function moveImportantNpc(index,direction){
  const target=index+direction;
  if(index<0 || target<0 || index>=state.importantNpcs.length || target>=state.importantNpcs.length) return;
  [state.importantNpcs[index],state.importantNpcs[target]]=
    [state.importantNpcs[target],state.importantNpcs[index]];
  autoSave();
  renderImportantNpcs();
}

function deleteImportantNpc(index){
  if(!confirm("¿Eliminar este Personaje del archivo?")) return;
  state.importantNpcs.splice(index,1);
  autoSave();
  renderImportantNpcs();
}
function updateImportantNpc(index,field,value){
  const npc=state.importantNpcs[index];
  if(!npc) return;
  npc[field]=value;
  autoSave();
}
function updateImportantNpcAbility(index,key,field,value){
  const npc=state.importantNpcs[index];
  if(!npc?.abilities?.[key]) return;
  npc.abilities[key][field]=field==="score"
    ? Math.min(30,Math.max(1,Math.round(Number(value)||10)))
    : value;
  autoSave();
  if(field==="score") renderImportantNpcs();
}
function toggleImportantNpcNameEdit(index){
  const npc=state.importantNpcs[index];
  if(!npc) return;
  npc.editingName=!npc.editingName;
  autoSave();
  renderImportantNpcs();
}
function saveImportantNpcName(index,value){
  const npc=state.importantNpcs[index];
  if(!npc) return;
  npc.name=String(value||"").trim() || "Personaje sin nombre";
  npc.editingName=false;
  autoSave();
  renderImportantNpcs();
}
function handleImportantNpcNameKey(event,index,value){
  if(event.key==="Enter"){event.preventDefault();saveImportantNpcName(index,value)}
  if(event.key==="Escape"){state.importantNpcs[index].editingName=false;renderImportantNpcs()}
}
function addImportantNpcFeature(npcIndex,section,label){
  const npc=state.importantNpcs[npcIndex];
  if(!npc || !Array.isArray(npc[section])) return;

  npc.cardExpanded=true;

  if(section==="traits"){
    npc.traitsSectionExpanded=true;
  }else{
    npc.actionsSectionExpanded=true;
    npc.actionSubsectionsExpanded=npc.actionSubsectionsExpanded || {};
    npc.actionSubsectionsExpanded[section]=true;
  }

  npc[section].push(createImportantNpcFeature(label));
  autoSave();
  renderImportantNpcs();
}

function toggleImportantNpcActionSubsection(npcIndex,section){
  const npc=state.importantNpcs?.[npcIndex];
  if(!npc) return;
  npc.actionSubsectionsExpanded=npc.actionSubsectionsExpanded || {};
  npc.actionSubsectionsExpanded[section]=npc.actionSubsectionsExpanded[section] === false;
  autoSave();
  renderImportantNpcs();
}

function moveImportantNpcFeature(npcIndex,section,featureIndex,direction){
  const list=state.importantNpcs?.[npcIndex]?.[section];
  if(!Array.isArray(list)) return;
  const targetIndex=featureIndex+direction;
  if(targetIndex<0 || targetIndex>=list.length) return;
  [list[featureIndex],list[targetIndex]]=[list[targetIndex],list[featureIndex]];
  autoSave();
  renderImportantNpcs();
}

function updateImportantNpcFeature(npcIndex,section,featureIndex,field,value){
  const feature=state.importantNpcs?.[npcIndex]?.[section]?.[featureIndex];
  if(!feature) return;
  feature[field]=value;
  autoSave();
}
function toggleImportantNpcFeature(npcIndex,section,featureIndex){
  const feature=state.importantNpcs?.[npcIndex]?.[section]?.[featureIndex];
  if(!feature) return;
  feature.expanded=!feature.expanded;
  autoSave();
  renderImportantNpcs();
}
function deleteImportantNpcFeature(npcIndex,section,featureIndex){
  const list=state.importantNpcs?.[npcIndex]?.[section];
  if(!list) return;
  list.splice(featureIndex,1);
  autoSave();
  renderImportantNpcs();
}
function importantNpcFeatureMeta(feature){
  return [
    feature.type,
    feature.activation,
    feature.attackBonus ? `Ataque ${feature.attackBonus}` : "",
    feature.save,
    feature.recharge
  ].filter(Boolean).join(" • ") || "Sin detalles";
}
function renderImportantNpcFeature(npcIndex,section,feature,featureIndex){
  const isTrait=section==="traits";
  return `
    <div class="npc-feature-card ${isTrait ? "npc-trait-card" : ""}">
      <div class="npc-feature-summary">
        <div class="npc-feature-summary-main">
          <button class="npc-feature-toggle" type="button"
            onclick="toggleImportantNpcFeature(${npcIndex},'${section}',${featureIndex})"
            aria-expanded="${feature.expanded}">
            ${feature.expanded?"▴":"▾"}
          </button>
          <div style="min-width:0">
            <div class="npc-feature-title">${escapeHtml(feature.name)}</div>
            ${isTrait ? "" : `<div class="npc-feature-meta">${escapeHtml(importantNpcFeatureMeta(feature))}</div>`}
          </div>
        </div>
        <div class="npc-feature-actions">
          ${isTrait ? "" : `
            <div class="npc-feature-order">
              <button class="square-button" type="button"
                onclick="moveImportantNpcFeature(${npcIndex},'${section}',${featureIndex},-1)"
                title="Mover arriba"
                ${featureIndex===0 ? "disabled" : ""}>↑</button>
              <button class="square-button" type="button"
                onclick="moveImportantNpcFeature(${npcIndex},'${section}',${featureIndex},1)"
                title="Mover abajo"
                ${featureIndex===state.importantNpcs[npcIndex][section].length-1 ? "disabled" : ""}>↓</button>
            </div>
          `}
          <button class="danger square-button" type="button"
            onclick="deleteImportantNpcFeature(${npcIndex},'${section}',${featureIndex})"
            title="Eliminar">×</button>
        </div>
      </div>
      ${feature.expanded ? `
        <div class="npc-feature-body">
          ${isTrait ? `
            <div>
              <label>Nombre</label>
              <input value="${escapeAttr(feature.name)}"
                onchange="updateImportantNpcFeature(${npcIndex},'${section}',${featureIndex},'name',this.value);renderImportantNpcs()">
            </div>
            <label>Descripción</label>
            <textarea onchange="updateImportantNpcFeature(${npcIndex},'${section}',${featureIndex},'description',this.value)">${escapeHtml(feature.description)}</textarea>
          ` : `
            <div class="npc-feature-fields">
              <div><label>Nombre</label><input value="${escapeAttr(feature.name)}"
                onchange="updateImportantNpcFeature(${npcIndex},'${section}',${featureIndex},'name',this.value);renderImportantNpcs()"></div>
              <div><label>Tipo</label><input value="${escapeAttr(feature.type)}" placeholder="Cuerpo a cuerpo, pasivo..."
                onchange="updateImportantNpcFeature(${npcIndex},'${section}',${featureIndex},'type',this.value)"></div>
              <div><label>Activación</label><input value="${escapeAttr(feature.activation)}" placeholder="Acción, reacción..."
                onchange="updateImportantNpcFeature(${npcIndex},'${section}',${featureIndex},'activation',this.value)"></div>
              <div><label>Bonificador al ataque</label><input value="${escapeAttr(feature.attackBonus)}" placeholder="+7"
                onchange="updateImportantNpcFeature(${npcIndex},'${section}',${featureIndex},'attackBonus',this.value)"></div>
              <div><label>Alcance</label><input value="${escapeAttr(feature.reach)}" placeholder="1,5 m / 18 m"
                onchange="updateImportantNpcFeature(${npcIndex},'${section}',${featureIndex},'reach',this.value)"></div>
              <div><label>Daño</label><input value="${escapeAttr(feature.damage)}" placeholder="2d8+4 cortante"
                onchange="updateImportantNpcFeature(${npcIndex},'${section}',${featureIndex},'damage',this.value)"></div>
              <div><label>Salvación</label><input value="${escapeAttr(feature.save)}" placeholder="DES CD 15"
                onchange="updateImportantNpcFeature(${npcIndex},'${section}',${featureIndex},'save',this.value)"></div>
              <div><label>Recarga o usos</label><input value="${escapeAttr(feature.recharge)}" placeholder="Recarga 5–6 / 3 al día"
                onchange="updateImportantNpcFeature(${npcIndex},'${section}',${featureIndex},'recharge',this.value)"></div>
            </div>
            <label>Descripción</label>
            <textarea onchange="updateImportantNpcFeature(${npcIndex},'${section}',${featureIndex},'description',this.value)">${escapeHtml(feature.description)}</textarea>
          `}
        </div>` : ""}
    </div>`;
}

function toggleImportantNpcSection(npcIndex,sectionKey){
  const npc=state.importantNpcs?.[npcIndex];
  if(!npc) return;
  npc[sectionKey]=!npc[sectionKey];
  autoSave();
  renderImportantNpcs();
}

function renderImportantNpcs(){
  const grid=document.getElementById("importantNpcsGrid");
  if(!grid) return;
  if(!state.importantNpcs?.length){
    grid.innerHTML='<div class="empty">No hay Personajes registrados.</div>';
    return;
  }
  grid.innerHTML=state.importantNpcs.map((npc,npcIndex)=>`
    <section class="card important-npc-card">
      <div class="item-head">
        <div style="min-width:0">
          ${npc.editingName ? `
            <label>Nombre del NPC</label>
            <input value="${escapeAttr(npc.name)}"
              onchange="saveImportantNpcName(${npcIndex},this.value)"
              onkeydown="handleImportantNpcNameKey(event,${npcIndex},this.value)">
          ` : `<h2 class="event-title-display">${escapeHtml(npc.name)}</h2>`}
        </div>
        <div class="item-actions">
          <button class="square-button" type="button"
            onclick="moveImportantNpc(${npcIndex},-1)"
            title="Mover personaje arriba"
            ${npcIndex===0 ? "disabled" : ""}>↑</button>
          <button class="square-button" type="button"
            onclick="moveImportantNpc(${npcIndex},1)"
            title="Mover personaje abajo"
            ${npcIndex===state.importantNpcs.length-1 ? "disabled" : ""}>↓</button>
          <button class="npc-card-toggle" type="button"
            onclick="toggleImportantNpcSection(${npcIndex},'cardExpanded')"
            aria-expanded="${npc.cardExpanded}"
            title="${npc.cardExpanded ? "Contraer ficha" : "Expandir ficha"}">
            ${npc.cardExpanded ? "▴" : "▾"}
          </button>
          <button class="square-button" onclick="${npc.editingName
            ? `saveImportantNpcName(${npcIndex},this.closest('.item-head').querySelector('input').value)`
            : `toggleImportantNpcNameEdit(${npcIndex})`}">${npc.editingName?"↩":"✎"}</button>
          <button class="danger square-button" onclick="deleteImportantNpc(${npcIndex})">×</button>
        </div>
      </div>

      ${npc.cardExpanded ? `
      <div class="npc-identity-grid">
        <div><label>Especie o tipo</label><input value="${escapeAttr(npc.species)}" placeholder="Humanoide, infernal..."
          onchange="updateImportantNpc(${npcIndex},'species',this.value)"></div>
        <div><label>Rol</label><input value="${escapeAttr(npc.role)}" placeholder="Villano, aliado..."
          onchange="updateImportantNpc(${npcIndex},'role',this.value)"></div>
        <div><label>Tamaño</label><input value="${escapeAttr(npc.size)}"
          onchange="updateImportantNpc(${npcIndex},'size',this.value)"></div>
        <div><label>Alineamiento</label><input value="${escapeAttr(npc.alignment)}" placeholder="Legal malvado..."
          onchange="updateImportantNpc(${npcIndex},'alignment',this.value)"></div>
        <div><label>Dados de golpe</label><input value="${escapeAttr(npc.hitDice)}" placeholder="18d10+90"
          onchange="updateImportantNpc(${npcIndex},'hitDice',this.value)"></div>
        <div><label>PG</label><input value="${escapeAttr(npc.hitPoints)}" placeholder="199"
          onchange="updateImportantNpc(${npcIndex},'hitPoints',this.value)"></div>
      </div>

      <div class="npc-section">
        <div class="npc-core-stats">
          ${[
            ["armorClass","CA",npc.armorClass,"18"],
            ["hitPoints","PG",npc.hitPoints,"199"],
            ["speed","Velocidad",npc.speed,"9 m, vuelo 18 m"],
            ["initiative","Iniciativa",npc.initiative,"+7"],
            ["challengeRating","CR",npc.challengeRating,"11"],
            ["proficiencyBonus","BC",npc.proficiencyBonus,"+4"]
          ].map(([key,label,value,placeholder])=>`
            <div class="npc-core-stat"><label>${label}</label>
              <input value="${escapeAttr(value)}" placeholder="${placeholder}"
                onchange="updateImportantNpc(${npcIndex},'${key}',this.value)">
            </div>`).join("")}
        </div>
      </div>

      <div class="npc-section">
        <h4>Características y salvaciones</h4>
        <div class="npc-abilities-horizontal">
          ${IMPORTANT_NPC_ABILITY_FIELDS.map(([key,label])=>`
            <div class="npc-ability-cell">
              <strong>${label}</strong>
              <input type="number" min="1" max="30" value="${npc.abilities[key].score}"
                title="Puntuación"
                onchange="updateImportantNpcAbility(${npcIndex},'${key}','score',this.value)">
              <div class="npc-ability-mod">${signedNpcNumber(npcAbilityModifier(npc.abilities[key].score))}</div>
              <input value="${escapeAttr(npc.abilities[key].save)}" placeholder="Salv."
                title="Bonificador de salvación"
                onchange="updateImportantNpcAbility(${npcIndex},'${key}','save',this.value)">
            </div>`).join("")}
        </div>
      </div>

      <div class="npc-section">
        <div class="npc-section-titlebar">
          <h3>Defensas, sentidos, idiomas y habilidades</h3>
          <button class="square-button" type="button"
            onclick="toggleImportantNpcSection(${npcIndex},'defensesSectionExpanded')"
            aria-expanded="${npc.defensesSectionExpanded}">
            ${npc.defensesSectionExpanded ? "▴" : "▾"}
          </button>
        </div>
        ${npc.defensesSectionExpanded ? `
          <div class="npc-defense-grid" style="margin-top:8px">
          <div class="npc-skills-field">
            <label>Habilidades</label>
            <textarea
              placeholder="Ej. Percepción +7, Sigilo +5, Persuasión +6..."
              onchange="updateImportantNpc(${npcIndex},'skills',this.value)">${escapeHtml(npc.skills)}</textarea>
          </div>
          <div><label>Vulnerabilidades</label><input value="${escapeAttr(npc.vulnerabilities)}"
            onchange="updateImportantNpc(${npcIndex},'vulnerabilities',this.value)"></div>
          <div><label>Resistencias</label><input value="${escapeAttr(npc.resistances)}"
            onchange="updateImportantNpc(${npcIndex},'resistances',this.value)"></div>
          <div><label>Inmunidades</label><input value="${escapeAttr(npc.immunities)}"
            placeholder="Daño y estados inmunes..."
            onchange="updateImportantNpc(${npcIndex},'immunities',this.value)"></div>
          <div><label>Sentidos</label><input value="${escapeAttr(npc.senses)}" placeholder="Visión en la oscuridad 36 m..."
            onchange="updateImportantNpc(${npcIndex},'senses',this.value)"></div>
          <div><label>Idiomas</label><input value="${escapeAttr(npc.languages)}"
            onchange="updateImportantNpc(${npcIndex},'languages',this.value)"></div>
          </div>
        ` : ""}
      </div>

      <div class="npc-section">
        <div class="npc-section-titlebar">
          <h3>Rasgos${npc.traits.length ? ` · ${npc.traits.length}` : ""}</h3>
          <div class="npc-section-title-actions">
            ${npc.traitsSectionExpanded ? `
              <button type="button"
                onclick="addImportantNpcFeature(${npcIndex},'traits','Rasgo')">
                + Añadir rasgo
              </button>
            ` : ""}
            <button class="square-button" type="button"
              onclick="toggleImportantNpcSection(${npcIndex},'traitsSectionExpanded')"
              aria-expanded="${npc.traitsSectionExpanded}">
              ${npc.traitsSectionExpanded ? "▴" : "▾"}
            </button>
          </div>
        </div>
        ${npc.traitsSectionExpanded ? `
          <div class="npc-feature-list">
            ${npc.traits.length
              ? npc.traits.map((feature,featureIndex)=>renderImportantNpcFeature(npcIndex,'traits',feature,featureIndex)).join("")
              : '<div class="empty">Sin rasgos.</div>'}
          </div>` : ""}
      </div>

      <div class="npc-section">
        <div class="npc-section-titlebar">
          <h3>Acciones</h3>
          <button class="square-button" type="button"
            onclick="toggleImportantNpcSection(${npcIndex},'actionsSectionExpanded')"
            aria-expanded="${npc.actionsSectionExpanded}">
            ${npc.actionsSectionExpanded ? "▴" : "▾"}
          </button>
        </div>
        ${npc.actionsSectionExpanded ? `
          ${[
            ["actions","Acciones"],
            ["bonusActions","Acciones adicionales"],
            ["reactions","Reacciones"],
            ["legendaryActions","Acciones legendarias"],
            ["lairActions","Acciones de guarida"]
          ].map(([section,label])=>{
            const subsectionOpen=npc.actionSubsectionsExpanded?.[section] !== false;
            return `
            <div class="npc-actions-group">
              <div class="subsection-head">
                <h4>${label}${npc[section].length ? ` · ${npc[section].length}` : ""}</h4>
                <button class="npc-subsection-toggle" type="button"
                  onclick="toggleImportantNpcActionSubsection(${npcIndex},'${section}')"
                  aria-expanded="${subsectionOpen}"
                  title="${subsectionOpen ? "Contraer subsección" : "Expandir subsección"}">
                  ${subsectionOpen ? "▴" : "▾"}
                </button>
              </div>
              ${subsectionOpen ? `
                <div class="npc-section-inline-actions">
                  <button type="button"
                    onclick="addImportantNpcFeature(${npcIndex},'${section}','${label.replace(/es$/,"").replace(/s$/,"")}')">
                    + Añadir
                  </button>
                </div>
                <div class="npc-feature-list">
                  ${npc[section].length
                    ? npc[section].map((feature,featureIndex)=>renderImportantNpcFeature(npcIndex,section,feature,featureIndex)).join("")
                    : `<div class="empty">Sin ${label.toLowerCase()}.</div>`}
                </div>
              ` : ""}
            </div>`;
          }).join("")}
        ` : ""}
      </div>

      <div class="npc-section">
        <h4>Notas</h4>
        <textarea class="npc-card-notes" placeholder="Motivaciones, relaciones, tácticas, secretos y evolución..."
          onchange="updateImportantNpc(${npcIndex},'notes',this.value)">${escapeHtml(npc.notes)}</textarea>
      </div>
      ` : ""}
    </section>
  `).join("");
}

function toggleNpcCodexPanel(force){
  const overlay=document.getElementById("npcCodexOverlay");
  const button=document.getElementById("npcCodexButton");
  if(!overlay || !button) return;
  const open=typeof force==="boolean" ? force : !overlay.classList.contains("open");
  if(open){
    togglePlayerPanel(false);
    toggleNotesPanel(false);
  }
  overlay.classList.toggle("open",open);
  button.classList.toggle("open",open);
  document.body.classList.toggle("npc-codex-open",open);
  setPanelButton(button, open, '♜', 'Archivo de Personajes');
}
