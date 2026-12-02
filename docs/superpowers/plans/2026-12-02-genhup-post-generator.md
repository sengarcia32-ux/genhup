# GenHup Post Generator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A local, no-install web app that generates Taglish-first social captions (feedback, maintenance, update, online status) in short or long form, with local photo upload, @mentions, and an auto-appended contact/reseller footer.

**Architecture:** Static site, no build step, opened straight from the filesystem. Because `file://` blocks ES module imports, every script is a classic script that attaches its API to a `window.GenHup` namespace and also exports via `module.exports` when loaded under Node, so the pure logic is unit-testable with `node --test` while `index.html` still works on a double-click.

**Tech Stack:** HTML, CSS, vanilla JS (ES2020), Canvas 2D for the poster, `node --test` for tests, no runtime dependencies.

**Spec:** `docs/superpowers/specs/2026-12-02-post-generator-design.md`

## Global Constraints

- No runtime dependencies, no build step, no backend. `index.html` must work from `file://`.
- Scripts are classic scripts (no `type="module"`), dual-exported to `window.GenHup.<name>` and `module.exports`.
- Output languages: `taglish` (default), `tagalog`, `english`. Tones: `chill`, `hype`, `pro`. Lengths: `short`, `long`.
- Post types: `feedback`, `maintenance`, `update`, `online`.
- Photos are read with `FileReader` only — no network upload, ever.
- Claude API calls go only to `https://api.anthropic.com/v1/messages` with header `anthropic-dangerous-direct-browser-access: true`, model `claude-opus-5`, and must fall back to the offline engine on any error.
- Poster canvas is 1080x1350.

## Review Focus

1. Empty optional fields must not leave placeholder text or dangling lines in the output — a line whose data is missing is dropped entirely.
2. Repeated generates with identical inputs must not return the same string twice in a row.
3. Mentions typed with stray commas, spaces, or a leading `@` must render as a clean `@Name` list.
4. A very long caption must still fit the poster (font shrink or truncation), not overflow the canvas.
5. Missing or invalid API key with AI mode on must silently fall back to the offline engine, not produce an empty post.

---

### Task 1: Template bank

**Files:**
- Create: `assets/js/templates.js`
- Test: `tests/templates.test.js`

**Interfaces:**
- Produces: `TEMPLATES[type][lang]` holding `{ short: string[], long: string[], pools: Record<string, string[]> }` where `short`/`long` entries are line-id sequences; `EMOJI[tone]`, `HASHTAGS[type]`, `FOOTER_LABELS[lang]`, `CONNECTORS[lang]`.

- [ ] **Step 1: Write the failing test** asserting every `type` x `lang` combination exists, that each `short`/`long` structure references only ids present in `pools`, and that every pool has at least 5 variants.
- [ ] **Step 2: Run `node --test tests/templates.test.js`** — expect FAIL (module not found).
- [ ] **Step 3: Write the bank** for all 4 types x 3 languages, with placeholders `{brand} {item} {client} {mentions} {window} {reason} {whatsnew} {hours} {slots} {date}`.
- [ ] **Step 4: Run the test** — expect PASS.
- [ ] **Step 5: Commit.**

### Task 2: Generator engine

**Files:**
- Create: `assets/js/generator.js`
- Test: `tests/generator.test.js`

**Interfaces:**
- Consumes: Task 1's `TEMPLATES`, `EMOJI`, `HASHTAGS`, `CONNECTORS`.
- Produces: `generatePost(opts) -> { headline, caption, body, footer, badge }` where `opts = { type, lang, tone, length, fields, mentions, footer, hashtags }`; `formatMentions(raw, lang) -> string`; `buildFooter(cfg, lang) -> string`.

- [ ] **Step 1: Write failing tests:** a line whose placeholder is empty is dropped; two consecutive calls with identical opts differ; `formatMentions(' ana, @ben ,, cj ', 'taglish')` returns `'@Ana, @Ben at @Cj'`; `buildFooter({}, 'taglish')` returns `''`.
- [ ] **Step 2: Run `node --test tests/generator.test.js`** — expect FAIL.
- [ ] **Step 3: Implement** slot picking with a per-pool recent-pick memory, placeholder interpolation, empty-line dropping, tone-based emoji density, and footer/hashtag assembly.
- [ ] **Step 4: Run the test** — expect PASS.
- [ ] **Step 5: Commit.**

### Task 3: Optional AI path

**Files:**
- Create: `assets/js/ai.js`
- Test: `tests/ai.test.js`

**Interfaces:**
- Consumes: Task 2's `generatePost` as the fallback.
- Produces: `generateWithAI(opts, apiKey, fetchImpl) -> Promise<result>`; `buildPrompt(opts) -> string`.

- [ ] **Step 1: Write failing tests:** no key returns the offline result; a rejected `fetchImpl` returns the offline result; a well-formed response returns its text as `caption`.
- [ ] **Step 2: Run** — expect FAIL.
- [ ] **Step 3: Implement** with injected `fetchImpl` (defaults to `window.fetch`) so it is testable under Node.
- [ ] **Step 4: Run the test** — expect PASS.
- [ ] **Step 5: Commit.**

### Task 4: Poster composer

**Files:**
- Create: `assets/js/poster.js`

**Interfaces:**
- Produces: `drawPoster(canvas, { image, badge, headline, caption, footer, theme })`; `wrapText(ctx, text, maxWidth) -> string[]`; `fitFont(ctx, lines, box) -> number`.

- [ ] **Step 1: Write a failing test** for `wrapText` and `fitFont` against a stub `ctx` whose `measureText` returns a fixed width per character: a long caption wraps at the width limit and the fitted font size shrinks when the text exceeds the box.
- [ ] **Step 2: Run** — expect FAIL.
- [ ] **Step 3: Implement** cover-fit image drawing, gradient scrim, badge pill, wrapped caption with fitted font, footer block.
- [ ] **Step 4: Run the test** — expect PASS.
- [ ] **Step 5: Commit.**

### Task 5: Page and styling

**Files:**
- Create: `index.html`, `assets/css/styles.css`

- [ ] **Step 1: Build the page:** four type tabs, per-type field groups, length/tone/language controls, mentions input, footer settings panel, photo dropzone with file input, preview pane, canvas, and Generate / Regenerate / Copy / Download buttons.
- [ ] **Step 2: Style it** for light and dark, usable at phone width.
- [ ] **Step 3: Open the file in the browser** and confirm the layout renders with no console errors.
- [ ] **Step 4: Commit.**

### Task 6: UI wiring

**Files:**
- Create: `assets/js/app.js`

**Interfaces:**
- Consumes: Tasks 2, 3, 4.

- [ ] **Step 1: Implement** tab switching, field visibility per type, generate/regenerate, clipboard copy, `FileReader` photo load with drag-and-drop, poster render, PNG download, and localStorage persistence of brand, contact, tone, language, and API key.
- [ ] **Step 2: Exercise every tab in the browser** — generate twice per type, confirm the two differ and no `{placeholder}` survives.
- [ ] **Step 3: Confirm** photo upload, poster download, and copy all work.
- [ ] **Step 4: Commit.**

### Task 7: Docs and publish

**Files:**
- Create: `README.md`, `package.json`, `.gitignore`

- [ ] **Step 1: Write the README** — what it is, how to open it, how to turn on AI mode, where settings live.
- [ ] **Step 2: Add `package.json`** with `"test": "node --test tests/"` and no dependencies; run it.
- [ ] **Step 3: `git init`, commit, create the GitHub repo with `gh repo create`, push.**
