'use strict';
const ATTRIBUTES={ws:['Habilidad de armas','HA'],bs:['Habilidad de proyectiles','HP'],str:['Fuerza','Fue'],tgh:['Resistencia','Res'],ag:['Agilidad','Ag'],int:['Inteligencia','Int'],per:['Percepción','Per'],wil:['Voluntad','Vol'],fel:['Empatía','Emp']};
const SKILLS=[['A distancia','bs'],['Atletismo','str'],['Cuerpo a cuerpo','ws'],['Destreza','ag'],['Disciplina','wil'],['Dominio psíquico','wil'],['Escrutinio','per'],['Fortaleza','tgh'],['Intuición','per'],['Lingüística','int'],['Lógica','int'],['Manipulación','fel'],['Medicae','int'],['Orientación','int'],['Pilotaje','ag'],['Presencia','wil'],['Reflejos','ag'],['Saber','int'],['Sigilo','ag'],['Tecnología','int']];
const IMPACT_LOCATIONS=['Cabeza','Brazo izquierdo','Brazo derecho','Pierna izquierda','Pierna derecha','Cuerpo'];
const uid=()=>crypto?.randomUUID?.()||('im-'+Date.now().toString(36)+Math.random().toString(36).slice(2));
const object=value=>value&&typeof value==='object'&&!Array.isArray(value)?value:{};
const list=value=>Array.isArray(value)?value:[];
const clamp=(value,min,max)=>Math.max(min,Math.min(max,Number.isFinite(Number(value))?Number(value):min));
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const attr=esc;

