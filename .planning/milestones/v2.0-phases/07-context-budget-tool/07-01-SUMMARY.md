---
phase: 07-context-budget-tool
plan: "01"
subsystem: api
tags: [context-budget, read_context_budget, source, valueSchemaSpecToJsonSchema, validateJsonSchemaValue, dsh-tools, host-dialect, live-count, tracer]

requires:
  - phase: 06-gsd-1-23-0
    provides: "`context-budget.js` / `context-budget-tool.js` / 4 条纯函数用例、`BUILD.md:16` 活体计数纪律（D-11/F-03）与宿主方言的 research 实测（E2/Pitfall 1/2）"
provides:
  - "`SOURCES` frozen 三值闭集（D-14）+ `budgetReport` 的 `source` 入参与降级 floor 的 `source:'none'`（D-04/F-06 一处改动覆盖三条降级 return）"
  - "可用分支 `source` 归因：白名单（`tokenMeter`/`both`）采用、未传时按 `projectedTokens` 到场与否派生（D-03）、无法识别一律 fail-closed 到 `'none'`"
  - "`export const OUTPUT_SCHEMA`（D-16）+ `source: { type:'string', required: true, enum: [...SOURCES] }`（属性内 `required:true` 方言）+ `render` 的 `via <source>` 标记"
  - "host-gated ③ 用例（本地 skip / CI 真跑）：宿主方言编译 + 真实降级/可用值过 `validateJsonSchemaValue` + 删 `source` 负向对照恰 1 条错误"
  - "`BUILD.md:16` 58→59，与新增 `test(` 同提交（D-11）；⑯ 与全套件（`ℹ tests 59`）全绿"
affects: [07-02, 07-03, 08-skill-wiring, 09-uat]

# 口径：chars/4 over 本计划实际改动的五个文件（`context-budget.js` / `context-budget-tool.js` /
# `tests/context-budget.test.mjs` / `tests/plugin-boot.test.mjs` / `BUILD.md`），实测 5,428 字符
# （git diff 683cd996..HEAD 的 +/- 行字符和）⇒ 1,357；不是 harness 的 token 计数。
actuals:
  tokens: 1357
  tasks: 2
  commits: 2
  plan_head_before: 683cd996e2542ee3f7d092d986bdeb6d3cf8a937
  plan_head_after: 10c8851748ecef3ce2126f4ca175908b7b877666

tech-stack:
  added: []
  patterns:
    - "frozen const 数组做 schema enum 的单一真源（`SOURCES` 照 `LEVELS` 形态；`enum: [...SOURCES]` 不写第二份字面量）"
    - "降级强制只写进 floor：`{ ...floor, reason }` 的三条降级 return 自动合规，反向断言钉住「调用方传 `both` 仍回落 `none`」"
    - "host-gated 用例三段式：宿主 API 用 `await import` + 只吞 `ERR_MODULE_NOT_FOUND`（`return t.skip`）、正例编译、真实产出值过校验 + 删字段负向对照"

key-files:
  created:
    - .planning/phases/07-context-budget-tool/07-01-SUMMARY.md
  modified:
    - context-budget.js
    - context-budget-tool.js
    - tests/context-budget.test.mjs
    - tests/plugin-boot.test.mjs
    - BUILD.md

key-decisions:
  - "可用分支的 `source` 取值：入参严格等于 `tokenMeter`/`both` 时原样采用；`undefined`（调用方未传）按 D-03 归因派生（`projectedTokens` 在席 ⇒ `both`，缺席 ⇒ `tokenMeter`）；任何其它值 fail-closed 到 `'none'`——工具永不宣称一个自己不能承保的来源"
  - "probe-disposition 两条 flagged assumption 按计划显式记录、不宣称解决：幂等/单调性（同一 step 内重复调用相等，断言由 07-02 ⑩ 与 07-03 探针 A3/A3b 承接）；并发（无锁、无模块级可变状态是阅读结论，本 phase 不构造并发测试）"
  - "`BUILD.md:16` 的本地 pass/skip 子句按 S-3 实跑取值：全套件实测 `tests 59 / pass 50 / skipped 9 / fail 0` ⇒ 写 `50 pass / 9 skip`；CI 子句按算术 52+1=53 pass / 7 skip；`预期 N` 恒为注册行总数 59，不随环境变化"

