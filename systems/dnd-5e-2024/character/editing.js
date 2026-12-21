function addCharacter(){const c=blankCharacter(`Personaje ${state.characters.length+1}`);state.characters.push(c);state.activeId=c.id;autoSave();render()}
function deleteCharacter(){if(state.characters.length===1)return alert('Debe existir al menos un personaje.');if(!confirm(`¿Eliminar a "${ch().name}"?`))return;state.characters=state.characters.filter(c=>c.id!==state.activeId);state.activeId=state.characters[0].id;autoSave();render()}
function selectCharacter(id){state.activeId=id;autoSave();render()}
function goToMainMenu(){returnToMenu('../../../', autoSave)}
function toggleTheme(){withRadialReveal(()=>{state.theme=state.theme==='dark'?'light':'dark';writeThemePreference(state.theme);autoSave();render()})}
function cycleSkill(name){ch().skills[name].rank=(ch().skills[name].rank+1)%3;autoSave();render()}
function toggleCondition(x){const a=ch().conditions,i=a.indexOf(x);i>=0?a.splice(i,1):a.push(x);autoSave();render()}
function armorTrainingList(c=ch()){const value=c.training?.armor;if(Array.isArray(value))return value.filter(x=>['Ligeras','Medias','Pesadas','Escudos'].includes(x));const legacy=String(value||'').toLowerCase();return ['Ligeras','Medias','Pesadas','Escudos'].filter(x=>legacy.includes(x.toLowerCase()))}
function toggleArmorTraining(name){if(!['Ligeras','Medias','Pesadas','Escudos'].includes(name))return;const c=ch(),list=armorTrainingList(c),i=list.indexOf(name);i>=0?list.splice(i,1):list.push(name);c.training.armor=list;autoSave();render()}
function weaponCategoryList(c=ch()){const value=c.training?.weaponCategories;return Array.isArray(value)?value.filter(x=>WEAPON_CATEGORIES.includes(x)):[]}
function weaponTrainingList(c=ch()){const value=c.training?.weapons;if(Array.isArray(value))return value.filter(x=>Object.values(WEAPONS_2024).flat().includes(x));const legacy=String(value||'').toLowerCase();return Object.values(WEAPONS_2024).flat().filter(x=>legacy.includes(x.toLowerCase()))}
function toggleWeaponCategory(name){if(!WEAPON_CATEGORIES.includes(name))return;const c=ch(),list=weaponCategoryList(c),i=list.indexOf(name);i>=0?list.splice(i,1):list.push(name);c.training.weaponCategories=list;autoSave();render()}
function toggleWeaponTraining(name){const all=Object.values(WEAPONS_2024).flat();if(!all.includes(name))return;const c=ch(),list=weaponTrainingList(c),i=list.indexOf(name);i>=0?list.splice(i,1):list.push(name);c.training.weapons=list;autoSave();render()}
function ensureTrainingOpenGroups(c=ch()){if(!c.training)c.training={};if(!c.training.openGroups||typeof c.training.openGroups!=='object'||Array.isArray(c.training.openGroups))c.training.openGroups={};return c.training.openGroups}
function isTrainingGroupOpen(id){return !!ensureTrainingOpenGroups()[id]}
function toggleTrainingGroup(id){const groups=ensureTrainingOpenGroups();groups[id]=!groups[id];autoSave();render()}
function removeTrainingSelection(type,name){if(type==='weapon'){if(WEAPON_CATEGORIES.includes(name))toggleWeaponCategory(name);else toggleWeaponTraining(name)}else if(type==='tool')toggleToolTraining(name);else if(type==='language')toggleLanguageTraining(name)}
function toolTrainingList(c=ch()){const all=Object.values(TOOLS_2024).flat(),value=c.training?.tools;if(Array.isArray(value))return value.filter(x=>all.includes(x));const legacy=String(value||'').toLowerCase();return all.filter(x=>legacy.includes(x.toLowerCase()))}
function toggleToolTraining(name){const all=Object.values(TOOLS_2024).flat();if(!all.includes(name))return;const c=ch(),list=toolTrainingList(c),i=list.indexOf(name);i>=0?list.splice(i,1):list.push(name);c.training.tools=list;autoSave();render()}
function languageTrainingList(c=ch()){const all=Object.values(LANGUAGES_2024).flat(),value=c.training?.languages;if(Array.isArray(value))return value.filter(x=>all.includes(x));const legacy=String(value||'').toLowerCase();return all.filter(x=>legacy.includes(x.toLowerCase()))}
function toggleLanguageTraining(name){const all=Object.values(LANGUAGES_2024).flat();if(!all.includes(name))return;const c=ch(),list=languageTrainingList(c),i=list.indexOf(name);i>=0?list.splice(i,1):list.push(name);c.training.languages=list;autoSave();render()}
function setResourceCurrent(i,value){const r=ch().resources[i];if(!r)return;const max=Math.max(0,Number.isFinite(Number(r.max))?Number(r.max):0),n=Number(value);r.max=max;r.current=Math.max(0,Math.min(max,Number.isFinite(n)?n:0));autoSave();render()}
function setResourceMax(i,value){const r=ch().resources[i];if(!r)return;const n=Number(value);r.max=Math.max(0,Number.isFinite(n)?n:0);r.current=Math.max(0,Math.min(r.max,Number.isFinite(Number(r.current))?Number(r.current):0));autoSave();render()}
function toggleResourceRest(i,key){const r=ch().resources[i];if(!r||!['short','long'].includes(key))return;const wasActive=!!r[key];r.short=false;r.long=false;if(!wasActive)r[key]=true;autoSave();render()}
function setCurrentHP(value){const c=ch(),n=Number(value);c.hp.current=Math.max(-c.hp.max,Math.min(c.hp.max,Number.isFinite(n)?n:0));autoSave();render()}
function setMaxHP(value){const c=ch(),n=Number(value);c.hp.max=Math.max(1,Math.min(999,Number.isFinite(n)?n:1));c.hp.current=Math.max(-c.hp.max,Math.min(c.hp.max,c.hp.current));c.hp.temp=Math.max(0,c.hp.temp);autoSave();render()}
function setTempHP(value){const c=ch(),n=Number(value);c.hp.temp=Math.max(0,Number.isFinite(n)?n:0);autoSave();render()}
function adjustHP(direction){const input=document.getElementById('hpAdjustment'),raw=Number(input?.value),amount=Math.max(0,Number.isFinite(raw)?raw:0),c=ch();if(direction<0){const absorbed=Math.min(c.hp.temp,amount);c.hp.temp=Math.max(0,c.hp.temp-absorbed);const remaining=amount-absorbed;if(remaining>0)c.hp.current=Math.max(-c.hp.max,c.hp.current-remaining)}else if(direction>0){c.hp.current=Math.min(c.hp.max,c.hp.current+amount)}autoSave();render()}
function restoreHP(){const c=ch();c.hp.current=c.hp.max;c.hp.temp=0;autoSave();render()}
function setCurrentHitDice(value){const c=ch(),n=Number(value);c.hitDice.current=Math.max(1,Math.min(c.hitDice.max,Number.isFinite(n)?n:1));autoSave();render()}
function setMaxHitDice(value){const c=ch(),n=Number(value);c.hitDice.max=Math.max(1,Math.min(20,Number.isFinite(n)?n:1));c.hitDice.current=Math.max(1,Math.min(c.hitDice.max,c.hitDice.current));autoSave();render()}
function setDeathSave(type,value){const c=ch(),current=Number(c.death[type])||0;c.death[type]=current===value?value-1:value;autoSave();render()}
function updateList(list,i,key,value,rerender=false){ch()[list][i][key]=value;autoSave();if(rerender)render()}
function removeList(list,i){ch()[list].splice(i,1);autoSave();render()}
function moveListItem(list,i,direction){const items=ch()[list],target=i+direction;if(!Array.isArray(items)||target<0||target>=items.length)return;[items[i],items[target]]=[items[target],items[i]];autoSave();render()}
function toggleWeaponPicker(){weaponPickerOpen=!weaponPickerOpen;render()}
function weaponIsProficient(name,data,c=ch()){return weaponCategoryList(c).includes(data.category)||weaponTrainingList(c).includes(name)}
function weaponAbilityMod(data,c=ch()){const str=mod(c.abilities.str.score),dex=mod(c.abilities.dex.score);if(data.finesse)return Math.max(str,dex);return data.kind==='ranged'?dex:str}
function weaponAttackValue(name,data,c=ch()){return signed(weaponAbilityMod(data,c)+(weaponIsProficient(name,data,c)?prof():0))}
function weaponDamageValue(data,c=ch()){const bonus=weaponAbilityMod(data,c),suffix=bonus===0?'':bonus>0?` + ${bonus}`:` - ${Math.abs(bonus)}`;return `${data.damage}${suffix} ${data.type}`}
function weaponNotesValue(data){const parts=[];if(data.properties&&data.properties.length)parts.push(data.properties.join(', '));if(data.mastery)parts.push(`Maestría: ${data.mastery}`);return parts.join(' · ')}
function syncAutoWeapons(c=ch()){if(!Array.isArray(c.weapons))c.weapons=[];c.weapons.forEach(w=>{if(!w||w.source!=='weapon2024'||!w.weaponId||!WEAPON_DATA_2024[w.weaponId])return;const data=WEAPON_DATA_2024[w.weaponId];w.name=w.weaponId;w.attack=weaponAttackValue(w.weaponId,data,c);w.damage=weaponDamageValue(data,c);w.range=data.range;w.notes=weaponNotesValue(data)})}
function addWeaponFromCatalog(name){const data=WEAPON_DATA_2024[name];if(!data)return;ch().weapons.push({source:'weapon2024',weaponId:name,name,attack:weaponAttackValue(name,data),damage:weaponDamageValue(data),range:data.range,notes:weaponNotesValue(data)});weaponPickerOpen=false;autoSave();render()}
function updateWeaponField(i,key,value){const w=ch().weapons[i];if(!w)return;w[key]=value;if(w.source==='weapon2024')w.source='manual';autoSave()}
function moveWeapon(i,direction){const list=ch().weapons,target=i+direction;if(target<0||target>=list.length)return;[list[i],list[target]]=[list[target],list[i]];autoSave();render()}
function addWeapon(){ch().weapons.push({source:'manual',name:'',attack:'',damage:'',range:'',notes:''});autoSave();render()}
function addTrait(){ch().traits.push({name:'Nuevo rasgo',category:'Clase',description:'',open:true});autoSave();render()}
function addResource(){ch().resources.push({name:'Nuevo recurso',current:1,max:1,short:false,long:true});autoSave();render()}
function addItem(){ch().inventory.push({name:'Nuevo objeto',category:'Equipo',qty:1,weight:0,equipped:false,notes:''});autoSave();render()}
function addSpell(){ch().spells.push({level:0,name:'Nuevo conjuro',casting:'',range:'',duration:'',components:'',notes:'',open:true});autoSave();render()}
function setSlotTotal(level,value){const s=ch().spellcasting.slots[level],n=Number(value);s.total=Math.max(0,Math.min(9,Number.isFinite(n)?n:0));normalizeSlotUsage(s);autoSave();render()}
function toggleSlot(level,i){const s=ch().spellcasting.slots[level],used=normalizeSlotUsage(s),total=s.total;if(i<0||i>=total)return;const firstSpent=total-s.spent;if(i<firstSpent){s.spent=total-i}else{s.spent=total-i-1}normalizeSlotUsage(s);autoSave();render()}
