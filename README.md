# Cool Clipboard

A library of ready-to-paste responses that lives entirely in your browser. Sections hold
subsections, subsections hold responses, and clicking a response puts its text on your
clipboard.

No account, no server, no sync, no telemetry and no sample content — the first time you open
it, it is empty and everything in it is yours.

---

## Quick start

Needs Node 20.19+ and pnpm.

```bash
pnpm install
pnpm dev          # http://localhost:5173
```

Other scripts:

```bash
pnpm build        # typecheck, then static build into dist/
pnpm preview      # serve the built output
pnpm test         # data-layer tests (vitest)
```

---

## Deploying

`pnpm build` writes a self-contained `dist/` — static files only, no runtime, no environment
variables, no secrets. Put it behind any static host; there is no server code.

**Cloudflare Workers** (static assets — this repo ships `wrangler.jsonc` for it):

- Build command `pnpm build`
- Deploy command `npx wrangler deploy` (Cloudflare installs wrangler in its builder; it is
  deliberately not a dependency of this project)
- `NODE_VERSION=22`

`wrangler.jsonc` points the Worker at `./dist` and sets
`not_found_handling: "single-page-application"`, which keeps deep links working.

**Cloudflare Pages** (alternative): same build command and output directory, but no deploy
command — Pages needs the SPA fallback as a `public/_redirects` file containing
`/* /index.html 200`, and reads the cache policy from `public/_headers`.

**Vercel:** import the repo; `vercel.json` already sets the build command, output directory,
SPA rewrites and cache headers.

**Drag and drop, no Git:** create a Pages project and upload the contents of `dist/`.

### Two things every static host has to get right

- **Deep links need a fallback.** Each level is a real route, so a reload on `/s/<id>` must
  serve the app shell. Workers gets this from `not_found_handling: "single-page-application"`
  in `wrangler.jsonc`; Vercel from the `rewrites` in `vercel.json`. On Cloudflare Pages or
  Netlify you add a `public/_redirects` with `/* /index.html 200`. Do **not** ship that file to
  Workers: its redirects validator rejects the catch-all as an infinite loop
  (`[code: 100324]`), which is why it is not in this repo.
- **The origin is the database.** Storage is scoped to scheme + host + port, so every address
  has its own library and moving later means export → import. Serving from a subpath also
  needs `base` set in `vite.config.ts`.

---

## Your first five minutes

1. Click the dashed **`+`** circle. A circle appears with its name already selected — type
   `Refunds` and press **Enter**. You are in edit mode now, which is why the circle has a
   dashed outline and the `+` has become a bin.
2. Press **Esc** to leave edit mode. Add a second and third section the same way — one per
   area of your work: `Handoffs`, `Follow-ups`, `Billing`.
3. Click **Refunds** to open it. Add a subsection, `Approved`, the same way. That `+` now
   makes subsections, because you are one level deeper.
4. Click **Approved**. The `+` here adds **responses**, not sections.
5. In the response sheet, give it a short **label** (`Refund approved`) and paste the text you
   want to reuse into **Text to copy**. Save.
6. Click the response card. It flashes green and a toast confirms it — the text is on your
   clipboard, ready to paste anywhere.

That is the whole model: **circles open, cards copy**.

---

## Using it day to day

### Copying

Click a response card. The text that goes to the clipboard is exactly the body you typed —
formatting, line breaks and all. Clicking works with the mouse, or focus a card with `Tab`
and press **Enter**.

If a card is empty, clicking opens the editor instead of copying, because there is nothing to
copy yet.

Browsers only allow clipboard writes from a real click, which is why there is no auto-copy or
background copying. If a browser does block it, you get a toast telling you so rather than a
silent failure.

### Adding

The dashed tile at the end of the row always adds the thing that belongs on that level:
sections at the top, subsections inside a section, responses inside a subsection. New items
open with their name selected so you can type over it immediately.

### Edit mode

The **pencil** in the top bar turns edit mode on and off. It never changes what a click means
for copying — you have to be in edit mode for anything structural:

| In edit mode | What happens |
|---|---|
| Click a circle | Rename it inline. **Enter** or clicking away saves, **Esc** cancels. |
| Colour chip on a circle's corner | Cycles through the six colours |
| Drag a circle onto another | Reorders it within its level |
| Drag a circle or card onto the bin | Deletes it, with everything inside |
| Focus an item and press **Delete** | Same as dropping it in the bin |
| Click a response card | Opens the editor for its label and text |

Deleting is undoable — the toast carries an **Undo** that restores the item and its children.

### Moving around

The arrow at the top left goes back one level, and so does **Esc**. Browser back and forward
work too, because each level is a real URL (`/`, `/s/<section>`, `/s/<section>/<subsection>`) —
you can bookmark or reload any of them.

`Esc` is deliberately layered: it cancels a rename first, then closes a dialog, then leaves
edit mode, and only then navigates back. It will never throw away work you are mid-typing.

