---
phase: 07-context-budget-tool
plan: "02"
subsystem: api
tags: [context-budget, read_context_budget, resolveReading, host-free, compactionRatio, thresholdRatio, D-08, D-09, D-13, D-10, D-17, live-count]

requires:
  - phase: 07-01
    provides: "`SOURCES` 三值闭集 + `budgetReport` 的 `source` 形状（floor 恒 `'none'`）+ `OUTPUT_SCHEMA` 导出 + host-gated ③ + `BUILD.md:16` = 59"
provides:
  - "host-free `resolveReading({ meter, projections, compaction, session, thresholds })`：`execute()` 39 行决策逻辑整体下移（D-09），五条路径固定顺序、零宿主 import、零模块级状态"
  - "阈值矛盾被接住：`normalizeThresholds` 仍抛 `RangeError`，但工具永不失败——catch 分支 `budgetReport({})` 空参折算（F-02 不二次抛），reason 以 `thresholds must satisfy notice <= warn <= critical` 开头、`source:'none'`（D-08）"
  - "`compactionRatio` 运行时读取（`ctx.get('compaction').config.thresholdRatio`，非 basic 后端无 `config` 字段的防御读）→ 数值才采用、否则 `undefined`；回落归一在 `budgetReport` 内完成；`render` 百分比与读数同源（`HARNESS_COMPACTION_RATIO * 100` 零引用）并带 `ratio-space` / `headroom` 两层语义限定（D-13）"
  - "七条 host-free 用例 ⑤–⑪：五条决策路径 + 非递减/两会话隔离守卫（允许相等，D-10/D-17）+ 压缩比显式值/回落（D-13）；`execute()` 39 → 16 行"
  - "`BUILD.md:16` 59→66 与 7 条 `test(` 同提交（D-11）；⑯ 与全套件（`ℹ tests 66 / pass 57 / skipped 9 / fail 0`）全绿"
affects: [07-03, 08-skill-wiring, 09-uat]

# 口径：chars/4 over 本计划实际改动的四个文件（`context-budget.js` / `context-budget-tool.js` /
# `tests/context-budget.test.mjs` / `BUILD.md`），实测 10,513 字符（git diff 2b75023..HEAD 的
# +/- 行字符和，与 07-01 同法）⇒ 2,628；不是 harness 的 token 计数。
actuals:
  tokens: 2628
  tasks: 3
  commits: 3
  plan_head_before: 2b75023aa85422255419d1e803dbfb2f81b1b65e
  plan_head_after: 28f486bcf36f678105711faff55e06eb4c349e34

tech-stack:
  added: []
  patterns:
    - "决策信号全部住在 host-free 一侧：新增的每个 if / try / 默认值都能被 `tests/context-budget.test.mjs` 里的手写对象字面量触达（S-1/F-09 的显式延伸）"
    - "降级返回不手写 `source`：floor 的 `'none'` 是「唯一产出形状」纪律（F-06），仅阈值矛盾分支用 `budgetReport({})` 空参折算（F-02）"
    - "wiring 层只保留「服务读取 + 单点调用」：三处 `ctx.get(...)` 不包 try/catch（E1 缺席返回 `undefined` 不抛），需要 catch 的是服务方法，它们住在纯函数里"
    - "比值类字段的取值三级：显式数值（0<x≤1）→ 回落常量 → 文案标注 ratio 空间估算（D-13 的承保边界）"

key-files:
  created:
    - .planning/phases/07-context-budget-tool/07-02-SUMMARY.md
  modified:
    - context-budget.js
    - context-budget-tool.js
    - tests/context-budget.test.mjs
    - BUILD.md

