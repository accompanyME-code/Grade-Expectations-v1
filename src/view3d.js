/* ══════════════════════════════════════════════════════════
   3D DIORAMA — Three.js renderer
   A roofless, low-poly campus seen from a high angle. Static
   scenery is merged into a few big meshes; people, instruments
   and cars are instanced, so hundreds of figures stay cheap.
   World mapping: world (x, y) → three (x, 0, z=y). North is −z.
══════════════════════════════════════════════════════════ */
const T = THREE;
const cv = document.getElementById("scene");
const ov = document.getElementById("overlay");
const octx = ov.getContext("2d");
let renderer = null, scene, camera, sun, campusGroup = null, nextPlot = null, roomGlow = [], pendulum = null, gateSign = null;
let DPR = 1, VW = 0, VH = 0;
// phones and tablets: lighter far scenery
const LITE = (window.matchMedia && matchMedia("(pointer:coarse)").matches) || (navigator.deviceMemory||8) <= 4;
const LITE2 = (()=>{ try { return sessionStorage.getItem("ge.lite") === "2"; } catch(e){ return false; } })();
const FLOOR_Y = 0.45;

/* ── palette ── */
const PAL = {
  ground:"#9DB088", lawn:"#AFC19A", path:"#E6DECF", paving:"#DDD4C3", hedge:"#7E957F", hedgeTop:"#93A893",
  wall:"#F1EBDF", wallCap:"#4A4038", floorA:"#E6D3AF", floorB:"#DFC9A2", plank:"#D2BA8F",
  road:"#6E6B66", kerb:"#CFC7B8", footpath:"#D7D0C2", line:"#ECE6D8",
  pianoBlack:"#1C1916", pianoBrown:"#3A2A20", keys:"#F4F0E6", bench:"#5A3E2A",
  brass:"#C99A2E", red:"#9E2B25", ink:"#201A12", wood:"#8B5E3C", woodLight:"#B88A5A",
};
const SHIRTS = ["#C8463A","#3B7DB8","#E0A63A","#4C9A6A","#8A5BB0","#E8E2D4","#2F5F9F","#C46A9A","#5FA8C9","#E07B39","#9C3F5C","#3F8F86"];
const PANTS  = ["#2E3340","#3D4A5C","#5A4A3A","#26292E","#6B6F78","#4A5A6B"];
const HAIRS  = ["#2B1D14","#4A3020","#7A5230","#C99B5A","#1A1A1A","#8E4A2B","#5C3A1E"];
const _cc = new Map();
function col(hex){ let c = _cc.get(hex); if (!c){ c = new T.Color(hex); _cc.set(hex, c); } return c; }

/* ── scenery placement (same layout as the 2D version) ── */
function areaTrees(rect, seed, n){
  const rnd = mulberry32(seed), out = [];
  for (let i=0;i<n;i++) out.push({ x: rect.x+5+rnd()*(rect.w-10), y: rect.y+5+rnd()*(rect.h-10), r: 3.6+rnd()*3, v: rnd(), k: rnd() });
  return out;
}
const FOREST = (()=>{
  const rnd = mulberry32(1234), out = [];
  for (let gx=-520; gx<920; gx+=16) for (let gy=-180; gy<1150; gy+=16){
    if (rnd() < 0.25) continue;
    const x = gx + rnd()*13, y = gy + rnd()*13;
    if (x>4 && x<396 && y>96 && y<594) continue;       // campus
    if (y>578 && y<662) continue;                      // street
    out.push({ x, y, r: 4.4 + rnd()*3.8, v: rnd(), k: rnd() });
  }
  return out;
})();
// one tree on most cell plots, so the woods thin out as the wings grow
const SLOT_TREES = ROOM_SLOTS.map((s,i)=> i===0 ? [] : areaTrees(s, 900+i, hash(i*7+3)%5 < 3 ? 1 : 0).map(t=>Object.assign(t,{ r: 3.4+t.r*0.25 })));
const GARDEN_W = areaTrees({ x:90, y:474, w:56, h:80 }, 77, 4);
const GARDEN_E = areaTrees({ x:254, y:522, w:54, h:32 }, 78, 2);
const HALL_TREES = areaTrees(HALL, 79, 5), PARK_TREES = areaTrees(PARK, 80, 5), LIB_TREES = areaTrees(LIB, 81, 7), SHED_TREES = areaTrees(SHED, 82, 2);
const TREE_TONES = ["#6C8A77","#62806D","#738F7B","#5C7867","#7D9682","#56705F"];
const CONIFER_TONES = ["#4F6B5C","#5A7766","#46604F","#61806C"];

/* ── geometry helpers ── */
const G = {
  box: new T.BoxGeometry(1,1,1),
  cyl: new T.CylinderGeometry(0.5,0.5,1,12),
  cyl6: new T.CylinderGeometry(0.5,0.5,1,6),
  cone4: new T.ConeGeometry(0.5,1,4),
  cone6: new T.ConeGeometry(0.5,1,6),
  cone8: new T.ConeGeometry(0.5,1,8),
  ico: new T.IcosahedronGeometry(0.5,0),
  ico1: new T.IcosahedronGeometry(1,1),
};
function flatNI(g){
  if (!g.userData.ni){ const n = g.index ? g.toNonIndexed() : g.clone(); n.computeVertexNormals(); g.userData.ni = n; }
  return g.userData.ni;
}
const _bm = new T.Matrix4(), _bq = new T.Quaternion(), _be = new T.Euler(), _bp = new T.Vector3(), _bs = new T.Vector3();
function M(x,y,z, sx=1,sy=1,sz=1, ry=0, rx=0, rz=0){
  _be.set(rx, ry, rz, "YXZ"); _bq.setFromEuler(_be); _bp.set(x,y,z); _bs.set(sx,sy,sz);
  return new T.Matrix4().compose(_bp, _bq, _bs);
}
// static scenery merged into one vertex-coloured mesh. Typed arrays that grow by
// doubling keep the build's peak memory low (plain JS number arrays cost 2-3x more,
// and a phone that runs out of WebGL memory freezes the scene while the menus carry on).
class Batch {
  constructor(){ this.n9 = 0; this.buf = new Float32Array(9*1024); }
  get p(){ return { length: this.n9/3 }; }            // vertex count ×3, as the old arrays reported
  add(geom, m, hex){
    const g = flatNI(geom), P = g.attributes.position, N = g.attributes.normal, c = col(hex);
    const nm = new T.Matrix3().getNormalMatrix(m), v = new T.Vector3();
    if (this.n9 + P.count*9 > this.buf.length){
      let L = this.buf.length*2; while (L < this.n9 + P.count*9) L *= 2;
      const nb = new Float32Array(L); nb.set(this.buf.subarray(0, this.n9)); this.buf = nb;
    }
    const a = this.buf; let k = this.n9;
    for (let i=0;i<P.count;i++){
      v.fromBufferAttribute(P, i).applyMatrix4(m); a[k]=v.x; a[k+1]=v.y; a[k+2]=v.z;
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); a[k+3]=v.x; a[k+4]=v.y; a[k+5]=v.z;
      a[k+6]=c.r; a[k+7]=c.g; a[k+8]=c.b; k += 9;
    }
    this.n9 = k;
  }
  geometry(){
    // one interleaved buffer (position, normal, colour), sized exactly
    const g = new T.BufferGeometry(), ib = new T.InterleavedBuffer(this.buf.slice(0, this.n9), 9);
    this.buf = new Float32Array(9);  this.n9 = 0;
    g.setAttribute("position", new T.InterleavedBufferAttribute(ib, 3, 0));
    g.setAttribute("normal", new T.InterleavedBufferAttribute(ib, 3, 3));
    g.setAttribute("color", new T.InterleavedBufferAttribute(ib, 3, 6));
    g.computeBoundingSphere(); g.computeBoundingBox();
    // once it is on the GPU the CPU copy is dead weight: drop it (a lost context rebuilds the world)
    ib.onUpload(function(){ this.array = new Float32Array(this.array.length > 0 ? 9 : 0); });
    return g;
  }
  mesh(cast=true, receive=true){
    const m = new T.Mesh(this.geometry(), new T.MeshLambertMaterial({ vertexColors:true }));
    m.castShadow = cast; m.receiveShadow = receive; return m;
  }
}
// box sitting on y0 (world rect coords: x, z)
function bx(b, x, y0, z, sx, sy, sz, hex, ry=0){ b.add(G.box, M(x, y0+sy/2, z, sx, sy, sz, ry), hex); }
function slab(b, r, y0, h, hex){ bx(b, r.x+r.w/2, y0, r.y+r.h/2, r.w, h, r.h, hex); }

/* ── trees ── */
function tree(b, t, shadowBlob=true){
  const conifer = t.k > 0.62;
  const s = t.r;
  if (conifer){
    const c = CONIFER_TONES[Math.floor(t.v*CONIFER_TONES.length)];
    bx(b, t.x, 0, t.y, s*0.18, s*0.5, s*0.18, "#5C4632");
    b.add(G.cone6, M(t.x, s*0.5+s*0.9, t.y, s*1.6, s*1.8, s*1.6, t.v*3), c);
    b.add(G.cone6, M(t.x, s*0.5+s*1.75, t.y, s*1.15, s*1.4, s*1.15, t.v*3+0.5), c);
  } else {
    const c = TREE_TONES[Math.floor(t.v*TREE_TONES.length)];
    bx(b, t.x, 0, t.y, s*0.2, s*0.9, s*0.2, "#6B5038");
    b.add(G.ico, M(t.x, s*1.55, t.y, s*2.1, s*1.9, s*2.1, t.v*5), c);
    b.add(G.ico, M(t.x-s*0.3, s*2.05, t.y-s*0.15, s*1.3, s*1.1, s*1.3, t.v*7), c);
  }
}

/* ── walls with a door gap ── */
const WALL_H = 3.8;
let WALL_T = 1.1;
function wallsFor(b, r, doors, H=WALL_H, hex=PAL.wall, cap=PAL.wallCap){
  // doors: [{side:"L"|"R"|"T"|"B", at:coord, gap}]
  const segs = { T:[[r.x, r.x+r.w]], B:[[r.x, r.x+r.w]], L:[[r.y, r.y+r.h]], R:[[r.y, r.y+r.h]] };
  for (const d of doors){
    const list = segs[d.side], g = (d.gap||7)/2, out = [];
    for (const [a,c] of list){ if (d.at-g > a && d.at+g < c){ out.push([a, d.at-g], [d.at+g, c]); } else out.push([a,c]); }
    segs[d.side] = out;
  }
  const put = (x,z,lx,lz)=>{ bx(b, x, 0, z, lx, H, lz, hex); bx(b, x, H, z, lx+0.15, 0.35, lz+0.15, cap); };
  for (const [a,c] of segs.T) put((a+c)/2, r.y, c-a+WALL_T, WALL_T);
  for (const [a,c] of segs.B) put((a+c)/2, r.y+r.h, c-a+WALL_T, WALL_T);
  for (const [a,c] of segs.L) put(r.x, (a+c)/2, WALL_T, c-a);
  for (const [a,c] of segs.R) put(r.x+r.w, (a+c)/2, WALL_T, c-a);
}
function floorPlanks(b, r, hexA, hexB){
  slab(b, r, 0, FLOOR_Y, hexA);
  for (let z=r.y+3; z<r.y+r.h-1; z+=6) bx(b, r.x+r.w/2, FLOOR_Y, z, r.w-1, 0.02, 0.18, hexB);
}

/* ── pianos & furniture ── */
function upright(b, x, z, yaw, k=1){
  // front faces +z in local space before yaw
  const f = (lx,ly,lz,sx,sy,sz,hex)=>{ const c = Math.cos(yaw), s = Math.sin(yaw); lx*=k; ly*=k; lz*=k; b.add(G.box, M(x + lx*c + lz*s, FLOOR_Y+ly+sy*k/2, z - lx*s + lz*c, sx*k, sy*k, sz*k, yaw), hex); };
  f(0, 0, 0, 7.2, 4.6, 2.2, PAL.pianoBlack);
  f(0, 2.35, 1.2, 7.2, 0.35, 1.4, PAL.pianoBlack);
  f(0, 2.72, 1.25, 6.6, 0.12, 0.95, PAL.keys);
  f(0, 4.6, 0, 7.4, 0.25, 2.4, "#2A2622");
  f(0, 3.3, 1.12, 5.4, 1.1, 0.06, "#E9E2D0");                  // sheet music
  f(0, 0, 3.6, 4.2, 1.7, 1.5, PAL.bench);
}
let GRAND_GEOM = null, GRAND_LID = null;
function grandShapes(){
  if (GRAND_GEOM) return;
  const s = new T.Shape();
  s.moveTo(-3, 0); s.lineTo(3, 0); s.lineTo(3, 6.2);
  s.bezierCurveTo(3, 9.8, -0.2, 10.2, -1.2, 8.2);
  s.bezierCurveTo(-1.8, 6.8, -3, 6.2, -3, 4.5); s.lineTo(-3, 0);
  GRAND_GEOM = new T.ExtrudeGeometry(s, { depth:1.4, bevelEnabled:false, curveSegments:8 });
  GRAND_GEOM.rotateX(-Math.PI/2);       // shape y → −z (tail away from the keys), depth → up
  GRAND_LID = new T.ExtrudeGeometry(s, { depth:0.14, bevelEnabled:false, curveSegments:8 });
  GRAND_LID.rotateX(-Math.PI/2);
}
function grand(b, x, z, yaw, scale=1, y0=FLOOR_Y){
  grandShapes();
  // local: keys at z=0 facing +z, tail toward −z
  const root = M(x, y0, z, scale, scale, scale, yaw);
  const add = (g, m, hex)=>b.add(g, new T.Matrix4().multiplyMatrices(root, m), hex);
  for (const [lx,lz] of [[-2.5,-0.5],[2.5,-0.5],[0,-8]]) add(G.box, M(lx, 1.15, lz, 0.45, 2.3, 0.45), PAL.pianoBlack);
  add(GRAND_GEOM, M(0, 2.3, 0), PAL.pianoBlack);
  // lid propped open on the straight side
  const lid = new T.Matrix4().multiplyMatrices(M(3, 3.7, 0), new T.Matrix4().multiplyMatrices(M(0,0,0,1,1,1,0,0,0.62), M(-3,0,0)));
  add(GRAND_LID, lid, "#151210");
  add(G.box, M(0, 2.95, 0.55, 6.2, 0.3, 1.3), PAL.keys);
  add(G.box, M(0, 3.25, 0.05, 6.2, 0.6, 0.3), PAL.pianoBlack);
  add(G.box, M(0, 0.85, 3.4, 4.2, 1.7, 1.5), PAL.bench);
}
function musicStand(b, x, z, yaw){
  const c = Math.cos(yaw), s = Math.sin(yaw);
  b.add(G.box, M(x, FLOOR_Y+1.5, z, 0.16, 3.0, 0.16), "#2B2622");
  b.add(G.box, M(x + s*0.15, FLOOR_Y+3.2, z + c*0.15, 1.9, 1.3, 0.12, yaw, -0.55), "#2B2622");
  b.add(G.box, M(x + s*0.05, FLOOR_Y+3.25, z + c*0.05, 1.6, 1.0, 0.04, yaw, -0.55), "#EFE9DA");
}
function sideYaw(side){ return { R:-Math.PI/2, L:Math.PI/2, T:0, B:Math.PI }[side]; }   // yaw that faces the piano wall

