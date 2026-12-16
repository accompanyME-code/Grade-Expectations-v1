/* ══════════════════════════════════════════════════════════
   EVERYTHING BELOW IS PRESENTATION
   (skipped entirely when the page is loaded with ?sim)
══════════════════════════════════════════════════════════ */
const SIM_ONLY = /[?&]sim\b/.test(location.search);

const V = {
  agents: new Map(),       // student id -> agent
  extras: [],              // parents, pedestrians, leavers
  cars: [],
  floaters: [],
  notes: [],
  built: {},               // room index -> time built (pop-in)
  cam: { x:200, y:550, z:2.2, tx:200, ty:550, tz:2.2, sx:0, sy:0 },
  staticDirty: true, staticKey: "",
  t: 0, busLeaveAt: null, holdAcc: 0, holding: false,
  reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
};
const SKINS = ["#F1D3B5","#E6BE98","#D29E74","#A8714A","#7A4C30","#5A3825"];
const CAR_COLS = ["#8E3B33","#3F5E73","#5E6A4A","#D8D2C4","#2F3236","#9A8460","#6B4F6E","#B9B4AA"];
const COAT_COLS = ["#5B6B7A","#7A5B4F","#4F6B5B","#8A8378","#6B5B7A","#3F4650"];

/* ── agents ── */
function goalKey(s){
  if (s.onBus) return "bus";
  const R = V.recital;
  if (R && S.b.hall){
    const idx = R.perf.indexOf(s.id);
    if (idx >= 0) return (R.on === s.id ? "stage:" : "hall:")+idx;
  }
  if (s.slack) return "court:"+s.id+":"+Math.floor((S.stats.playSec + (s.id%7)*1.7)/9);
  return "room:"+s.room+":"+(s.instrument === "piano" ? 1 : 0);
}
V.recital = null;
// the hall's grand piano sits stage left with its bow (the curved tail) pointing at
// the soloist, lid open to the audience, so the accompanist at the keys looks along
// the piano straight at the person they're playing for
const ACC = { x:32, y:485.5 };
ACC.yaw = Math.atan2(-(STAGE[0]-ACC.x), -(STAGE[1]-ACC.y));     // the grand's −z (keys→tail) toward the soloist
ACC.bench = [ACC.x + Math.sin(ACC.yaw)*3.0, ACC.y + Math.cos(ACC.yaw)*3.0];
// The recital, as staged on screen: performers take the front row, then one at a
// time climb onto the stage, play and sit down again. When the last has played,
// the audience files out and the performers go back to practice.
function updateRecital(dt){
  const R = V.recital; if (!R) return;
  R.t += dt;
  const here = id => { const a = V.agents.get(id); return a && !a.hidden ? a : null; };
  if (R.on !== null){
    const a = here(R.on);
    if (!a){ R.on = null; R.gap = 0.4; return; }
    R.playing = false;
    if (!a.path.length && a.goal.startsWith("stage")){
      R.playT += dt;
      // every soloist is accompanied; pianists play solo while the accompanist sits back
      const acc = V.extras.find(e=>e.accomp && e.seated);
      R.playing = !!acc && a.inst !== "piano";
      R.noteAcc = (R.noteAcc||0) + dt;
      if (R.noteAcc > 0.3){
        R.noteAcc = 0; noteBurst(a.x + rand(-2,2), a.y - 2, a.color);
        if (R.playing) noteBurst(acc.x + rand(-1.5,1.5), acc.y - 2, "#201A12");
      }
      if (R.playT > 3.2){
        R.on = null; R.gap = 0.9; R.playing = false;
        for (let i=0;i<4;i++) floatText(rand(HALL.x+12, HALL.x+58), rand(HALL.y+40, HALL.y+80), "👏", "#6E4E0E", { size:12, life:1.2, t:-i*0.12 });
        if (!V.reduced) sndArp([523,659]);
      }
    }
    return;
  }
  R.gap -= dt;
  if (R.gap > 0) return;
  // whoever is seated and hasn't played goes next, so late arrivals don't hold things up
  const left = R.perf.filter(id => !R.played.has(id) && here(id));
  if (!left.length || R.t > 120){
    V.recital = null;
    floatText(HALL.x+HALL.w/2, HALL.y+40, "Bravo!", "#6E4E0E", { size:15, life:2.4, serif:true });
    return;
  }
  // the show starts once most of the audience is in their seats
  if (!R.started){
    const aud = V.extras.filter(e=>e.untilRecital), sat = aud.filter(e=>e.seated).length;
    const acc = V.extras.find(e=>e.accomp);
    if ((sat < aud.length*0.8 || (acc && !acc.seated)) && R.t < 35) return;
    R.started = true;
  }
  const ready = left.find(id => { const a = here(id); return !a.path.length && a.goal.startsWith("hall"); });
  if (ready === undefined) return;
  R.on = ready; R.played.add(ready); R.playT = 0;
}
// The open-air stage: every minute or so a trio or quartet walks out and plays a
// set, a real chamber line-up of the period, in turn; passers-by stop to listen.
// Skiving students busk beside the stage in between.
const ENSEMBLES = {
  salon: [
    { name:"Piano Trio",        i:["piano","violin","cello"] },
    { name:"String Quartet",    i:["violin","violin","violin","cello"] },      // the viola looks like a violin from up here
    { name:"A Schubertiade",    i:["piano","voice","guitar"] },
    { name:"Harp Trio",         i:["harp","violin","cello"] },
  ],
  grand: [
    { name:"String Quartet",    i:["violin","violin","violin","cello"] },
    { name:"Saxophone Quartet", i:["saxophone","saxophone","saxophone","saxophone"] },
    { name:"Piano Quartet",     i:["piano","violin","violin","cello"] },
    { name:"Barbershop Quartet",i:["voice","voice","voice","voice"] },
    { name:"Piano Trio",        i:["piano","violin","cello"] },
  ],
  deco: [
    { name:"Jazz Quartet",       i:["piano","clarinet","trumpet","cello"] },
    { name:"Clarinet Trio",      i:["piano","clarinet","cello"] },
    { name:"Close-harmony Trio", i:["voice","voice","voice"] },
    { name:"Hot Club Quartet",   i:["violin","guitar","guitar","cello"] },
    { name:"String Quartet",     i:["violin","violin","violin","cello"] },
  ],
  concrete: [
    { name:"Rock Band",          i:["electric","electric","drums","voice"] },
    { name:"Jazz-Funk Quartet",  i:["piano","saxophone","electric","drums"] },
    { name:"Folk Trio",          i:["guitar","voice","violin"] },
    { name:"Brass Quartet",      i:["trumpet","trumpet","trumpet","trumpet"] },
    { name:"String Quartet",     i:["violin","violin","violin","cello"] },
  ],
  harbour: [
    { name:"Piano Trio",         i:["piano","violin","cello"] },
    { name:"Indie Band",         i:["electric","guitar","drums","voice"] },
    { name:"Jazz Trio",          i:["piano","cello","drums"] },
    { name:"Saxophone Quartet",  i:["saxophone","saxophone","saxophone","saxophone"] },
    { name:"String Quartet",     i:["violin","violin","violin","cello"] },
  ],
  cloud: [
    { name:"Theremin Trio",      i:["theremin","harp","voice"] },
    { name:"Sky Quartet",        i:["piano","theremin","clarinet","cello"] },
    { name:"Harp Trio",          i:["harp","violin","cello"] },
    { name:"Cloud Rock",         i:["electric","theremin","drums","voice"] },
    { name:"String Quartet",     i:["violin","violin","violin","cello"] },
  ],
  other: [
    { name:"Jazz Quartet",      i:["piano","saxophone","trumpet","cello"] },
    { name:"String Quartet",    i:["violin","violin","violin","cello"] },
    { name:"Saxophone Quartet", i:["saxophone","saxophone","saxophone","saxophone"] },
    { name:"Guitar Trio",       i:["guitar","guitar","guitar"] },
  ],
};
const SEATED = new Set(["cello","harp","drums"]);
// where everyone goes: with a piano, the pianist takes the bench and the rest stand to
// its right; without, the two chairs at the ends take the cello or harp
const SPOTS_PIANO = [[200, 447.8], [204.5, 448.2]], SPOTS_FREE = [[198.2, 448], [203.2, 448.2]];
function ensembleSpots(list){
  const out = [], piano = list.includes("piano"), stand = (piano ? SPOTS_PIANO : SPOTS_FREE).slice();
  const chairs = piano ? [STAGE_STOOLS[1]] : STAGE_STOOLS.slice();
  const extraStand = piano ? [[208.5, 447.2]] : [[193, 447.4], [208.5, 447.4]];
  for (const inst of list){
    if (inst === "piano"){ out.push({ inst, at:STAGE_PIANO.bench, keys:true, yaw:STAGE_PIANO.yaw + Math.PI }); continue; }
    let at = SEATED.has(inst) && chairs.length ? chairs.shift() : (stand.shift() || chairs.shift() || extraStand.shift());
    if (SEATED.has(inst)) at = [at[0], at[1] - 0.2];
    out.push({ inst, at, yaw: (BAND[0] - at[0])*0.035 });
  }
  return out;
}
V.band = null; V.bandNext = 12; V.bandIdx = 0;
function updateBand(dt){
  if (!S.b.bandstand){ V.band = null; return; }
  V.buskAcc = (V.buskAcc||0) + dt;
  if (V.buskAcc > 0.9){
    V.buskAcc = 0;
    const b = [...V.agents.values()].filter(a=>a.slack && !a.hidden && !a.path.length && a.inst !== "piano" && Math.abs(a.x-BAND[0]) < STAGE_W/2+8 && Math.abs(a.y-BAND[1]) < STAGE_D/2+2 && Math.abs(a.x-BAND[0]) > STAGE_W/2);
    if (b.length){ const a = pick(b); noteBurst(a.x, a.y-2, a.color); }
  }
  if (!V.band){ V.bandNext -= dt; if (V.bandNext <= 0) startBand(); return; }
  const B = V.band; B.t += dt; B.noteAcc += dt;
  const players = V.extras.filter(e=>e.untilBand && e.play && !e.path.length);
  B.on = players.length > 0;
  if (players.length && B.noteAcc > 0.32){ B.noteAcc = 0; const e = pick(players); noteBurst(e.x, e.y-2, instrumentOf(e.inst).color); }
  if (B.t > B.len){ V.band = null; V.bandNext = 55 - 8*S.b.bandstand + rand(0, 20); }
}
function startBand(){
  if (V.extras.some(e=>e.untilBand)){ V.bandNext = 5; return; }   // the last group is still packing up
  const [X, Z] = BAND, zf = Z + STAGE_D/2;
  const list = ENSEMBLES[era().id] || ENSEMBLES.other, ens = list[V.bandIdx++ % list.length];
  V.band = { t:0, len: 44 + 4*S.b.bandstand, noteAcc:0, on:false, name:ens.name };
  const inPath = [[200,592],[200,586],F,R1,R2,R3,R4,[X, zf+4],[X, zf-1.6]];
  const outPath = ()=>[[X, zf-1.6],[X, zf+4],R4,R3,R2,R1,F].concat(leaverPath());
  ensembleSpots(ens.i).forEach((p,i)=>{
    // off the steps, along the front of the stage, then to their place
    const via = [p.at[0], zf-1.6];
    spawnExtra({ x: 200 + (Math.random()<0.5?-1:1)*rand(30,90), y: 595, wait: i*0.8, hideWhileWaiting:true, fade:true,
      path: inPath.concat([via, p.at]), speed: 24, untilBand:true, play:true, keys:!!p.keys, inst:p.inst, endYaw:p.yaw, ttl: 300,
      color: era().id === "salon" ? pick(["#2B2B33","#3A2E2A","#2E3A34"]) : "#1E1E24",
      then: ()=>[via].concat(outPath()) });
  });
  // listeners gather in two loose rows in front, facing the stage
  const m = 3 + 2*S.b.bandstand, cols = Math.ceil(m/2);
  for (let i=0;i<m;i++){
    const r = i%2, c = Math.floor(i/2);
    let x = X + (c - (cols-1)/2)*6.2 + rand(-1,1); if (!r && Math.abs(x-X) < 4) x += x < X ? -4 : 4;
    const z = zf + 6 + r*5 + rand(0, 1.5);
    spawnExtra({ x: 200 + (Math.random()<0.5?-1:1)*rand(30,110), y: 595, wait: 3 + i*0.9, hideWhileWaiting:true, fade:true,
      path: [[200,592],[200,586],F,R1,R2,R3,R4,[x,z]], speed: 22, untilBand:true, endYaw: Math.atan2(X-x, Z-z), ttl: 300,
      then: ()=>[R4,R3,R2,R1,F].concat(leaverPath()), kid: Math.random() < 0.3 });
  }
  floatText(X, Z - STAGE_D/2 - 6, ens.name + "!", "#6E4E0E", { size:13, life:2.6, serif:true });
}
function makeAgent(s, x, y){
  return { id:s.id, x, y, path:[], goal:null, hidden:false,
    color: instrumentOf(s.instrument).color, skin: SKINS[hash(s.id*3)%SKINS.length],
    speed: 27 + (hash(s.id)%9), phase: (hash(s.id*5)%628)/100 };
}
function spawnArrival(s){
  // dropped off at the kerb near the gate, fading in as they step out of the car
  const sx = 200 + (Math.random()<0.5?-1:1)*rand(30,95);
  const a = makeAgent(s, sx, 595 + rand(-1.5,1.5));
  a.born = V.t;
  a.path = [[200+rand(-3,3), 592], [200, 586]].concat(pathFromKey(goalKey(s)));
  a.goal = goalKey(s);
  V.agents.set(s.id, a);
  // a parent's car pulls up now and then
  if (Math.random() < 0.35) spawnCar(true);
}
function syncAgents(dt){
  const alive = new Set();
  for (const s of S.students){
    alive.add(s.id);
    let a = V.agents.get(s.id);
    if (!a){
      const key = goalKey(s), p = pathFromKey(key), end = p[p.length-1];
      a = makeAgent(s, end[0], end[1]); a.goal = key; V.agents.set(s.id, a);
      if (s.onBus) a.hidden = true;
    }
    const key = goalKey(s);
    if (key !== a.goal){
      if (a.goal === "bus" && a.hidden){ a.x = BUS_DOOR[0]; a.y = BUS_DOOR[1]; a.path = []; a.hidden = false; }
      a.path = a.path.concat(routeBetween(a.goal, key));
      a.goal = key;
    } else if (!a.path.length && key.startsWith("room")){
      const p = pathFromKey(key), end = p[p.length-1];
      if (Math.abs(end[0]-a.x)+Math.abs(end[1]-a.y) > 0.6) a.path = [end];
    }
    moveAgent(a, dt);
    if (s.onBus && !a.path.length) a.hidden = true;
    a.practising = !s.slack && !s.onBus && !a.path.length && key.startsWith("room");
    a.sulk = s.mot < CONFIG.MOT_LOW;
    a.quitting = s.zeroT > 4;
    a.slack = s.slack;
    a.room = s.room;
  }
  for (const id of V.agents.keys()) if (!alive.has(id)) V.agents.delete(id);
}
function moveAgent(a, dt){
  let step = a.speed*dt;
  while (step > 0 && a.path.length){
    const [tx,ty] = a.path[0];
    const dx = tx-a.x, dy = ty-a.y, d = Math.hypot(dx,dy);
    if (d <= step){ a.x = tx; a.y = ty; a.path.shift(); step -= d; }
    else { a.x += dx/d*step; a.y += dy/d*step; step = 0; }
  }
}
function spawnExtra(o){ V.extras.push(Object.assign({ path:[], speed:22, skin:pick(SKINS), color:pick(COAT_COLS), ttl:60 }, o)); }
function leaverPath(){
  const out = 200 + (Math.random()<0.5?-1:1)*rand(110,170);
  return [[200,586],[200,592],[out,592]];
}
function updateExtras(dt){
  for (const e of V.extras){
    // the show is over: anyone who hasn't set off yet stays home
    if (e.untilRecital && !V.recital && e.hideWhileWaiting){ e.ttl = 0; e.wait = 0; e.path = []; e.then = null; continue; }
    if (e.untilBand && !V.band && e.hideWhileWaiting){ e.ttl = 0; e.wait = 0; e.path = []; e.then = null; continue; }
    if (e.wait > 0){ e.wait -= dt; continue; }
    e.hideWhileWaiting = false;
    if (e.untilRecital && !e.path.length){
      // in their seat for the whole show; when it ends, a few at a time get up and go
      e.seated = true;
      if (V.recital) continue;
      e.untilRecital = false; e.wait = rand(0.2, 3); continue;
    }
    if (e.seat !== undefined && !e.untilRecital && e.path.length) e.seat = undefined;   // out of the chair: free
    if (e.untilBand && !e.path.length){
      // on the bandstand (or listening) until the set ends, then off in ones and twos
      if (V.band) continue;
      e.untilBand = false; e.play = false; e.wait = rand(0.2, 2.5); continue;
    }
    if (e.path.length) e.seated = false;
    moveAgent(e, dt); e.ttl -= dt;
    if (!e.path.length && e.then && !e.untilRecital && !e.untilBand){ e.path = e.then(); e.then = null; if (e.hold) { e.wait = e.hold; e.hold = 0; } }
  }
  V.extras = V.extras.filter(e => e.ttl > 0 && (e.path.length || e.then || e.wait > 0 || e.stay));
}

