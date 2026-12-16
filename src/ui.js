/* ══════════════════════════════════════════════════════════
   DOM UI
══════════════════════════════════════════════════════════ */
const $ = id => document.getElementById(id);
// toasts drop in just below the HUD stack, so they never cover the ticker
function placeToasts(){ const w = $("hud").querySelector(".wrap"); if (w) $("toasts").style.top = Math.round(w.getBoundingClientRect().bottom + 6) + "px"; }
window.addEventListener("resize", placeToasts);
function toast(msg, tone=""){
  placeToasts();
  const t = document.createElement("div");
  t.className = "toast "+tone; t.innerHTML = msg;
  $("toasts").appendChild(t);
  while ($("toasts").children.length > 3) $("toasts").firstChild.remove();
  requestAnimationFrame(()=>t.classList.add("show"));
  setTimeout(()=>{ t.classList.remove("show"); setTimeout(()=>t.remove(), 350); }, 3400);
}
let tickerT = null;
function ticker(text, pen=false){
  const el = $("ticker");
  el.textContent = text; el.classList.toggle("pen", pen); el.classList.add("show");
  placeToasts();
  clearTimeout(tickerT); tickerT = setTimeout(()=>el.classList.remove("show"), 6000);
}
function renderFx(){
  const box = $("fxRow"); box.innerHTML = "";
  if (S.strike){ const d = document.createElement("span"); d.className = "fx bad"; d.textContent = "⚠ Staff unpaid — practice ×0.6"; box.appendChild(d); }
  for (const f of S.fx){
    const d = document.createElement("span");
    d.className = "fx " + ((f.practice&&f.practice>1)||(f.fees&&f.fees>1) ? "good" : "bad");
    d.textContent = f.label; box.appendChild(d);
  }
}
function renderHud(){
  $("rMoney").textContent = fm$(S.money);
  $("rRenown").textContent = fmt(S.renown);
  $("rStu").textContent = `${S.students.length}/${capacity()}`;
  renderRoad();
  $("tierName").textContent = campusLabel();
  const p = seasonPos(), open = windowOpen(), P = CONFIG.SEASON_PERIOD, Wn = CONFIG.SEASON_WINDOW;
  $("season").classList.toggle("open", open);
  if (S.bus.phase === "away"){
    $("seasonT").textContent = `${vehicle()[0].toUpperCase()+vehicle().slice(1)} at the exam centre`;
    $("seasonC").textContent = `back in ${Math.ceil(S.bus.t)}s`;
    $("seasonBar").style.width = (100*(1-S.bus.t/CONFIG.BUS_TRIP))+"%";
  } else if (open){
    const nobody = !S.bus.riders.length && !readyCount();
    $("seasonT").textContent = nobody ? "Nobody ready this session" : `Exam ${vehicle()} boarding`;
    $("seasonC").textContent = `leaves in ${Math.ceil(P-p)}s`;
    $("seasonBar").style.width = (100*(P-p)/Wn)+"%";
  } else {
    $("seasonT").textContent = "Next exam session";
    $("seasonC").textContent = `in ${Math.ceil(P-Wn-p)}s`;
    $("seasonBar").style.width = (100*p/(P-Wn))+"%";
  }
  // dock
  const full = S.students.length >= capacity();
  const enqN = Math.floor(S.enq);
  const quick = quickRoom();
  $("holdBtn").classList.toggle("full", full && !quick);
  $("holdBtn").classList.toggle("build", quick);
  $("holdL").textContent = quick ? "+ Room" : "Enrol";
  $("holdBtn").setAttribute("aria-label", quick ? `Build a practice room for ${fm$(roomCost())}` : "Hold to enrol students");
  $("enqTxt").textContent = quick ? fm$(roomCost()) : full ? (S.rooms >= maxRooms() ? "campus full" : "rooms full") : `${enqN} ${enqN===1?"enquiry":"enquiries"} waiting`;
  $("holdRing").setAttribute("stroke-dashoffset", (314.16*(1 - S.enq/enqMax())).toFixed(1));
  $("holdBtn").classList.toggle("pulse", S.stats.enrolled < 3 && !full);
  const vn = seniorCount(), vc = residencyCost(), vb = $("residencyBtn");
  vb.style.display = vn ? "" : "none";
  vb.disabled = S.residencyCd>0 || S.money<vc;
  { const h = S.residencyCd>0 ? `🎻 <span class="wide">Residency </span>${Math.ceil(S.residencyCd)}s` : `🎻 <span class="wide">Residency </span>${fm$(vc)}`; if (vb.innerHTML !== h) vb.innerHTML = h; }
  $("masterBtn").disabled = S.masterCd>0 || !S.students.length;
  $("masterBtn").textContent = S.masterCd>0 ? `Masterclass ${Math.ceil(S.masterCd)}s` : "Masterclass";
  const rc = recitalCost();
  $("recitalBtn").style.display = S.b.hall ? "" : "none";
  $("recitalBtn").disabled = S.recitalCd>0 || S.money<rc || !S.students.length;
  $("recitalBtn").textContent = S.recitalCd>0 ? `Recital ${Math.ceil(S.recitalCd)}s` : `Recital ${fm$(rc)}`;
  const rdy = open ? readyCount() : 0;
  $("sendBtn").style.display = rdy ? "" : "none";
  $("sendBtn").textContent = `${({bus:"🚌",airship:"🎈"})[vehicle()] || "🐎"} Send ${rdy} ready to exams`;
  $("buildDot").classList.toggle("on", anythingAffordable());
  $("officeDot").classList.toggle("on", canPrestige());
}
/* ── the road to LMusA ─────────────────────────────────
   Every student is a dot on a track from Preliminary to LMusA; the one closest to
   graduating is gold and named. The pips count graduates towards the next site. */