/* ── campus build (rebuilt whenever something is built) ── */
const RUG_COLS = ["#9E2B25","#3D6E8C","#6B3550","#A87B1F","#2E6B6B","#54507A"];
const POSTERS = ["#C8463A","#3B7DB8","#E0A63A","#4C9A6A","#8A5BB0","#E8E2D4"];
// a single-person practice room: one upright against the back wall, one music stand
const ROOM_FLOORS = [null, "#A47A52", "#7A3238"];      // panelled timber, concert-spec velvet
function buildCell(b, slot, i){
  const lv = roomLv(i);
  slab(b, slot, 0, FLOOR_Y, lv ? ROOM_FLOORS[lv] : i%2 ? PAL.floorA : PAL.floorB);
  const side = slot.side, yaw = sideYaw(side);              // yaw faces the piano wall
  const fx = Math.sin(yaw), fz = Math.cos(yaw);              // unit vector toward the piano wall
  const cx = slot.x+slot.w/2, cz = slot.y+slot.h/2, half = (side==="L"||side==="R" ? slot.w : slot.h)/2;
  const at = d => [cx + fx*(half-d), cz + fz*(half-d)];      // a point d units out from the piano wall
  const k = 0.95, [px,pz] = at(1.1*k+0.5);
  if (TH.id === "salon"){ const [qx,qz] = at(1.9); squarePiano(b, qx, qz, yaw+Math.PI); }
  else upright(b, px, pz, yaw+Math.PI, k);
  if (TH.id === "grand"){ const [cx2,cz2] = at(0.4); for (const l of [-3.6, 3.6]){ bx(b, cx2 + fz*l, FLOOR_Y+5.2, cz2 - fx*l, 0.5, 0.5, 0.5, PAL.brass); bx(b, cx2 + fz*l, FLOOR_Y+5.7, cz2 - fx*l, 0.3, 0.8, 0.3, "#F2E8CF"); bx(b, cx2 + fz*l, FLOOR_Y+6.6, cz2 - fx*l, 0.28, 0.4, 0.28, "#FFD27A"); } }
  // the music stand sits a little to one side so the player reads across it
  const [sx,sz] = at(7.1), lat = 2.3;
  musicStand(b, sx + fz*lat, sz - fx*lat, yaw+Math.PI);
  // a small rug and, now and then, a poster or a pot plant by the door
  const [rx,rz] = at(9.4);
  const rugs = TH.rug || RUG_COLS;
  const v = side==="L"||side==="R";
  bx(b, rx, FLOOR_Y, rz, v ? 4.2 : 6, 0.05, v ? 6 : 4.2, lv === 2 ? "#E9D9B4" : rugs[hash(i*7)%rugs.length]);
  if (lv){
    // acoustic panels: timber slats down both side walls
    const lh = (v ? slot.h : slot.w)/2 - 0.75, pc = lv === 2 ? "#5A3A26" : "#7E5A3C";
    for (const d of [2.6, 5.4, 8.2]) for (const sd of [-1, 1]){
      const [qx,qz] = at(d);
      bx(b, qx + fz*lh*sd, FLOOR_Y+1.2, qz - fx*lh*sd, v ? 2 : 0.35, 3.6, v ? 0.35 : 2, pc);
    }
  }
  if (lv === 2){
    // concert spec: a brass reading lamp by the stand
    const [lx,lz] = at(8.2), o = -2.6;
    bx(b, lx + fz*o, FLOOR_Y, lz - fx*o, 0.25, 4.6, 0.25, PAL.brass);
    bx(b, lx + fz*o, FLOOR_Y+4.4, lz - fx*o, 1.3, 0.8, 1.3, "#FFE3A0");
  }
  const h = hash(i*11)%5;
  if (h === 0){ const [qx,qz] = at(11.2); b.add(G.ico, M(qx - fz*3, FLOOR_Y+1.4, qz + fx*3, 1.9, 2.4, 1.9), "#5E8A68"); }
  if (h === 1){
    const [qx,qz] = at(0.75), v = side==="L"||side==="R";
    if (TH.period){   // a framed portrait of some stern composer
      bx(b, qx - fz*3.2, FLOOR_Y+3.2, qz + fx*3.2, v ? 0.12 : 2.2, 2.8, v ? 2.2 : 0.12, PAL.brass);
      bx(b, qx - fz*3.2 + fx*-0.05, FLOOR_Y+3.5, qz + fx*3.2 + fz*-0.05, v ? 0.12 : 1.6, 2.2, v ? 1.6 : 0.12, "#3E3428");
    } else bx(b, qx - fz*3.2, FLOOR_Y+1.4, qz + fx*3.2, v ? 0.1 : 1.8, 2.2, v ? 1.8 : 0.1, POSTERS[hash(i)%POSTERS.length]);
  }
  WALL_T = 0.6;
  wallsFor(b, slot, [{ side, at: side==="L"||side==="R" ? slot.door[1] : slot.door[0], gap:3.6 }], WALL_H, PAL.wall, sectionCap(slot));
  WALL_T = 1.1;
}
// the founder's studio in the house: bigger, with a grand once you've bought one
function buildStudio(b, slot){
  floorPlanks(b, slot, PAL.floorA, PAL.plank);
  bx(b, slot.x+slot.w/2+4, FLOOR_Y, slot.y+slot.h/2, 30, 0.06, 44, (TH.rug || RUG_COLS)[0]);
  if (TH.period) chandelier(b, slot.x+slot.w/2+4, slot.y+slot.h/2, 11, 2.6);
  const [qx,qz] = seatPos(slot, 1);
  if (S.b.piano) grand(b, qx, qz - 3.4*0.85, 0, 0.85);
  else upright(b, qx, qz - 3.6*0.95, 0, 0.95);
  const [sx,sz] = seatPos(slot, 0);
  musicStand(b, sx + 2.6, sz, -Math.PI/2);
  bx(b, slot.x+slot.w-3.5, FLOOR_Y, slot.y+6, 2.4, 6, 9, "#7A5B4F");                // bookcase
  for (let j=0;j<4;j++) bx(b, slot.x+slot.w-3.5, FLOOR_Y+1+j*1.3, slot.y+6, 2.5, 0.9, 8, TH.period ? ["#6B2E2A","#2E3A4E","#5A4A2E","#3A4A3A"][j] : POSTERS[j]);
  b.add(G.ico, M(slot.x+4, FLOOR_Y+2.6, slot.y+slot.h-5, 3.6, 3.2, 3.6), "#5E8A68");
  bx(b, slot.x+4, FLOOR_Y, slot.y+slot.h-5, 2.4, 1.6, 2.4, "#B07A52");
  if (TH.period) for (const [x,z] of SALON_SEATS){                                    // gilt chairs for the salon's audience
    const yaw = Math.atan2(SALON_PIANO[0]-x, SALON_PIANO[1]-z);
    b.add(G.box, M(x, FLOOR_Y+0.8, z, 2.4, 1.6, 2.4, yaw), "#7A2E3A");
    b.add(G.box, M(x-Math.sin(yaw)*1.2, FLOOR_Y+2.8, z-Math.cos(yaw)*1.2, 2.4, 2.4, 0.4, yaw), "#C99A2E");
  }
  wallsFor(b, slot, [{ side:"L", at: slot.door[1] }]);
}
const SALON_PIANO = [238,510];
const SALON_SEATS = [[199,520],[201,530],[208,537],[217,540],[227,540],[210,527],[220,529],[230,531]];
// the Registrar's Office: one waiting family per enquiry. The Salon: listeners gather for a masterclass.
function drawFrontRooms(t){
  if (!TH.period) return;
  figure({ x:152.6, z:503, yaw:Math.PI/2, pose:"idle", ...lookFor(9001), shirt:"#24303F", skirt:false, tophat:false });
  const n = Math.min(8, Math.floor(S.enq));
  for (let i=0;i<n;i++){
    const x = 162.5 + (i%4)*5.4, z = i < 4 ? 500 : 513;
    figure({ x, z, yaw:-Math.PI/2, pose:"idle", ...lookFor(9100+i), scale:1.05 });
    figure({ x:x+1, z:z+3.2, yaw:-Math.PI/2, pose:"idle", ...lookFor(9200+i), scale:0.7, tophat:false });
  }
  if (t < (V.masterUntil||0)){
    figure({ x:229, z:499, yaw:-0.6, pose:"idle", ...lookFor(9002), gown:true, skirt:false, tophat:false, scale:1.2 });
    SALON_SEATS.forEach(([x,z],i)=>figure({ x, z, yaw:Math.atan2(SALON_PIANO[0]-x, SALON_PIANO[1]-z), pose:"sit", ...lookFor(9300+i), tophat:false, scale:0.85 }));
  }
}
// Long wings are split into sections of seven rooms a side, each with its own wall
// trim colour, and a landing in the corridor where each section starts, so the eye
// has something to hold on to when the wings are full.
const SECTION = 7;
function wingSection(slot){
  const w = WINGS.find(x=>x.id===slot.wing); if (!w) return 0;
  const k = w.v ? Math.round((w.y + w.len - slot.y)/CELL_W) - 1 : Math.round((slot.x - w.x)/CELL_W);
  return Math.floor(k/SECTION);
}
function sectionColour(wing, n){ const acc = TH.rug || RUG_COLS; return acc[((n-1)/2 + wing.charCodeAt(0) + wing.length) % acc.length]; }
// each wing also gets its own tint of the era's wall cap, so W1, E1, W2 and E2 read
// as four different buildings rather than one grid
function wingTrim(wing){
  const acc = TH.rug || RUG_COLS, i = WINGS.findIndex(w=>w.id===wing);
  return "#" + col(PAL.wallCap).clone().lerp(col(acc[(i+1) % acc.length]), 0.32).getHexString();
}
function sectionCap(slot){ const n = wingSection(slot); return n % 2 ? sectionColour(slot.wing, n) : wingTrim(slot.wing); }
// a carpet runner down the corridor of every other section, in that section's colour
function runner(b, x, z, lx, lz, hex){ bx(b, x, FLOOR_Y-0.02, z, lx, 0.05, lz, hex); }
function landing(b, x, z, along){
  // an inlaid floor panel across the corridor, a pot plant either side
  const acc = TH.rug || RUG_COLS, c = acc[Math.round(x+z) % acc.length];
  bx(b, x, FLOOR_Y-0.03, z, along ? 6 : COR_W-0.6, 0.06, along ? COR_W-0.6 : 6, c);
  bx(b, x, FLOOR_Y, z, along ? 4.4 : COR_W-2.4, 0.07, along ? COR_W-2.4 : 4.4, TH.cloud ? "#FFFFFF" : PAL.brass);
  bx(b, x, FLOOR_Y, z, along ? 3.6 : COR_W-3.2, 0.08, along ? COR_W-3.2 : 3.6, c);
  for (const s of [-1, 1]){
    const px = x + (along ? 0 : s*(COR_W/2-0.9)), pz = z + (along ? s*(COR_W/2-0.9) : 0);
    bx(b, px, FLOOR_Y, pz, 1.2, 1.2, 1.2, "#B07A52"); b.add(G.ico, M(px, FLOOR_Y+2, pz, 1.9, 2.1, 1.9, x), "#5E8A68");
  }
}
// a transom arch over the corridor where each section starts: piers set into the
// walls, a lintel, and a stepped crown in the wing's trim (a keystone in the old eras)
function transomArch(b, x, z, along, hex){
  const half = COR_W/2, H = WALL_H + 1.6, L = COR_W + 1.6;
  const stone = TH.cloud ? "#FFFFFF" : TH.id === "concrete" ? "#B0ABA0" : TH.id === "harbour" ? "#D8D2C4" : TH.period ? "#E6DCC6" : PAL.wall;
  const X = (a, l)=>along ? a : l, Z = (a, l)=>along ? l : a;       // a: thickness along the corridor, l: span across it
  for (const sd of [-1, 1]){
    const px = x + (along ? 0 : sd*half), pz = z + (along ? sd*half : 0);
    bx(b, px, 0, pz, 1.1, H, 1.1, stone);
    bx(b, px, H, pz, 1.4, 0.35, 1.4, hex);
  }
  bx(b, x, H, z, X(0.9, L), 0.9, Z(0.9, L), stone);
  bx(b, x, H+0.9, z, X(1.0, L*0.66), 0.7, Z(1.0, L*0.66), hex);
  if (TH.period){
    bx(b, x, H+1.6, z, X(0.9, L*0.34), 0.7, Z(0.9, L*0.34), stone);
    bx(b, x, H+2.3, z, X(1.0, 1.1), 0.8, Z(1.0, 1.1), PAL.brass);           // keystone
  } else if (TH.cloud) bx(b, x, H+1.6, z, X(0.4, L*0.5), 0.25, Z(0.4, L*0.5), GLOW);
  else if (TH.id === "deco") for (const k of [-1, 0, 1]) bx(b, x + (along ? 0 : k*1.6), H+1.6, z + (along ? k*1.6 : 0), X(0.7, 0.6), 1.2 - Math.abs(k)*0.5, Z(0.7, 0.6), GILT);
}
// halfway along each section: a bench against one wall and a potted palm against the
// other, set between two doors so nobody's way in is blocked
function alcove(b, x, z, along, flip){
  const off = COR_W/2 - 0.95, sd = flip ? -1 : 1;
  const wood = TH.cloud ? "#F2F0F8" : TH.id === "concrete" ? "#C8642E" : TH.id === "harbour" ? "#B88A5A" : TH.period ? "#6B4630" : "#7A5B4F";
  const leg = TH.cloud ? GLOW : TH.later ? "#3A3A40" : "#4A3020";
  // the bench: two legs, a seat and a back against the wall
  const bxp = x + (along ? 0 : sd*off), bzp = z + (along ? sd*off : 0);
  for (const e of [-1.7, 1.7]) bx(b, bxp + (along ? e : 0), FLOOR_Y, bzp + (along ? 0 : e), along ? 0.3 : 1.1, 1.1, along ? 1.1 : 0.3, leg);
  bx(b, bxp, FLOOR_Y+1.1, bzp, along ? 4.4 : 1.3, 0.3, along ? 1.3 : 4.4, wood);
  const bk = 0.55*sd;
  bx(b, bxp + (along ? 0 : bk), FLOOR_Y+1.4, bzp + (along ? bk : 0), along ? 4.4 : 0.25, 1.6, along ? 0.25 : 4.4, wood);
  // a lamp on the wall above it
  const lx = bxp + (along ? 0 : sd*0.55), lz = bzp + (along ? sd*0.55 : 0);
  bx(b, lx, FLOOR_Y+4.2, lz, 0.5, 0.9, 0.5, TH.cloud ? GLOW : "#FFE3A0");
  // the palm opposite
  const px = x + (along ? 0 : -sd*off), pz = z + (along ? -sd*off : 0);
  b.add(G.cyl6, M(px, FLOOR_Y+0.65, pz, 1.5, 1.3, 1.5), TH.cloud ? "#FFFFFF" : TH.id === "deco" ? "#2E4A3E" : "#B07A52");
  b.add(G.cyl6, M(px, FLOOR_Y+2.4, pz, 0.28, 2.6, 0.28), "#7A5A3A");
  const leaf = TH.cloud ? "#8EB89A" : "#4F7D5A";
  for (let i=0;i<6;i++){
    const a = i*Math.PI/3 + (x+z)*0.37;
    b.add(G.box, M(px + Math.cos(a)*1.0, FLOOR_Y+3.4, pz - Math.sin(a)*1.0, 2.3, 0.12, 0.75, a, 0, -0.5), leaf);
  }
}
// the corridor floor and end walls of each wing, under whichever cells are built
function buildCorridors(b){
  const built = new Map();
  for (let i=1;i<S.rooms;i++){ const sl = ROOM_SLOTS[i]; if (!built.has(sl.wing)) built.set(sl.wing, []); built.get(sl.wing).push(sl); }
  for (const w of WINGS){
    const cells = built.get(w.id); if (!cells) continue;
    const c = wingCor(w);
    if (w.v){
      const top = Math.min(...cells.map(sl=>sl.y));
      bx(b, c, 0, (top + w.y+w.len)/2, COR_W, FLOOR_Y-0.05, w.y+w.len-top, TH.id==="grand" ? "#EDE6D6" : TH.id==="salon" ? "#B8AD98" : "#D8CDBB");
      if (TH.id === "grand"){ for (let y = top; y < w.y+w.len-0.1; y += 4) for (const dx of [-2, 2]) if (((y-top)/4 + (dx>0)) % 2 < 1) bx(b, c+dx, FLOOR_Y-0.05, y+2, 4, 0.03, 4, "#2A2622"); }
      else for (let y = top+3; y < w.y+w.len; y += 6) bx(b, c, FLOOR_Y-0.05, y, COR_W-0.4, 0.02, 0.12, TH.id==="salon" ? "#A39880" : "#C9BDA8");
      for (let k=SECTION; k*CELL_W < w.len; k+=SECTION){ const y = w.y + w.len - k*CELL_W; if (y > top + 3){ landing(b, c, y, false); transomArch(b, c, y, false, sectionColour(w.id, k/SECTION)); } }
      for (let n=0; (n*SECTION+4)*CELL_W < w.len; n++){ const y = w.y + w.len - (n*SECTION+4)*CELL_W; if (y > top + 3) alcove(b, c, y, false, (n + w.id.length) % 2); }
      for (let n=1; n*SECTION*CELL_W < w.len; n+=2){
        const yb = w.y + w.len - n*SECTION*CELL_W - 3, ya = Math.max(top, w.y + w.len - (n+1)*SECTION*CELL_W + 3);
        if (yb - ya > 2) runner(b, c, (ya+yb)/2, COR_W-3.4, yb-ya, sectionColour(w.id, n));
      }
      // the far end, and a lamp at each end
      bx(b, c, 0, top-0.3, COR_W+1.2, WALL_H, 0.6, PAL.wall); bx(b, c, WALL_H, top-0.3, COR_W+1.4, 0.35, 0.75, PAL.wallCap);
      bx(b, c, 0, w.y+w.len+5, COR_W, 0.25, 10, PAL.path);
      // a sign over the entrance
      if (TH.id === "grand"){
        // a stone arch into the cloister
        for (const dx of [-COR_W/2-0.6, COR_W/2+0.6]) column(b, c+dx, w.y+w.len+0.5, 6.2, 0.6);
        bx(b, c, 7.4, w.y+w.len+0.5, COR_W+3, 1.6, 1.4, "#E6DCC6");
        b.add(G.cyl, M(c, 9, w.y+w.len+0.5, 3, 1.4, 3, 0, Math.PI/2), "#E6DCC6");
      } else {
        for (const dx of [-COR_W/2-0.4, COR_W/2+0.4]) bx(b, c+dx, 0, w.y+w.len+0.5, 0.5, 6.4, 0.5, PAL.wallCap);
        bx(b, c, 6.4, w.y+w.len+0.5, COR_W+1.4, 1.4, 0.6, PAL.ink);
        bx(b, c, 6.6, w.y+w.len+0.85, COR_W-0.6, 1.0, 0.1, PAL.brass);
        if (TH.id === "salon") bx(b, c, 8.2, w.y+w.len+0.5, 0.5, 0.9, 0.5, "#FFD98A");       // a lantern over the door
      }
    } else {
      const xs = [...new Set(cells.map(sl=>sl.x))];
      for (const d of [84,316]){ const k = Math.floor((d-w.x)/CELL_W); xs.push(w.x+k*CELL_W); }
      for (const x of new Set(xs)) bx(b, x+CELL_W/2, 0, c, CELL_W+0.05, FLOOR_Y-0.05, COR_W, TH.id==="grand" ? "#EDE6D6" : TH.id==="salon" ? "#B8AD98" : "#D8CDBB");
      if (TH.id === "grand") for (const x of new Set(xs)) for (let k=0;k<2;k++) for (const dz of [-2,2]) if ((Math.round((x-w.x)/4.5)+k+(dz>0))%2) bx(b, x+2.25+k*4.5, FLOOR_Y-0.05, c+dz, 4.5, 0.03, 4, "#2A2622");
      for (const d of [84,316]) bx(b, d, 0, c+COR_W/2+CELL_D/2, 5, 0.25, CELL_D+1, PAL.path);
      const x1 = Math.min(...xs), x2 = Math.max(...xs)+CELL_W;
      const has = new Set(xs.map(x=>Math.round((x-w.x)/CELL_W)));
      for (let k=SECTION; k*CELL_W < w.len; k+=SECTION) if (has.has(k-1) && has.has(k)){ landing(b, w.x + k*CELL_W, c, true); transomArch(b, w.x + k*CELL_W, c, true, sectionColour(w.id, k/SECTION)); }
      for (let n=0; (n*SECTION+4)*CELL_W < w.len; n++){ const k = n*SECTION+4; if (has.has(k-1) && has.has(k) && ![84,316].some(d=>Math.abs(Math.floor((d-w.x)/CELL_W) - k + 0.5) < 1)) alcove(b, w.x + k*CELL_W, c, true, n % 2); }
      for (const k of has){ const n = Math.floor(k/SECTION); if (n % 2 === 0) continue;
        const a = w.x + k*CELL_W + (k % SECTION === 0 ? 3 : 0), e = w.x + (k+1)*CELL_W - ((k+1) % SECTION === 0 ? 3 : 0);
        runner(b, (a+e)/2, c, e-a+0.02, COR_W-3.4, sectionColour(w.id, n)); }
      for (const x of [x1-0.3, x2+0.3]){ bx(b, x, 0, c, 0.6, WALL_H, COR_W+1.2, PAL.wall); bx(b, x, WALL_H, c, 0.75, 0.35, COR_W+1.4, PAL.wallCap); }
    }
  }
}
function doorSideOf(slot){ return slot.side; }
function buildHouse(b){
  const r = { x:150, y:470, w:40, h:76 };
  if (TH.period) floorPlanks(b, r, PAL.floorA, PAL.plank); else slab(b, r, 0, FLOOR_Y, "#EFE7D6");
  bx(b, 157, FLOOR_Y, 503, 3.4, 3.0, 20, TH.period ? "#6B4630" : PAL.brass);                     // front desk
  bx(b, 157, FLOOR_Y+3.0, 503, 4.0, 0.3, 21, TH.period ? "#4A3020" : "#7A5A2A");
  if (TH.period){ bx(b, 157, FLOOR_Y+3.3, 498, 0.6, 1.2, 0.6, "#F2E8CF"); bx(b, 157, FLOOR_Y+4.5, 498, 0.5, 0.5, 0.5, "#FFD27A"); bx(b, 157, FLOOR_Y+3.3, 508, 1.6, 0.2, 2.2, "#E9E2D0"); }
  bx(b, 172, FLOOR_Y, 527, 12, 0.08, 12, PAL.red);                         // rug
  if (TH.period){                                                           // the registrar's pigeonholes and queue runner
    bx(b, 151.6, FLOOR_Y, 488, 2, 7, 12, "#6B4630");
    for (let j=0;j<3;j++) for (let k=0;k<4;k++) bx(b, 152.7, FLOOR_Y+1+j*2, 483.5+k*3, 0.2, 1.4, 2.2, "#E9E2D0");
    bx(b, 170, FLOOR_Y, 507, 22, 0.07, 6, "#2F4A3A");
  }
  bx(b, 183, FLOOR_Y, 480, 4, 5, 4, "#B07A52"); b.add(G.ico, M(183, FLOOR_Y+6.5, 480, 4, 4, 4), "#5E8A68");
  for (const z of [520,532]) bx(b, 186, FLOOR_Y, z, 4, 1.7, 9, "#7A5B4F");   // waiting chairs
  wallsFor(b, r, [{ side:"B", at:170, gap:8 }, { side:"T", at:170, gap:8 }, { side:"R", at:508 }]);
  if (TH.period) eraPortico(b);
}
function buildHall(b){
  const salon = TH.id === "salon", gild = TH.id === "grand";
  floorPlanks(b, HALL, salon ? "#A8845C" : gild ? "#B39470" : "#DCC6A0", salon ? "#977450" : gild ? "#A28362" : "#CDB58C");
  if (TH.period){ chandelier(b, HALL.x+HALL.w/2, HALL.y+40, 12, 3); chandelier(b, HALL.x+HALL.w/2, HALL.y+66, 12, 3); }
  if (gild) for (let z=HALL.y+28; z<HALL.y+HALL.h-4; z+=14) for (const x of [HALL.x+1.6, HALL.x+HALL.w-1.6]) if (Math.abs(z-HALL_DOOR_Y) > 6) column(b, x, z, 7.2, 0.7, "#E9DCC0");
  bx(b, HALL.x+HALL.w/2, FLOOR_Y, HALL.y+12, HALL.w-2, 1.6, 20, "#5A4232");            // stage
  bx(b, HALL.x+HALL.w/2, FLOOR_Y+1.6, HALL.y+21.6, HALL.w-2, 0.3, 0.8, PAL.red);
  for (let i=0;i<12;i++){                                                             // curtain folds
    const x = HALL.x+3+i*((HALL.w-6)/11);
    bx(b, x, FLOOR_Y+1.6, HALL.y+2.6, 5.2, 9, 1.2 + (i%2)*0.6, salon ? (i%2 ? "#34503C" : "#40604A") : (i%2 ? "#8E2520" : "#A8322B"));
  }
  bx(b, HALL.x+HALL.w/2, FLOOR_Y+10.6, HALL.y+2.6, HALL.w-2, 1.2, 2.2, PAL.brass);      // pelmet
  grand(b, ACC.x, ACC.y, ACC.yaw, 0.9, FLOOR_Y+1.6);              // on the stage, keyboard toward the soloist
  bx(b, STAGE[0], FLOOR_Y, HALL.y+22.6, 6, 0.8, 1.4, "#4A3628");                       // steps up to the stage
  for (let i=0;i<HALL_COLS*HALL_ROWS;i++){                                            // chairs facing the stage
    const [x,z] = hallSeat(i);
    const seat = TH.seat ? TH.seat[0] : salon ? "#7A2E3A" : gild ? "#8E2520" : "#7A2E2A", back = TH.seat ? TH.seat[1] : salon ? "#B08A3E" : gild ? "#C99A2E" : "#7A2E2A";
    bx(b, x, FLOOR_Y, z+0.5, 2.6, 1.9, 2.2, seat);
    bx(b, x, FLOOR_Y+1.9, z+1.5, 2.6, 2.4, 0.4, back);
  }
  wallsFor(b, HALL, [{ side:"R", at:513, gap:8 }], gild ? 7 : 5.5, PAL.wall, gild ? PAL.brass : PAL.wallCap);
}
function buildPark(b){
  if (TH.period){
    // a carriage yard: cobbles, a hitching rail and a water trough
    slab(b, PARK, 0, 0.25, "#9C9280");
    bx(b, PARK.x+31, 0, (PARK.y+PARK.h+ROAD.y1)/2, 16, 0.24, ROAD.y1-(PARK.y+PARK.h), "#9C9280");
    for (let x=PARK.x+2; x<PARK.x+PARK.w; x+=2.6) bx(b, x, 0.25, PARK.y+PARK.h/2, 0.12, 0.02, PARK.h, "#8A8070");
    bx(b, PARK.x+31, 0.25, PARK.y+4, 10, 1.6, 3, "#8A8E90"); bx(b, PARK.x+31, 1.85, PARK.y+4, 9, 0.05, 2.2, "#7FA0A8");
    for (const z of [PARK.y+20, PARK.y+46, PARK.y+72]) { bx(b, PARK.x+31, 0.25, z, 0.4, 3, 0.4, "#4A3A2E"); bx(b, PARK.x+31, 3, z, 0.5, 0.4, 10, "#6B4A30"); }
    for (const [x,z] of [[PARK.x+4,PARK.y+80],[PARK.x+58,PARK.y+8]]) bx(b, x, 0.25, z, 3.4, 2.2, 2.6, "#D8B868");   // hay
    return;
  }
  slab(b, PARK, 0, 0.25, "#8C8780");
  bx(b, PARK.x+31, 0, (PARK.y+PARK.h+ROAD.y1)/2, 16, 0.24, ROAD.y1-(PARK.y+PARK.h), "#8C8780");
  for (let i=0;i<=6;i++){
    const z = PARK.y+4+i*13;
    bx(b, PARK.x+9, 0.25, z, 15, 0.04, 0.5, PAL.line);
    bx(b, PARK.x+PARK.w-9, 0.25, z, 15, 0.04, 0.5, PAL.line);
  }
}
function buildLibrary(b){
  if (TH.period) return buildPeriodLibrary(b);
  const r = LIB, H = 8.5;
  slab(b, r, 0, FLOOR_Y, "#D9C8A6");
  wallsFor(b, r, [{ side:"B", at:200, gap:6 }], H, "#D8C3A0", "#6E5A44");
  // windows along the front
  for (let x=r.x+12; x<r.x+r.w-8; x+=16) if (Math.abs(x-200) > 8) bx(b, x, 2.4, r.y+r.h+0.62, 6, 3.6, 0.2, "#3E4C57");
  // gabled roof (slate in the 1830s, a copper mansard in the 1890s)
  if (TH.id === "grand"){
    bx(b, r.x+r.w/2, H, r.y+r.h/2, r.w+1, 5, r.h+1, "#6E8F7E");
    bx(b, r.x+r.w/2, H+5, r.y+r.h/2, r.w-4, 0.5, r.h-4, "#5E7A6C");
    for (let x=r.x+14; x<r.x+r.w-6; x+=22) bx(b, x, H+1, r.y+r.h+0.6, 3, 3, 1.4, "#E6DCC6");
    b.add(G.ico, M(r.x+r.w/2, H+7, r.y+r.h/2, 6, 6, 6), "#6E8F7E");
  } else {
    const half = r.h/2 + 2, rise = 7, len = Math.hypot(half, rise), ang = Math.atan2(rise, half);
    b.add(G.box, M(r.x+r.w/2, H+rise/2, r.y+half/2-1, r.w+4, 0.8, len, 0, -ang), TH.id==="salon" ? "#4F5866" : "#5E4A3E");
    b.add(G.box, M(r.x+r.w/2, H+rise/2, r.y+r.h-half/2+1, r.w+4, 0.8, len, 0, ang), TH.id==="salon" ? "#5A6472" : "#6B5446");
  }
  // the more levels, the more shelves visible through the door… and a sign
  bx(b, 200, H-1.6, r.y+r.h+0.8, 20, 2.2, 0.3, PAL.ink);
  bx(b, 200, H-1.2, r.y+r.h+0.98, 17, 1.4, 0.1, PAL.brass);
}
// the back building in period dress, the showpiece of each era:
// 1830s neoclassical (pale stone, portico, domed cupola), 1890s Victorian (red brick, mansard, clock tower)
function buildPeriodLibrary(b){
  const r = LIB, salon = TH.id === "salon", cx = r.x+r.w/2, front = r.y+r.h, H = 13;
  const wall = salon ? "#E8DDC2" : "#A4503C", trim = salon ? "#FAF3E0" : "#E9D9B8", glass = "#35434F";
  const roof = salon ? "#56606E" : "#5F917C", dome = salon ? "#6F8F86" : "#4F7D6A";
  const gable = (x, y, zz, w, h, d, hex, n=8)=>{ for (let i=0;i<n;i++) bx(b, x, y+i*h/n, zz, w*(1-i/n), h/n, d, hex); };
  slab(b, r, 0, FLOOR_Y, "#D9C8A6");
  bx(b, cx, 0, r.y+r.h/2, r.w, H, r.h, wall);
  bx(b, cx, 0, r.y+r.h/2, r.w+1.2, 1.8, r.h+1.2, "#B9AE98");                 // plinth
  for (const y of [6.8, H-0.6]) bx(b, cx, y, r.y+r.h/2, r.w+1.4, 0.7, r.h+1.4, trim);   // string course, cornice
  // two storeys of evenly spaced sash windows
  for (let i=1;i<=6;i++) for (const d of [-1,1]){
    const x = cx + d*(18+i*8.8);
    if (x < r.x+3 || x > r.x+r.w-3) continue;
    for (const [y,h] of [[2.4,3.6],[8,3.4]]){
      bx(b, x, y-0.4, front+0.1, 4.6, h+0.8, 0.3, trim);
      bx(b, x, y, front+0.3, 3.6, h, 0.2, glass);
      bx(b, x, y, front+0.45, 0.25, h, 0.1, trim); bx(b, x, y+h/2, front+0.45, 3.6, 0.25, 0.1, trim);
    }
  }
  // roof: stepped pitch in slate (1830s) or a steep copper mansard (1890s)
  const tiers = salon ? 6 : 5, rise = salon ? 0.8 : 1.3;
  for (let i=0;i<tiers;i++) bx(b, cx, H+0.1+i*rise, r.y+r.h/2, r.w-i*(salon?3:2.4), rise, r.h-i*(salon?6.6:4), roof);
  if (!salon) for (let x=r.x+12; x<r.x+r.w-8; x+=17) if (Math.abs(x-cx) > 26){ bx(b, x, H+0.4, front-1.6, 4, 3.4, 3, trim); bx(b, x, H+1, front, 2.4, 2.2, 0.2, glass); gable(x, H+3.8, front-1.6, 4.6, 1.6, 3.2, roof, 4); }
  for (const x of [r.x+6, r.x+r.w-6]) bx(b, x, H, r.y+r.h/2, 4, salon?7:10, 5, salon ? "#C9BEA6" : "#8A3F30");   // chimneys
  // central portico
  const pz = front+4.6;
  bx(b, cx, 0, front+3, 36, 1.8, 6.4, "#D6CAB2");
  if (salon) for (let k=0;k<3;k++) bx(b, cx, 0, front+6.6+k*1.1, 30-k*2, 1.4-k*0.45, 1.1, "#CFC3AA");      // steps
  bx(b, cx, 1.8, front+0.2, 4.4, 6, 0.4, "#4A3020");                                            // front door
  for (let i=0;i<6;i++) column(b, cx-15+i*6, pz, H-2.6, 1.05);
  bx(b, cx, H-0.8, front+2.8, 35, 1.8, 6, trim);
  gable(cx, H+1, front+3.4, 36, 6.4, 4.6, trim);
  gable(cx, H+1.7, front+5.75, 28, 4.4, 0.2, salon ? "#D8C9A6" : "#A4503C");
  // cupola (1830s) or clock tower (1890s), with a clock facing the courtyard
  const base = H+4, th = salon ? 11 : 17, cz = r.y+r.h/2+6;
  bx(b, cx, base, cz, 13, th, 13, wall);
  bx(b, cx, base+th, cz, 15, 1, 15, trim);
  const cy = base+th-3.4;
  b.add(G.ico, M(cx, cy, cz+6.6, 6.4, 6.4, 0.8), PAL.brass);
  b.add(G.ico, M(cx, cy, cz+6.9, 5.2, 5.2, 0.8), "#FBF6E8");
  bx(b, cx, cy, cz+7.4, 0.35, 2, 0.15, PAL.ink); bx(b, cx+0.7, cy-0.15, cz+7.4, 1.5, 0.35, 0.15, PAL.ink);
  if (salon){
    [14,13.4,12,9.8,6.6].forEach((w,i)=>b.add(G.cyl, M(cx, base+th+1.7+i*1.4, cz, w, 1.4, w), dome));
    bx(b, cx, base+th+8, cz, 2.4, 2.6, 2.4, trim); b.add(G.ico, M(cx, base+th+11.6, cz, 2.4, 2.4, 2.4), PAL.brass);
  } else {
    gable(cx, base+th+1, cz, 14, 11, 14, dome, 10);
    bx(b, cx, base+th+11.5, cz, 0.6, 5, 0.6, PAL.brass);
  }
  if (salon){
    // formal approach: gravel walk, clipped hedging and lamps down to the courtyard path
    const z0 = front+9, z1 = 202;
    bx(b, cx, 0.1, (z0+z1)/2, 18, 0.25, z1-z0, "#D8CCAE");
    for (const d of [-1,1]){
      bx(b, cx+d*19, 0, (z0+z1)/2, 16, 1.4, z1-z0-6, "#5F7F52");
      bx(b, cx+d*19, 1.4, (z0+z1)/2, 11, 0.5, z1-z0-11, "#86A06A");
      for (const zz of [z0+3, z1-5]){ bx(b, cx+d*10, 0, zz, 0.5, 6, 0.5, "#2A2A2E"); bx(b, cx+d*10, 6, zz, 1.4, 1.5, 1.4, "#FFD27A"); }
    }
  }
}
function buildShed(b){
  const r = SHED, H = 5;
  slab(b, r, 0, 0.4, "#9A8468");
  bx(b, r.x+r.w/2, 0.4, r.y+r.h/2, r.w, H, r.h, "#7C6046");
  for (let x=r.x+2; x<r.x+r.w; x+=3) bx(b, x, 0.4, r.y+r.h+0.05, 0.3, H, 0.2, "#5C4532");
  bx(b, r.x+r.w/2, 0.4, r.y+r.h+0.1, 7, 4, 0.3, "#3E2E22");                            // door
  bx(b, r.x+r.w/2, H+0.4, r.y+r.h/2, r.w+3, 0.8, r.h+3, "#4A3A2E");
  // a giant metronome on the roof (pendulum animated separately)
  b.add(G.cone4, M(r.x+r.w/2, H+1.2+5.5, r.y+r.h/2, 9, 11, 7, Math.PI/4), "#6B4A2E");
  // little metronomes for sale out front, one per level
  for (let i=0;i<S.b.metro;i++) b.add(G.cone4, M(r.x+4+i*4.4, 1.6, r.y+r.h+4.5, 2.2, 2.6, 1.8, Math.PI/4), "#3A2A20");
}
function buildKiosk(b){
  const [kx,kz] = KIOSK;
  b.add(G.cyl6, M(kx, 2.6, kz, 16, 5.2, 16), "#F0E7D6");
  b.add(G.cone6, M(kx, 5.2+2.6, kz, 22, 5.2, 22), "#6B3550");
  bx(b, kx, 0.4, kz+7.8, 8, 2.8, 1.4, PAL.brass);                                      // counter
  for (const [dx,dz,c] of [[-20,14,"#9E2B25"],[20,14,"#3D6E8C"],[-20,-12,"#A87B1F"],[20,-12,"#2E6B6B"]]){
    b.add(G.cyl, M(kx+dx, 1.4, kz+dz, 3.6, 0.3, 3.6), "#EFEAE0");
    b.add(G.cyl, M(kx+dx, 0.7, kz+dz, 0.3, 1.4, 0.3), "#6A6A6A");
    b.add(G.cyl, M(kx+dx, 3.5, kz+dz, 0.2, 5, 0.2), "#6A6A6A");
    b.add(G.cone8, M(kx+dx, 6.4, kz+dz, 10, 2.0, 10), c);
  }
}
function buildFountain(b){
  const [kx,kz] = KIOSK;
  b.add(G.cyl, M(kx, 0.9, kz, 16, 1.8, 16), "#CFC6B4");
  b.add(G.cyl, M(kx, 1.4, kz, 14, 1.1, 14), "#8FB4BE");
  b.add(G.cyl, M(kx, 2.6, kz, 2, 3.5, 2), "#CFC6B4");
  b.add(G.cyl, M(kx, 4.4, kz, 5, 0.6, 5), "#CFC6B4");
}
function buildCampus(){
  const b = new Batch();
  if (TH.period) return buildEraCampus(b);
  if (TH.later) return buildLaterCampus(b);
  // lawn, hedges, gate
  bx(b, 200, 0, 346, 384, 0.12, 492, PAL.lawn);
  const hedge = (x,z,lx,lz)=>{ bx(b, x, 0, z, lx, 2.6, lz, PAL.hedge); bx(b, x, 2.6, z, lx-0.4, 0.5, lz-0.4, PAL.hedgeTop); };
  hedge(200, 100, 386, 2.8); hedge(8, 346, 2.8, 494); hedge(392, 346, 2.8, 494);
  hedge(99, 592, 182, 2.8); hedge(301, 592, 182, 2.8);
  for (const x of [188, 212]){ bx(b, x, 0, 592, 3.4, 7, 3.4, "#8E5A44"); bx(b, x, 7, 592, 4, 0.8, 4, "#6E4434"); }
  // paths & courtyard
  bx(b, 200, 0.1, 569, 8, 0.2, 46, PAL.path);
  bx(b, 200, 0.1, 562.5, 244, 0.2, 9, PAL.path);
  bx(b, 84, 0.1, 383, 10, 0.2, 362, PAL.path);
  bx(b, 316, 0.1, 383, 10, 0.2, 362, PAL.path);
  bx(b, 200, 0.1, 207, 372, 0.2, 10, PAL.path);
  slab(b, COURT, 0.1, 0.3, PAL.paving);
  for (let x=COURT.x+8; x<COURT.x+COURT.w; x+=8) bx(b, x, 0.4, COURT.y+COURT.h/2, 0.18, 0.02, COURT.h, "#CFC5B2");
  for (let z=COURT.y+8; z<COURT.y+COURT.h; z+=8) bx(b, COURT.x+COURT.w/2, 0.4, z, COURT.w, 0.02, 0.18, "#CFC5B2");
  for (const [x,z] of [[158,262],[242,262],[158,452],[242,452]]){ bx(b, x, 0.4, z, 7, 1.6, 7, "#B9AE98"); tree(b, { x, y:z, r:4.2, v:0.3, k:0.2 }); }
  for (const [x,z] of [[156,330],[156,390],[244,330],[244,390]]){
    bx(b, x, 0.4, z, 2.4, 1.4, 11, PAL.wood); bx(b, x + (x<200?-1.2:1.2), 1.8, z, 0.5, 2, 11, PAL.wood);
  }
  if (S.b.cafe) buildKiosk(b); else buildFountain(b);
  clefParterre(b); if (S.b.bandstand) addBandstand(b);
  // gardens and slot trees
  for (const t of GARDEN_W) tree(b, t);
  for (const t of GARDEN_E) tree(b, t);
  buildStudio(b, ROOM_SLOTS[0]);
  for (let i=1;i<MAX_ROOMS;i++){
    if (i < S.rooms) buildCell(b, ROOM_SLOTS[i], i);
    else if (i !== S.rooms) for (const t of SLOT_TREES[i]) tree(b, t);
  }
  buildCorridors(b);
  buildHouse(b);
  if (S.b.hall) buildHall(b); else for (const t of HALL_TREES) tree(b, t);
  if (S.b.dropoff) buildPark(b); else for (const t of PARK_TREES) tree(b, t);
  if (S.b.library) buildLibrary(b); else for (const t of LIB_TREES) tree(b, t);
  if (S.b.metro) buildShed(b); else for (const t of SHED_TREES) tree(b, t);
  buildLegends(b);
  // the bus stop
  for (const x of [BUS_PARK_X+9, BUS_PARK_X+23]) bx(b, x, 0.3, 588.5, 0.4, 6, 0.4, "#3A342C");
  bx(b, BUS_PARK_X+16, 6.3, 589, 16, 0.4, 4.5, "#9DB0B8");
  bx(b, BUS_PARK_X+16, 0.3, 587.6, 12, 1.6, 1.4, PAL.wood);
  return b.mesh();
}

