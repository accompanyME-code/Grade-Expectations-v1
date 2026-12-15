# Grade Expectations

A music academy idle game. Grow a single home piano studio into a busy campus:
hold **Enrol** to welcome students, build single-person practice rooms along
corridors (one room per student), keep motivation up, stage recitals,
and send ready students off on the exam bus.

The campus is a roofless low-poly 3D diorama (Three.js): drag to pan, pinch or
scroll to zoom, tap a student to see their card. Students carry instrument cases
on the move and play their instruments in the practice rooms.

## Eras

Graduating students lets you **move**: the school starts again on a bigger site,
a few decades later. Each site has its own architecture, street, vehicles,
clothes and instruments:

1. **1830s, The Salon Conservatoire**: a townhouse on a cobbled square, square
   pianos in the garrets, a fortepiano in the salon, a stagecoach to the exams.
2. **1890s, The Grand Conservatoire**: a palace on a gas-lit boulevard, cloisters,
   a gilded hall, a horse-drawn omnibus. The saxophone arrives.
3. 1930s Art Deco Academy, 1970s Concrete Arts Centre, 2020s Waterfront Campus,
   and the Floating Conservatory (still to come; from the 1890s you can re-found
   on a fresh site meanwhile).

Graduates carry over as Legacy (+10% each), come back as star teachers (their
pupils' graduations record who taught them, so a family tree builds up), and the
most gifted becomes a legend with a bronze statue and the recital hall named
after them. Each campus left behind is kept as a postcard (a snapshot stored in
the browser).

The square in the middle of each campus has a treble clef clipped in box hedge
(students skiving practice get lost in it), the legends' statues line both sides
as a composers' walk, and the star teachers stand by the bandstand. The bandstand
is a facility (up to 3 levels: enquiries +20% and renown +5% each) built in the
style of its era: a timber garden gazebo in the 1830s, a cast-iron bandstand with
a copper roof in the 1890s, a band shell later on. Every minute or so a band plays
a set on it (the roof fades so you can see them) while a crowd gathers, and
skivers busk around it in between.

The ribbon under the exam bar is the road to LMusA: every student is a dot on a
track from Preliminary to LMusA, the closest is named in gold, and pips count the
graduates still needed before the school can move. It glows when you can, and
tapping it opens Office → Legacy.

On phones the far town is drawn as simple terrace masses, and the scenery's
vertex data is freed from memory once it is on the GPU. If the browser drops
the WebGL context anyway, the game saves and reloads the view (stepping down to
lighter scenery if that happens twice in a minute).

Play it by opening `index.html` in any browser. It is one self-contained file
with no external assets (Three.js is inlined), so it runs unchanged on GitHub Pages.

## Working on it

- `src/page.html` — markup and CSS.
- `src/logic.js` — game rules only (runs headless with `?sim`).
- `src/view-shared.js` — people, traffic, the bus, floaters, sound, event handling.
- `src/view3d.js` — the Three.js renderer, camera and gestures.
- `src/view-eras.js` — how each era looks: themes, period buildings, and the town of
  city blocks and landmarks that surrounds the campus in each era.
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
node tools/sim3.js active 2 8 3   # prestige pacing: style, runs, graduates needed to move, sites
```
