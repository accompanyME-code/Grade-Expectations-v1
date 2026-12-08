"use strict";
/* ══════════════════════════════════════════════════════════
   REUSED FROM v2.3 (injected at build time, not retyped)
══════════════════════════════════════════════════════════ */
/*@@DATA@@*/
/*@@INSTRUMENTS@@*/

/* ══════════════════════════════════════════════════════════
   CONFIG — every tunable lives here
══════════════════════════════════════════════════════════ */
const CONFIG = {
  GRADES: ["Preliminary","Grade 1","Grade 2","Grade 3","Grade 4","Grade 5","Grade 6","Grade 7","Grade 8","AMusA","LMusA"],
  GRADE_COLORS: ["#8A8F98","#7B9E87","#5E9E6F","#3F8F8C","#3F6FA8","#5E5EA8","#7E4FA8","#A84F8F","#B8474C","#C06A2E","#A87B1F"],
  REQ_BASE: 25, REQ_GROWTH: 2.45, OVERCAP: 1.30,
  PRACTICE_BASE: 1.0, GRADE_FOCUS: 1.45, UNSUPERVISED: 0.35,
  FOUNDER_COVERS: 4, TEACHER_COVERS: 5,
  TEACHER_COST: 120, TEACHER_COST_G: 1.42,
  TEACHER_SALARY: 0.30, TEACHER_SALARY_G: 1.12,
  TUITION_BASE: 0.25, TUITION_G: 1.45, GRANT: 0.15,
  FEE_BASE: 30, FEE_G: 2.2, RENOWN_BASE: 5, RENOWN_G: 1.65,
  HONOURS: [["Pass",1],["Credit",1.6],["Distinction",2.6],["High Distinction",4.2]],
  START_MONEY: 60,
  ROOM_CAP: 4, ROOM_COST: 50, ROOM_COST_G: 1.6,
  ENQ_MAX: 6, ENQ_RATE: 0.25, HOLD_GAP: 0.2,
  MOT_DECAY: 0.30, MOT_DECAY_GRADE: 0.022, MOT_LOW: 35, DROPOUT_SECS: 22,
  PEP_GAIN: 30, PEP_CD: 15, DEPUTY_GAP: 1.2,
  MASTER_SECS: 7, MASTER_CD: 20,
  RECITAL_CD: 45, RECITAL_MOT: 35, RECITAL_SHOW: 18,
  SEASON_PERIOD: 48, SEASON_WINDOW: 12, BUS_TRIP: 7,
  EXAM_MIN_READY: 0.60, PASS_FLOOR: 0.75, FAIL_PROG_LOSS: 0.15, FAIL_MOT_LOSS: 25,
  ALUMNI_MULT: 0.04, LEGACY_MULT: 0.10, PRESTIGE_MIN_ALUMNI: 3,
  EVENT_GAP: [55,115], EXCUSE_GAP: [18,34], SURPRISE_GAP: [18,40], SURPRISE_TTL: 22,
  OFFLINE_CAP_H: 8, OFFLINE_EFF: 0.6, AUTOSAVE_S: 5,
};
const TIERS = ["Home Piano Studio","Suburban Music School","City Academy","State Conservatorium","National Institute of Music"];

const FACILITIES = [
  { id:"piano",   name:"Grand Piano",          desc:"All practice ×1.15",                     base:300, g:2.6, max:6 },
  { id:"library", name:"Sheet Music Library",  desc:"Exam fees & renown ×1.15",               base:350, g:2.6, max:6 },
  { id:"metro",   name:"Metronome Cupboard",   desc:"Motivation decay −8%",                   base:120, g:2.1, max:8 },
  { id:"cafe",    name:"Bubble Tea Kiosk",     desc:"Motivation decay −15%. Non-negotiable.", base:500, g:1,   max:1 },
  { id:"hall",    name:"Recital Hall",         desc:"Unlocks recitals",                       base:400, g:1,   max:1 },
  { id:"dropoff", name:"Car Park & Drop-off",  desc:"Enquiries refill ×1.5, +4 max",          base:350, g:1,   max:1 },
];
const RESEARCH = [
  { id:"scales",     name:"Scales Every Day",     desc:"Practice +5%",                  base:100, g:1.8,  max:20 },
  { id:"newsletter", name:"Parent Newsletter",    desc:"Tuition +5%",                   base:120, g:1.8,  max:20 },
  { id:"stickers",   name:"Sticker Charts",       desc:"Motivation decay −4%",          base:150, g:1.7,  max:10 },
  { id:"phone",      name:"Enquiry Hotline",      desc:"Enquiries refill +20%",         base:180, g:1.7,  max:15 },
  { id:"aural",      name:"Aural Training",       desc:"Renown +10%",                   base:200, g:1.8,  max:20 },
  { id:"sight",      name:"Sight-reading Drills", desc:"Exam fees +5%",                 base:250, g:1.8,  max:20 },
  { id:"rooms",      name:"Bigger Rooms",         desc:"+1 place in every practice room", base:300, g:2.6, max:6 },
  { id:"clinic",     name:"Exam Prep Clinics",    desc:"Exam scores +2%",               base:600, g:2.2,  max:5 },
];
const AUTOMATIONS = [
  { id:"coordinator", name:"Exam Coordinator",    renown:250,  cash:1200,  desc:"Puts everyone at 100%+ on the exam bus" },
  { id:"deputy",      name:"Deputy Head",         renown:800,  cash:5000,  desc:"Pep-talks whoever is most miserable" },
  { id:"registrar",   name:"Enrolment Registrar", renown:2500, cash:25000, desc:"Runs the open day for you whenever there's a free seat" },
  { id:"impresario",  name:"Impresario",          renown:6000, cash:80000, desc:"Stages recitals whenever possible" },
];
const SURPRISES = [
  { kind:"folder", name:"lost music folder",  color:"#9E2B25", reward:"cash"   },
  { kind:"violin", name:"forgotten violin",   color:"#A85D2E", reward:"renown" },
  { kind:"tin",    name:"tin of biscuits",    color:"#3D6E8C", reward:"mot"    },
  { kind:"rosin",  name:"dropped rosin",      color:"#A87B1F", reward:"cash"   },
];

