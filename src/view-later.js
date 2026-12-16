/* ══════════════════════════════════════════════════════════
   LATER ERAS — the 1930s, the 1970s, the 2020s and the clouds.
   Same layout as every site; these add each era's palette, town,
   street, grounds, showpiece building, stage and traffic.
   TH.later marks them; TH.town builds a town round the site;
   TH.cloud lifts the whole campus into the sky.
══════════════════════════════════════════════════════════ */
Object.assign(THEMES, {
  deco: {
    id:"deco", later:true, town:true, books:true, hats:{ crown:0.55 }, sky:"#C8C3AC", hemi:["#FBF4E4","#6E6A58",0.58], sun:["#FFF0D8",0.76],
    pal:{ ground:"#A2AC88", lawn:"#AEBB90", path:"#E9DFC8", paving:"#E2D8C4", hedge:"#5E7A58", hedgeTop:"#759272",
          wall:"#F2E7D0", wallCap:"#4E6A6A", floorA:"#C9A97E", floorB:"#BF9E73", plank:"#A88660",
          road:"#5E5A56", kerb:"#D2C8B4", footpath:"#D8CDB8", line:"#E8E0CC", pianoBlack:"#141218", bench:"#3A2A22" },
    shirts:["#2E3A4E","#6B2A2E","#C9B48E","#3A4E3A","#7A5A8A","#E8E0CC","#8A4A2E","#2E4A5A","#B0603A","#3A3A40"],
    pants:["#2A2A2E","#3A3530","#4A4A50","#2E3240","#5A5048"],
    rug:["#1E3A4A","#8E2520","#C9A24A","#2E4A3E"],
    // warm sandstone, buff and pink faience a step darker than the campus's cream,
    // capped in terracotta, slate-blue, gilt and teal
    facades:["#E0C29A","#D6AE86","#E4CCA6","#CC9C7C","#DDB896","#D2B08E","#E2BCA4","#D8C2A0"],
    roofs:["#A85A3E","#4E6280","#C9A24A","#3E5A5E","#8E4A38","#5A6E8C"],
    cars:["#1E1E22","#2E3A4E","#5A2A2A","#2E4A3A","#C9B48E","#3A3A40","#7A2E2A"],
    seat:["#8E2520","#C9A24A"],
  },
  concrete: {
    id:"concrete", later:true, town:true, books:true, sky:"#B6B9B2", hemi:["#F2F2EE","#6A6E64",0.6], sun:["#FFF2DE",0.72],
    pal:{ ground:"#98A282", lawn:"#A3AE88", path:"#CFCBC2", paving:"#BDB8AE", hedge:"#5E7A5A", hedgeTop:"#6E8A68",
          wall:"#D2CDC3", wallCap:"#8A8478", floorA:"#D6B07A", floorB:"#CFA770", plank:"#B8915E",
          road:"#55585A", kerb:"#B8B2A6", footpath:"#C2BDB2", line:"#E8E2D0" },
    shirts:["#C9962E","#C8642E","#7A4A2A","#7A8A3A","#2E6E6E","#7A2E3A","#E8DCC0","#3E5A86","#6A3E7A","#A8603A"],
    pants:["#3E5A86","#2E3E5E","#6B4A2E","#4A4A40","#7A6A4A","#5A3A2A"],
    rug:["#C8642E","#C9962E","#7A8A3A","#6A3E7A"],
    // warm buff concrete and brown brick rather than cold grey, so the campus's pale
    // slabs and green lawn read clearly against the town
    facades:["#C4B49C","#BBA88E","#CDBFA6","#A8705A","#B88468","#C2B4A0","#B2A08A"],
    roofs:["#C8642E","#C9962E","#7A8A3A","#3E5A86","#8A4A2E"],
    cars:["#C9962E","#C8642E","#7A8A3A","#5A3A2A","#E8DCC0","#3E5A86","#8E2520","#2E6E6E"],
    seat:["#C8642E","#C8642E"],
  },
  harbour: {
    id:"harbour", later:true, town:true, sea:true, sky:"#B4C9CF", hemi:["#F4F8FF","#6A7A70",0.58], sun:["#FFF6E8",0.76],
    pal:{ ground:"#9DB088", lawn:"#AEC39A", path:"#E6E0D2", paving:"#C9B08C", hedge:"#6E8F74", hedgeTop:"#86A68A",
          wall:"#F2EEE6", wallCap:"#5A6670", floorA:"#D8C29C", floorB:"#D0B890", plank:"#C2A67C", road:"#64666A" },
    // slate-blue glass beside sandstone and terracotta-tiled warehouses
    facades:["#7E98B0","#94AEC2","#6E88A2","#D2B48C","#C98E6A","#B8785A","#DABE98"],
    roofs:["#5A6A86","#A0553A","#B88A5A","#4E5E78","#C27048"],
    seat:["#2E5A6E","#2E5A6E"],
  },
  cloud: {
    id:"cloud", later:true, cloud:true, sky:"#C4CFE8", hemi:["#FFFFFF","#9AA2C0",0.6], sun:["#FFF6EC",0.7],
    pal:{ ground:"#D2DAF0", lawn:"#A9C79C", path:"#F6F3EC", paving:"#ECE8F4", hedge:"#8EB89A", hedgeTop:"#A6CCAE",
          wall:"#F7F5FB", wallCap:"#B8B0D8", floorA:"#ECE4F2", floorB:"#E4DCEE", plank:"#D8CEE6",
          road:"#D6DAEC", kerb:"#BFE6FF", footpath:"#E8ECF6", line:"#9FD8FF", hedgeTop2:"#C8E6CE" },
    shirts:["#F2F0F8","#B8C8F0","#F0C8D8","#C8E8D8","#F0E0B0","#D0C0F0","#A8D8F0","#FFFFFF","#E8B8C8"],
    pants:["#8890B0","#6A7090","#B0B8D0","#5A6080","#9A88B8"],
    rug:["#B8B0D8","#A8D8F0","#F0C8D8","#C8E8D8"],
    cars:["#FFFFFF","#F0C8D8","#B8C8F0","#C8E8D8","#F0E0B0","#D0C0F0"],
    seat:["#B8B0D8","#E8E0F8"],
  },
});
const GLOW = "#BFE6FF", CHROME = "#C9CDD2", GILT = "#C9A24A";

