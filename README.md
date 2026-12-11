# Grade Expectations

A music academy idle game. Grow a single home piano studio into a busy campus:
hold **Open Day** to welcome students, build single-person practice rooms along
corridors (one room per student), keep motivation up, stage recitals,
and send ready students off on the exam bus.

The campus is a roofless low-poly 3D diorama (Three.js): drag to pan, pinch or
scroll to zoom, tap a student to see their card. Students carry instrument cases
on the move and play their instruments in the practice rooms.

Play it by opening `index.html` in any browser. It is one self-contained file
with no external assets (Three.js is inlined), so it runs unchanged on GitHub Pages.

## Working on it

- `src/page.html` — markup and CSS.
- `src/logic.js` — game rules only (runs headless with `?sim`).
- `src/view-shared.js` — people, traffic, the bus, floaters, sound, event handling.
- `src/view3d.js` — the Three.js renderer, camera and gestures.
- `src/ui.js` — HUD, sheets, controls, boot and the main loop.
- `vendor/three.min.js` — Three.js r149 (MIT, licence alongside).
- `build.js` — builds `index.html` from the source, pulling the reused text
  (student names, excuses, examiner remarks), instrument icons and the Bravura
  treble clef straight out of `legacy/v2.3.html` so they are never retyped.
- `legacy/v2.3.html` — the previous card-based version, kept as that source.

```bash
node build.js
```

Open `index.html?sim` to load the game logic without rendering; `window.__GE`
exposes it for balance simulations.

## Balance simulations

With Playwright installed, these run the game logic headless (`index.html?sim`):

```bash
node tools/sim.js active 3 2      # style (active|idle), runs, hours
node tools/sim2.js 2 120          # balanced staffing vs never hiring teachers, runs, minutes
```
