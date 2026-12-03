# MD2Word – agent notes

- Install: `npm install` (root `.npmrc` sets `legacy-peer-deps=true`; upstream has a React 19 peer conflict).
  npm 11 may block install scripts — if `node_modules/electron/dist` is missing run `node node_modules/electron/install.js`.
- Frontend build: `CI=false npm run build` (upstream code has many pre-existing lint warnings).
- Desktop: `npm run electron` (needs `build/`), package with `npm run dist:linux` → `dist/*.AppImage`.
  When launched from an Electron-based IDE terminal, unset `ELECTRON_RUN_AS_NODE` first
  (`env -u ELECTRON_RUN_AS_NODE npx electron .`), otherwise `require('electron')` has no APIs.
- Web/standalone server: `npm run server` (serves `build/` + API on :3001; OSS only if `md2word-api/config.js` has real keys).
- Backend is a reusable Express app in `md2word-api/app.js`, used by both `md2word-api/server.js` and `electron/main.js`.
- MD import + image resolution: `md2word-api/services/markdownImporter.js`. Images are stored as `/uploads/<sha1>.<ext>`.
- LaTeX → OMML uses SaxonJS with precompiled `md2word-api/MML2OMML.sef.json` (regenerate with `npm run build:xsl`);
  falls back to `xsltproc` only if the SEF file is missing.
- Packaged app ships only `dependencies` (backend runtime); frontend libs live in `devDependencies` (bundled by CRA).
- E2E check: launch electron with `--remote-debugging-port=9333` and drive via CDP (`DOM.setFileInputFiles` on
  `input[type=file][multiple]` imports an .md; `Browser.setDownloadBehavior` captures the exported .docx).
