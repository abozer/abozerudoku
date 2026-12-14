// Builds techniques.json: the Techniques guide, with a real example from the puzzle bank for each technique.
// Run: node build-techniques.js
const L = require('./logic.js'), fs = require('fs');
const bank = JSON.parse(fs.readFileSync(__dirname + '/puzzles.json', 'utf8'));
const LEVELS = ['Beginner', 'Easy', 'Medium', 'Hard', 'Expert', 'Master', 'Extreme'];

const TIERS = [
  {id: 'basics', name: 'Basics', blurb: 'Every puzzle starts here. Beginner to Medium puzzles need nothing else.'},
  {id: 'intermediate', name: 'Intermediate', blurb: 'Use notes (pencil marks) to rule digits out before you can place them. Needed from Hard and Expert.'},
  {id: 'advanced', name: 'Advanced', blurb: 'Patterns across several rows, columns or cells. Needed from Master.'},
  {id: 'expert', name: 'Expert', blurb: 'Chains of "if this, then that". Needed on Extreme.'},
  {id: 'last', name: 'Last resort', blurb: 'When no pattern is left.'},
];

// marks: show pencil marks on the example board
const T = [
  {id: 'full-house', tier: 'basics', name: 'Full house', marks: false,
    what: 'A row, column or box has eight digits filled in. The empty cell gets the one digit that is missing.',
    spot: ['Look for rows, columns and boxes with a single gap.', 'Count which of 1–9 is not there yet.']},
  {id: 'hidden-single-box', tier: 'basics', name: 'Hidden single in a box', aka: 'cross-hatching', marks: false,
    what: 'Pick a digit and a box that still needs it. Every row and column that already has that digit blocks its cells in the box. When only one cell in the box is left unblocked, the digit goes there.',
    spot: ['Choose a digit that already appears many times on the board.', 'For each box missing it, trace lines across from the copies you can see.', 'If one cell survives, write it in. This is the technique you will use most.']},
  {id: 'hidden-single-line', tier: 'basics', name: 'Hidden single in a row or column', marks: false,
    what: 'The same idea as in a box, but for a row or column: of the cells left in the line, only one can take the digit, because every other one already sees it in its column, row or box.',
    spot: ['Scan rows and columns that are nearly full.', 'For each missing digit, check where it could go. If only one cell is left, it goes there.']},
  {id: 'naked-single', tier: 'basics', name: 'Naked single', aka: 'last digit', marks: false,
    what: 'Look at one cell instead of one digit. Its row, column and box together already hold eight different digits, so only one digit is left for it.',
    spot: ['Look at cells in busy rows that also sit in busy columns and boxes.', 'Count the different digits it can see. If it sees eight, the ninth is the answer.', 'With notes on, it is any cell with a single pencil mark.']},
  {id: 'pointing', tier: 'intermediate', name: 'Pointing pair', aka: 'pointing triple', marks: true,
    what: 'Inside a box, a digit can only go in cells that all sit in the same row (or column). The box must use one of them, so that row or column cannot have the digit anywhere outside the box.',
    spot: ['In each box, look at where one digit can go.', 'If those spots line up in a single row or column, remove the digit from the rest of that line.']},
  {id: 'box-line', tier: 'intermediate', name: 'Box-line reduction', aka: 'claiming', marks: true,
    what: 'The reverse of a pointing pair. In a row (or column), a digit can only go in cells that are all in the same box. The line must use one of them, so the rest of that box cannot have the digit.',
    spot: ['In each row and column, look at where one digit can go.', 'If those spots are all in one box, remove the digit from the other cells of that box.']},
  {id: 'naked-pair', tier: 'intermediate', name: 'Naked pair', marks: true,
    what: 'Two cells in the same row, column or box can only hold the same two digits, say 4 and 7. One is 4 and the other is 7, so no other cell in that unit can be 4 or 7.',
    spot: ['Look for two cells with the same two pencil marks in one unit.', 'Remove those two digits from every other cell of the unit.']},
  {id: 'hidden-pair', tier: 'intermediate', name: 'Hidden pair', marks: true,
    what: 'In a row, column or box, two digits can only go in the same two cells. Those cells must hold those two digits, so any other pencil marks in them can go.',
    spot: ['For each unit, list where each missing digit can go.', 'If two digits share exactly the same two cells, clear everything else from those cells.']},
  {id: 'naked-triple', tier: 'intermediate', name: 'Naked triple', marks: true,
    what: 'Three cells in one unit hold only three digits between them (each cell may have two or three of them). Those three digits are used up by these cells, so remove them from the rest of the unit.',
    spot: ['Look for three cells whose pencil marks together use only three digits, such as 2/5, 5/8 and 2/8.', 'Clear those digits from the other cells of the unit.']},
  {id: 'hidden-triple', tier: 'intermediate', name: 'Hidden triple', marks: true,
    what: 'In one unit, three digits can only go in the same three cells. Those cells must hold those three digits, so their other pencil marks can go.',
    spot: ['Hard to see by eye. Look for three digits with only two or three spots each in a unit, all inside the same three cells.']},
  {id: 'x-wing', tier: 'advanced', name: 'X-wing', marks: true,
    what: 'In two rows, a digit can only go in the same two columns. The four spots form a rectangle. Each row uses one spot, in opposite corners, so both columns get their digit from these rows. Remove the digit from the rest of those two columns. (It also works with rows and columns swapped.)',
    spot: ['Pick a digit. Find rows where it has exactly two spots.', 'If two such rows use the same two columns, clear the digit from the rest of both columns.']},
  {id: 'y-wing', tier: 'advanced', name: 'Y-wing', aka: 'XY-wing', marks: true,
    what: 'A pivot cell holds only X or Y. It sees one wing cell holding X or Z and another holding Y or Z. If the pivot is X, the first wing is Z; if it is Y, the second wing is Z. Either way one wing is Z, so a cell that sees both wings cannot be Z.',
    spot: ['Look for a two-option cell (the pivot) that sees two other two-option cells.', 'The three cells use three digits: XY, XZ and YZ.', 'Clear Z from cells that see both wings.']},
  {id: 'swordfish', tier: 'advanced', name: 'Swordfish', marks: true,
    what: 'An X-wing with three lines. In three rows, a digit has only two or three spots, and all of them fall in the same three columns. The three rows must place their digit in those three columns, so the rest of those columns cannot have it.',
    spot: ['Pick a digit with few spots left.', 'Find three rows where its spots stay inside the same three columns (not every row needs all three).', 'Clear the digit from the other cells of those columns.']},
  {id: 'xyz-wing', tier: 'advanced', name: 'XYZ-wing', marks: true,
    what: 'Like a Y-wing, but the pivot has three options: X, Y or Z. It sees one wing with X or Z and another with Y or Z. Whatever the pivot is, one of the three cells is Z. A cell that sees all three cannot be Z.',
    spot: ['Look for a three-option cell that sees two two-option cells built from its digits.', 'Only cells that see all three can lose Z, usually in the pivot’s box.']},
  {id: 'coloring', tier: 'expert', name: 'Simple colouring', aka: 'single-digit chains', marks: true,
    what: 'Pick one digit. Wherever it has exactly two spots in a row, column or box, one spot is the digit and the other is not. Link these pairs into a chain and colour it with two colours, swapping at each link. One colour holds all the true spots. If two cells of one colour see each other, that colour is wrong. If a cell sees both colours, it cannot be the digit.',
    spot: ['Choose a digit with many two-spot units.', 'Colour from one spot outward, alternating colours along each two-spot link.', 'Check for a colour clash, or a cell that sees both colours.']},
  {id: 'unique-rectangle', tier: 'expert', name: 'Unique rectangle', marks: true,
    what: 'A real puzzle has only one solution. Four cells forming a rectangle across two boxes can never all be just A or B, because A and B could then swap and give a second solution. So if three corners hold only A/B, the fourth corner cannot be A or B.',
    spot: ['Find three cells with the same two pencil marks at three corners of a rectangle, in two boxes.', 'Remove those two digits from the fourth corner.', 'Only works in puzzles with one solution, like every puzzle here.']},
  {id: 'xy-chain', tier: 'expert', name: 'XY-chain', marks: true,
    what: 'A longer Y-wing. Start at a two-option cell and say it is not Z. Then it is its other digit, which forces the next linked two-option cell, and so on. If the chain always ends by forcing Z in the last cell, then the first or the last cell is Z. Any cell that sees both ends cannot be Z.',
    spot: ['Follow two-option cells that see each other and share a digit.', 'Look for a chain that starts and ends with the same digit Z.', 'Clear Z from cells that see both ends.']},
  {id: 'trial', tier: 'last', name: 'Trial and error', aka: 'bifurcation', marks: true,
    what: 'When nothing else works, pick a cell with only two options and try one. Follow it with the techniques above. If you hit a contradiction (a cell with no options, or a digit twice in a unit), the other option was right. A few Extreme puzzles need this, and hints fall back to it.',
    spot: ['Choose a cell with two options that touches a lot of others.', 'Use a pencil or Undo to try one option; if it breaks, undo and take the other.']},
];

