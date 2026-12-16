// Prestige pacing: how long each site takes to reach N graduates, playing actively
// or idly, moving on as soon as the target is reached.
//   node tools/sim3.js [active|idle] [runs] [graduates needed, or 0 for each era's own] [sites]
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html') + '?sim');
  const runs = await p.evaluate(({style, runsN, need, sites})=>{
    const G = window.__GE; const out=[];
    for (let run=0; run<runsN; run++){
      G.S = G.newGame(); G.setEmit(()=>{}); G.enrolFree();
      const S = ()=>G.S, legs = [];
      let actT=0, start=0, marks={};
      while (legs.length < sites && S().stats.playSec < 12*3600){
        G.tick(0.1);
        actT += 0.1;
        if (actT >= (style==="idle"?5:1)){
          actT=0; const s=S();
          while (s.enq>=1 && s.students.length<G.capacity()) G.enrol();
          if (G.windowOpen()) G.sendReady();
          if (style!=="idle"){
            let w=null; for (const st of s.students) if (!st.onBus && st.pepCd<=0 && st.mot<60 && (!w||st.mot<w.mot)) w=st;
            if (w) G.pep(w);
            G.masterclass();
            if (s.money > (30+12*s.students.length)*3) G.recital();
            if (s.money > G.residencyCost()*3) G.residency();
          }
          for (let k=0;k<6;k++){
            const opts=[];
            if (s.rooms<G.maxRooms() && s.students.length >= G.capacity()-1) opts.push([G.roomCost()*0.7, ()=>G.buyRoom()]);
            if (s.students.length > G.supervises()) opts.push([G.teacherCost()*0.8, ()=>G.hireTeacher()]);
            for (const f of G.FACILITIES) if (s.b[f.id]<f.max) opts.push([G.fCost(f), ()=>G.buyFacility(f)]);
            for (const x of G.RESEARCH) if (s.r[x.id]<x.max) opts.push([G.rCost(x), ()=>G.buyResearch(x)]);
            for (const t of [1,2]){ const pl = G.roomUpPlan(t, Infinity); if (pl.rooms.length) opts.push([pl.cost/pl.rooms.length*2, ()=>G.upgradeRooms(t)]); }
            for (const a of G.AUTOMATIONS) if (!s.auto[a.id] && s.renown>=a.renown) opts.push([a.cash, ()=>G.buyAuto(a)]);
            opts.sort((a,b)=>a[0]-b[0]);
            if (!opts.length || !opts[0][1]()) break;
          }
        }
        const s=S(), m = (s.stats.playSec-start)/60;
        for (const n of [1,3,5,8]) if (s.alumni>=n && !marks['g'+n]) marks['g'+n] = Math.round(m*10)/10;
        if (s.alumni >= (need || G.prestigeNeed(s.era))){
          legs.push({ era:s.era, min:Math.round(m*10)/10, ...marks, panelled:G.roomsAtTier(1), concert:G.roomsAtTier(2), chair:s.b.chair, rooms:s.rooms, legacy:s.legacy });
          G.prestige(); start = S().stats.playSec; marks = {};
        }
      }
      out.push(legs);
    }
    return out;
  }, { style: process.argv[2]||'active', runsN: +(process.argv[3]||2), need: +(process.argv[4]||5), sites: +(process.argv[5]||3) });
  for (const r of runs) console.log(JSON.stringify(r));
  if (errs.length) console.log('ERRORS', errs);
  await b.close();
})();
