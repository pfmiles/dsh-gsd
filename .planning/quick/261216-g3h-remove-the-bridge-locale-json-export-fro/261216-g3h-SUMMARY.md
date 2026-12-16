---
task_id: 261216-g3h
status: complete
commit: 0ee96e3
---

# Quick Task 261216-g3h — SUMMARY

Remove `./bridge/locale/*.json` export; drop IN-02 third-channel assertion; restore bridge row display name to `dsh-gsd/bridge`.

## Task 1 — Edit surface (D-1, D-2) — complete

- `package.json`: deleted exactly one line (`"./bridge/locale/*.json": "./locale/*.json",`). Exports map verify printed `exports map OK: 6 keys, bridge/locale absent`.
- `tests/docs-consistency.test.mjs`: replaced the IN-02 positive assertion block (lines 219-226) with the verbatim negative guard `assert.ok(!('./bridge/locale/*.json' in pkg.exports), ...)` inside ⑩ INST-06; display-name contract recorded in the guard comment.
- Baseline `test(` count N = 23; unchanged after edit. Old positive assertion count = 0; new negative guard count = 1.
- `node --test --test-concurrency=1 tests/docs-consistency.test.mjs`: 23 pass / 0 fail, ⑩ INST-06 and ⑯ count self-check green.

## Task 2 — Probe, full suite, atomic commit — complete

Probe `g3h-probe.tmp.mjs` (transient, created at repo root, deleted before commit, never staged):

| specifier | before removal | after removal |
| --- | --- | --- |
| `dsh-gsd/bridge/locale/en.json` | OK → `.../locale/en.json` (dup channel live) | **ERR → ERR_PACKAGE_PATH_NOT_EXPORTED** |
| `dsh-gsd/locale/en.json` | OK | OK |
| `dsh-gsd/bridge` | OK | OK |
| `dsh-gsd/bridge/icon` | OK | OK |

Post-removal probe exited 0 with the expected shape — host `readPluginMeta` now takes the no-locale path; UI falls back to the row module name `dsh-gsd/bridge`.

- Version invariant: `version unchanged: 1.25.0-1 (D-3, suite ⑥ re-asserts)`.
- Full suite `node --test --test-concurrency=1 tests/*.test.mjs`: **tests 102, pass 95, fail 0, skip 7** (skips = opt-in live/hook UAT), exit 0. ⑩/⑮/⑯ and pack-contents green.
- No `npm pack`, no `dsh plugin add`, no touch of docs/milestone artifacts/installed profile (D-4/D-5).

## Commit (D-6)

- `0ee96e3` — `gsd-quick 261216-g3h: drop ./bridge/locale/*.json export + IN-02 third-channel assertion (bridge row falls back to dsh-gsd/bridge module name)`
- Contains exactly 2 files (`package.json` −1 line; `tests/docs-consistency.test.mjs` 10+/7− in git diff alignment; content swap is the verbatim −8/+11-line block with the shared `  )` context line). No push, no branch switch, nothing else staged or committed; `.planning/quick/` left untracked for the orchestrator.