requirements-completed: [CTX-01, CTX-03, VER-01]

coverage:
  - id: D1
    description: "`source` 端到端贯通：`execute()` 的 D-03 归因 → `budgetReport` 形状（floor 恒 `'none'`、可用分支白名单/派生）→ `OUTPUT_SCHEMA` 声明 → `render` 文案 → 既有 ②③ 断言的 `source` 扩展"
    requirement: CTX-01
    verification:
      - kind: unit
        ref: "tests/context-budget.test.mjs#②③（新增 source 断言 + 「调用方传 both 仍回落 none」反向断言；ℹ tests 4 / pass 4 / fail 0）"
        status: pass
      - kind: other
        ref: "node --input-type=module TRACER source-thread（8 断言含 degraded forced to none / unknown source fails closed）→ TRACER source-thread: PASS"
        status: pass
    human_judgment: false
  - id: D2
    description: "`OUTPUT_SCHEMA` 导出 + DSH 方言门：宿主方言编译后顶层 `required` 含 `available`/`level`/`source`、`properties.source.enum` 逐字等于 `SOURCES`；真实降级值与真实可用值过 `validateJsonSchemaValue` 得 `[]`；删 `source` 键的负向对照恰好 1 条含 source 的错误"
    requirement: CTX-01
    verification:
      - kind: other
        ref: "host-dialect evidence：node --input-type=module 对 pinned @deepseek-ai/dsh-tools 0.2.2-rc.5（DSH_INSTALL，只读）→ required ['available','level','source'], enum 等值, [] / [], 负向对照 \"missing required property \\\"value.source\\\"\""
        status: pass
      - kind: integration
        ref: "tests/plugin-boot.test.mjs#③（host-gated：本机无宿主包按 S-2 恒 skip，CI 含宿主包真跑）"
        status: unknown
    human_judgment: true
    rationale: "③ 在本 checkout 本地 skip 是 S-2 的设计形态（repo 无 @deepseek-ai/dsh-tools）；相同断言已用只读方式对 pinned rc.5 宿主包实跑通过，但 ③ 自身的 CI 真跑才是设计的证明面——verifier 需确认 CI（compat-matrix）绿后收口"
  - id: D3
    description: "活体计数同提交：新增 1 条 host-gated `test(` ⇒ `BUILD.md:16` 58→59（本地 50/9、CI 53/7、self-pair 59/59），⑯ 机器守卫与全套件全绿"
    requirement: VER-01
    verification:
      - kind: unit
        ref: "tests/docs-consistency.test.mjs#⑯（ℹ tests 16 / fail 0：预期 59 恰 1 处、59/59 自配对恰 1 处、与顶层注册行总数相等）"
        status: pass
      - kind: other
        ref: "npm test（ℹ tests 59 / pass 50 / skipped 9 / fail 0，exit 0；BUILD.md:16 携带实测本地子句）"
        status: pass
    human_judgment: false

duration: 9 min
completed: 2026-11-29
status: complete
---

# Phase 07 Plan 01: source 贯通切片 + D-16 schema 方言门 Summary

**`source` 从 `execute()` 的 D-03 归因一路穿到 `budgetReport` 形状（floor 恒 `'none'`）、`OUTPUT_SCHEMA` 的宿主方言（属性内 `required: true` + `enum: [...SOURCES]`）、`render` 的 `via` 来源标记与既有 ②③ 断言；`OUTPUT_SCHEMA` 导出并新增 host-gated ③，与 `BUILD.md:16` 58→59 落在同一提交。**

## Performance

- **Duration:** 9 min
- **Started:** 2026-11-29T04:03:36Z
- **Completed:** 2026-11-29T04:12:52Z
- **Tasks:** 2/2
- **Files modified:** 5（`context-budget.js` / `context-budget-tool.js` / `tests/context-budget.test.mjs` / `tests/plugin-boot.test.mjs` / `BUILD.md`）

## Verification（plan-level 六步，顺序固定，全部亲跑）