const roadDots = [], roadSeen = new Set();
let roadBuilt = false, roadWasReady = null, roadKey = "";
function journey(s){ return Math.min(1, (s.grade + Math.min(1, readiness(s)))/CONFIG.GRADES.length); }
function renderRoad(){
  const track = $("roadTrack"), G = CONFIG.GRADES.length, need = prestigeNeed();
  if (!roadBuilt){
    roadBuilt = true;
    let h = '<div class="line"></div>';
    for (let i=1;i<G;i++) h += `<div class="tk${i>=G-2?" big":""}" style="left:${(100*i/G).toFixed(2)}%"></div>`;
    track.innerHTML = h + '<span class="goal">🎓</span>';
  }
  // dots: at most 90, the leaders always among them
  const list = S.students.map(s=>({ s, j:journey(s) })).sort((a,b)=>b.j-a.j);
  const shown = list.length > 90 ? list.slice(0, 30).concat(list.slice(30).filter((_,i,a)=>i % Math.ceil(a.length/60) === 0)) : list;
  while (roadDots.length < shown.length){ const d = document.createElement("i"); d.className = "dot"; track.appendChild(d); roadDots.push(d); }
  roadDots.forEach((d,i)=>{
    const e = shown[i];
    if (!e){ d.style.display = "none"; return; }
    d.style.display = ""; d.style.left = (100*e.j).toFixed(2)+"%";
    d.classList.toggle("lead", i===0);
  });
  // a line in the ticker the first time anyone reaches the LMusA year
  for (const {s} of list){
    if (s.grade < G-1) break;
    if (!roadSeen.has(s.id)){ roadSeen.add(s.id); if (roadWasReady !== null) ticker(`🎓 ${s.name} has reached the LMusA year. Graduation is in sight.`); }
  }
  const ready = canPrestige(), nx = nextEraIndex(), fresh = nx === (S.era||0);
  const dest = fresh ? "re-found the school" : "move to a new campus";
  const a = S.alumni;
  if (roadWasReady === false && ready) ticker(`🎓 ${need} graduates! You can now ${dest}. Tap the gold ribbon.`);
  roadWasReady = ready;
  const lead = list[0];
  let leadTxt = "";
  if (lead){
    const r = Math.min(1, readiness(lead.s));
    const g = CONFIG.GRADES[lead.s.grade].replace("Preliminary", "Prelim");
    // how long until they're ready, at their usual pace (skiving included)
    const rate = baseRate(lead.s)*motMult(lead.s), left = (1 - r)*reqFor(lead.s.grade)/Math.max(1e-6, rate);
    const eta = r >= 1 ? "" : left < 90 ? ` · ~${Math.max(5, Math.round(left/5)*5)}s` : left < 5400 ? ` · ~${Math.round(left/60)} min` : "";
    leadTxt = `<span>Closest:</span><em>${esc(lead.s.name)}</em><span>· ${r >= 1 ? "ready for " + g : g + " " + Math.floor(100*r) + "%" + eta}</span>`;
  }
  let title;
  if (ready) title = `🎓 ${a} graduates: tap to ${dest}`;
  else {
    let pips = ""; for (let i=0;i<need;i++) pips += `<i class="${i<a?"on":""}"></i>`;
    title = `<span class="pips">${pips}</span> LMusA grads → new campus`;
  }
  const key = title + "|" + leadTxt;
  if (key !== roadKey){ roadKey = key; $("roadT").innerHTML = title; $("roadLead").innerHTML = ready ? `+${a} legacy` : leadTxt; }
  $("road").classList.toggle("ready", ready);
}
$("road").onclick = ()=>{
  showSheet("officeSheet");
  const t = document.querySelector('[data-pane="o-legacy"]'); if (t) t.click();
};
function anythingAffordable(){
  if (S.rooms < maxRooms() && S.money >= roomCost()) return true;
  if (S.money >= teacherCost() && S.students.length > supervises()) return true;
  for (const f of FACILITIES) if (S.b[f.id] < f.max && S.money >= fCost(f)) return true;
  if (roomUpPlan(1).ok) return true;
  for (const x of RESEARCH) if (S.r[x.id] < x.max && S.money >= rCost(x)) return true;
  for (const a of AUTOMATIONS) if (!S.auto[a.id] && S.renown >= a.renown && S.money >= a.cash) return true;
  return false;
}

