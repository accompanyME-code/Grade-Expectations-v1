/* ══════════════════════════════════════════════════════════
   ERAS — how each site looks. The layout is the same on every site
   (so paths and rooms line up); the architecture, the street, the
   vehicles and the clothes change with the decade.
   "modern" is the original look, kept for the later eras.
══════════════════════════════════════════════════════════ */
const THEMES = {
  modern: { id:"modern", sky:"#A9B996", hemi:["#F4F6FF","#6F7A64",0.56], sun:["#FFF4E4",0.74], pal:{} },
  salon: {
    id:"salon", period:true, books:true, sky:"#BDBFA4", hemi:["#F6F3EC","#6A6A5A",0.56], sun:["#FFF0DC",0.72],
    pal:{ ground:"#9BA285", lawn:"#A6AD88", path:"#D6CCB4", paving:"#B9AF9A", hedge:"#2A2A2E",
          wall:"#EADCC0", wallCap:"#5A4632", floorA:"#9C7650", floorB:"#93704A", plank:"#86643F",
          road:"#8A8172", kerb:"#B6AB95", footpath:"#C4B9A2", line:"#7E7566",
          pianoBlack:"#4E2E1C", bench:"#6B4630", keys:"#F2E8CF" },
    shirts:["#6E2B2B","#2F4A3A","#3B4A6B","#8A6A3A","#5A3A5E","#E6DCC6","#7A5A3A","#4A5A4A","#9C4A3A","#2E3A4E"],
    pants:["#3A3530","#2E2A28","#5A4A3A","#4A4038","#6B5E4E","#2A2E36"],
    rug:["#7A2E2A","#3A4A5E","#5E3A4A","#8A6A2E"],
    facades:["#E2CDA4","#D9B98E","#E6D6B8","#CFA98A","#D8C6A0","#C9B48E","#E0C2A6","#BFC2A8"],
    roofs:["#5A4E4A","#6B4A3A","#4F5866","#7A4E38"],
  },
  grand: {
    id:"grand", period:true, books:true, sky:"#B8BEA8", hemi:["#F6F2E6","#6A6E5E",0.58], sun:["#FFF0D6",0.76],
    pal:{ ground:"#9EAC88", lawn:"#A8B98E", path:"#E2D7BF", paving:"#D9CFBA", hedge:"#E3D8C2",
          wall:"#E8DDC6", wallCap:"#7A5A2E", floorA:"#AE916E", floorB:"#A68866", plank:"#937656",
          road:"#7C766C", kerb:"#C9C0AE", footpath:"#D2C9B6", line:"#6E685E",
          pianoBlack:"#2E1D14", bench:"#4A2E22" },
    shirts:["#2E3A4E","#6B2A2E","#3A4E3A","#7A6A4A","#4A3A5A","#E8E0CC","#8A4A2E","#2E4A4A","#9A7A4A","#3E3A36"],
    pants:["#2A2A2E","#3A3530","#4A4A50","#2E3240","#5A5048","#26282C"],
    rug:["#8E2520","#2E4A6B","#6B2E4A","#9A7A2E"],
    facades:["#E6D9BF","#DDCFB2","#E9DFCB","#D6C8AC","#E2D2B4"],
    roofs:["#5E6670","#6A7078","#56606A"],
  },
};
let TH = THEMES.modern;
const BASE_PAL = Object.assign({}, PAL);
let hemiLight = null;
function themeFor(e){ return THEMES[ERAS[e||0].id] || THEMES.modern; }
function applyTheme(){
  TH = themeFor(S.era);
  for (const k in BASE_PAL) PAL[k] = BASE_PAL[k];
  Object.assign(PAL, TH.pal);
  if (!scene) return;
  scene.background = col(TH.sky); scene.fog.color = col(TH.sky);
  if (hemiLight){ hemiLight.color.set(TH.hemi[0]); hemiLight.groundColor.set(TH.hemi[1]); hemiLight.intensity = TH.hemi[2]; }
  if (sun){ sun.color.set(TH.sun[0]); sun.intensity = TH.sun[1]; }
  document.getElementById("scene").style.background = TH.sky;
}

