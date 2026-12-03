# Phase 11: FileChanged 等效补齐 - Research

**Researched:** 2026-12-03
**Domain:** DSH claude-code hooks bridge dialect + build-injection pipeline (repo-internal, zero external packages)
**Confidence:** HIGH (every load-bearing fact re-verified against source this session; line refs below)

> Provenance convention: `[FRESH]` = re-verified on disk this session (path:line + verbatim quote where the claim is a discrete value); `[INHERITED]` = fixed by locked decisions / milestone research, not re-derived here. All reserved citations quote the source verbatim.

<user_constraints>
## User Constraints (from CONTEXT.md — verbatim)

### Locked Decisions
- 注册:直挂 `node '${CLAUDE_PLUGIN_ROOT}/hooks/dsh-config-reload.cjs'`,不经 run.cjs 转发;PostToolUse `write|edit` 行第二命令 timeout **5s** (reversible)
- 构建拷贝不递增 `counters.copied`(沿 run.cjs / ui-frontend-evidence.cjs 覆盖件先例静默 cp 进 hooks/) (reversible)
- 连跑两次构建字节等值断言放 `tests/build-smoke.test.mjs`;`tests/hooks-config-reload.test.mjs` 保持 8 个纯 stdin 用例 (reversible)
- 守卫:`basename === 'config.json' && path.resolve(file_path) === path.resolve(cwd, '.planning', 'config.json')`,不满足即静默 exit 0 (reversible)
- 摘要与上游同构:runtime / mode / hooks / workflow / models 行 + `(no notable keys changed)` 兜底;读档复用 `hooks/lib/config-read.js` 的 `readConfigFileBounded`(1.24 形态) (reversible)
- 摘要语言:英文,与上游逐字同构;不译 (product; reversible)
- 同一 turn 多次 edit 不去抖,每次命中注入一次 (reversible)
- 失败语义:非 JSON / 无输入 / 解析异常 / 不可读一律 fail-open exit 0;绝不阻塞会话 (costly)
- 文本:ENOENT → `deleted, falling back to defaults`;坏 JSON → `could not be parsed`;其余静默零输出 (product; reversible)
- stdin 停滞保护:默认 8s;测试注入覆盖 env `GSD_CONFIG_RELOAD_STDIN_TIMEOUT_MS`(毫秒;env 名已锁定,不得另起名) (reversible)
- 输出 envelope 恒为 `{'hookSpecificOutput':{'hookEventName':'PostToolUse','additionalContext':...}}`,绝不输出 FileChanged(costly,桥契约)
- README 中英两半:「仅 'PreCompact' 不触发;'FileChanged' 经 PostToolUse 'write|edit' 通道等效生效」+ 盲区如实成文;计数 16 → 17 hooks / 14 触发组 (product; reversible)
- docs/MIGRATION.md 401/835 两半:五类宿主事件句保留,FileChanged 从句升级为通道等效口径,hooks 计数 17/14 同步,两半成对同波改 (reversible)
- docs/dshmarket/README.md 不加计数,仅复核确认 (reversible)
- 新文案并入 docs-consistency 锚点钉死(沿 Phase 8.1 D-04 先例);现无 hooks 差异段锚点,需新增 (reversible)

### Claude's Discretion
适配器内部代码结构、测试辅佐命名、与锁定文本无关的日志措辞由计划者/执行 agent 在 CFG-01..05 + ROADMAP SC1–5 内自行决定。

### Deferred Ideas (OUT OF SCOPE)
原生 file-watch(方案 B)/ PreCompact / 更新横幅 / 版本命名与发布面三件(Phase 12)。
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description (REQUIREMENTS.md) | Research Support |
|----|-------------------------------|------------------|
| CFG-01 | 新增 DSH 方言适配器(canonical build/assets/ + 构建拷贝进 hooks/);仅 `tool_input.file_path` 解析为 `<cwd>/.planning/config.json` 时输出「GSD config reloaded」摘要;其余零输出 | §Contract A/B, §Build, §Examples |
| CFG-02 | 注册面:PostToolUse write|edit 行追加第二命令(timeout 5s),config/gsd-hooks.json 构建期同步;输出恒 `hookEventName: "PostToolUse"`;17 hooks / 14 触发组 | §Contract C, §Build |
| CFG-03 | fail-open:非 JSON / 无输入 / 解析异常 / 不可读 exit 0;ENOENT →「deleted, falling back to defaults」;坏 JSON →「could not be parsed」;stdin 停滞 8s(测试注入可覆盖) | §Contract A/B, §Exit-code discipline |
| CFG-04 | tests/hooks-config-reload.test.mjs 8 用例全绿;docs-consistency 锚点同步;连跑两次构建字节等值 | §Tests, §Byte-equality |
| CFG-05 | README 中英两半新口径;docs/MIGRATION.md 401/835 同步;docs/dshmarket/README.md 复核 | §Docs |
</phase_requirements>