/* ── sheets ── */
let openSheet = null, sheetDirty = true, stuOpen = null;
function showSheet(id){
  for (const s of document.querySelectorAll(".sheet")) s.classList.toggle("open", s.id===id);
  $("scrim").classList.toggle("on", !!id);
  openSheet = id; sheetDirty = true;
  if (id !== "stuSheet") stuOpen = null;
  if (id) sndClick();
}
document.querySelectorAll("[data-close]").forEach(b=>b.onclick = ()=>showSheet(null));
$("scrim").onclick = ()=>showSheet(null);
document.querySelectorAll(".tabs").forEach(tabs=>{
  tabs.querySelectorAll(".tab").forEach(t=>t.onclick = ()=>{
    tabs.querySelectorAll(".tab").forEach(x=>x.classList.toggle("on", x===t));
    const body = tabs.nextElementSibling;
    body.querySelectorAll(".pane").forEach(p=>p.classList.toggle("on", p.id===t.dataset.pane));
    sheetDirty = true;
  });
});
function lvBar(n, max){ if (max>12) return ""; let h = '<div class="lv">'; for (let i=0;i<max;i++) h += `<i class="${i<n?"on":""}"></i>`; return h+"</div>"; }
function shopRow(name, sub, desc, btn, disabled, owned, onclick, extra=""){
  const row = document.createElement("div"); row.className = "shop";
  row.innerHTML = `<div><div class="shop-name">${name} <small>${sub}</small></div><div class="shop-desc">${desc}</div>${extra}</div><button class="buy${owned?" owned":""}">${btn}</button>`;
  const b = row.querySelector("button"); b.disabled = disabled; if (!owned) b.onclick = ()=>{ onclick(); sheetDirty = true; renderSheets(true); };
  return row;
}
function renderSheets(force=false){
  if (!openSheet || (!sheetDirty && !force)) return;
  sheetDirty = false;
  if (openSheet === "buildSheet"){
    const camp = $("b-campus"); camp.innerHTML = "";
    const c1 = document.createElement("div"); c1.className = "card";
    const maxed = S.rooms >= maxRooms();
    c1.appendChild(shopRow("Practice Room", `· ${S.rooms}/${Math.max(S.rooms, maxRooms())}`, `A practice room for one more student. Appears on the next dashed plot.`, maxed?"Full":fm$(roomCost()), maxed || S.money<roomCost(), maxed, buyRoom));
    const cov = Math.min(S.students.length, supervises());
    c1.appendChild(shopRow("Hire Teacher", `· ${S.teachers} on staff`, `Supervises ${CONFIG.TEACHER_COVERS} students (now ${cov}/${S.students.length} supervised). Salary ${fm$(salaryTotal()+CONFIG.TEACHER_SALARY*Math.pow(CONFIG.TEACHER_SALARY_G,S.teachers))}/s after hire.`, fm$(teacherCost()), S.money<teacherCost(), false, hireTeacher));
    for (let t=1;t<ROOM_TIERS.length;t++){
      const T = ROOM_TIERS[t], have = roomsAtTier(t), base = roomsAtTier(t-1) - have, plan = roomUpPlan(t), next = plan.rooms.length ? plan : roomUpPlan(t, Infinity);
      const n = Math.min(ROOM_BATCH, base);
      if (t > 1 && !have && !roomsAtTier(t-1)) continue;                 // concert spec appears once some rooms are panelled
      if (!roomTierOpen(t)){ c1.appendChild(shopRow(T.name, "", `${T.desc}. Opens when the academy becomes a ${(era().tiers||TIERS)[T.unlock]}.`, "🔒", true, false, ()=>{})); continue; }
      const btn = !base ? (have >= S.rooms ? "Done" : "—") : `×${(plan.ok ? plan : next).rooms.length} ${fm$((plan.ok ? plan : next).cost)}`;
      c1.appendChild(shopRow(T.name, `· ${have}/${S.rooms} rooms`, `${T.desc}. Fits out up to ${ROOM_BATCH} rooms at a time, cheapest first${t>1?"; needs panelled rooms":""}.`, btn, !plan.ok || !base, have >= S.rooms, ()=>upgradeRooms(t)));
    }
    camp.innerHTML = '<div class="sect">Rooms &amp; staff</div>'; camp.appendChild(c1);
    const c2 = document.createElement("div"); c2.className = "card";
    for (const f of FACILITIES){
      const n = S.b[f.id], done = n >= f.max;
      c2.appendChild(shopRow(fName(f), n ? (f.max===1?"· built":`· ${n}/${f.max}`) : "", fDesc(f), done?"Done":fm$(fCost(f)), done || S.money<fCost(f), done, ()=>buyFacility(f), f.max>1?lvBar(n,f.max):""));
    }
    const h = document.createElement("div"); h.className = "sect"; h.textContent = "Facilities";
    camp.appendChild(h); camp.appendChild(c2);

    const ped = $("b-ped"); ped.innerHTML = '<p class="note">Teaching methods. Cheap to start, they compound.</p>';
    const c3 = document.createElement("div"); c3.className = "card";
    for (const x of RESEARCH){
      const n = S.r[x.id], done = n >= x.max;
      c3.appendChild(shopRow(x.name, `· ${n}/${x.max}`, x.desc+" per level", done?"Mastered":fm$(rCost(x)), done || S.money<rCost(x), done, ()=>buyResearch(x), lvBar(n,x.max)));
    }
    ped.appendChild(c3);

    const adm = $("b-admin"); adm.innerHTML = '<p class="note">Staff who run the place while you\'re busy. Unlocked by renown.</p>';
    const c4 = document.createElement("div"); c4.className = "card";
    for (const a of AUTOMATIONS){
      const owned = S.auto[a.id], locked = S.renown < a.renown;
      c4.appendChild(shopRow(a.name, "", a.desc + (owned?"":` · needs ${fmt(a.renown)} renown`), owned?"Hired":locked?"🔒 "+fmt(a.renown)+"★":fm$(a.cash), owned || locked || S.money<a.cash, owned, ()=>buyAuto(a)));
    }
    adm.appendChild(c4);
  }
  if (openSheet === "officeSheet"){
    const st = S.stats, net = netIncome();
    $("statGrid").innerHTML = [
      [S.students.length, "students"], [`${S.teachers}`, "teachers"],
      [st.passes,"exam passes"],[st.hds,"high distinctions"],[st.fails,"not yets"],[st.dropouts,"dropouts"],
      [st.recitals,"recitals"],[fm$(st.earned),"lifetime exam fees"],
      [(net>=0?"+":"")+fm$(net)+"/s","cash flow"],[st.campuses,"moves"],
    ].map(([v,l])=>`<div class="stat"><b class="mono">${v}</b><span>${l}</span></div>`).join("");
    if (logDirty){
      $("logBox").innerHTML = LOG.map(l=>{
        const mm = Math.floor(l.t/60), ss = Math.floor(l.t%60);
        return `<div class="log-i ${l.cls}"><span class="t mono">${mm}:${String(ss).padStart(2,"0")}</span>${l.msg}</div>`;
      }).join("");
      logDirty = false;
    }
    renderRoster();
    renderLegacy();
    $("saveNote").textContent = storageOK
      ? "The game saves itself in this browser every few seconds. Use a save code to move your academy to another device."
      : "This browser isn't letting the game save automatically. Copy your save code somewhere safe, and paste it back to resume.";
  }
  if (openSheet === "stuSheet") renderStudent();
}