/* ── the town: buildings for each later era ── */
function laterHeight(rnd, h){
  const id = TH.id;
  if (id === "deco") return h*1.5 + (rnd() < 0.12 ? 26 + rnd()*30 : 0);
  if (id === "concrete") return h*1.3 + (rnd() < 0.14 ? 24 + rnd()*26 : 0);
  return h*1.5 + (rnd() < 0.22 ? 28 + rnd()*46 : 0);
}
function laterBuilding(b, x, z, w, d, h0, facing, rnd, lod){
  const [fx,fz] = facing, along = fx === 0, sx = along ? w : d, sz = along ? d : w;
  const face = pick2(rnd, TH.facades), acc = pick2(rnd, TH.roofs), H = laterHeight(rnd, h0);
  const fx0 = x + fx*(sx/2+0.05), fz0 = z + fz*(sz/2+0.05);
  const strip = (y, h, wide, off=0, hex="#3E4650")=>bx(b, fx0 + (along?off:0), y, fz0 + (along?0:off), along?wide:0.2, h, along?0.2:wide, hex);
  if (TH.id === "deco"){
    // stepped setbacks, tall window strips between piers, a coloured band at the top
    bx(b, x, 0, z, sx, H, sz, face);
    bx(b, x, H-2.2, z, sx+0.3, 1.4, sz+0.3, acc);
    if (lod) strip(2.4, H-5, w-2);
    else { const n = Math.max(2, Math.floor(w/3.4)); for (let i=0;i<n;i++) strip(2.4, H-5, 1.4, -w/2 + w*(i+0.5)/n); strip(0, 3.4, 2.6, 0, "#2A2622"); }
    if (H > 30){
      bx(b, x, H, z, sx*0.72, H*0.22, sz*0.72, face);
      bx(b, x, H*1.22, z, sx*0.42, H*0.14, sz*0.42, face);
      if (H > 50) b.add(G.cone4, M(x, H*1.36+5, z, 3, 10, 3, Math.PI/4), GILT);
    } else bx(b, x, H, z, sx*0.5, 2.4, sz*0.5, face);
  } else if (TH.id === "concrete"){
    // board-marked slabs with ribbon windows and a deep roof slab
    bx(b, x, 0, z, sx, H, sz, face);
    bx(b, x, H, z, sx+1.4, 1.2, sz+1.4, "#A8A398");
    if (lod) strip(2.6, H-4, w-2);
    else {
      for (let y=3; y<H-2; y+=3.8) strip(y, 1.8, w-1.6);
      if (H > 30) for (let y=4.6; y<H-2; y+=7.6) strip(y-0.6, 0.5, w+0.8, 0, acc);   // balcony fronts
      bx(b, x, H+1.2, z, sx*0.3, 3, sz*0.3, "#9A958A");                              // lift motor room
    }
  } else {
    // glass towers; now and then an old brick warehouse turned into flats
    if (H < 26 && rnd() < 0.4){
      const brick = pick2(rnd, ["#A4503C","#8E4A36","#B06A4E"]);
      bx(b, x, 0, z, sx, h0, sz, brick);
      if (!lod) for (let y=2.6; y<h0-2; y+=4) strip(y, 2.2, w-2, 0, "#2E3A40");
      for (let k=0; k<3; k++) b.add(G.box, M(x + (along ? (k-1)*w/3 : 0), h0+1.4, z + (along ? 0 : (k-1)*w/3), along?w/3:sx, 0.6, along?sz:w/3, 0, along?0.5:0, along?0:0.5), "#5A5E62");
      return;
    }
    bx(b, x, 0, z, sx, H, sz, face);
    const lines = lod ? 2 : Math.min(8, Math.floor(H/7));
    for (let i=1;i<=lines;i++) bx(b, x, H*i/(lines+1), z, sx+0.2, 0.4, sz+0.2, "#E8EEF0");
    bx(b, x, H, z, sx-1, 1.6, sz-1, acc);
    if (!lod) bx(b, x, 0, z, sx+0.4, 4, sz+0.4, "#D8D2C4");
  }
}
function laterMass(b, x, zz, sx, sz, h, rnd, facing){
  const H = laterHeight(rnd, h), face = pick2(rnd, TH.facades);
  bx(b, x, 0, zz, sx, H, sz, face);
  const [fx,fz] = facing, along = fx === 0;
  bx(b, x + fx*(sx/2+0.05), 2.4, zz + fz*(sz/2+0.05), along?sx-1.6:0.2, H-4.4, along?0.2:sz-1.6, TH.id === "harbour" ? "#E8EEF0" : "#8A8074");
  if (TH.id === "deco" && H > 30) bx(b, x, H, zz, sx*0.6, H*0.25, sz*0.6, face);
}
function laterLandmarks(){
  if (TH.id === "deco") return { "3,3":"cinema", "6,3":"skyscraper", "8,6":"park", "1,6":"station", "9,3":"market", "4,11":"park", "7,10":"skyscraper", "10,1":"skyscraper" };
  if (TH.id === "concrete") return { "3,3":"carpark", "6,3":"estate", "8,6":"park", "1,6":"estate", "9,3":"market", "4,11":"park", "7,10":"estate", "10,2":"carpark" };
  return { "3,3":"skyscraper", "6,3":"park", "8,6":"skyscraper", "1,6":"market", "9,3":"skyscraper", "5,1":"skyscraper", "10,5":"park" };
}
function laterLandmark(b, kind, blk, rnd){
  const cx = (blk.x1+blk.x2)/2, cz = (blk.z1+blk.z2)/2, W = blk.x2-blk.x1, D = blk.z2-blk.z1;
  if (kind === "cinema"){
    // a picture palace: stepped front, a tall sign blade and a lit canopy
    bx(b, cx, 0, cz, W-16, 22, D-24, "#EFE3C8");
    bx(b, cx, 22, cz, W-30, 6, D-40, "#E8D3B0");
    bx(b, cx, 0, blk.z2-14, 46, 30, 8, "#F2E9D6");
    for (let k=-2;k<=2;k++) bx(b, cx+k*8, 3, blk.z2-9.9, 1.6, 26, 0.4, "#C9A24A");
    bx(b, cx, 30, blk.z2-14, 30, 4, 6, "#F2E9D6"); bx(b, cx, 34, blk.z2-14, 14, 4, 4, "#F2E9D6");
    bx(b, cx-18, 12, blk.z2-8.6, 2, 30, 4, "#8E2520");                                      // the sign blade
    for (let y=14; y<40; y+=4.2) bx(b, cx-18, y, blk.z2-6.5, 2.2, 2.6, 0.3, "#FFE9A8");
    bx(b, cx, 7, blk.z2-6, 40, 1.4, 7, "#26262C"); bx(b, cx, 8.4, blk.z2-3, 38, 2, 0.4, "#FFE9A8");   // canopy and lights
  } else if (kind === "skyscraper"){
    const H = TH.id === "deco" ? 96 : 120;
    if (TH.id === "deco"){
      // a stepped tower with a sunburst crown and a needle
      bx(b, cx, 0, cz, W-30, 30, D-30, "#E8DCC4");
      bx(b, cx, 30, cz, W-50, H*0.45, D-50, "#EFE3C8");
      for (let k=-3;k<=3;k++) bx(b, cx+k*((W-50)/7), 32, cz+(D-50)/2+0.1, 1.2, H*0.43, 0.3, "#3E4650");
      bx(b, cx, 30+H*0.45, cz, W-66, H*0.25, D-66, "#F2E9D6");
      for (let k=0;k<5;k++) bx(b, cx, 30+H*0.7+k*3.4, cz, (W-70)*(1-k*0.18), 3.4, (D-70)*(1-k*0.18), k%2 ? GILT : "#F2E9D6");
      b.add(G.cone4, M(cx, 30+H*0.7+17+12, cz, 3, 24, 3, Math.PI/4), CHROME);
    } else {
      // two glass towers on a stone podium
      bx(b, cx, 0, cz, W-20, 10, D-20, "#D8D2C4");
      for (const [dx,dz,h] of [[-18,-10,H],[20,12,H*0.75]]){
        bx(b, cx+dx, 10, cz+dz, 30, h, 30, "#8FA8B4");
        for (let y=18; y<h; y+=12) bx(b, cx+dx, 10+y, cz+dz, 30.3, 0.5, 30.3, "#E8EEF0");
        bx(b, cx+dx, 10+h, cz+dz, 24, 3, 24, "#5A6670");
      }
    }
    for (let k=0;k<6;k++) tree(b, { x:blk.x1+6+rnd()*(W-12), y: rnd()<0.5 ? blk.z1+5+rnd()*4 : blk.z2-5-rnd()*4, r:3.4+rnd()*1.4, v:rnd(), k:0.3 }, false);
  } else if (kind === "carpark"){
    // a multi-storey car park: open decks on stubby columns
    const w = W-16, d = D-20;
    for (let k=0;k<5;k++){
      bx(b, cx, k*4.6, cz, w, 0.9, d, "#B8B2A6");
      if (k) for (let x=cx-w/2+3; x<cx+w/2; x+=12) for (const z of [cz-d/2+2, cz, cz+d/2-2]) bx(b, x, (k-1)*4.6+0.9, z, 1.4, 3.7, 1.4, "#A8A398");
      bx(b, cx, k*4.6+0.9, cz+d/2, w, 1.2, 0.4, "#A8A398");
    }
    for (let i=0;i<14;i++) bx(b, cx-w/2+6+rnd()*(w-12), 4.6*(1+Math.floor(rnd()*4))+0.9, cz-d/2+6+rnd()*(d-12), 4.2, 1.6, 2.2, pick2(rnd, TH.cars));
    bx(b, cx+w/2-6, 18.4, cz-d/2+6, 8, 5, 8, "#9A958A");
  } else if (kind === "estate"){
    // tower blocks on a lawn, with balconies in stripes
    for (const [dx,dz] of [[-22,-14],[24,16]]){
      const h = 56 + rnd()*20;
      bx(b, cx+dx, 0, cz+dz, 26, h, 18, "#BDB8AE");
      for (let y=3; y<h-2; y+=3.6){ bx(b, cx+dx, y, cz+dz+9.1, 24, 1.6, 0.3, "#3E4650"); bx(b, cx+dx, y-0.9, cz+dz+9.6, 24.5, 0.9, 1, pick2(rnd, ["#C8642E","#C9962E","#D2CDC2"])); }
      bx(b, cx+dx, h, cz+dz, 10, 4, 8, "#A8A398");
    }
    for (let k=0;k<5;k++) tree(b, { x:blk.x1+8+rnd()*(W-16), y:blk.z1+8+rnd()*(D-16), r:3.6+rnd()*1.4, v:rnd(), k:0.2 }, false);
  }
}

