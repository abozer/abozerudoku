/* abozerudoku: Sudoku logic shared by the page and the build script.
   Rows are A–I, columns 1–9: cell 0 is A1, cell 80 is I9. */
(function (root) {
const R = i => i / 9 | 0, C = i => i % 9, BX = i => (R(i) / 3 | 0) * 3 + (C(i) / 3 | 0);
const RN = 'ABCDEFGHI';
const nm = i => RN[R(i)] + (C(i) + 1);
const POP = Array.from({length: 512}, (_, m) => { let c = 0; while (m) { m &= m - 1; c++ } return c });
const digitsOf = m => { const a = []; for (let d = 0; d < 9; d++) if (m >> d & 1) a.push(d + 1); return a };
const listOr = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' or ' + a[a.length - 1];
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

// 27 units: rows 0–8, columns 9–17, boxes 18–26
const UN = [];
for (let k = 0; k < 9; k++) UN.push({t: 'row', k, c: [...Array(9)].map((_, j) => k * 9 + j)});
for (let k = 0; k < 9; k++) UN.push({t: 'column', k, c: [...Array(9)].map((_, j) => j * 9 + k)});
for (let k = 0; k < 9; k++) UN.push({t: 'box', k, c: [...Array(9)].map((_, j) => ((k / 3 | 0) * 3 + (j / 3 | 0)) * 9 + (k % 3) * 3 + j % 3)});
const uname = u => u.t === 'row' ? 'row ' + RN[u.k] : u.t === 'column' ? 'column ' + (u.k + 1) : 'the box ' + nm(u.c[0]) + '–' + nm(u.c[8]);
const UOF = [...Array(81)].map((_, i) => [R(i), 9 + C(i), 18 + BX(i)]);
const PEERS = [...Array(81)].map((_, i) => [...Array(81).keys()].filter(j => j !== i && (R(j) === R(i) || C(j) === C(i) || BX(j) === BX(i))));
const sees = (a, b) => a !== b && (R(a) === R(b) || C(a) === C(b) || BX(a) === BX(b));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]] } return a };
function combos(a, k) { const out = []; (function f(s, acc) { if (acc.length === k) return out.push(acc.slice()); for (let i = s; i < a.length; i++) { acc.push(a[i]); f(i + 1, acc); acc.pop() } })(0, []); return out }

// Backtracking solver: counts solutions up to `limit`
function solve(src, limit = 2, rand = false) {
  const g = src.slice(), r = Array(9).fill(0), c = Array(9).fill(0), b = Array(9).fill(0);
  for (let i = 0; i < 81; i++) if (g[i]) { const m = 1 << (g[i] - 1); if ((r[R(i)] | c[C(i)] | b[BX(i)]) & m) return {n: 0}; r[R(i)] |= m; c[C(i)] |= m; b[BX(i)] |= m }
  let n = 0, sol = null;
  (function rec() {
    let best = -1, bc = 10, bm = 0;
    for (let i = 0; i < 81; i++) if (!g[i]) { const m = ~(r[R(i)] | c[C(i)] | b[BX(i)]) & 511, k = POP[m]; if (k < bc) { bc = k; best = i; bm = m; if (k < 2) break } }
    if (best < 0) { n++; if (!sol) sol = g.slice(); return }
    if (!bc) return;
    const ds = digitsOf(bm); if (rand) shuffle(ds);
    const ri = R(best), ci = C(best), bi = BX(best);
    for (const d of ds) { const m = 1 << (d - 1); g[best] = d; r[ri] |= m; c[ci] |= m; b[bi] |= m; rec(); r[ri] ^= m; c[ci] ^= m; b[bi] ^= m; g[best] = 0; if (n >= limit) return }
  })();
  return {n, sol};
}

function candidates(g) {
  return g.map((v, i) => { if (v) return 0; let m = 511; for (const p of PEERS[i]) if (g[p]) m &= ~(1 << (g[p] - 1)); return m });
}

/* Find the simplest next step. Ranks: 1 singles, 2 locked candidates,
   3 pairs/triples, 4 X-wing / Y-wing. Returns null when stuck. */