/* ── cars, pedestrians, bus ── */
function spawnCar(stop=false){
  const vr = viewWorldRect();
  const right = stop || Math.random() < 0.5;    // near lane drives right
  const x = right ? Math.min(-30, vr.x1-30) : Math.max(430, vr.x2+30);
  V.cars.push({ x, y: right ? 606 : 630, dir: right?1:-1, v: 42+rand(-6,8), col: pick(TH.cars || CAR_COLS),
    stopAt: stop ? rand(120,185) : null, wait: stop ? rand(1.2,2.2) : 0, len: 11 });
}
function updateCars(dt){
  const vr = viewWorldRect();
  for (const car of V.cars){
    if (car.stopAt !== null && car.dir>0 && car.x < car.stopAt && car.x + car.v*dt >= car.stopAt){ car.x = car.stopAt; car.stopAt = null; car.stopped = car.wait; }
    if (car.stopped > 0){ car.stopped -= dt; continue; }
    // queue behind the bus when it's at the stop
    const bx = busX();
    if (car.dir>0 && bx !== null && car.x < bx-34 && car.x + car.v*dt > bx-36){ continue; }
    car.x += car.dir*car.v*dt;
  }
  V.cars = V.cars.filter(c => c.dir>0 ? c.x < Math.max(460, vr.x2+40) : c.x > Math.min(-60, vr.x1-40));
}
function busX(){
  const P = BUS_PARK_X;
  if (S.bus.phase === "away"){
    const T = CONFIG.BUS_TRIP, e = T - S.bus.t;
    if (e < 2.5) return P + e*e*28;
    if (S.bus.t < 2.5) return P - S.bus.t*S.bus.t*28;
    return null;
  }
  if (windowOpen()){
    const w = seasonPos() - (CONFIG.SEASON_PERIOD - CONFIG.SEASON_WINDOW);
    return w < 2 ? P - (2-w)*(2-w)*40 : P;
  }
  if (V.busLeaveAt !== null){
    const since = S.stats.playSec - V.busLeaveAt;
    if (since < 0) return P;
    if (since < 3) return P + since*since*28;
  }
  return null;
}