// the same campus, built in period dress
function buildEraCampus(b){
  eraGrounds(b);
  if (S.b.cafe) eraCafe(b); else eraFountain(b);
  clefParterre(b); if (S.b.bandstand) addBandstand(b);
  for (const t of GARDEN_W) tree(b, t);
  for (const t of GARDEN_E) tree(b, t);
  buildStudio(b, ROOM_SLOTS[0]);
  for (let i=1;i<MAX_ROOMS;i++){
    if (i < S.rooms) buildCell(b, ROOM_SLOTS[i], i);
    else if (i !== S.rooms) for (const t of SLOT_TREES[i]){
      // keep the view of the back building open in the 1830s
      if (TH.id === "salon" && S.b.library && t.y < 205 && t.x > 150 && t.x < 250) continue;
      tree(b, t);
    }
  }
  buildCorridors(b);
  buildHouse(b);
  if (S.b.hall) buildHall(b); else for (const t of HALL_TREES) tree(b, t);
  if (S.b.dropoff) buildPark(b); else for (const t of PARK_TREES) tree(b, t);
  if (S.b.library) buildLibrary(b); else for (const t of LIB_TREES) tree(b, t);
  if (S.b.metro) buildShed(b); else for (const t of SHED_TREES) tree(b, t);
  buildLegends(b);
  // the coach stop: a post with a painted sign
  bx(b, BUS_PARK_X+16, 0.3, 588.5, 0.5, 8, 0.5, "#2A2A2E");
  bx(b, BUS_PARK_X+16, 6.6, 588.9, 5, 2.4, 0.3, "#2F4A3A"); bx(b, BUS_PARK_X+16, 6.9, 589.1, 4.2, 1.7, 0.1, PAL.brass);
  return b.mesh();
}
// statues of the school's legends, newest first, either side of the front path
function buildLegends(b){ S.legends.slice(0, STATUE_SPOTS.length).forEach((l,i)=>eraStatue(b, STATUE_SPOTS[i][0], STATUE_SPOTS[i][1], STATUE_SPOTS[i][2])); }