## Summary

Phase 11 adds a **DSH-dialect adapter** (`build/assets/dsh-config-reload.cjs`, build-copied into `hooks/`, registered as the 2nd command of the PostToolUse `write|edit` row) that translates Claude Code's `FileChanged → config.json` hot-reload semantics onto DSH's PostToolUse channel. [FRESH] verified end-to-end this session: the stdin payload shape the bridge actually builds (bridge `src/index.ts:327-348`), the exact consumption gate (`expectedEventName`, protocol `lib/index.js:158`), the copy/rewrite pipeline (build.mjs ⑤⑥), and every doc/test anchor the phase must rotate. 17 hooks / 14 trigger rows; fail-open on every path; blind spots (bash/external-editor edits) documented honestly.

**Primary recommendation:** implement in this order — (1) tracer slice: canonical asset skeleton + build copy step + registry 2nd command + build-smoke byte-equality assertion; (2) fail-open + summary semantics (reuse `hooks/lib/config-read.js`); (3) 8-case stdin test file + BUILD.md:16 rotation + docs-consistency anchors; (4) README/MIGRATION bilingual wording + dshmarket re-check — then full `npm test`.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Canonical adapter source | `build/assets/` (tracked) | — | Anything hand-added to `hooks/` is wiped by the next build (build.mjs ⑤ `rm` + re-capture, [FRESH] build.mjs:375-388); canonical-in-assets is the only survivable seat (run.cjs precedent build.mjs:394-401) |
| Registration row | `build/assets/gsd-hooks.json` | `config/gsd-hooks.json` (generated, gitignored) | `config/` is rebuilt from assets every build ([FRESH] build.mjs:392-393; diff today == byte-identical) |
| Copy into product tree | `build.mjs` ⑤ (after hooks capture, before ⑥ rewrite) | — | Position after capture ⇒ survives; before ⑥ ⇒ still gets path-rewrite pass ([FRESH] build.mjs:421-425 includes `hooks`); silent cp, no `counters.copied++` |
| Runtime semantics | Adapter (stdin-driven process) | Bridge (`@deepseek-ai/dsh-hooks-claude-code`) | Adapter only reads stdin/emits stdout JSON; bridge owns spawn, timeout, decode, injection |
| Contract guards | Tests (stdin-driven, no host) + build-smoke | docs-consistency anchors | 8 pure-stdin cases + byte-equality + wording locks |

## Standard Stack

**No new packages.** Core: `node:fs`/`node:path` + `hooks/lib/config-read.js` (already shipped, [FRESH] hooks/lib/config-read.js:26-49). Tests: `node --test` + `node:assert/strict` + `node:child_process spawnSync/spawn` (no fixture libs, per uat-harness convention). Registry schema: CC hooks.json command object shape as already used [FRESH] build/assets/gsd-hooks.json:53-56.

### Package Legitimacy Audit
N/A — zero external packages installed this phase (`npm install` not part of any task).

## Architecture Patterns

### Data Flow (R1, inherited shape re-verified)
DSH `write`/`edit` exec → bridge `tools/post-execute` (index.ts:252) → `runPoint('PostToolUse', exec.name, postToolPayload(exec, result))` → per-command spawn with `stdin = JSON.stringify(payload)+"\n"` (protocol lib/index.js:200) → adapter guard → (target only) summary → stdout envelope → `parseHookOutput` → `applyStructured` keeps `additionalContext` only if `hookEventName === expectedEventName` → `contextFrom` builds a UserMessage → injected as `additionalContexts` (index.ts:255-269).