1. 纯函数腿：`node --test --test-concurrency=1 tests/context-budget.test.mjs` → `ℹ tests 4 / pass 4 / fail 0`（仍是 4 条，D-05 边界未越）。
2. 贯通腿：`TRACER source-thread: PASS`（8 断言：SOURCES 值域、degraded forced to none、missing window/pressure、meter-only、both、unknown source fails closed）。
3. 接线腿：`sources-line=1 / floor-source=1 / report-source=1` + schema 行同时含 `required: true` 与 `enum: [...SOURCES]` + render 解构且 `render-source-hits=2` → `source thread wiring: PASS`。
4. 方言腿：`tests/plugin-boot.test.mjs` → `ℹ tests 3 / pass 1 / skipped 2 / fail 0`（本地 ① 与 ③ 均 host-gated 恒 skip，只有 ② 真跑；CI 预期 `pass 3 / skipped 0`）。
5. 计数腿：`BUILD.md:16` 五个数字成套（`预期 59` / `50 pass / 9 skip` / `53 pass / 7 skip` / `59/59`）；`tests/docs-consistency.test.mjs` → `ℹ tests 16 / fail 0`。
6. 全套件：`npm test` → `ℹ tests 59 / pass 50 / skipped 9 / fail 0`（exit 0），`BUILD.md:16` 携带实测本地子句。

**补充（可重跑、只读）宿主方言证据：** 因本 checkout 无 `@deepseek-ai/dsh-tools`（repo `node_modules` 里 `require.resolve` → `MODULE_NOT_FOUND`），③ 用例本地只能 skip。为不让方言腿只有「CI 上会跑」的承诺，在 pinned `DSH_INSTALL`（rc.5，与 `engines.dsh` 逐字相等）里对**仓库当前文件内容**做了零写入的等价实跑：`valueSchemaSpecToJsonSchema(OUTPUT_SCHEMA).required === ["available","level","source"]`、`properties.source.enum` 逐字等于 `[...SOURCES]`、真实降级值（`budgetReport({pressureTokens:123})`）与真实可用值（`…projectedTokens:310000, source:'both'`）过 `validateJsonSchemaValue` 均为 `[]`，浅拷贝删掉 `source` 后恰好 1 条 `missing required property "value.source"`。`HOST-DIALECT EVIDENCE: PASS`——「漏 `source` 变成 `INVALID_TOOL_OUTPUT`」与「顶层 `required` 被 `JsonSchemaError` 拒收」两条 Pitfall 都按研报口径实测关掉。

## Accomplishments

- `context-budget.js`：`SOURCES` frozen 三值闭集（注释写明 D-14 依据，`sessionProjections` 不是合法取值）；`budgetReport` 新增 `source` 入参，floor 5 键 → 6 键且恒 `'none'`，可用分支 10 键 → 11 键按「白名单 → 未传时按数据派生 → fail-closed」取值。
- `context-budget-tool.js`：`OUTPUT_SCHEMA` 由模块私有改为导出（D-16 唯一的接口变更）；`source` 属性紧跟 `level` 用同方言形态；`render` 可用分支读数带 `via <source>`，降级文案与第二段（`compactionRatio` 归属 07-02 的 D-13）逐字符未动。
- `execute()`：可用路径补 `source` 实参（`projectedTokens === undefined ? 'tokenMeter' : 'both'`），三条降级 return 原样——floor 的 `'none'` 已覆盖，`compactionRatio` 不提前读取。
- `tests/context-budget.test.mjs`：②③ 只扩断言不增 `test(`；反向断言留言 `a caller-supplied source must not survive the degradation floor`（PATTERNS R-1 收尾建议落地）。
- `tests/plugin-boot.test.mjs`：新增 ③（标题含 `OUTPUT_SCHEMA`/`宿主方言`/`validateJsonSchemaValue`），skip 用 `ERR_MODULE_NOT_FOUND` 的唯一合法写法；`budgetReport`/`SOURCES` 静态导入不参与 skip 判定。
- `BUILD.md:16`：58 → 59，与新增 `test(` 同提交；⑯ 四断言全绿。

## Task Commits

Each task was committed atomically:

1. **Task 1 (tracer): 端到端一条 `source` 切片** — `07402e7` (feat)
2. **Task 2 (auto): D-16 schema 方言门 —— 导出 + host-gated 用例 + 活体计数** — `10c8851` (feat)