/* ── static surroundings: ground, street, forest (built once) ── */
let worldGroup = null;
function buildWorld(){
  if (worldGroup){ scene.remove(worldGroup); disposeTree(worldGroup); }
  worldGroup = new T.Group(); worldGroup.name = "world";
  const b = new Batch();
  if (TH.cloud) bx(b, 200, -140, 400, 3200, 0.4, 3200, PAL.ground);
  else bx(b, 200, -0.4, 400, 3200, 0.4, 3200, PAL.ground);
  bx(b, 200, 0, 618, 3200, 0.18, ROAD.y2-ROAD.y1, PAL.road);
  bx(b, 200, 0, 592, 3200, 0.35, 12, PAL.footpath);
  bx(b, 200, 0, 643, 3200, 0.35, 10, PAL.footpath);
  bx(b, 200, 0.35, 597.8, 3200, 0.06, 0.6, PAL.kerb);
  bx(b, 200, 0.35, 638.2, 3200, 0.06, 0.6, PAL.kerb);
  if (TH.period) buildEraStreet(b);
  else if (TH.later) laterStreet(b);
  else {
  for (let x=-1400; x<1800; x+=13) if (Math.abs(x-200) > 14) bx(b, x, 0.18, 618, 7, 0.03, 0.7, PAL.line);
  for (let i=0;i<7;i++) bx(b, 200, 0.18, 601.5+i*5.3, 14, 0.03, 2.6, PAL.line);   // zebra crossing
  bx(b, BUS_PARK_X, 0.18, 600.5, 56, 0.03, 0.6, "#E9C75F");
  }
  // street lamps
  if (!TH.period && !TH.later) for (let x=-600; x<1000; x+=46){
    if (Math.abs(x-200) < 20) continue;
    bx(b, x, 0.35, 588.5, 0.5, 11, 0.5, "#3E3A36");
    bx(b, x, 11.3, 590, 0.4, 0.4, 3.2, "#3E3A36");
    bx(b, x, 10.8, 591.4, 1.4, 0.5, 1.4, "#F3E2B0");
  }
  const world = b.mesh(TH.period || !!TH.later, true);
  worldGroup.add(world);
  if (TH.period || TH.town) buildTown(worldGroup);
  if (TH.cloud) buildCloudWorld(worldGroup);
  // forest in chunks so off-screen chunks are culled
  const chunks = new Map();
  for (const t of FOREST){
    if ((TH.period || TH.town || TH.cloud) && inTown(t.x, t.y)) continue;
    const k = Math.floor(t.x/320)+","+Math.floor(t.y/320);
    if (!chunks.has(k)) chunks.set(k, new Batch());
    tree(chunks.get(k), t);
  }
  for (const fb of chunks.values()){ const m = fb.mesh(false, false); m.geometry.computeBoundingSphere(); worldGroup.add(m); }
  scene.add(worldGroup);
  V.worldEra = S.era||0;
}

