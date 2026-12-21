function escapeHtml(str){
  return String(str ?? "")
    .replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
}
function escapeAttr(str){
  return escapeHtml(str).replaceAll('"',"&quot;");
}

function renderWorldTitle(){
  const container = document.getElementById("worldTitleEditor");
  if(!container) return;

  const settings = state.settings;
  const appName = currentLanguage === "en" ? "World Panel" : "Panel de Mundo";
  document.title = `${appName} — ${settings.worldName}`;
  if(settings.editingWorldName){
    container.innerHTML = `
      <h1>
        <span class="world-title-prefix" data-i18n="Panel de Mundo —">Panel de Mundo —</span>
      </h1>
      <input id="worldNameInput" class="world-title-input"
        value="${escapeAttr(settings.worldName)}"
        aria-label="Nombre del mundo"
        onkeydown="handleWorldNameKey(event,this.value)">
      <button class="world-title-edit-button" type="button"
        onclick="saveWorldName(document.getElementById('worldNameInput').value)"
        title="Guardar nombre del mundo"
        aria-label="Guardar nombre del mundo">↩</button>
    `;
  }else{
    container.innerHTML = `
      <h1>
        <span class="world-title-prefix" data-i18n="Panel de Mundo —">Panel de Mundo —</span>
        <span class="world-name">${escapeHtml(settings.worldName)}</span>
      </h1>
      <button class="world-title-edit-button" type="button"
        onclick="toggleWorldNameEdit()"
        title="Editar nombre del mundo"
        aria-label="Editar nombre del mundo">✎</button>
    `;
  }
}

function toggleWorldNameEdit(){
  state.settings.editingWorldName = true;
  autoSave();
  renderWorldTitle();
  applyLanguage();
  requestAnimationFrame(()=>{
    const input = document.getElementById("worldNameInput");
    if(input){
      input.focus();
      input.select();
    }
  });
}

function saveWorldName(value){
  const clean = String(value ?? "").trim();
  state.settings.worldName = clean || "...";
  state.settings.editingWorldName = false;
  autoSave();
  renderWorldTitle();
  applyLanguage();
}

function handleWorldNameKey(event,value){
  if(event.key === "Enter"){
    event.preventDefault();
    saveWorldName(value);
  }else if(event.key === "Escape"){
    event.preventDefault();
    state.settings.editingWorldName = false;
    renderWorldTitle();
    applyLanguage();
  }
}

function syncPreferencesToState(){
  state.settings.theme = currentTheme;
  state.settings.language = currentLanguage;
}

function render(){
  ensureWorldUndoBaseline();
  renderWorldSelector();
  renderWorldTitle();
  renderEvents();
  renderRegions();
  renderPlayerCharacters();
  renderImportantNpcs();
  renderCalendar();
  renderLog();
  renderFloatingNav();
  applyTheme();
  applyLanguage();
  updateUndoButton();
}

const milestoneDetailUI={};

function getMilestoneDetailUI(eventIndex){
  const event=state.events[eventIndex];
  if(!event || !event.milestones.length){
    milestoneDetailUI[eventIndex]={milestoneIndex:-1,tab:"currentSituation"};
    return milestoneDetailUI[eventIndex];
  }

  const current=milestoneDetailUI[eventIndex] || {
    milestoneIndex:-1,
    tab:"currentSituation"
  };
  const allowedTabs=["currentSituation","involvedActivities","availableAdventures","directorNotes"];
  const tab=allowedTabs.includes(current.tab) ? current.tab : "currentSituation";

  let milestoneIndex=Number.isInteger(current.milestoneIndex)
    ? current.milestoneIndex
    : -1;

  if(milestoneIndex >= event.milestones.length){
    milestoneIndex=event.milestones.length-1;
  }
  if(milestoneIndex < -1){
    milestoneIndex=-1;
  }

  milestoneDetailUI[eventIndex]={milestoneIndex,tab};
  return milestoneDetailUI[eventIndex];
}

function selectMilestoneDetail(eventIndex,milestoneIndex){
  const current=getMilestoneDetailUI(eventIndex);
  const isAlreadySelected=current.milestoneIndex===milestoneIndex;

  milestoneDetailUI[eventIndex]={
    milestoneIndex:isAlreadySelected ? -1 : milestoneIndex,
    tab:current.tab
  };
  renderEvents();
}

