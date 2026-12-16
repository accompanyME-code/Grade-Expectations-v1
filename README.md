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
3. **1930s, The Art Deco Academy**: stepped towers and a picture palace, chrome
   railings, a radio studio with a mast, a cream-and-green motor bus, hats. The
   clarinet arrives.
4. **1970s, The Concrete Arts Centre**: brutalist slabs, tower blocks and a
   multi-storey car park, a practice tower with a lift shaft, orange plastic
   chairs. Electric guitars (with amps) and drum kits.
5. **2020s, The Waterfront Campus**: glass towers and old warehouses, and across
   the road the harbour: a boardwalk, wharves and boats, a ferry, and a concert
   hall out on the water under a folded timber roof. A glass practice tower and
   an electric bus.
6. **Beyond, The Floating Conservatory**: the campus on an island in the sky,
   the road a bridge of light, practice pods on drifting islands joined by light
   walkways, hover pods and an exam airship. Someone has brought a theremin.
   This is the last site: from here you re-found on a fresh island.

The ribbon counts the LMusA graduates still needed ("LMusA grads → new campus")
without naming the next era, so where the school goes next stays a surprise.

Graduates carry over as Legacy (+10% each), come back as star teachers (their
pupils' graduations record who taught them, so a family tree builds up), and the
most gifted becomes a legend with a bronze statue and the recital hall named
after them. Each campus left behind is kept as a postcard (a snapshot stored in
the browser).

The square in the middle of each campus is a hedge maze (generated, so it is a
real one) with a treble clef of darker, rose-studded yew growing through it;
students skiving practice get lost in it. The legends' statues line both sides as
a composers' walk, and the star teachers stand by the stage.

The open-air stage is a facility (up to 3 levels: enquiries +20% and renown +5%
each), raised and facing the gate, in the style of its era: a temple of music
with a pediment and gilt lyre in the 1830s, a concert pavilion with a gilded
acoustic shell, pennants and gas footlights in the 1890s, a stepped black-and-gold
proscenium with a sunburst in the 1930s, a coffered concrete shell in the 1970s, a
timber pergola in the 2020s and a halo of light in the clouds.
Every minute or so a real chamber line-up of the period plays a set, in turn:
piano trio, string quartet, a Schubertiade and harp trio in the 1830s; string,
piano, saxophone and barbershop quartets in the 1890s; jazz quartet, clarinet trio,
close harmony and hot club in the 1930s; rock band, jazz-funk, folk trio and brass
quartet in the 1970s; piano trio, indie band and jazz trio in the 2020s; a theremin
trio and "cloud rock" in the sky. A crowd gathers in front, and skivers busk beside the stage.

Like real students, many stop after Grade 8 or the AMusA (university, a job, an
orchestra), the less gifted more often; it frees their room for a beginner, so the
school never fills with one year group stuck in the long diploma years with no
exams. An exam session with nobody ready says so.

The senior years are the long wait, so there are ways to spend surplus money on them:

- **Guest Virtuoso Residency** (a chip that appears once anyone reaches Grade 8):
  every Grade 8, AMusA and LMusA student jumps 25% through their year and gains
  20 motivation. It costs two minutes of income (tuition plus a five-minute
  average of exam fees, at least $20k) and has a 30-second cooldown.
- **Endowed Scholarship Chair** (a facility, five levels from $150k, ×4 each):
  new students' talent floor +0.05 a level, and Grade 8+ practice +30% a level.
- **Room upgrades** (Build → Rooms & staff): each practice room can be fitted
  with Acoustic Panelling (practice +20%, motivation decay −15%), then Concert
  Spec (+50% and −30% in total), up to ten rooms at a time, cheapest first. A
  room's upgrade costs 4× (then 12×) what that room cost to build, so a full
  1890s campus takes about $30M and $90M. Panelling opens at the third academy
  title and Concert Spec at the fourth; panelled rooms have timber floors and
  wall slats, concert-spec rooms velvet floors and a brass lamp.

The LMusA graduates needed to move rise with each era: 2 in the 1830s, then 3,
4, 5 and 6 in the 2020s and the clouds.

Long practice wings are broken into sections of seven rooms: alternate sections
carry a coloured runner and a coloured wall cap, and a landing with a brass
inlay, pot plants and a transom arch marks each boundary. Halfway along each
section a bench and a potted palm sit between two doors, and each wing's wall
cap has its own tint. The towns around every site use sandstone and brick
facades under terracotta and slate-blue roofs, a step warmer and darker than the
campus, so the lawn and the showpiece buildings stand out.

The next room's plot is staked out with foundation pegs at its corners and a
ground border that breathes softly, turning gold once you can afford it. Exam
results stamp down across the front courtyard, rippling in from the gate; a big
cohort cascades over a second and a half.

## Records and postcards

**Office → Records** lists every student, with chips to show All, Diploma
(Grade 8 and up), Ready or Slacking. Tap a student and the camera glides to them
and follows them (a pulsing ring marks who it is) while their card opens; pan or
zoom to take the camera back, or tap Recentre.

**Office → Legacy** keeps a postcard of each campus you've left. Tap one for a
large snapshot and that site's story: peak students, graduates, exams passed,
High Distinctions, time spent there, rooms built and the legend it produced.
Large snapshots are kept for the last eight campuses; older ones show the small
picture, and sites left before this update don't have the per-site exam and time
figures.

## Sound

All sound is made in the browser with Web Audio, no samples. Students practising
drift out of the rooms as soft, distant music: a slow chord loop with pentatonic
arpeggios, in each era's own instrument (harpsichord in the 1830s, strings in the
1890s, vibraphone in the 1930s, electric piano and pad in the 1970s, a synth pluck
in the 2020s, electric piano and glassy pad in the clouds). It gets louder and
brighter as you zoom in, busier with more rooms in use, and goes quiet when nobody
is practising. Events have their own cues: a carriage bell (or a bus's air-brake
hiss and door chime, or the airship's horn) when the exam transport arrives, a
warm chord swell when a recital starts, and a stamp-and-coin when you pick up
something a student dropped.

The ♪ in the top bar mutes everything; **Office → Settings** switches sound
effects and music on and off separately. All three are remembered.

The ribbon under the exam bar is the road to LMusA: every student is a dot on a
track from Preliminary to LMusA, the closest is named in gold with a rough time until they are ready, and pips count the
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
- `src/view-later.js` — the 1930s, 1970s, 2020s and cloud eras: their towns, the
  harbour, the sky islands, grounds, showpiece buildings, stages and traffic.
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
node tools/sim3.js active 2 0 3   # prestige pacing: style, runs, graduates needed (0 = each era's own), sites
```
