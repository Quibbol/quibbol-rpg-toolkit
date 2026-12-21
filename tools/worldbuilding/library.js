function clampRating(value){
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(5,Math.max(0,Math.round(number))) : 0;
}

function relationKey(idA,idB){
  return [String(idA),String(idB)].sort().join("::");
}

function normalizeState(data){
  const source = data && typeof data === "object" && !Array.isArray(data)
    ? data
    : structuredClone(DEFAULT_STATE);

  const sourceSettings = source.settings && typeof source.settings === "object" && !Array.isArray(source.settings)
    ? source.settings
    : {};

  const normalized = {
    settings:{
      worldName:String(sourceSettings.worldName ?? source.worldName ?? "...").trim() || "...",
      theme:sourceSettings.theme === "light" ? "light" : "dark",
      language:sourceSettings.language === "en" ? "en" : "es",
      editingWorldName:Boolean(sourceSettings.editingWorldName)
    },
    events:[],
    regions:[],
    playerCharacters:[],
    importantNpcs:[],
    relations:{},
    calendar:createDefaultCalendar(),
    log:[]
  };

  const sourceEvents = Array.isArray(source.events) ? source.events : [];
  normalized.events = sourceEvents.map((event,index)=>{
    const milestones = Array.isArray(event?.milestones) ? event.milestones : [];
    const normalizedMilestones = milestones.map(milestone=>{
      if(typeof milestone === "string"){
        return {
          text:milestone,
          done:false,
          currentSituation:"",
          involvedActivities:"",
          availableAdventures:"",
          directorNotes:""
        };
      }
      return {
        text:String(milestone?.text ?? ""),
        done:Boolean(milestone?.done),
        currentSituation:String(milestone?.currentSituation ?? ""),
        involvedActivities:String(milestone?.involvedActivities ?? ""),
        availableAdventures:String(milestone?.availableAdventures ?? ""),
        directorNotes:String(milestone?.directorNotes ?? "")
      };
    });

    return {
      id:String(event?.id ?? `evento-${Date.now()}-${index}`),
      name:String(event?.name ?? "Evento sin título"),
      editingTitle:Boolean(event?.editingTitle),
      status:STATUS.includes(event?.status) ? event.status : "Dormido",
      phase:String(event?.phase ?? ""),
      trigger:String(event?.trigger ?? ""),
      milestones:normalizedMilestones,
      progress:normalizedMilestones.filter(milestone=>milestone.done).length,
      notes:String(event?.notes ?? "")
    };
  });

  const sourceRegions = Array.isArray(source.regions) ? source.regions : [];
  normalized.regions = sourceRegions.map((region,index)=>{
    const politics = region?.politics && typeof region.politics === "object"
      ? region.politics
      : {};

    const cities = (Array.isArray(region?.cities) ? region.cities : []).map((city,cityIndex)=>{
      const ratings = city?.ratings && typeof city.ratings === "object"
        ? city.ratings
        : {};

      return {
        id:String(city?.id ?? `city-${Date.now()}-${index}-${cityIndex}-${Math.random().toString(36).slice(2,8)}`),
        name:String(city?.name ?? `Ciudad ${cityIndex + 1}`),
        editingName:Boolean(city?.editingName),
        state:CITY_STATES.includes(city?.state) ? city.state : "Estable",
        population:String(city?.population ?? ""),
        notes:String(city?.notes ?? ""),
        expanded:Boolean(city?.expanded),
        ratings:{
          security:clampRating(ratings.security ?? 3),
          economy:clampRating(ratings.economy ?? 3),
          corruption:clampRating(ratings.corruption ?? 1),
          legitimacy:clampRating(ratings.legitimacy ?? 3)
        }
      };
    });

    const cityIds = new Set(cities.map(city=>city.id));
    const characters = (Array.isArray(region?.characters) ? region.characters : []).map((character,characterIndex)=>{
      const cityId = String(character?.cityId ?? "");
      return {
        id:String(character?.id ?? `character-${Date.now()}-${index}-${characterIndex}-${Math.random().toString(36).slice(2,8)}`),
        name:String(character?.name ?? `Personaje ${characterIndex + 1}`),
        editingName:Boolean(character?.editingName),
        species:String(character?.species ?? ""),
        role:String(character?.role ?? ""),
        status:CHARACTER_STATES.includes(character?.status) ? character.status : "Activo",
        cityId:cityIds.has(cityId) ? cityId : "",
        notes:String(character?.notes ?? ""),
        expanded:Boolean(character?.expanded)
      };
    });

    return {
      id:String(region?.id ?? `region-${Date.now()}-${index}-${Math.random().toString(36).slice(2,8)}`),
      name:String(region?.name ?? `Región ${index + 1}`),
      editingName:Boolean(region?.editingName),
      diagnosis:String(region?.diagnosis ?? region?.stability ?? "Estable"),
      editingDiagnosis:Boolean(region?.editingDiagnosis),
      stability:REGION_STATUS.includes(region?.stability) ? region.stability : "Estable",
      military:MILITARY.includes(region?.military) ? region.military : "Paz",
      politics:{
        government:clampRating(politics.government ?? 1),
        legitimacy:clampRating(politics.legitimacy ?? 1),
        corruption:clampRating(politics.corruption ?? 1),
        religion:clampRating(politics.religion ?? 1),
        magic:clampRating(politics.magic ?? 1)
      },
      cities,
      characters,
      notes:String(region?.notes ?? "")
    };
  });


  const sourcePlayerCharacters = Array.isArray(source.playerCharacters)
    ? source.playerCharacters
    : [];

  normalized.playerCharacters = sourcePlayerCharacters.map((player,index)=>{
    const abilitiesSource = player?.abilities && typeof player.abilities === "object"
      ? player.abilities
      : {};

    const abilities = {};
    ["str","dex","con","int","wis","cha"].forEach(key=>{
      const entry = abilitiesSource[key] && typeof abilitiesSource[key] === "object"
        ? abilitiesSource[key]
        : {};
      const scoreValue = Number(entry.score);
      abilities[key] = {
        score:Number.isFinite(scoreValue) ? Math.min(30,Math.max(1,Math.round(scoreValue))) : 10,
        proficient:Boolean(entry.proficient)
      };
    });

    const relatedNpcs = (Array.isArray(player?.relatedNpcs) ? player.relatedNpcs : []).map((npc,npcIndex)=>({
      id:String(npc?.id ?? `player-npc-${Date.now()}-${index}-${npcIndex}-${Math.random().toString(36).slice(2,8)}`),
      name:String(npc?.name ?? `NPC ${npcIndex + 1}`),
      editingName:Boolean(npc?.editingName),
      species:String(npc?.species ?? ""),
      role:String(npc?.role ?? ""),
      status:CHARACTER_STATES.includes(npc?.status) ? npc.status : "Activo",
      relationship:String(npc?.relationship ?? ""),
      notes:String(npc?.notes ?? "")
    }));

    return {
      id:String(player?.id ?? `player-${Date.now()}-${index}-${Math.random().toString(36).slice(2,8)}`),
      name:String(player?.name ?? `Personaje jugador ${index + 1}`),
      editingName:Boolean(player?.editingName),
      race:String(player?.race ?? ""),
      className:String(player?.className ?? player?.class ?? ""),
      level:Number.isFinite(Number(player?.level))
        ? Math.min(20,Math.max(1,Math.round(Number(player.level))))
        : 1,
      abilities,
      relatedNpcs,
      cardExpanded:player?.cardExpanded !== false,
      notes:String(player?.notes ?? "")
    };
  });


  const sourceImportantNpcs = Array.isArray(source.importantNpcs) ? source.importantNpcs : [];
  normalized.importantNpcs = sourceImportantNpcs.map((npc,index)=>{
    const abilitySource = npc?.abilities && typeof npc.abilities === "object" ? npc.abilities : {};
    const abilities = {};
    ["str","dex","con","int","wis","cha"].forEach(key=>{
      const score = Number(abilitySource[key]?.score ?? abilitySource[key] ?? 10);
      abilities[key] = {
        score:Number.isFinite(score) ? Math.min(30,Math.max(1,Math.round(score))) : 10,
        save:String(abilitySource[key]?.save ?? "")
      };
    });
    const normalizeFeature=(feature,featureIndex,prefix)=>({
      id:String(feature?.id ?? `${prefix}-${Date.now()}-${index}-${featureIndex}-${Math.random().toString(36).slice(2,8)}`),
      name:String(feature?.name ?? `Nueva ${prefix}`),
      type:String(feature?.type ?? ""),
      activation:String(feature?.activation ?? ""),
      attackBonus:String(feature?.attackBonus ?? ""),
      reach:String(feature?.reach ?? ""),
      damage:String(feature?.damage ?? ""),
      save:String(feature?.save ?? ""),
      recharge:String(feature?.recharge ?? ""),
      description:String(feature?.description ?? ""),
      notes:String(feature?.notes ?? ""),
      expanded:Boolean(feature?.expanded)
    });
    return {
      id:String(npc?.id ?? `important-npc-${Date.now()}-${index}-${Math.random().toString(36).slice(2,8)}`),
      name:String(npc?.name ?? `Personaje del archivo ${index + 1}`),
      editingName:Boolean(npc?.editingName),
      species:String(npc?.species ?? ""),
      alignment:String(npc?.alignment ?? ""),
      role:String(npc?.role ?? ""),
      size:String(npc?.size ?? "Mediano"),
      armorClass:String(npc?.armorClass ?? ""),
      hitPoints:String(npc?.hitPoints ?? ""),
      hitDice:String(npc?.hitDice ?? ""),
      speed:String(npc?.speed ?? ""),
      initiative:String(npc?.initiative ?? ""),
      challengeRating:String(npc?.challengeRating ?? ""),
      proficiencyBonus:String(npc?.proficiencyBonus ?? ""),
      abilities,
      vulnerabilities:String(npc?.vulnerabilities ?? ""),
      resistances:String(npc?.resistances ?? ""),
      immunities:[String(npc?.immunities ?? "").trim(),String(npc?.conditionImmunities ?? "").trim()]
        .filter(Boolean).join("; "),
      conditionImmunities:"",
      skills:String(npc?.skills ?? ""),
      senses:String(npc?.senses ?? ""),
      languages:String(npc?.languages ?? ""),
      traits:(Array.isArray(npc?.traits) ? npc.traits : []).map((f,i)=>normalizeFeature(f,i,"rasgo")),
      actions:(Array.isArray(npc?.actions) ? npc.actions : []).map((f,i)=>normalizeFeature(f,i,"acción")),
      bonusActions:(Array.isArray(npc?.bonusActions) ? npc.bonusActions : []).map((f,i)=>normalizeFeature(f,i,"acción adicional")),
      reactions:(Array.isArray(npc?.reactions) ? npc.reactions : []).map((f,i)=>normalizeFeature(f,i,"reacción")),
      legendaryActions:(Array.isArray(npc?.legendaryActions) ? npc.legendaryActions : []).map((f,i)=>normalizeFeature(f,i,"acción legendaria")),
      lairActions:(Array.isArray(npc?.lairActions) ? npc.lairActions : []).map((f,i)=>normalizeFeature(f,i,"acción de guarida")),
      cardExpanded:npc?.cardExpanded !== false,
      defensesSectionExpanded:npc?.defensesSectionExpanded !== false,
      traitsSectionExpanded:npc?.traitsSectionExpanded !== false,
      actionsSectionExpanded:npc?.actionsSectionExpanded !== false,
      actionSubsectionsExpanded:{
        actions:npc?.actionSubsectionsExpanded?.actions !== false,
        bonusActions:npc?.actionSubsectionsExpanded?.bonusActions !== false,
        reactions:npc?.actionSubsectionsExpanded?.reactions !== false,
        legendaryActions:npc?.actionSubsectionsExpanded?.legendaryActions !== false,
        lairActions:npc?.actionSubsectionsExpanded?.lairActions !== false
      },
      notes:String(npc?.notes ?? "")
    };
  });

  const validRegionIds = new Set(normalized.regions.map(region=>region.id));
  const sourceRelations = source.relations && typeof source.relations === "object" && !Array.isArray(source.relations)
    ? source.relations
    : {};

  Object.entries(sourceRelations).forEach(([key,value])=>{
    const [idA,idB,...extra] = String(key).split("::");
    if(
      extra.length === 0 &&
      idA !== idB &&
      validRegionIds.has(idA) &&
      validRegionIds.has(idB) &&
      RELATION_STATES.includes(value)
    ){
      normalized.relations[relationKey(idA,idB)] = value;
    }
  });

  const sourceCalendar = source.calendar && typeof source.calendar === "object" && !Array.isArray(source.calendar)
    ? source.calendar
    : {};
  const sourceMonths = Array.isArray(sourceCalendar.months) ? sourceCalendar.months : [];
  const monthCount = clampCalendarValue(
    sourceCalendar.monthCount ?? sourceMonths.length,
    1,
    CALENDAR_MAX_MONTHS,
    CALENDAR_DEFAULT_MONTHS
  );
  normalized.calendar = {
    monthCount,
    months:Array.from({length:monthCount},(_,index)=>{
      const month = sourceMonths[index] && typeof sourceMonths[index] === "object"
        ? sourceMonths[index]
        : {};
      const defaultMonth = createCalendarMonth(index);
      return {
        name:String(month.name ?? defaultMonth.name).trim() || defaultMonth.name,
        season:CALENDAR_SEASONS.includes(month.season) ? month.season : defaultMonth.season,
        days:clampCalendarValue(
          month.days ?? sourceCalendar.daysPerMonth,
          1,
          CALENDAR_MAX_DAYS,
          defaultMonth.days
        )
      };
    }),
    selectedDay:null
  };

  const selectedMonth = Number(sourceCalendar.selectedDay?.monthIndex);
  const selectedDay = Number(sourceCalendar.selectedDay?.day);
  if(
    Number.isInteger(selectedMonth) &&
    selectedMonth >= 0 &&
    selectedMonth < monthCount &&
    Number.isInteger(selectedDay) &&
    selectedDay >= 1 &&
    selectedDay <= normalized.calendar.months[selectedMonth].days
  ){
    normalized.calendar.selectedDay = {
      monthIndex:selectedMonth,
      day:selectedDay
    };
  }

  const sourceLog = Array.isArray(source.log) ? source.log : [];
  normalized.log = sourceLog.map((entry,index)=>({
    date:String(entry?.date ?? ""),
    source:String(entry?.source ?? ""),
    text:String(entry?.text ?? ""),
    createdAt:String(entry?.createdAt ?? new Date(Date.now()+index).toISOString())
  }));

  return normalized;
}