/* ── small architectural pieces ── */
// a pitched roof over rect r (ridge along the long side), walls H high
function pitchedRoof(b, r, H, rise, cA, cB, over=1.5){
  if (r.w >= r.h){
    const half = r.h/2 + over, len = Math.hypot(half, rise), ang = Math.atan2(rise, half);
    b.add(G.box, M(r.x+r.w/2, H+rise/2, r.y+half/2-over, r.w+over*2, 0.7, len, 0, -ang), cA);
    b.add(G.box, M(r.x+r.w/2, H+rise/2, r.y+r.h-half/2+over, r.w+over*2, 0.7, len, 0, ang), cB);
  } else {
    const half = r.w/2 + over, len = Math.hypot(half, rise), ang = Math.atan2(rise, half);
    b.add(G.box, M(r.x+half/2-over, H+rise/2, r.y+r.h/2, len, 0.7, r.h+over*2, 0, 0, ang), cA);
    b.add(G.box, M(r.x+r.w-half/2+over, H+rise/2, r.y+r.h/2, len, 0.7, r.h+over*2, 0, 0, -ang), cB);
  }
}
function column(b, x, z, h, r=0.9, hex="#E6DCC6"){
  bx(b, x, 0, z, r*2.4, 0.6, r*2.4, hex);
  b.add(G.cyl, M(x, 0.6+h/2, z, r*2, h, r*2), hex);
  bx(b, x, 0.6+h, z, r*2.6, 0.6, r*2.6, hex);
}
function urn(b, x, y, z, s=1, hex="#C9BEA6"){
  b.add(G.cyl, M(x, y+0.3*s, z, 0.9*s, 0.6*s, 0.9*s), hex);
  b.add(G.ico, M(x, y+1.2*s, z, 1.6*s, 1.4*s, 1.6*s), hex);
}
function gasLamp(b, x, z, h, double=false){
  bx(b, x, 0.35, z, 0.45, h, 0.45, "#26262A");
  bx(b, x, 0.35, z, 1.1, 1.2, 1.1, "#26262A");
  const lantern = (lx)=>{ bx(b, lx, h-0.2, z, 1.3, 1.9, 1.3, "#FFD98A"); b.add(G.cone4, M(lx, h+2.1, z, 1.9, 0.9, 1.9, Math.PI/4), "#26262A"); };
  if (double){ bx(b, x, h-0.6, z, 5, 0.25, 0.25, "#26262A"); lantern(x-2.3); lantern(x+2.3); }
  else lantern(x);
}
function planeTree(b, x, z, s=1){
  bx(b, x, 0, z, 0.8*s, 7*s, 0.8*s, "#8A7E68");
  b.add(G.ico, M(x, 9.5*s, z, 8*s, 6*s, 8*s, x*0.1), "#6F8A5E");
  b.add(G.ico, M(x+1.4*s, 11.5*s, z-0.8*s, 5*s, 4*s, 5*s, x*0.2), "#7A9468");
}
function topiary(b, x, z, s=1){
  bx(b, x, 0.4, z, 3.4*s, 1.6*s, 3.4*s, "#C9BEA6");
  b.add(G.cone8, M(x, 2+3*s, z, 3.4*s, 6*s, 3.4*s), "#5E7A58");
}

