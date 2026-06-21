/* =========================================================================
   Crosswords Ahoy!  —  by vbuild
   test-helpers.js  —  shared jsdom loader for the test scripts

   Loads the REAL index.html, inlines the three real script files, and boots
   the game inside jsdom so tests exercise the actual app (not a mock).
   ========================================================================= */

const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

function readFile(rel) {
  return fs.readFileSync(path.join(__dirname, rel), "utf8");
}

// Build an index.html with the external <script src> tags replaced by the
// real file contents inline, so jsdom runs them without any network/resource
// loading.
function buildInlineHtml() {
  let html = readFile("index.html");
  const scripts = ["js/words.js", "js/generator.js", "js/game.js"];
  scripts.forEach((src) => {
    const tag = new RegExp(
      '<script src="' + src.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '"></script>'
    );
    const code = readFile(src);
    html = html.replace(tag, "<script>\n" + code + "\n</script>");
  });
  return html;
}

// Boot the game in jsdom and resolve once window.CA is ready.
function loadGame() {
  return new Promise((resolve, reject) => {
    const html = buildInlineHtml();
    const dom = new JSDOM(html, {
      runScripts: "dangerously",
      pretendToBeVisual: true,
      url: "http://localhost/"
    });
    const win = dom.window;

    let tries = 0;
    const poll = () => {
      if (win.CA && win.THEMES && win.DIFFICULTIES) {
        resolve({ dom, window: win, CA: win.CA });
      } else if (tries++ > 200) {
        reject(new Error("Game failed to initialize (window.CA missing)"));
      } else {
        setTimeout(poll, 5);
      }
    };
    // Give DOMContentLoaded a chance to fire first.
    if (win.document.readyState === "complete") poll();
    else win.document.addEventListener("DOMContentLoaded", poll);
    setTimeout(poll, 0);
  });
}

// Enumerate all 21 theme/level combinations.
function allCombos(win) {
  const combos = [];
  Object.keys(win.THEMES).forEach((themeId) => {
    win.DIFFICULTIES.forEach((d) => {
      combos.push({ themeId, levelId: d.id });
    });
  });
  return combos;
}

function assert(cond, msg) {
  if (!cond) throw new Error("ASSERT FAILED: " + msg);
}

module.exports = { loadGame, allCombos, assert };