/* ══════════════════════════════════════════════════════════
   UTIL
══════════════════════════════════════════════════════════ */
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
const rand = (a,b)=>a+Math.random()*(b-a);
const pick = arr=>arr[Math.floor(Math.random()*arr.length)];
function fmt(n){
  if (n < 0) return "-" + fmt(-n);
  if (n < 1000) return (Math.round(n*10)/10).toString().replace(/\.0$/,"");
  const u = [["k",1e3],["M",1e6],["B",1e9],["T",1e12],["Qa",1e15],["Qi",1e18]];
  for (let i=u.length-1;i>=0;i--) if (n >= u[i][1]) return (n/u[i][1]).toFixed(n/u[i][1]<100?1:0)+u[i][0];
  return Math.round(n).toString();
}
const fm$ = n => "$" + fmt(n);
function hash(n){ n=(n^61)^(n>>>16); n=n+(n<<3); n=n^(n>>>4); n=Math.imul(n,0x27d4eb2d); n=n^(n>>>15); return n>>>0; }
function mulberry32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const talentNotes = t => "♪".repeat(clamp(1+Math.round((t-0.8)/0.15),1,5));

function pickInstrument(){ return pick(INSTRUMENTS).name; }
function instrumentOf(name){ return INSTRUMENTS.find(i=>i.name===name) || INSTRUMENTS[0]; }
function instrumentIcon(name, size=17){
  const ins = instrumentOf(name);
  const body = ins.stroke
    ? `<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="${ins.d}"/>`
    : `<path fill="currentColor" d="${ins.d}"/>`;
  return `<svg class="ins-ico" viewBox="0 0 24 24" width="${size}" height="${size}" style="color:${ins.color}" aria-hidden="true">${body}</svg>`;
}

/* ══════════════════════════════════════════════════════════
   CAMPUS GEOMETRY (world units; y grows downward)
══════════════════════════════════════════════════════════ */
const ROOM_SLOTS = (()=>{
  const s = [{ x:190, y:470, w:60, h:76, kind:"studio", door:[190,508] }];
  const rows = [424,382,340,298,256];
  for (const y of rows){
    s.push({ x:90,  y, w:58, h:42, kind:"innerW", door:[148,y+21] });
    s.push({ x:252, y, w:58, h:42, kind:"innerE", door:[252,y+21] });
  }
  for (const x of [90,145,200,255]) s.push({ x, y:212, w:55, h:40, kind:"north", door:[x+27.5,212] });
  for (const y of rows){
    s.push({ x:20,  y, w:58, h:42, kind:"outerW", door:[78,y+21] });
    s.push({ x:322, y, w:58, h:42, kind:"outerE", door:[322,y+21] });
  }
  for (let i=0;i<6;i++) s.push({ x:20+i*60, y:160, w:60, h:42, kind:"outerN", door:[50+i*60,202] });
  return s;
})();
const MAX_ROOMS = ROOM_SLOTS.length;
const HOUSE = { x:150, y:470, w:100, h:76 };           // reception (150–190) + studio slot 0
const COURT = { x:148, y:252, w:104, h:218 };
const HALL  = { x:18,  y:470, w:62,  h:86 };
const PARK  = { x:322, y:470, w:62,  h:86 };
const LIB   = { x:120, y:110, w:160, h:44 };
const SHED  = { x:262, y:486, w:38,  h:30 };
const KIOSK = [200, 300];
const ROAD  = { y1:598, y2:638 };
const BUS_PARK_X = 240, BUS_DOOR = [226,595];
const F=[200,562], R1=[170,546], R2=[170,508], R3=[170,470], R4=[170,459];
const LW=84, LE=316, LN=207;

