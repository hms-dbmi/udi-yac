/**
 * Guards the library stylesheet against leaking into a host app.
 *
 * udi-chronicle renders inside other apps (udi-yac first), so every rule must be
 * scoped to the component root, `.udi-chronicle`. A bare `header`, `h1`, `*`,
 * `body` or `:root` rule restyles the host page. Only `@font-face` may sit at
 * the top level unscoped.
 *
 * Run after `pnpm build:lib`: node test/no-global-css-leaks.mjs
 */
import { readFileSync } from 'node:fs';

const file = new URL('../dist/udi-chronicle.css', import.meta.url);
let css;
try {
  css = readFileSync(file, 'utf8');
} catch {
  console.error(`missing ${file.pathname}; run \`pnpm build:lib\` first`);
  process.exit(1);
}

const failures = [];

/** Walk the top-level blocks of `text`, recursing into conditional group rules. */
function check(text) {
  text = text.replace(/\/\*[\s\S]*?\*\//g, '');
  let i = 0;
  while (i < text.length) {
    const open = text.indexOf('{', i);
    if (open === -1) break;
    let depth = 1;
    let j = open + 1;
    while (depth && j < text.length) depth += { '{': 1, '}': -1 }[text[j++]] ?? 0;
    const prelude = text
      .slice(i, open)
      .replace(/^[\s;]*(@(charset|import|layer)[^;]*;\s*)*/, '')
      .trim();
    const body = text.slice(open + 1, j - 1);
    if (/^@(media|supports|layer|container)\b/.test(prelude)) check(body);
    else if (!/^@font-face\b/.test(prelude)) {
      for (const sel of prelude.split(',').map((s) => s.trim()))
        if (!sel.startsWith('.udi-chronicle')) failures.push(sel);
    }
    i = j;
  }
}

check(css);

if (!/@font-face/.test(css)) failures.push('(no @font-face: the sketch fonts are not bundled)');
if (/url\(\s*["']?\/assets\//.test(css))
  failures.push('(absolute /assets/ url: fonts not inlined)');

if (failures.length) {
  console.error('udi-chronicle.css leaks outside .udi-chronicle:');
  for (const f of [...new Set(failures)]) console.error(`  ${f}`);
  process.exit(1);
}
console.log('udi-chronicle.css: every rule is scoped to .udi-chronicle');