/* ── floaters (screen-space text, stamps, notes) ── */
function floatText(x, y, text, color="#201A12", opts={}){
  V.floaters.push(Object.assign({ kind:"text", x, y, text, color, t:0, life:1.6, size:12, rise:22 }, opts));
}
function floatStamp(x, y, text, tone, delay=0, quiet=false){
  V.floaters.push({ kind:"stamp", x, y, text, color: tone==="brass" ? "#A87B1F" : "#9E2B25", t:-delay, life:2.4, rot: rand(-0.25,0.25) });
  if (!V.reduced && !quiet) setTimeout(()=>note(tone==="brass"?784:text==="NOT YET"?196:523, 0, 0.08, 0.03, "square"), delay*1000);
}
// the world y band that's on screen between the HUD and the bottom bar, with room for a stamp
function stampBand(){
  const ins = viewInsets();
  return [toWorld(VW/2, ins.top + 30)[1], toWorld(VW/2, VH - ins.bot - 30)[1]];
}
// n spots for exam stamps over the front courtyard, from the gate inward. Best-candidate
// sampling keeps them roughly a stamp apart on screen at any zoom; when they can't all fit
// they still spread as far apart as the space allows, and the stagger keeps them legible.
function stampSpots(n){
  const vr = viewWorldRect(), pad = 24/V.cam.z;
  let x1 = Math.max(COURT.x+8, vr.x1+pad), x2 = Math.min(COURT.x+COURT.w-8, vr.x2-pad);
  const [yt, yb] = stampBand();
  let y1 = Math.max(COURT.y+COURT.h-140, vr.y1+pad, yt), y2 = Math.min(576, vr.y2-pad, yb);
  if (x2-x1 < 10){ x1 = 160; x2 = 240; }
  if (y2-y1 < 10){ y1 = 470; y2 = 576; }
  const out = [], rnd = mulberry32(Math.floor(S.stats.playSec*1000) & 0xffff);
  for (let i=0;i<n;i++){
    let best = null, bd = -1;
    for (let k=0;k<24;k++){
      const p = [x1 + rnd()*(x2-x1), y1 + rnd()*(y2-y1)];
      const d = out.length ? Math.min(...out.map(q=>Math.hypot(q[0]-p[0], q[1]-p[1]))) : 0;
      if (d > bd){ bd = d; best = p; }
    }
    out.push(best);
  }
  return out.sort((a,b)=>b[1]-a[1]);                 // nearest the gate first
}
function noteBurst(x, y, color="#A87B1F"){ V.floaters.push({ kind:"text", x, y, text:"♪", color, t:0, life:1.3, size:11, rise:16, drift:rand(-6,6) }); }