function doorSide(kind){ return { studio:"L", innerW:"R", innerE:"L", north:"T", outerW:"R", outerE:"L", outerN:"B" }[kind]; }
function basePath(slot){
  const [dx,dy] = slot.door;
  switch (slot.kind){
    case "studio": return [F,R1,R2,[dx-4,dy],[dx+5,dy]];
    case "innerW": return [F,R1,R2,R3,R4,[dx+6,dy],[dx-5,dy]];
    case "innerE": return [F,R1,R2,R3,R4,[dx-6,dy],[dx+5,dy]];
    case "north":  { const lx = dx<200?LW:LE; return [F,[lx,562],[lx,LN],[dx,LN],[dx,dy+5]]; }
    case "outerW": return [F,[LW,562],[LW,dy],[dx-5,dy]];
    case "outerE": return [F,[LE,562],[LE,dy],[dx+5,dy]];
    case "outerN": { const lx = dx<200?LW:LE; return [F,[lx,562],[lx,LN],[dx,LN],[dx,dy-5]]; }
  }
}
function seatPos(slot, j, cap){
  const pad = 8, iw = slot.w-pad*2, ih = slot.h-pad*2;
  const cols = Math.max(1, Math.ceil(Math.sqrt(cap*iw/ih))), rows = Math.ceil(cap/cols);
  const c = j%cols, r = Math.floor(j/cols)%rows;
  // nudge seats away from the piano wall
  let ox=0, oy=0; const side = doorSide(slot.kind);
  if (side==="R") ox = 2; else if (side==="L") ox = -2; else if (side==="T") oy = -2; else oy = 2;
  return [slot.x+pad+iw*(c+.5)/cols+ox, slot.y+pad+ih*(r+.5)/rows+oy];
}
function courtSpot(seed){
  const h1 = hash(seed*7+3), h2 = hash(seed*13+11);
  let x = COURT.x+10 + h1%(COURT.w-20), y = COURT.y+10 + h2%(COURT.h-22);
  if (S && S.b.cafe && Math.hypot(x-KIOSK[0], y-KIOSK[1]) < 20) y += 26;
  return [x,y];
}
function hallSeat(i){
  const cols = 8, c = i%cols, r = Math.floor(i/cols);
  return [HALL.x+7+c*6.9, HALL.y+28+r*6.4];
}
function pathFromKey(key){
  const p = key.split(":");
  switch (p[0]){
    case "room":  { const slot = ROOM_SLOTS[+p[1]]; return basePath(slot).concat([seatPos(slot,+p[2],roomCap())]); }
    case "court": return [F,R1,R2,R3,R4,courtSpot(+p[1]*31 + (+p[2]))];
    case "hall":  return [F,[LW,562],[LW,513],[78,513],hallSeat(+p[1])];
    case "bus":   return [F,[200,586],BUS_DOOR];
    case "gate":  return [F,[200,586],[200,593]];
  }
  return [F];
}
const samePt = (a,b)=>Math.abs(a[0]-b[0])<0.01 && Math.abs(a[1]-b[1])<0.01;
function routeBetween(fromKey, toKey){
  const pb = pathFromKey(toKey);
  if (!fromKey) return [pb[pb.length-1]];
  const fa = fromKey.split(":"), ta = toKey.split(":");
  if (fa[0]==="court" && ta[0]==="court") return [pb[pb.length-1]];
  if (fa[0]==="room" && ta[0]==="room" && fa[1]===ta[1]) return [pb[pb.length-1]];
  const pa = pathFromKey(fromKey);
  let k = 0; while (k < pa.length-1 && k < pb.length-1 && samePt(pa[k],pb[k])) k++;
  const back = pa.slice(k).reverse();         // from current spot back to the fork
  back.shift();                                // we're already standing on the first one
  return back.concat([pa[k-1] || F], pb.slice(k));
}

/* ══════════════════════════════════════════════════════════
   STATE
══════════════════════════════════════════════════════════ */
let S = null;
function newGame(legacy=0, grads=[], stats=null){
  return {
    v: 2, t: Date.now(), money: CONFIG.START_MONEY, renown: 0, alumni: 0, legacy,
    students: [], teachers: 0, rooms: 1, nextId: 1,
    b: { piano:0, library:0, metro:0, cafe:0, hall:0, dropoff:0 },
    r: Object.fromEntries(RESEARCH.map(x=>[x.id,0])),
    auto: { registrar:false, coordinator:false, deputy:false, impresario:false },
    enq: CONFIG.ENQ_MAX, seasonT: 0, windowWas: false,
    bus: { phase:"idle", t:0, riders:[] },
    masterCd: 0, recitalCd: 0, recitalShow: 0, deputyT: 0,
    fx: [], strike: false, surprise: null,
    eventT: rand(...CONFIG.EVENT_GAP), excuseT: rand(...CONFIG.EXCUSE_GAP), surpriseT: rand(8,16),
    stats: stats || { passes:0, fails:0, hds:0, dropouts:0, recitals:0, earned:0, campuses:0, playSec:0, enrolled:0 },
    grads,
  };
}
// Visual/side-effect hook. The renderer listens; the simulator doesn't.
let emit = ()=>{};