/* ── the waterfront (2020s): across the road is the harbour ── */
function buildHarbour(group){
  const b = new Batch(), deck = "#B88A5A", rnd = mulberry32(2020);
  bx(b, 200, 0.03, 1080, 3200, 0.05, 860, "#6E9CAA");                         // the water
  for (let i=0;i<220;i++){ const x = -900+rnd()*2200, z = 670+rnd()*600; bx(b, x, 0.09, z, 4+rnd()*8, 0.02, 0.4, "#9CC2CC"); }   // glints
  bx(b, 200, 0, 651, 3200, 0.7, 7, deck);                                      // boardwalk
  bx(b, 200, -1, 655, 3200, 1.7, 1, "#8A8478");                                // sea wall
  for (let x=-700; x<1100; x+=3) bx(b, x, 0.7, 654.2, 0.15, 1.6, 0.15, "#5A6670");
  bx(b, 200, 2.3, 654.2, 3200, 0.15, 0.25, "#C9CDD2");
  for (let x=-640; x<1060; x+=36) if (Math.abs(x-200) > 80) tree(b, { x, y:648.5, r:3.2, v:(x*0.37)%1, k:0.1 }, false);
  // wharves with boats tied up
  for (const x of [-420, -220, 520, 760]){
    bx(b, x, 0, 700, 10, 0.8, 90, deck);
    for (let z=660; z<745; z+=10) for (const dx of [-5, 5]) b.add(G.cyl, M(x+dx, 0.5, z, 0.9, 2.2, 0.9), "#6B5038");
    for (const [dx,z] of [[-12,690],[12,718],[-12,730]]){
      const hull = pick2(rnd, ["#FFFFFF","#E8E4DA","#2E4A5A","#8E2520"]), L = 14+rnd()*8;
      bx(b, x+dx, 0.1, z, 5, 1.8, L, hull); bx(b, x+dx, 1.9, z, 5.4, 0.3, L+0.4, "#B88A5A");
      if (rnd() < 0.5){ bx(b, x+dx, 2.2, z+2, 0.3, 16, 0.3, "#E8E4DA"); b.add(G.box, M(x+dx, 9, z-1, 0.1, 12, 6, 0, 0, 0), "#F6F4EE"); }
      else bx(b, x+dx, 2.2, z-1, 4, 2.6, L*0.45, "#F2F0EA");
    }
  }
  // the ferry, waiting at its wharf
  bx(b, 640, 0.1, 690, 12, 3, 40, "#F2F0EA"); bx(b, 640, 3.1, 692, 11, 4, 28, "#2E5A6E"); bx(b, 640, 3.1, 692, 11.2, 1.6, 28.2, "#3E4650");
  bx(b, 640, 7.1, 692, 9, 0.6, 22, "#F2F0EA"); bx(b, 640, 7.7, 698, 2, 4, 2, "#E2B23A");
  // the concert hall on the water: a glass hall under a folded timber roof
  const hx = 200, hz = 770;
  bx(b, hx, 0, hz, 160, 1.4, 110, "#D8D2C4");
  bx(b, hx, 0, 700, 16, 1.2, 40, "#D8D2C4");                                    // the bridge out to it
  for (const dx of [-7.6, 7.6]) bx(b, hx+dx, 1.2, 700, 0.3, 1.4, 40, "#C9CDD2");
  bx(b, hx, 1.4, hz, 120, 12, 70, "#8FB0BC");
  for (let x=hx-58; x<=hx+58; x+=6) bx(b, x, 1.4, hz+35.1, 0.4, 12, 0.3, "#E8EEF0");
  for (let k=0;k<9;k++){
    const x = hx-64+k*16, tilt = k%2 ? 0.24 : -0.24;
    b.add(G.box, M(x, 16.5, hz, 16.6, 0.9, 82, 0, 0, tilt), k%2 ? "#C9A27A" : "#B88A5A");
  }
  bx(b, hx, 1.4, hz+40, 60, 0.4, 10, "#C9B08C");                                // terrace
  for (let x=hx-26; x<=hx+26; x+=13){ b.add(G.cyl, M(x, 2.4, hz+41, 3, 0.2, 3), "#FFFFFF"); b.add(G.cyl, M(x, 4.6, hz+41, 0.2, 4.4, 0.2), "#5A6670"); b.add(G.cone8, M(x, 7.2, hz+41, 6, 1.2, 6), "#F2F0EA"); }
  const m = b.mesh(false, true); m.geometry.computeBoundingSphere(); group.add(m);
}

/* ── the clouds: the campus on an island in the sky ── */
function cloudPuff(b, x, y, z, s, rnd){
  for (let k=0;k<4;k++) b.add(G.ico1, M(x + (k-1.5)*s*0.9, y + (k%2)*s*0.25, z + (rnd()-0.5)*s, s*(0.9+rnd()*0.5), s*(0.55+rnd()*0.3), s*(0.8+rnd()*0.4)), k%2 ? "#FFFFFF" : "#F1F3FA");
}
function skyIsland(b, x, y, z, r, rnd, pods){
  b.add(G.cone6, M(x, y - r*0.9, z, r*2, r*1.8, r*2, rnd()*3, Math.PI), "#A8968A");
  b.add(G.cyl6, M(x, y - 0.6, z, r*2.05, 1.4, r*2.05, rnd()*3), "#9A8A7E");
  b.add(G.cyl6, M(x, y + 0.2, z, r*2.1, 0.6, r*2.1, rnd()*3), PAL.lawn);
  if (pods){
    // a practice pod: a white dome with a glowing ring of window
    b.add(G.cyl, M(x, y+0.5+1.6, z, 9, 3.2, 9), "#FFFFFF");
    b.add(G.ico1, M(x, y+3.6, z, 4.6, 3.2, 4.6), "#F6F4FB");
    b.add(G.cyl, M(x, y+2.6, z, 9.3, 0.8, 9.3), GLOW);
  }
  const n = Math.floor(r/6);
  for (let k=0;k<n;k++){
    // trees sit on the island's top, not the ground far below
    const a = rnd()*6.28, d = r*(0.45+rnd()*0.4), tx = x+Math.cos(a)*d, tz = z+Math.sin(a)*d, s = 2.6+rnd()*1.6;
    bx(b, tx, y+0.5, tz, s*0.2, s*0.9, s*0.2, "#6B5038");
    b.add(G.ico, M(tx, y+0.5+s*1.55, tz, s*2.1, s*1.9, s*2.1, a), pick2(rnd, ["#9CC8A0","#F0C8D8","#B8D6A8"]));
  }
}
function buildCloudWorld(group){
  const b = new Batch(), rnd = mulberry32(777);
  // the island under the campus and the road: earth tiers narrowing downward
  for (let i=0;i<6;i++){
    bx(b, 200, -(i+1)*8, 346, 396-i*56, 8, 506-i*64, i%2 ? "#9A8A7E" : "#A8968A");
  }
  b.add(G.cone4, M(200, -48-60, 346, 120, 120, 150, Math.PI/4, Math.PI), "#8E7E72");
  bx(b, 200, -0.6, 346, 398, 0.62, 508, PAL.lawn);
  for (const [x,z,lx,lz] of [[200,91,398,0.6],[200,601,398,0.6],[0.5,346,0.6,508],[399.5,346,0.6,508]]) bx(b, x, -0.3, z, lx, 0.5, lz, GLOW);
  // the skyway: the road becomes a bridge of light, lit along both edges
  bx(b, 200, -1.6, 618, 3200, 1.4, 52, "#C9CEE2");
  for (const z of [597.4, 638.6]) bx(b, 200, 0.2, z, 3200, 0.5, 0.5, GLOW);
  for (let x=-1200; x<1600; x+=60) if (Math.abs(x-200) > 210){ b.add(G.cone6, M(x, -16, 618, 10, 26, 10, 0, Math.PI), "#B8BCD4"); }
  // a strip of island across the skyway, with practice pods
  for (const [x0,x1] of [[-180,170],[230,600]]){
    const cx = (x0+x1)/2, w = x1-x0;
    bx(b, cx, -10, 675, w, 10, 50, "#A8968A"); bx(b, cx, -0.4, 675, w+2, 0.5, 52, PAL.lawn);
    bx(b, cx, -0.2, 649.5, w, 0.4, 3, PAL.footpath);
    for (let x=x0+20; x<x1-10; x+=46){
      b.add(G.cyl, M(x, 1.6, 676, 12, 3.2, 12), "#FFFFFF"); b.add(G.ico1, M(x, 3.2, 676, 6, 4.4, 6), "#F6F4FB"); b.add(G.cyl, M(x, 2.4, 676, 12.3, 0.9, 12.3), GLOW);
      tree(b, { x:x+18, y:668+rnd()*16, r:3.4, v:rnd(), k:0.2 }, false);
    }
  }
  // islands drifting all around, some joined to the campus by walkways of light
  const isles = [];
  for (let i=0;i<46;i++){
    const a = rnd()*Math.PI*2, d = 330 + rnd()*700, x = 200 + Math.cos(a)*d*1.15, z = 350 + Math.sin(a)*d;
    if (z > 560 && z < 720 && Math.abs(x-200) < 900) continue;
    isles.push([x, -8 + rnd()*46, z, 14 + rnd()*26]);
  }
  for (const [x,y,z,r] of isles) skyIsland(b, x, y, z, r, rnd, rnd() < 0.6);
  const near = isles.slice().sort((p,q)=>Math.hypot(p[0]-200,p[2]-346)-Math.hypot(q[0]-200,q[2]-346)).slice(0, 6);
  for (const [x,y,z] of near){
    const ex = clamp(x, 6, 394), ez = clamp(z, 96, 596), dx = x-ex, dz = z-ez, len = Math.hypot(dx, dz), dy = y;
    b.add(G.box, M((x+ex)/2, dy/2, (z+ez)/2, 2.4, 0.4, len, Math.atan2(dx, dz), -Math.atan2(dy, len)), GLOW);
  }
  // clouds below and far off
  for (let i=0;i<90;i++){
    const a = rnd()*Math.PI*2, d = 120 + rnd()*1100;
    cloudPuff(b, 200 + Math.cos(a)*d*1.2, -40 - rnd()*60, 350 + Math.sin(a)*d, 14 + rnd()*22, rnd);
  }
  for (let i=0;i<24;i++){ const a = rnd()*Math.PI*2, d = 600 + rnd()*700; cloudPuff(b, 200 + Math.cos(a)*d, 30 + rnd()*70, 350 + Math.sin(a)*d, 18 + rnd()*20, rnd); }
  const m = b.mesh(false, true); m.geometry.computeBoundingSphere(); group.add(m);
}

