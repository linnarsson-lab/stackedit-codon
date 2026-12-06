# StackEdit for Codon

This fork of [benweet/stackedit](https://github.com/benweet/stackedit) is the
StackEdit that Codon's file viewer embeds. Codon serves the built files on a
host of their own (never on Codon's origin) and talks to the page with
StackEdit's own embed protocol: the file goes in through the URL hash, every
change comes back as a `fileChange` message to the embedding page.

## What differs from upstream

- **Codon's embed parameters** (`src/services/codonParams.js`), in the hash beside
  `origin`, `fileName` and `contentText`:
  - `layout=reader|editor|split`: the preview alone, the Markdown alone, or both.
  - `theme=light|dark`: follow Codon's theme.
- **Messages with Codon** (`src/services/codonBridge.js`): Codon can switch the
  layout (`{type: 'layout', layout}`), and the preview asks Codon for each image
  it shows by a relative path (`{type: 'image', path}`); Codon answers with the
  file's bytes (`{type: 'image', path, blob}`), which the preview shows from a
  `blob:` URL. The Markdown keeps its paths. Codon serves the page with
  `img-src 'self' data: blob:`, so no image from the web loads.
- **Embedded layout:** no navigation bar (Codon's header has the file name and
  the layout switch); the undo, redo and format buttons stand in a column left
  of the editor (`FormatBar.vue`); the layout toggles in the button bar and the
  preview's "Edit file" corner are gone; the status bar starts hidden.
- **No splash screen, badges or welcome tour** when embedded (the embedded
  state is known from the first render).
- **Link and image dialogs are Codon's** when embedded: the format bar posts
  `{type: 'dialog', kind: 'link' | 'image'}` and inserts the `value` Codon
  posts back (null to cancel). Codon picks images from the document's folder.
- **No Google Photos** in the image dialog.
- **Nothing leaves the browser when embedded:** no Google ping to detect being
  offline, no server configuration fetch, and no copy of the file in IndexedDB
  (Codon saves it).
- **No close button or stackedit.io link** in the embedded navigation bar; Codon's viewer has its own.
- **No service worker, app cache or install prompt;** source maps are off; Vue runs in production mode.
- **The ABC music notation extension is gone:** its `abcjs` dependency pulls
  `paulrosen/MIDI.js` from GitHub, which no longer exists.

## Build

```sh
codon/build.sh [out-dir]
```

It needs only Docker: the build runs in `node:14-buster` (webpack 2 and
node-sass 4 need Node 14). The output goes to `codon/dist` and is what Codon
vendors under `containers/chat_server/vendor/stackedit/`, with this repository's
commit in `COMMIT`.