key-decisions:
  - "`resolveReading` 五条路径的固定顺序 = 阈值归一（D-08 优先于 session/meter 判定）→ session 缺席 → meter 缺席 → meter 抛错 → 投影可选增强；投影只补 `projectedTokens`，主读数恒来自 `meter.contextPressure`（D-14/CTX-03 原文）。"
  - "D-08 的 catch 分支只用空参折算 `budgetReport({})`（F-02：再喂矛盾阈值会二次抛 `RangeError`）；其余三条降级分支传已归一化的 `{ thresholds: t }`，保住用户阈值回显（PATTERNS R-1 微决策 (b)）。"
  - "D-13 落成三级：`execute()` 防御读 `compaction && compaction.config && typeof ... === 'number'`（Q1 的非 basic 后端无 `config` 字段防御点）→ `budgetReport` 内归一（数值且 0<x≤1 才采用，否则回落 0.8）→ `render` 直接由返回值派生百分比，零常量引用；文案同时带 `ratio-space` 估算与 `headroom` 更早触发两层限定。"
  - "`execute()` 16 行（含首尾），ratio 防御读压缩成一行三元（语义逐字等于 RESEARCH E6 第一段的三行形态）；阈值合并三行、`exec.agent && exec.agent.session` 短路逐字保留。"
  - "⑩ 断言写**非递减**（`p2 >= p1 && p3 >= p2`）并显式断言同一 step 内连调返回相等（D-17）；两会话各算各的（q=65 不是 a 的延续），这是「工具不记忆、不纠偏」的永久回归守卫（T-07-04 的缓解面）。"
  - "`BUILD.md:16` 本地子句以 `npm test` 实测写入（57 pass / 9 skip，与计划注记的算术一致）；CI 子句按 R-5 口径 60 pass / 7 skip；总数 66 恒为注册行总数。CI 子句 pass+skip ≠ 总数（60+7=67≠66）是自 BUild.md:16 存在以来的既有残差（52+7=59≠58 的延续），按 R-5 记录不修。"

patterns-established:
  - "同一会话单调性用「重复调用相等 + 两会话各自取值」两条断言钉住；任何内部 max/缓存都会让 ⑩ 变红"
  - "比值入参的反向三元组：显式值 > 0 且 ≤ 1 才采用，否则把 `undefined` 传下去让唯一产出形状侧归一——wiring 不复制回落逻辑"

requirements-completed: [CTX-01, CTX-02, CTX-03, VER-01]

