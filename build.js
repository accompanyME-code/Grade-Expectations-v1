// Builds index.html from src/, inlining everything into one self-contained file:
//  - src/page.html          markup + CSS, with @@THREE@@ and @@JS@@ slots
//  - src/logic.js           game rules (no drawing; also runs headless with ?sim)
//  - src/view-shared.js     people, traffic, the bus, floaters, sound, event handling
//  - src/view3d.js          the Three.js diorama renderer
//  - src/ui.js              HUD, sheets, controls, boot and main loop
//  - vendor/three.min.js    Three.js r149 (MIT, see vendor/three.LICENSE)
// The reused v2 pieces (student names, excuses, examiner remarks, instrument
// icons, Bravura clef) are pulled straight out of legacy/v2.3.html, never retyped.
const fs = require("fs");
const path = require("path");
const R = p => fs.readFileSync(path.join(__dirname, p), "utf8");

const old = R("legacy/v2.3.html");
const DATA = old.match(/const DATA = \{[\s\S]*?\n\};/)[0];
const INSTRUMENTS = old.match(/const INSTRUMENTS = \[[\s\S]*?\n\];/)[0];
const CLEF = old.match(/class="staff-clef"[^>]*d="([^"]+)"/)[1];

const js = ["src/logic.js", "src/view-shared.js", "src/view3d.js", "src/view-eras.js", "src/view-later.js", "src/ui.js"].map(R).join("\n")
  .replace("/*@@DATA@@*/", () => DATA)
  .replace("/*@@INSTRUMENTS@@*/", () => INSTRUMENTS);
const three = R("vendor/three.min.js");
if (/<\/script/i.test(three) || /<\/script/i.test(js)) throw new Error("script would close early");

const out = R("src/page.html")
  .replace("@@THREE@@", () => three)
  .replace("@@JS@@", () => js)
  .split("@@CLEF@@").join(CLEF);
if (/@@[A-Z]+@@/.test(out.replace(three, ""))) throw new Error("unreplaced marker");
fs.writeFileSync(path.join(__dirname, "index.html"), out);
console.log("index.html", (out.length/1024).toFixed(0) + " KB");

// A shorter copy for reading and copying: identical game code, but Three.js is
// loaded from the jsDelivr CDN (the same r149 npm build) instead of inlined.
const lite = R("src/page.html")
  .replace("<script>@@THREE@@</script>", () => '<script src="https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js"></script>')
  .replace("@@JS@@", () => js)
  .split("@@CLEF@@").join(CLEF);
fs.writeFileSync(path.join(__dirname, "grade-expectations-source.html"), lite);
console.log("grade-expectations-source.html", (lite.length/1024).toFixed(0) + " KB");
