// Writes into ../sw.js which files the adventure needs without internet. RUN THIS BEFORE EVERY PUSH: node adventure/offline.mjs
// (with --check it only says whether the list is right). Without it, players who have the game on their phone never get the new version.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../', import.meta.url)), out = {}, print = f => createHash('sha256').update(readFileSync(ROOT + f)).digest('hex').slice(0, 12);
const walk = (d, no = /^$/) => readdirSync(ROOT + d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).flatMap(x => { const p = `${d}/${x.name}`; return no.test(p) || x.name.startsWith('.') ? [] : x.isDirectory() ? walk(p, no) : [p]; });
const files = [...walk('adventure', /adventure\/(img\/icon\/(512|mask)|sketch|test|offline\.mjs|.*\.md$)/), ...walk('game/creatures', /creatures\/preview|\.md$/), ...walk('game/data'), ...walk('game/js/rules'), 'game/js/icons.js']; for (const f of files) out[f] = print(f);
const sw = ROOT + 'sw.js', s = readFileSync(sw, 'utf8'), t = s.replace(/^const FILES = .*;$/m, () => `const FILES = ${JSON.stringify(out)};`);
if (process.argv.includes('--check')) { if (s !== t) { console.error('sw.js is out of date. Run: node adventure/offline.mjs'); process.exit(1); } console.log('sw.js is right'); } else { if (s !== t) writeFileSync(sw, t); console.log(`${files.length} files, ${(files.reduce((n, f) => n + readFileSync(ROOT + f).length, 0) / 1e6).toFixed(1)} MB${s === t ? ', nothing new' : ''}`); }
