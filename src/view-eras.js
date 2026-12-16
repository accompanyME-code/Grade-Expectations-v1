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
    // the town is a step warmer and darker than the campus: sandstone and red brick
    // under terracotta and slate-blue roofs, so the lawn and the house stand out
    facades:["#D6B286","#CDA078","#DDBE94","#C48C6A","#D2A882","#B8785C","#DCC09A","#C9A07C"],
    roofs:["#A2553A","#8E4A34","#4E5E78","#5A6A86","#7A4A34","#B0603E"],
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
    // warmer limestone and coloured roofs, a step darker than the campus's pale stone,
    // so the lawn and the gilded buildings read as the focal point
    facades:["#D8B88E","#CFA982","#DDBF96","#C49A76","#D4B088","#C8906E","#DCC29E"],
    roofs:["#A65A3E","#4E6282","#5A6A86","#8E5440","#B0663E","#4A5A74","#7E5A48"],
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
function townhouse(b, x, z, w, d, h, face, roof, facing, rnd, mansard, lod=false){
  if (TH.later) return laterBuilding(b, x, z, w, d, h, facing, rnd, lod);
  // facing: direction the front faces, as [fx,fz] (one of the axes)
  const [fx,fz] = facing, along = fx === 0;          // front runs along x when it faces ±z
  const sx = along ? w : d, sz = along ? d : w;
  bx(b, x, 0, z, sx, h, sz, face);
  bx(b, x, h, z, sx+0.6, 0.6, sz+0.6, "#BDB29C");                     // cornice
  // windows on the front face, in rows
  const fx0 = x + fx*(sx/2+0.05), fz0 = z + fz*(sz/2+0.05);
  const cols = Math.max(2, Math.floor(w/4.2)), rows = Math.max(2, Math.floor((h-2)/4));
  if (lod){
    // far away: a band of dark windows in one piece, then the roof
    bx(b, fx0, 2.4, fz0, along?w-1.6:0.2, h-4.4, along?0.2:w-1.6, "#8A8074");
    if (mansard){ bx(b, x, h+0.6, z, sx-1.2, 5, sz-1.2, roof); }
    else pitchedRoof(b, { x:x-sx/2, y:z-sz/2, w:sx, h:sz }, h+0.3, 4.5, roof, roof, 0.6);
    return;
  }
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
    bx(b, x, h+0.6+rh, z, sx-3, 0.4, sz-3, "#8E949A");
    for (const t of [-0.3, 0.3]) bx(b, x + (along ? t*w : 0), h+0.6+rh, z + (along ? 0 : t*w), 1.6, 2.4, 1.6, "#A0705A");   // chimney stacks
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
// The town around the site: a row of houses facing each side of the campus, then a
// grid of city blocks out to the fog. Each block is a ring of terraces round a
// garden court; a few blocks hold landmarks instead (a church, a park, a market;
// in the 1890s an opera house and a railway station too).
function townRows(){
  return [
    { x1:-700, x2:1100, z:662, d:20, facing:[0,-1], gap:[186,214] },         // across the street
    { x1:-80,  x2:480,  z:66,  d:22, facing:[0,1] },                          // behind the north wall
    { z1:96,   z2:586,  x:-18, d:22, facing:[1,0] },                          // west
    { z1:96,   z2:586,  x:418, d:22, facing:[-1,0] },                         // east
  ];
}
const STREET_W = 14;
const TOWN_XS = [-541,-417,-293,-169,-45,79,203,327,451,575,699,823,947];        // street centre lines, north–south
const TOWN_ZS = [-456,-332,-208,-84,40,164,288,412,536,598,690,814,938,1062,1186]; // east–west (598 is the main road's top)
function townBlocks(){
  const out = [], mid = { x1:-38, x2:444, z1:47, z2:683 };
  for (let i=0;i<TOWN_XS.length-1;i++) for (let j=0;j<TOWN_ZS.length-1;j++){
    const x1 = TOWN_XS[i]+STREET_W/2, x2 = TOWN_XS[i+1]-STREET_W/2;
    let z1 = TOWN_ZS[j]+STREET_W/2, z2 = TOWN_ZS[j+1]-STREET_W/2;
    if (TOWN_ZS[j] === 598) continue;                                   // the main road and the row across it
    if (TOWN_ZS[j+1] === 598) z2 = 591;
    if (x2 > mid.x1 && x1 < mid.x2 && z2 > mid.z1 && z1 < mid.z2) continue;   // the campus
    out.push({ x1, x2, z1, z2, i, j });
  }
  return out;
}
// a few blocks hold landmarks; keyed by the block's grid cell
function landmarkAt(blk){
  const k = blk.i+","+blk.j, g = TH.id === "grand";
  const L = TH.later ? laterLandmarks() : g
    ? { "6,3":"opera", "3,3":"station", "8,6":"park", "1,6":"church", "9,3":"market", "4,11":"park", "7,10":"church" }
    : { "3,3":"church", "5,3":"park", "8,7":"market", "1,5":"park", "6,10":"church", "10,4":"park" };
  return L[k] || null;
}
function inTown(x, y){ return true; }            // in period eras the town replaces the woods entirely
function blockRow(b, x1, x2, z, d, facing, rnd, mans, lod, alongX){
  // a terrace of houses from x1 to x2 (or z1 to z2 when !alongX), front toward `facing`
  for (let t = x1; t < x2 - 6; ){
    let w = mans ? 18 + rnd()*8 : 10 + rnd()*8;
    if (t + w > x2) w = x2 - t;
    const h = mans ? 19 + rnd()*5 : 10 + rnd()*8;
    if (alongX) townhouse(b, t+w/2, z, w, d, h, pick2(rnd, TH.facades), pick2(rnd, TH.roofs), facing, rnd, mans, lod);
    else townhouse(b, z, t+w/2, w, d, h, pick2(rnd, TH.facades), pick2(rnd, TH.roofs), facing, rnd, mans, lod);
    t += w;
  }
}
// the far town: each terrace as a few long masses, not house by house (fogged at that range)
function blockMass(b, x1, x2, z, d, facing, rnd, mans, alongX){
  const [fx,fz] = facing;
  for (let t = x1; t < x2 - 6; ){
    let w = 28 + rnd()*20; if (t + w > x2 - 6) w = x2 - t;
    const h = mans ? 19 + rnd()*5 : 10 + rnd()*8, c = t + w/2;
    const x = alongX ? c : z, zz = alongX ? z : c, sx = alongX ? w : d, sz = alongX ? d : w;
    if (TH.later){ laterMass(b, x, zz, sx, sz, h*0.85, rnd, facing); t += w; continue; }
    bx(b, x, 0, zz, sx, h, sz, pick2(rnd, TH.facades));
    bx(b, x + fx*(sx/2+0.05), 2.4, zz + fz*(sz/2+0.05), alongX?w-1.6:0.2, h-4.4, alongX?0.2:w-1.6, "#8A8074");
    const roof = pick2(rnd, TH.roofs);
    if (mans) bx(b, x, h, zz, sx-1.2, 5, sz-1.2, roof);
    else pitchedRoof(b, { x:x-sx/2, y:zz-sz/2, w:sx, h:sz }, h, 4.5, roof, roof, 0.6);
    t += w;
  }
}
function cityBlock(b, blk, rnd, lod){
  const { x1, x2, z1, z2 } = blk, mans = TH.id === "grand" || !!TH.later, d = mans ? 20 : 16;
  const lm = landmarkAt(blk);
  bx(b, (x1+x2)/2, 0, (z1+z2)/2, x2-x1, 0.3, z2-z1, lm === "park" ? "#9DAE84" : lm ? "#B5AD96" : "#A3A787");
  if (lm) return landmark(b, lm, blk, rnd);
  if (lod === "mass"){
    blockMass(b, x1, x2, z2-d/2, d, [0,1], rnd, mans, true);
    blockMass(b, x1, x2, z1+d/2, d, [0,-1], rnd, mans, true);
    if (z2-z1 > 2*d+6){ blockMass(b, z1+d, z2-d, x1+d/2, d, [-1,0], rnd, mans, false); blockMass(b, z1+d, z2-d, x2-d/2, d, [1,0], rnd, mans, false); }
    return;
  }
  blockRow(b, x1, x2, z2-d/2, d, [0,1], rnd, mans, lod, true);           // south side, facing the street below
  blockRow(b, x1, x2, z1+d/2, d, [0,-1], rnd, mans, lod, true);          // north side
  if (z2-z1 > 2*d+6){
    blockRow(b, z1+d, z2-d, x1+d/2, d, [-1,0], rnd, mans, lod, false);   // west side
    blockRow(b, z1+d, z2-d, x2-d/2, d, [1,0], rnd, mans, lod, false);    // east side
    // a garden court in the middle
    if (!lod) for (let k=0;k<4;k++) tree(b, { x:x1+d+6+rnd()*(x2-x1-2*d-12), y:z1+d+6+rnd()*Math.max(1,z2-z1-2*d-12), r:3.4+rnd()*1.5, v:rnd(), k:rnd()*0.6 }, false);
  }
}
function landmark(b, kind, blk, rnd){
  if (["cinema","skyscraper","carpark","estate"].includes(kind)) return laterLandmark(b, kind, blk, rnd);
  const cx = (blk.x1+blk.x2)/2, cz = (blk.z1+blk.z2)/2, W = blk.x2-blk.x1, D = blk.z2-blk.z1;
  const stone = TH.id === "grand" ? "#E6DCC6" : "#D6CAB0", slate = TH.id === "grand" ? "#5E6670" : "#4F5866";
  if (kind === "church"){
    // a nave with a pitched roof, a tower and a spire at the west end
    const nave = { x:cx-30, y:cz-12, w:66, h:24 };
    bx(b, cx+3, 0, cz, 66, 16, 24, stone);
    pitchedRoof(b, nave, 16, 10, slate, slate, 1);
    for (let x=nave.x+10; x<nave.x+nave.w-6; x+=10) for (const z of [cz-12.1, cz+12.1]) bx(b, x, 5, z, 3, 8, 0.3, "#3E4650");
    bx(b, cx-34, 0, cz, 14, 40, 14, stone);
    bx(b, cx-34, 40, cz, 15, 1.2, 15, "#BDB29C");
    b.add(G.cone4, M(cx-34, 41.2+13, cz, 15, 26, 15, Math.PI/4), TH.id === "grand" ? "#6E8F7E" : slate);
    bx(b, cx-34, 28, cz+7.1, 5, 5, 0.3, "#F2E8CF"); bx(b, cx-34, 30.3, cz+7.3, 0.4, 2.2, 0.1, PAL.ink);   // clock
    for (let k=0;k<6;k++) tree(b, { x:blk.x1+6+rnd()*(W-12), y: rnd()<0.5 ? blk.z1+5+rnd()*6 : blk.z2-5-rnd()*6, r:3.6+rnd()*1.4, v:rnd(), k:0.3 }, false);
  } else if (kind === "park"){
    // trees round a bandstand, crossed by gravel paths
    bx(b, cx, 0.3, cz, W-8, 0.1, 5, "#D6CCB4"); bx(b, cx, 0.3, cz, 5, 0.1, D-8, "#D6CCB4");
    b.add(G.cyl6, M(cx, 1.2, cz, 18, 1.6, 18), stone);
    for (let k=0;k<6;k++){ const a = k/6*Math.PI*2; bx(b, cx+Math.sin(a)*8, 2, cz+Math.cos(a)*8, 0.6, 7, 0.6, "#2A2A2E"); }
    b.add(G.cone6, M(cx, 11, cz, 22, 5, 22), TH.id === "grand" ? "#6E8F7E" : "#7A2E2A");
    for (let k=0;k<16;k++){
      const x = blk.x1+8+rnd()*(W-16), z = blk.z1+8+rnd()*(D-16);
      if (Math.abs(x-cx) < 16 && Math.abs(z-cz) < 16) continue;
      if (Math.abs(x-cx) < 5 || Math.abs(z-cz) < 5) continue;
      tree(b, { x, y:z, r:4+rnd()*2.5, v:rnd(), k:rnd() }, false);
    }
    for (const [dx,dz] of [[-14,0],[14,0],[0,-14],[0,14]]) bx(b, cx+dx, 0.3, cz+dz, Math.abs(dz)?5:1.2, 1.2, Math.abs(dz)?1.2:5, "#6B4A30");
  } else if (kind === "market"){
    // a paved square with a fountain and rows of striped stalls
    bx(b, cx, 0.3, cz, W-4, 0.12, D-4, "#C9BEA6");
    b.add(G.cyl, M(cx, 1, cz, 14, 1.4, 14), "#CFC6B4"); b.add(G.cyl, M(cx, 1.5, cz, 12, 0.6, 12), "#8FB0B4"); urn(b, cx, 1.6, cz, 1.6, "#CFC6B4");
    const awn = ["#7A2E2A","#E6DCC6","#2F4A3A","#A87B1F","#3B4A6B"];
    for (let r=0;r<3;r++) for (let c=0;c<6;c++){
      const x = blk.x1+12+c*((W-24)/5), z = blk.z1+14+r*((D-28)/2);
      if (Math.abs(x-cx) < 14 && Math.abs(z-cz) < 14) continue;
      bx(b, x, 0.4, z, 7, 2.2, 4, "#8A6A3A");
      for (const ox of [-3.2,3.2]) bx(b, x+ox, 0.4, z-1.8, 0.3, 4.4, 0.3, "#4A3A2E");
      b.add(G.box, M(x, 5, z, 8, 0.3, 5.5, 0, -0.25), pick2(rnd, awn));
    }
    blockRow(b, blk.x1, blk.x2, blk.z1+8, 16, [0,-1], rnd, TH.id === "grand", true, true);
  } else if (kind === "opera"){
    // a grand theatre: a columned front, a long hall and a copper dome
    bx(b, cx, 0, cz+6, W-16, 24, D-40, stone);
    bx(b, cx, 24, cz+6, W-14, 2, D-38, "#C9BEA6");
    for (let k=0;k<8;k++) column(b, cx-(W-28)/2 + k*(W-28)/7, cz+6+(D-40)/2+4, 14, 1.1, stone);
    bx(b, cx, 15.2, cz+6+(D-40)/2+4, W-24, 3, 4, stone);
    b.add(G.cyl, M(cx, 30, cz+2, 30, 10, 30), stone);
    b.add(G.ico1, M(cx, 36, cz+2, 16, 12, 16), "#6E8F7E");
    urn(b, cx, 47.5, cz+2, 1.6, PAL.brass);
    bx(b, cx, 0.3, cz+6+(D-40)/2+12, W-10, 0.4, 10, "#D6CCB4");
    for (const x of [blk.x1+6, blk.x2-6]) for (let z=blk.z1+8; z<blk.z2-4; z+=16) planeTree(b, x, z, 0.8);
  } else if (kind === "station"){
    // a terminus: a stone front with a clock tower and a glass train shed behind
    bx(b, cx, 0, blk.z2-12, W-8, 18, 16, stone);
    for (let x=blk.x1+12; x<blk.x2-8; x+=9) bx(b, x, 4, blk.z2-3.9, 3.4, 9, 0.3, "#3E4650");
    bx(b, cx, 0, blk.z2-14, 14, 36, 14, stone);
    bx(b, cx, 26, blk.z2-6.9, 7, 7, 0.3, "#F2E8CF"); bx(b, cx, 28.8, blk.z2-6.7, 0.4, 2.8, 0.1, PAL.ink);
    b.add(G.cone4, M(cx, 36+5, blk.z2-14, 15, 10, 15, Math.PI/4), "#5E6670");
    const shedD = D-30, sz = blk.z1 + shedD/2 + 4;
    for (let x=blk.x1+10; x<blk.x2-8; x+=24){
      const shed = new T.CylinderGeometry(1, 1, 1, 14, 1, true, -Math.PI/2, Math.PI);
      b.add(shed, M(x+12, 6, sz, 11, shedD, 9, 0, Math.PI/2), "#9AA8AC");
    }
    for (let x=blk.x1+12; x<blk.x2-8; x+=12) bx(b, x, 0.3, sz, 1.2, 0.2, shedD, "#4A4844");   // rails
  }
}
function buildTown(group){
  const rnd = mulberry32({ grand:4242, deco:1930, concrete:1970, harbour:2020 }[TH.id] || 1830), mans = TH.id === "grand" || !!TH.later, sea = !!TH.sea;
  const chunks = new Map(), at = (x,z)=>{ const k = Math.floor(x/240)+","+Math.floor(z/240); if (!chunks.has(k)) chunks.set(k, new Batch()); return chunks.get(k); };
  const farChunks = new Map(), atFar = (x,z)=>{ const k = Math.floor(x/240)+","+Math.floor(z/240); if (!farChunks.has(k)) farChunks.set(k, new Batch()); return farChunks.get(k); };
  // the rows facing the campus
  for (const r of townRows()){
    if (sea && r.z === 662) continue;                                   // across the road is the harbour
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
  // the streets between the blocks, with pavements
  const X1 = TOWN_XS[0], X2 = TOWN_XS[TOWN_XS.length-1], Z1 = TOWN_ZS[0], Z2 = TOWN_ZS[TOWN_ZS.length-1];
  for (const x of TOWN_XS){
    const segs = x > -38 && x < 444 ? [[Z1, 47], [683, Z2]] : [[Z1, 598], [638, Z2]];
    for (let [a,c] of segs){ if (sea){ if (a >= 598) continue; c = Math.min(c, 598); } bx(atFar(x, (a+c)/2), x, 0, (a+c)/2, STREET_W, 0.16, c-a, PAL.road); for (const dx of [-STREET_W/2-1.2, STREET_W/2+1.2]) bx(atFar(x,(a+c)/2), x+dx, 0, (a+c)/2, 2.4, 0.3, c-a, PAL.footpath); }
  }
  for (const z of TOWN_ZS){
    if (z === 598 || (sea && z > 598)) continue;
    const segs = z > 47 && z < 683 ? [[X1, -38], [444, X2]] : [[X1, X2]];
    for (const [a,c] of segs) bx(atFar((a+c)/2, z), (a+c)/2, 0, z, c-a, 0.17, STREET_W, PAL.road);
  }
  // the blocks: full detail near the campus, simpler further out
  for (const blk of townBlocks()){
    if (sea && blk.z1 > 598) continue;
    const cx = (blk.x1+blk.x2)/2, cz = (blk.z1+blk.z2)/2;
    const gap = Math.max(cx < 0 ? -cx : cx > 400 ? cx-400 : 0, cz < 100 ? 100-cz : cz > 600 ? cz-600 : 0);
    // phones get the cheap far town sooner: their WebGL memory is small, and a lost
    // context freezes the scene while the menus carry on
    if (LITE2 && gap > 420) continue;
    cityBlock(gap > 150 ? atFar(cx, cz) : at(cx, cz), blk, rnd, gap > (LITE ? 200 : 330) ? "mass" : gap > 150);
  }
  // only the nearby town casts shadows (the sun's shadow box never reaches further)
  for (const fb of chunks.values()){ const m = fb.mesh(true, true); m.geometry.computeBoundingSphere(); group.add(m); }
  for (const fb of farChunks.values()){ const m = fb.mesh(false, true); m.geometry.computeBoundingSphere(); group.add(m); }
  if (sea) buildHarbour(group);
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
function eraStatue(b, x, z, yaw=0){
  bx(b, x, 0, z, 6, 1, 6, "#C9BEA6");
  bx(b, x, 1, z, 4.2, 4.2, 4.2, "#D6CAB2");
  bx(b, x, 5.2, z, 4.8, 0.6, 4.8, "#C9BEA6");
  bx(b, x+Math.sin(yaw)*2.15, 2.4, z+Math.cos(yaw)*2.15, 3, 1.2, 0.1, PAL.brass, yaw);   // name plaque
}
// where the legends' statues stand: a composers' walk down both sides of the square,
// facing the clef, then either side of the front gate. [x, z, facing]
const STATUE_SPOTS = [[153,290,Math.PI/2],[247,290,-Math.PI/2],[153,358,Math.PI/2],[247,358,-Math.PI/2],[153,424,Math.PI/2],[247,424,-Math.PI/2],
                      [128,576,0],[272,576,0],[112,576,0],[288,576,0]];

/* ── the square: a hedge maze with a treble clef growing through it ── */
// A real maze (a seeded depth-first carve over MAZE's grid) in clipped box hedge.
// Every passage the clef runs through is opened up into gravel, and the clef itself
// is taller, darker yew studded with roses, so it reads from above inside the maze.
function mazeLayout(){
  const { nx, nz, x0, z0, cell:C } = MAZE, rnd = mulberry32(1847), open = new Set();
  const id = (i,j)=>j*nx+i, key = (p,q)=>p<q ? p+"|"+q : q+"|"+p;
  const clef = new Uint8Array(nx*nz);
  for (let j=0;j<nz;j++) for (let i=0;i<nx;i++) if (nearClef(x0+(i+0.5)*C, z0+(j+0.5)*C, 3.1)) clef[id(i,j)] = 1;
  const seen = new Uint8Array(nx*nz), stack = [[Math.floor(nx/2), nz-1]];
  seen[id(stack[0][0], stack[0][1])] = 1;
  while (stack.length){
    const [i,j] = stack[stack.length-1];
    const nb = [[1,0],[-1,0],[0,1],[0,-1]].map(([di,dj])=>[i+di,j+dj]).filter(([p,q])=>p>=0&&q>=0&&p<nx&&q<nz&&!seen[id(p,q)]);
    if (!nb.length){ stack.pop(); continue; }
    const [p,q] = nb[Math.floor(rnd()*nb.length)];
    open.add(key(id(i,j), id(p,q))); seen[id(p,q)] = 1; stack.push([p,q]);
  }
  const wall = (i,j,p,q)=>{
    const inA = i>=0&&j>=0&&i<nx&&j<nz, inB = p>=0&&q>=0&&p<nx&&q<nz;
    if (!inA || !inB){
      // the outer hedge, with a gap in the middle of each side
      const ci = Math.floor(nx/2), cj = Math.floor(nz/2);
      if ((j<0||q<0||j>=nz||q>=nz) && (i===ci)) return false;
      if ((i<0||p<0||i>=nx||p>=nx) && (j===cj)) return false;
      return true;
    }
    if (clef[id(i,j)] || clef[id(p,q)]) return false;
    return !open.has(key(id(i,j), id(p,q)));
  };
  return { wall, clef };
}
function clefParterre(b){
  const { nx, nz, x0, z0, cell:C } = MAZE, W = nx*C, D = nz*C, T = 1.1;
  const hedge = "#6F8A66", hedgeTop = "#86A07A", yew = "#34502F", yewTop = "#44623B";
  bx(b, x0+W/2, 0.3, z0+D/2, W+2, 0.14, D+2, "#D9CDB0");                      // gravel
  const { wall } = mazeLayout();
  const run = (x1, z1, x2, z2)=>{
    const horiz = z1 === z2, L = horiz ? x2-x1 : z2-z1;
    const cx = (x1+x2)/2, cz = (z1+z2)/2, lx = horiz ? L+T : T, lz = horiz ? T : L+T;
    bx(b, cx, 0.4, cz, lx, 1.7, lz, hedge); bx(b, cx, 2.1, cz, lx-0.3, 0.3, lz-0.3, hedgeTop);
  };
  // hedges along each grid line, merged into long runs
  for (let j=0;j<=nz;j++){
    let s0 = -1;
    for (let i=0;i<=nx;i++){
      const on = i < nx && wall(i, j-1, i, j);
      if (on && s0 < 0) s0 = i;
      if (!on && s0 >= 0){ run(x0+s0*C, z0+j*C, x0+i*C, z0+j*C); s0 = -1; }
    }
  }
  for (let i=0;i<=nx;i++){
    let s0 = -1;
    for (let j=0;j<=nz;j++){
      const on = j < nz && wall(i-1, j, i, j);
      if (on && s0 < 0) s0 = j;
      if (!on && s0 >= 0){ run(x0+i*C, z0+s0*C, x0+i*C, z0+j*C); s0 = -1; }
    }
  }
  // the clef: one clipped run of yew from the curl to the tail, roses along the top
  for (let i=0;i<CLEF_PTS.length-1;i++){
    const [x1,z1] = CLEF_PTS[i], [x2,z2] = CLEF_PTS[i+1], dx = x2-x1, dz = z2-z1, L = Math.hypot(dx,dz);
    if (L < 0.01) continue;
    const ry = Math.atan2(-dz, dx), mx = (x1+x2)/2, mz = (z1+z2)/2;
    bx(b, mx, 0.4, mz, L+1, 2.8, 2.7, yew, ry);
    bx(b, mx, 3.2, mz, L+0.6, 0.45, 2.2, yewTop, ry);
    if (i % 3 === 0) bx(b, mx, 3.6, mz, 0.8, 0.5, 0.8, i % 2 ? "#B8434A" : "#E2B0B6");
  }
  const [cx0, cz0] = CLEF_PTS[0];
  b.add(G.ico1, M(cx0, 1.9, cz0, 2.1, 1.9, 2.1), yew);
  b.add(G.ico1, M(CLEF_C[0] + CLEF_DOT[0]*CLEF_H, 2.1, CLEF_C[1] + CLEF_DOT[1]*CLEF_H, 3.4, 2.6, 3.4), yew);
}

/* ── the open-air stage: a raised platform facing the gate, tall parts at the back ── */
const STAGE_PIANO = { x:191.5, z:442.5, yaw:-1.264, scale:0.8 };
STAGE_PIANO.bench = [STAGE_PIANO.x + Math.sin(STAGE_PIANO.yaw)*2.72, STAGE_PIANO.z + Math.cos(STAGE_PIANO.yaw)*2.72];
const STAGE_STOOLS = [[193, 446.6], [208.5, 446.6]];
function shellDome(b, cx, cz, R, y0, N, h1, h2, tilt, colA, colB, rib){
  // half a dome open to the south: a ring of upright panels, then a ring leaning in
  const w = 2*R*Math.sin(Math.PI/(2*N)) + 0.35;
  for (let k=0;k<N;k++){
    const a = Math.PI + (k+0.5)/N*Math.PI, ry = Math.atan2(-Math.cos(a), -Math.sin(a)), c = k%2 ? colA : colB;
    bx(b, cx + Math.cos(a)*R, y0, cz + Math.sin(a)*R, w, h1, 0.5, c, ry);
    const rr = R - Math.sin(tilt)*h2/2;
    b.add(G.box, M(cx + Math.cos(a)*rr, y0 + h1 + Math.cos(tilt)*h2/2, cz + Math.sin(a)*rr, w*0.86, h2, 0.5, ry, tilt), c);
  }
  if (rib) for (let k=0;k<=N;k++){
    const a = Math.PI + k/N*Math.PI;
    bx(b, cx + Math.cos(a)*(R-0.35), y0, cz + Math.sin(a)*(R-0.35), 0.35, h1+0.2, 0.35, rib);
    const rr = R - 0.35 - Math.sin(tilt)*h2/2;
    b.add(G.box, M(cx + Math.cos(a)*rr, y0 + h1 + Math.cos(tilt)*h2/2, cz + Math.sin(a)*rr, 0.35, h2, 0.35, Math.atan2(-Math.cos(a), -Math.sin(a)), tilt), rib);
  }
}
function lyre(b, x, y, z, s, hex){
  // the emblem of music: two curving arms, a yoke, strings
  for (const sx of [-1, 1]){
    b.add(G.box, M(x + sx*0.75*s, y + 1.1*s, z, 0.32*s, 1.6*s, 0.3*s, 0, 0, -sx*0.28), hex);
    b.add(G.box, M(x + sx*0.85*s, y + 2.1*s, z, 0.3*s, 0.7*s, 0.3*s, 0, 0, sx*0.35), hex);
  }
  bx(b, x, y + 0.15*s, z, 1.3*s, 0.3*s, 0.3*s, hex);
  bx(b, x, y + 2.3*s, z, 2.1*s, 0.25*s, 0.3*s, hex);
  for (const sx of [-0.3, 0, 0.3]) bx(b, x + sx*s, y + 0.3*s, z, 0.06*s, 2.0*s, 0.08*s, hex);
}
function bandstand(b){
  const [X, Z] = BAND, W = STAGE_W, D = STAGE_D, F = BAND_FLOOR, x1 = X-W/2, x2 = X+W/2, zb = Z-D/2, zf = Z+D/2;
  const salon = TH.id === "salon", isGrand = TH.id === "grand";
  let body = salon ? "#D9CDB3" : isGrand ? "#C2A98A" : "#D9D4CA";
  let trim = salon ? "#E8DFCC" : isGrand ? "#E2D6BE" : "#ECE8DF";
  let base = salon ? "#B9AD94" : isGrand ? "#8E7A62" : "#B8B2A6";
  let floor = salon ? "#A9855E" : isGrand ? "#7A5A3E" : "#9A8F80";
  if (TH.later) [body, trim, base, floor] = laterStageColours();
  // the platform: plinth, panelled front, cornice, boards, steps up the middle
  bx(b, X, 0, Z, W+1, 0.4, D+1, base);
  bx(b, X, 0.4, Z, W, F-0.7, D, body);
  bx(b, X, F-0.3, Z, W+0.8, 0.3, D+0.8, trim);
  bx(b, X, F, Z, W-0.4, 0.06, D-0.4, floor);
  for (let x=x1+1.6; x<x2-0.5; x+=1.6) bx(b, x, F+0.06, Z, 0.08, 0.02, D-0.6, "#5A4030");
  for (const sx of [-1, 1]) for (let k=0;k<3;k++) bx(b, X + sx*(5 + k*3.2), 0.7, zf+0.04, 2.4, F-1.3, 0.1, base);
  bx(b, X, 0, zf+0.5, 7, F*2/3, 1, trim); bx(b, X, 0, zf+1.5, 7, F/3, 1, trim);
  // a piano lives on stage left, and two chairs for the cellist or harpist
  grand(b, STAGE_PIANO.x, STAGE_PIANO.z, STAGE_PIANO.yaw, STAGE_PIANO.scale, F);
  for (const [sx,sz] of STAGE_STOOLS){ bx(b, sx, F, sz-0.6, 1.4, 1.5, 1.4, "#5A3A28"); bx(b, sx, F+1.5, sz-1.3, 1.4, 1.6, 0.25, "#5A3A28"); }
  // front rail either side of the steps
  const railC = salon ? "#F1EBDF" : isGrand ? "#2F4A3E" : TH.id === "deco" ? CHROME : TH.id === "cloud" ? GLOW : "#9A958C";
  for (const [ra, rb2] of [[x1+0.6, X-4], [X+4, x2-0.6]]){
    bx(b, (ra+rb2)/2, F+1.05, zf-0.45, rb2-ra, 0.25, 0.4, salon ? trim : railC);
    const step = salon ? 1.1 : 1.4;
    for (let x=ra; x<=rb2+0.01; x+=step){
      if (salon) b.add(G.cyl, M(x, F+0.55, zf-0.45, 0.42, 1.0, 0.42), railC);
      else bx(b, x, F, zf-0.45, 0.14, 1.1, 0.14, railC);
    }
    for (const px of [ra, rb2]){
      bx(b, px, F, zf-0.45, 0.9, 1.5, 0.9, salon ? trim : railC);
      if (salon) urn(b, px, F+1.5, zf-0.45, 0.7, "#E6DCC6"); else b.add(G.ico, M(px, F+1.75, zf-0.45, 0.6, 0.6, 0.6), PAL.brass);
    }
  }
  if (salon){
    // 1830s: a garden temple of music. Six columns carry an entablature and a pediment
    // with a gilt lyre; a niched wall behind makes the backdrop
    bx(b, X, F, zb+0.4, W-1, 7.6, 0.7, "#E2D6BE");
    for (const sx of [-1, 1]){ bx(b, X + sx*7.5, F+1.6, zb+0.8, 3, 4.6, 0.12, "#C9BC9F"); urn(b, X + sx*7.5, F+1.7, zb+1.2, 0.9, "#E6DCC6"); }
    for (let k=0;k<6;k++){
      const x = x1 + 1.6 + k*(W-3.2)/5, z = zb+2;
      bx(b, x, F, z, 1.9, 0.5, 1.9, trim);
      b.add(G.cyl, M(x, F+0.5+3.4, z, 1.35, 6.8, 1.35), "#F1EBDF");
      bx(b, x, F+7.3, z, 2.1, 0.45, 2.1, trim);
    }
    bx(b, X, F+7.75, zb+1.6, W+0.4, 1.2, 3.6, "#EEE6D4");
    bx(b, X, F+8.95, zb+1.6, W+1.4, 0.4, 4.2, trim);
    const pr = 3.6, half = W/2 + 0.7, ang = Math.atan2(pr, half), len = Math.hypot(half, pr);
    for (let k=0;k<6;k++){ const t = (k+0.5)/6; bx(b, X, F+9.35 + t*pr*0.95 - pr*0.95/12, zb+1.5, 2*half*(1-t), pr*0.95/6, 3.4, "#EEE6D4"); }
    for (const sx of [-1, 1]) b.add(G.box, M(X + sx*half/2, F+9.35 + pr/2, zb+1.5, len, 0.5, 4.2, 0, 0, -sx*ang), trim);
    lyre(b, X, F+9.6, zb+3.25, 1.05, PAL.brass);
    urn(b, X, F+9.35+pr, zb+1.5, 0.8, "#E6DCC6");
    for (const sx of [-1, 1]) topiary(b, X + sx*(W/2+3), zf+1.5, 0.8);
  } else if (isGrand){
    // 1890s: a concert pavilion. A gilded acoustic shell, gas footlights, pennants
    shellDome(b, X, zf-3, D-3, F, 12, 6.2, 5.2, 0.6, "#F1E7D0", "#E7D9BC", "#C9A24A");
    for (let k=0;k<=24;k++){ const a = Math.PI + k/24*Math.PI, R = D-3 - Math.sin(0.6)*5.2; bx(b, X + Math.cos(a)*R, F+6.2+Math.cos(0.6)*5.2, zf-3 + Math.sin(a)*R, 0.9, 0.5, 0.9, "#C9A24A"); }
    lyre(b, X, F+11.6, zb+0.6, 1.25, PAL.brass);
    for (const sx of [-1, 1]){
      const px = X + sx*(D-3)*0.75, pz = zf-3 - (D-3)*0.6;
      bx(b, px, F+10, pz, 0.25, 5, 0.25, "#2F4A3E");
      bx(b, px + sx*1.2, F+13.8, pz, 2.4, 1.1, 0.1, "#9E2B25");
      gasLamp(b, X + sx*(W/2+1.6), zf+1.6, 7, false);
    }
  } else if (TH.later) laterStage(b, X, Z, W, D, F, zb, zf);
  else {
    // a plain concrete band shell
    shellDome(b, X, zf-3, D-3, F, 10, 6, 5, 0.55, "#F2EFE8", "#E8E4DB", null);
  }
}