function updateFloaters(dt){
  for (const f of V.floaters) f.t += dt;
  V.floaters = V.floaters.filter(f => f.t < f.life);
  // practising students hum the occasional note (only when zoomed in enough to see it)
  if (V.cam.z > 1.5 && !V.reduced){
    V.noteAcc = (V.noteAcc||0) + dt;
    if (V.noteAcc > 0.35){
      V.noteAcc = 0;
      const prac = [...V.agents.values()].filter(a=>a.practising);
      if (prac.length){ const a = pick(prac); noteBurst(a.x, a.y-3, a.color); }
    }
  }
}

/* ── ambient traffic: busier academy → busier street ── */
function ambient(dt){
  const n = S.students.length;
  V.carAcc = (V.carAcc||0) + dt*(0.05 + n*0.012);
  while (V.carAcc > 1){ V.carAcc -= 1; spawnCar(Math.random()<0.25); }
  V.pedAcc = (V.pedAcc||0) + dt*(0.04 + Math.min(0.6, S.renown/3000) + n*0.004);
  while (V.pedAcc > 1){
    V.pedAcc -= 1;
    const vr = viewWorldRect(), l = Math.random()<0.5;
    const x0 = l ? vr.x1-8 : vr.x2+8, x1 = l ? vr.x2+12 : vr.x1-12, y = 642 + rand(-2,2);
    spawnExtra({ x:x0, y, path:[[x1,y]], speed: 14+rand(0,8), ttl: 120, phone: Math.random() < 0.2 });
  }
}

/* ── sound ──
   Everything goes through three gain buses: master → destination, with a sound
   effects bus and a music bus feeding it. The HUD ♪ is a master mute; Office →
   Settings switches effects and music on and off separately. */