**Plan metadata:** final `docs(07-01)` commit（SUMMARY + STATE + ROADMAP + REQUIREMENTS，见 completion notes）

## Files Created/Modified

- `context-budget.js` — `SOURCES` + `budgetReport` 的 `source` 入参 / floor `'none'` / 可用分支归因
- `context-budget-tool.js` — `export const OUTPUT_SCHEMA`、`source` schema 属性、`render` 来源标记、`execute()` 的 D-03 实参
- `tests/context-budget.test.mjs` — ②③ 的 `source` 断言 + 反向 floor 断言（仍 4 条）
- `tests/plugin-boot.test.mjs` — 新的 host-gated ③（3 条）
- `BUILD.md` — 唯一活体计数行 58 → 59

## Decisions Made

- 可用分支 `source` 的三段取值（白名单采用 / 未传时按 `projectedTokens` 到场与否派生 / 其余 fail-closed `'none'`）：这是 PLAN 的 `<verify>` 8 断言与 ②③ 断言共同钉住的唯一自洽形态，且与 must_haves 第二条逐词一致。
- 两条 probe-disposition flagged assumption 显式记录、不宣称解决（见下方 Flagged Assumptions）。
- `BUILD.md:16` 本地子句以 `npm test` 实测写入（50/9 与计划注记一致）；CI 子句按算术 53/7；总数 59 是注册行总数、不随环境变化。

## Flagged Assumptions（probe-dispositions §C，按计划记录、不假装已解决）

1. **CTX-01 · idempotency**（unresolved → flagged）：读数类工具没有「固定输入」；同一 step 内重复调用应返回**相等**值（D-17），宿主推进 usage 后才前进。本计划的 ②③ 只钉形状；「相等」这一性质的断言在 07-02 单测 ⑩ 与 07-03 探针 A3/A3b 出现，本计划不宣称它是形式化保证。
2. **CTX-01 · concurrency**（unresolved → flagged）：本模块无锁、无模块级可变状态（`DEFAULT_THRESHOLDS` / `HARNESS_COMPACTION_RATIO` / `LEVELS` / `SOURCES` 全部 frozen），并发调用各自读宿主快照、互不写共享状态——这是**阅读得出的性质**，本 phase 不构造并发测试。

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- **Ready for 07-02**（`resolveReading` host-free 决策缝与五路径单测 + D-08/D-13）：本计划已把 `SOURCES` 域、`budgetReport` 的 `source` 形状与 schema 方言钉死，07-02 的 D-09 下移可直接复用 `SOURCES` 归因。
- **已知承接项**：`compactionRatio` 的运行时读取（`ctx.get('compaction').config.thresholdRatio`）与 `render` 第二段 ratio 文案归 07-02 的 D-13；`index.js` / `cordis.patch.yml` / `.planning/REQUIREMENTS.md` 判据前向注记归 07-03。
- **Requirements 记账**：`CTX-01` / `CTX-03` / `VER-01` 同时被 07-02、07-03 声明（shared-ID gate #2388），REQUIREMENTS.md 的勾选由最后一个声明的计划的 SUMMARY 触发（`requirements.ready-ids` 本次返回空 ready 集，已记录为预期行为）。
- **无阻断项**。3091 实例与 `~/.dsh` 全程未动；DSH install 树只做只读 import（host-dialect 证据），零写入。

---

*Phase: 07-context-budget-tool*
*Plan: 01*
*Completed: 2026-11-29*

## Self-Check: PASSED

- Key files exist on disk: `context-budget.js` / `context-budget-tool.js` / `tests/context-budget.test.mjs` / `tests/plugin-boot.test.mjs` — FOUND
- Task commits are ancestors of HEAD: `07402e7` FOUND, `10c8851` FOUND
- `gsd run check evaluation-scope --plan 07-01 --commits-only` → `status: resolved`, both plan commits on this branch
- Plan-level verification: `ℹ tests 4` (②③ with source assertions) · `TRACER source-thread: PASS` · wiring gates PASS · `plugin-boot ℹ tests 3 / fail 0` · `docs-consistency ℹ tests 16 / fail 0` · full suite `ℹ tests 59 / pass 50 / skipped 9 / fail 0`
- Host-dialect evidence (read-only, pinned rc.5): `HOST-DIALECT EVIDENCE: PASS`
