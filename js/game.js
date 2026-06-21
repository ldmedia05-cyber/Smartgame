/* =========================================================================
   Crosswords Ahoy!  —  by vbuild
   js/game.js  —  UI, input, scoring, hints, reveal, win flow

   Exposes window.CA (a small API) for debugging and the test harness:
     CA.startGame(themeId, levelId)  -> build & show a puzzle
     CA.newPuzzle()                  -> regenerate same theme/level
     CA.getState()                   -> current game state
     CA.selectClue(clue)             -> activate a clue (by layout clue object)
     CA.revealClue(clue)             -> fill one clue (counts as revealed)
     CA.revealAll()                  -> fill every clue (used by integration test)
     CA.backToMenu()                 -> return to setup screen
   ========================================================================= */

(function () {
  "use strict";

  // ----- Resolve data (browser globals or, under tests, prefetched) -------
  var THEMES = (typeof window !== "undefined" && window.THEMES) || null;
  var DIFFICULTIES =
    (typeof window !== "undefined" && window.DIFFICULTIES) || null;
  var generateCrossword =
    (typeof window !== "undefined" && window.generateCrossword) || null;

  // ----- Browser-only API guards (no-op under jsdom) ----------------------
  function safeScrollIntoView(el) {
    if (el && typeof el.scrollIntoView === "function") {
      try {
        el.scrollIntoView({ block: "nearest", inline: "nearest" });
      } catch (e) {
        /* ignore */
      }
    }
  }
  function prefersReducedMotion() {
    try {
      return (
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
    } catch (e) {
      return false;
    }
  }

  // ----- Decoration emoji per theme --------------------------------------
  var DECO = {
    regular: ["✏️", "📚", "🍎", "⭐️", "🎒", "📝"],
    halloween: ["🎃", "👻", "🦇", "🕷️", "🕸️", "🌙"],
    valentines: ["💝", "💖", "🌹", "💕", "💗", "💞"],
    christmas: ["🎄", "⛄️", "🎁", "❄️", "⭐️", "🔔"],
    space: ["🚀", "⭐️", "🪐", "🌟", "👽", "🌙"],
    ocean: ["🐠", "🐙", "🐚", "🌊", "🐬", "⭐️"],
    jungle: ["🦁", "🌴", "🐒", "🦜", "🍃", "🐍"]
  };

  // ----- DOM refs (populated on init) ------------------------------------
  var el = {};
  function $(id) {
    return document.getElementById(id);
  }

  // ----- Selection + game state ------------------------------------------
  var sel = { themeId: "regular", levelId: "easy" };
  var state = null;
  var timerId = null;

  // =======================================================================
  //  SETUP SCREEN
  // =======================================================================
  function buildSetup() {
    var tg = el.themeGrid;
    tg.innerHTML = "";
    Object.keys(THEMES).forEach(function (id) {
      var t = THEMES[id];
      var card = document.createElement("button");
      card.className = "card" + (id === sel.themeId ? " selected" : "");
      card.type = "button";
      card.setAttribute("role", "radio");
      card.setAttribute("aria-checked", id === sel.themeId ? "true" : "false");
      card.dataset.theme = id;
      card.innerHTML =
        '<span class="emoji">' +
        t.emoji +
        '</span><span class="label">' +
        t.name +
        '</span><span class="sub">' +
        t.blurb +
        "</span>";
      card.addEventListener("click", function () {
        sel.themeId = id;
        applyTheme(id);
        markSelected(tg, card);
      });
      tg.appendChild(card);
    });

    var dg = el.diffGrid;
    dg.innerHTML = "";
    DIFFICULTIES.forEach(function (d) {
      var card = document.createElement("button");
      card.className = "card" + (d.id === sel.levelId ? " selected" : "");
      card.type = "button";
      card.setAttribute("role", "radio");
      card.setAttribute("aria-checked", d.id === sel.levelId ? "true" : "false");
      card.dataset.level = d.id;
      card.innerHTML =
        '<span class="stars">' +
        d.stars +
        '</span><span class="label">' +
        d.label +
        '</span><span class="sub">' +
        d.words +
        " words</span>";
      card.addEventListener("click", function () {
        sel.levelId = d.id;
        markSelected(dg, card);
      });
      dg.appendChild(card);
    });

    applyTheme(sel.themeId);
  }

  function markSelected(grid, card) {
    Array.prototype.forEach.call(grid.children, function (c) {
      c.classList.remove("selected");
      c.setAttribute("aria-checked", "false");
    });
    card.classList.add("selected");
    card.setAttribute("aria-checked", "true");
  }

  function applyTheme(id) {
    document.body.setAttribute("data-theme", id);
    var t = THEMES[id];
    if (el.themeColor) {
      // Sync the browser theme-color with the active accent.
      var accent = getComputedStyle(document.body)
        .getPropertyValue("--accent")
        .trim();
      if (accent) el.themeColor.setAttribute("content", accent);
    }
    buildDeco(id);
  }

  function buildDeco(id) {
    if (!el.deco) return;
    el.deco.innerHTML = "";
    var emojis = DECO[id] || DECO.regular;
    var count = 14;
    for (var i = 0; i < count; i++) {
      var s = document.createElement("span");
      s.textContent = emojis[i % emojis.length];
      s.style.left = Math.round(Math.random() * 96) + "%";
      s.style.top = Math.round(Math.random() * 92) + "%";
      var dur = 7 + Math.random() * 9;
      s.style.animationDuration = dur.toFixed(2) + "s";
      s.style.animationDelay = (-Math.random() * dur).toFixed(2) + "s";
      el.deco.appendChild(s);
    }
  }

  // =======================================================================
  //  BUILD A PUZZLE
  // =======================================================================
  function buildPuzzle(themeId, levelId) {
    var theme = THEMES[themeId];
    var diff = DIFFICULTIES.filter(function (d) {
      return d.id === levelId;
    })[0];
    var words = theme.levels[levelId];

    // Fresh shuffle every call -> a new set of words / layout each game.
    var layout = generateCrossword(words, diff.words);
    // Extremely unlikely fallback: retry a couple of times.
    var tries = 0;
    while ((!layout || layout.clues.length < 2) && tries < 5) {
      layout = generateCrossword(words, diff.words);
      tries++;
    }

    // Build cell model.
    var rows = layout.rows,
      cols = layout.cols;
    var cellMap = [];
    for (var r = 0; r < rows; r++) {
      var line = [];
      for (var c = 0; c < cols; c++) {
        if (layout.grid[r][c] === null) {
          line.push(null);
        } else {
          line.push({
            row: r,
            col: c,
            solution: layout.grid[r][c],
            input: "",
            num: 0,
            across: null,
            down: null,
            revealed: false,
            el: null
          });
        }
      }
      cellMap.push(line);
    }

    // Attach clue numbers + per-cell clue refs.
    var acrossClues = [];
    var downClues = [];
    layout.clues.forEach(function (clue) {
      var start = cellMap[clue.row][clue.col];
      if (start && !start.num) start.num = clue.number;
      var cells = clueCells(clue);
      clue.cells = cells;
      cells.forEach(function (rc) {
        var cell = cellMap[rc.row][rc.col];
        if (clue.dir === "across") cell.across = clue;
        else cell.down = clue;
      });
      if (clue.dir === "across") acrossClues.push(clue);
      else downClues.push(clue);
    });

    acrossClues.sort(byNumber);
    downClues.sort(byNumber);

    var totalCells = 0;
    for (var rr = 0; rr < rows; rr++)
      for (var cc = 0; cc < cols; cc++) if (cellMap[rr][cc]) totalCells++;

    state = {
      themeId: themeId,
      levelId: levelId,
      theme: theme,
      diff: diff,
      layout: layout,
      cellMap: cellMap,
      rows: rows,
      cols: cols,
      acrossClues: acrossClues,
      downClues: downClues,
      totalCells: totalCells,
      total: layout.clues.length,
      solved: 0,
      activeClue: null,
      cursor: null,
      dir: "across",
      hintsLeft: 3,
      revealed: {}, // "r,c" -> true
      lastClickKey: null,
      startTime: Date.now(),
      elapsed: 0,
      won: false
    };

    renderBoard();
    renderClueLists();
    updatePills();
    startTimer();

    // Activate the first across clue (fallback to first clue overall).
    var first = acrossClues[0] || downClues[0] || layout.clues[0];
    if (first) selectClue(first);
  }

  function byNumber(a, b) {
    return a.number - b.number;
  }

  function clueCells(clue) {
    var cells = [];
    var dr = clue.dir === "down" ? 1 : 0;
    var dc = clue.dir === "across" ? 1 : 0;
    for (var i = 0; i < clue.len; i++) {
      cells.push({ row: clue.row + dr * i, col: clue.col + dc * i });
    }
    return cells;
  }

  // =======================================================================
  //  RENDER
  // =======================================================================
  function renderBoard() {
    var board = el.board;
    board.innerHTML = "";
    board.style.gridTemplateColumns = "repeat(" + state.cols + ", 1fr)";
    board.style.setProperty("--board-w", state.cols * 46 + "px");

    for (var r = 0; r < state.rows; r++) {
      for (var c = 0; c < state.cols; c++) {
        var cell = state.cellMap[r][c];
        var div = document.createElement("div");
        if (!cell) {
          div.className = "cell blank";
          board.appendChild(div);
          continue;
        }
        div.className = "cell";
        div.dataset.row = r;
        div.dataset.col = c;
        if (cell.num) {
          var num = document.createElement("span");
          num.className = "clue-num";
          num.textContent = cell.num;
          div.appendChild(num);
        }
        var letter = document.createElement("span");
        letter.className = "letter";
        letter.textContent = cell.input;
        div.appendChild(letter);
        cell.el = div;
        cell.letterEl = letter;
        div.addEventListener("click", onCellClick);
        board.appendChild(div);
      }
    }
  }

  function renderClueLists() {
    el.acrossList.innerHTML = "";
    el.downList.innerHTML = "";
    state.acrossClues.forEach(function (clue) {
      el.acrossList.appendChild(makeClueRow(clue));
    });
    state.downClues.forEach(function (clue) {
      el.downList.appendChild(makeClueRow(clue));
    });
  }

  function makeClueRow(clue) {
    var row = document.createElement("div");
    row.className = "clue";
    row.dataset.num = clue.number;
    row.dataset.dir = clue.dir;
    row.innerHTML =
      '<span class="cnum">' +
      clue.number +
      "</span><span>" +
      escapeHtml(clue.clue) +
      "</span>";
    row.addEventListener("click", function () {
      selectClue(clue);
      focusProxy();
    });
    clue.rowEl = row;
    return row;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function updatePills() {
    el.themePill.textContent = state.theme.emoji + " " + state.theme.name;
    el.levelPill.textContent = state.diff.stars + " " + state.diff.label;
    el.solvedPill.textContent = "✅ " + state.solved + "/" + state.total;
    el.hintBtn.textContent = "💡 Hint (" + state.hintsLeft + ")";
    el.hintBtn.disabled = state.hintsLeft <= 0;
  }

  // =======================================================================
  //  SELECTION + HIGHLIGHTS
  // =======================================================================
  function selectClue(clue, preferredCell) {
    state.activeClue = clue;
    state.dir = clue.dir;
    var target =
      preferredCell ||
      firstEmptyCellOf(clue) ||
      state.cellMap[clue.row][clue.col];
    state.cursor = { row: target.row, col: target.col };
    refreshHighlights();
    updateCurrentClueBar();
    var cell = state.cellMap[state.cursor.row][state.cursor.col];
    if (cell && cell.el) safeScrollIntoView(cell.el);
  }

  function firstEmptyCellOf(clue) {
    var cells = clue.cells;
    for (var i = 0; i < cells.length; i++) {
      var cell = state.cellMap[cells[i].row][cells[i].col];
      if (!cell.input) return cell;
    }
    return null;
  }

  function refreshHighlights() {
    // Clear
    for (var r = 0; r < state.rows; r++) {
      for (var c = 0; c < state.cols; c++) {
        var cell = state.cellMap[r][c];
        if (cell && cell.el) cell.el.classList.remove("in-word", "cursor");
      }
    }
    if (!state.activeClue) return;
    state.activeClue.cells.forEach(function (rc) {
      var cell = state.cellMap[rc.row][rc.col];
      if (cell && cell.el) cell.el.classList.add("in-word");
    });
    if (state.cursor) {
      var cur = state.cellMap[state.cursor.row][state.cursor.col];
      if (cur && cur.el) cur.el.classList.add("cursor");
    }
    // Active clue in lists
    var rows = document.querySelectorAll(".clue.active");
    Array.prototype.forEach.call(rows, function (x) {
      x.classList.remove("active");
    });
    if (state.activeClue.rowEl) state.activeClue.rowEl.classList.add("active");
  }

  function updateCurrentClueBar() {
    if (!state.activeClue) {
      el.ccNum.textContent = "—";
      el.ccText.textContent = "Pick a clue to begin!";
      return;
    }
    var arrow = state.activeClue.dir === "across" ? "→" : "↓";
    el.ccNum.textContent = state.activeClue.number + " " + arrow;
    el.ccText.textContent = state.activeClue.clue;
  }

  // =======================================================================
  //  INPUT
  // =======================================================================
  function onCellClick(e) {
    var div = e.currentTarget;
    var r = parseInt(div.dataset.row, 10);
    var c = parseInt(div.dataset.col, 10);
    var cell = state.cellMap[r][c];
    if (!cell) return;
    var clickKey = r + "," + c;

    var sameCell = state.lastClickKey === clickKey;
    var wantDir = state.dir;

    if (cell.across && cell.down) {
      // Toggle direction when re-clicking the same intersection cell.
      if (sameCell) wantDir = state.dir === "across" ? "down" : "across";
    } else if (cell.across) {
      wantDir = "across";
    } else if (cell.down) {
      wantDir = "down";
    }

    var clue = wantDir === "across" ? cell.across : cell.down;
    if (!clue) clue = cell.across || cell.down;
    state.lastClickKey = clickKey;
    selectClue(clue, cell);
    focusProxy();
  }

  function handleKeydown(e) {
    if (!state || state.won) return;
    var key = e.key;
    if (!key) return;

    if (key.length === 1 && /[a-zA-Z]/.test(key)) {
      state._lastLetterTs = Date.now();
      typeLetter(key.toUpperCase());
      e.preventDefault();
      return;
    }
    switch (key) {
      case "Backspace":
        handleBackspace();
        e.preventDefault();
        break;
      case "Delete":
        clearCursorCell();
        e.preventDefault();
        break;
      case "ArrowLeft":
        moveCursor(0, -1);
        e.preventDefault();
        break;
      case "ArrowRight":
        moveCursor(0, 1);
        e.preventDefault();
        break;
      case "ArrowUp":
        moveCursor(-1, 0);
        e.preventDefault();
        break;
      case "ArrowDown":
        moveCursor(1, 0);
        e.preventDefault();
        break;
      case "Tab":
        jumpClue(e.shiftKey ? -1 : 1);
        e.preventDefault();
        break;
      default:
        break;
    }
  }

  // Mobile fallback: native keyboards may send unreliable keydown codes, so
  // also read the proxy input's value. Dedupe against desktop keydown.
  function handleProxyInput() {
    var val = el.proxy.value;
    el.proxy.value = "";
    if (!val) return;
    if (state && Date.now() - (state._lastLetterTs || 0) < 60) return; // already handled
    for (var i = 0; i < val.length; i++) {
      var ch = val.charAt(i);
      if (/[a-zA-Z]/.test(ch)) typeLetter(ch.toUpperCase());
    }
  }

  function typeLetter(letter) {
    if (!state || !state.cursor) return;
    var cell = state.cellMap[state.cursor.row][state.cursor.col];
    if (!cell) return;
    cell.input = letter;
    cell.revealed = false; // typed by the player counts as their own
    delete state.revealed[cell.row + "," + cell.col];
    paintLetter(cell, true);
    advanceCursor();
    afterChange();
  }

  function paintLetter(cell, animate) {
    if (cell.letterEl) cell.letterEl.textContent = cell.input;
    if (cell.el) {
      cell.el.classList.remove("correct", "wrong");
      if (animate && !prefersReducedMotion()) {
        cell.el.classList.remove("filled");
        // reflow to restart animation
        void cell.el.offsetWidth;
        cell.el.classList.add("filled");
      }
    }
  }

  function advanceCursor() {
    var clue = state.activeClue;
    if (!clue) return;
    var idx = indexInClue(clue, state.cursor);
    if (idx < 0) return;
    if (idx + 1 < clue.cells.length) {
      var nc = clue.cells[idx + 1];
      state.cursor = { row: nc.row, col: nc.col };
      refreshHighlights();
      var cell = state.cellMap[nc.row][nc.col];
      if (cell && cell.el) safeScrollIntoView(cell.el);
    }
  }

  function indexInClue(clue, rc) {
    for (var i = 0; i < clue.cells.length; i++) {
      if (clue.cells[i].row === rc.row && clue.cells[i].col === rc.col)
        return i;
    }
    return -1;
  }

  function handleBackspace() {
    var cell = state.cellMap[state.cursor.row][state.cursor.col];
    if (cell && cell.input) {
      cell.input = "";
      paintLetter(cell, false);
      afterChange();
      return;
    }
    // Move back then clear.
    var clue = state.activeClue;
    if (!clue) return;
    var idx = indexInClue(clue, state.cursor);
    if (idx > 0) {
      var pc = clue.cells[idx - 1];
      state.cursor = { row: pc.row, col: pc.col };
      var prev = state.cellMap[pc.row][pc.col];
      prev.input = "";
      paintLetter(prev, false);
      refreshHighlights();
      afterChange();
    }
  }

  function clearCursorCell() {
    var cell = state.cellMap[state.cursor.row][state.cursor.col];
    if (cell) {
      cell.input = "";
      paintLetter(cell, false);
      afterChange();
    }
  }

  function moveCursor(dr, dc) {
    if (!state.cursor) return;
    var r = state.cursor.row;
    var c = state.cursor.col;
    // Step until a non-blank cell or out of bounds.
    for (var step = 0; step < Math.max(state.rows, state.cols); step++) {
      r += dr;
      c += dc;
      if (r < 0 || c < 0 || r >= state.rows || c >= state.cols) return;
      var cell = state.cellMap[r][c];
      if (cell) {
        state.cursor = { row: r, col: c };
        // Switch active clue if direction changed.
        var horizontal = dc !== 0;
        var want = horizontal ? cell.across : cell.down;
        if (want) {
          state.activeClue = want;
          state.dir = want.dir;
        }
        refreshHighlights();
        updateCurrentClueBar();
        if (cell.el) safeScrollIntoView(cell.el);
        return;
      }
    }
  }

  function jumpClue(delta) {
    var list = state.activeClue && state.activeClue.dir === "across"
      ? state.acrossClues
      : state.downClues;
    var all = state.acrossClues.concat(state.downClues);
    var i = all.indexOf(state.activeClue);
    if (i < 0) i = 0;
    var next = all[(i + delta + all.length) % all.length];
    if (next) {
      selectClue(next);
      focusProxy();
    }
  }

  function afterChange() {
    updateSolved();
    checkWin();
  }

  // =======================================================================
  //  TOOLS: Check / Hint / Reveal / New
  // =======================================================================
  function doCheck() {
    if (!state) return;
    var anyWrong = false;
    forEachCell(function (cell) {
      if (!cell.input) return;
      cell.el.classList.remove("correct", "wrong");
      if (cell.input === cell.solution) {
        cell.el.classList.add("correct");
      } else {
        cell.el.classList.add("wrong");
        anyWrong = true;
      }
    });
    setTimeout(function () {
      forEachCell(function (cell) {
        cell.el.classList.remove("correct", "wrong");
      });
      refreshHighlights();
    }, 950);
    return anyWrong;
  }

  function doHint() {
    if (!state || state.hintsLeft <= 0 || !state.activeClue) return;
    // Reveal first empty or first incorrect cell in the active word.
    var cells = state.activeClue.cells;
    var target = null;
    for (var i = 0; i < cells.length; i++) {
      var cell = state.cellMap[cells[i].row][cells[i].col];
      if (cell.input !== cell.solution) {
        target = cell;
        break;
      }
    }
    if (!target) return; // word already correct
    revealCell(target);
    state.hintsLeft--;
    updatePills();
    afterChange();
  }

  function revealCell(cell) {
    cell.input = cell.solution;
    cell.revealed = true;
    state.revealed[cell.row + "," + cell.col] = true;
    paintLetter(cell, true);
    if (cell.el) cell.el.classList.add("revealed");
  }

  function revealClue(clue) {
    clue.cells.forEach(function (rc) {
      var cell = state.cellMap[rc.row][rc.col];
      if (cell.input !== cell.solution) revealCell(cell);
    });
    afterChange();
  }

  function doRevealWord() {
    if (!state || !state.activeClue) return;
    revealClue(state.activeClue);
  }

  function revealAll() {
    if (!state) return;
    state.layout.clues.forEach(function (clue) {
      revealClue(clue);
    });
  }

  // =======================================================================
  //  SOLVED COUNT + WIN
  // =======================================================================
  function updateSolved() {
    var count = 0;
    state.layout.clues.forEach(function (clue) {
      var ok = true;
      for (var i = 0; i < clue.cells.length; i++) {
        var cell = state.cellMap[clue.cells[i].row][clue.cells[i].col];
        if (cell.input !== cell.solution) {
          ok = false;
          break;
        }
      }
      if (ok) count++;
    });
    state.solved = count;
    if (el.solvedPill)
      el.solvedPill.textContent = "✅ " + state.solved + "/" + state.total;
  }

  function allCorrect() {
    var ok = true;
    forEachCell(function (cell) {
      if (cell.input !== cell.solution) ok = false;
    });
    return ok;
  }

  function checkWin() {
    if (state.won) return;
    if (!allCorrect()) return;
    state.won = true;
    stopTimer();
    showWin();
  }

  function forEachCell(fn) {
    for (var r = 0; r < state.rows; r++) {
      for (var c = 0; c < state.cols; c++) {
        var cell = state.cellMap[r][c];
        if (cell) fn(cell);
      }
    }
  }

  // =======================================================================
  //  SCORING + WIN MODAL
  // =======================================================================
  function computeResult() {
    var secs = state.elapsed;
    var revealedCount = Object.keys(state.revealed).length;
    var selfCells = Math.max(0, state.totalCells - revealedCount);
    var timeBonus = Math.max(0, 600 - secs * 2);
    var score = selfCells * 100 + timeBonus;

    var stars;
    if (revealedCount === 0) stars = 3;
    else {
      var ratio = revealedCount / state.totalCells;
      stars = ratio <= 0.34 ? 2 : 1;
    }
    return { secs: secs, score: score, stars: stars, reveals: revealedCount };
  }

  function showWin() {
    var res = computeResult();
    state.result = res;

    var messages = [
      "You cracked every clue! 🌟",
      "Puzzle champion! 🏆",
      "Brain power level: AMAZING! 🧠",
      "Hooray! You did it! 🎉"
    ];
    var msg = messages[Math.floor(Math.random() * messages.length)];
    if (res.stars === 3) msg = "Perfect! No help needed — superstar! 🌟";

    el.modalTitle.textContent = state.theme.emoji + " You did it!";
    el.modalMsg.textContent = msg;
    el.modalTime.textContent = formatTime(res.secs);
    el.modalScore.textContent = String(res.score);

    var starsHtml = "";
    for (var i = 1; i <= 3; i++) {
      starsHtml +=
        '<span class="star ' +
        (i <= res.stars ? "on" : "off") +
        '">⭐️</span>';
    }
    el.modalStars.innerHTML = starsHtml;

    el.modalBack.classList.remove("hidden");
    launchConfetti();
  }

  function formatTime(secs) {
    var m = Math.floor(secs / 60);
    var s = secs % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function launchConfetti() {
    if (!el.confetti || prefersReducedMotion()) return;
    el.confetti.classList.remove("hidden");
    el.confetti.innerHTML = "";
    var colors = ["#ff5a6e", "#ffd83d", "#18b56a", "#5b8cff", "#b15bff", "#ff9a3d"];
    for (var i = 0; i < 80; i++) {
      var p = document.createElement("i");
      p.style.left = Math.random() * 100 + "%";
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = (1.8 + Math.random() * 1.8).toFixed(2) + "s";
      p.style.animationDelay = (Math.random() * 0.6).toFixed(2) + "s";
      p.style.transform = "rotate(" + Math.random() * 360 + "deg)";
      el.confetti.appendChild(p);
    }
    setTimeout(function () {
      if (el.confetti) el.confetti.classList.add("hidden");
    }, 4200);
  }

  // =======================================================================
  //  TIMER
  // =======================================================================
  function startTimer() {
    stopTimer();
    state.startTime = Date.now();
    state.elapsed = 0;
    tickTimer();
    timerId = setInterval(tickTimer, 1000);
  }
  function tickTimer() {
    if (!state) return;
    state.elapsed = Math.floor((Date.now() - state.startTime) / 1000);
    if (el.timerPill) el.timerPill.textContent = "⏱ " + formatTime(state.elapsed);
  }
  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  // =======================================================================
  //  SCREEN SWITCHING
  // =======================================================================
  function startGame(themeId, levelId) {
    sel.themeId = themeId || sel.themeId;
    sel.levelId = levelId || sel.levelId;
    applyTheme(sel.themeId);
    el.setupScreen.classList.add("hidden");
    el.gameScreen.classList.remove("hidden");
    hideModal();
    buildPuzzle(sel.themeId, sel.levelId);
    focusProxy();
  }

  function newPuzzle() {
    if (!state) return;
    hideModal();
    buildPuzzle(state.themeId, state.levelId);
    focusProxy();
  }

  function backToMenu() {
    stopTimer();
    hideModal();
    el.gameScreen.classList.add("hidden");
    el.setupScreen.classList.remove("hidden");
  }

  function hideModal() {
    if (el.modalBack) el.modalBack.classList.add("hidden");
    if (el.confetti) el.confetti.classList.add("hidden");
  }

  function focusProxy() {
    if (el.proxy && typeof el.proxy.focus === "function") {
      try {
        el.proxy.focus({ preventScroll: true });
      } catch (e) {
        try {
          el.proxy.focus();
        } catch (e2) {
          /* ignore */
        }
      }
    }
  }

  // =======================================================================
  //  INIT / WIRING
  // =======================================================================
  function init() {
    THEMES = window.THEMES;
    DIFFICULTIES = window.DIFFICULTIES;
    generateCrossword = window.generateCrossword;

    el = {
      deco: $("deco"),
      themeGrid: $("theme-grid"),
      diffGrid: $("diff-grid"),
      startBtn: $("start-btn"),
      setupScreen: $("setup-screen"),
      gameScreen: $("game-screen"),
      backBtn: $("back-btn"),
      themePill: $("theme-pill"),
      levelPill: $("level-pill"),
      timerPill: $("timer-pill"),
      solvedPill: $("solved-pill"),
      ccNum: $("cc-num"),
      ccText: $("cc-text"),
      board: $("board"),
      checkBtn: $("check-btn"),
      hintBtn: $("hint-btn"),
      revealBtn: $("reveal-btn"),
      newBtn: $("new-btn"),
      acrossList: $("across-list"),
      downList: $("down-list"),
      proxy: $("proxy-input"),
      modalBack: $("modal-back"),
      modalTitle: $("modal-title"),
      modalMsg: $("modal-msg"),
      modalStars: $("modal-stars"),
      modalTime: $("modal-time"),
      modalScore: $("modal-score"),
      againBtn: $("again-btn"),
      menuBtn: $("menu-btn"),
      confetti: $("confetti"),
      themeColor: document.querySelector('meta[name="theme-color"]')
    };

    buildSetup();

    el.startBtn.addEventListener("click", function () {
      startGame(sel.themeId, sel.levelId);
    });
    el.backBtn.addEventListener("click", backToMenu);
    el.checkBtn.addEventListener("click", doCheck);
    el.hintBtn.addEventListener("click", doHint);
    el.revealBtn.addEventListener("click", doRevealWord);
    el.newBtn.addEventListener("click", newPuzzle);
    el.againBtn.addEventListener("click", newPuzzle);
    el.menuBtn.addEventListener("click", backToMenu);

    document.addEventListener("keydown", handleKeydown);
    if (el.proxy) el.proxy.addEventListener("input", handleProxyInput);

    // Expose API for debugging + tests.
    window.CA = {
      THEMES: THEMES,
      DIFFICULTIES: DIFFICULTIES,
      startGame: startGame,
      newPuzzle: newPuzzle,
      backToMenu: backToMenu,
      getState: function () {
        return state;
      },
      selectClue: selectClue,
      revealClue: revealClue,
      revealAll: revealAll,
      doCheck: doCheck,
      doHint: doHint,
      typeLetter: typeLetter
    };
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }
})();
