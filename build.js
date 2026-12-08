// Builds index.html from src/game.html, pulling the reused pieces
// (names/excuses/examiner text, instrument icons, Bravura clef path)
// straight out of the v2.3 file so nothing is retyped by hand.
const fs = require("fs");
const path = require("path");
const root = __dirname;
const old = fs.readFileSync(path.join(root, "legacy/v2.3.html"), "utf8");
const tpl = fs.readFileSync(path.join(root, "src/game.html"), "utf8");

const DATA = old.match(/const DATA = \{[\s\S]*?\n\};/)[0];
const INSTRUMENTS = old.match(/const INSTRUMENTS = \[[\s\S]*?\n\];/)[0];
const CLEF = old.match(/class="staff-clef"[^>]*d="([^"]+)"/)[1];

let out = tpl
  .replace("/*@@DATA@@*/", () => DATA)
  .replace("/*@@INSTRUMENTS@@*/", () => INSTRUMENTS)
  .split("@@CLEF@@").join(CLEF);

if (/@@[A-Z]+@@/.test(out)) throw new Error("unreplaced marker");
fs.writeFileSync(path.join(root, "index.html"), out);
console.log("index.html", out.length, "bytes");
