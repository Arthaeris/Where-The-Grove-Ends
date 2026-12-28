// widget-source.js -> widget.js: comments and needless spaces go, names become short, words that repeat are kept once.
// Run (needs the npm package typescript): node tools/build.mjs widget-source.js widget.js
import fs from "fs"; import { createRequire } from "module"; import { execSync } from "child_process";
const need = createRequire(import.meta.url); let ts; try { ts = need("typescript"); } catch { ts = need(execSync("npm root -g").toString().trim() + "/typescript"); }
const [,, from, to] = process.argv, src = fs.readFileSync(from, "utf8"), head = src.slice(0, src.indexOf("*/") + 2);
// 1. short names
const file = "a.js", text = src, host = { getCompilationSettings: () => ({ allowJs: true, noLib: true, target: 99 }), getScriptFileNames: () => [file], getScriptVersion: () => "1", getScriptSnapshot: f => (f === file ? ts.ScriptSnapshot.fromString(text) : undefined), getCurrentDirectory: () => "", getDefaultLibFileName: () => "", fileExists: f => f === file, readFile: () => text };
const service = ts.createLanguageService(host), root = service.getProgram().getSourceFile(file), used = new Set(src.match(/[A-Za-z_$][\w$]*/g)), edits = [], names = (function* () { const A = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ", B = A + "0123456789"; for (const a of A) for (const b of B) if (!used.has(a + b)) yield a + b; })();
const bind = n => (ts.isIdentifier(n) ? [n] : n.elements ? n.elements.flatMap(e => (e.name ? bind(e.name) : [])) : []);
(function walk(n, deep) {
  const inner = deep || ts.isFunctionLike(n);
  if ((ts.isVariableDeclaration(n) || ts.isFunctionDeclaration(n)) && n.name) bind(n.name).forEach(shorten);
  if (ts.isParameter(n)) bind(n.name).forEach(shorten);
  ts.forEachChild(n, c => walk(c, inner));
})(root, false);
function shorten(id) { if (id.text.length < 3 || id.text === "RESTORE") return; const name = names.next().value; for (const l of service.findRenameLocations(file, id.getStart(), false, false, true) ?? []) edits.push([l.textSpan.start, l.textSpan.length, (l.prefixText ?? "") + name + (l.suffixText ?? "")]); }
let out = src; const done = new Set; for (const [at, n, x] of edits.sort((a, b) => b[0] - a[0])) { if (done.has(at)) continue; done.add(at); out = out.slice(0, at) + x + out.slice(at + n); }
// 2. words and functions that repeat
const scan = (code, on) => { const S = ts.createScanner(99, false, 0, code), l = []; let k, last = 0; while ((k = S.scan()) !== 1) { if (k === 44 && ![9, 10, 11, 14, 80, 22, 24, 110].includes(last)) k = S.reScanSlashToken(); if (k === 2 || k === 3 || k === 5 || k === 4) { on(l, k, S.getTokenText(), last); continue; } on(l, k, S.getTokenText(), last); last = k; } return l; };
const tokens = scan(out, (l, k, x) => { if (k === 2 || k === 3) return; if (k === 4) { l.push([4, "\n"]); return; } if (k === 5) { l.push([5, " "]); return; } l.push([k, x]); });
const seen = {}; tokens.forEach(([k, x], i) => { if (k === 11) (seen[x] ??= []).push(i); });
const consts = []; let c = 0; for (const [x, at] of Object.entries(seen)) { const l = at.filter(i => !/^\s*$/.test(x) && tokens.slice(i + 1).find(t => t[0] > 5)?.[1] !== ":" || tokens.slice(0, i).reverse().find(t => t[0] > 5)?.[1] === "?"); if (l.length * (x.length - 3) > x.length + 5) { const n = "$" + (c++).toString(36); consts.push(n + "=" + x); l.forEach(i => { tokens[i] = [80, n]; }); } }
let code = tokens.map(t => t[1]).join("");
for (const [a, b] of [["Math.max", "_M"], ["Math.min", "_m"], ["Math.round", "_r"], ["Math.ceil", "_C"], ["Math.floor", "_f"], ["Math.random", "_R"], ["Object.keys", "_K"], ["Object.entries", "_E"], ["Object.fromEntries", "_F"]]) if (b) { code = code.replaceAll(a, b); consts.push(b + "=" + a); }
// 3. spaces
let o = ""; const W = /[\w$]/; for (const [k, x] of scan(code, (l, k, x) => { if (k !== 2 && k !== 3) l.push([k, x]); })) { if (k === 5 || k === 4) { if (!o.endsWith(" ") && !o.endsWith("\n")) o += k === 4 ? "\n" : " "; continue; } const p = o.at(-1), q = o.at(-2); if (p === " " && !((W.test(q) && W.test(x[0])) || (q === "+" && x[0] === "+") || (q === "-" && x[0] === "-"))) o = o.slice(0, -1); o += x; }
o = head + "\nconst " + consts.join(",") + ";\n" + o.replace(/\n+/g, "\n").replace(/([,{(;])\n/g, "$1").replace(/\n(?=[}\]),:?.])/g, "").replace(/;}/g, "}").trim() + "\n";
fs.writeFileSync(to, o); console.log(from, Buffer.byteLength(src), "->", to, Buffer.byteLength(o), "bytes, free", 65536 - Buffer.byteLength(o));