function selectMilestoneTab(eventIndex,tab){
  const current=getMilestoneDetailUI(eventIndex);
  milestoneDetailUI[eventIndex]={milestoneIndex:current.milestoneIndex,tab};
  renderEvents();
}

function renderMilestoneDetail(eventIndex){
  const event=state.events[eventIndex];
  const ui=getMilestoneDetailUI(eventIndex);
  if(!event || ui.milestoneIndex<0){
    return "";
  }

  const milestone=event.milestones[ui.milestoneIndex];
  const tabs=[
    ["currentSituation","Situación actual"],
    ["involvedActivities","Actividades"],
    ["availableAdventures","Aventuras"],
    ["directorNotes","Notas del Director"]
  ];
  const labels={
    currentSituation:"Situación actual",
    involvedActivities:"Actividades de los implicados",
    availableAdventures:"Aventuras disponibles",
    directorNotes:"Notas del Director del hito"
  };

  return `
    <div class="milestone-detail">
      <div class="milestone-detail-head">
        <strong>Detalles: ${escapeHtml(milestone.text)}</strong>
        <span class="small">Hito ${ui.milestoneIndex+1} de ${event.milestones.length}</span>
      </div>
      <div class="milestone-tabs" role="tablist">
        ${tabs.map(([key,label])=>`
          <button
            class="milestone-tab ${ui.tab===key ? "active" : ""}"
            type="button"
            role="tab"
            aria-selected="${ui.tab===key}"
            onclick="selectMilestoneTab(${eventIndex},'${key}')">${label}</button>
        `).join("")}
      </div>
      <label>${labels[ui.tab]}</label>
      <textarea
        aria-label="${labels[ui.tab]}"
        placeholder="Escribe aquí..."
        onchange="updateMilestoneField(${eventIndex},${ui.milestoneIndex},'${ui.tab}',this.value)">${escapeHtml(milestone[ui.tab] || "")}</textarea>
    </div>
  `;
}


function getCalendarMonthStart(monthIndex){
  return state.calendar.months
    .slice(0,monthIndex)
    .reduce((total,month)=>total + month.days,0) % 7;
}

function updateCalendarMonthCount(value){
  const nextCount=clampCalendarValue(value,1,CALENDAR_MAX_MONTHS,state.calendar.monthCount);
  const months=state.calendar.months.slice(0,nextCount);
  while(months.length<nextCount){
    months.push(createCalendarMonth(months.length));
  }

  state.calendar.monthCount=nextCount;
  state.calendar.months=months;

  const selected=state.calendar.selectedDay;
  if(selected && selected.monthIndex>=nextCount){
    state.calendar.selectedDay={
      monthIndex:nextCount-1,
      day:Math.min(selected.day,months[nextCount-1].days)
    };
  }

  autoSave();
  renderCalendar();
}

function updateCalendarMonthDays(monthIndex,value){
  const month=state.calendar.months[monthIndex];
  if(!month) return;

  month.days=clampCalendarValue(value,1,CALENDAR_MAX_DAYS,month.days);

  const selected=state.calendar.selectedDay;
  if(selected?.monthIndex===monthIndex && selected.day>month.days){
    state.calendar.selectedDay={
      monthIndex,
      day:month.days
    };
  }

  autoSave();
  renderCalendar();
}

function updateCalendarMonthName(monthIndex,value){
  const clean=String(value ?? "").trim();
  state.calendar.months[monthIndex].name=clean || `Mes ${monthIndex + 1}`;
  autoSave();
}

function updateCalendarSeason(monthIndex,value){
  if(!CALENDAR_SEASONS.includes(value)) return;
  state.calendar.months[monthIndex].season=value;
  autoSave();
}

function selectCalendarDay(monthIndex,day){
  const current=state.calendar.selectedDay;
  const sameDay=current &&
    current.monthIndex===monthIndex &&
    current.day===day;

  state.calendar.selectedDay=sameDay
    ? null
    : {monthIndex,day};

  autoSave();
  renderCalendar();
}