/* ── the street and the town around the campus ── */
function townhouse(b, x, z, w, d, h, face, roof, facing, rnd, mansard){
  // facing: direction the front faces, as [fx,fz] (one of the axes)
  const [fx,fz] = facing, along = fx === 0;          // front runs along x when it faces ±z
  const sx = along ? w : d, sz = along ? d : w;
  bx(b, x, 0, z, sx, h, sz, face);
  bx(b, x, h, z, sx+0.6, 0.6, sz+0.6, "#BDB29C");                     // cornice
  // windows on the front face, in rows
  const fx0 = x + fx*(sx/2+0.05), fz0 = z + fz*(sz/2+0.05);
  const cols = Math.max(2, Math.floor(w/4.2)), rows = Math.max(2, Math.floor((h-2)/4));
  for (let r=0;r<rows;r++) for (let c=0;c<cols;c++){
    const off = -w/2 + w*(c+0.5)/cols, y = 2.2 + r*4;
    if (r === 0 && c === Math.floor(cols/2)){ // the front door
      bx(b, fx0 + (along?off:0), 0, fz0 + (along?0:off), along?2.2:0.3, 3.4, along?0.3:2.2, pick2(rnd, ["#3A2A22","#2E3A30","#5A2A2A","#2E3444"]));
      continue;
    }
    bx(b, fx0 + (along?off:0), y, fz0 + (along?0:off), along?1.7:0.2, 2.5, along?0.2:1.7, "#3E4650");
  }
  if (mansard){
    // grey mansard: steep sides, a flat top and dormers
    const rh = 5;
    bx(b, x, h+0.6, z, sx-1.2, rh, sz-1.2, roof);
    bx(b, x, h+0.6+rh, z, sx-3, 0.4, sz-3, "#4A5058");
    for (let c=0;c<cols;c++){ const off = -w/2 + w*(c+0.5)/cols; bx(b, fx0 + (along?off:-fx*0.8) - fx*0.4, h+1.6, fz0 + (along?-fz*0.8:off) - fz*0.4, along?1.6:1.4, 2.2, along?1.4:1.6, "#E2D6BE"); }
    // a wrought-iron balcony along the second floor
    bx(b, fx0, 5.8, fz0, along?w-1:0.5, 0.9, along?0.5:w-1, "#2A2A2E");
  } else {
    const rise = 4 + rnd()*2.5;
    pitchedRoof(b, { x:x-sx/2, y:z-sz/2, w:sx, h:sz }, h+0.3, rise, roof, roof, 0.6);
    const cx2 = x + (along ? (rnd()-0.5)*w*0.6 : 0), cz2 = z + (along ? 0 : (rnd()-0.5)*w*0.6);
    bx(b, cx2, h, cz2, 1.4, rise+2.2, 1.4, "#8A6A52");             // chimney
  }
}
function pick2(rnd, arr){ return arr[Math.floor(rnd()*arr.length)]; }
// rows of houses around the site: across the street, behind the library, and down both sides
function townRows(){
  return [
    { x1:-700, x2:1100, z:662, d:20, facing:[0,-1], gap:[186,214] },         // across the street
    { x1:-80,  x2:480,  z:66,  d:22, facing:[0,1] },                          // behind the north wall
    { z1:96,   z2:586,  x:-18, d:22, facing:[1,0] },                          // west
    { z1:96,   z2:586,  x:418, d:22, facing:[-1,0] },                         // east
  ];
}
function inTown(x, y){
  for (const r of townRows()){
    if (r.z !== undefined && y > r.z-r.d/2-4 && y < r.z+r.d/2+4 && x > r.x1 && x < r.x2) return true;
    if (r.x !== undefined && x > r.x-r.d/2-4 && x < r.x+r.d/2+4 && y > r.z1 && y < r.z2) return true;
  }
  return false;
}
function buildTown(group){
  const rnd = mulberry32(TH.id === "grand" ? 4242 : 1830), mans = TH.id === "grand";
  const chunks = new Map(), at = (x,z)=>{ const k = Math.floor(x/240)+","+Math.floor(z/240); if (!chunks.has(k)) chunks.set(k, new Batch()); return chunks.get(k); };
  for (const r of townRows()){
    if (r.z !== undefined){
      for (let x = r.x1; x < r.x2; ){
        const w = mans ? 20 + rnd()*8 : 11 + rnd()*9;
        if (r.gap && x+w > r.gap[0] && x < r.gap[1]){ x = r.gap[1]; continue; }
        const h = mans ? 20 + rnd()*4 : 11 + rnd()*7;
        townhouse(at(x,r.z), x+w/2, r.z, w, r.d, h, pick2(rnd, TH.facades), pick2(rnd, TH.roofs), r.facing, rnd, mans);
        x += w + (mans ? 0 : rnd()<0.15 ? 4 : 0);
      }
    } else {
      for (let z = r.z1; z < r.z2; ){
        const w = mans ? 20 + rnd()*8 : 11 + rnd()*9, h = mans ? 20 + rnd()*4 : 11 + rnd()*7;
        if (z + w > r.z2) break;
        townhouse(at(r.x,z), r.x, z+w/2, w, r.d, h, pick2(rnd, TH.facades), pick2(rnd, TH.roofs), r.facing, rnd, mans);
        z += w;
      }
    }
  }
  for (const fb of chunks.values()){ const m = fb.mesh(true, true); m.geometry.computeBoundingSphere(); group.add(m); }
}
function buildEraStreet(b){
  // cobbles: the road in faint stripes, no painted lines
  for (let x=-1400; x<1800; x+=3.2) bx(b, x, 0.18, 618, 1.4, 0.02, ROAD.y2-ROAD.y1-1, PAL.line);
  if (TH.id === "grand"){
    // tram rails in the far lane, plane trees along the far pavement
    for (const z of [625.5, 627.5, 631.5, 633.5]) bx(b, 200, 0.2, z, 3200, 0.05, 0.25, "#4A4844");
    for (let x=-620; x<1020; x+=23) if (Math.abs(x-200) > 16) planeTree(b, x, 646, 0.9);
  }
  // gas lamps (oil lanterns in the 1830s)
  for (let x=-600; x<1000; x+=46){
    if (Math.abs(x-200) < 20) continue;
    gasLamp(b, x, 588.5, TH.id === "grand" ? 11 : 8, TH.id === "grand");
  }
}