/* ── instanced people & props ── */
const IM = {};
function mkIM(name, geom, color, max, perInstanceColor=false, basic=false){
  const mat = basic ? new T.MeshBasicMaterial({ color }) : new T.MeshLambertMaterial({ color: perInstanceColor ? "#ffffff" : color });
  const m = new T.InstancedMesh(geom, mat, max);
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  if (perInstanceColor){ m.setColorAt(0, col("#ffffff")); m.instanceColor.setUsage(T.DynamicDrawUsage); }
  m.castShadow = !basic; m.receiveShadow = false; m.frustumCulled = false; m.count = 0;
  m.userData.n = 0; m.userData.pc = perInstanceColor;
  scene.add(m); IM[name] = m;
}
const MAXF = 760;
function buildInstancing(){
  const box = G.box;
  const hairGeom = new T.SphereGeometry(1, 10, 6, 0, Math.PI*2, 0, Math.PI*0.56);
  const cylZ = new T.CylinderGeometry(0.5, 0.5, 1, 14); cylZ.rotateX(Math.PI/2);          // disc facing +z
  const bellZ = new T.CylinderGeometry(0.5, 0.1, 1, 12, 1, true); bellZ.rotateX(Math.PI/2);  // flares toward +z
  const tube = new T.CylinderGeometry(0.5, 0.5, 1, 8);
  const cone = new T.CylinderGeometry(0.32, 0.5, 1, 10);
  mkIM("leg", box, "#fff", MAXF*2, true);
  mkIM("torso", box, "#fff", MAXF, true);
  mkIM("arm", box, "#fff", MAXF*2, true);
  mkIM("head", new T.IcosahedronGeometry(1, 1), "#fff", MAXF, true);
  mkIM("hair", hairGeom, "#fff", MAXF, true);
  mkIM("hat", box, "#1E1E24", 120);
  mkIM("tassel", box, PAL.brass, 120);
  mkIM("scroll", tube, "#F4EEDC", 120);
  // violin
  mkIM("vBody", cylZ, "#A0501E", 400);
  mkIM("vNeck", box, "#2A1A10", 400);
  mkIM("bow", box, "#D8C69A", 400);
  // guitar
  mkIM("gBody", cylZ, "#C98A4A", 800);
  mkIM("gHole", cylZ, "#2A1A10", 400);
  mkIM("gNeck", box, "#5A3A20", 400);
  // brass
  mkIM("pipe", tube, PAL.brass, 1600);
  mkIM("bell", bellZ, "#D8A830", 800);
  mkIM("saxBody", cone, "#D0A02E", 400);
  // voice folder, piano keyboard, triangle
  mkIM("folder", box, "#1E1E22", 400);
  mkIM("paper", box, "#F2EEE2", 600);
  mkIM("kbBody", box, "#1C1A18", 400);
  mkIM("kbKeys", box, "#F4F0E6", 400);
  mkIM("kbLeg", box, "#3A3632", 800);
  mkIM("benchI", box, "#5A3E2A", 400);
  mkIM("tri", tube, "#C9CCD2", 1200);
  // cases, phones, sulk clouds
  mkIM("case", box, "#fff", MAXF, true);
  mkIM("phone", box, "#1A1A1E", MAXF);
  mkIM("screen", box, "#BFE3FF", MAXF, false, true);
  mkIM("cloud", new T.IcosahedronGeometry(1, 1), "#6F7787", MAXF*2);
  // costume pieces for the period eras
  mkIM("skirt", new T.CylinderGeometry(0.55, 1.05, 1, 10), "#fff", MAXF, true);
  mkIM("tophat", new T.CylinderGeometry(0.5, 0.5, 1, 10), "#1E1E22", MAXF);
  mkIM("brim", new T.CylinderGeometry(0.5, 0.5, 1, 12), "#1E1E22", MAXF);
  mkIM("book", box, "#6B2E2A", MAXF);
  mkIM("pages", box, "#F2EAD6", MAXF);
  // cello and harp
  mkIM("cBody", cylZ, "#7A3B22", 300);
  mkIM("clar", tube, "#1E1E24", 600);
  mkIM("eBody", box, "#fff", 300, true);
  mkIM("drum", new T.CylinderGeometry(0.5, 0.5, 1, 12), "#fff", 1000, true);
  mkIM("cymbal", new T.CylinderGeometry(0.5, 0.5, 1, 12), "#D8B040", 500);
  mkIM("harpW", box, "#B8902E", 1200);
  mkIM("string", box, "#F2E8CF", 1200);
  makeVehicles();
}
// the street traffic and the exam vehicle: cars and a bus today; carriages and a
// stagecoach in the 1830s; cabs and a horse-drawn omnibus in the 1890s
const HORSE_COLS = ["#7A4A2A","#5A3A22","#8A6A4A","#3A2A20","#B8A890","#6B4A30"];
function horseInto(b, x0, z0, k=1){
  const dark = "#2A2018";
  b.add(G.box, M(x0, 5.1*k, z0, 6*k, 2.6*k, 2*k), "#FFFFFF");
  for (const [lx,lz] of [[-2.3,-0.6],[-2.3,0.6],[2.2,-0.6],[2.2,0.6]]){ b.add(G.box, M(x0+lx*k, 1.9*k, z0+lz*k, 0.55*k, 3.8*k, 0.55*k), "#FFFFFF"); b.add(G.box, M(x0+lx*k, 0.25*k, z0+lz*k, 0.65*k, 0.5*k, 0.65*k), dark); }
  b.add(G.box, M(x0+3.4*k, 6.7*k, z0, 1.2*k, 3.4*k, 1.0*k, 0, 0, -0.6), "#FFFFFF");
  b.add(G.box, M(x0+3.1*k, 7.1*k, z0, 0.5*k, 3.0*k, 0.4*k, 0, 0, -0.6), dark);
  b.add(G.box, M(x0+4.7*k, 7.9*k, z0, 2.4*k, 1.1*k, 0.9*k, 0, 0, -0.45), "#FFFFFF");
  b.add(G.box, M(x0-3.3*k, 4.4*k, z0, 0.45*k, 2.6*k, 0.45*k, 0, 0, 0.35), dark);
}
function makeVehicles(){
  for (const k of ["car","horse","bus"]) if (IM[k]){ scene.remove(IM[k]); IM[k].geometry.dispose(); IM[k].material.dispose(); delete IM[k]; }
  const mkInst = (geom, n)=>{ const m = new T.InstancedMesh(geom, new T.MeshLambertMaterial({ vertexColors:true }), n);
    m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.setColorAt(0, col("#fff")); m.castShadow = true; m.frustumCulled = false; m.count = 0;
    m.userData.n = 0; m.userData.pc = true; scene.add(m); return m; };
  const cb = new Batch(), bb = new Batch();
  if (TH.later) laterVehicles(cb, bb);
  else if (!TH.period){
    cb.add(G.box, M(0, 1.6, 0, 11, 2.4, 5.6), "#FFFFFF");
    cb.add(G.box, M(-0.6, 3.6, 0, 6, 1.7, 5.0), "#EDEDED");
    cb.add(G.box, M(-0.6, 3.6, 0, 6.15, 1.1, 5.1), "#5A6670");
    for (const [x,z] of [[-3.6,-2.6],[3.6,-2.6],[-3.6,2.6],[3.6,2.6]]) cb.add(G.cyl, M(x, 1.0, z, 2.0, 0.8, 2.0, 0, Math.PI/2), "#1E1E1E");
    // the exam bus
    bb.add(G.box, M(0, 4.6, 0, 50, 7.4, 12), PAL.red);
    bb.add(G.box, M(0, 6.2, 0, 50.2, 2.6, 12.2), "#2E3A44");
    bb.add(G.box, M(0, 2.6, 0, 50.2, 1.2, 12.2), "#F3EDDF");
    bb.add(G.box, M(0, 8.5, 0, 48, 0.5, 11), "#B5352C");
    bb.add(G.box, M(6, 8.9, 0, 10, 0.5, 6), "#E9E4D8");
    bb.add(G.box, M(-14, 8.9, 0, 8, 0.5, 6), "#E9E4D8");
    bb.add(G.box, M(-14, 4.6, -6.1, 4, 6, 0.2), "#2E3A44");   // door (north side)
    for (const [x,z] of [[-16,-5.6],[16,-5.6],[-16,5.6],[16,5.6]]) bb.add(G.cyl, M(x, 1.3, z, 2.6, 1.2, 2.6, 0, Math.PI/2), "#1E1E1E");

  } else {
    // a closed carriage behind one horse (the instance colour paints the body)
    const wood = "#3A2A1E";
    cb.add(G.box, M(-3.6, 4.0, 0, 4.6, 3.4, 4.2), "#FFFFFF");
    cb.add(G.box, M(-3.6, 4.6, 0, 4.7, 1.2, 4.3), "#3E4650");
    cb.add(G.box, M(-3.6, 5.9, 0, 5.0, 0.4, 4.6), "#2A2622");
    cb.add(G.box, M(-0.6, 4.0, 0, 1.6, 1.4, 3.0), "#2A2622");
    for (const z of [-2.3, 2.3]){ cb.add(G.cyl, M(-4.6, 1.8, z, 3.6, 0.3, 3.6, 0, Math.PI/2), wood); cb.add(G.cyl, M(-1.0, 1.3, z, 2.6, 0.3, 2.6, 0, Math.PI/2), wood); }
    for (const z of [-1.0, 1.0]) cb.add(G.box, M(1.6, 3.4, z, 4.4, 0.25, 0.25), "#4A3A2E");
    IM.car = mkInst(cb.geometry(), 120);
    const hb = new Batch(); horseInto(hb, 5.4, 0, 0.8);
    IM.horse = mkInst(hb.geometry(), 120);
    // the exam vehicle, front toward +x, door at x −14 on the north side
    const gold = "#C99A2E";
    if (TH.id === "salon"){
      bb.add(G.box, M(-11, 6.4, 0, 18, 6.6, 9), "#2F4A3A");
      bb.add(G.box, M(-11, 7.6, 0, 18.2, 2.2, 9.2), "#3E4650");
      bb.add(G.box, M(-11, 3.0, 0, 18.4, 0.6, 9.4), gold);
      bb.add(G.box, M(-11, 9.9, 0, 18.6, 0.5, 9.6), "#1E2A22");
      for (const [x,c] of [[-16,"#6B4A30"],[-11,"#8A6A3A"],[-6,"#5A3A2A"]]) bb.add(G.box, M(x, 11.1, 0, 3.6, 2, 6.5), c);   // luggage
      bb.add(G.box, M(-14, 6.2, -4.6, 3.6, 5, 0.2), "#24382C");
      bb.add(G.box, M(0, 6.6, 0, 3, 1, 6), "#1E2A22");                                  // driver's box
      for (const z of [-4.9, 4.9]){ bb.add(G.cyl, M(-17, 3, z, 6, 0.5, 6, 0, Math.PI/2), gold); bb.add(G.cyl, M(-5, 2.4, z, 4.8, 0.5, 4.8, 0, Math.PI/2), gold); }
      for (const z of [-1.4, 1.4]) bb.add(G.box, M(6, 3.6, z, 16, 0.3, 0.3), "#4A3A2E");
      horseInto(bb, 7, -2.1); horseInto(bb, 7, 2.1); horseInto(bb, 14.5, -2.1); horseInto(bb, 14.5, 2.1);
    } else {
      // a horse-drawn omnibus: red and cream, passengers' bench on the roof
      bb.add(G.box, M(-11, 5.6, 0, 22, 6, 8.6), "#7A2E2A");
      bb.add(G.box, M(-11, 6.6, 0, 22.2, 1.8, 8.8), "#3E4650");
      bb.add(G.box, M(-11, 4.0, 0, 22.3, 1.4, 8.9), "#EDE3CF");
      bb.add(G.box, M(-11, 8.8, 0, 22.4, 0.5, 9), "#5A2220");
      bb.add(G.box, M(-11, 10.0, 0, 18, 1.6, 1.4), "#6B4A30");                         // knifeboard seat
      for (const z of [-4.2, 4.2]) bb.add(G.box, M(-11, 10.2, z, 21, 1.4, 0.15), "#EDE3CF");  // advertising boards
      bb.add(G.box, M(-14, 5.6, -4.4, 3.4, 5, 0.2), "#5A2220");
      bb.add(G.box, M(1, 7.5, 0, 2.6, 1, 4), "#3A2A1E");
      for (const z of [-4.6, 4.6]){ bb.add(G.cyl, M(-18, 2.6, z, 5.2, 0.5, 5.2, 0, Math.PI/2), "#3A2A1E"); bb.add(G.cyl, M(-4, 2.2, z, 4.4, 0.5, 4.4, 0, Math.PI/2), "#3A2A1E"); }
      for (const z of [-1.2, 1.2]) bb.add(G.box, M(4, 3.6, z, 10, 0.3, 0.3), "#4A3A2E");
      horseInto(bb, 8, -1.8); horseInto(bb, 8, 1.8);
    }
  }
  if (!IM.car) IM.car = mkInst(cb.geometry(), 120);
  const bus = bb.mesh(true, false); bus.visible = false; scene.add(bus); IM.bus = bus;
}
const RM = new T.Matrix4(), IRM = new T.Matrix4(), LM = new T.Matrix4(), WM = new T.Matrix4();
const _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3(), _d = new T.Vector3();
const DOWN = new T.Vector3(0,-1,0);
function L(px,py,pz, rx=0,ry=0,rz=0, sx=1,sy=1,sz=1){ _e.set(rx,ry,rz,"YXZ"); _q.setFromEuler(_e); _p.set(px,py,pz); _s.set(sx,sy,sz); return LM.compose(_p,_q,_s); }
function put(name, parent, local, c){
  const m = IM[name], i = m.userData.n;
  if (i >= m.instanceMatrix.count) return;
  m.userData.n++;
  WM.multiplyMatrices(parent, local);
  m.setMatrixAt(i, WM);
  if (m.userData.pc) m.setColorAt(i, col(c || "#ffffff"));
}
function arm(sx,sy,sz, hx,hy,hz, c){
  _d.set(hx-sx, hy-sy, hz-sz); const dist = _d.length(); _d.normalize();
  _q.setFromUnitVectors(DOWN, _d);
  const l = clamp(dist, 1.0, 1.85);
  _p.set(sx+_d.x*l/2, sy+_d.y*l/2, sz+_d.z*l/2); _s.set(0.36, l, 0.42);
  LM.compose(_p,_q,_s); put("arm", RM, LM, c);
}
function leg(x, hipY, rot, c){
  _e.set(rot,0,0,"YXZ"); _q.setFromEuler(_e); _d.set(0,-0.95,0).applyQuaternion(_q);
  _p.set(x+_d.x, hipY+_d.y, _d.z); _s.set(0.5,1.9,0.56); LM.compose(_p,_q,_s); put("leg", RM, LM, c);
}
function instrumentRoot(px,py,pz, rx,ry,rz){ L(px,py,pz,rx,ry,rz); IRM.multiplyMatrices(RM, LM); return IRM; }
const CASES = {
  cello:    { l:3.8, h:1.4, w:0.8,  c:"#2E2A36" },
  violin:   { l:2.1, h:0.6, w:0.45, c:"#4A2F27" },
  guitar:   { l:2.9, h:1.1, w:0.38, c:"#232326" },
  trumpet:  { l:1.4, h:0.6, w:0.7,  c:"#3A3330" },
  saxophone:{ l:2.0, h:0.75,w:0.7,  c:"#2B2B36" },
  clarinet: { l:1.5, h:0.45,w:0.5,  c:"#1E1E24" },
  electric: { l:2.9, h:1.0, w:0.34, c:"#1A1A1C" },
  drums:    { l:1.5, h:1.1, w:0.45, c:"#3A3A3A" },      // the stick bag; the kit lives in the room
  theremin: { l:1.7, h:1.0, w:0.6,  c:"#6B4A30" },
};
const E_GUITAR = ["#B83A3A","#1E1E22","#E8E0CC","#2E5E9E","#D0A02E"], DRUM_SHELL = ["#8E2520","#2E4A7A","#E8E0CC","#1E1E22"];
// one figure: f = {x, z, yaw, pose, inst, shirt, pants, skin, hair, scale, phase, gown, phone, cloud}
function figure(f){
  const t = f.still ? 1.3 : V.t, sc = (f.scale || 1)*1.55, walk = f.pose === "walk";
  const ph = t*9 + f.phase;
  const bob = walk ? Math.abs(Math.sin(ph))*0.13 : 0;
  const seatedPlay = f.pose === "play" && (f.inst === "cello" || f.inst === "harp" || f.inst === "drums");
  const sit = f.pose === "keys" || f.pose === "sit" || seatedPlay;
  _e.set(0, f.yaw, 0, "YXZ"); _q.setFromEuler(_e); _p.set(f.x, FLOOR_Y + (f.elev||0) + bob*sc, f.z); _s.set(sc,sc,sc);
  RM.compose(_p,_q,_s);
  const hipY = sit ? 1.35 : 1.9, shY = hipY + 1.55;
  const shirt = f.gown ? "#1E1E24" : f.shirt;
  // legs
  if (sit){ leg(-0.33, hipY, -1.45, f.pants); leg(0.33, hipY, -1.45, f.pants); }
  else { const sw = walk ? Math.sin(ph)*0.55 : 0; leg(-0.33, hipY, sw, f.pants); leg(0.33, hipY, -sw, f.pants); }
  // body
  const lean = f.pose==="keys" ? 0.12 : f.pose==="phone" ? 0.1 : 0;
  put("torso", RM, L(0, hipY+0.875, sit?0.05:0, lean,0,0, 1.35, 1.75, f.gown?1.0:0.8), shirt);
  const headDrop = f.pose==="phone" ? 0.12 : 0;
  put("head", RM, L(0, hipY+2.45-headDrop, 0.1+lean*1.4+headDrop, 0,0,0, 0.74,0.74,0.74), f.skin);
  put("hair", RM, L(0, hipY+2.55-headDrop, 0.0+lean*1.4+headDrop, -0.25-headDrop,0,0, 0.8,0.76,0.8), f.hair);
  if (f.skirt && !f.gown){
    if (sit) put("skirt", RM, L(0, hipY-0.15, 0.75, -1.2,0,0, 1.0, 2.0, 0.9), shirt);
    else put("skirt", RM, L(0, (hipY+0.4)/2, 0.02, 0,0,0, 1, hipY+0.4, 1), shirt);
  }
  if (f.tophat && !f.gown && (f.scale||1) > 1){
    put("brim", RM, L(0, hipY+3.08-headDrop, 0.08+lean*1.4, 0,0,0, 1.75, 0.08, 1.75));
    const crown = TH.hats ? TH.hats.crown : 1.05;
    put("tophat", RM, L(0, hipY+3.08+crown/2+0.03-headDrop, 0.08+lean*1.4, 0,0,0, 1.1, crown, 1.1));
  }
  if (f.gown){
    put("hat", RM, L(0, hipY+3.25, 0.05, 0,0.785,0, 1.6,0.14,1.6));
    put("tassel", RM, L(0.6, hipY+2.95, 0.6, 0,0,0, 0.12,0.6,0.12));
  }
  if (f.cloud){      // a little storm cloud over anyone fed up
    for (const [cx,cy,cz,r] of [[0,6.4,0,0.75],[0.65,6.3,0.1,0.55],[-0.6,6.25,-0.05,0.55]]) put("cloud", RM, L(cx, cy + Math.sin(t*2+f.phase)*0.06, cz, 0,t*0.3,0, r*1.3,r,r));
  }
  const SLx = -0.86, SRx = 0.86;
  const inst = f.inst;
  if (walk){
    const sw = Math.sin(ph)*0.5;
    if (f.gown){
      arm(SLx,shY,0, -0.95, shY-1.5, -sw*0.6, shirt);
      arm(SRx,shY,0, 0.7, shY-0.9, 0.9, shirt);
      put("scroll", RM, L(0.62, shY-0.9, 1.1, 0,0,Math.PI/2, 0.25,1.1,0.25));
      return;
    }
    if (!inst){                                      // adults: swing both arms (or film)
      if (f.phone){ arm(SLx,shY,0, -0.95,shY-1.5,-sw*0.6, shirt); arm(SRx,shY,0, 0.35,shY+0.35,0.8, shirt); phone(0.35, shY+0.5, 0.95, 0); }
      else { arm(SLx,shY,0, -0.95,shY-1.5,-sw*0.6, shirt); arm(SRx,shY,0, 0.95,shY-1.5,sw*0.6, shirt); }
      return;
    }
    if (inst === "voice"){
      arm(SLx,shY,0, -0.3,shY-0.55,0.7, shirt); arm(SRx,shY,0, 0.3,shY-0.55,0.7, shirt);
      put("folder", RM, L(0, shY-0.5, 0.78, -0.5,0,0, 1.15,0.85,0.1));
    } else if (inst === "cello"){
      arm(SLx,shY,0, -0.6,shY+0.4,-0.3, shirt); arm(SRx,shY,0, 0.95,shY-1.5,sw*0.6, shirt);
      put("case", RM, L(0, hipY+1.2, -0.85, 0.08,0,0, 1.45, 3.9, 0.8), "#2E2A36");
    } else if (inst === "piano" || inst === "harp"){
      arm(SLx,shY,0, -0.95,shY-1.0,0.35, shirt); arm(SRx,shY,0, 0.95,shY-1.5,sw*0.6, shirt);
      put("folder", RM, L(-1.02, shY-0.75, 0.05, 0,0,0, 0.16,1.2,0.95), "#3D6E8C");
    } else if (inst === "triangle"){
      arm(SLx,shY,0, -0.95,shY-1.5,-sw*0.6, shirt); arm(SRx,shY,0, 0.95,shY-1.55,0.1, shirt);
      triangleAt(instrumentRoot(0.98, shY-2.2, 0.1, 0, Math.PI/2, Math.sin(ph)*0.25), 0.85);
    } else {
      const k = CASES[inst];
      arm(SLx,shY,0, -0.95,shY-1.5,-sw*0.6, shirt); arm(SRx,shY,0, 0.98,shY-1.5,0.05, shirt);
      put("case", RM, L(1.0, shY-1.55-k.h/2, 0.05, 0,0,0, k.w, k.h, k.l), k.c);
    }
    return;
  }
  if (f.pose === "keys" && f.noKb){                  // at a real piano: hands on its keys
    const a1 = Math.sin(t*9+f.phase)*0.08, a2 = Math.sin(t*9+f.phase+1.7)*0.08;
    arm(SLx,shY,0.05, -0.5, 1.75+a1, 1.45, shirt); arm(SRx,shY,0.05, 0.5, 1.75+a2, 1.45, shirt);
    return;
  }
  if (f.pose === "sit"){                               // audience
    arm(SLx,shY,0, -0.4,hipY+0.2,0.9, shirt);
    if (f.phone){ arm(SRx,shY,0, 0.3,shY+0.55,0.85, shirt); phone(0.3, shY+0.75, 1.0, 0); }
    else arm(SRx,shY,0, 0.4,hipY+0.2,0.9, shirt);
    return;
  }
  if (f.pose === "phone"){                            // slacking: on their phone, case dumped on the ground
    arm(SLx,shY,0, -0.12,shY-0.7,0.75, shirt); arm(SRx,shY,0, 0.12,shY-0.7,0.75, shirt);
    phone(0, shY-0.55, 0.85, -0.95);
    if (inst && CASES[inst]){ const k = CASES[inst]; put("case", RM, L(1.25, k.w*0.4, 0.7, 0, 0.5, Math.PI/2, k.w*0.8, k.h*0.8, k.l*0.8), k.c); }
    return;
  }
  if (f.pose === "idle" || !inst){
    arm(SLx,shY,0, -0.95,shY-1.55,0, shirt); arm(SRx,shY,0, 0.95,shY-1.55,0, shirt);
    return;
  }
  // ── playing ──
  const p = f.phase;
  switch (inst){
    case "violin": {
      const R = instrumentRoot(-0.28, shY+0.32, 0.42, 0.28, -0.5, 0.55);
      put("vBody", R, L(0, 0, 0.05, 0,0,0, 0.95, 0.62, 0.2));
      put("vBody", R, L(0, 0, 0.62, 0,0,0, 0.78, 0.5, 0.2));
      put("vNeck", R, L(0, 0.02, 1.25, 0,0,0, 0.13, 0.11, 1.05));
      _p.set(0, 0, 1.6).applyMatrix4(R); const nx=_p.x, ny=_p.y, nz=_p.z;
      // hand target back into figure space
      _p.set(nx,ny,nz).applyMatrix4(IRM.copy(RM).invert());
      arm(SLx,shY,0, _p.x,_p.y,_p.z, shirt);
      const saw = Math.sin(t*5.5+p)*0.5;
      const hx = 0.45+saw, hy = shY+0.05, hz = 0.95;
      arm(SRx,shY,0, hx,hy,hz, shirt);
      put("bow", RM, L(hx-0.55, hy+0.2, hz, 0, 1.3, 0.25, 0.05, 0.05, 2.2));
      break;
    }
    case "guitar": {
      const R = instrumentRoot(0.05, hipY+0.75, 0.62, -0.12, 0, 1.12);
      put("gBody", R, L(0, 0, 0, 0,0,0, 1.3, 1.3, 0.36));
      put("gBody", R, L(0, 0.78, 0, 0,0,0, 1.0, 1.0, 0.36));
      put("gHole", R, L(0, 0.45, 0.04, 0,0,0, 0.38, 0.38, 0.38));
      put("gNeck", R, L(0, 1.85, 0.05, 0,0,0, 0.22, 1.7, 0.12));
      _p.set(0, 2.35, 0.1).applyMatrix4(R).applyMatrix4(IRM.copy(RM).invert());
      arm(SLx,shY,0, _p.x,_p.y,_p.z, shirt);
      arm(SRx,shY,0, 0.42, hipY+0.95+Math.sin(t*9+p)*0.22, 0.95, shirt);
      break;
    }
    case "trumpet": {
      const nod = Math.sin(t*4+p)*0.06;
      const R = instrumentRoot(0, shY+0.68, 0.55, -0.1+nod, 0, 0);
      put("pipe", R, L(0, 0, 0.55, Math.PI/2,0,0, 0.2, 1.1, 0.2));
      put("pipe", R, L(0, -0.28, 0.5, Math.PI/2,0,0, 0.18, 0.9, 0.18));
      put("bell", R, L(0, 0, 1.35, 0,0,0, 0.7, 0.7, 0.6));
      for (let i=0;i<3;i++) put("pipe", R, L(0, 0.12, 0.35+i*0.16, 0,0,0, 0.13, 0.4, 0.13));
      arm(SLx,shY,0, -0.15, shY+0.35, 0.95, shirt); arm(SRx,shY,0, 0.12, shY+0.55, 0.85, shirt);
      break;
    }
    case "saxophone": {
      const sway = Math.sin(t*2.2+p)*0.08;
      const R = instrumentRoot(0.05, shY+0.6, 0.55, -0.32, 0, 0.12+sway);
      put("saxBody", R, L(0, -0.9, 0, 0,0,0, 0.38, 1.8, 0.38));
      put("pipe", R, L(0, 0.08, -0.05, 0.9,0,0, 0.1, 0.35, 0.1));
      put("pipe", R, L(0, -1.86, 0.22, Math.PI/2,0,0, 0.36, 0.62, 0.36));     // the U-bend
      put("bell", R, L(0, -1.42, 0.5, -Math.PI/2+0.35,0,0, 0.82, 0.82, 0.75)); // bell turning up and out
      for (let i=0;i<4;i++) put("pipe", R, L(0.2, -0.4-i*0.32, 0.08, 0,0,Math.PI/2, 0.12, 0.12, 0.12));
      arm(SLx,shY,0, 0.02, shY-0.1, 0.9, shirt); arm(SRx,shY,0, 0.18, shY-0.85, 1.0, shirt);
      break;
    }
    case "voice": {
      const R = instrumentRoot(0, shY-0.45, 0.82, -0.75 + Math.sin(t*1.5+p)*0.05, 0, 0);
      put("folder", R, L(-0.32, 0, 0, 0,0.25,0, 0.68, 0.95, 0.08));
      put("folder", R, L(0.32, 0, 0, 0,-0.25,0, 0.68, 0.95, 0.08));
      put("paper", R, L(-0.3, 0, 0.06, 0,0.25,0, 0.58, 0.82, 0.02));
      put("paper", R, L(0.3, 0, 0.06, 0,-0.25,0, 0.58, 0.82, 0.02));
      arm(SLx,shY,0, -0.62, shY-0.5, 0.75, shirt); arm(SRx,shY,0, 0.62, shY-0.5, 0.75, shirt);
      break;
    }
    case "triangle": {
      const strike = Math.max(0, Math.sin(t*6+p));
      arm(SLx,shY,0, -0.3, shY+0.3, 0.95, shirt);
      put("tri", RM, L(-0.3, shY+0.05, 0.95, 0,0,0, 0.03, 0.5, 0.03));
      triangleAt(instrumentRoot(-0.3, shY-0.75, 0.98, 0, 0, 0), 0.95);
      const hx = 0.35 - strike*0.25, hy = shY-0.55, hz = 1.05;
      arm(SRx,shY,0, hx, hy, hz, shirt);
      put("tri", RM, L(hx-0.45, hy+0.1, hz, 0,0,Math.PI/2-0.3, 0.06, 1.0, 0.06));
      break;
    }
    case "cello": {
      put("benchI", RM, L(0, 0.6, -0.05, 0,0,0, 2.0, 1.2, 1.3));
      const lean2 = -0.15;
      put("cBody", RM, L(0, 1.5, 1.2, lean2,0,0, 1.55, 1.3, 0.55));
      put("cBody", RM, L(0, 2.55, 1.04, lean2,0,0, 1.25, 1.05, 0.55));
      put("vNeck", RM, L(0, 3.75, 0.86, lean2,0,0, 0.17, 1.7, 0.15));
      put("vNeck", RM, L(0, 0.35, 1.42, lean2,0,0, 0.08, 0.7, 0.08));
      arm(SLx,shY,0, -0.22, 3.75, 0.95, shirt);
      const saw = Math.sin(t*4.5+p)*0.55, hx = 0.35+saw, hy = 2.05, hz = 1.5;
      arm(SRx,shY,0, hx, hy, hz, shirt);
      put("bow", RM, L(hx-0.6, hy, hz+0.05, 0, Math.PI/2, 0.12, 0.05, 0.05, 2.4));
      break;
    }
    case "harp": {
      put("benchI", RM, L(0, 0.6, -0.05, 0,0,0, 2.0, 1.2, 1.3));
      const R = instrumentRoot(0.12, 0, 0.75, 0, 0, 0);
      put("harpW", R, L(0, 0.3, 0.45, 0,0,0, 0.7, 0.6, 1.7));                 // base
      put("harpW", R, L(0, 2.75, 1.15, 0,0,0, 0.34, 4.9, 0.34));              // the pillar
      put("harpW", R, L(0, 2.55, -0.12, -0.14,0,0, 0.62, 4.3, 0.5));         // soundboard, leaning back to the player
      put("harpW", R, L(0, 4.95, 0.5, -0.38,0,0, 0.3, 0.5, 1.75));            // the neck
      for (let i=0;i<5;i++){ const z = 0.05 + i*0.24, top = 4.45 + i*0.12, bot = 0.9 + i*0.05; put("string", R, L(0, (top+bot)/2, z, 0,0,0, 0.04, top-bot, 0.04)); }
      const pl = Math.sin(t*6+p)*0.15, pr = Math.sin(t*6+p+1.3)*0.15;
      arm(SLx,shY,0, -0.15, 3.1+pl, 1.1, shirt); arm(SRx,shY,0, 0.4, 2.5+pr, 0.95, shirt);
      break;
    }
    case "piano": {
      // seated at a keyboard, bench beneath
      put("benchI", RM, L(0, 0.6, -0.05, 0,0,0, 2.0, 1.2, 1.3));
      const kb = instrumentRoot(0, 0, 1.75, 0,0,0);
      put("kbBody", kb, L(0, 2.45, 0, 0,0,0, 3.0, 0.3, 0.9));
      put("kbKeys", kb, L(0, 2.62, 0.12, 0,0,0, 2.8, 0.07, 0.55));
      put("kbLeg", kb, L(-0.9, 1.2, 0, 0,0,0.45, 0.15, 2.6, 0.15));
      put("kbLeg", kb, L(-0.9, 1.2, 0, 0,0,-0.45, 0.15, 2.6, 0.15));
      put("kbLeg", kb, L(0.9, 1.2, 0, 0,0,0.45, 0.15, 2.6, 0.15));
      put("kbLeg", kb, L(0.9, 1.2, 0, 0,0,-0.45, 0.15, 2.6, 0.15));
      put("paper", kb, L(0, 3.25, -0.25, -0.35,0,0, 1.4, 0.9, 0.03));
      const a = Math.sin(t*9+p)*0.1, b2 = Math.sin(t*9+p+1.7)*0.1;
      arm(SLx,shY,0.05, -0.55, 2.85+a, 1.45, shirt); arm(SRx,shY,0.05, 0.55, 2.85+b2, 1.45, shirt);
      break;
    }
    case "clarinet": {
      const sway = Math.sin(t*2.4+p)*0.06;
      const R = instrumentRoot(0, shY+0.62, 0.48, -0.42+sway, 0, 0);
      put("clar", R, L(0, -1.05, 0, 0,0,0, 0.2, 2.1, 0.2));
      put("clar", R, L(0, -2.15, 0, 0,0,0, 0.42, 0.3, 0.42));
      for (let i=0;i<4;i++) put("tri", R, L(0.1, -0.5-i*0.38, 0.06, 0,0,Math.PI/2, 0.06, 0.12, 0.06));
      arm(SLx,shY,0, -0.02, shY-0.05, 0.95, shirt); arm(SRx,shY,0, 0.05, shY-0.9, 1.2, shirt);
      break;
    }
    case "electric": {
      const R = instrumentRoot(0.05, hipY+0.75, 0.62, -0.12, 0, 1.12);
      put("eBody", R, L(0, 0.2, 0, 0,0,0.35, 1.15, 1.5, 0.28), E_GUITAR[Math.floor(p*7)%E_GUITAR.length]);
      put("eBody", R, L(-0.35, 0.75, 0, 0,0,-0.3, 0.5, 0.9, 0.28), E_GUITAR[Math.floor(p*7)%E_GUITAR.length]);
      put("gNeck", R, L(0, 1.85, 0.05, 0,0,0, 0.2, 1.9, 0.12));
      put("kbBody", R, L(0, 2.9, 0.05, 0,0,0, 0.34, 0.5, 0.12));
      _p.set(0, 2.35, 0.1).applyMatrix4(R).applyMatrix4(IRM.copy(RM).invert());
      arm(SLx,shY,0, _p.x,_p.y,_p.z, shirt);
      arm(SRx,shY,0, 0.42, hipY+0.95+Math.sin(t*11+p)*0.25, 0.95, shirt);
      put("eBody", RM, L(1.7, 0.65, 0.5, 0,-0.5,0, 1.2, 1.3, 0.8), "#1E1E1E");                 // the amp
      put("eBody", RM, L(1.7+0.33, 0.7, 0.5+0.2, 0,-0.5,0, 0.9, 0.9, 0.1), "#5A5A5E");
      break;
    }
    case "drums": {
      put("benchI", RM, L(0, 0.6, -0.05, 0,0,0, 1.4, 1.2, 1.3));
      const shell = DRUM_SHELL[Math.floor(p*5)%DRUM_SHELL.length];
      put("drum", RM, L(0, 1.1, 2.3, Math.PI/2,0,0, 2.0, 1.1, 2.0), shell);           // bass drum, facing out
      put("drum", RM, L(0, 1.1, 2.86, Math.PI/2,0,0, 1.7, 0.02, 1.7), "#EFEAE0");     // its head
      put("drum", RM, L(-0.85, 2.05, 1.35, 0.25,0,0, 1.05, 0.5, 1.05), "#E4E0D6");   // snare
      put("drum", RM, L(0.45, 2.55, 1.95, 0.35,0,0, 0.9, 0.55, 0.9), shell);          // rack tom
      put("drum", RM, L(1.35, 1.25, 1.1, 0,0,0, 1.2, 1.3, 1.2), shell);              // floor tom
      put("tri", RM, L(-1.5, 1.6, 1.9, 0,0,0, 0.06, 3.2, 0.06)); put("tri", RM, L(1.6, 1.8, 2.3, 0,0,0, 0.06, 3.6, 0.06));
      put("cymbal", RM, L(-1.5, 3.25, 1.9, 0.2,0,0.15, 1.1, 0.05, 1.1));            // hi-hat
      put("cymbal", RM, L(1.6, 3.65, 2.3, -0.25,0,-0.2, 1.4, 0.05, 1.4));           // ride
      const a = Math.max(0, Math.sin(t*10+p)), b2 = Math.max(0, Math.sin(t*10+p+Math.PI));
      arm(SLx,shY,0, -0.75, 2.45+a*0.55, 1.2, shirt); arm(SRx,shY,0, -0.25, 2.45+b2*0.55, 1.3, shirt);
      put("tri", RM, L(-0.65, 2.55+a*0.55, 1.75, 0.9,0.4,0, 0.07, 1.0, 0.07)); put("tri", RM, L(-0.15, 2.55+b2*0.55, 1.85, 0.9,-0.4,0, 0.07, 1.0, 0.07));
      break;
    }
    case "theremin": {
      put("kbBody", RM, L(0, 2.6, 1.45, 0,0,0, 1.6, 0.6, 0.7));
      put("kbLeg", RM, L(0, 1.25, 1.45, 0,0,0, 0.15, 2.5, 0.15));
      put("kbLeg", RM, L(0, 0.08, 1.45, 0,0,0, 1.2, 0.15, 0.15));
      put("tri", RM, L(0.7, 3.9, 1.45, 0,0,0, 0.06, 2.1, 0.06));                    // pitch antenna
      put("tri", RM, L(-1.0, 2.9, 1.45, 0,0,Math.PI/2, 0.06, 0.8, 0.06));            // volume loop
      put("tri", RM, L(-1.4, 3.05, 1.45, 0,0,0, 0.06, 0.35, 0.06));
      const w1 = Math.sin(t*2.6+p), w2 = Math.sin(t*1.7+p*2);
      arm(SRx,shY,0, 0.4+w1*0.12, shY+0.15+w1*0.15, 1.0+w1*0.1, shirt);
      arm(SLx,shY,0, -0.95, 3.25+w2*0.25, 1.35, shirt);
      break;
    }
    default:
      arm(SLx,shY,0, -0.95,shY-1.55,0, shirt); arm(SRx,shY,0, 0.95,shY-1.55,0, shirt);
  }
}
function triangleAt(R, s){
  // two sides and the base of an equilateral triangle, open at the top corner
  const h = s*0.866;
  put("tri", R, L(-s/4+0.04, 0, 0, 0,0,-0.52, 0.07, s*0.92, 0.07));
  put("tri", R, L(s/4-0.04, 0, 0, 0,0,0.52, 0.07, s*0.92, 0.07));
  put("tri", R, L(0, -h/2, 0, 0,0,Math.PI/2, 0.07, s, 0.07));
}
function phone(x,y,z,tilt){
  if (TH.books){   // no phones yet: a novel instead
    put("book", RM, L(x,y,z, tilt,0,0, 0.95,0.7,0.16));
    put("pages", RM, L(x,y,z+0.04*Math.cos(tilt), tilt,0,0, 0.86,0.64,0.12));
    return;
  }
  put("phone", RM, L(x,y,z, tilt,0,0, 0.42,0.7,0.08));
  put("screen", RM, L(x,y,z+0.05*Math.cos(tilt), tilt,0,0, 0.34,0.58,0.02));
}
function beginInstances(){ for (const k in IM) if (IM[k].isInstancedMesh) IM[k].userData.n = 0; }
function endInstances(){
  for (const k in IM){
    const m = IM[k]; if (!m.isInstancedMesh) continue;
    m.count = m.userData.n;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}

/* ── per-figure look ── */
function lookFor(id){
  const sh = TH.shirts || SHIRTS, pa = TH.pants || PANTS;
  const o = { shirt: sh[hash(id*13+1)%sh.length], pants: pa[hash(id*17+2)%pa.length],
           skin: SKINS[hash(id*3)%SKINS.length], hair: HAIRS[hash(id*19+5)%HAIRS.length], phase: (hash(id*5)%628)/100 };
  if (TH.period || TH.hats){ o.skirt = hash(id*23+7)%2 === 0; o.tophat = !o.skirt && hash(id*31+9)%2 === 0; }
  return o;
}
function facing(o, tx, ty){
  const dx = tx-o.x, dy = ty-o.y;
  if (dx*dx+dy*dy > 0.01) o.yaw = Math.atan2(dx, dy);
  return o.yaw || 0;
}

/* ── renderer setup ── */
// A phone can take the WebGL context away (memory pressure, a long time in the
// background). The picture then freezes while the menus still work. Save, and when the
// context comes back reload the page: the scenery's CPU copies were freed after upload,
// so a clean start is the reliable way back. Two losses in a minute steps down to the
// lightest scenery for the rest of the visit.
function watchContext(){
  let note = null, lostAt = 0;
  const show = (txt, tap)=>{
    if (!note){ note = document.createElement("button"); note.id = "glNote"; document.body.appendChild(note);
      note.addEventListener("click", ()=>{ if (note.dataset.tap){ try { saveLocal(); } catch(e){} location.reload(); } }); }
    note.textContent = txt; note.dataset.tap = tap ? "1" : ""; note.style.display = "";
  };
  const reload = ()=>{
    const n = JSON.parse(sessionStorage.getItem("ge.glLost") || "[]").filter(t=>Date.now()-t < 60000);
    n.push(Date.now()); sessionStorage.setItem("ge.glLost", JSON.stringify(n));
    if (n.length >= 2) sessionStorage.setItem("ge.lite", "2");
    try { saveLocal(); } catch(e){}
    location.reload();
  };
  cv.addEventListener("webglcontextlost", e=>{
    e.preventDefault(); lostAt = Date.now();
    try { saveLocal(); } catch(err){}
    show("Restoring the view…", false);
    setTimeout(()=>{ if (lostAt) show("The view paused to save memory. Tap to restore it.", true); }, 3000);
  }, false);
  cv.addEventListener("webglcontextrestored", ()=>{ lostAt = 0; reload(); }, false);
}
function init3D(){
  try {
    renderer = new T.WebGLRenderer({ canvas:cv, antialias:true, powerPreference:"high-performance" });
  } catch(e){ renderer = null; return false; }
  watchContext();
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  scene = new T.Scene();
  scene.background = col("#A9B996");
  scene.fog = new T.Fog("#A9B996", 700, 1800);
  camera = new T.PerspectiveCamera(30, 1, 2, 5000);
  hemiLight = new T.HemisphereLight("#F4F6FF", "#6F7A64", 0.56); scene.add(hemiLight);
  sun = new T.DirectionalLight("#FFF4E4", 0.74);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -260; sc.right = 260; sc.top = 330; sc.bottom = -330; sc.near = 10; sc.far = 900;
  sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.4;
  scene.add(sun); scene.add(sun.target);
  sun.position.set(200-220, 420, 380+260); sun.target.position.set(200, 0, 380);
  applyTheme();
  buildWorld();
  buildInstancing();
  return true;
}
// free everything a rebuilt campus owned on the GPU: geometries (except the shared
// primitives in G), materials, including material arrays, and their textures
const SHARED_GEOMS = new Set(Object.values(G));
function disposeTree(root){
  root.traverse(o=>{
    if (o.geometry && !SHARED_GEOMS.has(o.geometry)) o.geometry.dispose();
    const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    for (const m of mats){ if (m.map) m.map.dispose(); m.dispose(); }
  });
}
function rebuildCampus(){
  if (campusGroup){ scene.remove(campusGroup); disposeTree(campusGroup); }
  campusGroup = new T.Group();
  campusGroup.add(buildCampus());
  // per-room light: warm when students are practising, dim when empty
  const pg = new T.PlaneGeometry(1,1); pg.rotateX(-Math.PI/2);
  roomGlow = new T.InstancedMesh(pg, new T.MeshBasicMaterial({ color:"#ffffff", transparent:true, opacity:0.32, depthWrite:false }), Math.max(1, S.rooms));
  for (let i=0;i<S.rooms;i++){
    const s = ROOM_SLOTS[i];
    roomGlow.setMatrixAt(i, M(s.x+s.w/2, FLOOR_Y+0.08, s.y+s.h/2, s.w-0.8, 1, s.h-0.8));
    roomGlow.setColorAt(i, col("#2E2A26"));
  }
  roomGlow.instanceMatrix.needsUpdate = true; roomGlow.frustumCulled = false;
  campusGroup.add(roomGlow);
  // the next plot: a pale outline with a sign
  nextPlot = null;
  if (S.rooms < maxRooms()){
    const s = ROOM_SLOTS[S.rooms], g = new T.Group();
    const plane = new T.Mesh(new T.PlaneGeometry(s.w, s.h), new T.MeshBasicMaterial({ color:"#F5EBD3", transparent:true, opacity:0.55, depthWrite:false }));
    plane.rotation.x = -Math.PI/2; plane.position.set(s.x+s.w/2, 0.35, s.y+s.h/2); g.add(plane);
    const pts = [[s.x,s.y],[s.x+s.w,s.y],[s.x+s.w,s.y+s.h],[s.x,s.y+s.h],[s.x,s.y]].map(([x,z])=>new T.Vector3(x,0.45,z));
    const line = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineDashedMaterial({ color:"#A87B1F", dashSize:3, gapSize:2.2 }));
    line.computeLineDistances(); g.add(line);
    const post = new T.Mesh(G.box, new T.MeshLambertMaterial({ color:"#6B4A2E" })); post.scale.set(0.5, 6, 0.5); post.position.set(s.x+s.w/2, 3, s.y+s.h/2+4); post.castShadow = true; g.add(post);
    const board = new T.Mesh(G.box, new T.MeshLambertMaterial({ color:"#A87B1F" })); board.scale.set(6, 3.2, 0.4); board.position.set(s.x+s.w/2, 6.4, s.y+s.h/2+4.3); board.castShadow = true; g.add(board);
    // scaffolding: poles at the corners, two lifts of rails and a brace, so the next
    // room reads as a building site even with the whole campus in view
    const sb = new Batch(), H = 7.5, pole = TH.period ? "#8A6A48" : TH.cloud ? "#BFE6FF" : "#8E8A84", plank = TH.period ? "#B8935E" : "#C9A24A";
    const x1 = s.x+0.4, x2 = s.x+s.w-0.4, z1 = s.y+0.4, z2 = s.y+s.h-0.4;
    for (const [px,pz] of [[x1,z1],[x2,z1],[x1,z2],[x2,z2]]) bx(sb, px, 0.3, pz, 0.45, H, 0.45, pole);
    for (const y of [3.6, H]){
      bx(sb, (x1+x2)/2, y, z1, x2-x1, 0.35, 0.35, pole); bx(sb, (x1+x2)/2, y, z2, x2-x1, 0.35, 0.35, pole);
      bx(sb, x1, y, (z1+z2)/2, 0.35, 0.35, z2-z1, pole); bx(sb, x2, y, (z1+z2)/2, 0.35, 0.35, z2-z1, pole);
    }
    const long = s.w >= s.h, L = long ? x2-x1 : z2-z1, ang = Math.atan2(3.4, L);
    sb.add(G.box, M((x1+x2)/2, 2.1, long ? z1 : (z1+z2)/2, long ? Math.hypot(L,3.4) : 0.3, 0.3, long ? 0.3 : Math.hypot(L,3.4), 0, long ? 0 : -ang, long ? ang : 0), pole);
    bx(sb, (x1+x2)/2, 3.95, long ? z1+1 : (z1+z2)/2, long ? x2-x1 : 2, 0.25, long ? 2 : z2-z1, plank);   // a plank walk
    // foundation pegs just outside each corner (timber stakes in the old eras, dressed
    // stone later, glowing studs in the clouds), with a footing stone between pairs
    const stoneE = !TH.period && !TH.cloud;
    const peg = TH.cloud ? "#E8ECF6" : stoneE ? "#B8B0A2" : "#7A5634", pegTop = TH.cloud ? GLOW : stoneE ? "#D8D2C4" : "#C9A878";
    const ox1 = s.x-0.7, ox2 = s.x+s.w+0.7, oz1 = s.y-0.7, oz2 = s.y+s.h+0.7;
    for (const [px,pz] of [[ox1,oz1],[ox2,oz1],[ox1,oz2],[ox2,oz2]]){
      bx(sb, px, 0, pz, 1.3, 1.6, 1.3, peg); bx(sb, px, 1.6, pz, 1.0, 0.35, 1.0, pegTop);
    }
    for (const [px,pz] of [[(ox1+ox2)/2,oz1],[(ox1+ox2)/2,oz2],[ox1,(oz1+oz2)/2],[ox2,(oz1+oz2)/2]]) bx(sb, px, 0, pz, 1.6, 0.6, 1.6, peg);
    const scaf = sb.mesh(true, false); g.add(scaf);
    // a soft border round the plot that breathes all the time, brighter once affordable
    const fw = s.w/2+2.4, fh = s.h/2+2.4, iw = s.w/2+0.6, ih = s.h/2+0.6;
    const frame = new T.Shape([new T.Vector2(-fw,-fh), new T.Vector2(fw,-fh), new T.Vector2(fw,fh), new T.Vector2(-fw,fh)]);
    frame.holes.push(new T.Path([new T.Vector2(-iw,-ih), new T.Vector2(-iw,ih), new T.Vector2(iw,ih), new T.Vector2(iw,-ih)]));
    const border = new T.Mesh(new T.ShapeGeometry(frame), new T.MeshBasicMaterial({ color:"#F5EBD3", transparent:true, opacity:0.3, depthWrite:false }));
    border.rotation.x = -Math.PI/2; border.position.set(s.x+s.w/2, 0.4, s.y+s.h/2); g.add(border);
    // a gold wash on the ground that breathes when you can afford it
    const glow = new T.Mesh(new T.PlaneGeometry(s.w+5, s.h+5), new T.MeshBasicMaterial({ color:"#F2C94C", transparent:true, opacity:0, depthWrite:false }));
    glow.rotation.x = -Math.PI/2; glow.position.set(s.x+s.w/2, 0.3, s.y+s.h/2); g.add(glow);
    g.userData = { plane, line, board, glow, border };
    campusGroup.add(g); nextPlot = g;
    // trees still standing on the plot until it's cleared
    const tb = new Batch(); for (const t of SLOT_TREES[S.rooms]) tree(tb, t); campusGroup.add(tb.mesh());
  }
  // the metronome's pendulum
  pendulum = null;
  if (S.b.metro){
    pendulum = new T.Mesh(G.box, new T.MeshLambertMaterial({ color:PAL.brass }));
    pendulum.geometry = G.box; pendulum.scale.set(0.5, 9, 0.5);
    const holder = new T.Group(); holder.position.set(SHED.x+SHED.w/2, 5+1.2+1.2, SHED.y+SHED.h/2+1.7);
    pendulum.position.set(0, 4.5, 0); holder.add(pendulum);
    const weight = new T.Mesh(G.box, new T.MeshLambertMaterial({ color:"#3A2A20" })); weight.scale.set(1.6, 1.2, 0.8); weight.position.set(0, 6.5, 0.1); holder.add(weight);
    pendulum.userData.holder = holder; campusGroup.add(holder);
  }
  // gate sign
  campusGroup.add(makeGateSign());
  scene.add(campusGroup);
}
function makeGateSign(){
  const c = document.createElement("canvas"); c.width = 512; c.height = 72;
  const g = c.getContext("2d");
  g.fillStyle = "#201A12"; g.fillRect(0,0,512,72);
  g.strokeStyle = "#A87B1F"; g.lineWidth = 3; g.strokeRect(5,5,502,62);
  g.fillStyle = "#D9B45C"; g.font = "bold 30px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("GRADE EXPECTATIONS", 256, 27);
  g.font = "16px Georgia, serif"; g.fillStyle = "#E8DCC0"; g.fillText(tierName().toUpperCase(), 256, 54);
  const tex = new T.CanvasTexture(c);
  const m = new T.Mesh(new T.BoxGeometry(30, 4.2, 0.6), [
    new T.MeshLambertMaterial({ color:"#201A12" }), new T.MeshLambertMaterial({ color:"#201A12" }),
    new T.MeshLambertMaterial({ color:"#201A12" }), new T.MeshLambertMaterial({ color:"#201A12" }),
    new T.MeshLambertMaterial({ map:tex }), new T.MeshLambertMaterial({ map:tex }) ]);
  m.position.set(200, 9.6, 592); m.castShadow = true;
  return m;
}

