# In the Key of Sudoku

by abOZER

A 9×9 Sudoku game with 1,600 numbered puzzles across seven levels, and hints that explain the logic.

**Play:** https://abozer.github.io/abozerudoku/

## Features

- Seven levels: Beginner (150), Easy (200), Medium (300), Hard (300), Expert (300), Master (200), Extreme (150).
- Numbered puzzles: "Hard #017" is the same puzzle for everyone. Numbers never change; new puzzles are added after the last one in each level.
- Every puzzle has exactly one solution. Levels are graded by the hardest technique needed:
  Beginner–Medium need only singles, Hard needs pointing pairs / box-line reductions, Expert needs pairs and triples, Master needs an X-wing or Y-wing, Extreme needs trial and error.
- Two-tier hints: a short nudge first, then a full step-by-step explanation. Cells are named by row letter A–I and column 1–9 (A1 is top-left).
- Pencil notes, undo, mistake checking, timer, pause, keyboard controls.
- Each unfinished puzzle keeps its own progress, so you can switch puzzles and come back.
- Installable app: add it to your home screen and play offline.
- Progress, best times and a record of each solve are saved in the browser (localStorage).

## Versions

The current version is in `version.js` and shown at the bottom of the page; see `CHANGELOG.md` for what changed. To release: bump `version.js`, add a changelog entry, commit, and tag the commit `vX.Y.Z`.

## Files

- `index.html` — the game page.
- `version.js` — the app version.
- `logic.js` — solver, difficulty grader and hint engine (shared by the page and the build script).
- `puzzles.json` — the puzzle bank. Each entry: `id` (permanent global id), `level` (1–7), `n` (number within the level), `clues`, `p` (81 digits, 0 = empty).
- `sw.js` — service worker: caches the game for offline play. Its cache is named after the version, so each release refreshes it.
- `manifest.webmanifest`, `icons/` — app name and icons for installing.
- `techniques.json` — the Techniques guide: text and a real example from the bank for each technique. Rebuild with `node build-techniques.js`.
- `build-techniques.js` — builds `techniques.json`.
- `build-icons.js` — draws the app icons in `icons/` (a treble clef with 1–9 in its holes). Run `node build-icons.js`.
- `build.js` — adds puzzles to the bank without changing existing ones. Edit `TARGET` and run `node build.js`.

## Running it

No dependencies. Serve the folder with any static server (for example `python3 -m http.server`) and open it; opening `index.html` directly from disk won't load `puzzles.json` in most browsers.
