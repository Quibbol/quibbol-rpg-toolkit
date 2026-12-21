function randomInteger(min,max){
  return Math.floor(Math.random()*(max-min+1))+min;
}

function randomChoice(values){
  return values[Math.floor(Math.random()*values.length)];
}

function shuffledCopy(values){
  const result=values.slice();
  for(let index=result.length-1;index>0;index--){
    const target=Math.floor(Math.random()*(index+1));
    [result[index],result[target]]=[result[target],result[index]];
  }
  return result;
}

function randomEntityId(prefix){
  const suffix=typeof crypto!=="undefined" && typeof crypto.randomUUID==="function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2,10)}`;
  return `${prefix}-${suffix}`;
}

function materializeNarrativeText(value,context){
  return String(value ?? "").replace(/\{(region|city)(\d)\}/g,(_,kind,index)=>{
    const collection=kind==="region" ? context.regions : context.cities;
    return collection[Number(index)] || "un lugar lejano";
  });
}

function createNarrativeContext(seed,useExistingContext=false){
  const fallback={
    regions:seed.regions.map(spec=>randomChoice(spec.names)),
    cities:seed.regions.map(spec=>randomChoice(spec.cities))
  };
  if(!useExistingContext) return fallback;
  const existing=shuffledCopy(state.regions || []);
  if(!existing.length){
    return {
      regions:["una región fronteriza","la región central","las tierras del sur","una comarca aislada"],
      cities:["la capital","una ciudad amurallada","un importante puerto comercial","un asentamiento remoto"]
    };
  }
  return {
    regions:Array.from({length:4},(_,index)=>existing[index%existing.length]?.name || fallback.regions[index]),
    cities:Array.from({length:4},(_,index)=>{
      const region=existing[index%existing.length];
      const city=region?.cities?.length ? randomChoice(region.cities) : null;
      return city?.name || `la principal ciudad de ${region?.name || fallback.regions[index]}`;
    })
  };
}

function buildNarrativeGeneration({eventCount=0,regionCount=0,useExistingContext=false}={}){
  const seed=randomChoice(NARRATIVE_SEEDS);
  const context=createNarrativeContext(seed,useExistingContext);
  const allRegions=seed.regions.map((spec,index)=>{
    const cityId=randomEntityId("city");
    return {
      id:randomEntityId("region"),
      name:context.regions[index],
      editingName:false,
      diagnosis:randomChoice(spec.diagnoses),
      editingDiagnosis:false,
      stability:randomChoice(spec.stability),
      military:randomChoice(spec.military),
      politics:{
        government:randomInteger(1,5),
        legitimacy:randomInteger(1,5),
        corruption:randomInteger(1,5),
        religion:randomInteger(1,5),
        magic:randomInteger(1,5)
      },
      cities:[{
        id:cityId,
        name:context.cities[index],
        editingName:false,
        state:randomChoice(spec.cityStates),
        population:randomChoice(spec.populations),
        notes:materializeNarrativeText(spec.notes,context),
        expanded:false,
        ratings:{
          security:randomInteger(1,5),
          economy:randomInteger(1,5),
          corruption:randomInteger(1,5),
          legitimacy:randomInteger(1,5)
        }
      }],
      characters:[],
      notes:materializeNarrativeText(spec.notes,context)
    };
  });
  const safeRegionCount=Math.min(4,Math.max(0,Math.round(Number(regionCount)||0)));
  const safeEventCount=Math.min(3,Math.max(0,Math.round(Number(eventCount)||0)));
  const regions=shuffledCopy(allRegions).slice(0,safeRegionCount);
  const events=shuffledCopy(seed.events).slice(0,safeEventCount).map(template=>{
    const milestoneCount=randomInteger(2,Math.min(5,template.milestones.length));
    const eventName=materializeNarrativeText(randomChoice(template.names),context);
    return {
      id:randomEntityId("evento"),
      name:eventName,
      editingTitle:false,
      status:randomChoice(STATUS.slice(0,5)),
      progress:0,
      trigger:materializeNarrativeText(template.trigger,context),
      phase:materializeNarrativeText(template.phase,context),
      notes:`${materializeNarrativeText(template.notes,context)}\n\nPremisa compartida: ${seed.premise}`,
      milestones:template.milestones.slice(0,milestoneCount).map((text,index)=>({
        text:materializeNarrativeText(text,context),
        done:false,
        currentSituation:index===0
          ? `Los primeros indicios ya afectan a ${context.regions[index % context.regions.length]}.`
          : "Este paso todavía no se ha desencadenado.",
        involvedActivities:"Las autoridades, comunidades locales y grupos interesados intentan inclinar el resultado a su favor.",
        availableAdventures:"Investigar los indicios, negociar con los implicados o intervenir antes de que la situación avance.",
        directorNotes:`Mantener este hito conectado con la premisa: ${seed.premise}`
      }))
    };
  });
  return {events,regions,premise:seed.premise};
}