/* ── student roster: filter chips, tap a student to fly the camera to them ── */
const ROSTER_FILTERS = [
  { id:"all",   label:"All",            test: s=>true,                         sort:(a,b)=>b.grade-a.grade || readiness(b)-readiness(a) },
  { id:"dip",   label:"Diploma (G8+)",  test: s=>s.grade >= CONFIG.GRADES.indexOf("Grade 8"), sort:(a,b)=>b.grade-a.grade || readiness(b)-readiness(a) },
  { id:"ready", label:"Ready",          test: s=>!s.onBus && readiness(s) >= 1, sort:(a,b)=>readiness(b)-readiness(a) },
  { id:"slack", label:"Slacking",       test: s=>s.slack && !s.onBus,          sort:(a,b)=>a.mot-b.mot },
];
let rosterFilter = "all", rosterAt = 0, rosterHtml = "", rosterTap = null;
const ROSTER_MAX = 80;
function renderRoster(force=false){
  // rebuilt at most once a second, and only when something shown has changed
  if (!force && performance.now() - rosterAt < 1000) return;
  rosterAt = performance.now();
  const chips = ROSTER_FILTERS.map(f=>{ const n = S.students.filter(f.test).length;
    return `<button data-f="${f.id}" role="tab" aria-selected="${f.id===rosterFilter}" class="${f.id===rosterFilter?"on":""}">${f.label}<b>${n}</b></button>`; }).join("");
  if ($("rosterChips").innerHTML !== chips) $("rosterChips").innerHTML = chips;
  const f = ROSTER_FILTERS.find(x=>x.id===rosterFilter), list = S.students.filter(f.test).sort(f.sort);
  const rows = list.slice(0, ROSTER_MAX).map(s=>{
    const r = readiness(s), pct = Math.round(Math.min(r, 1.3)*100);
    const tag = s.onBus ? `<span class="tag">At exam</span>` : s.slack ? `<span class="tag slack">Slacking</span>` : r >= 1 ? `<span class="tag ready">Ready</span>` : "";
    return `<button class="ros" data-id="${s.id}" aria-label="Show ${esc(s.name)} on the campus">
      <span>${instrumentIcon(s.instrument, 16)}</span>
      <span class="nm serif">${esc(s.name)} <span class="gr">· ${esc(CONFIG.GRADES[s.grade])}</span></span>${tag || "<span></span>"}
      <span class="rd"><span class="bar"><i class="${r>=1?"full":""}" style="width:${Math.min(100, pct)}%"></i></span><span class="pct mono">${pct}%</span><span class="pct mono" title="motivation">♥ ${Math.round(s.mot)}</span></span></button>`;
  });
  const empty = { all:"No students yet. Hold Enrol to welcome some in.", dip:"Nobody at Grade 8 or beyond yet.", ready:"Nobody is ready for the exam yet.", slack:"Nobody is slacking. Enjoy it while it lasts." }[rosterFilter];
  const html = list.length ? rows.join("") + (list.length > ROSTER_MAX ? `<div class="ros-more">and ${list.length-ROSTER_MAX} more</div>` : "") : `<p class="note">${empty}</p>`;
  if (html !== rosterHtml){ $("roster").innerHTML = html; rosterHtml = html; }
}
$("rosterChips").addEventListener("click", e=>{ const b = e.target.closest("[data-f]"); if (!b) return; rosterFilter = b.dataset.f; $("roster").scrollTop = 0; renderRoster(true); });
// the list can be rebuilt between press and release, so remember which row was pressed
$("roster").addEventListener("pointerdown", e=>{ const r = e.target.closest("[data-id]"); rosterTap = r ? +r.dataset.id : null; });
$("roster").addEventListener("click", e=>{
  const r = e.target.closest("[data-id]"), id = r ? +r.dataset.id : rosterTap; rosterTap = null;
  if (id != null) focusStudent(id);
});
function focusStudent(id){
  const s = S.students.find(x=>x.id===id); if (!s) return;
  takeCamera(); V.follow = id; V.followT = V.t;
  openStudent(s);
}

