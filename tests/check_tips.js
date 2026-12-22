// コツと問題づくりの点検: node tests/check_tips.js [ファイル名だけ点検したい時はそのファイル名]
// data/ の tips*.js を index.html と同じ順で読み、全部の gen(d) を d=1,2,3 で何度も動かして形を調べる
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="(data\/tips[^"]*\.js)"><\/script>/g)].map(m => m[1]);
const extra = process.env.ONLY_LISTED ? [] : fs.readdirSync(path.join(root, 'data')).filter(f => /^tips.*\.js$/.test(f)).map(f => 'data/' + f).filter(f => !files.includes(f));
const win = {};
const ctx = vm.createContext({ window: win, Math, console });
const errs = [];
const bad = m => errs.push(m);
for (const f of files.concat(extra)) {
  try { vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f }); }
  catch (e) { bad(`${f} を読みこめない: ${e.message}`); }
}
if (extra.length) console.log('index.html にまだ書かれていないファイルも点検: ' + extra.join(', '));
const only = process.argv[2];
const T = win.TIPS || [], cats = new Set((win.CATS || []).map(c => c.id));
const ids = new Set(), titles = new Set();
const RUNS = 300;
let checked = 0;
for (const t of T) {
  const where = `[${t.id}]`;
  if (ids.has(t.id)) bad(`${where} id が重なっている`); ids.add(t.id);
  if (titles.has(t.t)) bad(`${where} 見出し(t)が重なっている: ${t.t}`); titles.add(t.t);
  if (!cats.has(t.cat)) bad(`${where} cat が分類にない: ${t.cat}`);
  for (const key of ['t', 'rule', 'use']) if (typeof t[key] !== 'string' || !t[key].trim()) bad(`${where} ${key} がない`);
  if (!Array.isArray(t.ex) || !t.ex.length) bad(`${where} ex(例)がない`);
  if (typeof t.gen !== 'function') { bad(`${where} gen がない`); continue; }
  if (only && !(t.__file || '').includes(only) && !t.id.startsWith(only)) continue;
  checked++;
  for (const d of [1, 2, 3]) {
    const seen = new Set();
    for (let i = 0; i < RUNS; i++) {
      let p;
      try { p = t.gen(d); } catch (e) { bad(`${where} d=${d} でエラー: ${e.message}`); break; }
      const txt = JSON.stringify(p, (k, v) => typeof v === 'number' && !Number.isFinite(v) ? 'NaN!' : v);
      if (!p || typeof p.q !== 'string' || !p.q.trim()) { bad(`${where} d=${d} 問題文(q)がない`); break; }
      if (/undefined|NaN|null|Infinity|\[object/.test(txt)) { bad(`${where} d=${d} おかしな文字: ${txt.slice(0, 160)}`); break; }
      if (typeof p.ex !== 'string' || !p.ex.trim()) { bad(`${where} d=${d} 解き方(ex)がない`); break; }
      seen.add(p.q + '|' + (p.ch || []).join('|'));
      if (Array.isArray(p.ch)) {
        if (p.ch.length < 2 || !Number.isInteger(p.a) || p.a < 0 || p.a >= p.ch.length) { bad(`${where} d=${d} 選択肢と正解の番号が合わない`); break; }
        if (new Set(p.ch).size !== p.ch.length) { bad(`${where} d=${d} 同じ選択肢がある: ${p.ch.join(' / ')}`); break; }
      } else {
        if (typeof p.a !== 'number' || !Number.isFinite(p.a)) { bad(`${where} d=${d} 答え(a)が数でない`); break; }
        if (p.tol != null && (!(p.tol >= 0) || !Number.isFinite(p.tol))) { bad(`${where} d=${d} tol がおかしい`); break; }
        if (p.a < 0 && !/マイナス|赤字|損|−|-/.test(p.q + p.ex)) { bad(`${where} d=${d} 答えがマイナス: ${p.q}`); break; }
      }
    }
    if (seen.size < 2) bad(`${where} d=${d} 問題の種類が少なすぎる(${RUNS}回で${seen.size}通り)`);
  }
}
console.log(`コツ ${T.length}個 / 動かして点検 ${checked}個`);
if (errs.length) { console.log('FAIL ' + errs.length + '件'); errs.slice(0, 50).forEach(e => console.log(' - ' + e)); process.exit(1); }
console.log('PASS');
