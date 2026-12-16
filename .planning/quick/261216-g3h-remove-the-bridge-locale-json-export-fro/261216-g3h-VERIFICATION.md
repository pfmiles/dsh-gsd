---
task_id: 261216-g3h
status: passed
verified_at: 2026-12-16T12:1x+08:00
commit_verified: 0ee96e3
---

# VERIFICATION 261216-g3h — remove ./bridge/locale/*.json export

Adversarial verification against the actual codebase (SUMMARY.md claims treated as non-evidence; each truth re-derived from files on disk, git, and a live probe). All four truths VERIFIED; no gaps found.

## T1 — exports map: 6 keys, bridge/locale absent — **VERIFIED**

Command (`node -e` exact-equality against the plan want-map, order-sensitive via `JSON.stringify`):

```
$ node -e 'const p=JSON.parse(require("fs").readFileSync("package.json","utf8"));const want={".":"./index.js","./package.json":"./package.json","./locale/*.json":"./locale/*.json","./icon":"./icon.svg","./bridge":"./bridge.js","./bridge/icon":"./icon.svg"};if(JSON.stringify(p.exports)!==JSON.stringify(want)){console.error("EXPORTS DRIFT:",JSON.stringify(p.exports));process.exit(1)};console.log("exports map OK: 6 keys, bridge/locale absent")'
exports map OK: 6 keys, bridge/locale absent
```

On-disk order printed: `"." -> "./index.js"`, `"./package.json" -> "./package.json"`, `"./locale/*.json" -> "./locale/*.json"`, `"./icon" -> "./icon.svg"`, `"./bridge" -> "./bridge.js"`, `"./bridge/icon" -> "./icon.svg"` — exactly the six-key want-map, correct order and values.

Commit diff removes exactly that one line and nothing else in the file:
```
@@ -8,7 +8,6 @@
     ".": "./index.js",
     "./package.json": "./package.json",
     "./locale/*.json": "./locale/*.json",
-    "./bridge/locale/*.json": "./locale/*.json",
```

Residue check: `grep -n bridge package.json` → only lines 12 (`"./bridge"`), 13 (`"./bridge/icon"`), 41 (`"bridge.js"` in files). No bridge/locale key anywhere.

## T2 — ⑩ negative guard, no positive third-channel assert, registration count stable — **VERIFIED**

```
$ grep -c "pkg.exports\['./bridge/locale/\*.json'\]" tests/docs-consistency.test.mjs   → 0  (old positive shape gone)
$ grep -c "('./bridge/locale/\*.json' in pkg.exports)" tests/docs-consistency.test.mjs  → 1  (new negative guard present)
$ grep -cE '^test(\.(skip|todo|only))?\(' tests/docs-consistency.test.mjs                → 23 (post-commit)
$ git show 0ee96e3^:tests/docs-consistency.test.mjs | grep -cE '^test(\.(skip|todo|only))?\(' → 23 (pre-commit baseline)
```
Baseline N = 23, unchanged after the edit; guard block on disk (lines 219–229) matches the plan's verbatim block char-for-char: 5-line comment + `assert.ok(!('./bridge/locale/*.json' in pkg.exports), '...加回会使桥行与主行共用 locale 文案、双行同显 "GSD on DSH"...')` using the `in` operator (absent ≠ explicitly-undefined fails the guard).
Remaining `assert.equal`s in ⑩ are only the other preserved checks (line 230 `pkg.icon`, 231 `./icon`, 232 `./bridge/icon`), none third-channel-locale. Repo-wide `bridge/locale` grep outside `.planning/`/`.git`/`node_modules` finds only the guard (tests/docs-consistency.test.mjs:225-226).

Suite proof (registration count still passes the ⑯ BUILD.md:16 live self-check):
```
$ node --test --test-concurrency=1 tests/docs-consistency.test.mjs
✔ ⑩ INST-06 插件管理器元数据合规（locale 双语键 + icon 三通道（pkg.icon/./icon/./bridge/icon） + files 收录）
✔ ⑯ BUILD.md 的活体套件计数自校验：预期 N 等于 tests/*.test.mjs 的顶层 test( 注册行总数
ℹ tests 23 / pass 23 / fail 0 / skipped 0 — exit 0
```
Suite-wide registration total = 102, matching BUILD.md ⑯ expectation.

## T3 — host fallback path provable via self-reference probe — **VERIFIED**

Transient `g3h-probe.tmp.mjs` created at repo root, executed, then deleted (rules·compliant: probe file is fine if deleted; never staged). Output:

```
$ node g3h-probe.tmp.mjs
ERR dsh-gsd/bridge/locale/en.json -> ERR_PACKAGE_PATH_NOT_EXPORTED
OK  dsh-gsd/locale/en.json -> file:///Users/wenyue/frontWorkspace/gsd-on-dsh/dsh-gsd/locale/en.json
OK  dsh-gsd/bridge -> file:///Users/wenyue/frontWorkspace/gsd-on-dsh/dsh-gsd/bridge.js
OK  dsh-gsd/bridge/icon -> file:///Users/wenyue/frontWorkspace/gsd-on-dsh/dsh-gsd/icon.svg
probe exit code: 0
```
`rm` cleanup confirmed (`ls g3h-probe.tmp.mjs` → No such file; `git status --short` does not list it; commit contains no probe).

## T4 — no version bump; atomic 2-file commit; docs/artifacts untouched — **VERIFIED**

```
$ git show --stat --oneline 0ee96e3
0ee96e3 gsd-quick 261216-g3h: drop ./bridge/locale/*.json export + IN-02 third-channel assertion (...)
 package.json                    |  1 -
 tests/docs-consistency.test.mjs | 17 ++++++++++-------
 2 files changed, 10 insertions(+), 8 deletions(-)
$ git show --name-status --format= 0ee96e3
M	package.json
M	tests/docs-consistency.test.mjs
```
Exactly 2 files; no README/CHANGELOG/docs/ entries, no `.planning/milestones/` archived artifacts, no `pins.json`, no `cordis.patch.yml` (all confirmed absent from commit). Version invariant: plan Task-2 step-4 command prints `version unchanged: 1.25.0-1 (D-3, suite ⑥ re-asserts)`; package.json diff touches only the exports line, not the version line.

D-4 live-reinstall respected: installed profile copy `/Users/wenyue/.dsh/profiles/web/node_modules/dsh-gsd/package.json` (mtime Dec 14 22:50, predates the commit) still **contains** the old `./bridge/locale/*.json` export and version `1.25.0-1` — i.e. the executor did not reinstall into the profile (read-only check).

Full suite re-run (read-only): `node --test --test-concurrency=1 tests/*.test.mjs` → **tests 102, pass 95, fail 0, skipped 7, exit 0** (skips are documented opt-in live/hook UAT gates). Worktree: `git diff --stat HEAD -- package.json tests/docs-consistency.test.mjs` empty; only untracked entry is `.planning/quick/` (orchestrator-owned artifacts dir, left untracked as required).

## Item resolutions

| truth | resolution |
| --- | --- |
| T1 exports 6-key want-map | VERIFIED |
| T2 negative guard + no positive third-channel assert + count 23 via ⑯ | VERIFIED |
| T3 ERR_PACKAGE_PATH_NOT_EXPORTED probe, other 3 specs OK | VERIFIED |
| T4 version 1.25.0-1, exactly 2 files in 0ee96e3, no docs/artifact edits | VERIFIED |

Overall: **passed** — no gaps_found, no human_needed.