/* ── the campus grounds ── */
function eraBoundary(b, x, z, lx, lz){
  const along = lx > lz, n = along ? lx : lz;
  const stone = TH.id === "grand" ? "#E3D8C2" : "#BDB29C";
  bx(b, x, 0, z, along?lx:1.6, 1.1, along?1.6:lz, stone);
  if (TH.id === "salon"){
    // iron railings on a low stone wall
    for (let t=-n/2+1; t<n/2; t+=2.6) bx(b, x+(along?t:0), 1.1, z+(along?0:t), 0.22, 3.2, 0.22, "#2A2A2E");
    bx(b, x, 4.1, z, along?lx:0.35, 0.3, along?0.35:lz, "#2A2A2E");
  } else {
    // a stone balustrade with piers
    for (let t=-n/2+1; t<n/2; t+=1.7) bx(b, x+(along?t:0), 1.1, z+(along?0:t), 0.6, 1.8, 0.6, stone);
    bx(b, x, 2.9, z, along?lx:1.5, 0.5, along?1.5:lz, stone);
    for (let t=-n/2; t<=n/2; t+=40){ bx(b, x+(along?t:0), 0, z+(along?0:t), 2.6, 3.8, 2.6, "#D6CAB2"); urn(b, x+(along?t:0), 3.8, z+(along?0:t), 0.9, "#D6CAB2"); }
  }
}
function eraGrounds(b){
  bx(b, 200, 0, 346, 384, 0.12, 492, PAL.lawn);
  eraBoundary(b, 200, 100, 386, 2.8); eraBoundary(b, 8, 346, 2.8, 494); eraBoundary(b, 392, 346, 2.8, 494);
  eraBoundary(b, 99, 592, 182, 2.8); eraBoundary(b, 301, 592, 182, 2.8);
  // gate piers
  for (const x of [188, 212]){
    const h = TH.id === "grand" ? 9 : 7.5;
    bx(b, x, 0, 592, 3.6, h, 3.6, "#C9BEA6"); bx(b, x, h, 592, 4.4, 0.8, 4.4, "#B5AA94");
    if (TH.id === "grand") gasLamp(b, x, 592, h+4.2); else urn(b, x, h+0.8, 592, 1.2);
  }
  // paths
  bx(b, 200, 0.1, 569, 8, 0.2, 46, PAL.path);
  bx(b, 200, 0.1, 562.5, 244, 0.2, 9, PAL.path);
  bx(b, 84, 0.1, 383, 10, 0.2, 362, PAL.path);
  bx(b, 316, 0.1, 383, 10, 0.2, 362, PAL.path);
  bx(b, 200, 0.1, 207, 372, 0.2, 10, PAL.path);
  // the square: cobbles in the 1830s, big pale flags with a border in the 1890s
  slab(b, COURT, 0.1, 0.3, PAL.paving);
  if (TH.id === "salon"){
    for (let x=COURT.x+3; x<COURT.x+COURT.w; x+=3) bx(b, x, 0.4, COURT.y+COURT.h/2, 0.14, 0.02, COURT.h, "#A39880");
    for (let z=COURT.y+3; z<COURT.y+COURT.h; z+=3) bx(b, COURT.x+COURT.w/2, 0.4, z, COURT.w, 0.02, 0.14, "#A39880");
    for (const [x,z] of [[158,262],[242,262],[158,452],[242,452]]){ bx(b, x, 0.4, z, 7, 0.6, 7, "#9A8E78"); tree(b, { x, y:z, r:4.2, v:0.3, k:0.2 }); }
  } else {
    for (let x=COURT.x+10; x<COURT.x+COURT.w; x+=10) bx(b, x, 0.4, COURT.y+COURT.h/2, 0.2, 0.02, COURT.h-6, "#C7BCA6");
    for (let z=COURT.y+10; z<COURT.y+COURT.h; z+=10) bx(b, COURT.x+COURT.w/2, 0.4, z, COURT.w-6, 0.02, 0.2, "#C7BCA6");
    for (const [x,z,lx,lz] of [[200,COURT.y+1.5,COURT.w,3],[200,COURT.y+COURT.h-1.5,COURT.w,3],[COURT.x+1.5,361,3,COURT.h],[COURT.x+COURT.w-1.5,361,3,COURT.h]]) bx(b, x, 0.4, z, lx, 0.05, lz, "#B9A98A");
    for (const [x,z] of [[158,262],[242,262],[158,452],[242,452]]) topiary(b, x, z);
  }
  for (const [x,z] of [[156,330],[156,390],[244,330],[244,390]]){
    bx(b, x, 0.4, z, 2.4, 1.4, 11, PAL.wood); bx(b, x + (x<200?-1.2:1.2), 1.8, z, 0.5, 2, 11, PAL.wood);
    for (const dz of [-5, 5]) bx(b, x, 0.4, z+dz, 2.6, 1.4, 0.4, "#2A2A2E");             // iron ends
  }
}
function eraFountain(b){
  const [kx,kz] = KIOSK, s = TH.id === "grand" ? 1.25 : 1;
  b.add(G.cyl, M(kx, 0.9, kz, 18*s, 1.8, 18*s), "#CFC6B4");
  b.add(G.cyl, M(kx, 1.4, kz, 16*s, 1.1, 16*s), "#8FB0B4");
  b.add(G.cyl, M(kx, 3, kz, 2.4, 4.4, 2.4), "#CFC6B4");
  b.add(G.cyl, M(kx, 5.3, kz, 7*s, 0.7, 7*s), "#CFC6B4");
  b.add(G.cyl, M(kx, 5.8, kz, 6*s, 0.4, 6*s), "#8FB0B4");
  if (TH.id === "grand"){ b.add(G.cyl, M(kx, 7.2, kz, 1.2, 2.6, 1.2), "#CFC6B4"); b.add(G.cyl, M(kx, 8.6, kz, 3.4, 0.5, 3.4), "#CFC6B4"); }
  else urn(b, kx, 6, kz, 1.1, "#CFC6B4");
}
function eraCafe(b){
  const [kx,kz] = KIOSK;
  if (TH.id === "salon"){
    // a little timber coffee house with a pitched roof and tables out front
    const r = { x:kx-9, y:kz-7, w:18, h:14 };
    bx(b, kx, 0.4, kz, 18, 5.6, 14, "#B89A72");
    for (let x=r.x+2; x<r.x+r.w; x+=3) bx(b, x, 0.4, r.y+r.h+0.05, 0.3, 5.6, 0.2, "#7A5A3A");
    bx(b, kx, 0.4, kz+7.1, 5, 4.2, 0.3, "#4A3020");
    bx(b, kx, 4.2, kz+7.8, 18, 0.3, 2.4, "#6B2E2A");                                  // awning
    pitchedRoof(b, r, 6, 4.5, "#5A4E4A", "#6B5E58", 1.2);
    for (const [dx,dz] of [[-16,14],[16,14],[-16,-12],[16,-12]]){
      b.add(G.cyl, M(kx+dx, 2.4, kz+dz, 3.4, 0.3, 3.4), "#6B4A30");
      b.add(G.cyl, M(kx+dx, 1.2, kz+dz, 0.4, 2.2, 0.4), "#2A2A2E");
      for (const cx of [-2.4, 2.4]) bx(b, kx+dx+cx, 0.4, kz+dz, 1.4, 1.6, 1.4, "#6B4A30");
    }
  } else {
    // a round café pavilion with a striped awning and parasols
    b.add(G.cyl6, M(kx, 2.8, kz, 17, 5.6, 17), "#EDE3CF");
    for (let i=0;i<8;i++){ const a = i/8*Math.PI*2; bx(b, kx+Math.sin(a)*9.2, 4.6, kz+Math.cos(a)*9.2, 3.2, 1.4, 0.3, i%2 ? "#EDE3CF" : "#7A2E3A", a); }
    b.add(G.cone8, M(kx, 7.8, kz, 21, 4.6, 21), "#6E8F7E");
    b.add(G.ico, M(kx, 10.4, kz, 1.4, 1.4, 1.4), PAL.brass);
    bx(b, kx, 0.4, kz+8.4, 8, 2.8, 1.4, PAL.brass);
    for (const [dx,dz,c] of [[-20,14,"#EDE3CF"],[20,14,"#7A2E3A"],[-20,-12,"#7A2E3A"],[20,-12,"#EDE3CF"]]){
      b.add(G.cyl, M(kx+dx, 1.4, kz+dz, 3.6, 0.3, 3.6), "#EFEAE0");
      b.add(G.cyl, M(kx+dx, 0.7, kz+dz, 0.3, 1.4, 0.3), "#2A2A2E");
      b.add(G.cyl, M(kx+dx, 3.5, kz+dz, 0.2, 5, 0.2), "#2A2A2E");
      b.add(G.cone8, M(kx+dx, 6.4, kz+dz, 10, 2.0, 10), c);
    }
  }
}
// a portico on the front of the house: columns and a pediment over the front door
function eraPortico(b){
  const z = 549.5, n = TH.id === "grand" ? 4 : 2, span = TH.id === "grand" ? 22 : 12, h = TH.id === "grand" ? 9 : 7;
  for (let i=0;i<n;i++) column(b, 170 - span/2 + span*i/(n-1), z, h, 0.8);
  bx(b, 170, h+1.2, z-1, span+5, 1.2, 6, "#E6DCC6");                                   // entablature
  const rise = TH.id === "grand" ? 4 : 3.2, half = (span+5)/2, len = Math.hypot(half, rise), ang = Math.atan2(rise, half);
  b.add(G.box, M(170-half/2, h+2.4+rise/2, z-1, len, 0.8, 6, 0, 0, ang), "#E6DCC6");     // pediment slopes
  b.add(G.box, M(170+half/2, h+2.4+rise/2, z-1, len, 0.8, 6, 0, 0, -ang), "#E6DCC6");
  bx(b, 170, 0, z+3.5, span+3, 0.5, 4, "#D6CAB2");                                       // steps
  if (TH.id === "grand"){ bx(b, 170, h+2.4, z+1.8, 12, 1.6, 0.3, PAL.ink); bx(b, 170, h+2.6, z+2, 10.5, 1.1, 0.1, PAL.brass); }
}
// candles and chandeliers
function chandelier(b, x, z, y, r=3){
  // a ring of candle arms on a brass stem, open in the middle so it doesn't hide the room
  bx(b, x, y, z, 0.2, 3, 0.2, "#6B5A3A");
  b.add(G.ico, M(x, y-0.2, z, 0.9, 1.1, 0.9), PAL.brass);
  for (let i=0;i<8;i++){
    const a = i/8*Math.PI*2, cx = x+Math.sin(a)*r, cz = z+Math.cos(a)*r;
    bx(b, x+Math.sin(a)*r/2, y-0.1, z+Math.cos(a)*r/2, 0.2, 0.2, 0.2, PAL.brass);
    b.add(G.box, M(x+Math.sin(a)*r/2, y-0.05, z+Math.cos(a)*r/2, r, 0.16, 0.16, a+Math.PI/2), PAL.brass);
    bx(b, cx, y-0.1, cz, 0.3, 0.7, 0.3, "#F2E8CF"); bx(b, cx, y+0.6, cz, 0.24, 0.35, 0.24, "#FFD27A");
  }
}
// the 1830s practice room piano: a square piano, a long box on turned legs, with a candle
function squarePiano(b, x, z, yaw){
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const f = (lx,ly,lz,sx,sy,sz,hex)=>b.add(G.box, M(x + lx*c + lz*s, FLOOR_Y+ly+sy/2, z - lx*s + lz*c, sx, sy, sz, yaw), hex);
  for (const [lx,lz] of [[-3.3,-0.9],[3.3,-0.9],[-3.3,0.9],[3.3,0.9]]) f(lx, 0, lz, 0.4, 2.4, 0.4, PAL.pianoBlack);
  f(0, 2.4, 0, 7.6, 1.2, 2.6, PAL.pianoBlack);
  f(-1.1, 3.0, 1.0, 4.6, 0.14, 0.7, PAL.keys);
  f(0, 3.6, -0.9, 7.6, 0.12, 0.8, "#3E2416");                                         // lid edge
  f(-1.1, 3.6, 0.3, 2.6, 1.0, 0.06, "#E9E2D0");                                       // music
  f(2.9, 3.6, 0.6, 0.4, 0.9, 0.4, "#F2E8CF"); f(2.9, 4.5, 0.6, 0.3, 0.35, 0.3, "#FFD27A");   // candle
  f(-1.1, 0, 3.4, 3.6, 1.7, 1.4, PAL.bench);
}
function eraStatue(b, x, z){
  bx(b, x, 0, z, 6, 1, 6, "#C9BEA6");
  bx(b, x, 1, z, 4.2, 4.2, 4.2, "#D6CAB2");
  bx(b, x, 5.2, z, 4.8, 0.6, 4.8, "#C9BEA6");
  bx(b, x, 2.4, z+2.15, 3, 1.2, 0.1, PAL.brass);                                       // name plaque
}
// where the legends' statues stand: either side of the front path
const STATUE_SPOTS = [[128, 576], [272, 576], [112, 576], [288, 576]];