## Field-Verified Contracts (the planner's load-bearing facts)

### A. stdin payload — the exact bridge-built shape [FRESH]
Bridge `src/index.ts` (vendored at `~/.dsh/profiles/web/node_modules/@deepseek-ai/dsh-hooks-claude-code@0.2.2-rc.5`, the same pin as package.json:31-32):
- `postToolPayload(exec, result)` (:346-348): `{ ...base(agent,'PostToolUse'), tool_name: exec.name, tool_input: exec.arguments, tool_use_id: exec.callId, tool_response: blocksToText(result.content) }` — `tool_input` is the **raw tool-call arguments object**, so `write`/`edit` carries `tool_input.file_path` (DSH write/edit arg name is `file_path`; in-repo simulated payloads already use exactly this shape, [FRESH] tests/uat-harness.test.mjs:901).
- `base()` (:327-335) adds top-level `session_id`, `transcript_path: ''`, `hook_event_name: event` — the CC-dialect key is `hook_event_name`, not `hookEventName`.
- `cwd` is injected at spawn time (:169): `payload: { ...payload, cwd: workdir ?? process.cwd() }`. Mirror upstream fallback in the adapter: `data.cwd || process.cwd()` ([FRESH] hooks/gsd-config-reload.js:42).
- There is **no `event` key** in PostToolUse payload — the upstream `unlink` branch (gsd-config-reload.js:59-68) has no DSH equivalent; ENOENT is a defensive path.

### B. stdout / exit-code machine contract [FRESH]
`@deepseek-ai/dsh-hook-protocol/lib/index.js` (same profile tree):
- `const BLOCKING_EXIT_CODE = 2;` (:72) — **exit 2 = block**, stderr becomes the blocking reason (:120-123). The adapter must never exit 2: every path (bad JSON, ENOENT, exceptions, stall) terminates exit 0 with either zero stdout or the envelope JSON.
- stdout is parsed as structured JSON only on exit 0 and only if trimmed stdout starts with `{` (:124-134).
- `applyStructured` (:143-168): `hookSpecificOutput` fields are extracted only when `eventName === expectedEventName`; explicitly `if (expectedEventName !== void 0 && eventName !== expectedEventName) return;` at **:158** — before `additionalContext` is read (:163-164). A `FileChanged` claim (or a missing `hookEventName`) has the whole event-scoped block — including additionalContext — discarded. Bridge passes `expectedEventName: point` with the comment "Discard a hookSpecificOutput block whose hookEventName names a different event than the one firing" (index.ts:175-177); for this row `point === 'PostToolUse'` (index.ts:254). ⇒ **output must be exactly `hookEventName: "PostToolUse"`** (CFG-02, locked as costly).
- `additionalContext` accumulates across matched hooks in hook order (lib/index.js:227-229) — the new command shares the row with `gsd-phase-boundary.sh` (build/assets/gsd-hooks.json:53-56); ordering = hooks array order, phase-boundary emits no additionalContext so no interaction beyond sequence.
- Timeout: hooks.json `timeout` (number) → `timeoutSec` → `timeoutMs = timeoutSec * 1e3` (bridge src/config.ts:105; protocol lib/index.js:197-199). Row default ceiling = cordis.patch.yml `defaultTimeoutMs: 300000`. So the registered timeout 5 becomes the **host wall-clock kill**; the adapter's internal 8s stdin-stall guard is a second, under-the-ceiling layer (in-host the 5s kill lands first — both are fail-open, no block either way; the env override `GSD_CONFIG_RELOAD_STDIN_TIMEOUT_MS` exists for the direct-spawn test only).

### C. Registration surface [FRESH]
`build/assets/gsd-hooks.json` (69 lines) = canonical; `config/gsd-hooks.json` currently byte-identical to it (verified by diff — build artifact in sync). Counts today: 16 command hooks / 14 group rows (SessionStart 1 row · PreToolUse 7 · PostToolUse 4 · SubagentStop 1 · Stop 1; commands 2+8+4+1+1=16). PostToolUse `write|edit` row = lines 53-56, currently one command (`run.cjs → sh gsd-phase-boundary.sh`, timeout 10). Exact append shape — second array element of the same row, no new matcher row:

