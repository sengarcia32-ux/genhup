# GenHup — Post & Caption Generator (Design)

Date: 2026-12-02
Owner: sengarcia32-ux

## Intent and why

A seller/page owner needs to post constantly: client feedback, maintenance
notices, update notices, and "online na ako / open for orders" status. Writing
these by hand every time is slow and the posts start sounding identical, which
kills reach and attention. This tool turns a few fields into a ready-to-post
caption that looks freshly written each time, plus an optional poster image
built from a photo on the user's own computer.

The audience for the output is buyers and prospective resellers, so every post
ends with a contact / inquiries / resellership block.

## Goals

- Four post types: **Feedback**, **Maintenance**, **Update**, **Online status**.
- **Short** and **Long** variants for each, selectable.
- Output must vary meaningfully between generates — no obvious repetition.
- **Local photo upload** via a real file picker / drag-and-drop (never a URL).
- A **mentions** field: names typed in get woven into the post as @Name.
- A **contact footer** (inquiries, reseller slots, payment / contact lines)
  appended automatically, configured once and remembered.
- Runs **locally**: open the file in a browser, no install, no server, offline.
- Copy caption to clipboard; download poster as PNG.

## Non-goals

- No posting to Facebook / Instagram / TikTok. The user copies and posts.
- No accounts, no database, no analytics, no backend.
- No image editing beyond fitting the photo into the poster frame.
- No scheduling.

## Anti-goals (failure even if it "works")

- Captions that read as machine-written or template-shaped.
- Posts that repeat near-identically across generates.
- Having to retype the brand name and contact details on every post.
- Needing an API key or internet before anything works at all.

## Constraints

- Windows machine, project folder `C:\Users\semon\Downloads\genhup`.
- Must ship to GitHub under the user's account (`gh` is already authed).
- Taglish is the primary voice for output; English and Tagalog also offered.

## Approaches considered

1. **Static web app, no build step** — plain HTML/CSS/JS files opened directly
   in the browser. Works offline, nothing to install, and can later be served
   free on GitHub Pages so it also opens on a phone. Trade-off: all logic is
   client-side, so an API key lives in browser storage.
2. **Local Node/Express server** — would keep an API key server-side, but the
   user must open a terminal and run a command every single time they want to
   write a post. Rejected: too much friction for a daily tool.
3. **Desktop app (Electron/Tauri)** — a real installable app, but a large
   download, a build pipeline, and per-OS packaging for no gain here.
   Rejected as overkill.

**Chosen: 1.** Plus the user's choice of **hybrid generation (option C)**:
offline template engine by default, with an optional AI mode.

## How it works

### Generation — two engines, same output shape

- **Offline engine (default).** A slot-grammar bank per post type and per
  length: hooks, body lines, social-proof lines, urgency lines, CTAs, emoji
  sets. Each generate draws a fresh combination, and a short memory of recent
  picks prevents immediate repeats. Fast, free, offline.
- **AI mode (optional).** If the user saves a Claude API key, a toggle sends
  the same fields to the Claude API for genuinely new prose, with the offline
  engine as fallback on any error. The key is kept only in this browser's
  localStorage on this machine and is sent only to Anthropic's API.
  *My call, flagged:* browser-stored keys are readable by anything with access
  to the browser profile, which is an accepted trade for a personal local tool.

### Controls

- Post type tabs; length toggle (Short / Long); tone (Chill / Hype /
  Professional); language (Taglish / Tagalog / English).
- Per-type fields: product or service, customer or client names to mention,
  maintenance window and reason, what's new in the update, online hours and
  slots left.
- Mentions field accepts comma-separated names, rendered `@Name`.
- Regenerate button; every generate is a new variant.

### Photo and poster

Drag-and-drop or file picker, read locally with `FileReader` — the file never
leaves the machine. The photo is drawn into a 1080x1350 canvas with a dark
gradient scrim, headline, caption, and footer over it, downloadable as PNG.
Caption text is independently copyable for people who want to post the raw
photo instead.

### Remembered settings

Brand name, contact lines, reseller line, default tone and language, and the
API key persist in localStorage, so a normal post is: pick type, press
generate, copy.

## Files

- `index.html` — single page, four tabs
- `assets/css/styles.css` — styling, light and dark
- `assets/js/templates.js` — the template bank
- `assets/js/generator.js` — slot grammar, anti-repeat, assembly
- `assets/js/ai.js` — optional Claude API path with fallback
- `assets/js/poster.js` — canvas poster composer
- `assets/js/app.js` — UI wiring and localStorage
- `README.md` — what it is and how to open it

## Left to the builder

Exact wording in the template bank, the number of variants per slot (aim high
enough that repeats are rare), colour palette, and canvas layout details.