/* ══════════════════════════════════════════════════════════
   DERIVED VALUES
══════════════════════════════════════════════════════════ */
function fxMult(key){ let m=1; for (const f of S.fx) if (f[key]) m*=f[key]; return m; }
function heritage(){ return (1+CONFIG.ALUMNI_MULT*S.alumni)*(1+CONFIG.LEGACY_MULT*S.legacy); }
function practiceMult(){ return Math.pow(1.15,S.b.piano)*(1+0.05*S.r.scales)*heritage()*fxMult("practice")*(S.strike?0.6:1); }
function feeMult(){ return Math.pow(1.15,S.b.library)*(1+0.05*S.r.sight)*heritage()*fxMult("fees"); }
function renownMult(){ return Math.pow(1.15,S.b.library)*(1+0.10*S.r.aural)*heritage()*fxMult("fees"); }
function tuitionMult(){ return 1+0.05*S.r.newsletter; }
function decayMult(){ return Math.pow(0.92,S.b.metro)*(S.b.cafe?0.85:1)*Math.pow(0.96,S.r.stickers)*fxMult("decay"); }
function roomCap(){ return CONFIG.ROOM_CAP + S.r.rooms; }
function capacity(){ return S.rooms*roomCap(); }
function enqMax(){ return CONFIG.ENQ_MAX + (S.b.dropoff?4:0); }
function enqRate(){ return CONFIG.ENQ_RATE*(1+0.2*S.r.phone)*(S.b.dropoff?1.5:1); }
function supervises(){ return CONFIG.FOUNDER_COVERS + CONFIG.TEACHER_COVERS*S.teachers; }
function coverage(){ return Math.min(1, supervises()/(S.students.length||1)); }
function reqFor(g){ return CONFIG.REQ_BASE*Math.pow(CONFIG.REQ_GROWTH,g); }
function motMult(s){ return 0.5 + 0.5*(s.mot/100); }
function baseRate(s){
  const cov = coverage();
  return CONFIG.PRACTICE_BASE*Math.pow(CONFIG.GRADE_FOCUS,s.grade)*s.talent*(cov+(1-cov)*CONFIG.UNSUPERVISED)*practiceMult();
}
// Slacking replaces v2's smooth motivation multiplier: a student is in the courtyard
// with probability (1 − motMult), so the expected rate matches v2 exactly.
function rateFor(s){ return (s.onBus || s.slack) ? 0 : baseRate(s); }
function readiness(s){ return s.prog/reqFor(s.grade); }
function roomCost(){ return CONFIG.ROOM_COST*Math.pow(CONFIG.ROOM_COST_G, S.rooms-1); }
function teacherCost(){ return CONFIG.TEACHER_COST*Math.pow(CONFIG.TEACHER_COST_G, S.teachers); }
function salaryTotal(){ let t=0; for (let i=0;i<S.teachers;i++) t += CONFIG.TEACHER_SALARY*Math.pow(CONFIG.TEACHER_SALARY_G,i); return t; }
function tuitionTotal(){ let t=0; for (const s of S.students) t += CONFIG.TUITION_BASE*Math.pow(CONFIG.TUITION_G,s.grade); return t*tuitionMult(); }
function netIncome(){ return tuitionTotal()+CONFIG.GRANT-salaryTotal(); }
function fCost(f){ return f.base*Math.pow(f.g, S.b[f.id]); }
function rCost(x){ return x.base*Math.pow(x.g, S.r[x.id]); }
function seasonPos(){ return S.seasonT % CONFIG.SEASON_PERIOD; }
function windowOpen(){ return seasonPos() >= CONFIG.SEASON_PERIOD - CONFIG.SEASON_WINDOW; }
function recitalCost(){ return 30 + 12*S.students.length; }
const TIER_ROOMS = [1, 3, 9, 17, 25];          // rooms needed for each title
function tierIndex(rooms=S.rooms){ let t=0; for (let i=0;i<TIER_ROOMS.length;i++) if (rooms >= TIER_ROOMS[i]) t=i; return t; }
function tierName(){ return TIERS[tierIndex()]; }
function campusLabel(){ return S.stats.campuses ? `${tierName()} · Campus ${S.stats.campuses+1}` : tierName(); }

