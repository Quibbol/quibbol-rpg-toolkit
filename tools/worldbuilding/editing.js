function addEvent(){
  const newEvent = {
    id:`evento-${Date.now()}`,
    name:"Nuevo evento",
    editingTitle:false,
    status:"Dormido",
    progress:0,
    trigger:"",
    phase:"Sin iniciar",
    notes:"",
    milestones:[]
  };

  state.events.push(newEvent);
  autoSave();
  renderEvents();

  const newIndex = state.events.length - 1;
  state.events[newIndex].editingTitle = true;
  renderEvents();

  requestAnimationFrame(()=>{
    const cards = document.querySelectorAll("#eventsGrid .card");
    const lastCard = cards[cards.length - 1];
    const titleInput = lastCard?.querySelector(".event-title-input");
    if(titleInput){
      titleInput.focus();
      titleInput.select();
      lastCard.scrollIntoView({behavior:"smooth", block:"center"});
    }
  });
}

function toggleTitleEdit(i){
  state.events[i].editingTitle = !state.events[i].editingTitle;
  renderEvents();

  if(state.events[i].editingTitle){
    requestAnimationFrame(()=>{
      const cards = document.querySelectorAll("#eventsGrid .card");
      const input = cards[i]?.querySelector(".event-title-input");
      if(input){
        input.focus();
        input.select();
      }
    });
  }
}

function saveEventTitle(i,value){
  state.events[i].name = value.trim() || "Evento sin título";
  state.events[i].editingTitle = false;
  autoSave();
  renderEvents();
}

function handleTitleKey(event,i,value){
  if(event.key === "Enter"){
    event.preventDefault();
    saveEventTitle(i,value);
  }else if(event.key === "Escape"){
    event.preventDefault();
    state.events[i].editingTitle = false;
    renderEvents();
  }
}

function deleteEvent(i){
  const eventName = state.events[i]?.name || "este evento";
  if(!confirm(`¿Eliminar la tarjeta "${eventName}"? Podrás recuperar la acción con Deshacer.`)) return;
  state.events.splice(i,1);
  autoSave();
  renderEvents();
}

function updateEvent(i,key,value){
  state.events[i][key]=value;
  autoSave();
}

function syncEventProgress(i){
  state.events[i].progress =
    state.events[i].milestones.filter(m=>m.done).length;
}

function toggleMilestone(eventIndex, milestoneIndex, checked){
  state.events[eventIndex].milestones[milestoneIndex].done = checked;
  syncEventProgress(eventIndex);
  autoSave();
  renderEvents();
}

function editMilestone(eventIndex, milestoneIndex, value){
  state.events[eventIndex].milestones[milestoneIndex].text =
    value.trim() || "Hito sin título";
  autoSave();
  renderEvents();
}

function updateMilestoneField(eventIndex, milestoneIndex, key, value){
  const allowedFields=[
    "currentSituation",
    "involvedActivities",
    "availableAdventures",
    "directorNotes"
  ];
  if(!allowedFields.includes(key)) return;
  state.events[eventIndex].milestones[milestoneIndex][key]=value;
  autoSave();
}

function addMilestone(eventIndex){
  state.events[eventIndex].milestones.push({
    text:"Nuevo hito",
    done:false,
    currentSituation:"",
    involvedActivities:"",
    availableAdventures:"",
    directorNotes:""
  });
  syncEventProgress(eventIndex);
  milestoneDetailUI[eventIndex]={
    milestoneIndex:state.events[eventIndex].milestones.length-1,
    tab:"currentSituation"
  };
  autoSave();
  renderEvents();

  const inputs = document.querySelectorAll(
    `#eventsGrid .card:nth-child(${eventIndex + 1}) .milestone-row input[type="text"]`
  );
  const last = inputs[inputs.length - 1];
  if(last){
    last.focus();
    last.select();
  }
}

function deleteMilestone(eventIndex, milestoneIndex){
  const milestone = state.events[eventIndex].milestones[milestoneIndex];
  if(!confirm(`¿Eliminar el hito "${milestone.text}"?`)) return;
  state.events[eventIndex].milestones.splice(milestoneIndex,1);
  const current=milestoneDetailUI[eventIndex];
  if(current){
    if(current.milestoneIndex===milestoneIndex){
      current.milestoneIndex=Math.max(0,milestoneIndex-1);
    }else if(current.milestoneIndex>milestoneIndex){
      current.milestoneIndex--;
    }
  }
  syncEventProgress(eventIndex);
  autoSave();
  renderEvents();
}