function renderCalendar(){
  const grid=document.getElementById("calendarGrid");
  const controls=document.getElementById("calendarControls");
  if(!grid || !controls) return;

  const selected=state.calendar.selectedDay;

  controls.innerHTML=`
    <label class="calendar-month-count-control" for="calendarMonthCount">
      Meses del año
      <input
        id="calendarMonthCount"
        type="number"
        min="1"
        max="12"
        step="1"
        value="${state.calendar.monthCount}"
        onchange="updateCalendarMonthCount(this.value)">
    </label>
  `;

  const monthCards=state.calendar.months.map((month,monthIndex)=>{
    const startOffset=getCalendarMonthStart(monthIndex);
    const daysInMonth=month.days;
    const spacers=Array.from(
      {length:startOffset},
      ()=>'<div class="calendar-day-spacer" aria-hidden="true"></div>'
    ).join("");
    const days=Array.from({length:daysInMonth},(_,dayIndex)=>{
      const day=dayIndex+1;
      const isSelected=selected?.monthIndex===monthIndex && selected?.day===day;
      return `
        <button
          class="calendar-day ${isSelected ? "selected" : ""}"
          type="button"
          aria-pressed="${isSelected}"
          aria-label="${escapeAttr(month.name)}, día ${day}"
          onclick="selectCalendarDay(${monthIndex},${day})">${day}</button>
      `;
    }).join("");

    return `
      <section class="calendar-month nav-scroll-target" id="calendar-month-${monthIndex + 1}">
        <div class="calendar-month-header">
          <div class="calendar-month-top">
            <input
              class="calendar-month-name"
              value="${escapeAttr(month.name)}"
              aria-label="Nombre del mes ${monthIndex + 1}"
              onchange="updateCalendarMonthName(${monthIndex},this.value)">
            <label class="calendar-days-control">
              <input
                type="number"
                min="1"
                max="31"
                step="1"
                value="${month.days}"
                aria-label="Días de ${escapeAttr(month.name)}"
                onchange="updateCalendarMonthDays(${monthIndex},this.value)">
              días
            </label>
          </div>
          <div class="calendar-month-subrow">
            <select
              class="calendar-season"
              aria-label="Estación de ${escapeAttr(month.name)}"
              onchange="updateCalendarSeason(${monthIndex},this.value)">
              ${CALENDAR_SEASONS.map(season=>`
                <option value="${season}" ${season===month.season ? "selected" : ""}>${season}</option>
              `).join("")}
            </select>
          </div>
        </div>
        <div class="calendar-weekdays" aria-hidden="true">
          ${CALENDAR_WEEKDAYS.map(day=>`<div class="calendar-weekday">${day}</div>`).join("")}
        </div>
        <div class="calendar-days">
          ${spacers}
          ${days}
        </div>
      </section>
    `;
  }).join("");

  grid.innerHTML=monthCards;
  applyLanguage();
}

