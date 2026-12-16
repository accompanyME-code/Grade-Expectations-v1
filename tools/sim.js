const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html') + '?sim');
  const runs = await p.evaluate(({style, runsN, hours})=>{
    const G = window.__GE; const out=[];
    for (let run=0; run<runsN; run++){
      G.S = G.newGame(); G.setEmit(()=>{}); G.enrolFree();
      const S = ()=>G.S, ms = {}, mark=(k)=>{ if(!(k in ms)) ms[k]=Math.round(S().stats.playSec/60*10)/10; };
      let actT=0;
      const T = hours*3600;
      while (S().stats.playSec < T){
        G.tick(0.1);
        actT += 0.1;
        if (actT >= (style==="idle"?5:1)){
          actT=0; const s=S();
          while (s.enq>=1 && s.students.length<G.capacity()) G.enrol();
          if (G.windowOpen()) G.sendReady();
          if (style!=="idle"){
            // tap the most miserable slacker
            let w=null; for (const st of s.students) if (!st.onBus && st.pepCd<=0 && st.mot<60 && (!w||st.mot<w.mot)) w=st;
            if (w) G.pep(w);
            G.masterclass();
            if (s.money > (30+12*s.students.length)*3) G.recital();
            if (s.money > G.residencyCost()*3) G.residency();
          }
          // shopping: room if near full, teacher if unsupervised, else cheapest thing. Rooms
          // stop at this site's cap: offering one past it stalled every purchase after it
          // (buyRoom fails, and a failed cheapest option ends the round), so the bot stopped
          // hiring teachers at ~10 minutes and lost hundreds of students. Same shop as sim3.js.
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
        const s=S();
        const best = Math.max(0,...s.students.map(x=>x.grade));
        for (const g of [2,4,6,8,9,10]) if (best>=g) mark('G'+g);
        if (s.alumni>=1) mark('grad1');
        if (s.alumni>=3){ mark('grad3'); }
        for (const r of [3,9,17,25]) if (s.rooms>=r) mark('rooms'+r);
        if (s.auto.registrar) mark('registrar');
        if (s.auto.coordinator) mark('coordinator');
        if (s.alumni>=3 && style!=="long") break;
      }
      const s=S();
      out.push({ ms, end:{ min:Math.round(s.stats.playSec/60), rooms:s.rooms, students:s.students.length, teachers:s.teachers, money:Math.round(s.money), renown:Math.round(s.renown), passes:s.stats.passes, fails:s.stats.fails, drop:s.stats.dropouts, alumni:s.alumni } });
    }
    return out;
  }, { style: process.argv[2]||'active', runsN: +(process.argv[3]||3), hours: +(process.argv[4]||4) });
  for (const r of runs) console.log(JSON.stringify(r));
  if (errs.length) console.log('ERRORS', errs);
  await b.close();
})();