/* ── camera: auto-fits the campus; pinch / drag / wheel take over ── */
V.cam = { x:200, y:540, dist:260, gx:200, gy:540, gdist:260, z:2, yaw:-0.16, pitch:0.93, offY:0 };
V.userCam = false;
function campusBounds(){
  let x1=124, y1=452, x2=276, y2=652;
  const inc = r => { x1=Math.min(x1,r.x-6); y1=Math.min(y1,r.y-6); x2=Math.max(x2,r.x+r.w+6); y2=Math.max(y2,r.y+r.h+6); };
  const n = Math.min(S.rooms+1, maxRooms());
  for (let i=0;i<n;i++) inc(ROOM_SLOTS[i]);
  if (S.b.hall) inc(HALL);
  if (S.b.dropoff) inc(PARK);
  if (S.b.library) inc(LIB);
  if (S.b.metro) inc(SHED);
  return { x1, y1, x2, y2 };
}
function viewInsets(){
  const hud = document.getElementById("hud"), dock = document.getElementById("dock");
  return { top: hud.getBoundingClientRect().bottom + 6, bot: VH - dock.getBoundingClientRect().top + 4 };
}
function fitCamera(snap=false){
  if (!S || !camera) return;
  if (V.userCam && !snap) return;
  const b = campusBounds(), ins = viewInsets();
  const top = ins.top, bot = VH - ins.bot, pad = 8;
  const keep = { x:V.cam.x, y:V.cam.y, dist:V.cam.dist };
  // start from a guess, then measure where the campus corners land on screen and correct
  let cx = (b.x1+b.x2)/2, cy = (b.y1+b.y2)/2, dist = Math.max(b.x2-b.x1, b.y2-b.y1)*1.6;
  V.cam.offY = 0;
  for (let it=0; it<6; it++){
    V.cam.x = cx; V.cam.y = cy; V.cam.dist = dist; applyCamera();
    let sx1=Infinity, sx2=-Infinity, sy1=Infinity, sy2=-Infinity;
    for (const [x,y,h] of [[b.x1,b.y1,9],[b.x2,b.y1,9],[b.x1,b.y2,0],[b.x2,b.y2,0],[b.x1,b.y1,0],[b.x2,b.y1,0]]){
      const [px,py] = toScreen(x,y,h); sx1=Math.min(sx1,px); sx2=Math.max(sx2,px); sy1=Math.min(sy1,py); sy2=Math.max(sy2,py);
    }
    const k = Math.max((sx2-sx1)/(VW-2*pad), (sy2-sy1)/(bot-top-2*pad));
    // shift the look-at so the box centre sits in the middle of the free area
    const [w0x,w0y] = toWorld((sx1+sx2)/2, (sy1+sy2)/2), [w1x,w1y] = toWorld(VW/2, (top+bot)/2);
    cx += w0x-w1x; cy += w0y-w1y;
    dist = clamp(dist*k, 40, 3000);
  }
  V.cam.x = keep.x; V.cam.y = keep.y; V.cam.dist = keep.dist;
  V.cam.gx = cx; V.cam.gy = cy; V.cam.gdist = dist;
  if (snap || V.reduced){ V.cam.x = cx; V.cam.y = cy; V.cam.dist = dist; }
  applyCamera();
}
function applyCamera(){
  const c = V.cam, cp = Math.cos(c.pitch);
  camera.position.set(c.x + Math.sin(c.yaw)*cp*c.dist, Math.sin(c.pitch)*c.dist, c.y + Math.cos(c.yaw)*cp*c.dist);
  camera.lookAt(c.x, 0, c.y);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  V.cam.z = VH/(2*c.dist*Math.tan(camera.fov*Math.PI/360));
  scene.fog.near = c.dist*1.35; scene.fog.far = c.dist*3.6 + 300;
  // keep the sun's shadow box centred on what we're looking at
  sun.target.position.set(c.x, 0, c.y);
  sun.position.set(c.x-220, 420, c.y+260);
  const span = clamp(c.dist*0.75, 90, 330);
  const sc = sun.shadow.camera; sc.left = -span; sc.right = span; sc.top = span*1.2; sc.bottom = -span*1.2; sc.updateProjectionMatrix();
}
function stepCamera(dt){
  if (!camera) return;
  const c = V.cam, k = 1 - Math.pow(0.03, dt);
  if (!V.userCam){ c.x += (c.gx-c.x)*k; c.y += (c.gy-c.y)*k; c.dist += (c.gdist-c.dist)*k; }
  else if (V.follow != null){
    // following a student picked from the roster: glide in, then keep them in view
    const a = V.agents.get(V.follow);
    if (!a) V.follow = null;
    else {
      const kf = 1 - Math.pow(0.08, dt), want = Math.min(c.dist, 115);
      // the student card covers the bottom of the screen: aim a little below them
      c.x += (a.x-c.x)*kf; c.y += (a.y+8-c.y)*kf; c.dist += (want-c.dist)*kf;
      clampCam();
    }
  }
  applyCamera();
}
const _v = new T.Vector3(), _ray = new T.Raycaster(), _plane = new T.Plane(new T.Vector3(0,1,0), 0), _hit = new T.Vector3(), _ndc = new T.Vector2();
function toScreen(x, y, h=0){
  if (!camera) return [-999,-999];
  _v.set(x, h, y).project(camera);
  return [(_v.x+1)/2*VW, (1-_v.y)/2*VH];
}
function toWorld(sx, sy){
  if (!camera) return [200,540];
  _ndc.set(sx/VW*2-1, -(sy/VH*2-1));
  _ray.setFromCamera(_ndc, camera);
  if (!_ray.ray.intersectPlane(_plane, _hit)) return [V.cam.x, V.cam.y - 2000];
  return [_hit.x, _hit.z];
}
function viewWorldRect(){
  const ins = viewInsets ? viewInsets() : { top:0, bot:0 };
  const pts = [toWorld(0, VH), toWorld(VW, VH), toWorld(0, Math.max(0, ins.top)), toWorld(VW, Math.max(0, ins.top))];
  let x1 = Infinity, x2 = -Infinity, y1 = Infinity, y2 = -Infinity;
  for (const [x,y] of pts){ x1 = Math.min(x1,x); x2 = Math.max(x2,x); y1 = Math.min(y1,y); y2 = Math.max(y2,y); }
  return { x1: Math.max(x1, -700), x2: Math.min(x2, 1100), y1: Math.max(y1, -300), y2: Math.min(y2, 1300) };
}
function resize(){
  // Measure the layout viewport, not window.innerWidth: on iPhone innerWidth shrinks
  // while the page is pinch-zoomed, which used to squash the scene into a corner.
  const de = document.documentElement;
  VW = de.clientWidth || window.innerWidth; VH = de.clientHeight || window.innerHeight;
  DPR = Math.min(window.devicePixelRatio||1, LITE2 ? 1.5 : 2);
  if (renderer){ renderer.setPixelRatio(DPR); renderer.setSize(VW, VH, false); camera.aspect = VW/VH; }
  ov.width = Math.round(VW*DPR); ov.height = Math.round(VH*DPR);
  const dock = document.getElementById("dock");
  if (dock) document.documentElement.style.setProperty("--dockH", Math.round(dock.getBoundingClientRect().height)+"px");
  fitCamera(true);
}