function findStep(g, cand) {
  const has = (u, d) => u.c.some(i => g[i] === d);
  const where = (u, d) => u.c.filter(i => cand[i] >> (d - 1) & 1);
  // hidden single in a box, then naked single, then hidden single in a row/column
  for (const u of UN.slice(18)) for (let d = 1; d <= 9; d++) { const w = where(u, d); if (w.length === 1 && !has(u, d)) return {type: 'hidden', rank: 1, u, d, i: w[0]} }
  for (let i = 0; i < 81; i++) if (!g[i] && POP[cand[i]] === 1) return {type: 'naked', rank: 1, i, d: digitsOf(cand[i])[0]};
  for (const u of UN.slice(0, 18)) for (let d = 1; d <= 9; d++) { const w = where(u, d); if (w.length === 1 && !has(u, d)) return {type: 'hidden', rank: 1, u, d, i: w[0]} }
  for (let i = 0; i < 81; i++) if (!g[i] && !cand[i]) return null; // broken grid
  const el = (cells, d) => cells.filter(i => cand[i] >> (d - 1) & 1).map(i => [i, d]);
  // locked candidates: pointing (box → line) and claiming (line → box)
  for (const u of UN.slice(18)) for (let d = 1; d <= 9; d++) {
    const w = where(u, d); if (w.length < 2) continue;
    for (const [f, t] of [[R, 0], [C, 9]]) if (w.every(i => f(i) === f(w[0]))) {
      const line = UN[t + f(w[0])], e = el(line.c.filter(i => !w.includes(i)), d);
      if (e.length) return {type: 'pointing', rank: 2, d, u, line, prem: w, elim: e};
    }
  }
  for (const u of UN.slice(0, 18)) for (let d = 1; d <= 9; d++) {
    const w = where(u, d); if (w.length < 2 || !w.every(i => BX(i) === BX(w[0]))) continue;
    const box = UN[18 + BX(w[0])], e = el(box.c.filter(i => !w.includes(i)), d);
    if (e.length) return {type: 'claiming', rank: 2, d, u, box, prem: w, elim: e};
  }
  // naked pairs/triples, hidden pairs/triples
  for (const k of [2, 3]) {
    for (const u of UN) {
      const open = u.c.filter(i => !g[i]);
      for (const set of combos(open.filter(i => POP[cand[i]] <= k), k)) {
        const m = set.reduce((a, i) => a | cand[i], 0); if (POP[m] !== k) continue;
        const e = []; for (const i of open) if (!set.includes(i)) for (const d of digitsOf(cand[i] & m)) e.push([i, d]);
        if (e.length) return {type: 'nakedset', rank: 3, u, prem: set, ds: digitsOf(m), elim: e};
      }
      const free = []; for (let d = 1; d <= 9; d++) { const w = where(u, d); if (w.length >= 2 && w.length <= k && !has(u, d)) free.push(d) }
      for (const ds of combos(free, k)) {
        const cells = [...new Set(ds.flatMap(d => where(u, d)))]; if (cells.length !== k) continue;
        const m = ds.reduce((a, d) => a | 1 << (d - 1), 0), e = [];
        for (const i of cells) for (const d of digitsOf(cand[i] & ~m)) e.push([i, d]);
        if (e.length) return {type: 'hiddenset', rank: 3, u, prem: cells, ds, elim: e};
      }
    }
  }
  // X-wing
  for (let d = 1; d <= 9; d++) for (const [base, cross, f] of [[0, 9, C], [9, 0, R]]) {
    const lines = UN.slice(base, base + 9).map(u => where(u, d)).map((w, k) => ({k, w})).filter(x => x.w.length === 2);
    for (const [a, b] of combos(lines, 2)) {
      if (f(a.w[0]) !== f(b.w[0]) || f(a.w[1]) !== f(b.w[1])) continue;
      const prem = [...a.w, ...b.w], e = [];
      for (const x of [f(a.w[0]), f(a.w[1])]) e.push(...el(UN[cross + x].c.filter(i => !prem.includes(i)), d));
      if (e.length) return {type: 'xwing', rank: 4, d, lines: [UN[base + a.k], UN[base + b.k]], cross: [UN[cross + f(a.w[0])], UN[cross + f(a.w[1])]], prem, elim: e};
    }
  }
  // Y-wing
  const bi = []; for (let i = 0; i < 81; i++) if (POP[cand[i]] === 2) bi.push(i);
  for (const p of bi) {
    const [a, b] = digitsOf(cand[p]), ws = bi.filter(w => sees(p, w) && POP[cand[w] & cand[p]] === 1);
    for (const [w1, w2] of combos(ws, 2)) {
      if ((cand[w1] & cand[p]) === (cand[w2] & cand[p])) continue;
      const c1 = cand[w1] & ~cand[p], c2 = cand[w2] & ~cand[p];
      if (c1 !== c2 || POP[c1] !== 1) continue;
      const z = digitsOf(c1)[0], e = [];
      for (let i = 0; i < 81; i++) if (i !== p && i !== w1 && i !== w2 && sees(i, w1) && sees(i, w2) && cand[i] & c1) e.push([i, z]);
      if (e.length) return {type: 'ywing', rank: 4, p, w1, w2, a1: digitsOf(cand[w1] & cand[p])[0], a2: digitsOf(cand[w2] & cand[p])[0], z, ds: [a, b, z], prem: [p, w1, w2], elim: e};
    }
  }
  // ---- rank 5: Extreme techniques ----
  // XYZ-wing: pivot {x,y,z}, wings {x,z} and {y,z} that see it
  for (let p = 0; p < 81; p++) {
    if (POP[cand[p]] !== 3) continue;
    const ws = bi.filter(w => sees(p, w) && (cand[w] & ~cand[p]) === 0);
    for (const [w1, w2] of combos(ws, 2)) {
      if (cand[w1] === cand[w2] || (cand[w1] | cand[w2]) !== cand[p]) continue;
      const zm = cand[w1] & cand[w2]; if (POP[zm] !== 1) continue;
      const z = digitsOf(zm)[0], e = [];
      for (let i = 0; i < 81; i++) if (i !== p && i !== w1 && i !== w2 && sees(i, p) && sees(i, w1) && sees(i, w2) && cand[i] & zm) e.push([i, z]);
      if (e.length) return {type: 'xyzwing', rank: 5, p, w1, w2, z, ds: digitsOf(cand[p]), prem: [p, w1, w2], elim: e};
    }
  }
  // Swordfish: three lines where d fits in only 2-3 spots, all inside the same three crossing lines
  for (let d = 1; d <= 9; d++) for (const [base, cross, f] of [[0, 9, C], [9, 0, R]]) {
    const lines = UN.slice(base, base + 9).map((u, k) => ({k, w: has(u, d) ? [] : where(u, d)})).filter(x => x.w.length >= 2 && x.w.length <= 3);
    for (const trio of combos(lines, 3)) {
      const xs = [...new Set(trio.flatMap(t => t.w.map(f)))]; if (xs.length !== 3) continue;
      const prem = trio.flatMap(t => t.w), e = [];
      for (const x of xs) e.push(...el(UN[cross + x].c.filter(i => !prem.includes(i)), d));
      if (e.length) return {type: 'swordfish', rank: 5, d, lines: trio.map(t => UN[base + t.k]), cross: xs.sort((a, b) => a - b).map(x => UN[cross + x]), prem, elim: e};
    }
  }
  // Simple colouring: follow d through units where it has exactly two spots
  for (let d = 1; d <= 9; d++) {
    const adj = new Map();
    for (const u of UN) { if (has(u, d)) continue; const w = where(u, d); if (w.length !== 2) continue;
      for (const [a, b] of [w, [w[1], w[0]]]) { if (!adj.has(a)) adj.set(a, new Set()); adj.get(a).add(b) } }
    const seen = new Set();
    for (const start of adj.keys()) {
      if (seen.has(start)) continue;
      const col = new Map([[start, 0]]), q = [start]; seen.add(start);
      while (q.length) { const c = q.shift(); for (const n of adj.get(c)) if (!col.has(n)) { col.set(n, 1 - col.get(c)); seen.add(n); q.push(n) } }
      if (col.size < 4) continue;
      const groups = [[], []]; for (const [c, k] of col) groups[k].push(c);
      for (const k of [0, 1]) for (const [a, b] of combos(groups[k], 2)) if (sees(a, b))
        return {type: 'coloring', rank: 5, rule: 'wrap', d, groups, bad: k, pair: [a, b], prem: [...col.keys()], elim: groups[k].map(i => [i, d])};
      const e = [];
      for (let i = 0; i < 81; i++) if (!col.has(i) && cand[i] >> (d - 1) & 1 && groups[0].some(a => sees(i, a)) && groups[1].some(b => sees(i, b))) e.push([i, d]);
      if (e.length) return {type: 'coloring', rank: 5, rule: 'trap', d, groups, prem: [...col.keys()], elim: e};
    }
  }
  // Unique rectangle type 1: three corners hold only {a,b}; the fourth can't be a or b
  for (const [r1, r2] of combos([0, 1, 2, 3, 4, 5, 6, 7, 8], 2)) for (const [c1, c2] of combos([0, 1, 2, 3, 4, 5, 6, 7, 8], 2)) {
    const q = [r1 * 9 + c1, r1 * 9 + c2, r2 * 9 + c1, r2 * 9 + c2];
    if (q.some(i => g[i]) || new Set(q.map(BX)).size !== 2) continue;
    const pairs = q.filter(i => POP[cand[i]] === 2); if (pairs.length !== 3) continue;
    const m = cand[pairs[0]]; if (!pairs.every(i => cand[i] === m)) continue;
    const t = q.find(i => !pairs.includes(i)); if ((cand[t] & m) !== m) continue;
    return {type: 'ur', rank: 5, corners: q, t, ds: digitsOf(m), prem: q, elim: digitsOf(m).map(d => [t, d])};
  }
  // XY-chain: two-option cells linked end to end; one of the two ends must be z
  for (const s0 of bi) for (const z of digitsOf(cand[s0])) {
    const first = digitsOf(cand[s0] & ~(1 << (z - 1)))[0];
    const found = (function dfs(path, out) {
      const last = path[path.length - 1];
      for (const n of bi) {
        if (path.includes(n) || !sees(last, n) || !(cand[n] >> (out - 1) & 1)) continue;
        const nxt = digitsOf(cand[n] & ~(1 << (out - 1)))[0], chain = [...path, n];
        if (nxt === z && chain.length >= 4) {
          const e = []; for (let i = 0; i < 81; i++) if (!chain.includes(i) && cand[i] >> (z - 1) & 1 && sees(i, s0) && sees(i, n)) e.push([i, z]);
          if (e.length) return {chain, e};
        }
        if (chain.length < 8) { const f = dfs(chain, nxt); if (f) return f }
      }
      return null;
    })([s0], first);
    if (found) return {type: 'xychain', rank: 5, z, chain: found.chain, pairs: found.chain.map(i => digitsOf(cand[i])), ds: [...new Set(found.chain.flatMap(i => digitsOf(cand[i])))], prem: found.chain, elim: found.e};
  }
  return null;
}