/* ══════════════════════════════════════════════════════════
   STUDENTS
══════════════════════════════════════════════════════════ */
function makeStudent(grade=0){
  const talentFloor = 0.8 + Math.min(0.25, S.renown/4000*0.25);
  return { id:S.nextId++, name:pick(DATA.first)+" "+pick(DATA.last), instrument:pickInstrument(),
    grade, prog:0, mot:rand(70,95), talent:rand(talentFloor,1.4),
    pepCd:0, zeroT:0, entered:false, onBus:false, slack:false, slackT:rand(4,9), room:0, seat:0 };
}
function assignSeat(s){
  const cap = roomCap();
  const occ = Array.from({length:S.rooms}, ()=>new Set());
  for (const o of S.students) if (o!==s && o.room < S.rooms) occ[o.room].add(o.seat);
  let best = 0;
  for (let i=0;i<S.rooms;i++) if (occ[i].size < occ[best].size) best = i;
  let seat = 0; while (occ[best].has(seat)) seat++;
  s.room = best; s.seat = seat;
}
function intakeGrade(){
  const best = Math.max(0, ...S.students.map(s=>s.grade), S.grads.length?4:0);
  return clamp(Math.floor(best/3), 0, 5);
}
function enrol(auto=false){
  if (S.students.length >= capacity() || S.enq < 1) return false;
  S.enq -= 1;
  const s = makeStudent(intakeGrade());
  assignSeat(s);
  S.students.push(s); S.stats.enrolled++;
  emit("enrol", { s, auto });
  return true;
}
function removeStudent(s){ S.students = S.students.filter(x=>x.id!==s.id); }
function dropout(s){
  S.stats.dropouts++;
  removeStudent(s);
  const msg = `${s.name} quits to "focus on esports". The piano exhales.`;
  log(msg); emit("leave", { s, kind:"dropout", msg });
}
function pep(s){
  if (s.pepCd > 0 || s.onBus) return false;
  s.mot = clamp(s.mot + CONFIG.PEP_GAIN, 0, 100);
  s.zeroT = 0; s.pepCd = CONFIG.PEP_CD;
  s.slack = false; s.slackT = rand(6,10);
  emit("pep", { s });
  return true;
}

/* ══════════════════════════════════════════════════════════
   ACTIONS
══════════════════════════════════════════════════════════ */
function masterclass(){
  if (S.masterCd > 0 || !S.students.length) return;
  for (const s of S.students){
    if (s.onBus) continue;
    s.prog = Math.min(s.prog + baseRate(s)*motMult(s)*CONFIG.MASTER_SECS, reqFor(s.grade)*CONFIG.OVERCAP);
    s.mot = clamp(s.mot+4, 0, 100);
  }
  S.masterCd = CONFIG.MASTER_CD;
  log("Masterclass held. Everyone pretends to take notes; most actually do.");
  emit("masterclass", {});
}
function recital(auto=false){
  if (!S.b.hall || S.recitalCd > 0 || !S.students.length) return;
  const c = recitalCost(); if (S.money < c) return;
  S.money -= c;
  const tickets = c*1.25, ren = S.students.reduce((a,s)=>a+(s.grade+1),0)*renownMult();
  S.money += tickets; S.renown += ren; S.stats.recitals++;
  for (const s of S.students){ s.mot = clamp(s.mot+CONFIG.RECITAL_MOT, 0, 100); s.zeroT = 0; if (!s.onBus) s.slack = false; }
  S.recitalCd = CONFIG.RECITAL_CD; S.recitalShow = CONFIG.RECITAL_SHOW;
  log(`Recital: "${pick(DATA.recitals)}". Tickets ${fm$(tickets)}, renown +${fmt(ren)}.${auto?" (Impresario)":""}`, "gold");
  emit("recital", { tickets, ren });
}
function buyRoom(){
  if (S.rooms >= MAX_ROOMS) return false;
  const c = roomCost(); if (S.money < c) return false;
  S.money -= c; S.rooms++;
  emit("built", { what:"room", i:S.rooms-1 });
  if (tierIndex(S.rooms) > tierIndex(S.rooms-1)){ log(`🏛 The academy is now a ${tierName()}.`, "gold"); emit("tier", { name:tierName() }); }
  if (S.rooms===2 || S.rooms%5===0) log(`Practice room ${S.rooms} opens. The sawdust has barely settled.`);
  return true;
}
function hireTeacher(){
  const c = teacherCost(); if (S.money < c) return false;
  S.money -= c; S.teachers++;
  log(`Teacher #${S.teachers} hired. Salary joins the payroll immediately; gratitude pending.`);
  emit("built", { what:"teacher" }); return true;
}
function buyFacility(f){
  if (S.b[f.id] >= f.max) return false;
  const c = fCost(f); if (S.money < c) return false;
  S.money -= c; S.b[f.id]++;
  log(`${f.name} ${f.max===1?"installed":"acquired ("+S.b[f.id]+")"}.`);
  emit("built", { what:f.id }); return true;
}
function buyResearch(x){
  if (S.r[x.id] >= x.max) return false;
  const c = rCost(x); if (S.money < c) return false;
  S.money -= c; S.r[x.id]++;
  emit("built", { what:"r_"+x.id }); return true;
}
function buyAuto(a){
  if (S.auto[a.id] || S.renown < a.renown || S.money < a.cash) return false;
  S.money -= a.cash; S.auto[a.id] = true;
  log(`${a.name} appointed. The admin burden lightens.`);
  emit("built", { what:"auto" }); return true;
}

