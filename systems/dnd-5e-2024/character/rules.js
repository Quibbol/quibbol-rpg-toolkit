function mod(score){return Math.floor((Number(score)-10)/2)}
function signed(n){return Number(n)>=0?'+'+Number(n):String(Number(n))}
function prof(){return ch().proficiencyOverride!==''?Number(ch().proficiencyOverride):Math.ceil(Number(ch().level)/4)+1}
function skillAbility(name){return Object.keys(ABILITIES).find(k=>ABILITIES[k][1].includes(name))}
function skillBonus(name){const c=ch(),a=skillAbility(name),r=Number(c.skills[name]?.rank||0);return mod(c.abilities[a].score)+prof()*r}
function saveBonus(k){return mod(ch().abilities[k].score)+(ch().abilities[k].save?prof():0)}
function initiative(){return ch().initiativeOverride!==''?Number(ch().initiativeOverride):mod(ch().abilities.dex.score)}
function shieldBonus(){const c=ch();return c.shieldEquipped?2+Math.max(0,Number(c.shield)||0):0}
function totalArmorClass(){return (Number(ch().armorClass)||0)+shieldBonus()}
function setTotalArmorClass(value){let n=Number(value);if(!Number.isFinite(n))n=0;ch().armorClass=Math.max(0,n-shieldBonus());autoSave();render()}
function changeShieldBonus(delta){const c=ch(),current=Math.max(0,Number(c.shield)||0);c.shield=Math.max(0,current+delta);autoSave();render()}
function passive(){return ch().passiveOverride!==''?Number(ch().passiveOverride):10+skillBonus('Percepción')}
function spellMod(){return mod(ch().abilities[ch().spellcasting.ability].score)}
function spellDC(){return 8+prof()+spellMod()}
function spellAttack(){return prof()+spellMod()}