coverage:
  - id: D1
    description: "五条决策路径全部住进 host-free `resolveReading`：服务缺席 / 服务抛错 / 投影缺席或抛错 / session 缺席 / 阈值矛盾；D-08 的 catch 用空参折算、工具永不失败且不二次抛。"
    requirement: CTX-03
    verification:
      - kind: unit
        ref: "tests/context-budget.test.mjs#⑤⑥⑦⑧⑨（ℹ tests 11 / pass 11 / failed 0 / skipped 0；⑨ 断言 reason 固定前缀 + 阈值回落 DEFAULT_THRESHOLDS）"
        status: pass
      - kind: other
        ref: "Task 1 结构门：resolveReading 签名逐字恰 1、函数体内 budgetReport({}) 恰 1、host-imports=0 → D-09 seam + D-08 catch + D-13 data leg: PASS"
        status: pass
    human_judgment: false
  - id: D2
    description: "`compactionRatio` 运行时读取 + D-13 的 ratio 空间文案：`execute()` 防御读宿主 `config.thresholdRatio`，`budgetReport` 归一回落，`render` 由返回值的 `compactionRatio` 派生百分比并带 `ratio-space` / `headroom` 限定。"
    requirement: CTX-01
    verification:
      - kind: unit
        ref: "tests/context-budget.test.mjs#⑪（显式 0.7 → compactionRatio 0.7 / remaining 20；缺省与非法值 1.5、'x' 回落常量且不抛）"
        status: pass
      - kind: other
        ref: "Task 2 接线门：constant-percent-hits=0、render 解构含 compactionRatio、token-ratio-space=1 / token-headroom=1 → D-09 thin dispatch + D-13 render wording: PASS"
        status: pass
    human_judgment: false
  - id: D3
    description: "单调性与跨会话隔离的断言语义：工具内部零状态、不缓存、不取 max；同一会话非递减（允许相等）、两会话互不串值由 ⑩ 永久钉住。"
    requirement: CTX-02
    verification:
      - kind: unit
        ref: "tests/context-budget.test.mjs#⑩（p1=10 / p2=10 / p3=30、p2>=p1 且 p3>=p2；会话 b 的 q=65 与其自身读数一致、与 p3 不相等）"
        status: pass
    human_judgment: false
  - id: D4
    description: "`execute()` 瘦成薄调度：只读三个服务与压缩比、取 `exec.agent` 短路后的 session、单点调用纯函数；S-1 的「判断住在 host-free 一侧」结构化落地。"
    requirement: CTX-03
    verification:
      - kind: other
        ref: "Task 2 结构门：execute-lines=16（awk 区域含 `  },` 收尾行）且含 resolveReading / ctx.get('compaction') / exec.agent && exec.agent.session 三个锚点"
        status: pass
    human_judgment: false
  - id: D5
    description: "活体计数同提交（D-11/S-3）：7 条新 `test(` 与 `BUILD.md:16` 59→66 落在同一提交；全文仅一处「预期 N」与一处 N/N 自配对，⑯ 与全套件全绿。"
    requirement: VER-01
    verification:
      - kind: unit
        ref: "tests/docs-consistency.test.mjs#⑯（ℹ tests 16 / fail 0：预期 66 恰 1 处、66/66 自配对恰 1 处、与 66 条顶层注册行相等）"
        status: pass
      - kind: other
        ref: "npm test（ℹ tests 66 / pass 57 / skipped 9 / fail 0，exit 0；BUILD.md:16 携带实测本地子句 57 pass / 9 skip + 预期 66 + 66/66）"
        status: pass
    human_judgment: false
  - id: D6
    description: "probe-dispositions 三条 flagged assumption：CTX-02 子代理 session 归属、CTX-03「不影响同一会话内其它工具」、VER-01 原文四档 vs 代码五档的承保边界。"
    verification: []
    human_judgment: true
    rationale: "本计划按计划要求只 flagged、不补 backstop、不假装被覆盖：子代理 exec.agent.session 指向子会话是宿主事实（Q2），本 phase 不构造真子代理委派；CTX-03 的同会话旁证要靠 07-03 现场证据；VER-01 原文与代码五档的差异由 D-06/D-07 的注记对齐（07-03 落地），不做断言。"

duration: 11 min
completed: 2026-11-29
status: complete
---

# Phase 07 Plan 02: resolveReading 决策缝 + compactionRatio 运行时读取 Summary

**`execute()` 的 39 行决策逻辑整体下移成 host-free 的 `resolveReading`（D-09），阈值矛盾的 catch 用空参折算把「工具永不失败」落地（D-08）；`compactionRatio` 从宿主 `ctx.get('compaction')` 真读并按 D-13 的 ratio 空间语义写进文案；七条新用例把五条路径与单调性钉进单测，`BUILD.md:16` 59 → 66 同提交。**

## Performance

- **Duration:** 11 min
- **Started:** 2026-11-29T04:23:14Z
- **Completed:** 2026-11-29T04:34:47Z
- **Tasks:** 3/3
- **Files modified:** 4（`context-budget.js` / `context-budget-tool.js` / `tests/context-budget.test.mjs` / `BUILD.md`）

## Verification（plan-level 六步，顺序固定，全部亲跑）

