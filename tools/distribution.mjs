import { readFileSync } from 'node:fs';
import { dirname, posix, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { minify } from 'terser';

// Los eventos de las plantillas llaman a funciones globales por su nombre.
// Cada grupo conserva el orden de sus scripts y el ámbito clásico de file://.
export function distribution() {
  const assets = new Map();
  return {
    name: 'quibbol-distribution',
    apply: 'build',
    buildStart() { assets.clear(); },
    transformIndexHtml: {
      order: 'pre',
      async handler(html, {filename, path}) {
        const page = html.match(/data-page="([\w-]+)"/)[1];
        const groups = new Map();
        const template = html.replace(/<script src="([^"]+)"[^>]*><\/script>/g, (_, src) => {
          const file = posix.basename(src);
          const name = ['storage.js','theme.js','radial-reveal.js','components.js'].includes(file)
            ? 'startup' : file === 'game-preference.js' ? 'game'
            : file === 'vue.runtime.js' ? 'vue'
            : file === 'selectors.js' ? 'selectors'
            : ['json-formats.js','import-conflict.js','actions.js'].includes(file) ? 'controls' : page;
          if (!groups.has(name)) groups.set(name, []);
          groups.get(name).push(readFileSync(resolve(dirname(filename), src), 'utf8'));
          return '';
        });
        const head = [], body = [];
        for (const name of ['startup','game','vue','controls',page]) {
          if (!groups.has(name)) continue;
          const source = groups.get(name).join('\n;\n');
          const code = name === 'vue' ? source + '\n;' + (await minify(groups.get('selectors'))).code : (await minify(source, {
            module: false, toplevel: false, compress: {directives:false},
            mangle: {toplevel:false}, format: {comments:/^!/}
          })).code;
          const hash = createHash('sha256').update(code).digest('hex').slice(0,12);
          const output = `assets/${name}-${hash}.js`;
          assets.set(output, code);
          const url = posix.relative(posix.dirname(path), '/' + output);
          const data = name === 'startup' ? ` data-page="${page}"` : '';
          const target = name === 'startup' || name === 'game' ? head : body;
          target.push(`<script src="${url}"${data} vite-ignore></script>`);
        }
        return template.replace(/\n(?:[ \t]*\n)+/g, '\n').replace('</head>', head.join('\n') + '\n</head>')
          .replace('</body>', body.join('\n') + '\n</body>');
      }
    },
    generateBundle() {
      for (const [fileName, source] of assets) this.emitFile({type:'asset', fileName, source});
      this.emitFile({type:'asset', fileName:'.nojekyll', source:''});
    }
  };
}
