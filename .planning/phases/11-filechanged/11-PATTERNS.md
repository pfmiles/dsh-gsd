# Phase 11: FileChanged 等效补齐 - Pattern Map

**Mapped:** 2026-12-03
**Files analyzed:** 10 (3 create, 6 modify, 1 recheck-only)
**Analogs found:** 10 / 10 (hooks/*-side analogs are READ-ONLY references — gitignored build products)

> Tracked-source gate (#3645): `git ls-files` verified — `build/assets/*`, `build.mjs`, `tests/*.test.mjs`, `BUILD.md`, `README.md`, `docs/MIGRATION.md`, `docs/dshmarket/README.md` are TRACKED.
> `hooks/gsd-config-reload.js` / `hooks/lib/config-read.js` / `hooks/lib/hook-exit.js` are NOT tracked (`.gitignore:6` `hooks/`): upstream npm captures replayed by build.mjs:387. **Read/copy them; never edit them.** Every new/changed byte this phase lands in `build/assets/` / `tests/` / docs (tracked).

## File Classification

| File | Role | Data Flow | Closest Analog | Match |
|---|---|---|---|---|
| `build/assets/dsh-config-reload.cjs` | NEW hook adapter | event-driven stdin→stdout transform | `hooks/gsd-config-reload.js` + `hooks/lib/config-read.js` + `hooks/lib/hook-exit.js`; header from `build/assets/dsh-gsd-suite-run.cjs:1-12` | exact (semantics transposed) |
| `build/assets/gsd-hooks.json` | config (registry) | static config | its own `:5-6` two-command SessionStart row | exact |
| `build.mjs` | build orchestrator | file I/O pipeline | `:400-401` (+`:412-414`) silent-cp precedents | exact |
| `tests/build-smoke.test.mjs` | test (integration) | file I/O assertion | ⑥ `:145-152` / ⑨ `:197-212` + adversarial pre-rm `:61` | exact |
| `tests/hooks-config-reload.test.mjs` | NEW test (unit, stdin) | spawnSync process | `tests/uat-harness.test.mjs:898-902` (payload) + `:876-895` (skip) | exact |
| `BUILD.md` `:16` | doc (suite count) | — | own line; guarded by docs-consistency ⑯ `:539-584` | exact (arithmetic) |
| `tests/docs-consistency.test.mjs` | test (static gates) | bilingual file scan | ㉑ `:697-756`; README-half style ⑰⑲; header list `:12-20` | exact |
| `README.md` `:91`/`:210` | doc (zh/en hooks diff) | — | ㉑-style per-half anchor literals | exact |
| `docs/MIGRATION.md` `:401`/`:835` | doc (zh/en FileChanged clause) | — | ㉑ per-half anchor literals | exact |
| `docs/dshmarket/README.md` | RECHECK ONLY (no edit) | — | verified: no hook counts (`:23` counts 72 skills; `:31` mentions config only) | n/a |

---

## Pattern Assignments

### 1. `build/assets/dsh-config-reload.cjs` (NEW — the canonical seat; built copy goes to `hooks/dsh-config-reload.cjs`)

**Header discipline** (clone `build/assets/dsh-gsd-suite-run.cjs:1-12`): name the canonical seat, the DSH dialect, the provenance ("translated from the Claude Code FileChanged hook `hooks/gsd-config-reload.js` of the same project"), and the envelope contract.

**Skeleton = upstream body transposed** (read `hooks/gsd-config-reload.js`, 139 lines; every excerpt below is from it):

- **stdin stall** `:31-37`, with locked env override — replace the constant:
  ```js
  const stdinTimeout = setTimeout(() => allow(undefined), 8000);
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', chunk => (input += chunk));
  process.stdin.on('end', () => { clearTimeout(stdinTimeout); try { … } catch (e) { crash(ON_CRASH, undefined); } });
  ```
  8000 → `Number(process.env.GSD_CONFIG_RELOAD_STDIN_TIMEOUT_MS) || 8000` (env name LOCKED, RESEARCH:21). `cwd` fallback `:42` stays: `data.cwd || process.cwd()`. DROP the `:40 worldwide event === 'unlink'` branch (payload has no `event` key; RESEARCH A).
- **Double guard** `:49-56` — copy verbatim, same letters:
  ```js
  const basename = path.basename(filePath);
  if (basename !== 'config.json') { allow(undefined); }
  const expectedPath = path.resolve(cwd, '.planning', 'config.json');
  if (path.resolve(filePath) !== expectedPath) { allow(undefined); }
  ```
  where `filePath = data.tool_input?.file_path || ''` and `tool_name` ignored (lowercase `write|edit` already matched by the row).
- **Bounded read** `:70-86` → `const raw = readConfigFileBounded(filePath, { required: true }); config = JSON.parse(raw);`
  catch ⇒ **locked texts**: `e.code === 'ENOENT'` → emit `…deleted, falling back to defaults`; any other throw → `…could not be parsed`; READ failure of `require('./lib/config-read.js')` must degrade to silent exit 0 (pitfall 1). `require` stays relative — `hooks/package.json` is `{"type":"commonjs"}`, type-safe (RESEARCH D; assumption A3).
- **Summary rows** `:89-124` — byte-identical semantics (first line `'GSD config reloaded (.planning/config.json updated):'`, then `  runtime: …`, `  mode: …`, `  hooks: { k=v, … }`, `  workflow: { … }`, `  models: { … }` filtered `!== undefined`, fallback `'  (no notable keys changed)'`, joined `'\n'`).
- **Envelope** `:127-132` — only change: `hookEventName: 'FileChanged'` → `'PostToolUse'` (protocol gate `lib/index.js:158` discards the whole block on name mismatch — case 6 is the tripwire). Emit via `process.stdout.write(JSON.stringify({hookSpecificOutput:{hookEventName:'PostToolUse',additionalContext}}))`; silence = write nothing.
- **Exit discipline** (clone `hooks/lib/hook-exit.js:30-38` — or plain discipline): only `allow(undefined)` / exit 0; **never exit 2** (bridge = block, RESEARCH B). Outer try/catch swallows everything → silent exit 0.
- **Rewrite-pass hygiene** (SCI-8): the file is inside ⑥'s walk (`build.mjs:421-425`); keep out any `~/.dsh`, `$HOME/.dsh`, `${stagingRoot}*` literal (from-patterns `build/lib/rewrite-map.cjs:29-39`) or per-build byte drift breaks build-smoke's equality.

### 2. `build/assets/gsd-hooks.json` (MODIFY — `:53-56` row)

Current (byte-exact):
```json
      { "matcher": "write|edit",
        "hooks": [
          { "type": "command", "command": "node \"${CLAUDE_PLUGIN_ROOT}/hooks/dsh-gsd-suite/run.cjs\" \"sh\" \"${CLAUDE_PLUGIN_ROOT}/hooks/gsd-phase-boundary.sh\"", "timeout": 10 }
        ] }
```
Edit: second array element after the phase-boundary object (comma before it), exact shape from RESEARCH C:
```json
          , { "type": "command", "command": "node \"${CLAUDE_PLUGIN_ROOT}/hooks/dsh-config-reload.cjs\"", "timeout": 5 }
```
Nothing else in the file changes: 16→17 commands, rows stay 14; NO new matcher row (pitfall 8). `config/gsd-hooks.json` regenerates at build (build.mjs:392) — never hand-edit it.

### 3. `build.mjs` (MODIFY — ⑤ insertion after `:401`)

Analog `:400-401` + comment `:394-399`/`:412-414`:
```js
  await mkdir(join(root, 'hooks', 'dsh-gsd-suite'), { recursive: true })
  await cp(join(root, 'build', 'assets', 'dsh-gsd-suite-run.cjs'), join(root, 'hooks', 'dsh-gsd-suite', 'run.cjs'))
```
Insert immediately after (hooks/ exists via `:387` capture, NO mkdir, NO `counters.copied++`):
```js
  await cp(join(root, 'build', 'assets', 'dsh-config-reload.cjs'), join(root, 'hooks', 'dsh-config-reload.cjs'))
```
Stays untouched: counters (`:374`, `copied 76 trees` in BUILD.md:29 success-form), ⑥ walk list `:421-425` (adapter IS rewritten — see SCI-8), gates A/B/C block `:439-448`.

### 4. `tests/build-smoke.test.mjs` (MODIFY — new byte-equality block ⑩)

Analog shapes — adversarial pre-rm at `:61`: `rmSync(join(ROOT, 'hooks', 'dsh-gsd-suite', 'run.cjs'), { force: true })`; ⑥ `:145-152` / ⑨ `:197-212` = `existsSync(built)` + `assert.equal(readFileSync(CANONICAL,'utf8'), readFileSync(built,'utf8'), '<diagnostic>')`.
New block (after ⑨'s `SKIP_DIRS` segment, ~`:215`):
1. pre-rm `hooks/dsh-config-reload.cjs` before the ① build (add next to `:61`);
2. after ① build: exists + `readFileSync(build/assets/dsh-config-reload.cjs) === readFileSync(hooks/dsh-config-reload.cjs)` (exact equality is attainable — tracked plain cp, no heredoc sentinels; with 09-VERIFICATION.md:56 distinction documented);
3. run `node build.mjs` a SECOND time → bytes stable (drifting staging-root literals would show here);
4. recommended (RESEARCH OQ2, planner decision): tiny registry assertion reusing the parse at `:156` — total command hooks 17, `Object.keys(registry.hooks).length` 5, group rows 14.
BUILD.md:29 `copied 76 trees` success-form stays as-is (no counter bump).

### 5. `tests/hooks-config-reload.test.mjs` (NEW — exactly 8 top-level `test(`)

- Runner/form: `node --test`, `node:assert/strict`, `spawnSync` — no fixture libs.
- Skip convention (clone `uat-harness:876-895`): if `!existsSync(join(ROOT,'hooks','dsh-config-reload.cjs'))` → `t.skip('hooks/dsh-config-reload.cjs missing — run `node build.mjs` before the hook cases (hooks/ is gitignored)')` + return. **No** `DSH_UAT_LIVE`/credential gate (cases need only node + the built artifact).
- Payload shape (clone `uat-harness:898-902`):
  ```js
  const r = spawnSync('node', [ADAPTER], {
    cwd: ROOT,
    encoding: 'utf8',
    input: JSON.stringify({ tool_name: 'edit', tool_input: { file_path: join(tmp, '.planning', 'config.json') }, tool_response: 'ok', cwd: tmp }),
  })
  ```
- 8 cases (CONTEXT specifics): ① target hit → exit 0 + parse stdout → `hookSpecificOutput.additionalContext` matches `/GSD config reloaded/`; ② non-target path → exit 0, stdout `''`; ③ same basename `config.json` outside `.planning/` → silent; ④ bad JSON → exit 0 + `could not be parsed`; ⑤ ENOENT → exit 0 + `deleted, falling back to defaults`; ⑥ envelope: `hookEventName === 'PostToolUse'` AND `!out.hookSpecificOutput.FileChanged` — assert no `'FileChanged'` substring; ⑦ stdin stall: `spawn` (not spawnSync) **without** closing stdin, env `GSD_CONFIG_RELOAD_STDIN_TIMEOUT_MS:'800'` → exits 0, empty output, <2s; ⑧ deliberate threw state (e.g. file_path resolving under a FIFO dir) → exit 0 silence.
- Cases under `mkdtempSync`; fixtures cleaned in `finally`. Exactly 8 registrations — ⑯'s source-line counter consumes them (SCI-3).

### 6. `BUILD.md` `:16` (MODIFY — arithmetic only)

`:16` is one long line; the only living counts (⑯ `:539-584` asserts `预期 N` and `N/N` each appear exactly once and match registration sum):
- `预期 89（tests 总数…` → `预期 97（…`
- `本地 80 pass / 9 skip（2026-12-03 全量实测…` → predict `88 pass / 9 skip`, then BACKFILL real numbers + new date after a full run (discipline in ⑯ comment `:537-538`: predict → run → backfill, never invent).
- `live 环境 89/89` → `97/97`; CI clause per established +2 arithmetic (predict `90 pass / 7 skip`), backfill from the real matrix run.
- The `validate-phase … 4 文件共 12 条注册` parenthetical: executor may append the new file's 8 in the same style — any number in this line must match the real run.

### 7. `tests/docs-consistency.test.mjs` (MODIFY — anchors ㉒㉓ + header list)

- Header list: add ㉒㉓ to the register at `:12-20` (one line each, D-04 lineage).
- Clone ㉑'s structure `:697-756`: fence-aware H1 split for MIGRATION (or the existing ⑰⑲ README-half discriminator for ㉒), then per-half (a) BANNED old-wording literals (each half's own old sentence — zh/en literals differ, per-half scan, ㉑ `:715-736`) and (b) positive anchors of the NEW wording per half (㉑ `:738-756` style, bilingual pairs).
- ㉒ README: banned = old zh `与 \`FileChanged\`(编辑 \`config.json\` 热重载):DSH 当前没有对应的宿主事件` fragment / old en "and \`FileChanged\` (hot-reload on \`config.json\` edits): DSH currently has no matching host events"; positive = new `17 个 hook` (zh) / `17 hooks` (en), channel-equivalence sentence, AND the blind-spot sentence (bash/外部编辑器) per half.
- ㉓ MIGRATION `:401`/`:835`: positive = new FileChanged-channel clause per half; negative = old zh「没有 `FileChanged`」-style bare-denial (the executor pins exact literals from the final wording in SCI-4's same wave); keep ㉑'s existing positives untouched.
- D-04 rule: zero hardcoded versions where pins exist.

### 8. `README.md` `:91`+`:210` & 9. `docs/MIGRATION.md` `:401`+`:835` (MODIFY — paired wording)

- README :91 zh (current verbatim): `- **hooks**:全部守卫与时序 hooks 完整生效(SessionStart / PreToolUse / PostToolUse / SubagentStop / Stop,14 个触发组、16 个 hook)。只有两类事件不触发——\`PreCompact\`(压缩前更新上下文状态)与 \`FileChanged\`(编辑 \`config.json\` 热重载):DSH 当前没有对应的宿主事件,它们静默降级、不影响其它 hooks;且压缩后的上下文水位由 \`read_context_budget\` 直读宿主真实读数,\`PreCompact\` 缺口的影响已被覆盖大半。`
  New (locked SC5): keep the count-of-groups phrasing, `16`→`17 个 hook`; second sentence becomes: only `PreCompact` does not fire; `FileChanged` takes effect **equivalently through the PostToolUse `write|edit` channel**; append blind-spot sentence (bash/外部编辑器直改不覆盖——宿主无 file-watch 事件). Same for en `:210` (byte-parallel half, 17 hooks).
- MIGRATION zh `:401`(verbatim): `DSH 只支持五类 hook 事件：\`SessionStart\`、\`PreToolUse\`、\`PostToolUse\`、\`SubagentStop\`、\`Stop\`（合计 14 个 matcher，分布 1 / 7 / 4 / 1 / 1）。没有 \`PreCompact\`、没有 \`FileChanged\`、也没有 statusline 事件。` → keep sentence 1 verbatim (five host events, 14 matchers — locked); upgrade only the FileChanged clause to the channel-equivalence wording + synced 17/14 hook counts; `:835` en same wave. **KEEP untouched**: `:395`/`:829` hooks-ownership row (「两侧同为 5 事件 / 14 matcher」 locked).

---

## Shared Patterns

- **Fail-open exit machine:** reference `hooks/lib/hook-exit.js:30-38` — `allow()` ⇔ exit 0 PASS; exit 2 = block (protocol). Applies to: adapter, every adapter error path.
- **Bounded read:** `hooks/lib/config-read.js:26-49` — O_NONBLOCK open, `isFile()` (EISDIR/ENXIO), 1MB EFBIG cap, fd-close in finally. Apply to: adapter (never raw `readFileSync`).
- **Canonical-asset + silent-cp + byte-equality net:** `build/assets/*` is the only survivable seat for product-tree files (build.mjs:375-377 rm + :387 capture); copy silently (no `counters.copied++`, build.mjs:412-414); build-smoke adversarial pre-rm + equality. Apply to: adapter file + its build.mjs step + build-smoke block.
- **stdin-test conventions:** `spawnSync('node',[hook],{input:JSON.stringify(payload),encoding:'utf8'})`; skip-with-diagnostic pointing at `node build.mjs`; top-level `test(` only (⑯ counter). Apply to: new test file.
- **Bilingual doc anchors (D-04):** same-wave old-negative + new-positive per half, per-language literals, one test per anchor. Apply to: ㉒㉓ + README/MIGRATION edits.

## Cross-File Lock-Step Constraints (SCI)

- **SCI-1** `build/assets/dsh-config-reload.cjs` + `build/assets/gsd-hooks.json` append + `build.mjs` copy = one wave. Land separately: unbuilt → skip-only green; registry-without-build-copy → hook spawn fail-open; copy-without-registry → dead file.
- **SCI-2** build-smoke pre-rm ↔ build.mjs copy name/path: both strings `'dsh-config-reload.cjs'`, `hooks/` root (no suite subdir). Rename breaks the adversarial premise or the assertion.
- **SCI-3** new test file (8 `test(`) ↔ `BUILD.md:16` rotation same wave — ⑯ exact-count machinery (`docs-consistency:539-584`) flames on mismatch; predict 97 → real-run → backfill.
- **SCI-4** README :91/:210 + MIGRATION :401/:835 wording ↔ new anchors ㉒㉓ same wave (D-04 Pitfall 5: half-edited doc or stale anchor = dead anchor).
- **SCI-5** 17 hooks / 14 rows conserved across: gsd-hooks.json append (16→17, no new row), README counts, MIGRATION counts, build-smoke registry assertion (if adopted). Gate C (72×1 SKILL markers) untouched.
- **SCI-6** Envelope contract: `hookEventName:'PostToolUse'` in adapter ↔ case ⑥ ↔ bridge `expectedEventName` gate. Any `FileChanged` string ⇒ whole block discarded ⇒ feature silently dead.
- **SCI-7** No new packages; `require('./lib/config-read.js')` relative (hooks tree `{"type":"commonjs"}`); read-fail must still be fail-open exit 0 (A3).
- **SCI-8** Adapter bytes must contain no rewrite-map from-pattern (`~/.dsh`, `$HOME/.dsh`, staging-root forms) — ⑥ rewrites it; staging-root literal would drift build#2 vs build#1 and SCI-2's equality goes red.
- **SCI-9** Env `GSD_CONFIG_RELOAD_STDIN_TIMEOUT_MS` (locked name) ↔ case ⑦ override; no other name may exist in code or tests.

## No Analog Found

- None. One caveat (recorded for the planner): no in-repo file implements the DSH-dialect *envelope* (hookEventName swap, no `event` key, no PascalCase normalization); the coverage is transposed FROM `hooks/gsd-config-reload.js` (upstream CC dialect) TO the bridge contract in RESEARCH §B — pair the adapter against RESEARCH, not against run.cjs (which does normalization the adapter must NOT do).

## Metadata

**Analog search scope:** `hooks/` (reference, untracked), `build/assets/`, `build.mjs`, `build/lib/`, `tests/*.test.mjs`, `BUILD.md`, `README.md`, `docs/`.
**Files scanned:** 15. **Pattern extraction date:** 2026-12-03.