1. 纯函数腿（Task 1 后）：`node --test --test-concurrency=1 tests/context-budget.test.mjs` → `ℹ tests 4 / fail 0`（既有 ② 的 `compactionRatio === HARNESS_COMPACTION_RATIO` 与 `remainingToCompactionPct === 30` 原样保持绿，F-07 回归面未红）。
2. 结构腿（Task 1 后）：`resolveReading-sig=1` / `rangeerror-catch=1`（函数体内 `budgetReport({})` 恰 1）/ `ratio-hits=5` / `host-imports=0` → `D-09 seam + D-08 catch + D-13 data leg: PASS`。
3. 接线腿（Task 2 后）：`execute-lines=16`（含三个锚点）→ `constant-percent-hits=0` → `token-ratio-space=1` / `token-headroom=1` → `D-09 thin dispatch + D-13 render wording: PASS`。
4. 覆盖腿（Task 3 后）：`ℹ tests 11 / pass 11 / skipped 0 / fail 0`；`context-budget-tests=11`；标题 token `resolveReading：`=6 / `非递减`=2 / `compactionRatio`=7 → `D-09 five-path coverage: PASS`。
5. 计数腿：`BUILD.md:16` 五个数字成套（`预期 66` / `57 pass / 9 skip` / `60 pass / 7 skip` / `66/66`）；`tests/docs-consistency.test.mjs` → `ℹ tests 16 / fail 0`。
6. 全套件：`npm test` → `ℹ tests 66 / pass 57 / skipped 9 / fail 0`（exit 0），line16 携带实测本地子句 → `suite + live count: PASS`。

