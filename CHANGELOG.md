# Changelog

Versions follow MAJOR.MINOR.PATCH. The current version lives in `version.js`.
Puzzle numbers (for example "Hard #017") never change between versions.

## 1.12.1 — 2026-12-15
- Level cards on the home screen are shorter: just the level name, solved count and best time.
- No empty gap above "New game" when there's no game to continue; shorter Techniques text.

## 1.12.0 — 2026-12-15
- The app now opens on a home screen instead of straight into a game. It has a **Continue** card for the game in progress (puzzle, cells left, mistakes, time), a card for each level with what it needs and how many you've solved, and Techniques.
- Nothing starts and the timer doesn't run until you pick a game.
- Back from a game returns to the home screen; so does tapping the logo, or **Main menu** in the landscape menu.

## 1.11.2 — 2026-12-15
- The clef from the app icon now sits in the header, just left of the logo (a transparent version, so it looks the same in light and dark mode).

## 1.11.1 — 2026-12-15
- New app icon: a red treble clef on navy with the digits 1–9 fitted into its holes and curves. Android's version keeps the clef inside the safe zone so no icon shape crops it; the iPhone version is full-bleed.

## 1.11.0 — 2026-12-15
- New name: **In the Key of Sudoku**, by abOZER. New logo: "Key of Sudoku" with "In the" set vertically beside the K, exactly the K's height. The installed app is called "Sudoku Key" under its icon.
- "by abOZER" is at the bottom of the menu, with the version number.
- The web address, saved games, progress and puzzle numbers are unchanged.

## 1.10.2 — 2026-12-15
- New "Reset techniques progress" button under the technique buttons (shown once you have a ✓). It asks first, then clears every ✓; puzzles and scores are kept.

## 1.10.1 — 2026-12-14
- The Techniques guide shows just the technique buttons; tapping one opens only that lesson underneath, and the chosen button is highlighted. Back leaves the guide in one step, however many lessons you opened.

## 1.10.0 — 2026-12-14
- Each technique now has up to 8 real examples (Swordfish has 5, as only 5 puzzles use it). "Show me another example" steps through them, and "Play" opens the puzzle the current example comes from.
- Techniques progress: once you tap Show the answer for a technique, its button gets a ✓ badge (also next to its heading), and the Techniques tab shows how many you've looked at. Saved on this device.

## 1.9.1 — 2026-12-14
- The Techniques tab is now a green button with no subtitle, so it stands apart from the levels.

## 1.9.0 — 2026-12-14
- New **Techniques** tab after Extreme: a guide to 18 techniques, from full house and hidden singles to Swordfish, colouring, unique rectangles and XY-chains. Each one explains the idea and how to spot it, shows a real moment from a puzzle in the game with a Show the answer button, and links to puzzles that use it.
- Hints know five more techniques: XYZ-wing, Swordfish, simple colouring, unique rectangle and XY-chain. On Extreme, hints now fall back to "try this cell" about half as often.
- Full hint explanations link to the techniques they use.
- No puzzle numbers or levels changed.

## 1.8.0 — 2026-12-14
- Pause can keep the board visible: new setting "Show the board while paused" in the menu, and a Show board button on the pause screen. The visible board is slightly dimmed, can't be changed, and the timer reads "Paused"; tap the board or Resume to continue.
- Pause is now the highlighted button; Next puzzle is a plain button.
- When the board is hidden during a pause, it is now hidden completely (before, it showed faintly).

## 1.7.0 — 2026-12-14
- New landscape layout: board on the left, Undo / Erase / Notes / Hint in a middle column, and Menu / Next / Pause / Restart above a 3×3 number pad on the right.
- New setting: separate pencil pad. A dashed 1–9 row under the number pad adds or removes notes directly; the Notes switch is hidden. Notes already in the selected cell are highlighted on it.
- Larger pencil marks in the cells.
- In landscape, hints open as a panel over the controls.

## 1.6.0 — 2026-12-14
- Phones in landscape get a play view: just the board and game buttons, using the full screen height, and full screen on Android after the first tap.
- A Menu button opens levels, Go to puzzle and settings; Back to puzzle (or the phone's back gesture) returns. The timer pauses while the menu is open.

## 1.5.1 — 2026-12-14
- New versions now show up on the next load. Before, the browser could keep using files up to 10 minutes old after a release.

## 1.5.0 — 2026-12-14
- Version numbers: shown at the bottom of the page, stored with each solve record, and used to name the offline cache.
- Added this changelog and git tags for releases.

## 1.4.1 — 2026-12-14
- Phones in landscape: slim one-row header, board sized to the screen height, controls beside it.
- Wide screens: the board stays within the window height.

## 1.4.0 — 2026-12-14
- Progress is kept per puzzle: switch puzzles and come back to where you left off. Puzzles in progress show "…" in the number list.
- Installable app: install button (Chrome, Edge, Android), Add to Home Screen tip (iPhone, iPad), offline play, app icons, padding for notched phones.

## 1.3.0 — 2026-12-14
- Renamed the game to abozerudoku.
- Published on GitHub Pages at https://abozer.github.io/abozerudoku/.

## 1.2.0 — 2026-12-14
- Puzzle bank grown to 1,600: Beginner 150, Easy 200, Medium 300, Hard 300, Expert 300, Master 200, Extreme 150. The first 1,008 are unchanged.
- Puzzles named per level ("Hard #001"); each keeps a permanent hidden id.
- "Go to puzzle" with a level dropdown and a number dropdown that opens at the current puzzle and ticks solved ones.

## 1.1.0 — 2026-12-14
- Prebuilt bank of 1,008 puzzles (144 per level), each with one solution, graded by the hardest technique needed.
- Two-tier hints: a short nudge, then a full step-by-step explanation, naming cells by row A–I and column 1–9.
- Row and column labels around the board; a record saved for each solve.

## 1.0.0 — 2026-12-14
- First version: 9×9 Sudoku with seven levels, puzzles generated in the browser, notes, undo, hints, mistake checking, timer and pause.
