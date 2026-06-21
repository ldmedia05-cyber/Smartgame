/* =========================================================================
   Crosswords Ahoy!  —  by vbuild
   js/generator.js  —  crossword layout engine

   generateCrossword(words, targetCount, options) arranges a word list into an
   interlocking crossword and returns:
     { rows, cols, grid, clues }
   where grid is a 2D array (null = blank, letter string = fill) and each clue:
     { number, answer, clue, row, col, dir: "across"|"down", len }

   Runs several attempts and keeps the most complete, compact, balanced layout.
   A fresh shuffle every call means a brand-new puzzle each game.
   ========================================================================= */

(function (root, factory) {
  var api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.Generator = api;
    root.generateCrossword = api.generateCrossword;
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function shuffle(arr, rng) {
    rng = rng || Math.random;
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function key(r, c) {
    return r + "," + c;
  }

  // A single placement attempt over a prepared candidate list.
  function attempt(candidates) {
    var cells = {}; // "r,c" -> letter
    var placed = []; // { answer, clue, row, col, dir }

    function getCell(r, c) {
      return Object.prototype.hasOwnProperty.call(cells, key(r, c))
        ? cells[key(r, c)]
        : null;
    }

    // Validate & score a placement. Returns crossing count, or -1 if invalid.
    function evaluate(word, row, col, dir, isFirst) {
      var len = word.length;
      var dr = dir === "down" ? 1 : 0;
      var dc = dir === "across" ? 1 : 0;
      var crossings = 0;

      // Cell immediately before the word must be empty.
      if (getCell(row - dr, col - dc) !== null) return -1;
      // Cell immediately after the word must be empty.
      if (getCell(row + dr * len, col + dc * len) !== null) return -1;

      for (var i = 0; i < len; i++) {
        var r = row + dr * i;
        var c = col + dc * i;
        var existing = getCell(r, c);
        var letter = word.charAt(i);

        if (existing !== null) {
          if (existing !== letter) return -1; // conflict
          crossings++;
        } else {
          // Empty cell: its perpendicular neighbors must be empty,
          // otherwise we'd create illegal side-by-side adjacency.
          if (dir === "across") {
            if (getCell(r - 1, c) !== null || getCell(r + 1, c) !== null) {
              return -1;
            }
          } else {
            if (getCell(r, c - 1) !== null || getCell(r, c + 1) !== null) {
              return -1;
            }
          }
        }
      }

      if (!isFirst && crossings < 1) return -1;
      return crossings;
    }

    function commit(entry, row, col, dir) {
      var word = entry.a;
      var dr = dir === "down" ? 1 : 0;
      var dc = dir === "across" ? 1 : 0;
      for (var i = 0; i < word.length; i++) {
        cells[key(row + dr * i, col + dc * i)] = word.charAt(i);
      }
      placed.push({
        answer: word,
        clue: entry.c,
        row: row,
        col: col,
        dir: dir
      });
    }

    // Place first word horizontally at the origin.
    if (!candidates.length) return { placed: [], cells: cells };
    commit(candidates[0], 0, 0, "across");

    for (var w = 1; w < candidates.length; w++) {
      var entry = candidates[w];
      var word = entry.a;
      var best = null;

      // Scan every placed letter as a potential crossing point.
      for (var p = 0; p < placed.length; p++) {
        var pw = placed[p];
        var pdr = pw.dir === "down" ? 1 : 0;
        var pdc = pw.dir === "across" ? 1 : 0;
        var newDir = pw.dir === "across" ? "down" : "across";
        var ndr = newDir === "down" ? 1 : 0;
        var ndc = newDir === "across" ? 1 : 0;

        for (var li = 0; li < pw.answer.length; li++) {
          var pr = pw.row + pdr * li;
          var pc = pw.col + pdc * li;
          var ch = pw.answer.charAt(li);

          // Find positions in the new word that share this letter.
          for (var wi = 0; wi < word.length; wi++) {
            if (word.charAt(wi) !== ch) continue;
            var startRow = pr - ndr * wi;
            var startCol = pc - ndc * wi;
            var score = evaluate(word, startRow, startCol, newDir, false);
            if (score < 0) continue;
            // Prefer more crossings, then placements closer to origin (compact).
            var dist = Math.abs(startRow) + Math.abs(startCol);
            if (
              !best ||
              score > best.score ||
              (score === best.score && dist < best.dist)
            ) {
              best = {
                row: startRow,
                col: startCol,
                dir: newDir,
                score: score,
                dist: dist
              };
            }
          }
        }
      }

      if (best) {
        commit(entry, best.row, best.col, best.dir);
      }
    }

    return { placed: placed, cells: cells };
  }

  // Build a normalized grid + numbered clues from a placement result.
  function finalize(result) {
    var placed = result.placed;
    if (!placed.length) return null;

    var minR = Infinity,
      minC = Infinity,
      maxR = -Infinity,
      maxC = -Infinity;
    var k, parts;
    for (k in result.cells) {
      if (!Object.prototype.hasOwnProperty.call(result.cells, k)) continue;
      parts = k.split(",");
      var r = parseInt(parts[0], 10);
      var c = parseInt(parts[1], 10);
      if (r < minR) minR = r;
      if (c < minC) minC = c;
      if (r > maxR) maxR = r;
      if (c > maxC) maxC = c;
    }

    var rows = maxR - minR + 1;
    var cols = maxC - minC + 1;

    var grid = [];
    for (var gr = 0; gr < rows; gr++) {
      var line = [];
      for (var gc = 0; gc < cols; gc++) line.push(null);
      grid.push(line);
    }

    for (k in result.cells) {
      if (!Object.prototype.hasOwnProperty.call(result.cells, k)) continue;
      parts = k.split(",");
      grid[parseInt(parts[0], 10) - minR][parseInt(parts[1], 10) - minC] =
        result.cells[k];
    }

    // Shift placed coordinates into the normalized frame.
    var entries = placed.map(function (e) {
      return {
        answer: e.answer,
        clue: e.clue,
        row: e.row - minR,
        col: e.col - minC,
        dir: e.dir,
        len: e.answer.length
      };
    });

    // Assign clue numbers in reading order (top->bottom, left->right).
    // A cell starts a number if it begins an across and/or down word.
    var numberAt = {};
    var counter = 0;
    for (var rr = 0; rr < rows; rr++) {
      for (var cc = 0; cc < cols; cc++) {
        if (grid[rr][cc] === null) continue;
        var startsAcross =
          (cc === 0 || grid[rr][cc - 1] === null) &&
          cc + 1 < cols &&
          grid[rr][cc + 1] !== null;
        var startsDown =
          (rr === 0 || grid[rr - 1][cc] === null) &&
          rr + 1 < rows &&
          grid[rr + 1][cc] !== null;
        if (startsAcross || startsDown) {
          counter++;
          numberAt[key(rr, cc)] = counter;
        }
      }
    }

    var clues = entries.map(function (e) {
      return {
        number: numberAt[key(e.row, e.col)] || 0,
        answer: e.answer,
        clue: e.clue,
        row: e.row,
        col: e.col,
        dir: e.dir,
        len: e.len
      };
    });

    // Sort clues by number then direction for a tidy list.
    clues.sort(function (a, b) {
      if (a.number !== b.number) return a.number - b.number;
      return a.dir === b.dir ? 0 : a.dir === "across" ? -1 : 1;
    });

    return { rows: rows, cols: cols, grid: grid, clues: clues };
  }

  // Score a finalized layout: more words first, then compact & balanced.
  function layoutScore(layout, targetCount) {
    var placedCount = layout.clues.length;
    var area = layout.rows * layout.cols;
    var balance = Math.abs(layout.rows - layout.cols);
    // Higher is better. Reward placed words heavily; penalize area & imbalance.
    return placedCount * 1000 - area - balance * 5;
  }

  /**
   * Generate an interlocking crossword.
   * @param {Array} words  list of { a, c } entries (answers UPPERCASE, A-Z only)
   * @param {number} targetCount  how many words to place
   * @param {Object} [options]  { attempts, extras, rng }
   * @returns {{rows:number, cols:number, grid:Array, clues:Array}}
   */
  function generateCrossword(words, targetCount, options) {
    options = options || {};
    var attempts = options.attempts || 60;
    var extras = options.extras == null ? 5 : options.extras;
    var rng = options.rng || Math.random;

    var clean = words
      .filter(function (e) {
        return e && typeof e.a === "string" && /^[A-Z]+$/.test(e.a);
      })
      .map(function (e) {
        return { a: e.a, c: e.c };
      });

    targetCount = Math.min(targetCount, clean.length);

    var best = null;
    var bestScore = -Infinity;

    for (var t = 0; t < attempts; t++) {
      // Fresh shuffle each attempt; take target + a few extras.
      var pool = shuffle(clean, rng).slice(0, targetCount + extras);
      // Most attempts sort longest-first (denser interlocks); the rest keep the
      // shuffled order to add ordering diversity so short-word sets still fill.
      if (t % 3 !== 0) {
        pool.sort(function (a, b) {
          return b.a.length - a.a.length;
        });
      }

      var res = attempt(pool);

      // Trim to target word count (keep order placed = best interlocks first).
      if (res.placed.length > targetCount) {
        var keep = res.placed.slice(0, targetCount);
        // Rebuild a cells map from the kept words only.
        var newCells = {};
        keep.forEach(function (e) {
          var dr = e.dir === "down" ? 1 : 0;
          var dc = e.dir === "across" ? 1 : 0;
          for (var i = 0; i < e.answer.length; i++) {
            newCells[key(e.row + dr * i, e.col + dc * i)] = e.answer.charAt(i);
          }
        });
        res = { placed: keep, cells: newCells };
      }

      var layout = finalize(res);
      if (!layout) continue;

      var score = layoutScore(layout, targetCount);
      if (score > bestScore) {
        bestScore = score;
        best = layout;
      }
      // Early out once we place everything in a nicely balanced grid.
      if (
        best &&
        best.clues.length >= targetCount &&
        Math.abs(best.rows - best.cols) <= 3 &&
        t >= 10
      ) {
        break;
      }
    }

    return best;
  }

  return {
    generateCrossword: generateCrossword,
    _shuffle: shuffle,
    _attempt: attempt,
    _finalize: finalize
  };
});