/* ── the street ── */
function laterStreet(b){
  const id = TH.id;
  if (id !== "cloud"){
    for (let x=-1400; x<1800; x+=13) if (Math.abs(x-200) > 14) bx(b, x, 0.18, 618, 7, 0.03, 0.7, PAL.line);
    for (let i=0;i<7;i++) bx(b, 200, 0.18, 601.5+i*5.3, 14, 0.03, 2.6, PAL.line);
  }
  if (id === "deco") for (const z of [625.5, 627.5, 631.5, 633.5]) bx(b, 200, 0.2, z, 3200, 0.05, 0.25, "#4A4844");
  for (let x=-600; x<1000; x+=46){
    if (Math.abs(x-200) < 20) continue;
    if (id === "deco"){
      // fluted post, a stepped collar, a frosted globe
      bx(b, x, 0.35, 588.5, 0.7, 1.4, 0.7, "#26262C"); bx(b, x, 1.7, 588.5, 0.4, 8.5, 0.4, "#26262C");
      bx(b, x, 10.2, 588.5, 1.0, 0.5, 1.0, GILT);
      b.add(G.ico1, M(x, 11.6, 588.5, 1.3, 1.3, 1.3), "#FFF2C8");
    } else if (id === "concrete"){
      bx(b, x, 0.35, 588.5, 0.6, 13, 0.6, "#A8A398");
      bx(b, x, 13.3, 590.5, 0.5, 0.5, 4.5, "#A8A398");
      bx(b, x, 12.8, 592.4, 1.2, 0.5, 2.2, "#FFB866");                         // sodium orange
    } else if (id === "harbour"){
      bx(b, x, 0.35, 588.5, 0.35, 10, 0.35, "#5A6670");
      bx(b, x, 10.3, 589.8, 0.6, 0.3, 3.2, "#5A6670"); bx(b, x, 10.1, 590.8, 0.5, 0.2, 1.2, "#F6F4EE");
      if ((x/46|0) % 2) tree(b, { x: x+23, y:592, r:3, v:0.4, k:0.1 }, false);
    } else {
      // floating orbs over the skyway
      b.add(G.ico1, M(x, 9 + Math.sin(x)*1.2, 592, 1.4, 1.4, 1.4), "#FFF6D8");
      b.add(G.cyl, M(x, 9 + Math.sin(x)*1.2, 592, 3.2, 0.2, 3.2), GLOW);
    }
  }
}

