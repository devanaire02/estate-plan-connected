/* Joins the source files into one page that opens with a double-click. */
import { readFileSync as rd, writeFileSync } from 'fs'; import { dirname, join, resolve } from 'path'; import { fileURLToPath } from 'url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), seen = new Map(), out = []; let n = 0;
function load(f) {
  if (seen.has(f)) return seen.get(f); const id = '$m' + n++; seen.set(f, id); let s = rd(f, 'utf8'); const names = new Set();
  s = s.replace(/^import\s+([^;]*?)\s+from\s+'([^']+)';?|;\s*import\s+([^;]*?)\s+from\s+'([^']+)'/gm, m => m);
  const imp = /import\s+([\w$*{},\s]+?)\s+from\s+'([^']+)';?/g; let head = '';
  s = s.replace(imp, (_, what, from) => { const d = load(resolve(dirname(f), from)); const star = what.match(/^\*\s+as\s+(\w+)/); if (star) { head += `const ${star[1]}=${d};`; return ''; }
    const def = what.match(/^(\w+)/), br = what.match(/\{([^}]*)\}/); if (def) head += `const ${def[1]}=${d}.default;`; if (br) head += `const {${br[1].replace(/\s+as\s+/g, ':')}}=${d};`; return ''; });
  s = s.replace(/export\s+default\s+/, '$x.default=').replace(/export\s+(const|let|function)\s+([\w$]+)/g, (_, k, v) => { names.add(v); return `${k} ${v}`; });
  out.push(`/* ${f.slice(root.length + 1)} */\nconst ${id}=(()=>{const $x={};${head}\n${s}\n${[...names].map(v => `$x.${v}=${v};`).join('')}return $x})();`); return id;
}
load(join(root, 'js/app.js'));
const page = rd(join(root, 'index.html'), 'utf8').replace('<link rel="stylesheet" href="css/fonts.css">', () => `<style>\n${rd(join(root, 'css/fonts.css'), 'utf8')}</style>`).replace('<link rel="stylesheet" href="css/site.css">', () => `<style>\n${rd(join(root, 'css/site.css'), 'utf8')}</style>`).replace('<script type="module" src="js/app.js"></script>', () => `<script>\n${out.join('\n').replace(/<\/script/g, '<\\/script')}\n</script>`);
const to = join(root, 'Estate Plan Connected v2.html'); writeFileSync(to, page); console.log(to, Math.round(page.length / 1024) + ' KB');