/* ── legacy: the next site, postcards of old ones, the alumni and their teachers ── */
const CARD_KEY = "gradeExpectations.postcards";
function loadCards(){ try { return JSON.parse(localStorage.getItem(CARD_KEY) || "{}"); } catch(e){ return {}; } }
const CARD_HD_KEY = "gradeExpectations.postcardsHD", HD_KEEP = 8;
function loadCardsHD(){ try { return JSON.parse(localStorage.getItem(CARD_HD_KEY) || "{}"); } catch(e){ return {}; } }
function fmtDur(sec){
  const m = Math.round(sec/60); if (m < 60) return m + " min";
  const h = Math.floor(m/60), r = m%60; return h + " h" + (r ? " " + r + " min" : "");
}
// tap a postcard: the full-size snapshot and how that site went
function openPostcard(i){
  const c = S.cards[i]; if (!c) return;
  const E = ERAS[c.era||0], img = c.img && (loadCardsHD()[c.img] || loadCards()[c.img]);
  const stat = (v, l)=>`<div class="stat"><b class="mono">${v}</b><span>${l}</span></div>`;
  const stats = [
    stat(c.peak, "peak students"),
    stat(c.alumni, "graduates"),
    c.passes !== undefined ? stat(fmt(c.passes), "exams passed") : "",
    c.hds !== undefined ? stat(fmt(c.hds), "high distinctions") : "",
    c.dur !== undefined ? stat(fmtDur(c.dur), "time on this site") : "",
    stat(c.rooms, "practice rooms"),
  ].join("");
  $("pcView").innerHTML = `<div class="pv-card">
    ${img ? `<img src="${img}" alt="The ${esc(E.label)} campus">` : `<div class="pc-blank serif">${esc(E.label)}</div>`}
    <span class="pc-stamp">${esc(E.label)}</span>
    <button class="pv-x" id="pvX" aria-label="Close">×</button>
    <div class="pv-head"><i class="serif">Greetings from ${esc(E.name)}</i>
      <small>Campus ${c.campus} · ${esc(c.title || E.place)}${c.legend ? ` · top of the class: <b>${esc(c.legend)}</b>, now in bronze` : ""}</small></div>
    <div class="pv-stats">${stats}</div></div>`;
  $("pcView").classList.add("on");
  $("pvX").onclick = closePostcard;
}
function closePostcard(){ $("pcView").classList.remove("on"); }
$("pcView").addEventListener("click", e=>{ if (e.target.id === "pcView") closePostcard(); });
document.addEventListener("keydown", e=>{ if (e.key === "Escape" && $("pcView").classList.contains("on")) closePostcard(); });
// like the roster, the grid can be rebuilt between press and release
let cardGridHtml = "", cardTap = null;
$("cardGrid").addEventListener("pointerdown", e=>{ const f = e.target.closest("[data-card]"); cardTap = f ? +f.dataset.card : null; });
$("cardGrid").addEventListener("click", e=>{ const f = e.target.closest("[data-card]"), i = f ? +f.dataset.card : cardTap; cardTap = null; if (i != null) openPostcard(i); });
$("cardGrid").addEventListener("keydown", e=>{ const f = e.target.closest("[data-card]"); if (f && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); openPostcard(+f.dataset.card); } });
function takePostcard(id){
  // a snapshot of the whole campus, framed from the usual angle, kept as a small JPEG
  try {
    if (!renderer) return null;
    const keep = Object.assign({}, V.cam), keepUser = V.userCam;
    V.userCam = false; fitCamera(true);
    renderer.render(scene, camera);
    const w = 360, h = 240, c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d"), sw = cv.width, sh = cv.height, k = Math.max(w/sw, h/sh);
    g.drawImage(cv, (w - sw*k)/2, (h - sh*k)/2, sw*k, sh*k);
    const url = c.toDataURL("image/jpeg", 0.72);
    // and a bigger one for the postcard viewer (the last few campuses only: storage is small)
    const W = Math.min(1080, sw), H = Math.round(W*2/3), c2 = document.createElement("canvas"); c2.width = W; c2.height = H;
    const k2 = Math.max(W/sw, H/sh); c2.getContext("2d").drawImage(cv, (W - sw*k2)/2, (H - sh*k2)/2, sw*k2, sh*k2);
    const big = c2.toDataURL("image/jpeg", 0.78);
    Object.assign(V.cam, keep); V.userCam = keepUser; applyCamera();
    const all = loadCards(); all[id] = url;
    try { localStorage.setItem(CARD_KEY, JSON.stringify(all)); } catch(e){}
    const hd = loadCardsHD(); hd[id] = big;
    const keys = Object.keys(hd).map(Number).sort((a,b)=>b-a);
    for (const k of keys.slice(HD_KEEP)) delete hd[k];
    for (let n = HD_KEEP; n > 0; n--){
      try { localStorage.setItem(CARD_HD_KEY, JSON.stringify(hd)); break; }
      catch(e){ const ks = Object.keys(hd).map(Number).sort((a,b)=>a-b); if (ks.length > 1) delete hd[ks[0]]; else break; }
    }
    return id;
  } catch(e){ return null; }
}
const esc = t => String(t).replace(/[&<>"]/g, c=>({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
function lineageText(name){
  // "pupil of Ivy Forte, a pupil of Clara Rubato (1830s)"
  const chain = lineage(name).slice(1);
  if (!chain.length) return "";
  const last = S.book.find(x=>x.name===chain[chain.length-1]);
  return "pupil of " + chain.map(esc).join(", a pupil of ") + (last ? ` (${ERAS[last.era||0].label})` : "");
}
function renderLegacy(){
  const ok = canPrestige(), p = prestigePreview(), cur = S.era||0, nx = p.next, N = ERAS[nx], fresh = nx === cur;
  // the next site
  $("nextEra").innerHTML = `
    <div class="era-tease ${fresh?"same":""}">
      <div class="era-year serif">${N.year || "?"}</div>
      <div><div class="era-name serif">${fresh ? "A fresh site for " + esc(N.name) : esc(N.name)}</div>
      <div class="era-blurb">${fresh ? (cur === ERAS.length-1 ? "There's nowhere higher than the clouds. Start again on a fresh island, with everything you've earned." : "The next era is still being built. You can start this one again on a bigger plot, with everything you've earned.") : esc(N.blurb)}</div></div>
    </div>
    <ul class="era-take">
      <li><b>+${p.gain} Legacy</b>: each one adds 10% to all practice and exam fees, for good.</li>
      ${p.mentors.length ? `<li><b>${p.mentors.map(m=>esc(m.name)).join(", ")}</b> ${p.mentors.length>1?"return":"returns"} as star teachers.</li>` : `<li>Your graduates come back as star teachers.</li>`}
      ${p.legend ? `<li><b>${esc(p.legend.name)}</b> becomes a legend: a bronze statue at the gate, and the recital hall takes their name.</li>` : `<li>Your most gifted graduate becomes a legend, with a statue at the gate.</li>`}
      <li>This campus is kept as a postcard.</li>
    </ul>`;
  $("prestigeName").textContent = fresh ? "Start again on a fresh site" : `Move to ${N.label}`;
  $("prestigeInfo").textContent = ok ? `You leave behind the students, the money and the buildings.` : `Graduate ${prestigeNeed()} students to LMusA first (you have ${S.alumni}).`;
  $("prestigeBtn").disabled = !ok;
  if (!prestigeArmed) $("prestigeBtn").textContent = fresh ? "Re-found" : "Move";
  $("legacyBig").textContent = S.legacy;
  // postcards: every campus so far, then the eras still to come
  const imgs = loadCards();
  const done = S.cards.map((c,i)=>[c,i]).reverse().map(([c,i])=>{
    const E = ERAS[c.era||0], img = c.img && imgs[c.img];
    return `<figure class="pc" data-card="${i}" tabindex="0" role="button" aria-label="Open the ${esc(E.label)} postcard">${img ? `<img src="${img}" alt="">` : `<div class="pc-blank serif">${E.label}</div>`}
      <span class="pc-stamp">${E.label}</span>
      <figcaption><i class="serif">Greetings from ${esc(E.name)}</i><small>${c.peak} students · ${c.alumni} graduates${c.legend ? " · " + esc(c.legend) : ""}</small></figcaption></figure>`;
  });
  const here = `<figure class="pc now"><div class="pc-blank serif">You are here</div><span class="pc-stamp">${ERAS[cur].label}</span>
      <figcaption><i class="serif">${esc(ERAS[cur].name)}</i><small>${S.students.length} students · ${S.alumni} graduates so far</small></figcaption></figure>`;
  const ahead = ERAS.map((E,i)=>i>cur ? `<figure class="pc locked"><div class="pc-blank serif">${E.built ? "?" : "Coming soon"}</div><span class="pc-stamp">${E.label}</span>
      <figcaption><i class="serif">${esc(E.name)}</i><small>${esc(E.place)}</small></figcaption></figure>` : "").join("");
  const grid = done.join("") + here + ahead;
  if (grid !== cardGridHtml){ $("cardGrid").innerHTML = grid; cardGridHtml = grid; }
  // the school's people: legends, star teachers, graduates with their teachers
  $("legendList").innerHTML = S.legends.length
    ? S.legends.map(l=>`<div class="grad-row"><span class="serif">${instrumentIcon(l.instrument||"violin",14)} <b>${esc(l.name)}</b></span><span class="dim">${ERAS[l.era||0].label} legend</span></div>`).join("")
    : `<p class="note">No legends yet. When you move, your most gifted graduate gets a statue.</p>`;
  $("mentorList").innerHTML = S.mentors.length
    ? S.mentors.map(m=>{ const n = S.students.filter(s=>s.mentor===m.name).length;
        return `<div class="grad-row"><span class="serif">${instrumentIcon(m.instrument||"violin",14)} <b>${esc(m.name)}</b></span><span class="dim">${n} pupil${n===1?"":"s"}</span></div>`; }).join("")
    : `<p class="note">Star teachers arrive when you move: your graduates, back to teach the next generation.</p>`;
  $("gradBoard").innerHTML = S.grads.length
    ? S.grads.map(x=>{ const lt = x.teacher ? lineageText(x.name) : "";
        return `<div class="grad-row col"><span class="serif">${instrumentIcon(x.instrument||"violin",14)} <b>${esc(x.name)}</b>, LMusA <span class="dim">· ${ERAS[x.era||0].label}</span></span>${lt ? `<span class="tree">${lt}</span>` : ""}</div>`; }).join("")
    : `<p class="note">No graduates yet. The brass plaque awaits its first name.</p>`;
}
// the moment you arrive somewhere new
function showEraCard(d){
  const E = ERAS[d.to], fresh = d.to === d.from;
  $("eraCard").innerHTML = `<div class="ec-inner">
    <div class="ec-year serif">${E.year || "?"}</div>
    <div class="ec-name serif">${fresh ? "A fresh site" : esc(E.name)}</div>
    <p class="ec-place">${fresh ? esc(E.name) + ", on a bigger plot." : "The school moves to " + esc(E.place) + ". " + esc(E.blurb)}</p>
    ${d.legend ? `<p class="ec-line"><b>${esc(d.legend.name)}</b> is cast in bronze at the gate. Recitals now play in <b>${esc(hallName())}</b>.</p>` : ""}
    ${d.mentors.length ? `<p class="ec-line">Back to teach: <b>${d.mentors.map(m=>esc(m.name)).join(", ")}</b>.</p>` : ""}
    <p class="ec-line">+${d.gain} Legacy · everything now earns ${Math.round(100*CONFIG.LEGACY_MULT*S.legacy)}% more</p>
    <button class="btn brass" id="ecGo">Open the doors</button></div>`;
  $("eraCard").classList.add("on");
  $("ecGo").onclick = ()=>{ $("eraCard").classList.remove("on"); };
}

/* ── student card ── */
const STAFF_SLOTS = 8, STAFF_START_X = 48, STAFF_SPACING = 17;
const STAFF_PITCHES = [
  {y:56,ledger:true},{y:51},{y:46},{y:41},{y:36},{y:31},{y:26},{y:21},
];
function noteMarkup(i){
  const x = STAFF_START_X + i*STAFF_SPACING, { y, ledger } = STAFF_PITCHES[i];
  const stemUp = y > 26, x2 = x + (stemUp ? 4 : -4), y2 = stemUp ? y-16 : y+16;
  return `<g class="staff-note">${ledger?`<line class="staff-ledger" x1="${x-7}" y1="${y}" x2="${x+7}" y2="${y}"/>`:""}`
    + `<line class="stem" x1="${x2}" y1="${y}" x2="${x2}" y2="${y2}"/>`
    + `<ellipse cx="${x}" cy="${y}" rx="4" ry="3" transform="rotate(-18 ${x} ${y})"/></g>`;
}
let stuNoteCount = -1;
function openStudent(s){
  stuOpen = s.id; stuNoteCount = -1;
  $("stuIco").innerHTML = instrumentIcon(s.instrument, 18);
  $("stuName").textContent = s.name;
  $("stuTalent").textContent = talentNotes(s.talent);
  showSheet("stuSheet"); stuOpen = s.id;
  renderStudent();
}
function renderStudent(){
  const s = S.students.find(x=>x.id===stuOpen);
  if (!s){ $("stuStatus").textContent = "No longer enrolled."; $("stuPep").disabled = true; $("stuEnter").disabled = true; return; }
  const rd = readiness(s);
  $("stuGrade").textContent = CONFIG.GRADES[s.grade];
  $("stuGrade").style.background = CONFIG.GRADE_COLORS[s.grade];
  $("stuReady").textContent = Math.floor(rd*100)+"%";
  const count = clamp(Math.floor(rd*STAFF_SLOTS), 0, STAFF_SLOTS);
  if (count !== stuNoteCount){ let h = ""; for (let i=0;i<count;i++) h += noteMarkup(i); $("stuNotes").innerHTML = h; stuNoteCount = count; }
  $("stuMotV").textContent = Math.floor(s.mot)+"%";
  $("stuMot").querySelector("i").style.width = s.mot+"%";
  $("stuMot").classList.toggle("low", s.mot<60 && s.mot>=CONFIG.MOT_LOW);
  $("stuMot").classList.toggle("crit", s.mot<CONFIG.MOT_LOW);
  $("stuMentor").textContent = s.mentor ? `Taught by ★ ${s.mentor}` : "";
  $("stuStatus").textContent =
    s.onBus ? (S.bus.phase==="away" ? "Sitting the exam. Fingers crossed." : `On the exam ${vehicle()}.`) :
    s.zeroT > 0 ? "Threatening to quit. A pep talk, quickly." :
    s.slack ? (s.mot < CONFIG.MOT_LOW ? "Sulking in the courtyard." : "Wandering the courtyard instead of practising.") :
    rd >= 1 ? `Ready for ${CONFIG.GRADES[s.grade]}. Banking extra for a High Distinction.` :
    `Practising in ${s.room===0 ? "the studio" : "practice room "+(s.room+1)}.`;
  $("stuPep").disabled = s.pepCd>0 || s.onBus;
  $("stuPep").textContent = s.pepCd>0 ? `Pep talk (${Math.ceil(s.pepCd)}s)` : "Pep talk";
  const can = canEnter(s);
  $("stuEnter").disabled = !can;
  $("stuEnter").textContent = s.onBus ? "On the bus ✓" : !windowOpen() ? `${vehicle()[0].toUpperCase()+vehicle().slice(1)} not here` : rd>=1 ? "Enter exam" : rd>=CONFIG.EXAM_MIN_READY ? "Enter early" : "Not ready";
}
$("stuPep").onclick = ()=>{ const s = S.students.find(x=>x.id===stuOpen); if (s) pep(s); renderStudent(); };
$("stuEnter").onclick = ()=>{ const s = S.students.find(x=>x.id===stuOpen); if (s && enterExam(s)) sndClick(); renderStudent(); };

/* ── controls ── */
$("buildBtn").onclick = ()=>showSheet(openSheet==="buildSheet" ? null : "buildSheet");
$("officeBtn").onclick = ()=>showSheet(openSheet==="officeSheet" ? null : "officeSheet");
$("masterBtn").onclick = masterclass;
$("residencyBtn").onclick = ()=>{ const n = seniorCount(); if (residency()){ sndArp && sndArp([523,659,784]); toast(`🎻 A guest virtuoso coaches ${n} senior student${n===1?"":"s"}: each is ${Math.round(RESIDENCY.BURST*100)}% further through their year.`, "gold"); } };
$("recitalBtn").onclick = ()=>recital(false);
$("sendBtn").onclick = ()=>{ const n = sendReady(); if (n) { sndArp([392,494,587]); } };
// the HUD ♪ silences everything at once; Office → Settings switches effects and music separately
function syncMute(){
  const off = muted || (!sfxOn && !musicOn);
  $("muteBtn").style.opacity = off ? 0.35 : 1; $("muteBtn").textContent = off ? "♪̸" : "♪"; $("muteBtn").setAttribute("aria-pressed", off);
  for (const [id, on] of [["sfxBtn", sfxOn], ["musicBtn", musicOn]]){
    const b = $(id); if (!b) continue;
    b.textContent = on ? "On" : "Off"; b.classList.toggle("owned", on); b.setAttribute("aria-pressed", on);
  }
  $("soundNote").textContent = muted ? "Sound is muted from the ♪ in the top bar; these take effect when you turn it back on." : "";
  syncAudio();
}
function saveSound(){ try { localStorage.setItem(MUTE_KEY, muted ? "1" : "0"); localStorage.setItem(SFX_KEY, sfxOn ? "1" : "0"); localStorage.setItem(MUSIC_KEY, musicOn ? "1" : "0"); } catch(e){} }
$("muteBtn").onclick = ()=>{
  // unmuting with both switches off turns both back on, so the button always does something
  if (muted || (!sfxOn && !musicOn)){ muted = false; if (!sfxOn && !musicOn){ sfxOn = musicOn = true; } }
  else muted = true;
  ac() && AC.state === "suspended" && AC.resume();
  saveSound(); syncMute();
};
$("sfxBtn").onclick = ()=>{ sfxOn = !sfxOn; ac() && AC.state === "suspended" && AC.resume(); saveSound(); syncMute(); if (sfxOn) sndClick(); };
$("musicBtn").onclick = ()=>{ musicOn = !musicOn; ac() && AC.state === "suspended" && AC.resume(); saveSound(); syncMute(); };
let prestigeArmed = false;
$("prestigeBtn").onclick = ()=>{
  if (!canPrestige()) return;
  if (!prestigeArmed){ prestigeArmed = true; $("prestigeBtn").textContent = "Sure?"; setTimeout(()=>{ prestigeArmed = false; sheetDirty = true; }, 3000); return; }
  prestigeArmed = false;
  const snap = takePostcard(S.stats.campuses+1);
  showSheet(null);
  prestige(snap);
  saveLocal();
};
$("exportBtn").onclick = ()=>{
  $("saveBox").value = encodeSave(); $("saveBox").select();
  const done = ()=>toast("Save code copied");
  if (navigator.clipboard) navigator.clipboard.writeText($("saveBox").value).then(done, ()=>toast("Save code ready — copy it"));
  else { try { document.execCommand("copy"); done(); } catch(e){ toast("Save code ready — copy it"); } }
};
$("importBtn").onclick = ()=>{
  try {
    const o = decodeSave($("saveBox").value);
    S = loadObject(o); emit("reset", {});
    applyOffline((Date.now() - (S.t||Date.now()))/1000);
    renderFx(); saveLocal(); showSheet(null); toast("Save loaded");
  } catch(e){ toast("That save code didn't parse", "red"); }
};
let resetArmed = false;
$("resetBtn").onclick = ()=>{
  if (!resetArmed){ resetArmed = true; $("resetBtn").textContent = "Tap again to erase everything"; setTimeout(()=>{ resetArmed=false; $("resetBtn").textContent="Start over"; }, 3000); return; }
  try { localStorage.removeItem(SAVE_KEY); } catch(e){}
  LOG.length = 0; S = newGame(); emit("reset", {}); enrolFree(); log("A fresh start. One piano, unreasonable optimism.");
  showSheet(null); renderFx(); saveLocal(); resetArmed = false; $("resetBtn").textContent = "Start over";
};

// the hold button
const hb = $("holdBtn");
// rooms full and a room affordable: the button builds one (and, held, enrols into it)
function quickRoom(){ return S.students.length >= capacity() && S.rooms < maxRooms() && S.money >= roomCost(); }
function holdStart(e){ e.preventDefault(); if (quickRoom()){ buyRoom(); sndClick && sndClick(); } V.holding = true; V.holdAcc = CONFIG.HOLD_GAP; hb.classList.add("on"); ac() && AC.state==="suspended" && AC.resume(); }
function holdEnd(){ V.holding = false; hb.classList.remove("on"); }
hb.addEventListener("pointerdown", e=>{ hb.setPointerCapture && hb.setPointerCapture(e.pointerId); holdStart(e); });
hb.addEventListener("pointerup", holdEnd);
hb.addEventListener("pointercancel", holdEnd);
hb.addEventListener("lostpointercapture", holdEnd);
hb.addEventListener("contextmenu", e=>e.preventDefault());
window.addEventListener("keydown", e=>{ if ((e.code==="Space"||e.code==="Enter") && document.activeElement===hb && !e.repeat){ holdStart(e); } });
window.addEventListener("keyup", e=>{ if (e.code==="Space"||e.code==="Enter") holdEnd(); });
function handleHold(dt){
  if (!V.holding) return;
  V.holdAcc += dt;
  while (V.holdAcc >= CONFIG.HOLD_GAP){
    V.holdAcc -= CONFIG.HOLD_GAP;
    if (S.students.length >= capacity()){ if (!V.fullWarned){ toast("Rooms are full — build another practice room."); V.fullWarned = true; setTimeout(()=>V.fullWarned=false, 4000); } V.holdAcc = 0; break; }
    if (!enrol(false)) { V.holdAcc = 0; break; }
  }
}

// taps on the scene (gestures live in view3d.js; a short, still press lands here)
function sceneTap(cx, cy){
  ac() && AC.state==="suspended" && AC.resume();
  const [wx,wy] = toWorld(cx, cy);
  // surprise
  if (S.surprise){
    const [sx,sy] = toScreen(S.surprise.x, S.surprise.y, 1);
    if (Math.hypot(sx-cx, sy-cy) < 24){
      const got = collectSurprise();
      if (got){ floatText(got.x, got.y-4, got.label, "#6E4E0E", { size:13, life:2 }); sndPickup(); }
      return;
    }
  }
  // nearest student, measured on screen against the middle of their body
  let best = null, bd = Math.max(22, 2.2*V.cam.z);
  for (const a of V.agents.values()){
    if (a.hidden) continue;
    const [sx,sy] = toScreen(a.x, a.y, 3);
    const d = Math.hypot(sx-cx, sy-cy);
    if (d < bd){ bd = d; best = a; }
  }
  if (best){
    const s = S.students.find(x=>x.id===best.id);
    if (s){
      if (s.slack && s.pepCd<=0){ pep(s); return; }      // tap a slacker = quick pep talk
      openStudent(s); return;
    }
  }
  // the next plot (its outline, or its floating label)
  if (S.rooms < maxRooms()){
    const sl = ROOM_SLOTS[S.rooms];
    const [lx,ly] = toScreen(sl.x+sl.w/2, sl.y+sl.h/2+4, 9.5);
    const onLabel = Math.abs(lx-cx) < 50 && cy > ly-34 && cy < ly+8;
    if (onLabel || (wx>=sl.x && wx<=sl.x+sl.w && wy>=sl.y && wy<=sl.y+sl.h)){
      if (!buyRoom()) toast(`A practice room costs ${fm$(roomCost())}.`);
    }
  }
}

/* ══════════════════════════════════════════════════════════
   BOOT & LOOP
══════════════════════════════════════════════════════════ */
function boot(){
  let loaded = false;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw){ S = loadObject(JSON.parse(raw)); loaded = true; }
  } catch(e){ S = null; }
  if (!S){ S = newGame(); }
  emit = onGameEvent;
  if (loaded){
    log("The academy reopens.");
    applyOffline((Date.now() - (S.t||Date.now()))/1000);
  } else {
    enrolFree();
    log("The academy opens. One student, one piano, one council grant, unreasonable optimism.");
    setTimeout(()=>ticker("Hold Enrol to welcome students in off the street."), 1200);
  }
  syncMute(); init3D(); resize(); renderFx(); renderHud();
  requestAnimationFrame(frame);
}
let lastT = performance.now(), acc = 0, uiAcc = 0, saveAcc = 0, hiddenAt = null;
// one bad frame must never stop the loop: an uncaught error here used to freeze the
// scene (no more pans or zooms) while the menus, which run on their own, carried on
let frameErrs = 0;
function frame(now){
  requestAnimationFrame(frame);
  try { frameBody(now); }
  catch(e){ if (frameErrs++ < 5) console.error("frame:", e); }
}
function frameBody(now){
  let dt = (now - lastT)/1000; lastT = now;
  dt = Math.min(dt, 0.25);
  V.t += dt;
  acc += dt;
  while (acc >= 0.1){ tick(0.1); acc -= 0.1; }
  handleHold(dt);
  stepCamera(dt);
  ambient(dt);
  updateRecital(dt); updateBand(dt); syncAgents(dt); updateExtras(dt); updateCars(dt); updateFloaters(dt);
  render(); updateAmbience();
  uiAcc += dt;
  if (uiAcc > 0.2){ uiAcc = 0; renderHud(); if (openSheet) { if (openSheet !== "buildSheet") sheetDirty = true; renderSheets(); } }
  saveAcc += dt;
  if (saveAcc > CONFIG.AUTOSAVE_S){ saveAcc = 0; saveLocal(); }
}
// refresh shop affordability without rebuilding rows every frame
setInterval(()=>{ if (openSheet === "buildSheet") { sheetDirty = true; renderSheets(); } }, 700);
document.addEventListener("visibilitychange", ()=>{
  if (document.hidden){ hiddenAt = Date.now(); saveLocal(); holdEnd(); }
  else if (hiddenAt){
    const away = (Date.now() - hiddenAt)/1000; hiddenAt = null;
    if (away > 30) applyOffline(away);
    else for (let t=0; t<away; t+=0.1) tick(0.1);
    lastT = performance.now();
  }
});
window.addEventListener("pagehide", saveLocal);
window.addEventListener("resize", resize);
window.addEventListener("orientationchange", ()=>setTimeout(resize, 250));
// The game handles its own pinch-zoom on the campus; stop the browser zooming the whole
// page (iOS Safari ignores user-scalable=no, but honours these).
for (const ev of ["gesturestart","gesturechange","gestureend"]) document.addEventListener(ev, e=>e.preventDefault(), { passive:false });
document.addEventListener("touchmove", e=>{ if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive:false });
let lastTouchEnd = 0;
document.addEventListener("touchend", e=>{
  const now = Date.now();
  if (now - lastTouchEnd < 320 && !e.target.closest(".sheet-body")) e.preventDefault();   // no double-tap zoom
  lastTouchEnd = now;
}, { passive:false });
document.getElementById("recenterBtn").addEventListener("click", ()=>{
  V.userCam = false; V.follow = null; document.getElementById("recenterBtn").style.display = "none"; fitCamera();
});

/* ── test/simulation hook ── */
window.__GE = { get S(){ return S; }, set S(v){ S = v; }, tick, newGame, enrol, buyRoom, hireTeacher, buyFacility, buyResearch, buyAuto,
  sendReady, masterclass, recital, residency, residencyCost, seniorCount, prestigeNeed, upgradeRooms, roomUpPlan, roomsAtTier, roomLv, pep, prestige, canPrestige, prestigePreview, maxRooms, ERAS, readiness, capacity, roomCost, teacherCost, fCost, rCost,
  supervises, coverage, netIncome, windowOpen, FACILITIES, RESEARCH, AUTOMATIONS, CONFIG, MAX_ROOMS, enrolFree,
  setEmit: f=>{ emit = f; } };

if (SIM_ONLY){ S = newGame(); } else boot();
