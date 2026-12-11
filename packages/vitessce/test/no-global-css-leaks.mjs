/**
 * Guards the library stylesheet against leaking into a host app.
 *
 * udi-vitessce renders inside other apps (udi-yac first), so every rule must be
 * scoped to the component root, `.udi-vitessce`. A bare `header`, `button`,
 * `*` or `:root` rule restyles the host page.
 *
 * Run after `pnpm build:lib`: node test/no-global-css-leaks.mjs
 */
import { readFileSync } from 'node:fs';

const file = new URL('../dist/udi-vitessce.css', import.meta.url);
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
    else {
      for (const sel of prelude.split(',').map((s) => s.trim()))
        if (!sel.startsWith('.udi-vitessce')) failures.push(sel);
    }
    i = j;
  }
}

check(css);

if (failures.length) {
  console.error('udi-vitessce.css leaks outside .udi-vitessce:');
  for (const f of [...new Set(failures)]) console.error(`  ${f}`);
  process.exit(1);
}
console.log('udi-vitessce.css: every rule is scoped to .udi-vitessce');