const MUTE_KEY = "gradeExpectations.muted", SFX_KEY = "gradeExpectations.sfx", MUSIC_KEY = "gradeExpectations.music";
let AC = null, muted = false, sfxOn = true, musicOn = true, BUS = null;
try { muted = localStorage.getItem(MUTE_KEY) === "1"; sfxOn = localStorage.getItem(SFX_KEY) !== "0"; musicOn = localStorage.getItem(MUSIC_KEY) !== "0"; } catch(e){}
function ac(){
  if (!AC) try {
    AC = new (window.AudioContext||window.webkitAudioContext)();
    const master = AC.createGain(), sfx = AC.createGain(), music = AC.createGain();
    // the music sounds as if from down the corridor: a low-pass that opens as you zoom
    // in, and a short, dark echo standing in for the room
    const tone = AC.createBiquadFilter(); tone.type = "lowpass"; tone.frequency.value = 1400; tone.Q.value = 0.4;
    const echo = AC.createDelay(1), fb = AC.createGain(), damp = AC.createBiquadFilter(), wet = AC.createGain();
    echo.delayTime.value = 0.29; fb.gain.value = 0.32; damp.type = "lowpass"; damp.frequency.value = 1100; wet.gain.value = 0.35;
    music.connect(tone); tone.connect(master); tone.connect(echo); echo.connect(damp); damp.connect(fb); fb.connect(echo); damp.connect(wet); wet.connect(master);
    sfx.connect(master); master.connect(AC.destination);
    BUS = { master, sfx, music, tone };
    syncAudio();
  } catch(e){}
  return AC;
}
// apply the switches to the buses (a gentle fade, so a held pad doesn't click off)
function syncAudio(){
  if (!BUS) return;
  const t = AC.currentTime;
  BUS.master.gain.setTargetAtTime(muted ? 0 : 1, t, 0.05);
  BUS.sfx.gain.setTargetAtTime(sfxOn ? 1 : 0, t, 0.05);
  if (!musicOn){ BUS.music.gain.setTargetAtTime(0, t, 0.05); amb.level = 0; }      // otherwise the music sets its own level
}
function sfxLive(){ const c = ac(); return c && !muted && sfxOn && c.state === "running" ? c : null; }
function note(freq, t0=0, dur=0.16, gain=0.07, type="triangle"){
  const c = sfxLive(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, c.currentTime+t0);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime+t0+dur);
  o.connect(g).connect(BUS.sfx);
  o.start(c.currentTime+t0); o.stop(c.currentTime+t0+dur+0.02);
}
const SCALE = [262,294,330,349,392,440,494,523];
function sndClick(){ note(660,0,0.07,0.035,"sine"); }
function sndArp(fs){ fs.forEach((f,i)=>note(f, i*0.09, 0.22, 0.06)); }
function sndFail(){ note(196,0,0.3,0.05,"sawtooth"); note(185,0.12,0.35,0.045,"sawtooth"); }
// a short burst of noise, shaped by a filter (hiss, thump, brush)
let _noise = null;
function noiseBuf(c){
  if (!_noise){ _noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = _noise.getChannelData(0); for (let i=0;i<d.length;i++) d[i] = Math.random()*2-1; }
  return _noise;
}
function noise(c, out, t, dur, type, freq, q, gain, attack=0.01){
  const n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  n.buffer = noiseBuf(c); f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t+attack); g.gain.exponentialRampToValueAtTime(0.0001, t+dur);
  n.connect(f).connect(g).connect(out); n.start(t); n.stop(t+dur+0.05);
}
// a struck bell: a few inharmonic partials ringing down
function bell(c, out, t, f, gain, dur=1.4){
  for (const [r, a] of [[1,1],[2.76,0.45],[5.4,0.22],[8.9,0.1]]){
    const o = c.createOscillator(), g = c.createGain();
    o.type = "sine"; o.frequency.value = f*r;
    g.gain.setValueAtTime(gain*a, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur/Math.sqrt(r));
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05);
  }
}
// the exam transport pulls up: a carriage bell for the coach and the omnibus, an
// air-brake hiss and a door chime for the buses, a soft horn for the airship
function sndArrival(){
  const c = sfxLive(); if (!c) return;
  const t = c.currentTime, v = ERAS[S.era||0].vehicle;
  if (v === "coach" || v === "omnibus"){
    noise(c, BUS.sfx, t, 0.25, "bandpass", 900, 0.8, 0.015);                            // wheels on cobbles
    bell(c, BUS.sfx, t+0.05, 1320, 0.03); bell(c, BUS.sfx, t+0.38, 1320, 0.025);
  } else if (v === "airship"){
    for (const [f, d] of [[196, 0], [247, 0.05]]){
      const o = c.createOscillator(), g = c.createGain();
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t+d); g.gain.linearRampToValueAtTime(0.035, t+d+0.25); g.gain.exponentialRampToValueAtTime(0.0001, t+d+1.4);
      o.connect(g).connect(BUS.sfx); o.start(t+d); o.stop(t+d+1.5);
    }
  } else {
    noise(c, BUS.sfx, t, 0.75, "highpass", 2600, 0.6, 0.03, 0.02);                      // pssssh
    noise(c, BUS.sfx, t, 0.18, "lowpass", 180, 0.7, 0.05);                              // the thunk as it settles
    bell(c, BUS.sfx, t+0.55, 988, 0.018, 0.7); bell(c, BUS.sfx, t+0.75, 784, 0.018, 0.9);
  }
}
// a recital begins: a warm major chord swelling up and dying away
function sndSwell(root=196){
  const c = sfxLive(); if (!c) return;
  const t = c.currentTime, f = c.createBiquadFilter(), g = c.createGain();
  f.type = "lowpass"; f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1800, t+0.9); f.frequency.linearRampToValueAtTime(700, t+2.6);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t+0.9); g.gain.exponentialRampToValueAtTime(0.0001, t+2.8);
  f.connect(g).connect(BUS.sfx);
  for (const r of [1, 1.25, 1.5, 2, 2.5]) for (const det of [-6, 6]){
    const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = root*r; o.detune.value = det;
    const og = c.createGain(); og.gain.value = 0.12; o.connect(og).connect(f); o.start(t); o.stop(t+2.9);
  }
}
// picking up a dropped surprise: a soft rubber-stamp thump and a coin's ping
function sndPickup(){
  const c = sfxLive(); if (!c) return;
  const t = c.currentTime;
  noise(c, BUS.sfx, t, 0.09, "lowpass", 260, 1, 0.06, 0.003);
  bell(c, BUS.sfx, t+0.06, 1976, 0.02, 0.5); bell(c, BUS.sfx, t+0.14, 2637, 0.016, 0.6);
}