function loadState(){
  const active=worldLibrary.worlds.find(file=>file.id===activeWorldId) || worldLibrary.worlds[0];
  return active ? structuredClone(active.state) : structuredClone(DEFAULT_STATE);
}
const WORLD_JSON_DESCRIPTOR = {
  module:"worldbuilding",
  system:"agnostic",
  entity:"world",
  schemaVersion:1
};

function createWorldFileId(){
  return "world-"+Date.now()+"-"+Math.random().toString(36).slice(2,8);
}

function loadWorldLibrary(){
  try{
    const library=toolkitStorage.worlds.load(saved=>{
      if(!Array.isArray(saved?.worlds) || !saved.worlds.length)return null;
      const activeExists=saved.worlds.some(file=>file.id===saved.activeId);
      return {activeId:activeExists?saved.activeId:saved.worlds[0].id,worlds:saved.worlds};
    });
    if(library)return library;
  }catch(error){}
  let initial;
  try{
    initial=toolkitStorage.worlds.loadLegacyWorld(()=>structuredClone(DEFAULT_STATE));
  }catch(error){
    initial=structuredClone(DEFAULT_STATE);
  }
  const id=createWorldFileId();
  const library={activeId:id,worlds:[{id,state:initial}]};
  toolkitStorage.worlds.save(library);
  return library;
}

let worldLibrary=loadWorldLibrary();
let activeWorldId=worldLibrary.activeId;
let state = normalizeState(loadState());
