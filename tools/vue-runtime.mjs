import { readFileSync, writeFileSync } from 'node:fs';
import { build } from 'vite';

// El runtime global permite abrir los HTML por file:// y no compila plantillas.
const license = readFileSync('node_modules/vue/LICENSE', 'utf8');
const [bundle] = await build({
  configFile: false,
  logLevel: 'warn',
  publicDir: false,
  define: {
    'process.env.NODE_ENV': '"production"',
    __VUE_OPTIONS_API__: false,
    __VUE_PROD_DEVTOOLS__: false,
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false
  },
  build: {
    write: false,
    lib: {entry: 'tools/vue-entry.js', name: 'Vue', formats: ['iife']},
    minify: 'oxc'
  }
});
const runtime = bundle.output[0].code;
writeFileSync('assets/js/vue.runtime.js', `/*!\n${license}\n*/\n${runtime}`);