/* ── the campus grounds ── */
function laterBoundary(b, x, z, lx, lz){
  const along = lx > lz, n = along ? lx : lz, id = TH.id;
  if (id === "deco"){
    // a cream rendered wall with a chrome rail and stepped piers
    bx(b, x, 0, z, along?lx:1.4, 2.4, along?1.4:lz, "#EFE3C8");
    bx(b, x, 2.4, z, along?lx:1.6, 0.35, along?1.6:lz, "#26262C");
    for (const y of [3.2, 4.4]) bx(b, x, y, z, along?lx:0.25, 0.22, along?0.25:lz, CHROME);
    for (let t=-n/2; t<=n/2; t+=24){ const px = x+(along?t:0), pz = z+(along?0:t); bx(b, px, 0, pz, 2.6, 5, 2.6, "#E8D3B0"); bx(b, px, 5, pz, 1.8, 1.2, 1.8, "#E8D3B0"); bx(b, px, 6.2, pz, 1.0, 0.8, 1.0, GILT); }
    for (let t=-n/2; t<n/2; t+=2) bx(b, x+(along?t:0), 2.75, z+(along?0:t), 0.15, 1.9, 0.15, CHROME);
  } else if (id === "concrete"){
    // a board-marked concrete wall in panels
    bx(b, x, 0, z, along?lx:1.6, 3.4, along?1.6:lz, "#BDB8AE");
    for (let t=-n/2; t<n/2; t+=6) bx(b, x+(along?t:0), 0, z+(along?0:t), along?0.3:1.8, 3.5, along?1.8:0.3, "#A8A398");
    bx(b, x, 3.4, z, along?lx:2.2, 0.5, along?2.2:lz, "#C9C4BA");
  } else if (id === "harbour"){
    // timber planters behind a glass balustrade
    bx(b, x, 0, z, along?lx:2.6, 1.3, along?2.6:lz, "#B88A5A");
    bx(b, x, 1.3, z, along?lx-0.4:2.2, 0.3, along?2.2:lz-0.4, "#6E8F74");
    for (let t=-n/2+2; t<n/2-1; t+=7) b.add(G.ico, M(x+(along?t:0), 2.4, z+(along?0:t), 3, 2.4, 3, t), "#7E9E80");
    bx(b, x, 1.3, z+(along?1.4:0), along?lx:0.15, 2.4, along?0.15:lz, "#BFD8E0");
  } else {
    // the island's edge: a rail of light on silver posts
    for (let t=-n/2; t<=n/2; t+=5) bx(b, x+(along?t:0), 0, z+(along?0:t), 0.25, 2.4, 0.25, CHROME);
    bx(b, x, 2.4, z, along?lx:0.5, 0.4, along?0.5:lz, GLOW);
  }
}
function laterGrounds(b){
  bx(b, 200, 0, 346, 384, 0.12, 492, PAL.lawn);
  laterBoundary(b, 200, 100, 386, 2.8); laterBoundary(b, 8, 346, 2.8, 494); laterBoundary(b, 392, 346, 2.8, 494);
  laterBoundary(b, 99, 592, 182, 2.8); laterBoundary(b, 301, 592, 182, 2.8);
  // gateposts
  for (const x of [188, 212]){
    if (TH.id === "deco"){ for (let k=0;k<4;k++) bx(b, x, k*2.6, 592, 3.8-k*0.6, 2.6, 3.8-k*0.6, k%2 ? "#E8D3B0" : "#EFE3C8"); bx(b, x, 10.4, 592, 0.8, 2.4, 0.8, GILT); }
    else if (TH.id === "concrete"){ bx(b, x, 0, 592, 3, 9, 5, "#BDB8AE"); bx(b, x, 9, 592, 3.6, 0.6, 5.6, "#A8A398"); }
    else if (TH.id === "harbour"){ bx(b, x, 0, 592, 1.4, 8, 3.4, "#B88A5A"); bx(b, x, 0, 592, 1.6, 0.6, 3.6, "#5A6670"); }
    else { bx(b, x, 0, 592, 0.6, 7, 0.6, CHROME); b.add(G.ico1, M(x, 8, 592, 1.4, 1.4, 1.4), GLOW); }
  }
  if (TH.id === "cloud") for (let k=0;k<=12;k++){ const a = k/12*Math.PI; b.add(G.box, M(200 + Math.cos(a)*12, 7 + Math.sin(a)*8, 592, 1.2, 1.2, 0.5, 0, 0, a), GLOW); }   // an arch of light
  // paths
  bx(b, 200, 0.1, 569, 8, 0.2, 46, PAL.path);
  bx(b, 200, 0.1, 562.5, 244, 0.2, 9, PAL.path);
  bx(b, 84, 0.1, 383, 10, 0.2, 362, PAL.path);
  bx(b, 316, 0.1, 383, 10, 0.2, 362, PAL.path);
  bx(b, 200, 0.1, 207, 372, 0.2, 10, PAL.path);
  slab(b, COURT, 0.1, 0.3, PAL.paving);
  if (TH.id === "deco"){
    // terrazzo with brass strips and sunbursts at the four corners
    for (let x=COURT.x+13; x<COURT.x+COURT.w; x+=13) bx(b, x, 0.4, COURT.y+COURT.h/2, 0.2, 0.02, COURT.h, GILT);
    for (const [x,z] of [[160,264],[240,264],[160,456],[240,456]]){
      b.add(G.cyl, M(x, 0.42, z, 9, 0.04, 9), "#26262C");
      for (let k=0;k<12;k++){ const a = k/12*Math.PI*2; b.add(G.box, M(x+Math.sin(a)*3, 0.46, z+Math.cos(a)*3, 0.35, 0.03, 5, a), GILT); }
    }
  } else if (TH.id === "concrete"){
    for (let x=COURT.x+6; x<COURT.x+COURT.w; x+=6) bx(b, x, 0.4, COURT.y+COURT.h/2, 0.18, 0.02, COURT.h, "#A8A398");
    for (let z=COURT.y+6; z<COURT.y+COURT.h; z+=6) bx(b, COURT.x+COURT.w/2, 0.4, z, COURT.w, 0.02, 0.18, "#A8A398");
    for (const [x,z] of [[158,262],[242,262],[158,452],[242,452]]){ bx(b, x, 0.4, z, 8, 2.4, 8, "#BDB8AE"); tree(b, { x, y:z, r:4.2, v:0.3, k:0.2 }); }
  } else if (TH.id === "harbour"){
    for (let x=COURT.x+2; x<COURT.x+COURT.w; x+=2) bx(b, x, 0.4, COURT.y+COURT.h/2, 0.12, 0.02, COURT.h, "#B89E7A");
    for (const [x,z] of [[158,262],[242,262],[158,452],[242,452]]){ bx(b, x, 0.4, z, 7, 1.4, 7, "#B88A5A"); tree(b, { x, y:z, r:4.2, v:0.6, k:0.2 }); }
  } else {
    for (let x=COURT.x+10; x<COURT.x+COURT.w; x+=10) bx(b, x, 0.4, COURT.y+COURT.h/2, 0.2, 0.03, COURT.h, GLOW);
    for (const [x,z] of [[158,262],[242,262],[158,452],[242,452]]){ b.add(G.ico1, M(x, 6, z, 4.2, 4.2, 4.2), "#F0C8D8"); bx(b, x, 0.4, z, 0.5, 5, 0.5, "#8A7A70"); }
  }
  for (const [x,z] of [[156,330],[156,390],[244,330],[244,390]]){
    const c = TH.id === "concrete" ? "#BDB8AE" : TH.id === "cloud" ? "#FFFFFF" : PAL.wood;
    bx(b, x, 0.4, z, 2.4, 1.4, 11, c); bx(b, x + (x<200?-1.2:1.2), 1.8, z, 0.5, 2, 11, c);
  }
}
function laterCafe(b){
  const [kx,kz] = KIOSK, id = TH.id;
  if (id === "deco"){
    // a streamlined milk bar: a rounded end, speed lines, a neon band
    bx(b, kx-3, 0.4, kz, 16, 6, 12, "#F2E9D6"); b.add(G.cyl, M(kx+5, 3.4, kz, 12, 6, 12), "#F2E9D6");
    for (const y of [1.6, 2.4, 3.2]){ bx(b, kx-3, y, kz+6.05, 16, 0.25, 0.1, "#2E6E6E"); }
    bx(b, kx-3, 6.4, kz, 17, 0.5, 13, "#2E6E6E"); b.add(G.cyl, M(kx+5, 6.65, kz, 13, 0.5, 13), "#2E6E6E");
    bx(b, kx-3, 7, kz, 6, 3, 1, "#F2E9D6"); bx(b, kx-3, 7.5, kz+0.55, 5, 1.6, 0.1, "#E0607A");
    for (const [dx,dz] of [[-16,14],[16,14],[-16,-12],[16,-12]]){ b.add(G.cyl, M(kx+dx, 2.4, kz+dz, 3.4, 0.2, 3.4), CHROME); b.add(G.cyl, M(kx+dx, 1.2, kz+dz, 0.3, 2.2, 0.3), CHROME); for (const cx of [-2.4, 2.4]) b.add(G.cyl, M(kx+dx+cx, 1.3, kz+dz, 1.6, 0.4, 1.6), "#8E2520"); }
  } else if (id === "concrete"){
    // a canteen: a concrete box with a long orange fascia and plastic chairs
    bx(b, kx, 0.4, kz, 22, 5, 14, "#C9C4BA"); bx(b, kx, 5.4, kz, 24, 1.4, 16, "#C8642E");
    bx(b, kx, 0.4, kz+7.05, 16, 3.4, 0.2, "#3E4650");
    for (const [dx,dz] of [[-18,14],[18,14],[-18,-12],[18,-12]]){ bx(b, kx+dx, 2, kz+dz, 5, 0.3, 3, "#E8DCC0"); bx(b, kx+dx, 0.4, kz+dz, 0.4, 1.6, 0.4, "#5A5A5A"); for (const cx of [-3.2, 3.2]) bx(b, kx+dx+cx, 0.4, kz+dz, 1.6, 2.4, 1.6, ["#C8642E","#C9962E","#7A8A3A"][(dx>0)+(dz>0)*2+(cx>0)&1 ? 0 : 1]); }
  } else if (id === "harbour"){
    // a coffee cart under a big umbrella, with stools and a queue's worth of milk crates
    bx(b, kx, 0.4, kz, 8, 3.4, 5, "#2E5A6E"); bx(b, kx, 3.8, kz, 8.4, 0.3, 5.4, "#B88A5A");
    for (const dx of [-3, 3]) b.add(G.cyl, M(kx+dx, 1, kz-2.6, 2, 2, 0.4, 0, Math.PI/2), "#1E1E1E");
    b.add(G.cyl, M(kx, 5.5, kz, 0.3, 7, 0.3), "#5A6670"); b.add(G.cone8, M(kx, 9.4, kz, 14, 1.8, 14), "#F2EEE6");
    for (const [dx,dz] of [[-16,14],[16,14],[-16,-12],[16,-12]]){ bx(b, kx+dx, 0.4, kz+dz, 6, 2.6, 2.4, "#B88A5A"); for (const cx of [-3, 3]) bx(b, kx+dx+cx, 0.4, kz+dz+2.6, 1.4, 1.8, 1.4, "#5A6670"); }
  } else {
    // a tea room on a floating disc, its roof a little cloud
    b.add(G.cyl, M(kx, 3, kz, 18, 0.6, 18), "#FFFFFF"); b.add(G.cyl, M(kx, 2.7, kz, 18.4, 0.3, 18.4), GLOW);
    b.add(G.cyl, M(kx, 5, kz, 12, 4, 12), "#F6F4FB");
    cloudPuff(b, kx, 9, kz, 6, mulberry32(9));
    for (const [dx,dz] of [[-18,14],[18,14],[-18,-12],[18,-12]]){ b.add(G.cyl, M(kx+dx, 2.4, kz+dz, 3.4, 0.3, 3.4), "#FFFFFF"); b.add(G.cyl, M(kx+dx, 1.2, kz+dz, 0.3, 2.2, 0.3), CHROME); b.add(G.ico1, M(kx+dx, 2.8, kz+dz, 0.5, 0.5, 0.5), "#F0C8D8"); }
  }
}
function laterFountain(b){
  const [kx,kz] = KIOSK, id = TH.id;
  if (id === "deco"){
    for (let k=0;k<3;k++) b.add(G.cyl6, M(kx, 0.6+k*1.4, kz, 18-k*6, 1.4, 18-k*6), k%2 ? "#E8D3B0" : "#EFE3C8");
    b.add(G.cyl6, M(kx, 1.4, kz, 15.5, 0.7, 15.5), "#8FB4BE");
    bx(b, kx, 4.6, kz, 1, 4, 1, GILT); for (let k=0;k<8;k++){ const a = k/8*Math.PI*2; b.add(G.box, M(kx+Math.sin(a)*1.4, 7.6, kz+Math.cos(a)*1.4, 0.3, 2.6, 0.3, 0, Math.cos(a)*0.6, -Math.sin(a)*0.6), "#BFE0EA"); }
  } else if (id === "concrete"){
    bx(b, kx, 0.4, kz, 20, 1.4, 20, "#BDB8AE"); bx(b, kx, 1.4, kz, 18, 0.5, 18, "#8FB4BE");
    for (const [dx,dz,h] of [[-4,-3,6],[3,2,9],[-1,5,4],[5,-5,5]]) bx(b, kx+dx, 1.4, kz+dz, 3.4, h, 3.4, "#C9C4BA");
  } else if (id === "harbour"){
    bx(b, kx, 0.38, kz, 22, 0.08, 22, "#9AB0B8");
    for (let i=0;i<5;i++) for (let j=0;j<5;j++) bx(b, kx-8+i*4, 0.4, kz-8+j*4, 0.3, 1.2+((i+j)%3)*0.8, 0.3, "#D8EEF4");
  } else {
    b.add(G.cyl, M(kx, 0.5, kz, 14, 0.6, 14), "#FFFFFF");
    b.add(G.ico1, M(kx, 7, kz, 3.2, 3.2, 3.2), "#8FC8E0");               // a ball of water, hanging in the air
    for (const r of [5.5, 7]) b.add(G.cyl, M(kx, 7, kz, r, 0.15, r, 0, r*0.1), GLOW);
  }
}
// the front of the house: an entrance canopy over the door
function laterFrontage(b){
  const z = 549.5, id = TH.id;
  if (id === "deco"){
    // stepped piers either side of the door, a stepped lintel, a gilt sunburst
    for (const sx of [-1, 1]) for (let k=0;k<3;k++) bx(b, 170+sx*(5.6+k*1.4), 0, z+0.8, 1.4, 10-k*2.2, 1.6, k%2 ? "#E8D3B0" : "#F2E9D6");
    for (let k=0;k<3;k++) bx(b, 170, 10+k*1.3, z+0.8, 12.6-k*3.4, 1.3, 1.6, k%2 ? "#E8D3B0" : "#F2E9D6");
    for (let k=-3;k<=3;k++) b.add(G.box, M(170+Math.sin(k*0.35)*2, 14+Math.cos(k*0.35)*2, z+1.7, 0.35, 2.6, 0.2, 0, 0, -k*0.35), GILT);
    bx(b, 170, 6.4, z+3, 14, 0.6, 5, "#26262C"); for (let k=0;k<3;k++) bx(b, 170, 7+k*0.5, z+5.4, 14-k*0.6, 0.15, 0.1, CHROME);
  } else if (id === "concrete"){
    bx(b, 170, 6.5, z+3, 22, 1.4, 8, "#BDB8AE"); for (const dx of [-9, 9]) bx(b, 170+dx, 0, z+6, 1.2, 6.5, 1.2, "#A8A398");
    bx(b, 170, 7.9, z+6.6, 12, 1.4, 0.3, "#C8642E");
  } else if (id === "harbour"){
    bx(b, 170, 7, z+3.4, 24, 0.5, 9, "#B88A5A"); for (let x=160; x<=180; x+=2.5) bx(b, x, 6.6, z+3.4, 0.4, 0.4, 9, "#C9A27A");
    for (const dx of [-11, 11]) bx(b, 170+dx, 0, z+7.4, 0.4, 7, 0.4, "#5A6670");
  } else {
    for (let k=0;k<=14;k++){ const a = k/14*Math.PI; b.add(G.box, M(170 + Math.cos(a)*7, 1 + Math.sin(a)*8, z+2, 1, 1, 0.5, 0, 0, a), GLOW); }
  }
}
// the back building, each era's showpiece
function buildLaterLibrary(b){
  const r = LIB, cx = r.x+r.w/2, front = r.y+r.h, id = TH.id;
  slab(b, r, 0, FLOOR_Y, id === "cloud" ? "#ECE8F4" : "#D9C8A6");
  if (id === "deco"){
    // the radio studio: a stepped block with vertical fins, a central tower and a mast
    const H = 14;
    bx(b, cx, 0, r.y+r.h/2, r.w, H, r.h, "#F2E9D6");
    bx(b, cx, H-1.8, r.y+r.h/2, r.w+0.6, 1, r.h+0.6, "#26262C");
    for (let x=r.x+6; x<r.x+r.w-4; x+=6) if (Math.abs(x-cx) > 14) bx(b, x, 2, front+0.25, 1.2, H-3, 0.5, "#E8D3B0");
    for (let x=r.x+9; x<r.x+r.w-4; x+=6) if (Math.abs(x-cx) > 14){ bx(b, x, 2.4, front+0.12, 3.2, 3.6, 0.2, "#3E4650"); bx(b, x, 7.6, front+0.12, 3.2, 3.6, 0.2, "#3E4650"); }
    const tz = r.y+r.h/2+4;
    bx(b, cx, 0, tz, 22, 24, 22, "#EFE3C8"); bx(b, cx, 24, tz, 16, 6, 16, "#E8D3B0"); bx(b, cx, 30, tz, 10, 5, 10, "#EFE3C8");
    for (let k=-2;k<=2;k++) bx(b, cx+k*3.6, 4, tz+11.1, 1.4, 19, 0.3, "#3E4650");
    bx(b, cx, 20, tz+11.2, 14, 2.4, 0.3, "#26262C"); bx(b, cx, 20.4, tz+11.4, 12, 1.6, 0.1, GILT);
    // the mast: a lattice of struts with a red light on top
    const mz = tz, m0 = 35, mh = 34;
    for (let k=0;k<4;k++){ const a = k*Math.PI/2+Math.PI/4; bx(b, cx+Math.sin(a)*1.6*(1-0)*0.6, m0, mz+Math.cos(a)*1.6*0.6, 0.3, mh, 0.3, "#8E2520"); }
    for (let y=m0+2; y<m0+mh; y+=3) bx(b, cx, y, mz, 2.2-(y-m0)/mh, 0.2, 2.2-(y-m0)/mh, "#E8E0CC");
    b.add(G.ico1, M(cx, m0+mh+0.6, mz, 0.9, 0.9, 0.9), "#FF5A4A");
    for (const sx of [-1, 1]) bx(b, cx+sx*8, 1.6, front+6, 4, 0.3, 4, GILT);
    bx(b, cx, 0, front+3.5, 26, 0.6, 7, "#E8D3B0");
  } else if (id === "concrete"){
    // the practice tower: a tall slab of rooms with a lift shaft up the front
    const H = 44, tw = 70, tz = r.y+r.h/2;
    bx(b, cx, 0, tz, r.w, 8, r.h, "#C9C4BA");
    for (let x=r.x+4; x<r.x+r.w-2; x+=8) bx(b, x, 2, front+0.1, 6, 3.6, 0.2, "#3E4650");
    bx(b, cx, 8, tz-4, tw, H-8, 28, "#BDB8AE");
    for (let y=11; y<H-1; y+=4.2){ bx(b, cx, y, tz+10.1, tw-2, 2.2, 0.3, "#3E4650"); for (let x=cx-tw/2+5; x<cx+tw/2; x+=5) bx(b, x, y-0.2, tz+10.3, 0.4, 2.6, 0.3, "#BDB8AE"); }
    bx(b, cx+tw/2-6, 0, tz+12, 8, H+6, 6, "#A8A398");                                    // the lift shaft
    for (let y=2; y<H+4; y+=4.2) bx(b, cx+tw/2-6, y, tz+15.1, 2.4, 3, 0.2, "#FFB866");
    bx(b, cx, H, tz-4, tw+2, 2, 30, "#A8A398");
    for (let x=cx-tw/2+2; x<cx+tw/2; x+=4) bx(b, x, H+2, tz-4, 0.3, 3, 28, "#8A8478");    // board marks on the parapet
    bx(b, cx-tw/2+3, H, tz+4, 3, 8, 3, "#C8642E");                                     // the extract stack
    bx(b, cx, 5.6, front+5, 30, 1, 10, "#BDB8AE"); for (const dx of [-13, 13]) bx(b, cx+dx, 0, front+9, 1.4, 5.6, 1.4, "#A8A398");
  } else if (id === "harbour"){
    // the glass practice tower: a stack of glass boxes with timber fins
    const tz = r.y+r.h/2, H = 50;
    bx(b, cx, 0, tz, r.w, 9, r.h, "#B88A5A");
    for (let x=r.x+1; x<r.x+r.w; x+=1.6) bx(b, x, 0, front+0.1, 0.5, 9, 0.6, "#C9A27A");
    for (let k=0;k<4;k++){
      const y = 9 + k*10.25, off = (k%2 ? 4 : -4);
      bx(b, cx+off, y, tz-2, 56, 10, 30, "#8FB0BC");
      bx(b, cx+off, y+9.6, tz-2, 56.6, 0.6, 30.6, "#F2EEE6");
      for (let x=cx+off-27; x<=cx+off+27; x+=3) bx(b, x, y, tz+13.1, 0.4, 9.6, 0.8, "#B88A5A");
    }
    bx(b, cx, 50, tz-2, 30, 2, 18, "#3E4A52");
    for (let k=0;k<10;k++) bx(b, cx-12+k*2.6, 52, tz-2, 2.2, 0.3, 14, "#2E3A52");      // solar panels
  } else {
    // the archive of every score: a white drum under a glass dome, ringed by floating halos
    const tz = r.y+r.h/2;
    bx(b, cx, 0, tz, r.w, 6, r.h, "#F6F4FB");
    for (let x=r.x+6; x<r.x+r.w-4; x+=10) bx(b, x, 1.6, front+0.1, 6, 3, 0.2, "#B8C8F0");
    b.add(G.cyl, M(cx, 10, tz, 40, 10, 40), "#FFFFFF");
    b.add(G.ico1, M(cx, 15, tz, 20, 14, 20), "#BFDDF0");
    for (const [y,r2,t] of [[20,48,0.1],[27,38,-0.15],[33,26,0.2]]) b.add(G.cyl, M(cx, y, tz, r2, 0.5, r2, 0, t), GLOW);
    for (let k=0;k<5;k++){ const a = k/5*Math.PI*2; bx(b, cx+Math.sin(a)*30, 14+k*2, tz+Math.cos(a)*16, 2.2, 3, 0.4, "#F2EEE2", a); }   // floating pages
  }
  bx(b, cx, 4.2, front+0.8, 20, 2.2, 0.3, PAL.ink);
  bx(b, cx, 4.6, front+0.98, 17, 1.4, 0.1, id === "cloud" ? GLOW : PAL.brass);
}
// the open-air stage in each later era
function laterStage(b, X, Z, W, D, F, zb, zf){
  const id = TH.id;
  if (id === "deco"){
    // a stepped proscenium: three receding frames, black and gold, a sunburst on top
    for (let k=0;k<3;k++){
      const w = W-2-k*3.4, h = 10-k*1.4, z = zb+1.2+k*1.6, c = k%2 ? "#26262C" : "#F2E9D6";
      for (const sx of [-1, 1]) bx(b, X+sx*w/2, F, z, 1.4, h, 1.2, c);
      bx(b, X, F+h, z, w+1.4, 1.4, 1.2, c);
    }
    bx(b, X, F, zb+0.5, W-2, 8, 0.6, "#2E3A4E");
    for (let k=0;k<=12;k++){ const a = Math.PI*k/12; b.add(G.box, M(X+Math.cos(a)*3.4, F+11.6+Math.sin(a)*3.4, zb+1.2, 0.5, 4.6, 0.3, 0, 0, a-Math.PI/2), GILT); }
    b.add(G.cyl, M(X, F+11.6, zb+1.3, 3.4, 0.4, 3.4, 0, Math.PI/2), GILT);
    for (const sx of [-1, 1]){ bx(b, X+sx*(W/2+1.5), 0, zf, 0.5, 8, 0.5, "#26262C"); b.add(G.ico1, M(X+sx*(W/2+1.5), 8.8, zf, 1.1, 1.1, 1.1), "#FFF2C8"); }
  } else if (id === "harbour"){
    // a timber lattice canopy on slender steel posts
    // over the back half only, so the players stay in view from above
    const cz = zb + D*0.28, cd = D*0.56;
    for (const [px,pz] of [[X-W/2+1, zb+1],[X+W/2-1, zb+1],[X-W/2+1, cz+cd/2-1],[X+W/2-1, cz+cd/2-1]]) bx(b, px, F, pz, 0.5, 9.4, 0.5, "#5A6670");
    bx(b, X, F, zb+0.4, W-2, 7, 0.4, "#C9A27A");
    for (let k=0;k<10;k++) b.add(G.box, M(X - W/2 + 1.5 + k*(W-3)/9, F+9.8 + Math.sin(k/9*Math.PI)*1.4, cz, 0.45, 0.5, cd+1.5, 0, 0.18), "#B88A5A");
    for (const dz of [-cd/2+1, cd/2-1]) bx(b, X, F+9.4, cz+dz, W, 0.5, 0.5, "#9A7652");
  } else if (id === "cloud"){
    // a halo of light over the stage and three floating panels behind
    for (let k=0;k<28;k++){ const a = k/28*Math.PI*2; b.add(G.box, M(X+Math.cos(a)*11, F+11, Z+Math.sin(a)*5.5, 2.6, 0.5, 0.6, -a+Math.PI/2), GLOW); }
    for (const [dx,rot] of [[-9,0.3],[0,0],[9,-0.3]]) b.add(G.box, M(X+dx, F+5.5 + Math.abs(dx)*0.05, zb+1, 8, 8, 0.4, rot), dx ? "#F0E8FA" : "#F6F4FB");
    b.add(G.cyl, M(X, 0.6, Z, W*0.55, 0.3, W*0.55), GLOW);
  } else {
    // 1970s: a coffered concrete shell
    shellDome(b, X, zf-3, D-3, F, 10, 6, 5, 0.55, "#D2CDC2", "#C2BDB2", "#A8A398");
    bx(b, X, F+11.4, zb+1.2, 12, 1.6, 0.4, "#C8642E");
  }
}
function laterStageColours(){
  if (TH.id === "deco") return ["#EFE3C8", "#F2E9D6", "#26262C", "#3A2A22"];
  if (TH.id === "concrete") return ["#C9C4BA", "#D2CDC2", "#A8A398", "#9A8F80"];
  if (TH.id === "harbour") return ["#B88A5A", "#C9A27A", "#5A6670", "#C9A27A"];
  return ["#F6F4FB", "#FFFFFF", "#D8DCEC", "#E8E0F0"];
}
// the whole campus in a later era's dress
function buildLaterCampus(b){
  laterGrounds(b);
  if (S.b.cafe) laterCafe(b); else laterFountain(b);
  clefParterre(b); if (S.b.bandstand) addBandstand(b);
  for (const t of GARDEN_W) tree(b, t);
  for (const t of GARDEN_E) tree(b, t);
  buildStudio(b, ROOM_SLOTS[0]);
  for (let i=1;i<MAX_ROOMS;i++){
    if (i < S.rooms) buildCell(b, ROOM_SLOTS[i], i);
    else if (i !== S.rooms) for (const t of SLOT_TREES[i]) tree(b, t);
  }
  buildCorridors(b);
  buildHouse(b);
  laterFrontage(b);
  if (S.b.hall) buildHall(b); else for (const t of HALL_TREES) tree(b, t);
  if (S.b.dropoff) buildPark(b); else for (const t of PARK_TREES) tree(b, t);
  if (S.b.library) buildLaterLibrary(b); else for (const t of LIB_TREES) tree(b, t);
  if (S.b.metro) buildShed(b); else for (const t of SHED_TREES) tree(b, t);
  buildLegends(b);
  // the bus stop (a mooring mast in the clouds)
  if (TH.id === "cloud"){ bx(b, BUS_PARK_X+16, 0.3, 588.5, 0.6, 14, 0.6, CHROME); b.add(G.ico1, M(BUS_PARK_X+16, 14.8, 588.5, 1.2, 1.2, 1.2), GLOW); }
  else {
    for (const x of [BUS_PARK_X+9, BUS_PARK_X+23]) bx(b, x, 0.3, 588.5, 0.4, 6, 0.4, "#3A342C");
    bx(b, BUS_PARK_X+16, 6.3, 589, 16, 0.4, 4.5, TH.id === "concrete" ? "#C8642E" : TH.id === "deco" ? "#2E6E6E" : "#9DB0B8");
    bx(b, BUS_PARK_X+16, 0.3, 587.6, 12, 1.6, 1.4, PAL.wood);
  }
  return b.mesh();
}