```json
{ "type": "command", "command": "node \"${CLAUDE_PLUGIN_ROOT}/hooks/dsh-config-reload.cjs\"", "timeout": 5 }
```

After append: 17 command hooks, 14 rows (locked; matcher count in MIGRATION/README stays 14).

### D. Build pipeline: copy points, counters, byte-equality [FRESH]
- build.mjs ⑤ (lines 372-415): `rm` of skills/gsd-core/hooks/config/scripts → capture 4 trees → `cp build/assets/gsd-hooks.json config/gsd-hooks.json` (:392-393, counts) → **precedents to copy**: `mkdir hooks/dsh-gsd-suite; cp assets/dsh-gsd-suite-run.cjs hooks/dsh-gsd-suite/run.cjs` (:400-401) and ui-frontend-evidence (:415), both with `counters.copied` untouched — comment :412-414: "**不递增 `counters.copied`**:`copied N trees` 被 build-smoke 断成 76 …加一即红". The adapter copy `cp build/assets/dsh-config-reload.cjs hooks/dsh-config-reload.cjs` goes right after :401, same silent pattern.
- ⑥ rewrite pass walks `['skills','gsd-core','hooks','scripts']` (:421-425), so the adapter **is** passed through `rewrite()` — harmless only if the file contains no from-pattern. From-patterns ([FRESH] build/lib/rewrite-map.cjs:29-39): `${stagingRoot}/gsd-core`, `${stagingRoot}/skills`, `${stagingRoot}` (→ `$DSH_HOME`), and `~/.dsh*` / `$HOME/.dsh*` spellings. **Pitfall: keep `~/.dsh`, `$HOME/.dsh`, and any upstream staging paths out of adapter source/comments**; `$DSH_PROFILE_DIR/...` and `${CLAUDE_PLUGIN_ROOT}` are target-side and safe; a relative `require('./lib/config-read.js')` needs no rewrite and survives (hooks/package.json is `{"type":"commonjs"}`, so `.cjs` + `require()` of `hooks/lib/*.js` is type-safe).
- build-smoke: the "76 trees" assertion is ② at tests/build-smoke.test.mjs:95-104 (72 `gsd-*` skill dirs + gsd-core/VERSION + scripts/fix-slash-commands.cjs + config/gsd-hooks.json + hooks/ exists). Byte-equality-of-copy precedents **in the same file**: ⑥ wrapper canonical==built (:145-152) and ⑨ ui-frontend-evidence canonical==built (:197-212), both with the adversarial pre-`rmSync` of the built file before building (:61) so a deleted copy step cannot sail green on a stale file. The Phase-11 assertion reuses this shape: `rmSync(hooks/dsh-config-reload.cjs)` → build → exists + `readFileSync(assets)` === `readFileSync(hooks)` → build a second time → bytes stable. No sentinel normalization needed at file level: the Phase-09 "哨兵归一化 diff 0" precedent ([FRESH] .planning/milestones/v2.0-phases/09-real-uat/09-VERIFICATION.md:56) exists because **whole-tar** equality is unattainable by construction — every build injects random heredoc sentinels `GSD_[A-Z_]*_END_<32hex>` into ~60 of 985 files. Our adapter copy is a plain cp of tracked bytes with no sentinel, so exact equality holds; if it ever doesn't, that IS the regression signal.
- Gates A/B/C unaffected (gate C counts `gsd:dsh-adapter begin` ×72 skills only, run-gates.sh; a second PostToolUse command introduces no skill file).

## Tests: infra, minimal patterns, counts [FRESH]

