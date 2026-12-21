const PLAYER_ABILITY_FIELDS = [
  ["str","FUE"],
  ["dex","DES"],
  ["con","CON"],
  ["int","INT"],
  ["wis","SAB"],
  ["cha","CAR"]
];

function getAbilityModifier(score){
  const value=Number(score);
  return Number.isFinite(value) ? Math.floor((value-10)/2) : 0;
}

function getProficiencyBonus(level){
  const value=Math.min(20,Math.max(1,Math.round(Number(level) || 1)));
  return 2 + Math.floor((value-1)/4);
}

function formatSigned(value){
  const number=Number(value) || 0;
  return number>=0 ? `+${number}` : String(number);
}

function getPassivePerception(player){
  const wisdomModifier=getAbilityModifier(player.abilities.wis.score);
  const proficiency=player.abilities.wis.proficient ? getProficiencyBonus(player.level) : 0;
  return 10 + wisdomModifier + proficiency;
}

function renderPlayerCharacters(){
const __pp=document.querySelector('.player-panel');
if(__pp){
  const n=(state.playerCharacters||[]).length;
  __pp.classList.toggle('compact-mode',n<=2);
}

  const grid=document.getElementById("playerCharactersGrid");
  if(!grid) return;

  if(!state.playerCharacters.length){
    grid.innerHTML='<div class="empty">No hay PJs registrados.</div>';
    return;
  }

  grid.innerHTML=state.playerCharacters.map((player,playerIndex)=>`
    <section class="card player-card nav-scroll-target" id="player-${player.id}">
      <div class="item-head">
        <div class="player-card-name">
          ${player.editingName ? `
            <label>Nombre del PJ</label>
            <input
              value="${escapeAttr(player.name)}"
              onchange="savePlayerName(${playerIndex},this.value)"
              onkeydown="handlePlayerNameKey(event,${playerIndex},this.value)">
          ` : `<h2 class="event-title-display">${escapeHtml(player.name)}</h2>`}
        </div>
        <div class="item-actions">
          <button class="player-card-toggle square-button" type="button"
            onclick="togglePlayerCardExpanded(${playerIndex})"
            aria-expanded="${player.cardExpanded}"
            title="${player.cardExpanded ? "Contraer ficha" : "Expandir ficha"}">
            ${player.cardExpanded ? "▴" : "▾"}
          </button>
          <button class="square-button"
            onclick="${player.editingName
              ? `savePlayerName(${playerIndex},this.closest('.item-head').querySelector('input').value)`
              : `togglePlayerNameEdit(${playerIndex})`}"
            title="${player.editingName ? "Guardar nombre" : "Editar nombre"}">
            ${player.editingName ? "↩" : "✎"}
          </button>
          <button class="danger square-button"
            onclick="deletePlayerCharacter(${playerIndex})"
            title="Eliminar PJ">×</button>
        </div>
      </div>

      ${player.cardExpanded ? `
      <div class="player-identity-row">
        <div>
          <label>Raza</label>
          <input value="${escapeAttr(player.race)}" placeholder="Ej. Elfo"
            onchange="updatePlayerCharacter(${playerIndex},'race',this.value)">
        </div>
        <div>
          <label>Clase</label>
          <input value="${escapeAttr(player.className)}" placeholder="Ej. Mago"
            onchange="updatePlayerCharacter(${playerIndex},'className',this.value)">
        </div>
        <div>
          <label>Nivel</label>
          <input type="number" min="1" max="20" step="1" value="${player.level}"
            onchange="updatePlayerNumber(${playerIndex},'level',this.value,1,20)">
        </div>
      </div>

      <div class="player-card-section">
        <h4>Características</h4>
        <div class="ability-grid">
          ${PLAYER_ABILITY_FIELDS.map(([key,label])=>`
            <div class="ability-box">
              <label>${label}</label>
              <div class="ability-line">
                <button
                  type="button"
                  class="proficiency-dot ${player.abilities[key].proficient ? "active" : ""}"
                  title="${player.abilities[key].proficient ? "Competente" : "No competente"}"
                  aria-label="${label}: ${player.abilities[key].proficient ? "competente" : "no competente"}"
                  aria-pressed="${player.abilities[key].proficient ? "true" : "false"}"
                  onclick="togglePlayerAbilityProficiency(${playerIndex},'${key}')"></button>
                <input type="number" min="1" max="30" step="1"
                  value="${player.abilities[key].score}"
                  title="Puntuación"
                  aria-label="${label}: puntuación"
                  onchange="updatePlayerAbilityScore(${playerIndex},'${key}',this.value)">
                <div class="ability-modifier"
                  title="Bonificador calculado"
                  aria-label="${label}: bonificador ${formatSigned(getAbilityModifier(player.abilities[key].score))}">
                  ${formatSigned(getAbilityModifier(player.abilities[key].score))}
                </div>
              </div>
            </div>
          `).join("")}
        </div>
        <div class="derived-stats-row">
          <div class="derived-stat">
            <label>Bonus de competencia</label>
            <div class="derived-value">${formatSigned(getProficiencyBonus(player.level))}</div>
          </div>
          <div class="derived-stat">
            <label>Percepción pasiva</label>
            <div class="derived-value">${getPassivePerception(player)}</div>
          </div>
        </div>
      </div>

      <div class="player-card-section">
        <div class="subsection-head">
          <h4>NPCs relacionados</h4>
          <button onclick="addPlayerRelatedNpc(${playerIndex})">+ Añadir NPC</button>
        </div>
        <div class="player-related-list">
          ${player.relatedNpcs.length ? player.relatedNpcs.map((npc,npcIndex)=>`
            <div class="character-card npc-summary-card">
              <div class="npc-summary-head">
                <div class="npc-summary-view-group">
                  <div class="npc-summary-main">
                    <div class="npc-summary-name-wrap">
                      ${npc.editingName ? `
                        <input value="${escapeAttr(npc.name)}"
                          size="${Math.max(String(npc.name || '').length,8)}"
                          oninput="this.size=Math.max(this.value.length,8)"
                          onchange="savePlayerNpcName(${playerIndex},${npcIndex},this.value)"
                          onkeydown="handlePlayerNpcNameKey(event,${playerIndex},${npcIndex},this.value)">
                      ` : `<h5 class="npc-summary-name">${escapeHtml(npc.name)}</h5>`}
                    </div>
                    <div class="npc-summary-meta">
                      ${escapeHtml([npc.relationship, npc.status].filter(Boolean).join(" • ") || "Sin relación ni estado")}
                    </div>
                  </div>

                  <button class="npc-summary-toggle"
                    onclick="togglePlayerRelatedNpcExpanded(${playerIndex},${npcIndex})"
                    title="${npc.expanded ? "Contraer NPC" : "Ver detalles del NPC"}"
                    aria-expanded="${npc.expanded ? "true" : "false"}">
                    ${npc.expanded ? "▴" : "▾"}
                  </button>
                </div>

                <div class="npc-summary-actions">
                  <button class="square-button"
                    onclick="${npc.editingName
                      ? `savePlayerNpcName(${playerIndex},${npcIndex},this.closest('.npc-summary-head').querySelector('input').value)`
                      : `togglePlayerNpcNameEdit(${playerIndex},${npcIndex})`}"
                    title="${npc.editingName ? "Guardar nombre" : "Editar nombre"}">
                    ${npc.editingName ? "↩" : "✎"}
                  </button>
                  <button class="danger square-button"
                    onclick="deletePlayerRelatedNpc(${playerIndex},${npcIndex})"
                    title="Eliminar personaje">×</button>
                </div>
              </div>
              ${npc.expanded ? `
                <div class="npc-expanded-content">
                  <div class="compact-grid">
                    <div>
                      <label>Especie o raza</label>
                      <input value="${escapeAttr(npc.species)}" placeholder="Ej. Humano"
                        onchange="updatePlayerRelatedNpc(${playerIndex},${npcIndex},'species',this.value)">
                    </div>
                    <div>
                      <label>Rol o cargo</label>
                      <input value="${escapeAttr(npc.role)}" placeholder="Ej. Mentora"
                        onchange="updatePlayerRelatedNpc(${playerIndex},${npcIndex},'role',this.value)">
                    </div>
                    <div>
                      <label>Estado</label>
                      <select onchange="updatePlayerRelatedNpc(${playerIndex},${npcIndex},'status',this.value)">
                        ${CHARACTER_STATES.map(status=>`
                          <option ${status===npc.status ? "selected" : ""}>${status}</option>
                        `).join("")}
                      </select>
                    </div>
                    <div>
                      <label>Relación</label>
                      <input value="${escapeAttr(npc.relationship)}" placeholder="Ej. Mentor, rival, familiar"
                        onchange="updatePlayerRelatedNpc(${playerIndex},${npcIndex},'relationship',this.value)">
                    </div>
                  </div>
                  <textarea class="item-notes"
                    placeholder="Motivaciones, conflictos, secretos o situación actual..."
                    onchange="updatePlayerRelatedNpc(${playerIndex},${npcIndex},'notes',this.value)">${escapeHtml(npc.notes)}</textarea>
                </div>
              ` : ""}
            </div>
          `).join("") : '<div class="empty">No hay NPCs relacionados.</div>'}
        </div>
      </div>

      <div class="player-card-section">
        <label>Notas</label>
        <textarea class="player-notes"
          placeholder="Objetivos, secretos, objetos, deudas, tramas personales..."
          onchange="updatePlayerCharacter(${playerIndex},'notes',this.value)">${escapeHtml(player.notes)}</textarea>
      </div>
      ` : ""}
    </section>
  `).join("");

  renderFloatingNav();
  applyLanguage();
}