/* ── traffic ── */
function laterVehicles(cb, bb){
  const id = TH.id;
  if (id === "deco"){
    // long bonnets, running boards, big round wheels
    cb.add(G.box, M(1.6, 2.0, 0, 5.4, 1.8, 3.8), "#FFFFFF");
    cb.add(G.box, M(-2.0, 2.6, 0, 4.6, 3.0, 4.2), "#FFFFFF");
    cb.add(G.box, M(-2.0, 3.4, 0, 4.7, 1.2, 4.3), "#3E4650");
    cb.add(G.box, M(-0.4, 1.0, 0, 9.4, 0.3, 5.6), "#1E1E22");
    cb.add(G.box, M(4.4, 2.2, 0, 0.3, 1.6, 2.6), CHROME);
    for (const [x,z] of [[-3.2,-2.5],[3.0,-2.5],[-3.2,2.5],[3.0,2.5]]) cb.add(G.cyl, M(x, 1.2, z, 2.4, 0.8, 2.4, 0, Math.PI/2), "#1E1E1E");
    // a cream and green motor bus with a rounded front
    bb.add(G.box, M(-2, 4.6, 0, 44, 7.4, 11.4), "#2F5A44");
    bb.add(G.cyl, M(20, 4.6, 0, 11.4, 7.4, 11.4), "#2F5A44");
    bb.add(G.box, M(-2, 6.2, 0, 44.2, 2.4, 11.6), "#3E4650");
    bb.add(G.box, M(-2, 8.4, 0, 44.2, 0.9, 11.6), "#EFE3C8");
    bb.add(G.box, M(-2, 2.4, 0, 44.2, 0.8, 11.6), "#EFE3C8");
    bb.add(G.box, M(-2, 8.9, 0, 42, 0.5, 10.4), "#EFE3C8");
    bb.add(G.box, M(-14, 4.6, -5.8, 4, 6, 0.2), "#24382C");
    bb.add(G.box, M(25.8, 3.6, 0, 0.4, 1.4, 6), CHROME);
    for (const [x,z] of [[-14,-5.6],[16,-5.6],[-14,5.6],[16,5.6]]) bb.add(G.cyl, M(x, 1.6, z, 3.2, 1.2, 3.2, 0, Math.PI/2), "#1E1E1E");
  } else if (id === "cloud"){
    // hover pods: no wheels, a glowing skirt
    cb.add(G.ico1, M(0, 2.6, 0, 5.2, 1.7, 2.6), "#FFFFFF");
    cb.add(G.ico1, M(-0.6, 3.6, 0, 2.6, 1.3, 2.1), "#9FB8D8");
    cb.add(G.cyl, M(0, 1.1, 0, 7, 0.3, 4, 0, 0), GLOW);
    // the exam airship: an envelope with fins, a gondola beneath
    bb.add(G.ico1, M(-6, 20, 0, 30, 8.5, 9), "#F6F4FB");
    for (const [rx,s] of [[0,1],[Math.PI/2,1]]) bb.add(G.box, M(-33, 20, 0, 8, 0.6, 14, 0, rx), "#F0C8D8");
    for (const x of [-20, -6, 8]){ const k = Math.sqrt(1 - Math.pow((x+6)/30, 2)); bb.add(G.cyl, M(x, 20, 0, 17.4*k, 0.6, 18.4*k, 0, 0, Math.PI/2), "#E8E0F8"); }
    bb.add(G.box, M(-6, 5.6, 0, 30, 6, 9), "#FFFFFF");
    bb.add(G.box, M(-6, 6.4, 0, 30.2, 2.2, 9.2), "#9FB8D8");
    bb.add(G.box, M(-6, 2.4, 0, 30.4, 0.6, 9.4), GLOW);
    for (const x of [-16, 4]) bb.add(G.box, M(x, 11.5, 0, 0.4, 5.8, 0.4), CHROME);
    bb.add(G.box, M(-14, 5.4, -4.6, 3.6, 5, 0.2), "#B8B0D8");
  } else {
    // a 1970s hatchback or a 2020s electric car; a liveried bus
    cb.add(G.box, M(0, 1.6, 0, 11, 2.4, 5.6), "#FFFFFF");
    cb.add(G.box, M(-0.6, 3.6, 0, 6, 1.7, 5.0), id === "concrete" ? "#FFFFFF" : "#EDEDED");
    cb.add(G.box, M(-0.6, 3.6, 0, 6.15, 1.1, 5.1), "#5A6670");
    for (const [x,z] of [[-3.6,-2.6],[3.6,-2.6],[-3.6,2.6],[3.6,2.6]]) cb.add(G.cyl, M(x, 1.0, z, 2.0, 0.8, 2.0, 0, Math.PI/2), "#1E1E1E");
    const body = id === "concrete" ? "#C8642E" : "#F2F0EA", band = id === "concrete" ? "#E8DCC0" : "#2E8A8A";
    bb.add(G.box, M(0, 4.6, 0, 50, 7.4, 12), body);
    bb.add(G.box, M(0, 6.2, 0, 50.2, 2.6, 12.2), "#2E3A44");
    bb.add(G.box, M(0, 2.6, 0, 50.2, 1.2, 12.2), band);
    bb.add(G.box, M(0, 8.5, 0, 48, 0.5, 11), id === "concrete" ? "#8A4A2E" : "#DCD8D0");
    if (id === "harbour") bb.add(G.box, M(-4, 8.9, 0, 30, 1.2, 9), "#9AA4AA");        // the battery pack
    else { bb.add(G.box, M(6, 8.9, 0, 10, 0.5, 6), "#E9E4D8"); bb.add(G.box, M(-14, 8.9, 0, 8, 0.5, 6), "#E9E4D8"); }
    bb.add(G.box, M(-14, 4.6, -6.1, 4, 6, 0.2), "#2E3A44");
    for (const [x,z] of [[-16,-5.6],[16,-5.6],[-16,5.6],[16,5.6]]) bb.add(G.cyl, M(x, 1.3, z, 2.6, 1.2, 2.6, 0, Math.PI/2), "#1E1E1E");
  }
}