- Runner: `node --test --test-concurrency=1 tests/*.test.mjs` (package.json:55; prepack packages build+suite :54).
- Minimal stdin-payload precedents: `spawnSync('node', [HOOK, ...], { input: JSON.stringify({ tool_name: 'bash', tool_input: { command } }) })` (uat-harness:814) and PostToolUse-shaped `{ tool_name: 'read', tool_input: { file_path }, tool_response: body }` (uat-harness:898-902). The 8 cases are the same shape for `write|edit` + `cwd`.
- Skip conventions to clone (WR-02 lineage): (a) missing built artifact ⇒ `t.skip` with a **diagnostic** reason pointing at `node build.mjs`, not a bare "skipped" (uat-harness:876-895); (b) host-gated files skip **only** when the host is absent, rethrow on any other load failure (bridge-gate:40-49); (c) real-build prerequisite probe (warm cache or registry) else skip (build-smoke:42-57). The 8 new cases need no host/credentials — only the built `hooks/dsh-config-reload.cjs` and `node`; on a cold clone without build they skip by convention (a).
- **Suite-count machinery (plan-breaking if missed):** docs-consistency ⑯ (tests/docs-consistency.test.mjs:539+) locks `BUILD.md:16`'s declared count to the top-level `test(` registration sum. Today 89 (= BUILD.md:16 declared; per-file sums 2+5+2+11+13+21+3+2+4+3+7+4+7+2+3). +8 ⇒ **97**; BUILD.md:16 must rotate in the same wave as the test file lands, following the predict→run→backfill discipline (STATE.md Phase 07/08/08-skill decisions: 预测形态先落行,全量实测后回填;CI 子句按 +2 算术).
- Envelope/detail case notes: case 6 asserts `output.hookEventName === 'PostToolUse'` (and absence of `FileChanged`); case 7 spawns the adapter **without closing stdin** and overrides `GSD_CONFIG_RELOAD_STDIN_TIMEOUT_MS` (locked env name) e.g. 800 to keep the test <2s; case 8 wraps a deliberate thrown state — e.g. `file_path` resolving under a directory swapped to a FIFO — asserting exit 0 silence.

## Docs: anchors to touch [FRESH]

| Surface | Today (verbatim) | Action |
|---|---|---|
| README zh `:91` | 「…14 个触发组、16 个 hook)。只有两类事件不触发——`PreCompact`…与 `FileChanged`…」 | CFG-05 rewording + 17 个 hook; new anchor |
| README en `:210` | "…14 trigger groups, 16 hooks). Only two event types do not fire — `PreCompact` … and `FileChanged`…" | paired rewording + new anchor |
| docs/MIGRATION.md zh `:395` / en `:829` (hooks-ownership row) | "两侧同为 5 事件 / 14 matcher…" | **keep** (五类宿主事件句保留, locked); matcher count unchanged |
| docs/MIGRATION.md zh `:401` / en `:835` | "没有 `PreCompact`、没有 `FileChanged`、也没有 statusline 事件" (zh) | FileChanged clause upgraded to 通道等效 wording, hooks 17/14 synced, zh+en same wave |
| docs/dshmarket/README.md | no hook counts (only :31 mentions `config/gsd-hooks.json` as own config) | re-check only, no edit [FRESH verified] |

docs-consistency currently has **21 numbered anchors ①–㉑** (21 top-level tests; latest ㉑ = MIGRATION ③′/fix-path bilingual parity, :697-755, the per-half per-language scanning pattern to copy for the new anchors). New anchors (㉒ README 双语新口径含盲区句;㉓ MIGRATION 双语 FileChanged 等效句) follow the D-04 discipline: old wording must vanish, new wording positive-anchored per half, one test per anchor, zero hardcoded versions where pins exist.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---|---|---|---|
| Bounded config read | one-off `readFileSync` | `hooks/lib/config-read.js` `readConfigFileBounded` | FIFO/device blocking, EISDIR, 1MB cap — already solved + test-pinned (config-read.js:14,26-49) |
| Exit semantics | raw `process.exit()` everywhere | discipline: exit 0 only; never 2 | exit 2 on DSH = block with stderr reason (protocol index.js:72,120-123) |
| Guard logic | novel path check | the basename+resolve double guard verbatim from gsd-config-reload.js:49-56 | proven against false positives on unrelated config.json |
| Registry sync | editing config/ by hand | edit build/assets + `node build.mjs` | config/ is regenerated; hand edits evaporate |

## Runtime State Inventory (string-rotation surface, rename-adjacent)

Not a rename phase; the "16 → 17 hooks" rotation's full tracked surface: README :91/:210 (only two files carry the hook count — grep-verified); MIGRATION zh :401 / en :835 (wording, not counts) ; BUILD.md:16 (89 → 97 test count); BUILD.md "copied 76 trees" success-form stays as-is. No test file hardcodes `16` hooks (grep-verified). `hooks/`, `config/`, `skills/`, `gsd-core/`, `scripts/` are gitignored product trees — nothing to migrate there. Runtime state: none (no DB, no OS-registered state; the reload is stateless per-event).