### Look and feel

The sun/moon button in the top bar switches between light and dark. Settings → Appearance
offers the same choice plus **System**, which follows your OS. The choice is remembered, and it
is stored separately from your library — switching theme never touches your data.

Colours are stored as palette keys, not fixed hex values, so a shape keeps its identity in both
themes: the dark theme uses light tints, the light theme uses deeper ones, and the label stays
dark either way.

### Keyboard

| Key | Does |
|---|---|
| `Tab` | Move to the next control |
| `←` `→` `↑` `↓` | Move between shapes on the current level |
| `Enter` / `Space` | Open the focused circle, copy the focused card |
| `Delete` / `Backspace` | In edit mode, delete the focused item (undoable) |
| `Esc` | Cancel rename → close dialog → leave edit mode → go back a level |

---

## Backups and your data

Everything is stored in this browser's IndexedDB, on this machine, under this site's address.
Nothing is uploaded.

**The gear opens Settings**, which is where backups live:

- **Export a backup** downloads a single JSON file containing every section, subsection and
  response.
- **Import a backup** *replaces* the current library with the file's contents. Export first if
  you are unsure.
- **Erase everything** clears the library — it asks for a second click.

Two things worth knowing:

- **Clearing site data deletes your library.** So does "clear browsing data" in most browsers.
  Export if it matters.
- **Different addresses are different libraries.** `localhost:5173` and your deployed domain
  do not share data, and neither do two different browsers. To move, export from one and
  import into the other.

On load the app asks the browser to mark its storage as persistent, which makes eviction under
disk pressure less likely — but it is a request, not a guarantee. The export is the guarantee.

If you open the app in two tabs, the second one says so in a banner: IndexedDB has no
last-writer detection, so two tabs editing at once would quietly overwrite each other.

### Privacy mode (erase on close)

Settings → Privacy has one switch: **Erase everything when this window closes**. Turn it on and
the library becomes a scratchpad:

- the database is deleted as the tab closes, so nothing survives to your next visit;
- anything a killed tab left behind is purged again at startup, so a crash cannot leak it;
- a red banner and a footer note stay visible the whole time you are in that mode.

The switch itself is remembered in `localStorage`, because the app has to know to purge. Your
sections and responses are never in `localStorage` — only in IndexedDB, which is what gets
erased.

If you want to keep something, use **Export a backup** before closing.

---

## Development

```
src/
  db/db.ts          Dexie instance and the schema version block
  db/repo.ts        all reads/writes: ordering, subtree delete/restore, JSON import/export
  ui/UiContext.tsx  edit mode, toasts, settings sheet, "focus this new item" hint
  hooks/            useGoBack, useArrowNav, useReorder, useDeleteNode
  components/       TopBar, ShapeButton (circles), EntryCard, AddButton, EntryDialog,
                    SettingsDialog, Toast
  pages/            HomePage (sections) → SectionPage (subsections) → SubsectionPage (responses)
  styles.css        design tokens and one rule set per level
```

**Schema changes.** Add a new `.version(n).stores({...})` block with an `.upgrade()` callback
in `src/db/db.ts`. Never edit a version that has shipped — users' databases already ran it.
Dexie runs migrations on open.

**Colours** live in `src/lib/palette.ts` as keys (`paper`, `butter`, `mint`…). Nodes store the
key, never a hex value; each theme supplies its own `--swatch-*` variables in `styles.css`, so
adding a swatch means adding a key plus one variable per theme. Every tint stays light enough
for the dark label, in both directions.

**Tests** cover the data layer (ordering, subtree delete/restore, blank-name handling) with
fake-indexeddb. Component and end-to-end coverage of the copy flow is the next thing to add.

**Dependency installs** use pnpm 11+, which asks for build-script approval. `esbuild` is
approved in `pnpm-workspace.yaml` (`allowBuilds`); if a new dependency needs a postinstall
script, add it there rather than running `pnpm approve-builds` blindly.

---

## Design decisions

- **IndexedDB, not localStorage.** Nested data, ordering keys, no 5 MB ceiling, no blocking of
  the main thread. `navigator.storage.persist()` is requested on load.
- **Three levels in the UI, arbitrary depth in the schema.** Every node is
  `{parentId, kind, order}`, so a fourth level would be a rendering change, not a migration.
- **Order values are spaced by 1024** and rewritten on drop, which keeps ordering stable.
- **Clicks are for reading, edit mode is for changing.** The resting state stays clean: no
  per-item menus, no hover toolbars, nothing that can be clicked by accident.
- **Shape encodes level, colour encodes category.** Circles for groups, cards for the text you
  copy, matching sizes and one light palette so both stay legible.

---

## Not included yet

No sync or accounts, no service worker/offline app shell, no global hotkey (a web page cannot
register one), no custom fields per response, no drag-and-drop on touch devices, and no undo
history beyond the last delete.