function place(g, cand, i, d) { g[i] = d; cand[i] = 0; for (const p of PEERS[i]) cand[p] &= ~(1 << (d - 1)) }

// Solve by logic only: returns the hardest rank needed (6 = logic gets stuck, needs trial and error)
function grade(p) {
  const g = p.slice(), cand = candidates(g); let max = 0, steps = 0;
  while (g.includes(0)) {
    const s = findStep(g, cand); if (!s) return {rank: 6, steps};
    steps++; max = Math.max(max, s.rank);
    if (s.elim) for (const [i, d] of s.elim) cand[i] &= ~(1 << (d - 1)); else place(g, cand, s.i, s.d);
  }
  return {rank: max, steps};
}

const NAMES = {pointing: 'pointing pair', claiming: 'box-line reduction', nakedset: 'naked', hiddenset: 'hidden', xwing: 'X-wing', ywing: 'Y-wing'};
const setName = s => (s.type === 'nakedset' ? 'naked ' : 'hidden ') + (s.prem.length === 2 ? 'pair' : 'triple');
const elimText = e => {
  const by = {}; for (const [i, d] of e) (by[d] = by[d] || []).push(nm(i));
  const same = {}; for (const d of Object.keys(by)) { const k = list(by[d]); (same[k] = same[k] || []).push(d) } // digits with the same cells read together
  return Object.entries(same).map(([cells, ds]) => `${list(ds)} from ${cells}`).join('; ');
};

