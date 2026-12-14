// Append-only puzzle bank builder. Existing puzzles are never changed or renumbered:
// each keeps its global id and its per-level number (n). New puzzles are added after them.
// Edit TARGET to grow a level, then run: node build.js
const fs = require('fs'), L = require('./logic.js');
const FILE = __dirname + '/puzzles.json';
const TARGET = [150, 200, 300, 300, 300, 200, 150]; // Beginner .. Extreme
const LEVELS = [{clues: 45, rank: 1}, {clues: 36, rank: 1}, {clues: 28, rank: 1}, {rank: 2}, {rank: 3}, {rank: 4}, {rank: 5}];

const bank = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : [];
// give older entries their per-level number, in id order (Hard #1 = the first Hard puzzle ever made)
const count = Array(7).fill(0);
for (const x of [...bank].sort((a, b) => a.id - b.id)) { count[x.level - 1]++; if (x.n == null) x.n = count[x.level - 1] }
const maxN = lv => Math.max(0, ...bank.filter(x => x.level === lv + 1).map(x => x.n));
const seenP = new Set(bank.map(x => x.p)), seenS = new Set(bank.map(x => L.solve([...x.p].map(Number), 1).sol.join('')));
const fresh = LEVELS.map(() => []), need = TARGET.map((t, i) => Math.max(0, t - count[i]));
function add(lv, p, sol) {
  const ps = p.join(''), ss = sol.join('');
  if (fresh[lv].length >= need[lv] || seenP.has(ps) || seenS.has(ss)) return;
  seenP.add(ps); seenS.add(ss); fresh[lv].push({p: ps, k: p.filter(Boolean).length, s: L.grade(p).steps});
}
const t0 = Date.now();
for (let lv = 0; lv < 3; lv++) while (fresh[lv].length < need[lv]) {
  const sol = L.solve(Array(81).fill(0), 1, true).sol, p = sol.slice(); let k = 81;
  for (const i of L.shuffle([...Array(81).keys()])) { if (k <= LEVELS[lv].clues) break; const v = p[i]; p[i] = 0; if (L.grade(p).rank === 1) k--; else p[i] = v }
  if (k <= LEVELS[lv].clues + 1) add(lv, p, sol);
}
while ([3, 4, 5, 6].some(lv => fresh[lv].length < need[lv])) {
  const sol = L.solve(Array(81).fill(0), 1, true).sol, p = sol.slice();
  for (const i of L.shuffle([...Array(81).keys()])) { const v = p[i]; p[i] = 0; if (L.solve(p, 2).n !== 1) p[i] = v }
  const r = L.grade(p).rank; if (r >= 2) add(Math.min(r, 5) + 1, p, sol); // ranks 5 and 6 both count as Extreme
}
// append: new global ids after the last one, new level numbers after each level's last one
let id = Math.max(0, ...bank.map(x => x.id));
fresh.forEach((f, lv) => { let n = maxN(lv); f.sort((a, b) => b.k - a.k || a.s - b.s); for (const x of f) bank.push({id: ++id, level: lv + 1, n: ++n, clues: x.k, p: x.p}) });
bank.sort((a, b) => a.id - b.id);
for (const x of bank) if (L.solve([...x.p].map(Number), 2).n !== 1) throw new Error('not unique: ' + x.id);
fs.writeFileSync(FILE, '[\n' + bank.map(x => JSON.stringify({id: x.id, level: x.level, n: x.n, clues: x.clues, p: x.p})).join(',\n') + '\n]\n');
console.log(`added ${fresh.flat().length} in ${Date.now() - t0} ms; per level:`, TARGET.map((_, i) => bank.filter(x => x.level === i + 1).length).join(' '), '; total', bank.length);
