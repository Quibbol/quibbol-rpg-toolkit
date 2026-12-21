const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const window = {};
vm.runInNewContext(fs.readFileSync(require.resolve('../assets/js/json-formats.js'), 'utf8'), {window});
const json = window.ArchivoRolJSON;
const world = {module:'worldbuilding', entity:'world', system:'agnostic'};
const dnd = {module:'character-sheet', entity:'character', system:'dnd-5e-2024'};
const imperium = {...dnd, system:'imperium-maledictum'};

for (const descriptor of [world,dnd,imperium]) {
  const tagged = json.tag({name:'Prueba'},descriptor);
  const result = json.read(JSON.parse(JSON.stringify(tagged)),descriptor);
  assert.equal(result.legacy,false);
  assert.equal(result.data.name,'Prueba');
  assert.equal(result.descriptor.system,descriptor.system);
}
assert.ok(json.read({settings:{worldName:'Mundo'}},world).legacy);
assert.ok(json.read({characters:[]},dnd).legacy);
assert.equal(json.read({_archivoRol:{...world, application:'archivo-de-rol'}, data:{id:42}},world).data.id,42);
assert.throws(()=>json.read(json.tag({},imperium),dnd),{code:'INCOMPATIBLE_DOCUMENT'});
assert.throws(()=>json.inspect({_quibbolRpgToolkit:{formatVersion:99}}),{code:'UNSUPPORTED_FORMAT_VERSION'});
assert.throws(()=>json.inspect(null),{code:'INVALID_DOCUMENT'});
console.log('JSON actual, formatos anteriores y errores verificados');