function renderEvents(){
  const grid = document.getElementById("eventsGrid");
  grid.innerHTML = "";
  state.events.forEach((ev, idx)=>{
    const milestoneUI=getMilestoneDetailUI(idx);
    const card = document.createElement("section");
    card.className = "card nav-scroll-target";
    card.id = `event-${ev.id}`;
    card.innerHTML = `
      <div class="event-card-header">
        <div class="event-title-area">
          ${ev.editingTitle ? `
            <label>Título del evento</label>
            <input
              class="event-title-input"
              value="${escapeAttr(ev.name)}"
              onchange="saveEventTitle(${idx},this.value)"
              onkeydown="handleTitleKey(event,${idx},this.value)"
              aria-label="Editar título del evento">
          ` : `
            <h2 class="event-title-display">${escapeHtml(ev.name)}</h2>
          `}
        </div>
        <div class="event-card-actions">
          <button
            class="square-button"
            onclick="toggleTitleEdit(${idx})"
            title="${ev.editingTitle ? "Cancelar edición" : "Editar título"}"
            aria-label="${ev.editingTitle ? "Cancelar edición del título" : "Editar título"}">
            ${ev.editingTitle ? "↩" : "✎"}
          </button>
          <button
            class="danger square-button"
            onclick="deleteEvent(${idx})"
            title="Eliminar tarjeta de evento"
            aria-label="Eliminar tarjeta de evento">×</button>
        </div>
      </div>
      <div class="row">
        <div>
          <label>Estado</label>
          <select onchange="updateEvent(${idx},'status',this.value)">
            ${STATUS.map(s=>`<option ${s===ev.status?'selected':''}>${s}</option>`).join("")}
          </select>
        </div>
        <div>
          <label>Fase actual</label>
          <input value="${escapeAttr(ev.phase)}" onchange="updateEvent(${idx},'phase',this.value)">
        </div>
      </div>

      <label>Progreso de hitos</label>
      ${(()=>{
        const total = ev.milestones.length;
        const completed = ev.milestones.filter(m=>m.done).length;
        const percent = total ? Math.round((completed / total) * 100) : 0;
        return `
          <div class="progress-wrap">
            <div class="progress"><div style="width:${percent}%"></div></div>
            <div class="progress-label">
              <span>${completed}/${total} hitos</span>
              <span>${percent}%</span>
            </div>
          </div>`;
      })()}

      <label>Siguiente detonante</label>
      <input value="${escapeAttr(ev.trigger)}" onchange="updateEvent(${idx},'trigger',this.value)">

      <label style="margin-top:10px">Notas del Director</label>
      <textarea onchange="updateEvent(${idx},'notes',this.value)">${escapeHtml(ev.notes)}</textarea>

      <h3 style="margin-top:14px">Hitos</h3>
      <div class="milestone-list">
        ${ev.milestones.length ? ev.milestones.map((m,i)=>`
          <div class="milestone-row ${m.done ? "done" : ""} ${milestoneUI.milestoneIndex===i ? "active" : ""}">
            <input
              type="checkbox"
              ${m.done ? "checked" : ""}
              aria-label="Marcar hito como completado"
              onchange="toggleMilestone(${idx},${i},this.checked)">
            <input
              type="text"
              value="${escapeAttr(m.text)}"
              aria-label="Editar hito"
              onchange="editMilestone(${idx},${i},this.value)">
            <button
              class="icon-button"
              type="button"
              title="${milestoneUI.milestoneIndex===i ? "Ocultar detalles del hito" : "Ver detalles del hito"}"
              aria-label="${milestoneUI.milestoneIndex===i ? "Ocultar detalles del hito" : "Ver detalles del hito"}"
              aria-expanded="${milestoneUI.milestoneIndex===i}"
              onclick="selectMilestoneDetail(${idx},${i})">☰</button>
            <button
              class="danger icon-button milestone-delete"
              title="Eliminar hito"
              aria-label="Eliminar hito"
              onclick="deleteMilestone(${idx},${i})"><span class="card-delete-glyph" aria-hidden="true">×</span></button>
          </div>
        `).join("") : '<div class="empty">No hay hitos. Añade el primer paso.</div>'}
      </div>
      <button style="margin-top:10px" onclick="addMilestone(${idx})">+ Añadir hito</button>
      ${renderMilestoneDetail(idx)}
    `;
    grid.appendChild(card);
  });

  renderFloatingNav();
}


function diagnosisTone(label){
  const found = DIAGNOSIS_OPTIONS.find(item=>item.label===label);
  return found?.tone || "alert";
}

function suggestDiagnosis(){
  return [
    "Próspera",
    "Estable",
    "Movilizada",
    "Tensionada",
    "Asediada",
    "Convulsa",
    "Devastada",
    "Colapsada",
    "Aislada",
    "Influyente"
  ];
}

function renderDiagnosisEditor(region,index){
  const suggestions=suggestDiagnosis();
  return `
    <div class="diagnosis-editor">
      <div class="diagnosis-editor-head">
        <strong>Diagnóstico de la región</strong>
        <span class="small">Sugerencias contextuales</span>
      </div>
      <div class="diagnosis-input-row">
        <div>
          <label>Etiqueta</label>
          <input value="${escapeAttr(region.diagnosis || "")}"
            onkeydown="handleDiagnosisKey(event,${index},this.value)"
            onchange="saveDiagnosis(${index},this.value)">
        </div>
        <button onclick="saveDiagnosis(${index},this.parentElement.querySelector('input').value)">Guardar</button>
      </div>
      <div class="diagnosis-suggestions">
        ${suggestions.map(label=>`
          <button class="suggestion-chip" onclick="applyDiagnosisSuggestion(${index},'${escapeAttr(label)}')">
            ${escapeHtml(label)}
          </button>
        `).join("")}
      </div>
    </div>
  `;
}

function toggleDiagnosisEdit(index){
  state.regions[index].editingDiagnosis=!state.regions[index].editingDiagnosis;
  renderRegions();
}

function saveDiagnosis(index,value){
  state.regions[index].diagnosis=value.trim()||"Estable";
  state.regions[index].editingDiagnosis=false;
  autoSave();
  renderRegions();
}

function applyDiagnosisSuggestion(index,label){
  state.regions[index].diagnosis=label;
  state.regions[index].editingDiagnosis=false;
  autoSave();
  renderRegions();
}