/* ── exams: the bus ── */
function canEnter(s){ return windowOpen() && !s.entered && !s.onBus && S.bus.phase!=="away" && readiness(s) >= CONFIG.EXAM_MIN_READY; }
function enterExam(s){
  if (!canEnter(s)) return false;
  s.entered = true; s.onBus = true; s.slack = false;
  S.bus.riders.push(s.id);
  emit("board", { s });
  return true;
}
function readyCount(){ let n=0; for (const s of S.students) if (readiness(s)>=1 && canEnter(s)) n++; return n; }
function sendReady(){ let n=0; for (const s of S.students) if (readiness(s)>=1 && canEnter(s)){ enterExam(s); n++; } return n; }
function resolveExams(){
  const res = { pass:0, fail:0, hd:0, grad:0, fee:0, ren:0, list:[] };
  for (const id of S.bus.riders){
    const s = S.students.find(x=>x.id===id); if (!s) continue;
    s.onBus = false; s.entered = false;
    const r = Math.min(readiness(s), CONFIG.OVERCAP);
    const score = r*(0.6+0.4*s.mot/100)*s.talent*(1+0.02*S.r.clinic) + rand(-0.06,0.06);
    if (score >= CONFIG.PASS_FLOOR){
      let h = 0; if (score>=1.15) h=3; else if (score>=1.02) h=2; else if (score>=0.9) h=1;
      passExam(s, h, res);
    } else failExam(s, res);
  }
  S.bus.riders = [];
  if (res.pass+res.fail){
    const bits = [`${res.pass} passed`];
    if (res.hd) bits.push(`${res.hd} High Distinction${res.hd>1?"s":""}`);
    if (res.fail) bits.push(`${res.fail} not yet`);
    log(`Exam results: ${bits.join(" · ")}. +${fm$(res.fee)}, +${fmt(res.ren)} renown.`, res.hd?"gold":"");
    log(`Examiner: "${pick(res.fail && Math.random()<0.4 ? DATA.failRemarks : DATA.passRemarks)}"`, "pen");
  }
  emit("results", res);
}
function passExam(s, h, res){
  const [hName, hMult] = CONFIG.HONOURS[h];
  const fee = CONFIG.FEE_BASE*Math.pow(CONFIG.FEE_G,s.grade)*feeMult();
  const ren = CONFIG.RENOWN_BASE*Math.pow(CONFIG.RENOWN_G,s.grade)*hMult*renownMult();
  S.money += fee; S.renown += ren; S.stats.passes++; S.stats.earned += fee;
  res.pass++; res.fee += fee; res.ren += ren; if (h===3){ res.hd++; S.stats.hds++; }
  if (s.grade >= CONFIG.GRADES.length-1){
    S.alumni++; res.grad++;
    S.grads.unshift({ name:s.name, talent:s.talent, instrument:s.instrument });
    if (S.grads.length > 40) S.grads.pop();
    removeStudent(s);
    const msg = `🎓 ${s.name} passes LMusA with ${hName} and GRADUATES. Alumni bonus +4%.`;
    log(msg, "gold");
    res.list.push({ s, text:"LMusA", tone:"brass" });
    emit("leave", { s, kind:"grad", msg });
  } else {
    if (h===3) log(`${s.name} takes a High Distinction in ${CONFIG.GRADES[s.grade]}.`, "gold");
    s.grade++; s.prog = 0; s.mot = clamp(s.mot+15,0,100); s.zeroT = 0;
    res.list.push({ s, text: h===3?"HD":h===2?"DIST":h===1?"CREDIT":"PASS", tone: h===3?"brass":"red" });
  }
}
function failExam(s, res){
  S.stats.fails++; res.fail++;
  s.prog *= (1-CONFIG.FAIL_PROG_LOSS);
  s.mot = clamp(s.mot-CONFIG.FAIL_MOT_LOSS,0,100);
  res.list.push({ s, text:"NOT YET", tone:"red" });
}

/* ── prestige ── */
function canPrestige(){ return S.alumni >= CONFIG.PRESTIGE_MIN_ALUMNI; }
function prestige(){
  if (!canPrestige()) return false;
  const gain = S.alumni, stats = S.stats; stats.campuses++;
  S = newGame(S.legacy + gain, S.grads, stats);
  emit("reset", {});
  enrolFree();
  log(`🏛 Campus ${stats.campuses+1} founded. +${gain} Legacy. The removalists broke one piano; we do not speak of it.`, "gold");
  emit("prestige", { gain });
  return true;
}
function enrolFree(){ S.enq += 1; enrol(true); }

