# PageNest

![PageNest hero](assets/hero.png)

**Docs & databases, nested together.** A local-first workspace — block-editor
pages with backlinks and version history, plus table / board / gallery /
calendar databases — in **one HTML file**. No server, no account, no tracking.

![PageNest logo](assets/logo.png)

## Why PageNest

Your notes should not need a subscription, a sync service and a privacy
policy. PageNest keeps documents and structured data side by side, links them
with `[[wikilinks]]`, remembers every version you snapshot, and exports clean
Markdown whenever you want to leave. It is yours, offline, forever.

## Quick start (30 seconds)

1. Download or clone this repository.
2. Open `index.html` in any modern browser (double-click works).
3. Press **N** for a page. Type `/todo `, `/h1 `, `/code `… to transform a
   block; **Enter** continues, **Alt+↑/↓** moves a block without dragging.
4. Write `[[Product launch plan]]` anywhere — the target page gains a
   *Linked mentions* panel. Open the Project tracker to flip between
   table, board, gallery and calendar.

## Features

### Write
- 13 block types: text, H1–H3, to-do, bullet, numbered, quote, callout, code,
  toggle, divider, table — via slash commands, the type picker, or `+` buttons
- **Preview mode** with safe rich text: `**bold**`, `*italic*`, `` `code` ``,
  `[links](https://…)`, `[[wikilinks]]`, rendered tables and toggles
- **Nested pages** (parent picker, indented sidebar, breadcrumbs, sub-page lists)
- **Backlinks**: linked mentions computed across the whole workspace
- **Outline** generated from headings, click to jump; word count + reading time
- Page **comments**, favourites, icons, duplicate, templates
  (meeting notes, project brief, weekly review, experiment log)

### Remember
- **Version snapshots** per page (up to 20), restore with an automatic
  pre-restore snapshot so you can never lose the current state
- **Trash** with restore / delete-forever, plus global **undo** (Ctrl/⌘+Z)
- **Markdown import** (`.md` → page, headings/to-dos/code parsed) and export:
  per page, the whole workspace as one Markdown bundle, or a **standalone
  HTML file** per page
- **CSV import as a database** with inferred property types (number/date/text)
- **Link graph**: an SVG map of every `[[wikilink]]`, click a node to open it
- **Find & replace** across a page (undoable); search ranks title matches
  first and highlights hits

### Organise
- Databases with **typed properties** (text / number / date / select / checkbox),
  rename / retype / delete properties, duplicate rows
- Four views: **table, board, gallery, calendar** (rows placed by due date)
- **Your own formula columns** with a safe expression engine (no `eval`):
  `{Property}` refs, arithmetic, comparisons, `IF`, `DAYS_UNTIL`, `DATE_ADD`,
  `CONCAT`, `ROUND`, `LEN`, `EMPTY`… e.g.
  `IF({Status}="Done",100,IF({Priority}="High",60,30))` — errors show inline
- Built-in *ƒ Days to due* and *ƒ Health* columns, **group-by summary** with
  counts/subtotals, and **Σ/average footer aggregates** for number properties
- Filter, sort (asc/desc, numeric-aware), completion stats, CSV export
- Full-workspace search across titles, blocks, database rows **and comments**

### Own your data
- JSON import/export (versioned wrapper, sanitised, size-capped,
  confirm-before-replace; older plain exports still import)
- **Installable PWA**: `manifest.webmanifest` + `sw.js` offline shell over
  http(s); direct file use still works
- Mobile: content first, ☰ Menu toggle, larger touch targets
- Keyboard: `N` page · `/` search · `Ctrl/⌘+S` snapshot · `Ctrl/⌘+Z` undo
- Numbered lists number correctly; duplicating a page mints fresh block ids;
  a page cannot be nested under itself or its own sub-page
- Light/dark via `prefers-color-scheme`, responsive, accessible, reduced-motion support

## Architecture

State is `{pages, trash}` where a page holds `blocks` or a `database`
(`columns` + `colTypes` + `rows`), plus `comments`, `versions` and
`parentId`, persisted to `localStorage` under `pagenest.v1`. The editor is
textarea-based blocks for reliability and accessibility; preview rendering
escapes first, then applies a small safe Markdown subset. Every load/import
runs through `normalizeState()` (id de-duplication, parent-cycle breaking,
type whitelists, size caps).

## Security & privacy

- **Local-first by construction:** no network calls, no analytics, no cookies, no account. A strict Content-Security-Policy (`connect-src 'none'`) is baked into the page.
- **Untrusted input is sanitised:** imported JSON (and anything found in `localStorage`) passes through a normaliser that whitelists enums, validates ids/colours/dates, caps sizes and drops unknown fields — a crafted export cannot inject markup or script.
- **CSV exports neutralise spreadsheet formulas** (cells starting with `=`, `+`, `-`, `@` are quoted defensively).
- All user text is HTML-escaped before rendering; links in previews only allow `http(s)`.
- Your data lives in `localStorage` (~5 MB typical quota). If storage fills up the app warns you — export a JSON backup regularly. Clearing browser site data deletes the workspace.

## Testing

```bash
node tests/test.mjs
```

Dependency-free: the suite loads the real app script in a DOM stub and exercises the actual logic (not just string matching), checks every asset exists and is a valid PNG with the right dimensions, and scans the shipped files for personal data / credential patterns.

## Parity & honest limits

See [docs/PARITY_AND_LIMITS.md](docs/PARITY_AND_LIMITS.md) for a capability-by-capability comparison with the hosted category leaders, the complaint fixes shipped in this version, and what this tool deliberately does not do.

## Contributing

Issues and pull requests welcome. Keep the constraints: one self-contained `index.html`, no build step, no dependencies, no network, original branding only. Add a test for every behaviour change.

## Licence

MIT — free to use, modify and redistribute. See [LICENSE](LICENSE).