// Explain an elimination step (long form)
function explainElim(s) {
  switch (s.type) {
    case 'pointing': return `In ${uname(s.u)}, ${s.d} can only go in ${list(s.prem.map(nm))}, which ${s.prem.length === 2 ? 'both' : 'all'} sit in ${uname(s.line)}. So ${s.d} can't go anywhere else in ${uname(s.line)}: remove ${elimText(s.elim)}.`;
    case 'claiming': return `In ${uname(s.u)}, ${s.d} can only go in ${list(s.prem.map(nm))}, which ${s.prem.length === 2 ? 'both' : 'all'} sit in ${uname(s.box)}. So ${s.d} can't go anywhere else in that box: remove ${elimText(s.elim)}.`;
    case 'nakedset': return `In ${uname(s.u)}, ${list(s.prem.map(nm))} can only hold ${list(s.ds)} between them (a ${setName(s)}). Those digits must go there, so remove ${elimText(s.elim)}.`;
    case 'hiddenset': return `In ${uname(s.u)}, ${list(s.ds)} only fit in ${list(s.prem.map(nm))} (a ${setName(s)}). Those cells must hold exactly those digits, so remove ${elimText(s.elim)}.`;
    case 'xwing': return `${s.d} has exactly two spots in ${uname(s.lines[0])} and in ${uname(s.lines[1])}: ${list(s.prem.map(nm))}, lined up in ${s.cross[0].t}s ${s.cross[0].t === 'row' ? RN[s.cross[0].k] : s.cross[0].k + 1} and ${s.cross[1].t === 'row' ? RN[s.cross[1].k] : s.cross[1].k + 1} (an X-wing). Whichever way it falls, those two ${s.cross[0].t}s get their ${s.d} from these cells, so remove ${elimText(s.elim)}.`;
    case 'ywing': return `${nm(s.p)} is either ${s.a1} or ${s.a2}. If it's ${s.a1}, ${nm(s.w1)} must be ${s.z}; if it's ${s.a2}, ${nm(s.w2)} must be ${s.z} (a Y-wing with ${nm(s.p)} as the pivot). Either way one of them is ${s.z}, so any cell that sees both can't be ${s.z}: remove ${elimText(s.elim)}.`;
    case 'xyzwing': return `${nm(s.p)} can be ${listOr(s.ds)}. ${nm(s.w1)} and ${nm(s.w2)} each hold ${s.z} and one of ${nm(s.p)}'s other digits. Whatever ${nm(s.p)} turns out to be, one of these three cells is ${s.z} (an XYZ-wing). A cell that sees all three can't be ${s.z}: remove ${elimText(s.elim)}.`;
    case 'swordfish': return `${s.d} has only two or three spots in each of ${list(s.lines.map(uname))}, and all of them fall in ${s.cross[0].t}s ${list(s.cross.map(u => u.t === 'row' ? RN[u.k] : u.k + 1))} (a Swordfish). Those three ${s.cross[0].t}s must get their ${s.d}s from these cells, so remove ${elimText(s.elim)}.`;
    case 'coloring': { const g0 = list(s.groups[0].map(nm)), g1 = list(s.groups[1].map(nm)), intro = `Follow ${s.d} through rows, columns and boxes where it has exactly two spots: if one spot is ${s.d}, the other isn't. That splits these cells into two groups, and exactly one group holds the ${s.d}s. Group 1: ${g0}. Group 2: ${g1}.`;
      return s.rule === 'wrap' ? `${intro} ${nm(s.pair[0])} and ${nm(s.pair[1])} are both in group ${s.bad + 1} and see each other, so group ${s.bad + 1} can't be the ${s.d}s (colouring): remove ${elimText(s.elim)}.`
        : `${intro} ${list(s.elim.map(([i]) => nm(i)))} ${s.elim.length > 1 ? 'each see' : 'sees'} a cell from both groups, so ${s.elim.length > 1 ? "they can't" : "it can't"} be ${s.d} (colouring): remove ${elimText(s.elim)}.` }
    case 'ur': return `${list(s.corners.map(nm))} form a rectangle across two boxes. ${list(s.corners.filter(i => i !== s.t).map(nm))} can only be ${s.ds[0]} or ${s.ds[1]}. If ${nm(s.t)} were also ${s.ds[0]} or ${s.ds[1]}, the two digits could swap places and the puzzle would have two solutions (a unique rectangle). It has only one, so remove ${elimText(s.elim)}.`;
    case 'xychain': { const steps = s.chain.map((i, k) => `${nm(i)} (${s.pairs[k].join(' or ')})`).join(' → '), a = s.chain[0], b = s.chain[s.chain.length - 1];
      return `Follow this chain of two-option cells, each seeing the next: ${steps}. If ${nm(a)} isn't ${s.z}, every link forces the next cell, and ${nm(b)} ends up ${s.z}. So ${nm(a)} or ${nm(b)} is ${s.z} (an XY-chain). Any cell that sees both ends can't be ${s.z}: remove ${elimText(s.elim)}.` }
  }
}
function shortElim(s) {
  switch (s.type) {
    case 'pointing': case 'claiming': return `Look at where ${s.d} can go in ${uname(s.u)}.`;
    case 'nakedset': case 'hiddenset': return `There's a ${setName(s)} in ${uname(s.u)}.`;
    case 'xwing': return `Look at where ${s.d} can go in ${uname(s.lines[0])} and ${uname(s.lines[1])}: there's an X-wing.`;
    case 'ywing': return `Look at the two-option cell ${nm(s.p)} and its neighbours: there's a Y-wing.`;
    case 'xyzwing': return `Look at the three-option cell ${nm(s.p)} and its neighbours: there's an XYZ-wing.`;
    case 'swordfish': return `Look at where ${s.d} can go in ${list(s.lines.map(uname))}: there's a Swordfish.`;
    case 'coloring': return `Follow the cells where ${s.d} has exactly two spots: colouring removes a ${s.d}.`;
    case 'ur': return `Look at the rectangle ${nm(s.corners[0])}–${nm(s.corners[3])}: a unique rectangle removes a digit.`;
    case 'xychain': return `Start at ${nm(s.chain[0])} and follow two-option cells: there's an XY-chain on ${s.z}.`;
  }
}