/* ── gestures: drag to pan, pinch or scroll to zoom, tap to interact ── */
const PTR = new Map();
let gesture = null;
function zoomAt(sx, sy, factor){
  const before = toWorld(sx, sy);
  V.cam.dist = clamp(V.cam.dist*factor, 22, 3000);
  applyCamera();
  const after = toWorld(sx, sy);
  V.cam.x += before[0]-after[0]; V.cam.y += before[1]-after[1];
  clampCam(); applyCamera();
}
function clampCam(){ V.cam.x = clamp(V.cam.x, -150, 550); V.cam.y = clamp(V.cam.y, 60, 760); }
function takeCamera(){ if (!V.userCam){ V.userCam = true; const rb = document.getElementById("recenterBtn"); if (rb) rb.style.display = ""; } }
cv.addEventListener("pointerdown", e=>{
  cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
  PTR.set(e.pointerId, { x:e.clientX, y:e.clientY, sx:e.clientX, sy:e.clientY, t:performance.now() });
  if (PTR.size === 1) gesture = { kind:"tap", moved:0 };
  else if (PTR.size === 2){ const [a,b] = [...PTR.values()]; gesture = { kind:"pinch", d:Math.hypot(a.x-b.x, a.y-b.y), mx:(a.x+b.x)/2, my:(a.y+b.y)/2 }; }
  ac() && AC.state === "suspended" && AC.resume();
});
cv.addEventListener("pointermove", e=>{
  const p = PTR.get(e.pointerId); if (!p) return;
  const px = p.x, py = p.y; p.x = e.clientX; p.y = e.clientY;
  if (!gesture) return;
  if (gesture.kind === "tap" || gesture.kind === "pan"){
    gesture.moved = Math.max(gesture.moved||0, Math.hypot(p.x-p.sx, p.y-p.sy));
    if (gesture.moved > 7){
      gesture.kind = "pan"; takeCamera(); V.follow = null;
      const a = toWorld(px, py), b = toWorld(p.x, p.y);
      V.cam.x += a[0]-b[0]; V.cam.y += a[1]-b[1]; clampCam(); applyCamera();
    }
  } else if (gesture.kind === "pinch" && PTR.size >= 2){
    const [a,b] = [...PTR.values()];
    const d = Math.hypot(a.x-b.x, a.y-b.y), mx = (a.x+b.x)/2, my = (a.y+b.y)/2;
    takeCamera(); V.follow = null;
    const w0 = toWorld(gesture.mx, gesture.my), w1 = toWorld(mx, my);
    V.cam.x += w0[0]-w1[0]; V.cam.y += w0[1]-w1[1];
    if (d > 10) zoomAt(mx, my, gesture.d/d);
    gesture.d = d; gesture.mx = mx; gesture.my = my;
  }
});
function ptrEnd(e){
  const p = PTR.get(e.pointerId); PTR.delete(e.pointerId);
  if (gesture && gesture.kind === "tap" && p && performance.now()-p.t < 450 && (gesture.moved||0) <= 7) sceneTap(e.clientX, e.clientY);
  if (PTR.size === 0) gesture = null;
  else if (PTR.size === 1) gesture = { kind:"pan", moved:99 };
}
cv.addEventListener("pointerup", ptrEnd);
cv.addEventListener("pointercancel", ptrEnd);
cv.addEventListener("wheel", e=>{ e.preventDefault(); takeCamera(); V.follow = null; zoomAt(e.clientX, e.clientY, Math.exp(e.deltaY*0.0012)); }, { passive:false });

