// dsh-gsd bridge — consumed by the `gsd-hooks-bridge` row in cordis.patch.yml.
//
// Pure ESM re-export of the upstream Claude Code hooks bridge. The patch row
// points here instead of at the bridge package itself, so the DSH compatibility
// preflight reads THIS package's manifest (engines.dsh "*") instead of the
// bridge package's exact peers (D-02: manifest-of-row resolution follows the
// row name to its owning package). No upstream code is copied or rewritten, and
// nothing else happens in this file — ctx.plugin() mounting was spike-tested
// and does not subscribe to session events (index.js:7-9).
//
// bridge.js is a static root file: build.mjs does not process it; it enters the
// tarball only through the package.json `files` whitelist, exactly like index.js.
export { Config, apply, inject, name } from '@deepseek-ai/dsh-hooks-claude-code'