// Choose examples for each technique: the best moment in each puzzle that uses it (easy puzzles, small readable steps),
// then the top EXAMPLES puzzles. The first is shown first; "Show me another example" steps through the rest.
const EXAMPLES = 8;
const best = {}, uses = {};
const take = (id, score, ex) => {
  (uses[id] = uses[id] || new Set()).add(ex.puzzle);
  const m = best[id] = best[id] || new Map(), b = m.get(ex.puzzle);
  if (!b || score < b.score) m.set(ex.puzzle, {score, ex});
};
for (const p of bank) {
  const g = [...p.p].map(Number), sol = L.solve(g, 2).sol, cand = L.candidates(g);
  let n = 0, s;
  while (g.includes(0) && (s = L.findStep(g, cand))) {
    n++;
    const snap = {puzzle: p.id, level: p.level, n: p.n, g: g.join(''), cand: cand.slice()};
    let id = L.techOf(s);
    if (s.type === 'hidden' && s.u.c.filter(j => !g[j]).length === 1) id = 'full-house';
    const size = s.elim ? s.elim.length : 0;
    if (s.elim) {
      const key = [...new Set([...(s.prem || [])])];
      const ex = {...snap, key, elim: s.elim, text: L.explainElim(s), find: L.shortElim(s)};
      if (s.type === 'pointing' || s.type === 'claiming' || s.type === 'nakedset' || s.type === 'hiddenset') ex.region = s.u.c;
      if (s.type === 'xwing' || s.type === 'swordfish') ex.region = [...new Set(s.lines.flatMap(u => u.c))];
      if (s.type === 'coloring') ex.groups = s.groups;
      if (s.type === 'xychain') ex.chain = s.chain;
      if (s.type === 'swordfish' || s.type === 'xwing' || s.type === 'coloring' || s.type === 'pointing' || s.type === 'claiming') ex.digit = s.d;
      const len = (s.chain || []).length + (s.groups ? s.groups[0].length + s.groups[1].length : 0);
      take(id, p.level * 1000 + Math.abs(size - 2) * 10 + len + n / 100, ex);
      for (const [i, d] of s.elim) cand[i] &= ~(1 << (d - 1));
    } else {
      const filled = g.filter(Boolean).length;
      const ex = {...snap, place: [s.i, s.d], region: s.u ? s.u.c : null, digit: s.d, key: [s.i]};
      ex.text = singleText(id, s, g);
      ex.find = id === 'naked-single' ? `One cell in row ${L.RN[L.R(s.i)]} can only be one digit.` : id === 'full-house' ? `${unitName(s.u)} has one empty cell.` : `Where can ${s.d} go in ${unitName(s.u).replace(/^The/, 'the').replace(/^Row/, 'row').replace(/^Column/, 'column')}?`;
      // for basics prefer a fairly full board with an obvious, early-looking pattern
      take(id, p.level * 1000 + Math.abs(filled - 40) + n / 100, ex);
      L.place(g, cand, s.i, s.d);
    }
  }
  if (g.includes(0)) {
    let i = -1, bc = 10; for (let j = 0; j < 81; j++) if (!g[j] && L.POP[cand[j]] < bc) { bc = L.POP[cand[j]]; i = j }
    const h = L.hint(g, sol);
    take('trial', bc * 10 + p.level, {puzzle: p.id, level: p.level, n: p.n, g: g.join(''), cand: cand.slice(), key: [i], place: [i, sol[i]], text: h.long.join(' '), find: h.short});
  }
}