/* ── ambient music: distant practice drifting out of the rooms ──
   A slow I–vi–IV–V in each era's key; on each beat there's a chance of a soft
   pentatonic arpeggio note, more often the more rooms are busy. It is louder (and
   brighter) as you zoom in, and silent when nobody is practising. Each era has its
   own instrument. */
const MUSIC = {
  salon:    { key:57, bpm:76, voice:"harpsichord" },   // A
  grand:    { key:55, bpm:66, voice:"strings", pad:true },   // G
  deco:     { key:58, bpm:84, voice:"vibes" },         // B flat
  concrete: { key:53, bpm:72, voice:"rhodes", pad:true },    // F
  harbour:  { key:60, bpm:80, voice:"pluck" },         // C
  cloud:    { key:62, bpm:60, voice:"rhodes", pad:true, padVoice:"glass" },   // D
};
const CHORDS = [[0,4,7],[9,12,16],[5,9,12],[7,11,14]];       // I vi IV V (semitones above the key)
const PENTA = [0,2,4,7,9];
const midiHz = m => 440*Math.pow(2, (m-69)/12);
const amb = { next:0, beat:0, level:0, last:null };
function musicVoice(c, out, t, f, kind, v){
  const g = c.createGain(); g.connect(out);
  const osc = (type, freq, det=0)=>{ const o = c.createOscillator(); o.type = type; o.frequency.value = freq; o.detune.value = det; return o; };
  if (kind === "harpsichord"){
    // a plucked, bright string: sawtooth through a filter that closes fast
    const o = osc("sawtooth", f), o2 = osc("square", f*2, 4), fl = c.createBiquadFilter();
    fl.type = "lowpass"; fl.frequency.setValueAtTime(f*9, t); fl.frequency.exponentialRampToValueAtTime(f*1.5, t+0.35);
    const g2 = c.createGain(); g2.gain.value = 0.25; o2.connect(g2).connect(fl); o.connect(fl); fl.connect(g);
    g.gain.setValueAtTime(v*0.55, t); g.gain.exponentialRampToValueAtTime(0.0001, t+0.9);
    o.start(t); o2.start(t); o.stop(t+1); o2.stop(t+1);
  } else if (kind === "strings"){
    // bowed strings: detuned saws, a slow bow-in and a long fade
    const fl = c.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = f*3; fl.connect(g);
    for (const d of [-7, 7]){ const o = osc("sawtooth", f, d); o.connect(fl); o.start(t); o.stop(t+2.4); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v*0.32, t+0.28); g.gain.exponentialRampToValueAtTime(0.0001, t+2.2);
  } else if (kind === "vibes"){
    // a vibraphone: sine with a fourth-harmonic strike and a slow tremolo
    const o = osc("sine", f), o2 = osc("sine", f*4), lfo = osc("sine", 5.5), lg = c.createGain(), trem = c.createGain();
    lg.gain.value = 0.3; lfo.connect(lg).connect(trem.gain); trem.gain.value = 0.7;
    const g2 = c.createGain(); g2.gain.setValueAtTime(0.2, t); g2.gain.exponentialRampToValueAtTime(0.0001, t+0.15);
    o.connect(trem); o2.connect(g2).connect(trem); trem.connect(g);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t+1.8);
    for (const x of [o, o2, lfo]){ x.start(t); x.stop(t+1.9); }
  } else if (kind === "rhodes"){
    // an electric piano: a sine whose FM bark fades into a clean, bell-ish tine
    const o = osc("sine", f), m = osc("sine", f), mg = c.createGain(), tine = osc("sine", f*7, 3), tg = c.createGain();
    mg.gain.setValueAtTime(f*1.6, t); mg.gain.exponentialRampToValueAtTime(f*0.05, t+0.8);
    m.connect(mg).connect(o.frequency);
    tg.gain.setValueAtTime(0.06, t); tg.gain.exponentialRampToValueAtTime(0.0001, t+0.3); tine.connect(tg).connect(g);
    o.connect(g);
    g.gain.setValueAtTime(v*0.9, t); g.gain.exponentialRampToValueAtTime(0.0001, t+2);
    for (const x of [o, m, tine]){ x.start(t); x.stop(t+2.1); }
  } else if (kind === "pad" || kind === "glass"){
    // a held synth pad under the chord: soft saws (or glassy sines in the clouds)
    const fl = c.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = kind === "glass" ? 2400 : 900; fl.connect(g);
    for (const d of [-9, 9]){ const o = osc(kind === "glass" ? "sine" : "sawtooth", f, d); o.connect(fl); o.start(t); o.stop(t+v.len+0.1); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v.gain, t+v.len*0.4); g.gain.linearRampToValueAtTime(0.0001, t+v.len);
  } else {
    // a soft synth pluck
    const o = osc("triangle", f), fl = c.createBiquadFilter();
    fl.type = "lowpass"; fl.frequency.setValueAtTime(f*6, t); fl.frequency.exponentialRampToValueAtTime(f*1.2, t+0.5);
    o.connect(fl).connect(g);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t+1.1);
    o.start(t); o.stop(t+1.2);
  }
}
function updateAmbience(){
  const c = AC;
  if (!c || !BUS || c.state !== "running") return;
  if (muted || !musicOn){ amb.next = 0; amb.level = 0; return; }
  const m = MUSIC[ERAS[S.era||0].id] || MUSIC.harbour, beat = 60/m.bpm;
  // how close the camera is (1 right in among the rooms, 0 from the clouds) and how busy
  const near = clamp(1 - Math.log(V.cam.dist/60)/Math.log(1400/60), 0, 1);
  let busy = 0; for (const a of V.agents.values()) if (a.practising) busy++;
  const want = busy ? (0.18 + 0.82*Math.pow(near, 1.3))*Math.min(1, 0.35 + busy/10) : 0;
  amb.level += (want - amb.level)*0.08;
  BUS.music.gain.setTargetAtTime(amb.level*0.9, c.currentTime, 0.4);
  BUS.tone.frequency.setTargetAtTime(700 + 3300*near, c.currentTime, 0.4);
  if (!busy){ amb.next = 0; return; }
  // schedule the beats that fall in the next quarter second
  if (amb.next < c.currentTime) amb.next = c.currentTime + 0.05;
  while (amb.next < c.currentTime + 0.25){
    const t = amb.next, bar = Math.floor(amb.beat/4), chord = CHORDS[bar % 4];
    if (amb.beat % 4 === 0 && m.pad)
      for (const st of chord) musicVoice(c, BUS.music, t, midiHz(m.key - 12 + st), m.padVoice || "pad", { len: beat*4.2, gain: 0.018 });
    // the arpeggio: a chord tone on the strong beats, a pentatonic neighbour between
    const p = Math.min(0.85, 0.3 + busy*0.05);
    for (const half of [0, 0.5]) if (Math.random() < p*(half ? 0.55 : 1)){
      let st;
      if (!half){ st = chord[(amb.beat + Math.floor(Math.random()*2)) % 3]; }
      else { const base = amb.last ?? chord[0]; const i = PENTA.indexOf(((base%12)+12)%12); st = PENTA[(Math.max(0,i) + (Math.random()<0.5 ? 1 : 4)) % 5] + (base >= 12 ? 12 : 0); }
      amb.last = st;
      const oct = Math.random() < 0.3 ? 12 : 0;
      musicVoice(c, BUS.music, t + half*beat + Math.random()*0.02, midiHz(m.key + st + oct), m.voice, 0.05*(0.75 + Math.random()*0.25));
    }
    amb.next += beat; amb.beat++;
  }
}

