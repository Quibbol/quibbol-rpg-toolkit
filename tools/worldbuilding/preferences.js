const UI_TRANSLATIONS = {
  "Panel de Mundo — ...":"World Panel — ...",
  "Panel de Mundo —":"World Panel —",
  "Nombre del mundo":"World Name",
  "Editar nombre del mundo":"Edit world name",
  "Guardar nombre del mundo":"Save world name",
  "Panel local para seguir eventos, regiones y consecuencias de campaña.":"Local dashboard for tracking campaign events, regions, and consequences.",
  "Guardar":"Save",
  "Exportar JSON":"Export JSON",
  "Importar JSON":"Import JSON",
  "Restablecer":"Reset",
  "Grandes eventos":"Major Events",
  "+ Crear evento":"+ Create Event",
  "Estado de las regiones":"Region Status",
  "+ Crear región":"+ Create Region",
  "Personajes jugadores":"Player Characters",
  "+ Añadir PJ":"+ Add PC",
  "Abrir personajes jugadores":"Open player characters",
  "Cerrar personajes jugadores":"Close player characters",
  "Nombre del PJ":"PC Name",
  "Raza":"Ancestry",
  "Clase":"Class",
  "Nivel":"Level",
  "Características":"Abilities",
  "Puntuación":"Score",
  "Bonificador":"Modifier",
  "Bonus de competencia":"Proficiency Bonus",
  "Competente":"Proficient",
  "No competente":"Not proficient",
  "Percepción pasiva":"Passive Perception",
  "NPCs relacionados":"Related NPCs",
  "+ Añadir NPC":"+ Add NPC",
  "Relación":"Relationship",
  "No hay PJs registrados.":"No player characters recorded.",
  "No hay NPCs relacionados.":"No related NPCs.",
  "Calendario":"Calendar",
  "Configuración del calendario":"Calendar settings",
  "Meses del año":"Months per year",
  "días":"days",
  "Días":"Days",
  "Año":"Year",
  "Invierno":"Winter",
  "Primavera":"Spring",
  "Verano":"Summer",
  "Otoño":"Autumn",
  "Registro del Director":"Game Master's Log",
  "Fecha en campaña":"In-world Date",
  "Evento o región":"Event or Region",
  "Suceso":"Occurrence",
  "Añadir entrada":"Add Entry",
  "Los datos se guardan en este navegador mediante localStorage.":"Data is stored in this browser using localStorage.",
  "Índice":"Index",
  "Secciones":"Sections",
  "Eventos":"Events",
  "Regiones":"Regions",
  "No hay eventos.":"No events.",
  "No hay regiones.":"No regions.",
  "Título del evento":"Event Title",
  "Estado":"Status",
  "Fase actual":"Current Phase",
  "Progreso de hitos":"Milestone Progress",
  "Siguiente detonante":"Next Trigger",
  "Notas del Director":"Game Master's Notes",
  "Hitos":"Milestones",
  "Situación actual":"Current Situation",
  "Actividades de los implicados":"Activities of Those Involved",
  "Aventuras disponibles":"Available Adventures",
  "Notas del Director del hito":"Milestone GM Notes",
  "No hay hitos. Añade el primer paso.":"No milestones. Add the first step.",
  "+ Añadir hito":"+ Add Milestone",
  "Diagnóstico de la región":"Region Diagnosis",
  "Sugerencias contextuales":"Contextual Suggestions",
  "Etiqueta":"Label",
  "No hay regiones. Crea la primera para comenzar.":"No regions. Create the first one to begin.",
  "Nombre de la región":"Region Name",
  "Estabilidad":"Stability",
  "Situación militar":"Military Situation",
  "Estado político":"Political Status",
  "Relaciones":"Relations",
  "Añade otra región para establecer relaciones.":"Add another region to establish relations.",
  "Ciudades":"Cities",
  "+ Añadir ciudad":"+ Add City",
  "Nombre de la ciudad":"City Name",
  "Estado de la ciudad":"City Status",
  "Población":"Population",
  "No hay ciudades registradas en esta región.":"No cities recorded in this region.",
  "Personajes importantes":"Important Characters",
  "+ Añadir personaje":"+ Add Character",
  "Nombre del personaje":"Character Name",
  "Especie o raza":"Species or Ancestry",
  "Rol o cargo":"Role or Office",
  "Ubicación":"Location",
  "Región / sin concretar":"Region / unspecified",
  "No hay personajes importantes registrados.":"No important characters recorded.",
  "Notas":"Notes",
  "Todavía no hay entradas.":"There are no entries yet.",
  "Eliminar":"Delete",
  "Editar":"Edit",
  "Guardar cambios":"Save Changes",
  "Cancelar":"Cancel",
  "Sin fecha":"Undated",
  "General":"General",
  "Gobierno":"Government",
  "Legitimidad":"Legitimacy",
  "Corrupción":"Corruption",
  "Influencia religiosa":"Religious Influence",
  "Influencia mágica":"Magical Influence",
  "Seguridad":"Security",
  "Economía":"Economy",
  "Legitimidad":"Legitimacy",
  "Dormido":"Dormant",
  "Latente":"Latent",
  "Gestándose":"Developing",
  "En curso":"Ongoing",
  "Escalada":"Escalating",
  "Resuelto":"Resolved",
  "Estable":"Stable",
  "Inestable":"Unstable",
  "Crisis":"Crisis",
  "Colapsando":"Collapsing",
  "Caído":"Fallen",
  "Paz":"Peace",
  "Movilización":"Mobilization",
  "Guerra":"War",
  "Invasión":"Invasion",
  "Ocupación":"Occupation",
  "Desconocida":"Unknown",
  "Neutral":"Neutral",
  "Cordial":"Cordial",
  "Amistosa":"Friendly",
  "Aliada":"Allied",
  "Tensa":"Strained",
  "Rival":"Rival",
  "Hostil":"Hostile",
  "En guerra":"At War",
  "Próspera":"Prosperous",
  "Inquieta":"Uneasy",
  "Tensionada":"Tense",
  "En crisis":"In Crisis",
  "Asediada":"Besieged",
  "Ocupada":"Occupied",
  "Devastada":"Devastated",
  "Abandonada":"Abandoned",
  "Activo":"Active",
  "Ausente":"Absent",
  "Herido":"Wounded",
  "Prisionero":"Prisoner",
  "Desaparecido":"Missing",
  "Exiliado":"Exiled",
  "Fallecido":"Deceased",
  "Desconocido":"Unknown",
  "Floreciente":"Thriving",
  "Recuperándose":"Recovering",
  "Vigilante":"Watchful",
  "Expectante":"Expectant",
  "Movilizada":"Mobilized",
  "Fortificada":"Fortified",
  "Convulsa":"Turbulent",
  "Colapsada":"Collapsed",
  "Aislada":"Isolated",
  "Influyente":"Influential"
};

