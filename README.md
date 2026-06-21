# 🧩 Crosswords Ahoy! — _by vbuild™_

A fun, colorful, kid-friendly crossword game for **grade 6 and below**. Seven
playful themes, three difficulty levels, and a **brand-new puzzle generated
every time you start a game**.

> 💖 FOR MEENU AND AADU 💖
> A vbuild™ creation · Learn & have fun! 🌟

---

## ✨ Features

- **7 themes**, each with its own color palette and floating background emojis:
  ✏️ Everyday · 🎃 Halloween · 💝 Valentine's Day · 🎄 Christmas · 🚀 Outer Space ·
  🐠 Under the Sea · 🦁 Jungle Safari
- **3 difficulties**: Easy (·), Medium (··), Tricky (···) — shorter/longer words
  and more playful, riddle-style clues as you level up.
- **Smart generator**: shuffles a fresh word subset and builds a new interlocking
  layout every game, so no two plays are the same.
- **Kid-friendly play**: tap a clue, type with the keyboard, get a 💡 hint
  (max 3), reveal a word, or shuffle in a 🔀 new puzzle.
- **Win celebration**: confetti, a themed message, your time, score, and a
  1–3 ⭐ star rating.
- **Mobile-first**: responsive board, native keyboard support, big tap targets,
  and safe-area padding for notched phones.
- **100% static**: plain HTML, CSS, and vanilla JavaScript. No build step, no
  frameworks, no runtime dependencies.

---

## 🎮 How to play

1. **Pick a theme** — tap a theme card. The whole page recolors instantly.
2. **Pick a difficulty** — Easy, Medium, or Tricky.
3. Tap **Start Puzzle 🚀**.
4. **Tap a clue** (or a cell) to select a word. Tapping an intersection cell
   again toggles between **Across →** and **Down ↓**.
5. **Type letters** — the bright yellow cursor cell shows exactly where the next
   letter lands. The cursor auto-advances along the word.
   - **Backspace** clears / moves back · **Arrow keys** move · **Tab / Shift+Tab**
     jump between clues.
6. Use the tools:
   - **✓ Check** — flashes filled cells green (right) or red (wrong).
   - **💡 Hint** — reveals one letter in the current word (up to 3 times).
   - **Reveal Word** — fills the whole current word.
   - **🔀 New** — generates a fresh puzzle for the same theme/level.
7. **Solve every cell** to trigger the win celebration! 🎉
   - **Score** = (cells you solved yourself × 100) + time bonus
     `max(0, 600 − seconds × 2)`.
   - **Stars** depend on how much help you used — fewer hints/reveals = more ⭐.

---

## 🏃 Run locally

It's a static site, so any of these work:

**Option A — just open it**

```text
Open index.html in your browser.
```

**Option B — serve the folder** (recommended; some browsers restrict fonts on
`file://`)

```bash
npm start          # tiny built-in Node static server → http://localhost:8080
# or use anything you like:
python3 -m http.server 8080
npx serve .
```

---

## ☁️ Deploy (zero config)

The whole project is static, so it deploys as-is.

- **GitHub Pages**: push the repo, then in **Settings → Pages** choose your
  branch and the root (`/`) folder. Done.
- **Netlify**: drag-and-drop the folder, or connect the repo. Build command:
  _none_. Publish directory: `/` (root).
- **Vercel**: import the repo. Framework preset: **Other**. Build command:
  _none_. Output directory: `./`.
- **Cloudflare Pages**: connect the repo. Build command: _none_. Output
  directory: `/`.

No environment variables, no build step.

---

## 🧪 Testing

Two Node + [jsdom](https://github.com/jsdom/jsdom) scripts load the **real**
`index.html`, run the actual scripts, and play through **all 21 theme/level
combinations**:

- `test-integration.js` — solves each puzzle via **Reveal Word** and asserts the
  win modal appears with `solved == total`.
- `test-typing.js` — maps each clue back to its answer and simulates **real
  keydown typing**, asserting the win flow and a 3-star rating.

```bash
npm install      # installs jsdom (the only devDependency)
npm test         # runs both suites for all 21 puzzles
```

Expected tail:

```text
integration: PASSED 21/21 puzzles 🎉
typing: PASSED 21/21 puzzles ⌨️🎉
```

---

## 🗂️ Project structure

```text
index.html            # markup, meta tags, fonts, favicon, screens & modal
css/styles.css        # 7 theme palettes, contrast rules, responsive layout
js/words.js           # word/clue data + difficulty config (Node-exportable)
js/generator.js       # crossword layout engine (Node-exportable)
js/game.js            # UI, input, scoring, hints, reveal, win flow
test-helpers.js       # shared jsdom loader for the tests
test-integration.js   # Reveal-Word playthrough of all 21 puzzles
test-typing.js        # keydown-typing playthrough of all 21 puzzles
package.json          # "test" script + jsdom devDependency
.gitignore            # ignores node_modules and lockfiles
```

`words.js` and `generator.js` use a small UMD wrapper, so they work both in the
browser (as globals) and in Node (`module.exports`) for unit testing.

---

## ➕ Add words & themes

### Add words to an existing theme/level

Edit `js/words.js`. Each level is a list of entries:

```js
{ a: "PLANET", c: "A big round world that orbits a star" }
```

- `a` — the **ANSWER** in UPPERCASE, letters **A–Z only**, no spaces.
- `c` — the **clue** text.

Keep ~12 entries per level so the generator can pick a fresh subset each game.
Difficulty guidance: **easy** 3–5 letters / very direct clues · **medium**
4–7 letters / playful clues · **tricky** 5–9 letters / riddle-style clues.

> Tip: short words interlock best when they **share common letters** (vowels,
> `S`, `T`, `N`, `R`). If a level rarely fills to its target count, swap in a few
> words with more shared letters.

### Add a brand-new theme

1. In `js/words.js`, add a new key to `THEMES`:

   ```js
   myTheme: {
     name: "My Theme",
     emoji: "🌈",
     blurb: "A short, fun one-liner.",
     levels: {
       easy:   [ /* 12 entries */ ],
       medium: [ /* 12 entries */ ],
       tricky: [ /* 12 entries */ ]
     }
   }
   ```

2. In `css/styles.css`, add a palette block:

   ```css
   body[data-theme="myTheme"] {
     --bg1: #...; --bg2: #...;
     --surface: #...; --surface-2: #...;
     --text: #...; --muted: #...;
     --accent: #...; --accent-2: #...; --accent-ink: #...;
     --ring: #...; --sel: #...;
   }
   ```

   > **Contrast note:** crossword cells are always light, so cell letters and
   > clue numbers use a **fixed dark** color (`--cell-ink`) and the cursor cell
   > uses a **fixed bright yellow** (`--cursor-bg`). Don't tie those to a theme
   > variable, or dark themes would show invisible text.

3. (Optional) Add floating decoration emojis for the theme in the `DECO` map in
   `js/game.js`.

The theme automatically appears as a card on the setup screen and is covered by
the tests.

### Tune the difficulty targets

Edit `DIFFICULTIES` in `js/words.js` — each entry is
`{ id, label, stars, words }` where `words` is the target number of words placed.

---

## 📄 License

MIT © vbuild™