/* ── per-frame drawing ── */
let lastRooms = -1;
function render(){
  if (!renderer){ renderFallback(); return; }
  if (V.worldEra !== (S.era||0)){ applyTheme(); buildWorld(); makeVehicles(); V.staticDirty = true; }
  if (V.staticDirty){ rebuildCampus(); V.staticDirty = false; }
  const t = V.t;
  beginInstances();
  const ROT = { R:-Math.PI/2, L:Math.PI/2, T:0, B:Math.PI };
  // students
  const occ = new Array(S.rooms).fill(0);
  const quitters = [];
  const ready = [];
  const byId = new Map(S.students.map(s=>[s.id, s]));
  for (const a of V.agents.values()){
    if (a.hidden) continue;
    const st = byId.get(a.id);
    if (st && !st.onBus && !a.quitting && readiness(st) >= 1) ready.push(a);
    if (!a.look){ a.look = lookFor(a.id); const s = S.students.find(x=>x.id===a.id); a.inst = s ? s.instrument : "violin"; }
    let pose, yaw;
    if (a.path.length){ pose = "walk"; yaw = facing(a, a.path[0][0], a.path[0][1]); }
    else if (a.goal && a.goal.startsWith("hall")){ pose = "sit"; yaw = Math.PI; a.yaw = yaw; }      // waiting their turn
    else if (a.goal && a.goal.startsWith("stage")){ pose = "play"; yaw = 0; a.yaw = yaw; }           // performing to the audience
    else if (a.practising){
      pose = a.inst === "piano" ? "keys" : "play";
      const slot = ROOM_SLOTS[a.room];
      yaw = !slot ? 0 : slot.kind==="studio" && a.inst==="piano" ? Math.PI : sideYaw(slot.side); a.yaw = yaw;
      if (a.room < S.rooms) occ[a.room]++;
    }
    else if (a.slack && busking(a)){ pose = "play"; yaw = 0; }   // busking for coins by the bandstand
    else if (a.slack){ pose = "phone"; yaw = a.yaw ?? ((hash(a.id*29)%628)/100); }
    else { pose = "idle"; yaw = a.yaw || 0; }
    figure({ x:a.x, z:a.y, yaw, pose, inst:a.inst, ...a.look, cloud:a.sulk, noKb: pose==="keys", elev: onStage(a) ? 1.6 : 0 });
    if (a.quitting) quitters.push(a);
  }
  // everyone else
  for (const e of V.extras){
    if (e.wait > 0 && e.hideWhileWaiting) continue;
    if (!e.look){ e.look = lookFor(1000 + Math.floor(Math.random()*1e6)); e.look.shirt = e.color; }
    let pose = e.path.length ? "walk" : (e.wait > 0 || e.seated ? "sit" : e.play ? (e.keys ? "keys" : "play") : "idle");
    // endYaw: the way to face on arrival (walking keeps overwriting e.yaw with the way they last walked)
    let yaw = e.path.length ? facing(e, e.path[0][0], e.path[0][1]) : (pose==="sit" ? Math.PI : (e.endYaw ?? e.yaw ?? 0));
    if (e.accomp && !e.path.length){
      // the accompanist at the grand: playing whenever a soloist is on stage, otherwise hands in lap
      yaw = ACC.yaw + Math.PI; pose = V.recital && V.recital.playing ? "keys" : "sit";
    }
    figure({ x:e.x, z:e.y, yaw, pose, inst: e.inst || null, ...e.look, shirt: e.look.shirt, scale: e.kid ? 1 : 1.14,
             gown: e.look2 === "grad", phone: e.phone, cloud: e.cloud, noKb: pose==="keys", elev: onStage(e) ? 1.6 : onBand(e) ? BAND_FLOOR : 0 });
  }
  // the legends, in bronze, by the front path
  S.legends.slice(0, STATUE_SPOTS.length).forEach((l,i)=>{
    const [x,z,yaw] = STATUE_SPOTS[i];
    figure({ x, z, yaw, pose:"play", inst:l.instrument, shirt:"#6E5A3A", pants:"#5E4C30", skin:"#7A6644", hair:"#5A4A30", phase:i*1.7, elev:5.4, scale:1.25, still:true });
  });
  // the star teachers: last campus's graduates, back to teach, gowned, in the square
  S.mentors.slice(0, MENTOR_SPOTS.length).forEach((m,i)=>{
    const [x,z] = MENTOR_SPOTS[i], lk = lookFor(7000 + hash(m.name.length*131 + i));
    figure({ x, z, yaw: Math.sin(t*0.4+i)*0.6, pose:"idle", ...lk, gown:true, scale:1.14, skirt:false, tophat:false });
  });
  drawFrontRooms(t);
  // traffic
  for (const car of V.cars) putCar(car.x, car.y, car.dir>0 ? 0 : Math.PI, car.col);
  if (S.b.dropoff){
    const n = Math.min(14, Math.round(S.students.length/6));
    for (let i=0;i<n;i++){ const c2 = i%2, row = Math.floor(i/2); putCar(c2 ? PARK.x+PARK.w-9 : PARK.x+9, PARK.y+10.5+row*13, c2 ? Math.PI : 0, (TH.cars || CAR_COLS)[hash(i*17+5)%(TH.cars || CAR_COLS).length]); }
  }
  endInstances();
  const bx2 = busX();
  IM.bus.visible = bx2 !== null;
  if (bx2 !== null) IM.bus.position.set(bx2, 0, 607);
  // rooms light up with practice
  if (roomGlow && roomGlow.isInstancedMesh){
    for (let i=0;i<S.rooms;i++) roomGlow.setColorAt(i, col(occ[i] ? "#FFC060" : "#3A332C"));
    roomGlow.instanceColor.needsUpdate = true;
  }
  if (nextPlot){
    const af = S.money >= roomCost();
    nextPlot.userData.board.material.color.set(af ? "#C99A2E" : "#8A8378");
    nextPlot.userData.line.material.color.set(af ? "#A87B1F" : "#6E675C");
    nextPlot.userData.plane.material.opacity = af ? 0.55 + 0.15*Math.sin(t*3) : 0.35;
    nextPlot.userData.glow.material.opacity = af ? 0.22 + 0.18*Math.sin(t*3) : 0;
    const bd = nextPlot.userData.border;
    bd.material.color.set(af ? "#F2C94C" : TH.cloud ? "#FFFFFF" : "#D8B65A");
    bd.material.opacity = af ? 0.5 + 0.3*Math.sin(t*3) : 0.4 + 0.15*Math.sin(t*1.6);
  }
  if (pendulum) pendulum.userData.holder.rotation.z = Math.sin(t*3.2)*0.45;
  renderer.render(scene, camera);
  drawOverlay(quitters, ready);
}
const MENTOR_SPOTS = [[169,446],[231,446],[174,463]];   // either side of the stage
// the open-air stage (the facility keeps its old id, "bandstand", for saves)
function addBandstand(b){ bandstand(b); }
function onBand(e){ return S.b.bandstand && Math.abs(e.x-BAND[0]) < STAGE_W/2-0.3 && Math.abs(e.y-BAND[1]) < STAGE_D/2-0.3; }
function busking(a){ return S.b.bandstand && a.inst !== "piano" && !a.path.length && !onBand(a) && Math.abs(a.x-BAND[0]) < STAGE_W/2+8 && Math.abs(a.y-BAND[1]) < STAGE_D/2+2; }
function onStage(a){ return S.b.hall && a.y < HALL.y+22 && a.x > HALL.x && a.x < HALL.x+HALL.w; }
function putCar(x, y, yaw, c){ L(x, 0.2, y, 0, yaw, 0); put("car", IDENT, LM, c); if (IM.horse) put("horse", IDENT, LM, HORSE_COLS[Math.floor(Math.abs(x*0.37+y))%HORSE_COLS.length]); }
const IDENT = new T.Matrix4();

/* ── screen-space overlay: labels, stamps, floaters ── */
function drawOverlay(quitters, ready){
  const c = octx;
  c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,ov.width,ov.height);
  c.setTransform(DPR,0,0,DPR,0,0);
  c.textAlign = "center"; c.textBaseline = "middle";
  // next plot label
  if (S.rooms < maxRooms()){
    const s = ROOM_SLOTS[S.rooms];
    const [sx,sy] = toScreen(s.x+s.w/2, s.y+s.h/2+4, 9.5);
    const wpx = s.w*V.cam.z;
    {
      const af = S.money >= roomCost();
      const label = wpx > 70 ? "+ Practice room" : "+ Room";
      c.font = "700 11px -apple-system, Helvetica, sans-serif";
      const w = Math.max(c.measureText(label).width, 40) + 16;
      c.fillStyle = af ? "rgba(110,78,14,.92)" : "rgba(58,51,43,.75)";
      roundRect(c, sx-w/2, sy-26, w, 30, 7); c.fill();
      c.fillStyle = "#F3EDDF"; c.fillText(label, sx, sy-17);
      c.font = "600 10px ui-monospace, Menlo, monospace"; c.fillStyle = af ? "#F5D98A" : "#CFC6B4";
      c.fillText(fm$(roomCost()), sx, sy-5);
    }
  }
  // names under the statues and over the star teachers, once zoomed in close enough to read
  if (V.cam.z > 1.6){
    c.font = "600 10px Charter, Georgia, serif";
    S.legends.slice(0, STATUE_SPOTS.length).forEach((l,i)=>{
      const [px,pz,pyaw] = STATUE_SPOTS[i], [sx,sy] = toScreen(px + Math.sin(pyaw)*3.4, pz + Math.cos(pyaw)*3.4, 0.5);
      const txt = `${l.name} · ${ERAS[l.era||0].label}`, w = c.measureText(txt).width + 10;
      c.fillStyle = "rgba(32,26,18,.72)"; roundRect(c, sx-w/2, sy, w, 15, 5); c.fill();
      c.fillStyle = "#E8D29A"; c.fillText(txt, sx, sy+7.5);
    });
    // the two front rooms, on small plaques over their doors (only once zoomed in)
    if (TH.period) for (const [name,x,y] of [["Registrar",168,541],["Salon",220,548]]){
      const [sx,sy] = toScreen(x, y, 6), w = c.measureText(name).width + 10;
      c.fillStyle = "rgba(32,26,18,.72)"; roundRect(c, sx-w/2, sy-7.5, w, 15, 5); c.fill();
      c.fillStyle = "#E8D29A"; c.fillText(name, sx, sy);
    }
    S.mentors.slice(0, MENTOR_SPOTS.length).forEach((m,i)=>{
      const [sx,sy] = toScreen(MENTOR_SPOTS[i][0], MENTOR_SPOTS[i][1], 9);
      const txt = "★ " + m.name, w = c.measureText(txt).width + 10;
      c.fillStyle = "rgba(110,78,14,.85)"; roundRect(c, sx-w/2, sy-16, w, 15, 5); c.fill();
      c.fillStyle = "#FBF3DC"; c.fillText(txt, sx, sy-8.5);
    });
  }
  // bus badge
  const bxv = busX();
  if (bxv !== null && S.bus.riders.length && S.bus.phase !== "away"){
    const [sx,sy] = toScreen(bxv, 607, 11);
    c.fillStyle = "#201A12"; roundRect(c, sx-17, sy-22, 34, 17, 8); c.fill();
    c.fillStyle = "#F3EDDF"; c.font = "700 10.5px -apple-system, Helvetica, sans-serif";
    c.fillText("🎒 "+S.bus.riders.length, sx, sy-13.5);
  }
  // students ready for their exam: a small brass star, pulsing while the bus is boarding
  const boarding = windowOpen();
  const pulse = boarding && !V.reduced ? 1 + 0.22*Math.sin(V.t*6) : 1;
  const r0 = clamp(1.3*V.cam.z, 4.5, 7.5)*pulse;
  for (const a of ready){
    const [sx,sy] = toScreen(a.x, a.y, 8.4);
    if (sx < -10 || sx > VW+10 || sy < -10 || sy > VH+10) continue;
    c.globalAlpha = boarding ? 1 : 0.85;
    c.fillStyle = "#201A12"; c.beginPath(); c.arc(sx, sy, r0+1.6, 0, Math.PI*2); c.fill();
    star(c, sx, sy, r0, boarding ? "#F2C94C" : "#C99A2E");
    c.globalAlpha = 1;
  }
  // students about to quit
  for (const a of quitters){
    const [sx,sy] = toScreen(a.x, a.y, 8.2);
    c.fillStyle = "#9E2B25"; c.beginPath(); c.arc(sx, sy, 7, 0, Math.PI*2); c.fill();
    c.fillStyle = "#fff"; c.font = "800 10px -apple-system, Helvetica, sans-serif"; c.fillText("!", sx, sy+0.5);
  }
  // surprise
  if (S.surprise){
    const sp = S.surprise, def = SURPRISES.find(k=>k.kind===sp.kind);
    const [sx,sy] = toScreen(sp.x, sp.y, 1);
    const pulse = 1 + 0.15*Math.sin(V.t*5);
    c.globalAlpha = Math.min(1, sp.ttl/3);
    c.strokeStyle = "rgba(217,180,92,.95)"; c.lineWidth = 2.2;
    c.beginPath(); c.arc(sx, sy, 13*pulse, 0, Math.PI*2); c.stroke();
    c.fillStyle = "rgba(252,249,241,.94)"; c.beginPath(); c.arc(sx, sy, 10, 0, Math.PI*2); c.fill();
    c.fillStyle = def.color;
    if (def.kind==="folder"){ c.fillRect(sx-5.5, sy-4, 11, 8); c.fillStyle="#F3EDDF"; c.fillRect(sx-3.5, sy-1.8, 7, 1); }
    else if (def.kind==="violin"){ c.beginPath(); c.ellipse(sx, sy+1.8, 3.4, 4.3, 0, 0, Math.PI*2); c.fill(); c.fillRect(sx-0.8, sy-6.5, 1.6, 6); }
    else if (def.kind==="tin"){ c.beginPath(); c.arc(sx, sy, 5.5, 0, Math.PI*2); c.fill(); c.fillStyle="#E9C75F"; c.beginPath(); c.arc(sx, sy, 2.6, 0, Math.PI*2); c.fill(); }
    else { c.beginPath(); c.arc(sx, sy, 4.6, 0, Math.PI*2); c.fill(); }
    c.globalAlpha = 1;
  }
  // the student picked from the roster: a pulsing ring for a few seconds
  if (V.follow != null && V.t - (V.followT||0) < 4){
    const a = V.agents.get(V.follow);
    if (a && !a.hidden){
      const [sx,sy] = toScreen(a.x, a.y, 2.5), ph = ((V.t - V.followT)*1.4) % 1;
      c.strokeStyle = `rgba(217,180,92,${0.9*(1-ph)})`; c.lineWidth = 3;
      c.beginPath(); c.arc(sx, sy, 8 + ph*22, 0, Math.PI*2); c.stroke();
    }
  }
  // new rooms: a brief golden ring
  for (const k in V.built){
    const age = V.t - V.built[k]; if (age > 1.2) continue;
    const s = ROOM_SLOTS[k]; const [sx,sy] = toScreen(s.x+s.w/2, s.y+s.h/2, 2);
    c.strokeStyle = `rgba(217,180,92,${1-age/1.2})`; c.lineWidth = 3;
    c.beginPath(); c.arc(sx, sy, 10 + age*70, 0, Math.PI*2); c.stroke();
  }
  // floaters
  for (const f of V.floaters){
    if (f.t < 0) continue;
    const k = f.t/f.life, [sx,sy0] = toScreen(f.x, f.y, f.h ?? 7);
    if (f.kind === "text"){
      const sy = sy0 - (V.reduced ? 0 : f.rise*k);
      c.globalAlpha = k < 0.75 ? 1 : 1-(k-0.75)/0.25;
      c.font = `700 ${f.size}px ${f.serif ? "Charter, Georgia, serif" : "-apple-system, Helvetica, sans-serif"}`;
      c.lineWidth = 3; c.strokeStyle = "rgba(252,249,241,.9)"; c.strokeText(f.text, sx+(f.drift||0)*k, sy);
      c.fillStyle = f.color; c.fillText(f.text, sx+(f.drift||0)*k, sy);
    } else {
      const sc = V.reduced ? 1 : k < 0.1 ? 2.2 - 12*k : 1;
      c.globalAlpha = k < 0.75 ? 0.92 : 0.92*(1-(k-0.75)/0.25);
      c.save(); c.translate(sx, sy0); c.rotate(f.rot); c.scale(sc, sc);
      c.fillStyle = "rgba(252,249,241,.55)"; c.beginPath(); c.arc(0,0,17,0,Math.PI*2); c.fill();
      c.strokeStyle = f.color; c.lineWidth = 2; c.beginPath(); c.arc(0,0,17,0,Math.PI*2); c.stroke();
      c.lineWidth = 0.8; c.beginPath(); c.arc(0,0,14,0,Math.PI*2); c.stroke();
      c.fillStyle = f.color;
      c.font = `800 ${f.text.length>5?6.5:f.text.length>3?8:9.5}px -apple-system, Helvetica, sans-serif`;
      c.fillText(f.text, 0, 0.5);
      c.restore();
    }
    c.globalAlpha = 1;
  }
}
function star(c, x, y, r, fill){
  c.fillStyle = fill; c.beginPath();
  for (let i=0;i<10;i++){ const a = -Math.PI/2 + i*Math.PI/5, rr = i%2 ? r*0.45 : r; c.lineTo(x+Math.cos(a)*rr, y+Math.sin(a)*rr); }
  c.closePath(); c.fill();
}
function roundRect(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function renderFallback(){
  const c = octx; c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,ov.width,ov.height); c.setTransform(DPR,0,0,DPR,0,0);
  c.fillStyle = "#201A12"; c.font = "15px Georgia, serif"; c.textAlign = "center";
  c.fillText("This browser can't draw the 3D campus (WebGL is off).", VW/2, VH/2);
}
