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
  ROOM_CAP: 1, ROOM_COST: 15, ROOM_COST_G: 1.045,
  ENQ_MAX: 6, ENQ_RATE: 0.25, HOLD_GAP: 0.2,
  MOT_DECAY: 0.30, MOT_DECAY_GRADE: 0.022, MOT_LOW: 35, DROPOUT_SECS: 22,
  PEP_GAIN: 30, PEP_CD: 15, DEPUTY_GAP: 1.2,
  MASTER_SECS: 7, MASTER_CD: 20,
  RECITAL_CD: 45, RECITAL_MOT: 35, RECITAL_SHOW: 18,
  SEASON_PERIOD: 48, SEASON_WINDOW: 12, BUS_TRIP: 7,
  LEAVE_AFTER_G8: 0.45, LEAVE_AFTER_AMUSA: 0.30,     // most stop after Grade 8; the gifted rarely do
  EXAM_MIN_READY: 0.60, PASS_FLOOR: 0.75, FAIL_PROG_LOSS: 0.15, FAIL_MOT_LOSS: 25,
  ALUMNI_MULT: 0.04, LEGACY_MULT: 0.10,
  PRESTIGE_ALUMNI: [2, 3, 4, 5, 6, 6],          // LMusA grads needed to move on, by era (1830s → clouds)
  EVENT_GAP: [55,115], EXCUSE_GAP: [18,34], SURPRISE_GAP: [18,40], SURPRISE_TTL: 22,
  OFFLINE_CAP_H: 8, OFFLINE_EFF: 0.6, AUTOSAVE_S: 5,
};
const TIERS = ["Home Piano Studio","Suburban Music School","City Academy","State Conservatorium","National Institute of Music"];

/* ── eras: each prestige moves the school to a bigger site, a few decades on ──
   built:false eras are announced but not yet playable; prestiging from the last
   built era (now the clouds) re-founds it on a fresh site instead. */
const ERAS = [
  { id:"salon", year:1830, label:"1830s", name:"The Salon Conservatoire", place:"a townhouse on a cobbled square",
    blurb:"Candlelit garrets, a fortepiano in the salon and carriages at the door. Where it all begins.",
    built:true, rooms:109, tiers:["Parlour Studio","Music Salon","Townhouse Conservatoire","Royal Conservatoire","Conservatoire of the Realm"], tierRooms:[1,10,30,60,100],
    instruments:["piano","violin","cello","harp","voice","guitar","trumpet","triangle"], vehicle:"coach" },
  { id:"grand", year:1890, label:"1890s", name:"The Grand Conservatoire", place:"a palace on a gas-lit boulevard",
    blurb:"Gilded concert hall, cloistered practice rooms and a horse-drawn omnibus to the exams. The saxophone arrives.",
    built:true, rooms:285, tiers:["Music Rooms","Academy of Music","Grand Conservatoire","Imperial Conservatoire","Conservatoire of Europe"], tierRooms:[1,10,40,110,200],
    instruments:["piano","violin","cello","harp","voice","guitar","trumpet","saxophone","triangle"], vehicle:"omnibus" },
  { id:"deco", year:1930, label:"1930s", name:"The Art Deco Academy", place:"a boulevard of stepped towers",
    blurb:"Chrome, sunbursts and a radio studio with a mast on the roof. Recitals go out on the wireless. The clarinet arrives.",
    built:true, rooms:285, tiers:["Studio Flat","Music Academy","Metropolitan Academy","Academy of the Air","National Academy of Music"], tierRooms:[1,10,40,110,200],
    instruments:["piano","violin","cello","harp","voice","guitar","trumpet","saxophone","clarinet","triangle"], vehicle:"bus" },
  { id:"concrete", year:1970, label:"1970s", name:"The Concrete Arts Centre", place:"a brutalist campus",
    blurb:"Board-marked concrete, orange plastic chairs and a practice tower with lifts. Electric guitars and drum kits.",
    built:true, rooms:285, tiers:["Community Music Room","Music Centre","Arts Centre","Polytechnic of Music","National Arts Centre"], tierRooms:[1,10,40,110,200],
    instruments:["piano","violin","cello","voice","guitar","electric","drums","trumpet","saxophone","clarinet","triangle"], vehicle:"bus" },
  { id:"harbour", year:2020, label:"2020s", name:"The Waterfront Campus", place:"the harbour",
    blurb:"A glass practice tower, timber boardwalks and a concert hall out on the water. An electric bus to the exams.",
    built:true, rooms:285, tiers:["Pop-up Studio","Music Hub","Waterfront Academy","Conservatorium","Institute of Music"], tierRooms:[1,10,40,110,200],
    instruments:["piano","violin","cello","harp","voice","guitar","electric","drums","trumpet","saxophone","clarinet","triangle"], vehicle:"bus" },
  { id:"cloud", year:null, label:"Beyond", name:"The Floating Conservatory", place:"the clouds",
    blurb:"Practice pods on drifting islands, linked by walkways of light. Someone has brought a theremin.",
    built:true, rooms:285, tiers:["Cloud Studio","Sky School","Floating Academy","Conservatory of the Air","Conservatory of Everywhere"], tierRooms:[1,10,40,110,200],
    instruments:["piano","violin","cello","harp","voice","guitar","electric","drums","trumpet","saxophone","clarinet","theremin","triangle"], vehicle:"airship" },
];
function era(){ return ERAS[S ? (S.era||0) : 0]; }
function maxRooms(){ return Math.min(MAX_ROOMS, era().rooms || MAX_ROOMS); }
function vehicle(){ return era().vehicle || "bus"; }
function nextEraIndex(){ const n = (S.era||0)+1; return n < ERAS.length && ERAS[n].built ? n : S.era||0; }
// display names for facilities, where an era calls them something else
const ERA_NAMES = {
  salon: { bandstand:["Music Temple","An open-air stage for trios and quartets. Enquiries +20%, renown +5% per level"], piano:["Concert Fortepiano","All practice ×1.15"], cafe:["Coffee House","Motivation decay −15%. Strong, black, non-negotiable."], dropoff:["Carriage Yard","Enquiries refill ×1.5, +4 max"], hall:["Music Salon","Unlocks recitals"], library:["Copyists' Library","Exam fees & renown ×1.15"] },
  grand: { bandstand:["Concert Pavilion","A gilded open-air stage for chamber music. Enquiries +20%, renown +5% per level"], piano:["Iron-framed Grand","All practice ×1.15"], cafe:["Café-Konditorei","Motivation decay −15%. Cake is pedagogy."], dropoff:["Carriage Court","Enquiries refill ×1.5, +4 max"], hall:["Gilded Concert Hall","Unlocks recitals"], library:["Music Library","Exam fees & renown ×1.15"] },
};
Object.assign(ERA_NAMES, {
  deco: { bandstand:["Sunburst Stage","A stepped proscenium for chamber groups. Enquiries +20%, renown +5% per level"], piano:["Chrome-trimmed Grand","All practice ×1.15"], cafe:["Milk Bar","Motivation decay −15%. Malted, with two straws."], dropoff:["Motor Court","Enquiries refill ×1.5, +4 max"], hall:["Picture-palace Hall","Unlocks recitals"], library:["Radio Studio","Exam fees & renown ×1.15. On the air"] },
  concrete: { bandstand:["Concrete Shell","An outdoor stage for ensembles. Enquiries +20%, renown +5% per level"], piano:["Studio Grand","All practice ×1.15"], cafe:["Canteen","Motivation decay −15%. Chips with everything."], dropoff:["Multi-storey Car Park","Enquiries refill ×1.5, +4 max"], hall:["Auditorium","Unlocks recitals"], library:["Practice Tower","Exam fees & renown ×1.15. Mind the lifts"] },
  harbour: { bandstand:["Harbour Stage","A timber canopy on the boardwalk. Enquiries +20%, renown +5% per level"], piano:["Nine-foot Concert Grand","All practice ×1.15"], cafe:["Coffee Cart","Motivation decay −15%. Oat flat white."], dropoff:["Drop-off & Bike Racks","Enquiries refill ×1.5, +4 max"], hall:["Recital Hall","Unlocks recitals"], library:["Glass Practice Tower","Exam fees & renown ×1.15"] },
  cloud: { bandstand:["Floating Stage","A stage that drifts a little. Enquiries +20%, renown +5% per level"], piano:["Weightless Grand","All practice ×1.15"], cafe:["Nimbus Tea Room","Motivation decay −15%. The scones are mostly air."], dropoff:["Airship Mooring","Enquiries refill ×1.5, +4 max"], hall:["Hall of Echoes","Unlocks recitals"], library:["Archive of Every Score","Exam fees & renown ×1.15"] },
});
function fName(f){ const o = (ERA_NAMES[era().id]||{})[f.id]; return o ? o[0] : f.name; }
function fDesc(f){ const o = (ERA_NAMES[era().id]||{})[f.id]; return o ? o[1] : f.desc; }