function addRegion(){
  const newRegion = {
    id:`region-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,
    name:"Nueva región",
    stability:"Estable",
    military:"Paz",
    notes:"",
    editingName:true,
    politics:{government:1,legitimacy:1,corruption:1,religion:1,magic:1},
    diagnosis:"Estable",
    editingDiagnosis:false,
    cities:[],
    characters:[]
  };

  state.regions.push(newRegion);
  autoSave();
  renderRegions();

  requestAnimationFrame(()=>{
    const regions = document.querySelectorAll("#regionsCard .region");
    const lastRegion = regions[regions.length - 1];
    const input = lastRegion?.querySelector(".region-title-input");
    if(input){
      input.focus();
      input.select();
      lastRegion.scrollIntoView({behavior:"smooth", block:"center"});
    }
  });
}

function toggleRegionNameEdit(i){
  state.regions[i].editingName = !state.regions[i].editingName;
  renderRegions();

  if(state.regions[i].editingName){
    requestAnimationFrame(()=>{
      const regions = document.querySelectorAll("#regionsCard .region");
      const input = regions[i]?.querySelector(".region-title-input");
      if(input){
        input.focus();
        input.select();
      }
    });
  }
}

function saveRegionName(i,value){
  state.regions[i].name = value.trim() || "Región sin nombre";
  state.regions[i].editingName = false;
  autoSave();
  renderRegions();
}

function handleRegionNameKey(event,i,value){
  if(event.key === "Enter"){
    event.preventDefault();
    saveRegionName(i,value);
  }else if(event.key === "Escape"){
    event.preventDefault();
    state.regions[i].editingName = false;
    renderRegions();
  }
}

function deleteRegion(i){
  const regionName = state.regions[i]?.name || "esta región";
  if(!confirm(`¿Eliminar la región "${regionName}"? Podrás recuperar la acción con Deshacer.`)) return;
  const deletedId = state.regions[i].id;
  state.regions.splice(i,1);
  Object.keys(state.relations).forEach(key=>{
    if(key.split("::").includes(deletedId)) delete state.relations[key];
  });
  autoSave();
  renderRegions();
}

function setPoliticalRating(regionIndex,key,value){
  if(!POLITICAL_FIELDS.some(([field])=>field === key)) return;
  state.regions[regionIndex].politics[key] = clampRating(value);
  autoSave();
  renderRegions();
}

function getRelation(idA,idB){
  return state.relations[relationKey(idA,idB)] || "Neutral";
}

function setRelation(idA,idB,value){
  if(idA === idB || !RELATION_STATES.includes(value)) return;
  state.relations[relationKey(idA,idB)] = value;
  autoSave();
  renderRegions();
}

function addCity(regionIndex){
  state.regions[regionIndex].cities.push({
    id:`city-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,
    name:"Nueva ciudad", editingName:true, state:"Estable", population:"", notes:"",
    expanded:false,
    ratings:{security:3,economy:3,corruption:1,legitimacy:3}
  });
  autoSave(); renderRegions();
  requestAnimationFrame(()=>{
    const region=document.querySelectorAll("#regionsCard .region")[regionIndex];
    const cards=region?.querySelectorAll(".city-card");
    const input=cards?.[cards.length-1]?.querySelector("input");
    if(input){input.focus();input.select();}
  });
}

function toggleCityExpanded(regionIndex,cityIndex){
  const city=state.regions?.[regionIndex]?.cities?.[cityIndex];
  if(!city) return;
  city.expanded=!city.expanded;
  autoSave();
  renderRegions();
}

function toggleCityNameEdit(regionIndex,cityIndex){
  const city=state.regions[regionIndex].cities[cityIndex];
  city.editingName=!city.editingName; renderRegions();
  if(city.editingName) requestAnimationFrame(()=>{
    const region=document.querySelectorAll("#regionsCard .region")[regionIndex];
    const input=region?.querySelectorAll(".city-card")[cityIndex]?.querySelector("input");
    if(input){input.focus();input.select();}
  });
}

function saveCityName(regionIndex,cityIndex,value){
  const city=state.regions[regionIndex].cities[cityIndex];
  city.name=value.trim()||"Ciudad sin nombre"; city.editingName=false;
  autoSave(); renderRegions();
}

function handleCityNameKey(event,regionIndex,cityIndex,value){
  if(event.key==="Enter"){event.preventDefault();saveCityName(regionIndex,cityIndex,value);}
  else if(event.key==="Escape"){
    event.preventDefault();state.regions[regionIndex].cities[cityIndex].editingName=false;renderRegions();
  }
}