function showContentCreationDialog({symbol,title,message,actions,focusChoice,dismissChoice="cancel"}){
  let overlay=document.getElementById("contentCreationOverlay");
  if(!overlay){
    overlay=document.createElement("div");
    overlay.id="contentCreationOverlay";
    overlay.className="import-conflict-overlay";
    overlay.setAttribute("role","dialog");
    overlay.setAttribute("aria-modal","true");
    overlay.setAttribute("aria-hidden","true");
    document.body.appendChild(overlay);
  }
  const symbolMarkup=symbol==="＋"
    ? '<span class="header-create-glyph"></span>'
    : `<span>${symbol}</span>`;
  overlay.innerHTML=`
    <div class="import-conflict-dialog">
      <div class="import-conflict-heading">
        <span class="import-conflict-symbol content-creation-symbol" aria-hidden="true">${symbolMarkup}</span>
        <div><h3>${title}</h3></div>
      </div>
      <p class="import-conflict-message">${message}</p>
      <div class="import-conflict-actions">
        ${actions.map(action=>`<button type="button" class="${action.className || ""}" data-choice="${action.choice}">${action.label}</button>`).join("")}
      </div>
    </div>`;
  return new Promise(resolve=>{
    let settled=false;
    const finish=choice=>{
      if(settled) return;
      settled=true;
      overlay.classList.remove("open");
      overlay.setAttribute("aria-hidden","true");
      document.removeEventListener("keydown",handleKey);
      resolve(choice);
    };
    const handleKey=event=>{if(event.key==="Escape") finish(dismissChoice)};
    overlay.querySelectorAll("[data-choice]").forEach(button=>{button.onclick=()=>finish(button.dataset.choice)});
    overlay.onclick=event=>{if(event.target===overlay) finish(dismissChoice)};
    document.addEventListener("keydown",handleKey);
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden","false");
    requestAnimationFrame(()=>overlay.querySelector(`[data-choice="${focusChoice}"]`)?.focus());
  });
}

function chooseContentCreationAction(kind){
  const english=currentLanguage==="en";
  const isEvent=kind==="event";
  const singular=english ? (isEvent?"event":"region") : (isEvent?"evento":"región");
  const plural=english ? (isEvent?"events":"regions") : (isEvent?"eventos":"regiones");
  return showContentCreationDialog({
    symbol:"＋",
    title:english ? `Add ${singular}` : `Añadir ${singular}`,
    message:english ? `Choose how you want to add ${plural} to the current world.` : `Elige cómo quieres añadir ${plural} al mundo actual.`,
    focusChoice:"new",
    actions:[
      {choice:"cancel",label:english?"Cancel":"Cancelar"},
      {choice:"new",className:"primary",label:english?`Create new ${singular}`:`Crear nuev${isEvent?"o":"a"} ${singular}`},
      {choice:"1",className:"import-conflict-copy",label:english?`Generate one random ${singular}`:`Generar ${isEvent?"un":"una"} ${singular} aleatori${isEvent?"o":"a"}`},
      {choice:"multiple",className:"import-conflict-copy",label:english?`Generate several random ${plural}`:`Generar vari${isEvent?"os":"as"} ${plural} aleatori${isEvent?"os":"as"}`}
    ]
  });
}

function chooseGeneratedContentCount(kind){
  const english=currentLanguage==="en";
  const isEvent=kind==="event";
  const plural=english ? (isEvent?"events":"regions") : (isEvent?"eventos":"regiones");
  const counts=isEvent ? [2,3] : [2,3,4];
  return showContentCreationDialog({
    symbol:"⚄",
    title:english ? `Generate several random ${plural}` : `Generar vari${isEvent?"os":"as"} ${plural} aleatori${isEvent?"os":"as"}`,
    message:english ? `How many ${plural} do you want to generate?` : `¿Cuánt${isEvent?"os":"as"} ${plural} quieres generar?`,
    focusChoice:String(counts[0]),
    dismissChoice:"back",
    actions:[
      {choice:"back",label:english?"Back":"Regresar"},
      ...counts.map(count=>({
        choice:String(count),
        className:"import-conflict-copy",
        label:`${count} ${plural}`
      }))
    ]
  });
}

function addGeneratedEvents(count){
  const generated=buildNarrativeGeneration({eventCount:count,useExistingContext:true});
  state.events.push(...generated.events);
  Object.keys(milestoneDetailUI).forEach(key=>delete milestoneDetailUI[key]);
  autoSave();
  render();
  const indicator=document.getElementById("worldSaveState");
  if(indicator) indicator.textContent=currentLanguage==="en" ? "Events generated" : "Eventos generados";
  document.getElementById("section-events")?.scrollIntoView({behavior:"smooth",block:"start"});
}

function addGeneratedRegions(count){
  const generated=buildNarrativeGeneration({regionCount:count});
  state.regions.push(...generated.regions);
  autoSave();
  render();
  const indicator=document.getElementById("worldSaveState");
  if(indicator) indicator.textContent=currentLanguage==="en" ? "Regions generated" : "Regiones generadas";
  document.getElementById("section-regions")?.scrollIntoView({behavior:"smooth",block:"start"});
}

async function openEventCreationDialog(){
  while(true){
    let choice=await chooseContentCreationAction("event");
    if(choice==="cancel") return;
    if(choice==="multiple"){
      choice=await chooseGeneratedContentCount("event");
      if(choice==="back") continue;
    }
    if(choice==="new") addEvent();
    else addGeneratedEvents(Number(choice));
    return;
  }
}

async function openRegionCreationDialog(){
  while(true){
    let choice=await chooseContentCreationAction("region");
    if(choice==="cancel") return;
    if(choice==="multiple"){
      choice=await chooseGeneratedContentCount("region");
      if(choice==="back") continue;
    }
    if(choice==="new") addRegion();
    else addGeneratedRegions(Number(choice));
    return;
  }
}