const FACILITIES = [
  { id:"piano",   name:"Grand Piano",          desc:"All practice ×1.15",                     base:300, g:2.6, max:6 },
  { id:"library", name:"Sheet Music Library",  desc:"Exam fees & renown ×1.15",               base:350, g:2.6, max:6 },
  { id:"metro",   name:"Metronome Cupboard",   desc:"Motivation decay −8%",                   base:120, g:2.1, max:8 },
  { id:"cafe",    name:"Bubble Tea Kiosk",     desc:"Motivation decay −15%. Non-negotiable.", base:500, g:1,   max:1 },
  { id:"hall",    name:"Recital Hall",         desc:"Unlocks recitals",                       base:400, g:1,   max:1 },
  { id:"dropoff", name:"Car Park & Drop-off",  desc:"Enquiries refill ×1.5, +4 max",          base:350, g:1,   max:1 },
  { id:"bandstand", name:"Open-air Stage",     desc:"Lunchtime chamber concerts. Enquiries +20%, renown +5% per level", base:900, g:3.2, max:3 },
  { id:"chair",   name:"Endowed Scholarship Chair", desc:"Scholarships for gifted entrants. New students' talent floor +0.05, and Grade 8+ practice +30%, per level", base:150000, g:4, max:5 },
];
const RESEARCH = [
  { id:"scales",     name:"Scales Every Day",     desc:"Practice +5%",                  base:100, g:1.8,  max:20 },
  { id:"newsletter", name:"Parent Newsletter",    desc:"Tuition +5%",                   base:120, g:1.8,  max:20 },
  { id:"stickers",   name:"Sticker Charts",       desc:"Motivation decay −4%",          base:150, g:1.7,  max:10 },
  { id:"phone",      name:"Enquiry Hotline",      desc:"Enquiries refill +20%",         base:180, g:1.7,  max:15 },
  { id:"aural",      name:"Aural Training",       desc:"Renown +10%",                   base:200, g:1.8,  max:20 },
  { id:"sight",      name:"Sight-reading Drills", desc:"Exam fees +5%",                 base:250, g:1.8,  max:20 },
  { id:"rooms",      name:"Flat-pack Rooms",      desc:"Practice rooms −8% cost",      base:300, g:2.6, max:6 },
  { id:"clinic",     name:"Exam Prep Clinics",    desc:"Exam scores +2%",               base:600, g:2.2,  max:5 },
];
const AUTOMATIONS = [
  { id:"coordinator", name:"Exam Coordinator",    renown:250,  cash:1200,  desc:"Puts everyone at 100%+ on the exam coach or bus" },
  { id:"deputy",      name:"Deputy Head",         renown:800,  cash:5000,  desc:"Pep-talks whoever is most miserable" },
  { id:"registrar",   name:"Enrolment Registrar", renown:2500, cash:25000, desc:"Enrols students for you whenever there's a free room" },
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

INSTRUMENTS.push(
  { name:"cello", color:"#7A3B22", d:"M11.3,1H12.7V7.1C15.2,7.5 16.7,9.1 16.7,11.1C16.7,12.2 16.2,13 15.5,13.6C16.8,14.3 17.7,15.6 17.7,17.2C17.7,19.8 15.3,21.6 12.5,21.8V23.2H11.5V21.8C8.7,21.6 6.3,19.8 6.3,17.2C6.3,15.6 7.2,14.3 8.5,13.6C7.8,13 7.3,12.2 7.3,11.1C7.3,9.1 8.8,7.5 11.3,7.1Z" },
  { name:"harp", color:"#9A7A2E", stroke:true, d:"M6,22 L6,3 C9,3 11,6 13,9 C15,12 17,13 20,13 L6,22 M9,5.5 L9,20 M12,8.5 L12,18 M15,11.6 L15,16.2 M18,12.8 L18,14.2" },
  { name:"clarinet", color:"#3A3A48", stroke:true, d:"M7.5,2 L9.5,2 M8.5,2 L14.6,16.4 M12.6,16.8 L18.6,22 L11.8,21.2 Z M10.6,7.2 L11.8,6.7 M11.9,10.3 L13.1,9.8 M13.2,13.4 L14.4,12.9" },
  { name:"electric", color:"#B83A3A", stroke:true, d:"M14.5,2.5 L19.5,7.5 M17,5 L10.5,11.5 M10.5,11.5 C7.5,9.5 3.2,11.2 4,15.3 C4.7,19.6 9,21 11.2,18.2 C13.2,17 13.5,14 10.5,11.5 M7.2,15.2 L9,17" },
  { name:"drums", color:"#8A5A2E", stroke:true, d:"M3,11.5 C3,9 21,9 21,11.5 L21,17.5 C21,20 3,20 3,17.5 Z M3,11.5 C3,14 21,14 21,11.5 M6.5,2.5 L10,9.6 M17.5,2.5 L14,9.6" },
  { name:"theremin", color:"#3E8A8E", stroke:true, d:"M3,14 L15,14 L15,19 L3,19 Z M13,14 L13,2.5 M17,17 C20,17 21.5,15 21.5,12.5 M18.5,9.5 C19.5,10.5 20,11.5 20,12.5" },
);
function pickInstrument(){ const pool = era().instruments; return pool ? pick(pool) : pick(INSTRUMENTS).name; }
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
// Practice rooms are single-person cells, nine units wide, lined up either side of
// a corridor. Four wings run north–south beside the courtyard; a long one runs
// east–west across the top. Slot 0 is the founder's studio in the house.
const CELL_W = 9, CELL_D = 13, COR_W = 8;
const WINGS = [
  { id:"W1", x:100, y:214, len:244, v:true, lane:84 },    // inner west
  { id:"E1", x:266, y:214, len:244, v:true, lane:316 },   // inner east
  { id:"W2", x:40,  y:214, len:244, v:true, lane:84 },    // outer west
  { id:"E2", x:326, y:214, len:244, v:true, lane:316 },   // outer east
  { id:"N",  x:40,  y:160, len:320, v:false },             // across the top
];
const WING_ENTRY_Y = 465;                                   // cross path south of the wings
function wingCor(w){ return w.v ? w.x + CELL_D + COR_W/2 : w.y + CELL_D + COR_W/2; }
const ROOM_SLOTS = (()=>{
  const s = [{ x:190, y:470, w:60, h:76, kind:"studio", side:"L", door:[190,508] }];
  const per = Math.floor(244/CELL_W);
  const cell = (w, k, far)=>{
    // k counts from the wing's entrance; far = the side away from the courtyard / the north side
    if (w.v){
      const y = w.y + w.len - (k+1)*CELL_W, west = (w.x < 200) === far;
      const x = west ? w.x : w.x + CELL_D + COR_W;
      const side = west ? "R" : "L";
      return { x, y, w:CELL_D, h:CELL_W, kind:"cell", wing:w.id, side, door:[west ? x+CELL_D : x, y+CELL_W/2] };
    }
    const x = w.x + k*CELL_W, north = far;
    const y = north ? w.y : w.y + CELL_D + COR_W;
    return { x, y, w:CELL_W, h:CELL_D, kind:"cell", wing:w.id, side: north ? "B" : "T", door:[x+CELL_W/2, north ? y+CELL_D : y] };
  };
  const W = id => WINGS.find(w=>w.id===id);
  // the two inner wings fill together, then the outer pair, from the entrance end
  for (const pair of [["W1","E1"],["W2","E2"]])
    for (let k=0;k<per;k++) for (const id of pair) for (const far of [false,true]) s.push(cell(W(id), k, far));
  // the north wing fills outward from its two doors (on the lanes)
  const nw = W("N"), nper = Math.floor(nw.len/CELL_W), doorK = [84,316].map(x=>Math.floor((x-nw.x)/CELL_W));
  const order = [...Array(nper).keys()].sort((a,b)=>Math.min(...doorK.map(d=>Math.abs(a-d))) - Math.min(...doorK.map(d=>Math.abs(b-d))) || a-b);
  for (const k of order) for (const far of [true,false]){
    if (!far && doorK.includes(k)) continue;                  // the doorway itself
    s.push(cell(nw, k, far));
  }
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

function doorSide(slot){ return slot.side; }
function basePath(slot){
  const [dx,dy] = slot.door;
  if (slot.kind === "studio") return [F,R1,R2,[dx-4,dy],[dx+5,dy]];
  const w = WINGS.find(x=>x.id===slot.wing), c = wingCor(w);
  if (w.v) return [F,[w.lane,562],[w.lane,WING_ENTRY_Y],[c,WING_ENTRY_Y],[c,dy],[dx,dy]];
  const lx = dx < 200 ? LW : LE;
  return [F,[lx,562],[lx,LN],[lx,c],[dx,c],[dx,dy]];
}
// where the student stands: pianists sit at the piano's bench, everyone else at the music stand
function seatPos(slot, j){
  const side = doorSide(slot);
  if (slot.kind === "studio") return j ? [slot.x+slot.w-10, slot.y+slot.h/2+6] : [slot.x+slot.w-22, slot.y+slot.h/2];
  const d = j ? 5.2 : 9.6;                                    // distance from the piano wall
  const cx = slot.x+slot.w/2, cy = slot.y+slot.h/2;
  if (side==="R") return [slot.x+d, cy];
  if (side==="L") return [slot.x+slot.w-d, cy];
  if (side==="B") return [cx, slot.y+d];
  return [cx, slot.y+slot.h-d];
}
// The square's centrepiece: a treble clef clipped in box hedge, seen properly from
// above. Control points (height 1, y downwards) through a Catmull-Rom spline.
const CLEF_C = [200, 382], CLEF_H = 84;
const CLEF_CTRL = [[0.04,0.17],[0.11,0.12],[0.09,0.04],[0.0,0.01],[-0.11,0.06],[-0.16,0.17],[-0.11,0.29],[0.02,0.34],[0.16,0.29],[0.22,0.16],[0.17,0.02],[0.05,-0.09],[-0.07,-0.2],[-0.11,-0.32],[-0.07,-0.44],[0.01,-0.5],[0.07,-0.44],[0.06,-0.32],[0.0,-0.2],[-0.02,0.0],[0.0,0.22],[0.03,0.42],[0.0,0.5],[-0.07,0.52],[-0.11,0.47]];
const CLEF_DOT = [-0.085, 0.46];
const CLEF_PTS = (()=>{
  const P = CLEF_CTRL, out = [];
  for (let i=0;i<P.length-1;i++){
    const p0 = P[Math.max(0,i-1)], p1 = P[i], p2 = P[i+1], p3 = P[Math.min(P.length-1,i+2)];
    for (let t=0;t<0.999;t+=0.2){
      const t2 = t*t, t3 = t2*t, v = [0,1].map(k=>0.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3));
      out.push([CLEF_C[0]+v[0]*CLEF_H, CLEF_C[1]+v[1]*CLEF_H]);
    }
  }
  const l = P[P.length-1]; out.push([CLEF_C[0]+l[0]*CLEF_H, CLEF_C[1]+l[1]*CLEF_H]);
  return out;
})();
// the open-air stage, at the south end of the square, facing the gate
const BAND = [200, 444], STAGE_W = 28, STAGE_D = 13, BAND_FLOOR = 2.0;
// the hedge maze: a grid of 4-unit cells over the bed, the clef standing out inside it
const MAZE = { x0:170, z0:336, cell:4, nx:15, nz:23 };
function inMaze(x, y){ return x > MAZE.x0 && x < MAZE.x0+MAZE.nx*MAZE.cell && y > MAZE.z0 && y < MAZE.z0+MAZE.nz*MAZE.cell; }
function nearClef(x, y, r){ for (const p of CLEF_PTS) if (Math.abs(p[0]-x) < r && Math.abs(p[1]-y) < r && Math.hypot(p[0]-x, p[1]-y) < r) return true; return false; }
function courtSpot(seed){
  const h1 = hash(seed*7+3), h2 = hash(seed*13+11);
  let x = COURT.x+10 + h1%(COURT.w-20), y = COURT.y+10 + h2%(COURT.h-22);
  if (S && S.b.cafe && Math.hypot(x-KIOSK[0], y-KIOSK[1]) < 20) y += 26;
  // with a bandstand, a third of the loafers busk around it
  if (S && S.b.bandstand && h1 % 3 === 0){
    // either side of the stage
    return [BAND[0] + (h2%2 ? 1 : -1)*(STAGE_W/2 + 3 + (h2%5)), BAND[1] - 4 + (h1>>3)%10];
  }
  // in the maze: the middle of a passage, never in a hedge (being lost in it is the joke)
  if (inMaze(x, y)){
    const C = MAZE.cell;
    let i = Math.floor((x-MAZE.x0)/C), j = Math.floor((y-MAZE.z0)/C);
    x = MAZE.x0 + (i+0.5)*C; y = MAZE.z0 + (j+0.5)*C;
    for (let k=0; k<8 && nearClef(x, y, 2.2); k++){ i += i < MAZE.nx/2 ? -1 : 1; x = MAZE.x0 + (i+0.5)*C; }
  }
  if (S && S.b.bandstand && Math.abs(x-BAND[0]) < STAGE_W/2+2 && Math.abs(y-BAND[1]) < STAGE_D/2+4) y = BAND[1] + STAGE_D/2 + 7;
  return [x,y];
}
const HALL_COLS = 7, HALL_ROWS = 9, HALL_AISLE = 72, HALL_DOOR_Y = 513;
const STAGE = [49, 483];
function hallSeat(i){
  const c = i%HALL_COLS, r = Math.floor(i/HALL_COLS)%HALL_ROWS;
  return [HALL.x+6+c*6.6, HALL.y+30+r*6.2];
}
function hallPath(i){
  const [x,y] = hallSeat(i), front = y-3.1;
  return [F,[LW,562],[LW,HALL_DOOR_Y],[HALL.x+HALL.w,HALL_DOOR_Y],[HALL_AISLE,HALL_DOOR_Y],[HALL_AISLE,front],[x,front],[x,y]];
}
function pathFromKey(key){
  const p = key.split(":");
  switch (p[0]){
    case "room":  { const slot = ROOM_SLOTS[+p[1]]; return basePath(slot).concat([seatPos(slot,+p[2])]); }
    case "court": return [F,R1,R2,R3,R4,courtSpot(+p[1]*31 + (+p[2]))];
    case "hall":  return hallPath(+p[1]);
    case "stage": { const h = hallPath(+p[1]); h.pop(); const fy = h[h.length-1][1]; return h.concat([[STAGE[0], fy],[STAGE[0], fy-6],[STAGE[0], STAGE[1]]]); }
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
function newGame(legacy=0, grads=[], stats=null, carry=null){
  const c = carry || {};
  return {
    v: 4, t: Date.now(), money: CONFIG.START_MONEY, renown: 0, alumni: 0, legacy,
    era: c.era || 0, book: c.book || [], mentors: c.mentors || [], legends: c.legends || [], cards: c.cards || [],
    peak: 0,
    // where this site's share of the lifetime stats begins, for its postcard
    eraStart: stats ? { t:stats.playSec, passes:stats.passes, hds:stats.hds, recitals:stats.recitals } : { t:0, passes:0, hds:0, recitals:0 },
    students: [], teachers: 0, rooms: 1, nextId: 1,
    b: { piano:0, library:0, metro:0, cafe:0, hall:0, dropoff:0, bandstand:0, chair:0 },
    roomLv: [],
    r: Object.fromEntries(RESEARCH.map(x=>[x.id,0])),
    auto: { registrar:false, coordinator:false, deputy:false, impresario:false },
    enq: CONFIG.ENQ_MAX, seasonT: 0, windowWas: false,
    bus: { phase:"idle", t:0, riders:[] },
    masterCd: 0, recitalCd: 0, recitalShow: 0, deputyT: 0, residencyCd: 0, feeRate: 0,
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
function renownMult(){ return Math.pow(1.15,S.b.library)*(1+0.10*S.r.aural)*(1+0.05*(S.b.bandstand||0))*heritage()*fxMult("fees"); }
function tuitionMult(){ return 1+0.05*S.r.newsletter; }
function decayMult(){ return Math.pow(0.92,S.b.metro)*(S.b.cafe?0.85:1)*Math.pow(0.96,S.r.stickers)*fxMult("decay"); }
function roomCap(){ return CONFIG.ROOM_CAP; }
function capacity(){ return S.rooms*roomCap(); }
function enqMax(){ return CONFIG.ENQ_MAX + (S.b.dropoff?4:0); }
function enqRate(){ return CONFIG.ENQ_RATE*(1+0.2*S.r.phone)*(S.b.dropoff?1.5:1)*(1+0.2*(S.b.bandstand||0)); }
function supervises(){ return CONFIG.FOUNDER_COVERS + CONFIG.TEACHER_COVERS*S.teachers; }
function coverage(){ return Math.min(1, supervises()/(S.students.length||1)); }
function reqFor(g){ return CONFIG.REQ_BASE*Math.pow(CONFIG.REQ_GROWTH,g); }
function motMult(s){ return 0.5 + 0.5*(s.mot/100); }
function baseRate(s){
  const cov = coverage();
  return CONFIG.PRACTICE_BASE*Math.pow(CONFIG.GRADE_FOCUS,s.grade)*s.talent*(cov+(1-cov)*CONFIG.UNSUPERVISED)*practiceMult()*(isSenior(s) ? 1+0.3*(S.b.chair||0) : 1)*roomTier(s.room).practice;
}
// Grade 8, AMusA and LMusA: the long stretch at the top
const SENIOR_GRADE = CONFIG.GRADES.indexOf("Grade 8");
function isSenior(s){ return s.grade >= SENIOR_GRADE; }
/* ── room upgrades: each practice room can be panelled, then fitted out to concert spec.
   The student who uses it practises faster and tires more slowly. Priced off what the
   room itself cost, so the early rooms are cheap to do and the last ones dear. */
const ROOM_TIERS = [
  { name:"Standard", practice:1, decay:1 },
  { name:"Acoustic Panelling", practice:1.2, decay:0.85, mult:4, unlock:2,
    desc:"Timber panels and a heavier door. Practice +20% and motivation decay −15% for whoever uses the room" },
  { name:"Concert Spec", practice:1.5, decay:0.7, mult:12, unlock:3,
    desc:"Sprung floor, velvet and a tuned room. Practice +50% and motivation decay −30% in total" },
];
const ROOM_BATCH = 10;
function roomLv(i){ return (S.roomLv && S.roomLv[i]) || 0; }
function roomTier(i){ return ROOM_TIERS[roomLv(i)] || ROOM_TIERS[0]; }
function roomPrice(i){ return CONFIG.ROOM_COST*Math.pow(CONFIG.ROOM_COST_G, Math.max(0, i-1))*Math.pow(0.92, S.r.rooms); }
function roomUpCost(i, t){ return roomPrice(i)*ROOM_TIERS[t].mult; }
function roomsAtTier(t){ let n=0; for (let i=0;i<S.rooms;i++) if (roomLv(i) >= t) n++; return n; }
// the rooms that would be upgraded next to tier t (cheapest first), as many as the money covers
function roomTierOpen(t){ return tierIndex() >= ROOM_TIERS[t].unlock; }
function roomUpPlan(t, money=S.money){
  const rooms = []; let cost = 0;
  if (!roomTierOpen(t)) return { rooms, cost, ok:false };
  for (let i=0;i<S.rooms && rooms.length<ROOM_BATCH;i++){
    if (roomLv(i) !== t-1) continue;
    const c = roomUpCost(i, t); if (cost + c > money && rooms.length) break;
    rooms.push(i); cost += c; if (cost > money) break;
  }
  return { rooms, cost, ok: rooms.length > 0 && cost <= money };
}
function upgradeRooms(t){
  const p = roomUpPlan(t); if (!p.ok) return false;
  S.money -= p.cost; if (!S.roomLv) S.roomLv = [];
  for (const i of p.rooms) S.roomLv[i] = t;
  log(`${ROOM_TIERS[t].name}: ${p.rooms.length} practice room${p.rooms.length>1?"s":""} fitted out. The tuner approves.`);
  emit("built", { what:"roomup", rooms:p.rooms, tier:t }); return true;
}
// Slacking replaces v2's smooth motivation multiplier: a student is in the courtyard
// with probability (1 − motMult), so the expected rate matches v2 exactly.
function rateFor(s){ return (s.onBus || s.slack) ? 0 : baseRate(s); }
function readiness(s){ return s.prog/reqFor(s.grade); }
function roomCost(){ return CONFIG.ROOM_COST*Math.pow(CONFIG.ROOM_COST_G, S.rooms-1)*Math.pow(0.92, S.r.rooms); }
function teacherCost(){ return CONFIG.TEACHER_COST*Math.pow(CONFIG.TEACHER_COST_G, S.teachers); }
function salaryTotal(){ let t=0; for (let i=0;i<S.teachers;i++) t += CONFIG.TEACHER_SALARY*Math.pow(CONFIG.TEACHER_SALARY_G,i); return t; }
function tuitionTotal(){ let t=0; for (const s of S.students) t += CONFIG.TUITION_BASE*Math.pow(CONFIG.TUITION_G,s.grade); return t*tuitionMult(); }
function netIncome(){ return tuitionTotal()+CONFIG.GRANT-salaryTotal(); }
function fCost(f){ return f.base*Math.pow(f.g, S.b[f.id]); }
function rCost(x){ return x.base*Math.pow(x.g, S.r[x.id]); }
function seasonPos(){ return S.seasonT % CONFIG.SEASON_PERIOD; }
function windowOpen(){ return seasonPos() >= CONFIG.SEASON_PERIOD - CONFIG.SEASON_WINDOW; }
function recitalCost(){ return 30 + 12*S.students.length; }
const TIER_ROOMS = [1, 10, 40, 110, 200];      // practice rooms needed for each title
function tierIndex(rooms=S.rooms){ const tr = era().tierRooms || TIER_ROOMS; let t=0; for (let i=0;i<tr.length;i++) if (rooms >= tr[i]) t=i; return t; }
function tierName(){ return (era().tiers || TIERS)[tierIndex()]; }
function campusLabel(){ return `${era().label} · ${tierName()}`; }
// the newest legend gives the recital hall its name
function hallName(){ const l = S.legends[0]; return l ? `The ${l.name.split(" ").slice(-1)[0]} Hall` : fName(FACILITIES.find(f=>f.id==="hall")); }

/* ══════════════════════════════════════════════════════════
   STUDENTS
══════════════════════════════════════════════════════════ */
function makeStudent(grade=0){
  const talentFloor = 0.8 + Math.min(0.25, S.renown/4000*0.25) + 0.05*(S.b.chair||0);
  return { id:S.nextId++, name:pick(DATA.first)+" "+pick(DATA.last), instrument:pickInstrument(),
    grade, prog:0, mot:rand(70,95), talent:rand(talentFloor,1.4),
    pepCd:0, zeroT:0, entered:false, onBus:false, slack:false, slackT:rand(4,9), room:0, seat:0,
    mentor: S.mentors.length ? pick(S.mentors).name : null };
}
function assignSeat(s){
  const used = new Set(S.students.filter(o=>o!==s).map(o=>o.room));
  let room = 0; while (used.has(room) && room < S.rooms-1) room++;
  s.room = room; s.seat = 0;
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
// Guest Virtuoso Residency: a visiting soloist spends a week with the senior students.
// Every Grade 8, AMusA and LMusA student gets a quarter of a year's work done at once.
// Priced at two minutes of income (tuition plus the running rate of exam fees, which
// is where most of a big school's money comes from), so it stays a real decision.
const RESIDENCY = { BURST:0.25, MOT:20, CD:30, SECS:120, MIN:20000 };
function incomeRate(){ return tuitionTotal() + (S.feeRate||0); }
function residencyCost(){ return Math.max(RESIDENCY.MIN, incomeRate()*RESIDENCY.SECS); }
function seniorCount(){ return S.students.filter(s=>isSenior(s) && !s.onBus).length; }
function residency(){
  if ((S.residencyCd||0) > 0) return false;
  const n = seniorCount(), c = residencyCost(); if (!n || S.money < c) return false;
  S.money -= c; S.residencyCd = RESIDENCY.CD;
  for (const s of S.students){
    if (!isSenior(s) || s.onBus) continue;
    s.prog = Math.min(s.prog + reqFor(s.grade)*RESIDENCY.BURST, reqFor(s.grade)*CONFIG.OVERCAP);
    s.mot = clamp(s.mot+RESIDENCY.MOT, 0, 100);
  }
  log(`🎻 A guest virtuoso takes the senior class: ${n} student${n===1?"":"s"} play for someone who has played everywhere, and it shows.`, "gold");
  emit("residency", { n });
  return true;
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
  if (S.rooms >= maxRooms()) return false;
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
  log(`${fName(f)} ${f.max===1?"installed":"acquired ("+S.b[f.id]+")"}.`);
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
    if (res.moved) bits.push(`${res.moved} moved on`);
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
    const g = { name:s.name, talent:s.talent, instrument:s.instrument, era:S.era||0, teacher:s.mentor||null, hd:h===3 };
    S.grads.unshift(g);
    if (S.grads.length > 40) S.grads.pop();
    S.book.unshift(g); if (S.book.length > 400) S.book.pop();
    removeStudent(s);
    const msg = `🎓 ${s.name} passes LMusA with ${hName} and GRADUATES.${s.mentor ? ` A pupil of ${s.mentor}.` : ""} Alumni bonus +4%.`;
    log(msg, "gold");
    res.list.push({ s, text:"LMusA", tone:"brass" });
    emit("leave", { s, kind:"grad", msg });
  } else {
    if (h===3) log(`${s.name} takes a High Distinction in ${CONFIG.GRADES[s.grade]}.`, "gold");
    s.grade++; s.prog = 0; s.mot = clamp(s.mot+15,0,100); s.zeroT = 0;
    res.list.push({ s, text: h===3?"HD":h===2?"DIST":h===1?"CREDIT":"PASS", tone: h===3?"brass":"red" });
    maybeMoveOn(s, res);
  }
}
// Like real students, many stop after Grade 8 or the AMusA: university, a job, an
// orchestra. It frees the room for a beginner, so the school never fills up with one
// year group stuck in the long diploma years with nobody sitting exams.
const MOVE_ON = [
  "heads off to study medicine. The parents are thrilled.",
  "joins the town orchestra, third desk.",
  "starts teaching beginners on Saturday mornings.",
  "leaves to read law, case firmly closed.",
  "goes off to university, promising to keep practising.",
  "decides that is quite enough exams for one lifetime.",
  "joins a touring company and is never seen doing scales again.",
];
function maybeMoveOn(s, res){
  const top = CONFIG.GRADES.length-1;
  if (s.grade !== top-1 && s.grade !== top) return false;
  const keen = clamp((1.45 - s.talent)/0.5, 0.15, 1);
  const p = (s.grade === top ? CONFIG.LEAVE_AFTER_AMUSA : CONFIG.LEAVE_AFTER_G8)*keen;
  if (Math.random() >= p) return false;
  removeStudent(s);
  S.stats.movedOn = (S.stats.movedOn||0) + 1; res.moved = (res.moved||0) + 1;
  const msg = `${s.name} passes ${CONFIG.GRADES[s.grade-1]} and ${pick(MOVE_ON)}`;
  log(msg); emit("leave", { s, kind:"moved", msg });
  return true;
}
function failExam(s, res){
  S.stats.fails++; res.fail++;
  s.prog *= (1-CONFIG.FAIL_PROG_LOSS);
  s.mot = clamp(s.mot-CONFIG.FAIL_MOT_LOSS,0,100);
  res.list.push({ s, text:"NOT YET", tone:"red" });
}

/* ── prestige: sell up and move to a bigger site, a few decades on ──
   This campus's graduates come back as star teachers (the Legacy bonus), the most
   gifted of them becomes a legend (a statue, and the recital hall's name), and the
   old campus is kept as a postcard. */
function prestigeNeed(e=S.era||0){ const a = CONFIG.PRESTIGE_ALUMNI; return a[Math.min(e, a.length-1)]; }
function canPrestige(){ return S.alumni >= prestigeNeed(); }
function lineage(name, depth=0){
  // "a pupil of a pupil of Clara Hartmann": follow teachers back through the alumni book
  const g = S.book.find(x=>x.name===name);
  if (!g || !g.teacher || depth > 6) return [name];
  return [name].concat(lineage(g.teacher, depth+1));
}
function prestigePreview(){
  const mine = S.grads.slice(0, S.alumni);          // this campus's graduates, newest first
  const ranked = mine.slice().sort((a,b)=>b.talent-a.talent);
  return { gain:S.alumni, next:nextEraIndex(), legend: ranked[0] || null, mentors: ranked.slice(0, 6) };
}
function prestige(snapshot=null){
  if (!canPrestige()) return false;
  const p = prestigePreview(), stats = S.stats, from = S.era||0;
  // a save from before eraStart existed only knows where its first site began
  const es = S.eraStart || (stats.campuses === 0 ? { t:0, passes:0, hds:0, recitals:0 } : null);
  stats.campuses++;
  const card = { era:from, campus:stats.campuses, title:tierName(), rooms:S.rooms, peak:Math.max(S.peak||0, S.students.length),
    alumni:S.alumni, earned:Math.round(stats.earned), legend: p.legend ? p.legend.name : null, img: snapshot ? stats.campuses : null };
  if (es) Object.assign(card, { passes: stats.passes - es.passes, hds: stats.hds - es.hds, recitals: stats.recitals - (es.recitals||0), dur: Math.round(stats.playSec - es.t) });
  const legends = S.legends.slice();
  if (p.legend) legends.unshift({ name:p.legend.name, instrument:p.legend.instrument, era:from });
  const carry = { era:p.next, book:S.book, legends, cards:[card].concat(S.cards), mentors: p.mentors.map(g=>({ name:g.name, instrument:g.instrument, era:from })) };
  S = newGame(S.legacy + p.gain, S.grads, stats, carry);
  emit("reset", {});
  enrolFree();
  const E = era();
  log(p.next === from
    ? `🏛 A fresh site for ${E.name}. +${p.gain} Legacy. The removalists broke one piano; we do not speak of it.`
    : `🏛 ${E.year}: the school moves to ${E.place} and becomes ${E.name}. +${p.gain} Legacy.`, "gold");
  for (const m of S.mentors) log(`${m.name} returns to teach ${m.instrument}.`, "gold");
  emit("prestige", { gain:p.gain, from, to:p.next, legend:p.legend, mentors:S.mentors });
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
const ALUMNI_NEWS = [
  "premieres a symphony in Vienna.", "is engaged as Kapellmeister in Leipzig.", "tours Paris to rave notices.",
  "plays for a duchess, who weeps openly.", "joins the court orchestra in Dresden.", "publishes a book of studies. Students everywhere groan.",
  "opens a music school of their own. Imitation, flattery, etc.", "is mobbed by admirers in Milan.", "gives a recital in London; the critics run out of adjectives.",
  "writes to say they still dream about Bar 12.", "sends the school a crate of sheet music and one very confused parrot.", "is painted in oils, instrument and all.",
];
function alumniNews(){
  const pool = S.book.filter(g=>(g.era||0) < (S.era||0) || S.grads.length > 3);
  if (!pool.length) return null;
  const g = pick(pool.slice(0, 60));
  return `📰 ${g.name} (${ERAS[g.era||0].label} graduate) ${pick(ALUMNI_NEWS)}`;
}
function fireExcuse(){
  if (Math.random() < 0.3){ const n = alumniNews(); if (n){ emit("excuse", { s:null, text:n, news:true }); return; } }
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
  if (S.students.length > (S.peak||0)) S.peak = S.students.length;
  S.masterCd = Math.max(0, S.masterCd-dt);
  S.residencyCd = Math.max(0, (S.residencyCd||0)-dt);
  // exam fees as a running rate (a 5-minute average), to price the residency
  { const e = S.stats.earned, d = Math.max(0, e - (S._earnedSeen ?? e)); S._earnedSeen = e; const k = Math.exp(-dt/300); S.feeRate = (S.feeRate||0)*k + d/300; }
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
    s.mot = clamp(s.mot - (CONFIG.MOT_DECAY + CONFIG.MOT_DECAY_GRADE*s.grade)*dm*roomTier(s.room).decay*dt, 0, 100);
    if (s.mot <= 0){ s.zeroT += dt; if (s.zeroT >= CONFIG.DROPOUT_SECS) dropout(s); }
    else s.zeroT = 0;
  }

  // exam window & bus
  const open = windowOpen();
  if (open && !S.windowWas){
    log(`— The exam ${vehicle()} pulls up. Session open. —`);
    emit("window", { open:true });
  }
  if (open && S.auto.coordinator) sendReady();
  if (!open && S.windowWas){
    if (S.bus.riders.length){ S.bus.phase = "away"; S.bus.t = CONFIG.BUS_TRIP; log(`— The ${vehicle()} leaves with ${S.bus.riders.length} candidate${S.bus.riders.length>1?"s":""}. —`); }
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
const SAVE_KEY = "gradeExpectations.save.v3";      // the key stays; the save inside is v4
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
  if (!o || (o.v !== 2 && o.v !== 3 && o.v !== 4)) throw new Error("bad save");
  const base = newGame();
  const g = Object.assign(base, o);
  g.b = Object.assign(newGame().b, o.b); g.r = Object.assign(newGame().r, o.r);
  g.auto = Object.assign(newGame().auto, o.auto); g.stats = Object.assign(newGame().stats, o.stats);
  g.fx = []; g.surprise = null;
  // older saves: on a later site nobody noted where it began, so its postcard skips those stats
  if (!o.eraStart) g.eraStart = g.stats.campuses ? null : { t:0, passes:0, hds:0, recitals:0 };
  // the old Guest Virtuoso Residency facility became the Endowed Scholarship Chair
  if (o.b && o.b.residency){ g.b.chair = Math.max(g.b.chair||0, o.b.residency); }
  delete g.b.residency; delete g.intensiveCd; delete g.intensives;
  if (!Array.isArray(g.roomLv)) g.roomLv = [];
  if (o.v === 2){
    // shared rooms became single practice rooms: one room for every place the old campus had
    g.rooms = clamp(Math.max(g.students.length, o.rooms*(4+(o.r&&o.r.rooms||0))), 1, MAX_ROOMS);
    g.students = g.students.slice(0, MAX_ROOMS);
    g.v = 3; S = g; g.students.forEach((s,i)=>{ s.room = i; s.seat = 0; });
  }
  if (g.v === 3){
    // before eras: every school starts in the 1830s, even one that has already
    // outgrown the townhouse (it keeps its rooms; it just can't build more here)
    g.era = 0;
    if (!o.book) g.book = (g.grads||[]).map(x=>Object.assign({ era:0 }, x));
    for (const x of g.grads) if (x.era === undefined) x.era = 0;
    g.peak = g.students.length; g.v = 4;
  }
  for (const k of ["book","mentors","legends","cards"]) if (!Array.isArray(g[k])) g[k] = [];
  if (!ERAS[g.era||0] || !ERAS[g.era||0].built) g.era = 0;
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
// Save codes are base64 of the UTF-8 JSON. This gives exactly the same codes as the
// old btoa(unescape(encodeURIComponent(…))) form, so v2 and v3 codes still load.
function b64FromBytes(bytes){ let s = ""; for (let i=0;i<bytes.length;i+=0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i+0x8000)); return btoa(s); }
function bytesFromB64(b64){ const s = atob(b64); const out = new Uint8Array(s.length); for (let i=0;i<s.length;i++) out[i] = s.charCodeAt(i); return out; }
function encodeSave(){ return b64FromBytes(new TextEncoder().encode(serialize())); }
function decodeSave(code){ return JSON.parse(new TextDecoder().decode(bytesFromB64(code.trim().replace(/\s+/g, "")))); }