## Common Pitfalls

1. **Adapter exits 2 → user session sees a post-tool "block" feedback.** Root cause: any unhandled `require()` throw or path-setup crash. Avoid: whole body in try/catch; only `process.exit(0)` / `stdout.write`; treat `require('./lib/config-read.js')` load failure as silent exit 0 (mirrors upstream `crash(HOOK_ON_CRASH.ALLOW)` policy, gsd-config-reload.js:22,28,133-138).
2. **Hand-placing the file into `hooks/` instead of build/assets → silently wiped next build** (prepack always rebuilds). The canonical-asset discipline + build-smoke adversarial pre-rm + byte-equality assertion is the net (build.mjs:394-401 comment block).
3. **`counters.copied++` on the new copy → "copied 77 trees" and both build output and BUILD.md rotation drift.** Keep the silent-cp precedent (build.mjs:412-414).
4. **Adapter source containing `~/.dsh` / `$HOME/.dsh` / staging-root path strings → ⑥ rewrite mutates shipped bytes** (and staging-root ones per-build!). Keep such literals out (rewrite-map.cjs:29-39).
5. **`hookEventName` missing or `"FileChanged"` → block discarded silently → feature silently dead** (protocol index.js:158). Case 6 of the new suite is the tripwire.
6. **BUILD.md:16 not rotated with the +8 file → docs-consistency ⑯ flames the whole suite.** Rotate in the same wave; predict → real-run → backfill (STATE.md Phase 07 discipline).
7. **Doc wording edited in only one half / old anchor still matching → dead anchor**. Both halves same wave, old-vs-new anchor replacement same task (Phase 8.1 D-04 Pitfall 5 lineage).
8. **matcher-row bloat**: adding a `{matcher:"write|edit"}` row instead of a hook inside the row changes 14 → keep 14 (locked count is asserted by docs, not by a test — the registry is test-asserted only via ⑦ secret-read dispatch, so the count needs a doc anchor or a row-count assertion in build-smoke; recommend adding a tiny row-count assertion there since the suite already parses the registry at :156-161).

## Code Examples

Minimal case-3 driver (shape from uat-harness:898-902, adapted):

```js
const r = spawnSync('node', [ADAPTER], {
  input: JSON.stringify({ tool_name: 'edit', tool_input: { file_path: join(tmp,'.planning','config.json') }, tool_response: 'ok', cwd: tmp }),
  encoding: 'utf8',
})
assert.equal(r.status, 0); const out = JSON.parse(r.stdout)
assert.equal(out.hookSpecificOutput.hookEventName, 'PostToolUse')
assert.match(out.hookSpecificOutput.additionalContext, /GSD config reloaded/)
```

Envelope (locked): `{"hookSpecificOutput":{"hookEventName":"PostToolUse","additionalContext":"GSD config reloaded (.planning/config.json updated):\n  runtime: …\n  mode: …\n  hooks: { … }\n  workflow: { … }\n  models: { … }"}}`

Build-smoke addition (pattern = ⑥/⑨): adversarial rm → build → exists && canonical==built → build#2 → bytes stable && canonical==built.

## Assumptions Log

