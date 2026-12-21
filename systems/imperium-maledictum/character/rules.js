'use strict';
function creationBonus(key,c){return 5*(c.creation.bonuses.attributes[key]||0)}
function creationRanks(name,c){return c.creation.bonuses.skills[name]||0}
const ATTRIBUTE_BONUS_TOTAL=4, ATTRIBUTE_BONUS_PER_STAT=2;
function bonusUsage(c){
  const counts=Object.values(c.creation.bonuses.attributes);
  const used=counts.reduce((sum,n)=>sum+n,0);
  const over=used>ATTRIBUTE_BONUS_TOTAL||counts.some(n=>n>ATTRIBUTE_BONUS_PER_STAT);
  return {used,remaining:over?0:ATTRIBUTE_BONUS_TOTAL-used,over};
}
function bonusBlocked(c,key){
  if(c.creation.expandedBonuses)return false;
  const {remaining,over}=bonusUsage(c);
  return over||!remaining||(c.creation.bonuses.attributes[key]||0)>=ATTRIBUTE_BONUS_PER_STAT;
}
function changeBonus(type,key,delta){
  if(delta!==1&&delta!==-1)return;
  const c=ch(),isSkill=type==='skills';
  if(isSkill?!SKILLS.some(([name])=>name===key):type!=='attributes'||!Object.hasOwn(ATTRIBUTES,key))return;
  const counts=c.creation.bonuses[type],current=counts[key]||0;
  if(delta>0 && isSkill && (current>=2||skillRanks(key,c)>=4)){
    showNotice('Límite de avances','Puedes asignar hasta dos avances de creación por habilidad y cuatro en total contando los avances manuales.');
    return;
  }
  if(delta>0 && !isSkill && bonusBlocked(c,key))return;
  if(delta>0 && !isSkill && rawAttribute(key,c)-armourBonus(key,c)>=(c.creation.exceptional?100:60)){
    showNotice('Límite de atributo',c.creation.exceptional?'El atributo ya ha alcanzado 100.':'El atributo ya ha alcanzado 60. Puedes permitir valores superiores desde el itinerario de creación.');
    return;
  }
  if(current+delta>0)counts[key]=current+delta;
  else delete counts[key];
  save();render();
}
function armourBonus(key,c){return key==='str'&&c.armour.some(x=>x.powered&&!x.carried)?10:0}
function rawAttribute(key,c){
  const a=c.attributes[key];
  return Number(a.base)+Number(a.bonus)+creationBonus(key,c)+armourBonus(key,c)+Number(a.advances);
}
function totalAttribute(key,c=ch()){
  const equipment=armourBonus(key,c);
  const permanent=clamp(rawAttribute(key,c)-equipment,1,c.creation.exceptional?100:60);
  return Math.min(100,permanent+equipment);
}
// Cost depends on each new score, not just the final band (p. 90).
function nextAttributeCost(key,c){
  const next=totalAttribute(key,c)-armourBonus(key,c)+1;
  if(next>(c.creation.exceptional?100:60))return 'Máx.';
  if(next<20||next>80)return '—';
  return [20,25,30,40,60,80,110,140,180,220,270,320][Math.max(0,Math.ceil((next-25)/5))];
}
function attributeBonus(key,c=ch()){return Math.floor(totalAttribute(key,c)/10)}
function skillRanks(name,c){return c.skills[name].advances+creationRanks(name,c)}
function skillTotal(name,c=ch()){const def=SKILLS.find(([skill])=>skill===name),key=def?.[1]||'int';return totalAttribute(key,c)+skillRanks(name,c)*5}
function specialisationTotal(item,c=ch()){return skillTotal(item.skill,c)+clamp(item.advances,0,4)*5}
function woundsMax(c=ch()){if(c.wounds.maxOverride!=='')return Math.max(1,Number(c.wounds.maxOverride)||1);return Math.max(1,attributeBonus('str',c)+2*attributeBonus('tgh',c)+attributeBonus('wil',c)+Number(c.wounds.bonus||0))}
function initiative(c=ch()){return attributeBonus('per',c)+attributeBonus('ag',c)+Number(c.initiativeBonus||0)}
function criticalMax(c=ch()){return attributeBonus('tgh',c)}
function untreatedCritical(c=ch()){return c.criticalWounds.filter(x=>!x.noTreatment&&!x.treated).length}
function corruptionThreshold(c=ch()){return attributeBonus('wil',c)+attributeBonus('tgh',c)}
function hasTalent(c,name){return c.talents.some(t=>String(t.name).trim().toLowerCase()===name)}
function encumbranceMax(c=ch()){
  const strength=attributeBonus('str',c)*(hasTalent(c,'porteador')?2:1);
  return Math.max(0,strength+attributeBonus('tgh',c)+Number(c.encumbranceBonus||0)+(c.packWorn?4:0));
}
function encumbranceCurrent(c=ch()){
  let weight=0,small=0;
  function count(value,qty=1){
    const amount=Math.max(0,Number(value)||0);
    if(amount===0)small+=qty;
    else weight+=amount*qty;
  }
  for(const x of c.inventory)if(x.equipped)count(x.encumbrance,Math.max(0,Number(x.qty)||0));
  for(const x of c.weapons)count(x.encumbrance);
  for(const x of c.armour)if(!x.powered||x.carried)count(x.carried&&x.packed!==''?x.packed:x.encumbrance);
  return Number((weight+(c.countSmall?Math.floor(small/10):0)).toFixed(3));
}
function loadWarning(current,maximum){
  if(current>2*maximum)return 'Retenido y sobrecargado. Reduce la carga para poder moverte.';
  if(current>maximum)return 'Sobrecargado. Desventaja en los chequeos de Agilidad y velocidad reducida un paso.';
  return '';
}
function warpFloor(c){
  return c.psychic.powers.reduce((sum,p)=>sum+(p.maintained?Math.max(0,Number(p.warpCharge)||0):0),0);
}
function changePower(i,field,value){
  const c=ch();
  c.psychic.powers[i][field]=value;
  c.psychic.warpCurrent=Math.max(c.psychic.warpCurrent,warpFloor(c));save();render();
}
function sanctioned(c){return c.psychic.sanctioned||hasTalent(c,'psíquico autorizado')}
function warpThreshold(c=ch()){if(c.psychic.warpThresholdOverride!=='')return Math.max(0,Number(c.psychic.warpThresholdOverride)||0);return attributeBonus('wil',c)*(sanctioned(c)?2:1)}
function pointBudget(c=ch()){return Object.values(c.attributes).reduce((sum,a)=>sum+Number(a.base)-20,0)}
