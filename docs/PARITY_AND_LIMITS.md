# PageNest — parity & limits

An original, local-first docs/database workspace inspired by the category.
Not affiliated with any existing product; no copied branding, assets or code.

| Capability | PageNest | Typical hosted workspace |
|---|---|---|
| Block editor + slash commands (13 block types) | ✅ | ✅ |
| Nested pages, backlinks, outline | ✅ | ✅ |
| Preview with rich text, wikilinks, tables | ✅ | ✅ |
| Version history (snapshots + restore) | ✅ local | ✅ |
| Trash + restore, undo | ✅ | ✅ |
| Page comments | ✅ local | ✅ realtime |
| Databases: table / board / gallery / calendar | ✅ | ✅ |
| Typed properties, rename/retype/delete | ✅ | ✅ |
| Formula columns | ✅ your own expressions + built-ins | ✅ general formulas |
| Group-by summary + Σ/average aggregates | ✅ | ✅ |
| CSV import as database (type inference) | ✅ | ✅ |
| Link graph of wikilinks | ✅ | ⚠️ partial |
| HTML export, find & replace, highlighted search | ✅ | ⚠️ partial |
| Installable offline PWA | ✅ | ❌ |
| Markdown import + export (page & workspace) | ✅ | ⚠️ export only / paid |
| Realtime collaboration, sharing, permissions | ❌ single browser | ✅ |
| Relations / rollups between databases | ❌ | ✅ |
| File uploads, embeds, public publishing | ❌ | ✅ |
| Works offline, zero cost, private by default | ✅ | ❌ |

## Complaint fixes shipped in this version

- "No version history — one bad edit and it's gone" → snapshots + safe restore.
- "Deleted pages are gone forever" → trash with restore, plus undo.
- "Pages can't link to each other" → `[[wikilinks]]` + linked mentions.
- "Flat page list" → nesting with parents, breadcrumbs, sub-page lists.
- "No rich text" → preview mode with bold/italic/code/links/tables/toggles.
- "Databases are table-or-board only" → gallery + calendar views, typed
  properties, property tools, duplicate rows, formula columns.
- "Can't bring my Markdown in" → `.md` import; whole-workspace MD export.
- "Drag-only reordering is inaccessible" → Alt+↑/↓ keyboard move.
- "Formulas are two fixed columns" → a real safe expression engine.
- "Numbered lists all say 1." → real numbering, editor and preview.
- "Duplicated pages share block ids" → fresh ids on duplicate.
- "Mobile buries the page under the sidebar" → content-first + ☰ menu.
- "Import could break/exploit the app" → sanitised, capped, confirmed imports;
  CSV formula-injection defence; strict CSP.

## Honest limits

- Single-user, single-browser: no sync, sharing, permissions or realtime.
- Rich text is a safe Markdown subset in preview, not inline WYSIWYG marks.
- Formulas are a safe expression subset (arithmetic, comparisons, IF and
  string/date helpers) — no relations/rollups, no arbitrary code, by design.
- No relations/rollups between databases, uploads, or embeds.
- Data lives in `localStorage` (~5 MB typical quota); export JSON regularly.
