/* =========================================================================
   Crosswords Ahoy!  —  by vbuild
   test-integration.js

   Plays through ALL 21 theme/level combinations. For each puzzle it solves
   every word using the "Reveal Word" feature, then asserts the win modal
   appears with solved == total.
   ========================================================================= */

const { loadGame, allCombos, assert } = require("./test-helpers");

async function main() {
  const { dom, window: win, CA } = await loadGame();
  const combos = allCombos(win);
  assert(combos.length === 21, "expected 21 combos, got " + combos.length);

  let passed = 0;

  for (const { themeId, levelId } of combos) {
    CA.startGame(themeId, levelId);
    const state = CA.getState();
    assert(state, themeId + "/" + levelId + ": no state");
    assert(state.total >= 2, themeId + "/" + levelId + ": too few clues");

    // Solve every word via Reveal Word.
    state.layout.clues.forEach((clue) => CA.revealClue(clue));

    const after = CA.getState();
    const modal = win.document.getElementById("modal-back");
    const modalShown = !modal.classList.contains("hidden");

    assert(after.won === true, themeId + "/" + levelId + ": did not register win");
    assert(modalShown, themeId + "/" + levelId + ": win modal not shown");
    assert(
      after.solved === after.total,
      themeId +
        "/" +
        levelId +
        ": solved " +
        after.solved +
        " != total " +
        after.total
    );

    passed++;
    const grid = after.rows + "x" + after.cols;
    console.log(
      "  ✓ " +
        themeId.padEnd(11) +
        levelId.padEnd(7) +
        "words=" +
        after.total +
        " grid=" +
        grid +
        " solved=" +
        after.solved +
        "/" +
        after.total
    );
  }

  console.log(
    "\nintegration: PASSED " + passed + "/" + combos.length + " puzzles 🎉"
  );
  win.close();
}

main().catch((err) => {
  console.error("\nintegration: FAILED");
  console.error(err);
  process.exit(1);
});