/* ── event handling from the game logic ── */
function onGameEvent(type, d){
  switch (type){
    case "enrol": {
      spawnArrival(d.s);
      V.enrolNote = ((V.enrolNote||0)+1) % SCALE.length;
      if (!d.auto || Math.random()<0.2) note(SCALE[V.enrolNote], 0, 0.12, 0.04, "sine");
      break;
    }
    case "leave": {
      const a = V.agents.get(d.s.id);
      const x = a ? a.x : 200, y = a ? a.y : 560;
      const from = a && !a.hidden ? [a.x,a.y] : (d.kind==="grad" ? BUS_DOOR : [200,560]);
      if (d.kind === "dropout"){
        const back = a ? a.path.concat(routeBetween(a.goal, "gate")) : [];
        spawnExtra({ x:from[0], y:from[1], color:"#8F8A82", skin:a?a.skin:pick(SKINS), path: back.concat(leaverPath()), speed: 16, ttl: 90, fade:true, kid:true, inst:d.s.instrument, cloud:true });
        floatText(x, y-4, "quit", "#9E2B25", { size:11 });
        toast(d.msg, "red"); sndFail();
      } else if (d.kind === "moved"){
        // off into the world with a suitcase: no fanfare, a quiet line in the log
        spawnExtra({ x:BUS_DOOR[0], y:BUS_DOOR[1], color:pick(COAT_COLS), skin:a?a.skin:pick(SKINS), inst:d.s.instrument,
          path: [[BUS_DOOR[0]+rand(20,40), 589], [BUS_DOOR[0]+(Math.random()<0.5?-1:1)*rand(90,150), 592]], speed: 18, ttl: 90, fade:true, kid:true });
        floatText(BUS_DOOR[0], BUS_DOOR[1]-8, "Moves on", "#6E5A3A", { size:11, life:2 });
      } else {
        spawnExtra({ x:BUS_DOOR[0], y:BUS_DOOR[1], color:"#A87B1F", skin:a?a.skin:pick(SKINS), path: [[BUS_DOOR[0]+rand(30,50), 588], [BUS_DOOR[0]+rand(60,120), 592]], speed: 15, ttl: 90, fade:true, kid:true, look2:"grad" });
        floatText(BUS_DOOR[0], BUS_DOOR[1]-8, "🎓 Graduate!", "#6E4E0E", { size:14, life:2.6, serif:true });
        toast(d.msg, "gold"); sndArp([262,330,392,523,659]);
      }
      V.agents.delete(d.s.id);
      break;
    }
    case "pep": {
      const a = V.agents.get(d.s.id);
      if (a) floatText(a.x, a.y-4, "♪", "#3E7A4E", { size:13, life:1.1 });
      sndClick(); break;
    }
    case "board": break;
    case "window": {
      if (d.open){ toast(`The exam ${vehicle()} has arrived — send anyone who's ready.`); sndArrival(); }
      else if (d.riders){
        for (const id of S.bus.riders){ const a = V.agents.get(id); if (a){ a.hidden = true; a.path = []; a.x = BUS_DOOR[0]; a.y = BUS_DOOR[1]; a.goal = "bus"; } }
      } else V.busLeaveAt = S.stats.playSec;
      break;
    }
    case "results": {
      V.busLeaveAt = S.stats.playSec + 3.2;
      // the stamps land across the front courtyard (as much of it as is on screen),
      // rippling in from the gate: a big cohort cascades over a second and a half
      const list = d.list.slice(0, 24), spots = stampSpots(list.length);
      const spread = Math.min(1.5, 0.16*Math.max(0, list.length-1));
      list.forEach((r,i)=>{
        const [x,y] = spots[i];
        floatStamp(x, y, r.text, r.tone, 0.35 + (list.length > 1 ? spread*i/(list.length-1) : 0), i >= 12);
      });
      if (d.fee) floatText(200, Math.min(566, stampBand()[1] - 4/V.cam.z), "+"+fm$(d.fee), "#6E4E0E", { size:16, life:3, rise:26, t:-(0.35 + spread*0.6) });
      const bits = [`<b>${d.pass} passed</b>`];
      if (d.hd) bits.push(`${d.hd} HD`);
      if (d.fail) bits.push(`${d.fail} not yet`);
      if (d.moved) bits.push(`${d.moved} moved on`);
      if (d.pass+d.fail) toast(`Exam results: ${bits.join(" · ")} · +${fm$(d.fee)}`, d.hd||d.grad ? "gold" : "");
      if (d.pass) sndArp(d.hd ? [330,415,494,659] : [392,523]); else if (d.fail) sndFail();
      break;
    }
    case "recital": {
      // a recital booked while the last one is still on (the cooldown is shorter than
      // a show) joins it: no second crowd squeezing into the same chairs
      if (V.recital){ floatText(HALL.x+HALL.w/2, HALL.y-4, "Encore!", "#6E4E0E", { size:14, life:2.4, serif:true }); sndSwell(247); break; }
      // up to seven performers, one of each instrument where possible
      const pool = S.students.filter(s=>!s.onBus).sort((a,b)=>b.grade-a.grade || a.id-b.id), perf = [], seen = new Set();
      for (const s of pool) if (perf.length < HALL_COLS && !seen.has(s.instrument)){ perf.push(s.id); seen.add(s.instrument); }
      for (const s of pool) if (perf.length < HALL_COLS && !perf.includes(s.id)) perf.push(s.id);
      V.recital = { perf, on:null, played:new Set(), t:0, gap:1.5, playT:0 };
      // the audience: families walk in from the street and take the rows behind
      // one person per chair: only the seats nobody from an earlier show is still in
      const taken = new Set(V.extras.filter(e=>e.seat !== undefined).map(e=>e.seat)), free = [];
      for (let k=HALL_COLS; k<HALL_COLS*HALL_ROWS; k++) if (!taken.has(k)) free.push(k);
      const aud = Math.min(free.length, 6 + Math.round(S.students.length*0.6)), gap = Math.min(0.18, 6/Math.max(1,aud));
      for (let i=0;i<aud;i++){
        const seat = free[i], inPath = hallPath(seat), out = inPath.slice(0, -1).reverse();
        spawnExtra({ x: 200 + (Math.random()<0.5?-1:1)*rand(30,110), y: 595, wait: i*gap, hideWhileWaiting:true, fade:true,
          path: [[200,592],[200,586]].concat(inPath), speed: 26, untilRecital:true, seat,
          then: ()=>out.concat(leaverPath()), ttl: 400, phone: Math.random() < 0.45 });
      }
      // the accompanist arrives first, in concert black, and climbs the stage steps to the grand
      const accIn = [F,[LW,562],[LW,HALL_DOOR_Y],[HALL.x+HALL.w,HALL_DOOR_Y],[HALL_AISLE,HALL_DOOR_Y],[HALL_AISLE,494.5],[STAGE[0],494.5],[STAGE[0],490.5],[ACC.bench[0],490.5],ACC.bench];
      spawnExtra({ x: 200 - rand(40,90), y: 595, path: [[200,592],[200,586]].concat(accIn), speed: 30, untilRecital:true, accomp:true,
        color:"#1E1E24", then: ()=>accIn.slice(0,-1).reverse().concat(leaverPath()), ttl: 400 });
      floatText(HALL.x+HALL.w/2, HALL.y-4, S.legends.length ? hallName()+"!" : "Recital!", "#6E4E0E", { size:14, life:2.4, serif:true });
      sndSwell(); break;
    }
    case "residency": {
      V.masterUntil = V.t + 9;
      S.students.filter(isSenior).slice(0, 60).forEach((st,i)=>{ const s = ROOM_SLOTS[st.room]; if (s) setTimeout(()=>noteBurst(s.x+s.w/2, s.y+s.h/2, "#C9962E"), i*30); });
      break;
    }
    case "masterclass": {
      V.masterUntil = V.t + 9;
      S.students.slice(0, 60).forEach((st,i)=>{ const s = ROOM_SLOTS[st.room]; if (s) setTimeout(()=>noteBurst(s.x+s.w/2, s.y+s.h/2, "#A87B1F"), i*25); });
      sndArp([392,494]); break;
    }
    case "built": {
      if (d.what === "roomup") for (const i of d.rooms.slice(0, 10)){ const s = ROOM_SLOTS[i]; if (s) floatText(s.x+s.w/2, s.y+s.h/2, d.tier === 2 ? "Concert spec" : "Panelled", "#6E4E0E", { size:11 }); }
      if (d.what === "room"){ V.built[d.i] = V.t; const s = ROOM_SLOTS[d.i]; floatText(s.x+s.w/2, s.y+s.h/2, "Room ready", "#6E4E0E", { size:12 }); }
      V.staticDirty = true; fitCamera(); sndClick(); sheetDirty = true;
      break;
    }
    case "event": toast(d.e.txt); renderFx(); break;
    case "fx": renderFx(); break;
    case "excuse": ticker(d.text, !!d.news); break;
    case "reset": V.recital = null; V.band = null; V.agents.clear(); V.extras = []; V.floaters = []; V.built = {}; V.busLeaveAt = null; V.staticDirty = true; fitCamera(); sheetDirty = true; break;
    case "tier": V.staticDirty = true; toast(`🏛 Your academy is now a <b>${d.name}</b>.`, "gold"); sndArp([262,330,392,523,659,784]);
      floatText(200, 470, d.name+"!", "#6E4E0E", { size:17, life:3.2, rise:34, serif:true }); break;
    case "prestige": showEraCard(d); sndArp([262,330,392,523,659,784]); break;
    case "offline": toast(`Welcome back — ${fm$(d.gain)} in tuition while you were away.`, "gold"); break;
  }
}

