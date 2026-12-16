# RESEARCH — 261216-g3h: Remove `./bridge/locale/*.json` export, drop third-channel assertion, restore bridge row display name to `dsh-gsd/bridge`

**Input:** `261216-g3h-CONTEXT.md` (locked). **Repo:** `dsh-gsd@1.25.0-1`, milestone v2.2 archived.
**CLAUDE.md:** does not exist (glob over repo root returned nothing) — no extra project constraints file.

## User Constraints

Copied verbatim from CONTEXT.md `<decisions>` (locked; do not re-litigate):

1. **Export removal scope** — "Remove exactly one line from package.json exports: `"./bridge/locale/*.json": "./locale/*.json",`. KEEP: `"./bridge": "./bridge.js"` (runtime row boot, D-02 gate), `"./bridge/icon": "./icon.svg"` (row icon), top-level `"./locale/*.json"` (main row locale), `"./icon"`, `"."`, `"./package.json"`."
2. **Test assertion shape** — "Replace the positive IN-02 third-channel assertion (tests/docs-consistency.test.mjs lines 219-226, including its intro comment) with a NEGATIVE guard: assert `./bridge/locale/*.json` is ABSENT from exports, with a comment recording the display-name contract… Keep all remaining ⑩ INST-06 assertions unchanged (locale double keys en/zh, icon three channels, files whitelist)."
3. **Version pins** — "Do NOT bump package.json version or pins.json." (Additional hard fact: docs-consistency ⑥ asserts `pkg.version === '1.25.0-1'` — a bump reds the suite `[VERIFIED: tests/docs-consistency.test.mjs:140]`.)
4. **Live profile reinstall** — out of scope; do not run `dsh plugin add` mid-flow. Installed profile copy `/Users/wenyue/.dsh/profiles/web/node_modules/dsh-gsd` is separate.
5. **Documentation** — "Do NOT edit README.md / CHANGELOG.md / docs/ … Do NOT touch archived milestone artifacts (.planning/milestones/v2.1-phases/12-release-uat/*)."
6. **Chosen placement** — negative guard goes into test ⑩ INST-06, same file, adjacent position; comment wording concise Chinese matching file style.
7. **Orchestrator-owned state** — executor must NOT edit STATE.md / ROADMAP.md / REQUIREMENTS.md / PROJECT.md (task brief + standing repo rules in `.deja/memory.jsonl`). **Git:** no stage/commit/checkout — read-only `git diff` allowed (standing user rule, `.deja/memory.jsonl`).

## 1. Exact minimal edit surface (2 files, nothing else)

**File A — `package.json`:** delete line 11 verbatim — `    "./bridge/locale/*.json": "./locale/*.json",` `[VERIFIED: package.json:11]`. Deleting the whole line keeps valid JSON (line 10 keeps its comma, line 12 `"./icon": "./icon.svg",` follows `[VERIFIED: package.json:7-15]`). Must NOT change: `"./bridge": "./bridge.js"` (D-02 row boot) `[VERIFIED: package.json:13]`, `"./bridge/icon"` `[VERIFIED: package.json:14]`, `"./locale/*.json"` `[VERIFIED: package.json:10]`, the `files` array (whitelist) `[VERIFIED: package.json:40-53]`, and the cordis row `id: gsd-hooks-bridge, name: 'dsh-gsd/bridge'` `[VERIFIED: cordis.patch.yml:22-23]`.

**File B — `tests/docs-consistency.test.mjs`:** replace the IN-02 block, lines 219-226 (4-line intro comment + `assert.equal(...)` block), with a negative guard. Current block verbatim `[VERIFIED: tests/docs-consistency.test.mjs:219-226]`:

```js
  // bridge 行文案通道（IN-02）：宿主 readPluginMeta 按 `${specifier}/locale/en.json` 解析子路径文案，
  // 顶层 "./locale/*.json" 模式不覆盖 bridge/locale/*，缺此导出 ⇒ bridge 行 title/description 拿不到本地化。
  // 目标与顶层 "./locale/*.json" 同目录，满足宿主 dictionariesOf 的 share-directory 校验。
  assert.equal(
    pkg.exports['./bridge/locale/*.json'],
    './locale/*.json',
    'exports["./bridge/locale/*.json"] 缺失或指向漂移（INST-06 第三文案通道）',
  )
```

Must NOT change: ⑩'s other assertions (locale en/zh title+description non-empty, `en.title === zh.title`, `pkg.icon`, `./icon`, `./bridge/icon`, icon byte guards, `files` includes `locale`/`icon.svg`) `[VERIFIED: tests/docs-consistency.test.mjs:201-238]`, the ⑩ test title `[VERIFIED: :201]`, and imports/helpers.

**Exhaustive cross-check (required by brief):** repo-wide grep for `bridge/locale` hits ONLY `package.json:11` and the two assertion lines in docs-consistency.test.mjs `[VERIFIED: grep bridge/locale — 4 matches]`. Whole-repo grep for `*\.json|"./bridge|'./bridge` hits ONLY package.json exports + docs-consistency ⑩ `[VERIFIED: grep *\.json — 11 matches]`. Tests-wide grep for `exports` hits ONLY docs-consistency (6 hits: lines 223/225/228/229/231/232) — pack-contents, upgrade-surface, bridge-gate, compat-matrix, row-probe, version, notices, build-smoke do NOT reference the exports map at all `[VERIFIED: grep exports tests/]`. Tests-wide grep for `locale` hits pack-contents (files whitelist only, line 50) and docs-consistency only `[VERIFIED: grep locale tests/ — 17 matches]`. `build/` has zero exports-map assertions (`row-probe.mjs:54-57` only comments that `dsh-gsd/bridge/package.json` is NOT an exported path — unaffected key) `[VERIFIED: build/lib/row-probe.mjs:54-57]`. check-pins.mjs does not read the exports map (no `exports`/`locale` match under `build/`).

## 2. Recommended negative-guard shape (compiles against this file's helpers)

File globals in scope: `pkg = JSON.parse(read('package.json'))`, `read`, `ROOT` `[VERIFIED: tests/docs-consistency.test.mjs:32-35]`; `assert` from `node:assert/strict` `[VERIFIED: :25]`. Use the `in` operator (distinguishes ABSENT from explicitly-undefined value — stricter than `=== undefined`):

```js
  // 261216-g3h（IN-02 第三文案通道回滚）：宿主 readPluginMeta 对子路径行按
  // `${specifier}/locale/en.json` 解析文案；该导出存在时桥行与主行共用 locale/*.json，
  // 双行同显 "GSD on DSH"。缺此导出 ⇒ readPluginMeta 返回无 title 的行元数据，
  // 插件管理器回落行模块名 dsh-gsd/bridge（presentation.ts title 回落 moduleName）。
  // 目标显示名即 dsh-gsd/bridge——禁止再加回 bridge locale 通道。
  assert.ok(
    !('./bridge/locale/*.json' in pkg.exports),
    'exports 重新出现 "./bridge/locale/*.json"（261216-g3h 已回滚 IN-02 第三文案通道：'
      + '加回会使桥行与主行共用 locale 文案、双行同显 "GSD on DSH"，'
      + '桥行显示名失去 dsh-gsd/bridge 模块名回落）',
  )
```

Do NOT register a new `test(`: ⑯ counts top-level `test(` registrations against the live count in `BUILD.md:16`; adding/removing a test() breaks the count `[VERIFIED: tests/docs-consistency.test.mjs:567-612]`. Editing only inside ⑩ keeps the count stable. [ASSUMED: BUILD.md count is in sync today; executor must run the full suite to confirm — see §4.]

## 3. Pitfalls (all machine-verified)

**(a) Node self-reference probe.** From a module file INSIDE this package directory (e.g. a temp `.mjs` at repo root), `import.meta.resolve('dsh-gsd/bridge/locale/en.json')` currently resolves — I ran it: → `file:///Users/wenyue/frontWorkspace/gsd-on-dsh/dsh-gsd/locale/en.json` `[VERIFIED: live probe this session, pre-removal]`. Post-removal simulation (temp package with the exact post-edit exports map, proxied from same dir): `bridge/locale → THROWS ERR_PACKAGE_PATH_NOT_EXPORTED` while `dsh-gsd/locale/en.json`, `dsh-gsd/bridge`, `dsh-gsd/bridge/icon` still resolve `[VERIFIED: /tmp simulation run this session]`. Control: `dsh-gsd/bridge/package.json` ALREADY throws `ERR_PACKAGE_PATH_NOT_EXPORTED` in the live repo `[VERIFIED: live probe]` — proves the exports wall is what enforces it. Caution: a probe file placed in `/tmp` does NOT self-reference; it must live under the package root (Node name-based self-reference). Historical match: 12-REVIEW-FIX.md:58-59 records this exact technique for IN-02 (`import.meta.resolve('dsh-gsd/bridge/locale/en.json')` → resolved after fix be0da64) `[VERIFIED: .planning/milestones/v2.1-phases/12-release-uat/12-REVIEW-FIX.md:58-59]`.

**(b) Host chain — removal yields the wanted fallback, not an error row.** `readPluginMeta` resolves locale via `${specifier}/locale/en.json` `[VERIFIED: @deepseek-ai/dsh-app-boot/src/package-meta.ts:179]` ("const englishPath = optionalResourcePath(\`${specifier}/locale/en.json\`, parentURL)"), and `optionalResourcePath` swallows `ERR_PACKAGE_PATH_NOT_EXPORTED` → undefined `[VERIFIED: package-meta.ts:82-95]`. Then `dictionaries = new Map()` (empty), so `localizedText` returns `fallback` (entries.length === 0 → line 154 `if (entries.length === 0) return fallback`), and for title that fallback is `fallbackText(manifest?.name)` which is undefined because subpath specifiers never read package.json (`const manifestPath = packageName === specifier ? … : undefined`, line 181) `[VERIFIED: package-meta.ts:154,181,183]`. Result: meta has NO title but keeps the icon via the untouched `./bridge/icon` export `[VERIFIED: package-meta.ts:40-42,191]`. UI row title fallback: `title: row.meta?.title === undefined ? row.moduleName : resolveText(row.meta.title)` `[VERIFIED: @deepseek-ai/dsh-client-ui-plugin-manager/src/client/presentation.ts:140]` → renders `dsh-gsd/bridge` (the row's `name` from cordis.patch.yml:23). This is exactly the requested display name.

**(c) npm pack / files whitelist.** Exports map is orthogonal to packlist: pack-contents derives the tarball only from `files` + npm-always entries and asserts the whitelist shape; it has NO assertion on `pkg.exports` `[VERIFIED: tests/pack-contents.test.mjs:48-52,103-155]`. Keep `"locale"` in `files` `[VERIFIED: package.json:46]` — locale JSONs still ship (needed for the main `gsd` row). No pack-contents edit needed. Do NOT run `npm pack` (prepack → full build + test recursion; pack-contents documents why `[VERIFIED: tests/pack-contents.test.mjs:9-22]`).

**(d) No exports-order/key-set assertions exist.** Only key-addressed reads `pkg.exports['…']` in docs-consistency ⑩; JSON.parse preserves source order but nothing iterates it. Removing one key cannot red any other guard `[VERIFIED: grep exports across tests/ and build/]`. Also no test mentions the third channel anywhere else (probe: only package.json + docs-consistency).

**(e) Provenance to cite in the guard comment (no doc edits allowed).** The channel came from milestone-12 review: IN-02 gap `[VERIFIED: 12-REVIEW.md:61-65]`, fix commit `be0da64` "IN-02 补 bridge 行 locale 文案通道导出并加第三通道断言" `[VERIFIED: 12-REVIEW-FIX.md:40-46]`. This task deliberately rolls it back per user's display-name choice (CONTEXT domain paragraph; also matches the 12-REVIEW pre-fix observation "该行的文案表现退化为技术性回退" — now the wanted state).

## 4. Verification (executor recipe)

1. Apply the two file changes above (delete package.json line 11; swap docs-consistency 219-226 block).
2. Optional exact probe (mirrors 12-REVIEW-FIX.txt:58-59): write a temp `.mjs` at repo ROOT containing `import.meta.resolve('dsh-gsd/bridge/locale/en.json')` inside try/catch; expect `ERR_PACKAGE_PATH_NOT_EXPORTED`; expect `dsh-gsd/locale/en.json` and `dsh-gsd/bridge/icon` still resolve; delete the probe file.
3. Full suite: `node --test --test-concurrency=1 tests/*.test.mjs` (package.json `test` script `[VERIFIED: package.json:57]`) — watch ⑩ INST-06, ⑯ count, ⑮ flag counting (all untouched), pack-contents ①②③.
4. Read-only `git diff` allowed; NO stage/commit (standing rule). Verify the diff is exactly the 2 files / ~14 changed lines.

## Out of Scope (do not touch)

STATE.md / PROJECT.md / ROADMAP.md / REQUIREMENTS.md (orchestrator-owned); README.md / CHANGELOG.md / docs/; `.planning/milestones/` (archived, esp. v2.1-phases/12-release-uat/*); version + pins.json; installed profile copy at `/Users/wenyue/.dsh/profiles/web/node_modules/dsh-gsd` (no reinstall/repack). `cordis.patch.yml` row name `dsh-gsd/bridge` and `bridge.js` (pure re-export, `[VERIFIED: bridge.js:13]`) must not change.