function unitName(u) { return u.t === 'row' ? 'Row ' + L.RN[u.k] : u.t === 'column' ? 'Column ' + (u.k + 1) : 'The box ' + L.nm(u.c[0]) + '–' + L.nm(u.c[8]) }
function singleText(id, s, g) {
  const i = s.i, d = s.d;
  if (id === 'full-house') return `${unitName(s.u)} has every digit except ${d}, and ${L.nm(i)} is its only empty cell, so ${L.nm(i)} is ${d}.`;
  if (id === 'naked-single') {
    const seen = new Set(); for (const p of L.PEERS[i]) if (g[p]) seen.add(g[p]);
    return `${L.nm(i)} sees ${[...seen].sort().join(', ')} in its row, column and box. That is eight different digits, so the only one left is ${d}.`;
  }
  const others = s.u.c.filter(j => j !== i && !g[j]);
  const why = j => { for (const [u, w] of [[L.UN[L.R(j)], 'row ' + L.RN[L.R(j)]], [L.UN[9 + L.C(j)], 'column ' + (L.C(j) + 1)], [L.UN[18 + L.BX(j)], 'its box']]) { if (u === s.u) continue; const x = u.c.find(c => g[c] === d); if (x != null) return `${w} already has ${d} at ${L.nm(x)}`; } return 'it is ruled out'; };
  return `${unitName(s.u)} still needs a ${d}. ` + others.map(j => `${L.nm(j)} can't take it: ${why(j)}.`).join(' ') + ` That leaves ${L.nm(i)}.`;
}

const out = {tiers: TIERS, techniques: T.map(t => {
  if (!best[t.id]) throw new Error('no example for ' + t.id);
  const examples = [...best[t.id].values()].sort((a, b) => a.score - b.score).slice(0, EXAMPLES).map(({ex}) => {
    ex.label = `${LEVELS[ex.level - 1]} #${String(ex.n).padStart(3, '0')}`;
    if (!t.marks) delete ex.cand; // basics show no pencil marks
    else ex.cand = ex.cand.map((m, i) => +ex.g[i] ? 0 : m);
    return ex;
  });
  return {...t, examples, count: uses[t.id].size};
})};
fs.writeFileSync(__dirname + '/techniques.json', JSON.stringify(out));
for (const t of out.techniques) console.log(t.id.padEnd(20), String(t.examples.length).padEnd(3), t.examples.map(e => e.label).join(', '));