function handleDiagnosisKey(event,index,value){
  if(event.key==="Enter"){
    event.preventDefault();
    saveDiagnosis(index,value);
  }else if(event.key==="Escape"){
    event.preventDefault();
    state.regions[index].editingDiagnosis=false;
    renderRegions();
  }
}

function renderRegions(){
  const box = document.getElementById("regionsCard");
  if(!state.regions.length){
    box.innerHTML = '<div class="empty">No hay regiones. Crea la primera para comenzar.</div>';
    return;
  }

  box.innerHTML = state.regions.map((r,idx)=>`
    <div class="region nav-scroll-target" id="region-${r.id}">
      <div class="region-head">
        <div class="region-title-area">
          ${r.editingName ? `
            <label>Nombre de la región</label>
            <input
              class="region-title-input"
              value="${escapeAttr(r.name)}"
              onchange="saveRegionName(${idx},this.value)"
              onkeydown="handleRegionNameKey(event,${idx},this.value)"
              aria-label="Editar nombre de la región">
          ` : `
            <h3 class="region-title-display">${escapeHtml(r.name)}</h3>
            <div class="diagnosis-wrap">
              <span class="diagnosis-tag" data-tone="${diagnosisTone(r.diagnosis)}">
                <span class="diagnosis-dot"></span>
                ${escapeHtml(r.diagnosis || "Estable")}
              </span>
              <button class="square-button" onclick="${r.editingDiagnosis ? `saveDiagnosis(${idx},this.closest('.diagnosis-wrap').nextElementSibling.querySelector('input').value)` : `toggleDiagnosisEdit(${idx})`}"
                title="${r.editingDiagnosis ? 'Guardar diagnóstico' : 'Editar diagnóstico'}"
                aria-label="${r.editingDiagnosis ? 'Guardar diagnóstico' : 'Editar diagnóstico'}">
                ${r.editingDiagnosis ? "↩" : "✎"}
              </button>
            </div>
            ${r.editingDiagnosis ? renderDiagnosisEditor(r,idx) : ""}
          `}
        </div>
        <div class="region-actions">
          <button
            class="square-button"
            onclick="${r.editingName ? `saveRegionName(${idx},this.closest('.region-head').querySelector('.region-title-input').value)` : `toggleRegionNameEdit(${idx})`}"
            title="${r.editingName ? 'Guardar nombre' : 'Editar nombre'}"
            aria-label="${r.editingName ? 'Guardar nombre' : 'Editar nombre'}">
            ${r.editingName ? "↩" : "✎"}
          </button>
          <button
            class="danger square-button"
            onclick="deleteRegion(${idx})"
            title="Eliminar región"
            aria-label="Eliminar región">×</button>
        </div>
      </div>
      <div class="row" style="margin-top:8px">
        <div>
          <label>Estabilidad</label>
          <select onchange="updateRegion(${idx},'stability',this.value)">
            ${REGION_STATUS.map(s=>`<option ${s===r.stability?'selected':''}>${s}</option>`).join("")}
          </select>
        </div>
        <div>
          <label>Situación militar</label>
          <select onchange="updateRegion(${idx},'military',this.value)">
            ${MILITARY.map(s=>`<option ${s===r.military?'selected':''}>${s}</option>`).join("")}
          </select>
        </div>
      </div>
      <div class="region-section nav-scroll-target" id="region-${r.id}-politics">
        <h4>Estado político</h4>
        <div class="political-grid">
          ${POLITICAL_FIELDS.map(([key,label])=>`
            <div class="political-row">
              <span>${label}</span>
              <div class="rating-dots" aria-label="${label}: ${r.politics[key]} de 5">
                ${[1,2,3,4,5].map(value=>`
                  <button
                    class="rating-dot ${value <= r.politics[key] ? "filled" : ""}"
                    onclick="setPoliticalRating(${idx},'${key}',${value})"
                    title="${label}: ${value} de 5"
                    aria-label="Establecer ${label} en ${value} de 5"></button>
                `).join("")}
              </div>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="region-section nav-scroll-target" id="region-${r.id}-relations">
        <h4>Relaciones</h4>
        <div class="relations-list">
          ${state.regions.length > 1 ? state.regions
            .map((other,otherIdx)=>({other,otherIdx}))
            .filter(({other})=>other.id !== r.id)
            .map(({other})=>{
              const current = getRelation(r.id,other.id);
              return `
                <div class="relation-row">
                  <span class="relation-name">${escapeHtml(other.name)}</span>
                  <select
                    onchange="setRelation('${escapeAttr(r.id)}','${escapeAttr(other.id)}',this.value)"
                    aria-label="Relación entre ${escapeAttr(r.name)} y ${escapeAttr(other.name)}">
                    ${RELATION_STATES.map(status=>`
                      <option ${status===current ? "selected" : ""}>${status}</option>
                    `).join("")}
                  </select>
                </div>`;
            }).join("")
            : '<div class="empty">Añade otra región para establecer relaciones.</div>'}
        </div>
      </div>

      <div class="region-section nav-scroll-target" id="region-${r.id}-cities">
        <div class="subsection-head">
          <h4>Ciudades</h4>
          <button onclick="addCity(${idx})">+ Añadir ciudad</button>
        </div>
        <div class="city-list">
          ${r.cities.length ? r.cities.map((city,cityIdx)=>`
            <div class="city-card npc-summary-card">
              <div class="npc-summary-head">
                <div class="npc-summary-view-group">
                  <div class="npc-summary-main">
                    <div class="npc-summary-name-wrap">
                      ${city.editingName ? `
                        <input value="${escapeAttr(city.name)}"
                          size="${Math.max(String(city.name || '').length,8)}"
                          oninput="this.size=Math.max(this.value.length,8)"
                          onchange="saveCityName(${idx},${cityIdx},this.value)"
                          onkeydown="handleCityNameKey(event,${idx},${cityIdx},this.value)">
                      ` : `<h5 class="npc-summary-name">${escapeHtml(city.name)}</h5>`}
                    </div>
                    <div class="npc-summary-meta">
                      ${escapeHtml([city.state, city.population].filter(Boolean).join(" • ") || "Sin estado ni población")}
                    </div>
                  </div>
                  <button class="npc-summary-toggle"
                    onclick="toggleCityExpanded(${idx},${cityIdx})"
                    title="${city.expanded ? "Contraer ciudad" : "Ver detalles de la ciudad"}"
                    aria-expanded="${city.expanded ? "true" : "false"}">
                    ${city.expanded ? "▴" : "▾"}
                  </button>
                </div>
                <div class="npc-summary-actions">
                  <button class="square-button"
                    onclick="${city.editingName
                      ? `saveCityName(${idx},${cityIdx},this.closest('.npc-summary-head').querySelector('input').value)`
                      : `toggleCityNameEdit(${idx},${cityIdx})`}"
                    title="${city.editingName ? "Guardar nombre" : "Editar nombre"}">
                    ${city.editingName ? "↩" : "✎"}
                  </button>
                  <button class="danger square-button" onclick="deleteCity(${idx},${cityIdx})"
                    title="Eliminar ciudad">×</button>
                </div>
              </div>
              ${city.expanded ? `
                <div class="npc-expanded-content">
                  <div class="compact-grid">
                    <div>
                      <label>Estado de la ciudad</label>
                      <select onchange="updateCity(${idx},${cityIdx},'state',this.value)">
                        ${CITY_STATES.map(status=>`<option ${status===city.state?"selected":""}>${status}</option>`).join("")}
                      </select>
                    </div>
                    <div>
                      <label>Población</label>
                      <input value="${escapeAttr(city.population)}" placeholder="Ej. 32.000"
                        onchange="updateCity(${idx},${cityIdx},'population',this.value)">
                    </div>
                  </div>
                  <div class="city-ratings">
                    ${CITY_RATING_FIELDS.map(([key,label])=>`
                      <div class="city-rating">
                        <div class="city-rating-label"><span>${label}</span><span>${city.ratings[key]}/5</span></div>
                        <div class="mini-dots">
                          ${[1,2,3,4,5].map(value=>`
                            <button class="mini-dot ${value <= city.ratings[key] ? "filled" : ""}"
                              onclick="setCityRating(${idx},${cityIdx},'${key}',${value})"
                              title="${label}: ${value} de 5"></button>
                          `).join("")}
                        </div>
                      </div>
                    `).join("")}
                  </div>
                  <textarea class="item-notes" placeholder="Notas sobre la ciudad..."
                    onchange="updateCity(${idx},${cityIdx},'notes',this.value)">${escapeHtml(city.notes)}</textarea>
                </div>
              ` : ""}
            </div>
          `).join("") : '<div class="empty">No hay ciudades registradas en esta región.</div>'}
        </div>
      </div>

      <div class="region-section nav-scroll-target" id="region-${r.id}-characters">
        <div class="subsection-head">
          <h4>Personajes importantes</h4>
          <button onclick="addCharacter(${idx})">+ Añadir personaje</button>
        </div>
        <div class="character-list">
          ${r.characters.length ? r.characters.map((character,charIdx)=>{
            const locationName=r.cities.find(city=>city.id===character.cityId)?.name || "Región / sin concretar";
            return `
            <div class="character-card npc-summary-card">
              <div class="npc-summary-head">
                <div class="npc-summary-view-group">
                  <div class="npc-summary-main">
                    <div class="npc-summary-name-wrap">
                      ${character.editingName ? `
                        <input value="${escapeAttr(character.name)}"
                          size="${Math.max(String(character.name || '').length,8)}"
                          oninput="this.size=Math.max(this.value.length,8)"
                          onchange="saveCharacterName(${idx},${charIdx},this.value)"
                          onkeydown="handleCharacterNameKey(event,${idx},${charIdx},this.value)">
                      ` : `<h5 class="npc-summary-name">${escapeHtml(character.name)}</h5>`}
                    </div>
                    <div class="npc-summary-meta">
                      ${escapeHtml([
                        character.role || character.species,
                        character.status,
                        locationName
                      ].filter(Boolean).join(" • "))}
                    </div>
                  </div>
                  <button class="npc-summary-toggle"
                    onclick="toggleCharacterExpanded(${idx},${charIdx})"
                    title="${character.expanded ? "Contraer personaje" : "Ver detalles del personaje"}"
                    aria-expanded="${character.expanded ? "true" : "false"}">
                    ${character.expanded ? "▴" : "▾"}
                  </button>
                </div>
                <div class="npc-summary-actions">
                  <button class="square-button"
                    onclick="${character.editingName
                      ? `saveCharacterName(${idx},${charIdx},this.closest('.npc-summary-head').querySelector('input').value)`
                      : `toggleCharacterNameEdit(${idx},${charIdx})`}"
                    title="${character.editingName ? "Guardar nombre" : "Editar nombre"}">
                    ${character.editingName ? "↩" : "✎"}
                  </button>
                  <button class="danger square-button" onclick="deleteCharacter(${idx},${charIdx})"
                    title="Eliminar personaje">×</button>
                </div>
              </div>
              ${character.expanded ? `
                <div class="npc-expanded-content">
                  <div class="compact-grid">
                    <div>
                      <label>Especie o raza</label>
                      <input value="${escapeAttr(character.species)}" placeholder="Ej. Humano"
                        onchange="updateCharacter(${idx},${charIdx},'species',this.value)">
                    </div>
                    <div>
                      <label>Rol o cargo</label>
                      <input value="${escapeAttr(character.role)}" placeholder="Ej. Gobernadora"
                        onchange="updateCharacter(${idx},${charIdx},'role',this.value)">
                    </div>
                    <div>
                      <label>Estado</label>
                      <select onchange="updateCharacter(${idx},${charIdx},'status',this.value)">
                        ${CHARACTER_STATES.map(status=>`<option ${status===character.status?"selected":""}>${status}</option>`).join("")}
                      </select>
                    </div>
                    <div>
                      <label>Ubicación</label>
                      <select onchange="updateCharacter(${idx},${charIdx},'cityId',this.value)">
                        <option value="" ${!character.cityId?"selected":""}>Región / sin concretar</option>
                        ${r.cities.map(city=>`
                          <option value="${escapeAttr(city.id)}" ${city.id===character.cityId?"selected":""}>${escapeHtml(city.name)}</option>
                        `).join("")}
                      </select>
                    </div>
                  </div>
                  <textarea class="item-notes"
                    placeholder="Motivaciones, relaciones, secretos o situación actual..."
                    onchange="updateCharacter(${idx},${charIdx},'notes',this.value)">${escapeHtml(character.notes)}</textarea>
                </div>
              ` : ""}
            </div>`;
          }).join("") : '<div class="empty">No hay personajes importantes registrados.</div>'}
        </div>
      </div>

      <div class="region-section nav-scroll-target" id="region-${r.id}-notes">
        <label>Notas</label>
        <textarea onchange="updateRegion(${idx},'notes',this.value)">${escapeHtml(r.notes)}</textarea>
      </div>
    </div>
  `).join("");

  renderFloatingNav();
  applyLanguage();
}