/* Two-tier hint for the current grid.
   cur: the player's grid (0 = empty), sol: the solution.
   Returns {short, long:[lines], target, d, focus:[cells], region:[cells]} */
function hint(cur, sol) {
  const wrong = cur.map((v, i) => v && v !== sol[i] ? i : -1).filter(i => i >= 0);
  if (wrong.length) {
    const i = wrong[0];
    return {kind: 'wrong', target: i, d: 0, focus: wrong, region: UN[R(i)].c,
      short: `One of your digits in row ${RN[R(i)]} is wrong.`,
      long: [`${nm(i)} holds ${cur[i]}, but that isn't its digit in the solution.` + (wrong.length > 1 ? ` ${wrong.length - 1} other cell${wrong.length > 2 ? 's are' : ' is'} wrong too: ${list(wrong.slice(1).map(nm))}.` : ''), 'Erase it and the hints can continue from a correct grid.']};
  }
  const g = cur.slice(), cand = candidates(g), steps = [], by = new Map(); // by: i*10+d -> step index
  for (let n = 0; n < 40; n++) {
    const s = findStep(g, cand);
    if (!s) break;
    if (s.elim) {
      steps.push(s);
      for (const [i, d] of s.elim) { if (!by.has(i * 10 + d)) by.set(i * 10 + d, steps.length - 1); cand[i] &= ~(1 << (d - 1)) }
      continue;
    }
    // placement found: keep only the earlier steps it depends on
    const need = new Set();
    const pull = (cells, ds) => { for (const i of cells) for (const d of ds) { const k = by.get(i * 10 + d); if (k != null && !need.has(k)) { need.add(k); const p = steps[k]; pull(p.prem, p.ds || [p.d]) } } };
    const unit = s.type === 'hidden' ? s.u : null;
    if (s.type === 'naked') pull([s.i], [1, 2, 3, 4, 5, 6, 7, 8, 9]); else pull(unit.c, [s.d]);
    const used = [...need].sort((a, b) => a - b), num = new Map(used.map((k, j) => [k, j + 1]));
    const lines = used.map(k => explainElim(steps[k]));
    const ref = (i, d) => { const k = by.get(i * 10 + d); return k != null && num.has(k) ? `ruled out in step ${num.get(k)}` : null };
    const why = (j, d) => {
      for (const [u, word] of [[UN[R(j)], 'row'], [UN[9 + C(j)], 'column'], [UN[18 + BX(j)], 'box']]) {
        if (unit && u === unit) continue;
        const x = u.c.find(c => g[c] === d); if (x != null) return `${word === 'box' ? 'its box' : word + ' ' + (word === 'row' ? RN[R(j)] : C(j) + 1)} has ${d} at ${nm(x)}`;
      }
      return ref(j, d) || 'ruled out';
    };
    let fin, short;
    if (s.type === 'hidden') {
      const others = s.u.c.filter(j => j !== s.i && !g[j]);
      fin = `In ${uname(s.u)}, where can ${s.d} go? ` + (others.length ? others.map(j => `${nm(j)}: no, ${why(j, s.d)}`).join('. ') + '. ' : '') + `Every other cell is filled, so ${s.d} goes in ${nm(s.i)}.`;
      short = `Look at where ${s.d} can go in ${uname(s.u)}.`;
    } else {
      const groups = [];
      const seen = new Set([s.d]);
      for (const [u, label] of [[UN[R(s.i)], `Row ${RN[R(s.i)]} has`], [UN[9 + C(s.i)], `column ${C(s.i) + 1} adds`], [UN[18 + BX(s.i)], `its box adds`]]) {
        const ds = [...new Set(u.c.map(c => g[c]).filter(v => v && !seen.has(v)))].sort(); ds.forEach(v => seen.add(v));
        if (ds.length) groups.push(`${label} ${list(ds)}`);
      }
      const rest = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(v => !seen.has(v));
      if (rest.length) groups.push(`${list(rest)} ${rest.length > 1 ? 'were' : 'was'} ${rest.map(v => ref(s.i, v)).filter(Boolean)[0] || 'ruled out above'}`);
      fin = `${nm(s.i)}: ${groups.join('; ')}. The only digit left is ${s.d}.`;
      short = `Look at row ${RN[R(s.i)]}: one cell there has only one possible digit.`;
    }
    if (used.length) { short = shortElim(steps[used[0]]) + ' It leads to a placement.'; lines.push(fin) } else lines.push(fin);
    const focus = [...new Set(used.flatMap(k => steps[k].prem))];
    const last = s.type === 'hidden' && !s.u.c.some(j => j !== s.i && !g[j]) ? 'full-house' : techOf(s);
    const tech = [...new Set([...used.map(k => techOf(steps[k])), last])];
    return {kind: s.type, target: s.i, d: s.d, focus, region: unit ? unit.c : [s.i], tech,
      short, long: lines.length > 1 ? lines.map((l, j) => `Step ${j + 1}. ${l}`) : lines};
  }
  // stuck: suggest the cell with the fewest options and reveal from the solution
  let i = -1, bc = 10; for (let j = 0; j < 81; j++) if (!g[j] && POP[cand[j]] < bc) { bc = POP[cand[j]]; i = j }
  if (i < 0) return null;
  return {kind: 'search', target: i, d: sol[i], focus: [], region: [i], tech: ['trial'],
    short: `No simple rule works here. Try ${nm(i)}: it has only ${bc} options.`,
    long: [`None of the techniques the hints know (singles up to XY-chains) finds a step right now.`, `${nm(i)} can be ${listOr(digitsOf(cand[i]))}. Testing each one, only ${sol[i]} leads to a finished grid, so ${nm(i)} is ${sol[i]}.`]};
}

function techOf(s) {
  if (!s) return null;
  if (s.type === 'hidden') return s.u.t === 'box' ? 'hidden-single-box' : 'hidden-single-line';
  if (s.type === 'naked') return 'naked-single';
  if (s.type === 'nakedset') return s.prem.length === 2 ? 'naked-pair' : 'naked-triple';
  if (s.type === 'hiddenset') return s.prem.length === 2 ? 'hidden-pair' : 'hidden-triple';
  return {pointing: 'pointing', claiming: 'box-line', xwing: 'x-wing', ywing: 'y-wing', xyzwing: 'xyz-wing', swordfish: 'swordfish', coloring: 'coloring', ur: 'unique-rectangle', xychain: 'xy-chain'}[s.type];
}
const api = {R, C, BX, RN, nm, POP, UN, PEERS, solve, candidates, findStep, grade, hint, shuffle, place, explainElim, shortElim, techOf, digitsOf};
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SudokuLogic = api;
})(this);