| # | Claim | Risk if Wrong |
|---|-------|---------------|
| A1 | `write`/`edit` runtime payload in a live DSH session has `tool_input.file_path` exactly as simulated (bridge passes `exec.arguments` verbatim; tool args are DSH's `file_path`) | Summary never fires on live host — Phase 12 PUB-02 live probe is the backstop; the 8 stdin cases are shape-identical to the bridge's own builder |
| A2 | The bridge instance in `profiles/web` (0.2.2-rc.5) equals the packaged dependency consumers resolve (`package.json:31-32` pin) | Consumption semantics differ — mitigated: same version pin, spec-level line refs; live probe re-verifies |
| A3 | `hooks/lib/config-read.js` require resolves from `hooks/dsh-config-reload.cjs` on the packaged tree (hooks/package.json `{"type":"commonjs"}` ships inside the captured hooks tree) | MODULE_NOT_FOUND → must still be fail-open exit 0 (pitfall 1) — degraded to "feature dead + silent", caught by row case 3 in CI/prepack |

## Open Questions (RESOLVED)

1. **Test target: built `hooks/` copy vs canonical asset?** Recommend built copy + skip-if-missing (uat-harness precedent; tests "what ships"), byte-equality remains build-smoke's job. Planner assumption to fix in plan. **(RESOLVED)** 11-02「OQ1 测试对象裁定」:测构建产物 `hooks/dsh-config-reload.cjs` + skip-if-unbuilt(用例文件 ADAPTER 指向产物);字节等值归 build-smoke ⑩(11-01 已落地),不重复断言字节。
2. **Registry row-count assertion**: add a 17-commands/14-rows assertion to build-smoke (registry already parsed at :156-161) or rely on doc anchors only? Recommend adding — cheapest drift tripwire; plan-level decision. **(RESOLVED)** 建议采纳:⑩(d) 注册表断言已入 11-01 Task 2 —— command 17 / 事件键 5 / 行 14 / matcher 键 11 + write|edit 行 2 元(timeout 5),诊断文案对齐 17-command/14-row。
3. **Summary fallback exactness**: upstream builds `  hooks: { k=v, … }` etc. only from non-undefined values (gsd-config-reload.js:95-119) — the "同构" target is those byte patterns; verify no additional spacing drift in the adapter. **(RESOLVED)** 落为精确串 hit-gate:11-01 Task 1 F 端到端门以 case 精确串断言 `  runtime: standard` 与 `  hooks: { tdd_mode=true }`,空格外漂即红——不再依赖目检。 
4. **`tool_response` in adapter**: not consumed (guard needs only tool_input+cwd); confirm no future use so field stays ignored without assertion. **(RESOLVED)** 确认无未来使用:11-01 Task 1 A.2 明列 `tool_response`/`tool_name`/`session_id` 全部不消费、不校验、零断言。
5. **BUILD.md:16 arithmetic**: predict 97 registered / local 88 pass+9 skip (built checkout; precise split after real run), CI clause per the established +2 arithmetic — backfill numbers, do not invent. **(RESOLVED)** 11-02 Task 2 裁定:89+8=97;本地 predict 88 pass / 9 skip、全量实测后回填;CI 子句按 +8 推演 90 pass / 7 skip 留待矩阵回填——不发明(predict→run→backfill)。

## Environment Availability

Step 2.6: SKIPPED (no external dependencies) — adapter and tests use Node built-ins + fs fixtures under `mkdtemp`; the only external surface (a live DSH host) is Phase 12 scope. Node ≥ 24 (engines, README requirement) suffices; `node` is present (this session's tooling).

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | `node:test` (Node built-in runner), `--test-concurrency=1`, `node:assert/strict` |
| Config file | none — plain `tests/*.test.mjs` glob (package.json:55) |
| Quick run command | `node --test --test-concurrency=1 tests/hooks-config-reload.test.mjs tests/build-smoke.test.mjs tests/docs-consistency.test.mjs` |
| Full suite command | `npm test` (prepack: `node build.mjs && npm test`) |

### Phase Requirements → Test Map
| Req | Behavior | Test Type | Automated Command | File |
|-----|----------|-----------|-------------------|------|
| CFG-01 | 目标命中输出摘要 / 非目标与跨目录静默 | unit (stdin) | `node --test tests/hooks-config-reload.test.mjs` cases 1-3 | new (Wave 0) |
| CFG-02 | envelope `hookEventName==='PostToolUse'`; registry row + config sync | unit + static | cases 6 + build-smoke registry assert | new + build-smoke |
| CFG-03 | 坏 JSON / ENOENT 文本 / 停滞 / 异常 exit 0 | unit (stdin) | cases 4,5,7,8 | new |
| CFG-04 | 两次构建字节等值 + docs anchors | integration (real build) + static | `node --test tests/build-smoke.test.mjs tests/docs-consistency.test.mjs` | build-smoke + docs-consistency |
| CFG-05 | README/MIGRATION 双语新口径 | static | `node --test tests/docs-consistency.test.mjs` | docs-consistency (new ㉒㉓) |

### Sampling Rate
- **Per task commit (orchestrator wave-atomic):** `node --test --test-concurrency=1 tests/hooks-config-reload.test.mjs` (fast, stdin-only) while editing; the two static files when touching docs/build.
- **Per wave merge:** `npm test` (89 → 97 registered; ~80s class).
- **Phase gate:** `npm test` green + `node build.mjs` gates A/B/C green (build-smoke covers) before `/gsd:verify-work`; live-host probe deferred to Phase 12 PUB-02.

### Wave 0 Gaps
- [ ] `tests/hooks-config-reload.test.mjs` — new; 8 `test(` registrations, skip-if-unbuilt convention (uat-harness:876-895 pattern)
- [ ] build-smoke: new byte-equality block + recommended 17/14 row-count assertion
- [ ] docs-consistency: new anchors ㉒ (README) / ㉓ (MIGRATION) — must land same wave as the wording
- [ ] `BUILD.md:16` rotation to 97 (predict → backfill) — same wave as the test file

## Security Domain

(security_enforcement: true, ASVS level 1, block_on high; nyquist_validation: true.)

| ASVS | Applies | Control |
|------|---------|---------|
| V5 Input Validation | yes | bounded read: `readConfigFileBounded` (1MB cap, O_NONBLOCK open, EISDIR/EFBIG), JSON.parse-only, no glob interpolation; unknown paths silently exit 0 |
| V4 Access Control | no | guard restricts action to the one planning-config path; no privilege surface |
| V2/V3/V6 | no | no auth/session/crypto |

Threat note: `config.json` content is echoed into model context — it is user-owned project config, not untrusted remote input; the standard control is the bounded read + no code path injecting attacker strings beyond JSON values verbatim. No command construction from config (unlike the guards this phase is not a security hook); the one adjacent STRIDE item is denial-of-service via FIFO/oversize config, already covered by the shared reader.

## Sources

### Primary (verified on disk this session)
- `.planning/phases/11-filechanged/11-CONTEXT.md` — 16 locked decisions + discretion + deferred
- `hooks/gsd-config-reload.js` (:11-16, :22, :28, :33, :42, :49-56, :59-68, :76, :89-124, :127-138) — upstream semantic source
- `hooks/lib/config-read.js` (:14, :26-49, :58-60) / `hooks/lib/hook-exit.js` (:30-51) / `hooks/dsh-gsd-suite/run.cjs` (:42-67)
- `build/assets/gsd-hooks.json` (:53-56) / `config/gsd-hooks.json` (diff == identical) / `build.mjs` (:372-415, :421-425, :434-448, :450-453) / `build/lib/rewrite-map.cjs` (:27-39)
- `tests/build-smoke.test.mjs` (:42-57, :61, :95-104, :145-152, :197-212, :252-274) / `tests/uat-harness.test.mjs` (:74-106, :814, :876-902) / `tests/bridge-gate.test.mjs` (:40-49) / `tests/docs-consistency.test.mjs` (:539+, :697-755)
- `~/.dsh/profiles/web/node_modules/@deepseek-ai/dsh-hooks-claude-code/src/index.ts` (:168-178, :252-270, :327-348) + `src/config.ts` (:105); `@deepseek-ai/dsh-hook-protocol/lib/index.js` (:72, :112-136, :143-168, :197-221); `bridge.js` (:13); `cordis.patch.yml`; `package.json` (:31-32, :54-55); `README.md` (:91,:210); `docs/MIGRATION.md` (:395,:401,:829,:835); `BUILD.md` (:16)

### Secondary (inherited research)
- `.planning/research/MILESTONE-PLAN-2026-12-02.md` §3 — R1 design, 8-case table, blind-spot wording
- `.planning/milestones/v2.0-phases/09-real-uat/09-VERIFICATION.md` (:56) — sentinel-normalization precedent

## Metadata

**Confidence breakdown:** Standard stack: HIGH (zero packages, repo-verified). Architecture: HIGH (pipeline read line-by-line). Pitfalls: HIGH (each grounded in an existing test/comment). Envelope contract: HIGH (vendor source read at present pin).
**Research date:** 2026-12-03  **Valid until:** 2026-12-13 (stable repo machinery; re-check if the DSH bridge pin moves past 0.2.2-rc.5).