const UI_TRANSLATIONS_REVERSE = Object.fromEntries(
  Object.entries(UI_TRANSLATIONS).map(([es,en])=>[en,es])
);



let currentLanguage = (toolkitStorage.worlds.language.read()) === "en" ? "en" : "es";
let currentTheme = readThemePreference(toolkitStorage.worlds.theme.read());

function translateText(value){
  const clean = String(value ?? "").trim();
  if(!clean) return value;
  if(currentLanguage === "en"){
    return UI_TRANSLATIONS[clean] ?? clean;
  }
  return UI_TRANSLATIONS_REVERSE[clean] ?? clean;
}

function translateAttribute(element,attribute){
  if(!element.hasAttribute(attribute)) return;
  const sourceKey = `i18n${attribute.replace(/[^a-z0-9]/gi,"")}`;
  if(!element.dataset[sourceKey]){
    const current = element.getAttribute(attribute);
    const canonical = UI_TRANSLATIONS_REVERSE[current] ?? current;
    element.dataset[sourceKey] = canonical;
  }
  const canonical = element.dataset[sourceKey];
  element.setAttribute(
    attribute,
    currentLanguage === "en" ? (UI_TRANSLATIONS[canonical] ?? canonical) : canonical
  );
}

function shouldSkipTranslation(node){
  const parent = node.parentElement;
  if(!parent) return true;
  return Boolean(parent.closest(
    "input,textarea,.event-title-display,.region-title-display,.item-title,.relation-name,.log-item strong,.log-item span"
  ));
}

function applyLanguage(){
  document.documentElement.lang = currentLanguage;

  document.querySelectorAll("[data-i18n]").forEach(element=>{
    const canonical = element.dataset.i18n;
    element.textContent = currentLanguage === "en"
      ? (UI_TRANSLATIONS[canonical] ?? canonical)
      : canonical;
  });

  document.querySelectorAll("option").forEach(option=>{
    if(!option.dataset.i18nValue){
      option.dataset.i18nValue = option.value || option.textContent.trim();
    }
    if(!option.dataset.i18nSource){
      const shown = option.textContent.trim();
      option.dataset.i18nSource = UI_TRANSLATIONS_REVERSE[shown] ?? shown;
    }
    option.value = option.dataset.i18nValue;
    const canonical = option.dataset.i18nSource;
    option.textContent = currentLanguage === "en"
      ? (UI_TRANSLATIONS[canonical] ?? canonical)
      : canonical;
  });

  const walker = document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  const nodes = [];
  while(walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node=>{
    if(shouldSkipTranslation(node)) return;
    const raw = node.nodeValue;
    const trimmed = raw.trim();
    if(!trimmed) return;
    const canonical = UI_TRANSLATIONS_REVERSE[trimmed] ?? trimmed;
    const translated = currentLanguage === "en"
      ? (UI_TRANSLATIONS[canonical] ?? canonical)
      : canonical;
    if(translated !== trimmed){
      node.nodeValue = raw.replace(trimmed,translated);
    }
  });

  document.querySelectorAll("[placeholder],[title],[aria-label]").forEach(element=>{
    translateAttribute(element,"placeholder");
    translateAttribute(element,"title");
    translateAttribute(element,"aria-label");
  });

  const languageButton = document.getElementById("languageToggle");
  if(languageButton){
    const glyph = languageButton.querySelector(".language-glyph");
    if(glyph){
      glyph.textContent = currentLanguage === "es" ? "ES" : "EN";
    }

    const label = currentLanguage === "es"
      ? "Cambiar idioma a inglés"
      : "Switch language to Spanish";
    languageButton.title = label;
    languageButton.setAttribute("aria-label",label);
  }

  applyTheme();
}

function toggleLanguage(){
  currentLanguage = currentLanguage === "es" ? "en" : "es";
  state.settings.language = currentLanguage;
  autoSave();
  render();
  applyLanguage();
}

function applyTheme(){
  showTheme(currentTheme, currentLanguage);
}

function goToMainMenu(){returnToMenu('../../', autoSave)}
function toggleTheme(){
  withRadialReveal(()=>{
    currentTheme = currentTheme === "dark" ? "light" : "dark";
    state.settings.theme = currentTheme;
    writeThemePreference(currentTheme);
    autoSave();
    applyTheme();
  });
}
