function blankCharacter(name='Nuevo personaje'){const skills={};Object.values(ABILITIES).forEach(([,ss])=>ss.forEach(s=>skills[s]={rank:0}));return{id:uid(),name,background:'',species:'',className:'',subclass:'',level:1,xp:0,alignment:'',size:'Mediano',speed:9,armorClass:10,shield:0,shieldEquipped:false,initiativeOverride:'',passiveOverride:'',proficiencyOverride:'',heroic:false,hp:{current:10,max:10,temp:0},hitDice:{die:'d8',current:1,max:1},death:{success:0,fail:0},abilities:Object.fromEntries(Object.keys(ABILITIES).map(k=>[k,{score:10,save:false}])),skills,weapons:[],traits:[],resources:[],inventory:[],spells:[],spellcasting:{ability:'int',slots:Object.fromEntries(Array.from({length:9},(_,i)=>[i+1,{total:0,spent:0}]))},conditions:[],training:{armor:[],weaponCategories:[],weapons:[],tools:[],languages:[],openGroups:{}},notes:{historia:'',apariencia:'',personalidad:'',objetivos:'',sesiones:'',otros:''},coins:{pc:0,pp:0,pe:0,po:0,ppt:0},attunement:['','','']};}
function storedObject(value){return value&&typeof value==='object'&&!Array.isArray(value)?value:{}}
function storedObjectList(value){return Array.isArray(value)?value.filter(item=>item&&typeof item==='object'&&!Array.isArray(item)):[]}
function normalizeCharacter(source,index=0){
  source=storedObject(source);
  const base=blankCharacter(String(source.name||`Personaje ${index+1}`));
  const character={...base,...source};
  character.hp={...base.hp,...storedObject(source.hp)};
  character.hitDice={...base.hitDice,...storedObject(source.hitDice)};
  character.death={...base.death,...storedObject(source.death)};
  character.abilities={...base.abilities};
  const savedAbilities=storedObject(source.abilities);
  Object.keys(base.abilities).forEach(key=>{character.abilities[key]={...base.abilities[key],...storedObject(savedAbilities[key])}});
  character.skills={...base.skills,...storedObject(source.skills)};
  Object.keys(base.skills).forEach(key=>{character.skills[key]={...base.skills[key],...storedObject(character.skills[key])}});
  ['weapons','traits','resources','inventory','spells'].forEach(key=>{character[key]=storedObjectList(source[key])});
  character.conditions=Array.isArray(source.conditions)?source.conditions.filter(value=>typeof value==='string'):[];
  const savedSpellcasting=storedObject(source.spellcasting),savedSlots=storedObject(savedSpellcasting.slots);
  character.spellcasting={...base.spellcasting,...savedSpellcasting,slots:{}};
  for(let level=1;level<=9;level++)character.spellcasting.slots[level]={...base.spellcasting.slots[level],...storedObject(savedSlots[level])};
  const savedTraining=storedObject(source.training);
  character.training={...base.training,...savedTraining};
  ['armor','weaponCategories','weapons','tools','languages'].forEach(key=>{character.training[key]=Array.isArray(savedTraining[key])?savedTraining[key].filter(value=>typeof value==='string'):[]});
  character.training.openGroups=storedObject(savedTraining.openGroups);
  character.notes={...base.notes,...storedObject(source.notes)};
  character.coins={...base.coins,...storedObject(source.coins)};
  character.attunement=Array.from({length:3},(_,slot)=>String(Array.isArray(source.attunement)?source.attunement[slot]??'':''));
  return character;
}
function normalizeStoredState(source){
  source=storedObject(source);
  const savedCharacters=storedObjectList(source.characters);
  const characters=(savedCharacters.length?savedCharacters:[blankCharacter('Nuevo personaje')]).map(normalizeCharacter);
  const usedIds=new Set();
  characters.forEach(character=>{
    let id=String(character.id||'');
    if(!id||usedIds.has(id))id=uid();
    character.id=id;
    usedIds.add(id);
  });
  const requestedId=String(source.activeId||'');
  return {...source,theme:source.theme==='light'?'light':'dark',activeId:usedIds.has(requestedId)?requestedId:characters[0].id,characters};
}
let state=loadState();state.theme=readThemePreference(state.theme);writeThemePreference(state.theme);requestAnimationFrame(()=>document.documentElement.classList.remove('theme-booting'));let activeTab='principal',activeNotes='historia',restType='short',weaponPickerOpen=false,spellSearch='';
function loadState(){
  try{
    const library=toolkitStorage.dnd.load(raw=>raw?normalizeStoredState(raw):null);
    if(library)return library;
  }catch(error){console.warn('No se pudo cargar la ficha guardada.',error)}
  return normalizeStoredState({});
}
function ch(){const c=state.characters.find(c=>c.id===state.activeId)||state.characters[0];if(c&&typeof c.shieldEquipped!=='boolean')c.shieldEquipped=false;if(c&&!Number.isFinite(Number(c.shield)))c.shield=0;if(c&&Array.isArray(c.spells))c.spells.forEach(spell=>{if(typeof spell.prepared!=='boolean')spell.prepared=false});return c}
function saveState(){toolkitStorage.dnd.save(state);flash('Guardado')}
function autoSave(){toolkitStorage.dnd.save(state);const indicator=document.getElementById("characterSaveState");if(indicator)indicator.textContent="Guardado"}
function flash(text){document.title=text+' · Ficha D&D';setTimeout(()=>document.title='Ficha de personaje D&D 2024',900)}
function set(path,value,rerender=false){let o=ch(),p=path.split('.');for(let i=0;i<p.length-1;i++)o=o[p[i]];o[p.at(-1)]=value;autoSave();if(rerender)render()}
function setNum(path,value,min=-999,max=999,rerender=false){let n=Number(value);if(!Number.isFinite(n))n=0;set(path,Math.max(min,Math.min(max,n)),rerender)}
function toggle(path,rerender=true){let o=ch(),p=path.split('.');for(let i=0;i<p.length-1;i++)o=o[p[i]];o[p.at(-1)]=!o[p.at(-1)];autoSave();if(rerender)render()}
