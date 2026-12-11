// Strategy comparison: balanced staffing vs never hiring teachers ("room spam").
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html') + '?sim');
  const out = await p.evaluate(({strats, runsN, mins})=>{
    const G = window.__GE; const res = {};
    for (const strat of strats){
      res[strat] = [];
      for (let run=0; run<runsN; run++){
        G.S = G.newGame(); G.setEmit(()=>{}); G.enrolFree();
        const S=()=>G.S, ms={}, samples={}; let lastBuy=0, maxGap=0, gapAt=0, actT=0;
        const earned0 = ()=>S().stats.earned;
        while (S().stats.playSec < mins*60){
          G.tick(0.1); actT+=0.1;
          if (actT>=1){
            actT=0; const s=S();
            while (s.enq>=1 && s.students.length<G.capacity()) G.enrol();
            if (G.windowOpen()) G.sendReady();
            let w=null; for (const st of s.students) if (!st.onBus && st.pepCd<=0 && st.mot<60 && (!w||st.mot<w.mot)) w=st;
            if (w) G.pep(w);
            G.masterclass();
            if (s.money > (30+12*s.students.length)*3) G.recital();
            for (let k=0;k<6;k++){
              const opts=[];
              if (s.rooms<G.MAX_ROOMS && s.students.length >= G.capacity()-1) opts.push([G.roomCost()*0.7, ()=>G.buyRoom()]);
              if (strat==="balanced" && s.students.length > G.supervises()) opts.push([G.teacherCost()*0.8, ()=>G.hireTeacher()]);
              for (const f of G.FACILITIES) if (s.b[f.id]<f.max) opts.push([G.fCost(f), ()=>G.buyFacility(f)]);
              for (const x of G.RESEARCH) if (s.r[x.id]<x.max) opts.push([G.rCost(x), ()=>G.buyResearch(x)]);
              for (const a of G.AUTOMATIONS) if (!s.auto[a.id] && s.renown>=a.renown) opts.push([a.cash, ()=>G.buyAuto(a)]);
              opts.sort((a,b)=>a[0]-b[0]);
              if (!opts.length || !opts[0][1]()) break;
              const t = s.stats.playSec;
              if (t > 300 && t-lastBuy > maxGap){ maxGap = t-lastBuy; gapAt = t; }
              lastBuy = t;
            }
          }
          const s=S(), t=s.stats.playSec, best=Math.max(0,...s.students.map(x=>x.grade));
          for (let g=1; g<=10; g++) if (best>=g && !(('G'+g) in ms)) ms['G'+g]=+(t/60).toFixed(1);
          for (const a of [1,3]) if (s.alumni>=a && !(('alum'+a) in ms)) ms['alum'+a]=+(t/60).toFixed(1);
          for (const m of [10,20,30]) if (t>=m*60 && !samples[m]) samples[m]={ students:s.students.length, teachers:s.teachers, cov:+G.coverage().toFixed(2), renown:Math.round(s.renown), earned:Math.round(s.stats.earned), money:Math.round(s.money) };
          if (s.alumni>=3) break;
        }
        res[strat].push({ ms, samples, maxGapMin:+(maxGap/60).toFixed(1), gapAtMin:+(gapAt/60).toFixed(1) });
      }
    }
    return res;
  }, { strats:['balanced','noteach'], runsN:+(process.argv[2]||2), mins:+(process.argv[3]||120) });
  for (const k in out) for (const r of out[k]) console.log(k, JSON.stringify(r));
  await b.close();
})();
