# Grade Expectations

A music academy idle game. Grow a single home piano studio into a busy campus:
hold **Open Day** to welcome students, build practice rooms, keep motivation up,
and send ready students off on the exam bus.

Play it by opening `index.html` in any browser. It is one self-contained file
with no external assets, so it runs unchanged on GitHub Pages.

## Working on it

- `src/game.html` — the source.
- `build.js` — builds `index.html` from the source, pulling the reused text
  (student names, excuses, examiner remarks), instrument icons and the Bravura
  treble clef straight out of `legacy/v2.3.html` so they are never retyped.
- `legacy/v2.3.html` — the previous card-based version, kept as that source.

```bash
node build.js
```

Open `index.html?sim` to load the game logic without rendering; `window.__GE`
exposes it for balance simulations.
