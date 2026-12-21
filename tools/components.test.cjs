const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const {JSDOM} = require('jsdom');
const menu = fs.readFileSync(require.resolve('../index.html'), 'utf8');
const dom = new JSDOM(menu, {runScripts:'outside-only'});
const ui = dom.getInternalVMContext();
const {document} = dom.window;
document.body.insertAdjacentHTML('beforeend', '<select id="characterSelect"></select><select id="worldFileSelect"></select><div id="panel"><div></div></div>');
const selector = document.getElementById('characterSelect');
const overlay = document.getElementById('panel');
for (const name of ['vue.runtime','selectors','components']) {
  vm.runInContext(fs.readFileSync(require.resolve('../assets/js/'+name+'.js'), 'utf8'), ui);
}

ui.showCharacterSelector({
  activeId: 'b',
  characters: [{id:'a', name:''}, {id:'b', name:'<Agente> & "Aliado"'}]
});
assert.equal(selector.options[0].textContent, 'Sin nombre');
assert.equal(selector.options[1].textContent, '<Agente> & "Aliado"');
assert.equal(selector.value, 'b');
assert.equal(selector.options[1].defaultSelected, true);
const original = selector.options[1];
ui.showCharacterSelector({activeId:'a', characters:[{id:'b',name:'Cambio'}, {id:'a',name:'Primero'}]});
assert.equal(selector.options[0],original);
assert.equal(original.textContent,'Cambio');
assert.equal(selector.value,'a');
assert.equal(selector.options.length,2);
const worlds = document.getElementById('worldFileSelect');
ui.fillSelector(worlds.id,[{id:'one'}, {id:'two'}],'two', item => item.id);
assert.equal(worlds.value,'two');
ui.fillSelector(worlds.id,[{id:'one'}],'one', () => 'Mundo nuevo');
assert.equal(worlds.options.length,1);
assert.equal(worlds.options[0].textContent,'Mundo nuevo');
assert.equal(worlds.value,'one');

let closed = 0;
ui.closeOnBackdrop('panel', () => closed++);
const pointerDown = target => target.dispatchEvent(new dom.window.Event('pointerdown',{bubbles:true}));
pointerDown(overlay.firstChild);
overlay.click();
pointerDown(overlay);
overlay.dispatchEvent(new dom.window.Event('pointercancel'));
overlay.click();
assert.equal(closed, 0);
pointerDown(overlay);
overlay.click();
assert.equal(closed, 1);

async function checkGamePicker() {
  const picker = document.getElementById('gamePicker');
  const changes = [];
  const sync = ui.mountGamePicker(picker,'imperium-maledictum', game => {
    changes.push(game);
    sync(game);
  });
  const checked = () => picker.querySelector('input:checked').value;
  assert.equal(checked(),'imperium-maledictum');
  picker.querySelector('label').click();
  await ui.Vue.nextTick();
  assert.equal(checked(),'dnd-5e-2024');
  sync('imperium-maledictum');
  await ui.Vue.nextTick();
  assert.equal(checked(),'imperium-maledictum');
  assert.deepEqual(changes,['dnd-5e-2024']);
}
checkGamePicker().then(() => {
  dom.window.close();
  console.log('Selectores de juego, personajes, mundos y cierre de paneles verificados');
}).catch(error => { console.error(error); process.exitCode = 1; });
