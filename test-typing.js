/* =========================================================================
   Crosswords Ahoy!  —  by vbuild
   test-typing.js

   Plays through ALL 21 theme/level combinations by SIMULATING REAL KEYDOWN
   TYPING. For each clue it maps back to the answer and dispatches keydown
   events letter-by-letter, then asserts the win flow fires with a star
   rating (3 stars, since no hints/reveals were used).
   ========================================================================= */

const { loadGame, allCombos, assert } = require("./test-helpers");

function typeWord(win, CA, clue) {
  // Anchor the cursor at the clue's first cell, then type each letter.
  const state = CA.getState();
  const startCell = { row: clue.row, col: clue.col };
  CA.selectClue(clue, startCell);

  for (const ch of clue.answer) {
    const ev = new win.KeyboardEvent("keydown", {
      key: ch,
      bubbles: true,
      cancelable: true
    });
    win.document.dispatchEvent(ev);
  }
}

async function main() {
  const { window: win, CA } = await loadGame();
  const combos = allCombos(win);
  assert(combos.length === 21, "expected 21 combos, got " + combos.length);

  let passed = 0;

  for (const { themeId, levelId } of combos) {
    CA.startGame(themeId, levelId);
    let state = CA.getState();
    assert(state, themeId + "/" + levelId + ": no state");

    // Type every clue's answer with real keydown events.
    state.layout.clues.forEach((clue) => typeWord(win, CA, clue));

    state = CA.getState();
    const modal = win.document.getElementById("modal-back");
    const modalShown = !modal.classList.contains("hidden");

    assert(state.won === true, themeId + "/" + levelId + ": did not win by typing");
    assert(modalShown, themeId + "/" + levelId + ": win modal not shown");
    assert(
      state.solved === state.total,
      themeId + "/" + levelId + ": solved " + state.solved + " != " + state.total
    );

    // Star rating must be present; typing-only (no help) earns 3 stars.
    assert(state.result, themeId + "/" + levelId + ": no result computed");
    assert(
      state.result.stars >= 1 && state.result.stars <= 3,
      themeId + "/" + levelId + ": invalid star rating " + state.result.stars
    );
    assert(
      state.result.stars === 3,
      themeId +
        "/" +
        levelId +
        ": expected 3 stars with no help, got " +
        state.result.stars
    );

    const onStars = win.document.querySelectorAll("#modal-stars .star.on").length;
    assert(
      onStars === 3,
      themeId + "/" + levelId + ": modal shows " + onStars + " lit stars, expected 3"
    );

    passed++;
    console.log(
      "  ✓ " +
        themeId.padEnd(11) +
        levelId.padEnd(7) +
        "typed " +
        state.total +
        " words → " +
        state.result.stars +
        "★ score=" +
        state.result.score
    );
  }

  console.log("\ntyping: PASSED " + passed + "/" + combos.length + " puzzles ⌨️🎉");
  win.close();
}

main().catch((err) => {
  console.error("\ntyping: FAILED");
  console.error(err);
  process.exit(1);
});