/* ── flavour ── */
function fireEvent(){
  const e = pick(DATA.events);
  if (e.motAll) for (const s of S.students) s.mot = clamp(s.mot+e.motAll, 0, 100);
  if (e.cash) S.money += e.cash*(1+0.2*S.legacy)*Math.max(1, S.rooms/3);
  if (e.dur){
    const f = { label:e.txt.length>36 ? e.txt.slice(0,34)+"…" : e.txt, until:S.stats.playSec+e.dur };
    if (e.practice) f.practice = e.practice;
    if (e.decay) f.decay = e.decay;
    if (e.fees) f.fees = e.fees;
    S.fx.push(f);
  }
  log(e.txt);
  emit("event", { e });
}
function fireExcuse(){
  const c = S.students.filter(s=>s.slack && !s.onBus);
  if (!c.length) return;
  const s = pick(c);
  emit("excuse", { s, text:`${s.name.split(" ")[0]} ${pick(DATA.excuses)}` });
}
function spawnSurprise(){
  const kind = pick(SURPRISES);
  const spots = [
    ()=>[COURT.x+12+Math.random()*(COURT.w-24), COURT.y+14+Math.random()*(COURT.h-28)],
    ()=>[96+Math.random()*44, 478+Math.random()*70],
    ()=>[258+Math.random()*44, 524+Math.random()*28],
    ()=>[104+Math.random()*190, 564],
  ];
  const [x,y] = pick(spots)();
  S.surprise = { kind:kind.kind, x, y, ttl:CONFIG.SURPRISE_TTL };
}
function collectSurprise(){
  const sp = S.surprise; if (!sp) return null;
  const def = SURPRISES.find(k=>k.kind===sp.kind);
  let label = "";
  if (def.reward==="cash"){ const v = Math.max(25, (tuitionTotal()+CONFIG.GRANT)*30); S.money += v; label = "+"+fm$(v); }
  else if (def.reward==="renown"){ const v = Math.max(5, 3+S.renown*0.04); S.renown += v; label = "+"+fmt(v)+" renown"; }
  else { for (const s of S.students) s.mot = clamp(s.mot+12, 0, 100); label = "Morale +12"; }
  S.surprise = null;
  log(`Found a ${def.name} — ${label}.`);
  return { x:sp.x, y:sp.y, label, def };
}

/* ══════════════════════════════════════════════════════════
   TICK — pure game logic (no drawing)
══════════════════════════════════════════════════════════ */
function tick(dt){
  S.stats.playSec += dt;
  S.seasonT += dt;
  S.masterCd = Math.max(0, S.masterCd-dt);
  S.recitalCd = Math.max(0, S.recitalCd-dt);
  S.recitalShow = Math.max(0, S.recitalShow-dt);
  const nfx = S.fx.length; S.fx = S.fx.filter(f=>f.until > S.stats.playSec);
  if (S.fx.length !== nfx) emit("fx", {});

  S.enq = Math.min(enqMax(), S.enq + enqRate()*dt);

  const out = salaryTotal();
  S.money += (tuitionTotal() + CONFIG.GRANT - out)*dt;
  if (S.money < 0){
    S.money = 0;
    if (!S.strike){ S.strike = true; log("Payroll missed. The staff are teaching at 60% enthusiasm and 100% pointed silence.", "pen"); emit("fx",{}); }
  } else if (S.strike && S.money > out*20){
    S.strike = false; log("Back pay settled. Staff morale restored; the staffroom biscuit tin refilled."); emit("fx",{});
  }

  const dm = decayMult(), cap = reqFor;
  for (const s of [...S.students]){
    s.pepCd = Math.max(0, s.pepCd-dt);
    if (s.onBus) continue;
    s.slackT -= dt;
    if (s.slackT <= 0){ s.slack = Math.random() > motMult(s); s.slackT = rand(5,10); }
    if (s.mot < CONFIG.MOT_LOW) s.slack = true;
    s.prog = Math.min(s.prog + rateFor(s)*dt, cap(s.grade)*CONFIG.OVERCAP);
    s.mot = clamp(s.mot - (CONFIG.MOT_DECAY + CONFIG.MOT_DECAY_GRADE*s.grade)*dm*dt, 0, 100);
    if (s.mot <= 0){ s.zeroT += dt; if (s.zeroT >= CONFIG.DROPOUT_SECS) dropout(s); }
    else s.zeroT = 0;
  }

  // exam window & bus
  const open = windowOpen();
  if (open && !S.windowWas){
    log("— The exam bus pulls up. Session open. —");
    emit("window", { open:true });
  }
  if (open && S.auto.coordinator) sendReady();
  if (!open && S.windowWas){
    if (S.bus.riders.length){ S.bus.phase = "away"; S.bus.t = CONFIG.BUS_TRIP; log(`— The bus leaves with ${S.bus.riders.length} candidate${S.bus.riders.length>1?"s":""}. —`); }
    emit("window", { open:false, riders:S.bus.riders.length });
  }
  S.windowWas = open;
  if (S.bus.phase === "away"){
    S.bus.t -= dt;
    if (S.bus.t <= 0){ S.bus.phase = "idle"; resolveExams(); }
  }

  // automation
  if (S.auto.registrar && S.enq >= 1 && S.students.length < capacity()) enrol(true);
  if (S.auto.deputy){
    S.deputyT -= dt;
    if (S.deputyT <= 0){
      let worst = null;
      for (const s of S.students) if (!s.onBus && s.pepCd<=0 && s.mot<55 && (!worst || s.mot<worst.mot)) worst = s;
      if (worst) pep(worst);
      S.deputyT = CONFIG.DEPUTY_GAP;
    }
  }
  if (S.auto.impresario && S.b.hall && S.recitalCd<=0 && S.money > recitalCost()*3 && S.students.length>=3) recital(true);

  // flavour
  S.eventT -= dt;  if (S.eventT <= 0){ fireEvent(); S.eventT = rand(...CONFIG.EVENT_GAP); }
  S.excuseT -= dt; if (S.excuseT <= 0){ fireExcuse(); S.excuseT = rand(...CONFIG.EXCUSE_GAP); }
  if (S.surprise){ S.surprise.ttl -= dt; if (S.surprise.ttl <= 0) S.surprise = null; }
  else { S.surpriseT -= dt; if (S.surpriseT <= 0){ spawnSurprise(); S.surpriseT = rand(...CONFIG.SURPRISE_GAP); } }
}

