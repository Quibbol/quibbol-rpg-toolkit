// Comprobaciones de fuentes y arranque de la distribución con jsdom.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..', process.argv[2] || '.');
const built = process.argv[2] === 'dist';
const pages = [
  'index.html',
  'tools/worldbuilding/index.html',
  'systems/dnd-5e-2024/character/index.html',
  'systems/imperium-maledictum/character/index.html'
];

for (const page of pages) {
  const file = path.join(root, page);
  const html = fs.readFileSync(file, 'utf8');
  assert.doesNotMatch(html, /<style\b|\s(?:style|on\w+)=|<script(?![^>]*\bsrc=)/i, page);
  const scripts = new Map();
  for (const [,url] of html.matchAll(/<(?:script|img|link)\b[^>]*?\s(?:src|href)="([^"]+)"/g)) {
    const resource = path.resolve(path.dirname(file),url);
    assert.ok(fs.statSync(resource).isFile(), url);
    if (!resource.endsWith('.js')) continue;
    assert.ok(!scripts.has(resource), 'Script duplicado en ' + page + ' ' + url);
    const code = fs.readFileSync(resource,'utf8');
    if (built) {
      const digest = require('node:crypto').createHash('sha256').update(code).digest('hex').slice(0,12);
      assert.ok(resource.endsWith('-'+digest+'.js'), resource);
    } else if (path.basename(resource) !== 'storage.js') {
      assert.doesNotMatch(code, /\blocalStorage\s*(?:\.\s*\w|\[)|addEventListener\(['"]storage['"]/, resource);
    }
    new vm.Script(code,{filename:resource});
    scripts.set(resource,code);
  }
  const order = [...scripts.keys()].map(file=>path.basename(file));
  if (built) {
    assert.match(order[0], /^startup-/);
    assert.ok(order.length <= 5 && order.some(name=>name.startsWith('vue-')), page);
    const {JSDOM} = require('jsdom');
    const dom = new JSDOM(html, {url:'https://test.invalid/'+page, runScripts:'outside-only', pretendToBeVisual:true});
    const {window} = dom;
    window.structuredClone = structuredClone;
    const document = window.document;
    Object.defineProperty(document,'currentScript',{value:document.querySelector('[data-page]')});
    for (const [file,code] of scripts) vm.runInContext(code,dom.getInternalVMContext(),{filename:file});
    assert.ok(document.querySelector('#gamePicker, #worldFileSelect option, #characterSelect option'),page);
    assert.ok(document.documentElement.dataset.theme,page);
    if (page.includes('dnd-5e-2024')) {
      const context = dom.getInternalVMContext();
      const initial = vm.runInContext('JSON.stringify(ch())',context);
      for (const tab of ['combate','equipo','conjuros','historia','principal']) {
        vm.runInContext(`activeTab='${tab}'; render()`, context);
        assert.equal(document.querySelectorAll('#app .page').length,1,tab);
        assert.ok(document.querySelector('#app .page.active')?.childElementCount,tab);
        assert.equal(vm.runInContext('JSON.stringify(ch())',context),initial,tab);
      }
    }
    window.close();
    console.log(page, order.length, 'scripts versionados y arranque verificados');
    continue;
  }
  assert.ok(order.includes('storage.js') && order.indexOf('storage.js') < order.indexOf('theme.js'), page);
  const actions = new Set([...html.matchAll(/data-action="([^"]+)"/g)].map(m=>m[1]));
  if (actions.size) {
    const code = [...scripts.values()].join('\n');
    const bindings = code.match(/^bindActions\(\{([\s\S]*?)^\}\);/m);
    assert.ok(bindings, page);
    const keys = [...bindings[1].matchAll(/^\s*(\w+):/gm)].map(m=>m[1]);
    assert.deepEqual(new Set(['openImport','print',...keys]),actions,page);
  }
  console.log(page, scripts.size, 'scripts y', actions.size, 'acciones verificadas');
}