function deleteCity(regionIndex,cityIndex){
  const region=state.regions[regionIndex], city=region.cities[cityIndex];
  if(!confirm(`¿Eliminar la ciudad "${city?.name||"sin nombre"}"?`)) return;
  const deletedId=city.id;
  region.cities.splice(cityIndex,1);
  region.characters.forEach(character=>{if(character.cityId===deletedId) character.cityId="";});
  autoSave(); renderRegions();
}

function updateCity(regionIndex,cityIndex,key,value){
  state.regions[regionIndex].cities[cityIndex][key]=value; autoSave(); renderRegions();
}

function setCityRating(regionIndex,cityIndex,key,value){
  if(!CITY_RATING_FIELDS.some(([field])=>field===key)) return;
  state.regions[regionIndex].cities[cityIndex].ratings[key]=clampRating(value);
  autoSave(); renderRegions();
}

function addCharacter(regionIndex){
  state.regions[regionIndex].characters.push({
    id:`character-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,
    name:"Nuevo personaje", editingName:true, species:"", role:"",
    status:"Activo", cityId:"", notes:"", expanded:false
  });
  autoSave(); renderRegions();
  requestAnimationFrame(()=>{
    const region=document.querySelectorAll("#regionsCard .region")[regionIndex];
    const cards=region?.querySelectorAll(".character-card");
    const input=cards?.[cards.length-1]?.querySelector("input");
    if(input){input.focus();input.select();}
  });
}

function toggleCharacterExpanded(regionIndex,charIndex){
  const character=state.regions?.[regionIndex]?.characters?.[charIndex];
  if(!character) return;
  character.expanded=!character.expanded;
  autoSave();
  renderRegions();
}

function toggleCharacterNameEdit(regionIndex,charIndex){
  const character=state.regions[regionIndex].characters[charIndex];
  character.editingName=!character.editingName; renderRegions();
  if(character.editingName) requestAnimationFrame(()=>{
    const region=document.querySelectorAll("#regionsCard .region")[regionIndex];
    const input=region?.querySelectorAll(".character-card")[charIndex]?.querySelector("input");
    if(input){input.focus();input.select();}
  });
}

function saveCharacterName(regionIndex,charIndex,value){
  const character=state.regions[regionIndex].characters[charIndex];
  character.name=value.trim()||"Personaje sin nombre"; character.editingName=false;
  autoSave(); renderRegions();
}

function handleCharacterNameKey(event,regionIndex,charIndex,value){
  if(event.key==="Enter"){event.preventDefault();saveCharacterName(regionIndex,charIndex,value);}
  else if(event.key==="Escape"){
    event.preventDefault();state.regions[regionIndex].characters[charIndex].editingName=false;renderRegions();
  }
}

function deleteCharacter(regionIndex,charIndex){
  const character=state.regions[regionIndex].characters[charIndex];
  if(!confirm(`¿Eliminar al personaje "${character?.name||"sin nombre"}"?`)) return;
  state.regions[regionIndex].characters.splice(charIndex,1);
  autoSave(); renderRegions();
}

function updateCharacter(regionIndex,charIndex,key,value){
  state.regions[regionIndex].characters[charIndex][key]=value; autoSave(); renderRegions();
}

function updateRegion(i,key,value){
  state.regions[i][key]=value;
  autoSave();
  renderRegions();
}


function addPlayerCharacter(){
  state.playerCharacters.push({
    id:`player-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,
    name:"Nuevo personaje jugador",
    editingName:true,
    race:"",
    className:"",
    level:1,
    abilities:{
      str:{score:10,proficient:false},
      dex:{score:10,proficient:false},
      con:{score:10,proficient:false},
      int:{score:10,proficient:false},
      wis:{score:10,proficient:false},
      cha:{score:10,proficient:false}
    },
    relatedNpcs:[],
    cardExpanded:true,
    notes:""
  });
  autoSave();
  renderPlayerCharacters();

  requestAnimationFrame(()=>{
    const cards=document.querySelectorAll("#playerCharactersGrid .player-card");
    const card=cards[cards.length-1];
    const input=card?.querySelector(".item-head input");
    if(input){
      input.focus();
      input.select();
      card.scrollIntoView({behavior:"smooth",block:"center"});
    }
  });
}

function togglePlayerCardExpanded(playerIndex){
  const player=state.playerCharacters?.[playerIndex];
  if(!player) return;
  player.cardExpanded=player.cardExpanded === false;
  autoSave();
  renderPlayerCharacters();
}

function togglePlayerNameEdit(playerIndex){
  state.playerCharacters[playerIndex].editingName=
    !state.playerCharacters[playerIndex].editingName;
  renderPlayerCharacters();
}