// Only used to recover the active bonuses of sheets saved before free-text backgrounds.
const LEGACY_BONUSES={
  origin:{
    'Mundo agrícola':['str','tgh','ag','wil'],'Mundo colmena':['ag','bs','per','fel'],
    'Mundo feudal':['ws','str','wil','fel'],'Mundo forja':['int','bs','tgh','ag'],
    'Mundo salvaje':['tgh','ws','str','per'],'Mundo santuario':['wil','int','per','fel'],
    'Nacido en el vacío':['per','ag','int','wil'],'Schola Progenium':['fel','ws','bs','tgh']
  },
  faction:{
    'Adeptus Administratum':['int','per','wil','fel'],'Adeptus Astra Telepathica':['wil','int','per','tgh'],
    'Adeptus Mechanicus':['int','tgh','ag','per'],'Adeptus Ministorum':['wil','int','per','fel'],
    'Astra Militarum':['tgh','ws','bs','str'],'Flota Imperial':['ag','str','tgh','per'],
    'Infractores':['ag','tgh','per','fel'],'Inquisición':['per','tgh','int','wil'],
    'Dinastía de Comerciantes Independientes':['fel','ag','int','per']
  }
};
const LEGACY_FACTION_SKILLS={
  'Adeptus Administratum':['Destreza','Lingüística','Lógica','Medicae','Orientación','Saber'],
  'Adeptus Astra Telepathica':['Disciplina','Dominio psíquico','Escrutinio','Intuición','Lingüística','Orientación'],
  'Adeptus Mechanicus':['Destreza','Lógica','Medicae','Pilotaje','Saber','Tecnología'],
  'Adeptus Ministorum':['Disciplina','Intuición','Manipulación','Medicae','Presencia','Saber'],
  'Astra Militarum':['A distancia','Atletismo','Cuerpo a cuerpo','Disciplina','Fortaleza','Sigilo'],
  'Flota Imperial':['Escrutinio','Lógica','Orientación','Pilotaje','Reflejos','Tecnología'],
  'Infractores':['Atletismo','Destreza','Fortaleza','Manipulación','Reflejos','Sigilo'],
  'Inquisición':['Disciplina','Escrutinio','Intuición','Lógica','Presencia','Saber'],
  'Dinastía de Comerciantes Independientes':['Intuición','Lingüística','Manipulación','Orientación','Pilotaje','Presencia']
};
function migrateCreationBonuses(c){
  const m=c.creation, attributes={}, skills={};
  if(m.autoBonuses){
    for(const source of ['origin','faction']){
      const options=LEGACY_BONUSES[source][c[source]];
      if(!Array.isArray(options))continue;
      const [fixed,...choices]=options,chosen=m[source+'Choice'];
      attributes[fixed]=(attributes[fixed]||0)+1;
      if(choices.includes(chosen))attributes[chosen]=(attributes[chosen]||0)+1;
    }
  }
  let left=5;
  if(Object.hasOwn(LEGACY_FACTION_SKILLS,c.faction)){
    for(const name of LEGACY_FACTION_SKILLS[c.faction]){
      const n=Math.trunc(clamp(m.factionAdvances?.[c.faction]?.[name],0,Math.min(2,left)));
      if(n)skills[name]=n;
      left-=n;
    }
  }
  return {attributes,skills};
}
function normalizeBonuses(c,saved){
  const raw=saved??migrateCreationBonuses(c);
  const bonuses={attributes:{},skills:{}};
  for(const key of Object.keys(ATTRIBUTES)){
    const count=Math.trunc(clamp(raw.attributes?.[key],0,20));
    if(count)bonuses.attributes[key]=count;
  }
  for(const [name] of SKILLS){
    const count=Math.trunc(clamp(raw.skills?.[name],0,4-c.skills[name].advances));
    if(count)bonuses.skills[name]=count;
  }
  c.creation.bonuses=bonuses;
}
// Apéndice IV, págs. 356–357. Las entradas dobles corresponden a Menor y Mayor.
const CONDITIONS={
  Ardiendo:['Al iniciar el turno recibes 1d5 de daño sin blindaje. Fallas Sigilo.','Al iniciar el turno recibes 1d10 de daño sin blindaje. Fallas Sigilo.'],
  Asustado:['Ventaja en Escrutinio e Intuición. Desventaja al enfrentarte a la causa del miedo.','Huye por la ruta más directa de la causa del miedo.'],
  Aturdido:['Elige entre moverte y actuar en tu turno.','Elige entre moverte y actuar. Todos tus chequeos tienen desventaja.'],
  Cegado:['Los chequeos de vista solo tienen éxito con 01–05. Desventaja en Cuerpo a cuerpo y Reflejos (Esquiva).'],
  Ensordecido:['Los chequeos que dependen del oído solo tienen éxito con 01–05.'],
  Envenenado:['Desventaja en Fuerza y Resistencia. Tus NE no pueden superar BRes.','Quedas Tumbado e Incapacitado.'],
  Fatigado:['Desventaja en todos los chequeos.','Tus chequeos pasan a Muy difícil (−30). Si vuelve a ocurrir, quedas inconsciente tras BRes minutos.'],
  Incapacitado:['No puedes moverte, actuar ni defenderte. Los ataques cuerpo a cuerpo recibidos son críticos.'],
  Inconsciente:['Sueltas lo que sostienes y quedas Tumbado e Incapacitado. Un enemigo inmediato puede matarte con un arma eficaz sin chequeo.'],
  Retenido:['Sin acciones de movimiento. Desventaja en los chequeos que impliquen movimiento.','Quedas Incapacitado.'],
  Sangrando:['Al final del turno recibes 1 de daño sin blindaje. Si provoca una crítica, el sangrado deja de causar daño y necesitas tratamiento para curarte.','Al final del turno recibes 3 de daño sin blindaje. Si provoca una crítica, el sangrado deja de causar daño y necesitas tratamiento para curarte.'],
  Sobrecargado:['Desventaja en Agilidad. La velocidad se reduce un paso.'],
  Tumbado:['Solo puedes arrastrarte o levantarte. Desventaja en Cuerpo a cuerpo. Los ataques inmediatos tienen ventaja y los demás, desventaja.']
};
function blankPatron(name=''){
  return {id:uid(),name,faction:'',duty:'',payGrade:'',motivation:'',demeanour:'',boons:'',liabilities:'',privileges:'',assets:'',honouredDead:'',contacts:[],notes:''};
}
function blankCharacter(name='Nuevo agente'){
  return {id:uid(),name,player:'',origin:'',faction:'',role:'',patronName:'',age:'',eyes:'',hair:'',height:'',weight:'',handedness:'Derecha',features:'',xp:{current:0,spent:0},creation:{method:'manual',bonuses:{attributes:{},skills:{}},exceptional:false},attributes:Object.fromEntries(Object.keys(ATTRIBUTES).map(key=>[key,{base:30,bonus:0,advances:0}])),skills:Object.fromEntries(SKILLS.map(([name])=>[name,{advances:0}])),specialisations:[],conditions:{},fate:{current:3,total:3,burned:0},wounds:{current:0,bonus:0,maxOverride:''},criticalWounds:[],initiativeBonus:0,corruption:{current:0,notes:'',mutations:[]},influence:[],talents:[],weapons:[],armour:[],inventory:[],encumbranceBonus:0,psychic:{sanctioned:false,warpCurrent:0,warpThresholdOverride:'',powers:[]},ambitions:'',connections:'',notes:'',divination:'',solars:0,currencies:'',combatNotes:'',patron:blankPatron()};
}
function normalizeCharacter(source,index=0){
  const fresh=blankCharacter(source?.name||`Agente ${index+1}`),c={...fresh,...object(source)};c.id=String(c.id||uid());c.xp={...fresh.xp,...object(c.xp)};c.creation={...fresh.creation,exceptional:undefined,...object(source?.creation)};c.attributes=Object.fromEntries(Object.keys(ATTRIBUTES).map(key=>[key,{...fresh.attributes[key],...object(c.attributes?.[key])}]));c.skills=Object.fromEntries(SKILLS.map(([name])=>[name,{...fresh.skills[name],...object(c.skills?.[name]),advances:clamp(c.skills?.[name]?.advances,0,4)}]));c.specialisations=list(c.specialisations).map(x=>({skill:String(x?.skill||SKILLS[0][0]),name:String(x?.name||''),advances:clamp(x?.advances,0,4),open:!!x?.open}));c.fate={...fresh.fate,...object(c.fate)};c.wounds={...fresh.wounds,...object(c.wounds)};c.criticalWounds=list(c.criticalWounds).map(x=>({location:String(x?.location||'Cuerpo'),effect:String(x?.effect||''),noTreatment:!!x?.noTreatment,treated:!!x?.treated,open:!!x?.open}));c.corruption={...fresh.corruption,...object(c.corruption)};c.influence=list(c.influence).map(x=>({faction:String(x?.faction||''),value:Number(x?.value)||0,contacts:String(x?.contacts||''),open:!!x?.open}));c.talents=list(c.talents).map(x=>({name:String(x?.name||''),effect:String(x?.effect||''),open:!!x?.open}));c.weapons=list(c.weapons).map(x=>({name:String(x?.name||''),specialisation:String(x?.specialisation||''),test:String(x?.test||''),damage:String(x?.damage||''),range:String(x?.range||''),magazine:String(x?.magazine||''),encumbrance:Number(x?.encumbrance)||0,traits:String(x?.traits||''),open:!!x?.open}));c.armour=list(c.armour).map(x=>({name:String(x?.name||''),locations:String(x?.locations||''),powered:!!x?.powered,carried:!!x?.carried,packed:x?.packed??'',rating:String(x?.rating||''),encumbrance:Number(x?.encumbrance)||0,traits:String(x?.traits||''),open:!!x?.open}));c.inventory=list(c.inventory).map(x=>({name:String(x?.name||''),qty:Math.max(0,Number(x?.qty)||0),encumbrance:Math.max(0,Number(x?.encumbrance)||0),equipped:x?.equipped!==false,notes:String(x?.notes||'')}));c.psychic={...fresh.psychic,...object(c.psychic),powers:list(c.psychic?.powers).map(x=>({name:String(x?.name||''),maintained:!!x?.maintained,warpCharge:String(x?.warpCharge||''),difficulty:String(x?.difficulty||''),range:String(x?.range||''),target:String(x?.target||''),duration:String(x?.duration||''),effect:String(x?.effect||''),open:!!x?.open}))};c.patron={...fresh.patron,...object(c.patron),contacts:list(c.patron?.contacts).map(x=>({name:String(x?.name||''),faction:String(x?.faction||''),influence:Number(x?.influence)||0,intel:String(x?.intel||''),open:!!x?.open}))};
  c.corruption.mutations=list(c.corruption.mutations).map(x=>({name:String(x?.name??''),effect:String(x?.effect??''),open:!!x?.open}));
  c.conditions={};
  for(const [name,effects] of Object.entries(CONDITIONS)){
    const level=Math.trunc(clamp(source?.conditions?.[name],0,effects.length));
    if(level)c.conditions[name]=level;
  }
  c.fate.total=Math.trunc(clamp(c.fate.total,0,99));
  c.fate.current=Math.trunc(clamp(c.fate.current,0,c.fate.total));
  c.fate.burned=Math.trunc(clamp(c.fate.burned,0,999));
  normalizeBonuses(c,source?.creation?.bonuses);
  // Preserve exceptional totals already recorded before the human limit was introduced.
  if(c.creation.exceptional===undefined)c.creation.exceptional=Object.keys(ATTRIBUTES).some(key=>rawAttribute(key,c)>60);
  c.psychic.warpCurrent=Math.max(Number(c.psychic.warpCurrent)||0,warpFloor(c));
  c.patron.id=typeof c.patron.id==='string' && c.patron.id.trim() ? c.patron.id : uid();
  c.patron.name=String(c.patron.name||c.patronName||'');
  c.patronName=c.patron.name;
  return c;
}
// Reconnect shared objects after JSON serialization. Legacy sheets get independent IDs.
function restoreLibrary(saved){
  const characters=list(saved?.characters).map(normalizeCharacter);
  if(!characters.length)return null;
  const patrons=new Map();
  for(const c of characters){
    if(!patrons.has(c.patron.id))patrons.set(c.patron.id,c.patron);
    c.patron=patrons.get(c.patron.id);
    c.patronName=c.patron.name;
  }
  const unassigned=list(saved.unassigned).map(p=>normalizeCharacter({patron:p}).patron).filter(p=>!patrons.has(p.id));
  return {theme:saved.theme==='light'?'light':'dark',activeId:characters.some(c=>c.id===saved.activeId)?saved.activeId:characters[0].id,characters,unassigned};
}
function readTheme(){try{const raw=toolkitStorage.theme.readCurrent();const parsed=JSON.parse(raw);if(parsed?.theme==='light'||parsed?.theme==='dark')return parsed.theme}catch(error){}return document.documentElement.dataset.theme||'dark'}
function writeTheme(theme){const value={theme,updatedAt:Date.now()};try{toolkitStorage.theme.write(JSON.stringify(value));window.name=toolkitStorage.theme.windowPrefix+JSON.stringify(value)}catch(error){}}
function loadState(){
  try{
    const library=toolkitStorage.imperium.load(restoreLibrary);
    if(library)return library;
  }catch(error){console.warn(error)}
  const first=blankCharacter();
  return {theme:readTheme(),activeId:first.id,characters:[first],unassigned:[]};
}
