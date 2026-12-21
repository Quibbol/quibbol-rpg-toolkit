let editingLogIndex=-1;

function renderLog(){
  const list = document.getElementById("logList");
  if(!list) return;
  if(!state.log.length){
    list.innerHTML = '<div class="empty">Todavía no hay entradas.</div>';
    applyLanguage();
    return;
  }
  list.innerHTML = state.log.slice().reverse().map((x, revIdx)=>{
    const originalIdx = state.log.length - 1 - revIdx;
    const isEditing=editingLogIndex===originalIdx;
    return `
      <div class="log-item">
        ${isEditing ? `
          <div class="row">
            <div>
              <label>Fecha en campaña</label>
              <input id="logEditDate-${originalIdx}" value="${escapeAttr(x.date || "")}">
            </div>
            <div>
              <label>Evento o región</label>
              <input id="logEditSource-${originalIdx}" value="${escapeAttr(x.source || "")}">
            </div>
          </div>
          <label>Suceso</label>
          <textarea id="logEditText-${originalIdx}">${escapeHtml(x.text)}</textarea>
        ` : `
          <strong>${escapeHtml(x.date || "Sin fecha")} — ${escapeHtml(x.source || "General")}</strong>
          <span>${escapeHtml(x.text)}</span>
        `}
        <div class="log-item-actions">
          <button class="danger" onclick="deleteLog(${originalIdx})">Eliminar</button>
          ${isEditing ? `
            <button class="primary" onclick="saveLogEdit(${originalIdx})">Guardar cambios</button>
            <button onclick="cancelLogEdit()">Cancelar</button>
          ` : `
            <button onclick="editLog(${originalIdx})">Editar</button>
          `}
        </div>
      </div>`;
  }).join("");
  applyLanguage();
}

function editLog(i){
  if(!state.log[i]) return;
  editingLogIndex=i;
  renderLog();
  requestAnimationFrame(()=>document.getElementById(`logEditText-${i}`)?.focus());
}

function cancelLogEdit(){
  editingLogIndex=-1;
  renderLog();
}

function saveLogEdit(i){
  if(!state.log[i]) return;
  const date=document.getElementById(`logEditDate-${i}`)?.value.trim() || "";
  const source=document.getElementById(`logEditSource-${i}`)?.value.trim() || "";
  const text=document.getElementById(`logEditText-${i}`)?.value.trim() || "";
  if(!text){
    alert(currentLanguage === "en" ? "Describe an occurrence." : "Describe un suceso.");
    return;
  }
  state.log[i]={...state.log[i],date,source,text,updatedAt:new Date().toISOString()};
  editingLogIndex=-1;
  autoSave();
  renderLog();
}

function addLog(){
  const date=document.getElementById("logDate").value.trim();
  const source=document.getElementById("logSource").value.trim();
  const text=document.getElementById("logText").value.trim();
  if(!text){ alert(currentLanguage === "en" ? "Describe an occurrence." : "Describe un suceso."); return; }
  state.log.push({date,source,text,createdAt:new Date().toISOString()});
  document.getElementById("logDate").value="";
  document.getElementById("logSource").value="";
  document.getElementById("logText").value="";
  autoSave();
  renderLog();
}

function deleteLog(i){
  if(editingLogIndex===i){
    editingLogIndex=-1;
  }else if(editingLogIndex>i){
    editingLogIndex--;
  }
  state.log.splice(i,1);
  autoSave();
  renderLog();
}