**中间态证据（按预期红，未绕过）：** 改 `BUILD.md:16` 之前先跑了全套件，得到 `ℹ tests 66 / fail 1`，⑯ 的报错逐字是「BUILD.md:16 的活体计数已过期：它写 59，而 tests/*.test.mjs 的实际顶层注册行总数是 66」——这正是 F-03/D-11 定义的中间态（测试与计数若不同提交，该提交上 `npm test` 必红）。改 line16 后复跑全绿。

## Accomplishments

- `context-budget.js`：新增 `resolveReading`（五条路径固定顺序：阈值归一→session→meter→meter 抛错→投影可选增强；阈值矛盾分支用 `budgetReport({})` 空参折算，其余降级分支传已归一化阈值保回显；降级不手写 `source`）；`budgetReport` 新增 `compactionRatio` 入参 + 归一变量 `ratio`（数值且 0<x≤1 才采用，否则回落 `HARNESS_COMPACTION_RATIO`），report 键与 `remainingToCompactionPct` 都从它派生；`HARNESS_COMPACTION_RATIO` 注释改写为「兜底值 + ratio 空间估算 + headroom 偏乐观」。
- `context-budget-tool.js`：`execute()` 39 → 16 行薄调度（三个 `ctx.get` 不包 try/catch、`exec.agent && exec.agent.session` 短路逐字保留、压缩比防御读压缩成一行三元）；import 收敛为 `LEVELS / SOURCES / normalizeThresholds / round1 / resolveReading`（`budgetReport` 与 `HARNESS_COMPACTION_RATIO` 零残留引用）；`render` 解构 `compactionRatio`、百分比与读数同源、文案含 `ratio-space` / `headroom` 限定。
- `tests/context-budget.test.mjs`：新增 ⑤–⑪ 七条（全部手写对象字面量，host-free 零 skip）；⑩ 用「重复调用相等 + 两会话各自取值」把「不记忆、不纠偏」变成永久回归守卫。
- `BUILD.md:16`：59 → 66 与 7 条 `test(` 同提交；本地数字按实测。

## Task Commits

Each task was committed atomically:

1. **Task 1: host-free `resolveReading`（五条路径）+ `budgetReport` 的 `compactionRatio` 入参与回落** — `276de02` (feat)
2. **Task 2: `execute()` 瘦成薄调度 + D-13 的 ratio 空间文案** — `e2e6879` (feat)
3. **Task 3: 七条 host-free 新用例（⑤–⑪）+ 活体计数同提交改 66** — `28f486b` (test)

**Plan metadata:** final `docs(07-02)` commit（SUMMARY + STATE + ROADMAP + REQUIREMENTS，见 completion notes）

## Files Created/Modified

- `context-budget.js` — `resolveReading` host-free 决策缝 + `compactionRatio` 入参/回落 + D-13 注释改写
- `context-budget-tool.js` — 薄调度 `execute()`（16 行）+ `render` 的 ratio 空间文案 + import 收敛
- `tests/context-budget.test.mjs` — ⑤–⑪ 七条新用例（4 → 11）
- `BUILD.md` — 唯一活体计数行 59 → 66

## Decisions Made

- 五条路径固定顺序按 PLAN 任务书执行：阈值错误优先于 session 缺失；投影只补 `projectedTokens`、永不充当主读数（D-14 的 `source` 由 `budgetReport` 既有白名单/派生逻辑收口）。
- D-08 catch 的 reason 直接取 `normalizeThresholds` 的 `error.message`（自带三个实测数字，S-5 允许的受控信息），不拼 stack、不带路径。
- `execute()` 的 ratio 防御读用 `typeof compaction?.config?.thresholdRatio === 'number'` 一行三元表达 RESEARCH E6 的三行形态（语义等价、更薄；16 行上限内留出余量）。
- CI 子句按 R-5 口径写 `60 pass / 7 skip`；其 pass+skip 与总数 66 的既有残差按计划要求**记录不修**。

## Flagged Assumptions（probe-dispositions，按计划 flagged、不补 backstop、不假装被覆盖）

1. **CTX-02 · 子代理 session 归属**（unresolved → flagged）：⑩ 在假对象层证明「读数只来自入参 session、两会话各算各的」；「子代理的 `exec.agent.session` 指向子会话」是宿主事实（Q2），本 phase 不构造真子代理委派，现场证据归 07-03。
2. **CTX-03 · 同会话旁证**（unresolved → flagged）：五条降级路径 ⑤–⑨ 全覆盖 + ① 的 `warnings` 白名单轮询，但 CTX-03 原文「不影响同一会话内其它工具」只能由「工具永不抛」间接承保，真机同会话证据归 07-03。
3. **VER-01 · 原文口径**（unresolved → flagged）：四档边界 49.9/50/65/75 由既有 ① 钉住，本计划新增五路径+单调性覆盖；CTX-01 原文四档 vs 代码五档的对齐注记（D-06/D-07）归 07-03，不宣称覆盖全部动词。

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- **Ready for 07-03**（一次性 profile 现场取证 SC1–SC4 + D-07 前向注记 + `07-SUMMARY.md` 定稿）：本计划已把五条降级路径、单调性守卫、压缩比运行时读取全部钉进 host-free 单测，07-03 的现场证据只需证明「真宿主读数与单一 profile 相接」。
- **记账送话**：`requirements-completed` 按 PLAN frontmatter 逐字记 `[CTX-01, CTX-02, CTX-03, VER-01]`；REQUIREMENTS.md 的勾选受 shared-ID gate 约束（这些 ID 同时被 07-03 声明），以 `requirements.ready-ids` 当时的返回为准——若返回空 ready 集，ID 保持 Pending 直到 07-03 的 SUMMARY 落地，属预期行为。
- **无阻断项**。3091 实例与真实 `~/.dsh` 全程未动；本计划零新依赖（T-07-SC 缓解面按计划成立）；`07-CONTEXT.md` 的用户修改与 `08.1-bridge-compat-ownership/` 目录全程未触碰。

---

*Phase: 07-context-budget-tool*
*Plan: 02*
*Completed: 2026-11-29*

## Self-Check: PASSED

- Key files exist on disk: `context-budget.js` / `context-budget-tool.js` / `tests/context-budget.test.mjs` / `BUILD.md` — FOUND
- Task commits are ancestors of HEAD: `276de02` FOUND, `e2e6879` FOUND, `28f486b` FOUND
- `gsd_run check evaluation-scope --plan 07-02 --commits-only` → `status: resolved`, all 3 plan commits on this branch
- Plan-level verification (six steps all re-run): `ℹ tests 4` → structural gates `D-09 seam + D-08 catch + D-13 data leg: PASS` → `execute-lines=16` + `D-09 thin dispatch + D-13 render wording: PASS` → `ℹ tests 11 / skipped 0` + `D-09 five-path coverage: PASS` → ⑯ `ℹ tests 16 / fail 0` + line16 five-number set → full suite `ℹ tests 66 / pass 57 / skipped 9 / fail 0` + `suite + live count: PASS`
- User-owned `07-CONTEXT.md` modification and `08.1-bridge-compat-ownership/` left untouched and unstaged throughout (verified via `git status --short` after every commit)