function savePlayerName(playerIndex,value){
  const player=state.playerCharacters[playerIndex];
  player.name=String(value ?? "").trim() || "PJ sin nombre";
  player.editingName=false;
  autoSave();
  renderPlayerCharacters();
}

function handlePlayerNameKey(event,playerIndex,value){
  if(event.key==="Enter"){
    event.preventDefault();
    savePlayerName(playerIndex,value);
  }else if(event.key==="Escape"){
    event.preventDefault();
    state.playerCharacters[playerIndex].editingName=false;
    renderPlayerCharacters();
  }
}

function deletePlayerCharacter(playerIndex){
  const player=state.playerCharacters[playerIndex];
  if(!confirm(`¿Eliminar al PJ "${player?.name || "sin nombre"}"?`)) return;
  state.playerCharacters.splice(playerIndex,1);
  autoSave();
  renderPlayerCharacters();
}

function updatePlayerCharacter(playerIndex,key,value){
  const allowed=["race","className","notes"];
  if(!allowed.includes(key)) return;
  state.playerCharacters[playerIndex][key]=value;
  autoSave();
}

function updatePlayerNumber(playerIndex,key,value,min,max){
  if(key!=="level") return;
  const number=Number(value);
  state.playerCharacters[playerIndex][key]=Number.isFinite(number)
    ? Math.min(max,Math.max(min,Math.round(number)))
    : min;
  autoSave();
  renderPlayerCharacters();
}

function updatePlayerAbilityScore(playerIndex,abilityKey,value){
  if(!["str","dex","con","int","wis","cha"].includes(abilityKey)) return;
  const number=Number(value);
  state.playerCharacters[playerIndex].abilities[abilityKey].score=Number.isFinite(number)
    ? Math.min(30,Math.max(1,Math.round(number)))
    : 10;
  autoSave();
  renderPlayerCharacters();
}

function togglePlayerAbilityProficiency(playerIndex,abilityKey){
  if(!["str","dex","con","int","wis","cha"].includes(abilityKey)) return;
  const ability=state.playerCharacters[playerIndex].abilities[abilityKey];
  ability.proficient=!ability.proficient;
  autoSave();
  renderPlayerCharacters();
}

function togglePlayerRelatedNpcExpanded(playerIndex,npcIndex){
  const npc=state.playerCharacters?.[playerIndex]?.relatedNpcs?.[npcIndex];
  if(!npc) return;
  npc.expanded=!npc.expanded;
  renderPlayerCharacters();
}

function addPlayerRelatedNpc(playerIndex){
  state.playerCharacters[playerIndex].relatedNpcs.push({
    id:`player-npc-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,
    name:"Nuevo NPC",
    editingName:true,
    species:"",
    role:"",
    status:"Activo",
    relationship:"",
    notes:"",
    expanded:false
  });
  autoSave();
  renderPlayerCharacters();
}

function togglePlayerNpcNameEdit(playerIndex,npcIndex){
  const npc=state.playerCharacters[playerIndex].relatedNpcs[npcIndex];
  npc.editingName=!npc.editingName;
  renderPlayerCharacters();
}

function savePlayerNpcName(playerIndex,npcIndex,value){
  const npc=state.playerCharacters[playerIndex].relatedNpcs[npcIndex];
  npc.name=String(value ?? "").trim() || "Personaje sin nombre";
  npc.editingName=false;
  autoSave();
  renderPlayerCharacters();
}

function handlePlayerNpcNameKey(event,playerIndex,npcIndex,value){
  if(event.key==="Enter"){
    event.preventDefault();
    savePlayerNpcName(playerIndex,npcIndex,value);
  }else if(event.key==="Escape"){
    event.preventDefault();
    state.playerCharacters[playerIndex].relatedNpcs[npcIndex].editingName=false;
    renderPlayerCharacters();
  }
}

function deletePlayerRelatedNpc(playerIndex,npcIndex){
  const npc=state.playerCharacters[playerIndex].relatedNpcs[npcIndex];
  if(!confirm(`¿Eliminar al NPC relacionado "${npc?.name || "sin nombre"}"?`)) return;
  state.playerCharacters[playerIndex].relatedNpcs.splice(npcIndex,1);
  autoSave();
  renderPlayerCharacters();
}

function updatePlayerRelatedNpc(playerIndex,npcIndex,key,value){
  const allowed=["species","role","status","relationship","notes"];
  if(!allowed.includes(key)) return;
  if(key==="status" && !CHARACTER_STATES.includes(value)) return;
  state.playerCharacters[playerIndex].relatedNpcs[npcIndex][key]=value;
  autoSave();
}
