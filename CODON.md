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