/* ══════════════════════════════════════════════════════════
   LOG
══════════════════════════════════════════════════════════ */
const LOG = [];
function log(msg, cls=""){
  LOG.unshift({ t:S ? S.stats.playSec : 0, msg, cls });
  if (LOG.length > 80) LOG.pop();
  logDirty = true;
}
let logDirty = true;

/* ══════════════════════════════════════════════════════════
   SAVE / LOAD / OFFLINE
══════════════════════════════════════════════════════════ */
const SAVE_KEY = "gradeExpectations.save.v3";
let storageOK = true;
function serialize(){ S.t = Date.now(); return JSON.stringify(S); }
function saveLocal(){ if (!S) return; try { localStorage.setItem(SAVE_KEY, serialize()); storageOK = true; } catch(e){ storageOK = false; } }
function fromV2(o){
  // Convert a v2.x save code into a v3 campus.
  const g = newGame(o.legacy||0, o.grads||[], o.stats||null);
  Object.assign(g, { money:o.money||0, renown:o.renown||0, alumni:o.alumni||0, teachers:o.teachers||0 });
  for (const k of ["piano","library","metro","cafe","hall"]) g.b[k] = (o.b&&o.b[k])||0;
  g.auto = Object.assign(g.auto, o.auto||{});
  g.stats = Object.assign(newGame().stats, o.stats||{});
  const studs = (o.students||[]);
  g.rooms = clamp(Math.ceil(studs.length/CONFIG.ROOM_CAP) + ((o.b&&o.b.room)||0), 1, MAX_ROOMS);
  S = g;
  for (const os of studs){
    const s = makeStudent(os.grade||0);
    Object.assign(s, { name:os.name||s.name, instrument:os.instrument||"violin", prog:os.prog||0, mot:os.mot??80, talent:os.talent||1 });
    assignSeat(s); S.students.push(s);
  }
  g.t = o.t || Date.now();
  return g;
}
function loadObject(o){
  if (o && o.v === 1) return fromV2(o);
  if (!o || o.v !== 2) throw new Error("bad save");
  const base = newGame();
  const g = Object.assign(base, o);
  g.b = Object.assign(newGame().b, o.b); g.r = Object.assign(newGame().r, o.r);
  g.auto = Object.assign(newGame().auto, o.auto); g.stats = Object.assign(newGame().stats, o.stats);
  g.fx = []; g.surprise = null;
  return g;
}
function applyOffline(seconds){
  const dtRaw = clamp(seconds, 0, CONFIG.OFFLINE_CAP_H*3600);
  const dt = dtRaw*CONFIG.OFFLINE_EFF;
  if (dt < 20) return;
  // anyone mid-trip comes home with results
  if (S.bus.phase === "away" || S.bus.riders.length){ S.bus.phase = "idle"; resolveExams(); }
  const gain = Math.max(0, netIncome())*dt;
  S.money += gain;
  for (const s of S.students){
    s.mot = Math.max(35, s.mot - 0.05*dt);
    s.prog = Math.min(s.prog + baseRate(s)*motMult(s)*dt, reqFor(s.grade)*CONFIG.OVERCAP);
    s.entered = false; s.onBus = false; s.zeroT = 0; s.slack = false;
  }
  S.enq = enqMax();
  S.seasonT = 0; S.windowWas = false;
  const mins = Math.round(seconds/60);
  log(`While you were away (${mins>=90 ? (mins/60).toFixed(1)+" h" : mins+" min"}): students kept practising, tuition banked ${fm$(gain)}.`, "gold");
  emit("offline", { gain, seconds });
}
function encodeSave(){ return btoa(unescape(encodeURIComponent(serialize()))); }
function decodeSave(code){ return JSON.parse(decodeURIComponent(escape(atob(code.trim())))); }

