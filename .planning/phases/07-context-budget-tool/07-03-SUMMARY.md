---
phase: 07-context-budget-tool
plan: "03"
subsystem: api
tags: [context-budget, read_context_budget, live-evidence, one-shot-profile, ctx-budget-probe, CTX7, SC1, SC2, SC3, SC4, D-08, D-13, D-02, D-07, D-12, probe-residue]

# Dependency graph
requires:
  - phase: 07-02
    provides: "host-free `resolveReading`（五条降级路径 + D-08 空参折算）+ 运行时 `compactionRatio`（D-13）+ `BUILD.md:16` = 66 的全绿套件（本地 57 pass / 9 skip）——本计划探针只经 `ctx.tools.get(...)` 真调这个已定稿的工具面"
provides:
  - "tracked、零 import、零 `test(` 的取证插件 `build/lib/ctx-budget-probe.mjs`（F-04 落点：tracked 且永不进安装包；活体计数恒 66）"
  - "一次性 profile 的现场证据链：SC1 两句（dump row + `ctx.tools.schemas()` 工具表与 schema 三件套）、SC2（六条真读数，usedPct 与压力/窗口比值差 0）、SC3（非递减 + A3b==A3 + `session-1`≠`session-2`）、SC4 + D-08（未播种与矛盾阈值都结构化降级）、D-13（`{"host":0.8,"fromTool":0.8}` 现场相等）"
  - "`CTX-01` 的 D-07 带日期前向注记（只追加、不改写历史签字）+ 定稿的 phase 级 `07-SUMMARY.md`（五节 + 5 条 probe 残余逐条抄录 + 等式 `5 = 0 + 5`）"
affects: [07-VALIDATION, 08-skill-wiring, 09-uat]

# Actuals (#2632) — pairs with the plan's estimate
# 口径：chars/4 over 本计划实际改动的三个文件（build/lib/ctx-budget-probe.mjs 新增 /
# 07-SUMMARY.md 新增 / .planning/REQUIREMENTS.md 追加 1 行），git diff 858afbc..HEAD 的
# +/- 行字符和 = 20,854（grep '^[+-]' 剔除 +++/--- 头行）⇒ 5,213；不是 harness 的 token 计数。
actuals:
  tokens: 5213
  tasks: 3
  commits: 3
  plan_head_before: 858afbc6051b9aaaaead078b7cd2ec1f6f3cf45c
  plan_head_after: 1c1aa4ec0e2ae98a462e1a61db115f0d5c6f1526

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "证据三件套：可重放命令序列 + 原始 stdout 行逐字入库（单行 JSON 不重排）+ 进程 exit code；判定只从原始行推导（用户的定性要求：叙述不能代替读数）"
    - "判据环境一律一次性 `mktemp('/tmp/dsh-uat-*')` home，每个命令显式 `DSH_HOME=$TMPH`，清理用 `home.path` 里记的值（不手打路径），收尾门复验真实 `~/.dsh` 零残留（D-01/STATE 纪律 10）"
    - "探针证据行是自描述的：`CTX7 <TAG> <单行 JSON>` 前缀 + 逐行 `JSON.parse` 断言——探针只写 stdout（Pitfall 4：`ctx.logger` 只入 buffer）"
    - "现场证据与纯函数单测互补：07-02 的宿主 free 用例钉形状，07-03 的现场行钉 wiring（工具表/schema 三件套/真服务读数/压缩比现场比对）"

key-files:
  created:
    - build/lib/ctx-budget-probe.mjs
    - .planning/phases/07-context-budget-tool/07-SUMMARY.md
    - .planning/phases/07-context-budget-tool/07-03-SUMMARY.md
  modified:
    - .planning/REQUIREMENTS.md

key-decisions:
  - "SC1 判成两句：`--dump-config` 只证明组合行存在（D-02 的局限逐字写进判定），工具可见性由 `ctx.tools.schemas()` 的工具表 + schema 三件套证明（D-15 的一级证据）。"
  - "读数矩阵的判定词全部现场比对得出：usedPct 与压力/窗口比值差 0（≤0.1）、A3b 与 A3 逐字节相等、两会话 sessionId 不同、RATIO host===fromTool=0.8——没有一条靠叙述。"
  - "D-07 前向注记以「前向注记（2026-11-29，Phase 7，D-07）：」开头（满足 verify 门的连续字面 `前向注记（2026-11-29`），CTX-01 的四档原文一字未改。"
  - "probe 残余 5 条 unresolved 逐条抄录（需求 ID/类别/状态/本 phase 旁证/仍缺什么），节末等式 `probe-surfaced 5 = must_haves 0 + flagged assumption 5`（无静默丢弃）；旁证不构成 resolution。"

patterns-established:
  - "一次性 profile 取证的 stdin 保活形态：`( sleep 8; echo hi ) | DSH_HOME=$TMPH dsh --profile <p> --patch <abs> --json -`——轮询 4 秒吃掉 `tools/change` 的异步注册窗口，探针打完 `CTX7 DONE` 自行 `process.exit(0)`"
  - "播种 session 的两类事件：`request/context`（log-only，**不带** surfaceOp）给 contextWindow；`assistant/message` 带 `usage`（pressureTokens 的最后赢者槽 = inputTokens + cache 项）+ `turn`/`step` + 必填第三参 `{ surfaceOp: 'append' }`"

requirements-completed: [CTX-01, CTX-02, CTX-03, VER-01]

# Coverage metadata (#1602) — one entry per shipped deliverable
coverage:
  - id: D1
    description: "入库取证插件 build/lib/ctx-budget-probe.mjs：零 import、inject [tools, sessions]、轮询 4s 等注册、六种 CTX7 证据行、只写 stdout、exit 0/1 两档；tracked（F-04）且零 test( 不动 BUILD.md:16。"
    requirement: CTX-01
    verification:
      - kind: other
        ref: "node --check build/lib/ctx-budget-probe.mjs（exit 0）"
        status: pass
      - kind: other
        ref: "Task 1 契约门：十 token 齐 / host-or-fs-imports=0 / test-registrations=0 / probe-only footprint: PASS"
        status: pass
      - kind: other
        ref: "git diff 858afbc..1c1aa4e -- BUILD.md tests/ 为空；BUILD.md:16 逐字未动（预期 66）"
        status: pass
    human_judgment: false
  - id: D2
    description: "一次性 profile 现场证据（SC1 两句 / SC2 ±0.1 / SC3 非递减+相等+隔离 / SC4 + D-08 结构化降级 / D-13 host==fromTool）：dump row 恰 2 + 工具名零命中；探针 6 条 READING + RATIO + BADTHRESHOLDS + DONE，exit 0。"
    requirement: CTX-01
    verification:
      - kind: other
        ref: "Gate A 环境隔离门（home=/tmp/dsh-uat-ctx7-urltkM、真实 home 零 probe profile）→ one-shot home isolation: PASS"
        status: pass
      - kind: other
        ref: "Gate B 组合面门（gsd=1 / gsd-hooks-bridge=1 / read_context_budget 零命中）→ SC1 first clause: PASS"
        status: pass
      - kind: other
        ref: "Gate C 现场读数门（6 readings、A1 降级、usedPct 30/45/45/52/5、A3b==A3、sessionId 不同、RATIO 0.8==0.8、BADTHRESHOLDS 固定短语）→ probe readings: PASS (6 readings, ratio 0.8)"
        status: pass
      - kind: other
        ref: "probe.exit = 0、CTX7 ERROR=0、CTX7 DONE=1"
        status: pass
    human_judgment: false
  - id: D3
    description: "`07-SUMMARY.md` 定稿（五节 + 现场证据原始行逐字 + 三句事实）与 `CTX-01` 的 D-07 带日期前向注记（只追加、原文一字未改）。"
    requirement: CTX-01
    verification:
      - kind: other
        ref: "Task 3 Gate A D-07 注记门（original-level-wording=1 / forward-note=1 / unavailable·D-07·降级 三 token 齐）→ D-07 forward note: PASS"
        status: pass
      - kind: other
        ref: "Task 3 Gate B 见面（五节各恰 1 + 四 CTX7 原始行 + 4 ID + 4 局限 + unresolved>=5）→ summary: PASS"
        status: pass
      - kind: other
        ref: "Task 3 Gate C 清理门（home-still-present=0、real-home-probe-profiles=0）→ one-shot home cleanup: PASS"
        status: pass
    human_judgment: false
  - id: D4
    description: "spec-less 边探针 5 条 unresolved 以 flagged assumption 逐条落账（需求 ID + 类别 + 状态 + 本 phase 旁证 + 仍缺什么），旁证不构成 resolution、不补 backstop。"
    requirement: VER-01
    verification: []
    human_judgment: true
    rationale: "计划要求只 flagged、不补 backstop：5 条里 concurrency（CTX-01）、子代理 session 归属（CTX-02）、同会话其它工具并行旁证（CTX-03）与原文四档 vs 代码五档（VER-01）的最终复核要么需要真机 UAT（Phase 9 / VER-02）、要么是文书对齐（D-07 注记）——自动化只能证明「无静默丢弃」（unresolved 计数与等式），不能替这些条目做出判定。"

# Metrics
duration: 20 min
completed: 2026-11-29
status: complete
---

# Phase 07 Plan 03: 一次性 profile 现场取证 Summary

**tracked 取证探针 + 一次性 `mkdtemp` profile 里的 11 条 `CTX7` 原始证据行：SC1 的工具表与 schema 三件套、真 tokenMeter 算出的六条读数（`usedPct` 与窗口比值差 0、A3b≡A3、两会话互不串值）、矛盾阈值结构化降级、`compactionRatio` 与宿主 `thresholdRatio` 现场相等（0.8==0.8）；`CTX-01` 的 D-07 前向注记只追加不改写，phase 级 `07-SUMMARY.md` 五节定稿。**

## Performance

- **Duration:** 20 min
- **Started:** 2026-11-29T04:43:53Z
- **Completed:** 2026-11-29T05:04:06Z
- **Tasks:** 3/3
- **Files modified:** 3（`build/lib/ctx-budget-probe.mjs` 新增 / `07-SUMMARY.md` 新增 / `.planning/REQUIREMENTS.md` 追加 1 行）

## Verification（plan-level 七门，顺序固定，全部亲跑）

1. **探针自检（Task 1 后）**：`node --check build/lib/ctx-budget-probe.mjs` exit 0；契约门十 token 齐、host-or-fs-imports=0、test-registrations=0、import-lines=0；`probe contract: PASS` + `probe-only footprint: PASS`。
2. **环境隔离门**：`home=/tmp/dsh-uat-ctx7-urltkM`（`home.path` 记录在案）、`real-home-probe-profiles=0` → `one-shot home isolation: PASS`。
3. **组合面门**：`dump.txt`（408 行）`gsd` / `gsd-hooks-bridge` 各恰 1 行（:398/:400），`read_context_budget` 零命中 → `SC1 first clause: PASS`。
4. **现场读数门**：`probe-errors=0`、`done-markers=1`，Gate C 的 Node 断言（6 读数齐、A1 降级、30/45/45/52/5 ±0.1、非递减、A3b 深等于 A3、sessionId 不同、source both、BADTHRESHOLDS 固定短语、RATIO 0.8==0.8）→ `probe readings: PASS (6 readings, ratio 0.8)`；`probe.exit` = **0**。
5. **判据注记门**：`original-level-wording=1`、`forward-note=1`（含 unavailable / D-07 / 降级）→ `D-07 forward note: PASS`。
6. **SUMMARY 门**：五节各恰 1 + 四类 CTX7 原始行在场 + CTX-01/02/03 + VER-01 全出现 + D-02/D-12/VER-02/Pitfall 3 四条局限 + unresolved ≥ 7 处 + 等式 2 行 → `summary: PASS`。
7. **收尾门**：一次性 home 用 `home.path` 里的值 `rm -rf`，`home-still-present=0`；真实 `~/.dsh/profiles` 仍零 `*probe*`；对 3091/27841 只做了只读 `ps`（未发任何信号）→ `one-shot home cleanup: PASS`。

## Accomplishments

- **Task 1**：`build/lib/ctx-budget-probe.mjs` 入库（tracked、F-04 落点、零 import、零 `test(`、`inject: ['tools','sessions']`）：轮询 4s 等工具注册 → 六步取证（工具表 / schema 三件套 / 两会话六读数 / 压缩比 / 矛盾阈值）→ `CTX7 DONE` + exit 0。
- **Task 2**：一次性 `mktemp` home 的 headless profile（`file:$PWD` 快照与工作树三文件 `diff -q` IDENTICAL）里跑出全部现场证据：TOOLTABLE 含 `read_context_budget`、TOOLSCHEMA 的 `source` enum 恰三值、六条 READING（30/45/45/52/5，A3b≡A3，`session-1`≠`session-2`）、RATIO `{"host":0.8,"fromTool":0.8}`、BADTHRESHOLDS 固定短语降级；raw 行逐字落进 `07-SUMMARY.md`。
- **Task 3**：`CTX-01` 之后追加带日期前向注记（第 5 档 `unavailable` 是降级态、不是用量分档；原文一字未改）；`07-SUMMARY.md` 定稿（SC 判定 + 现场证据 + 计数算术 + 局限与推迟 + Probe 残余五节，`status: complete`）；一次性 home 清理完毕。

## Task Commits

Each task was committed atomically (measured from ledger `858afbc6051b9aaaaead078b7cd2ec1f6f3cf45c`):

1. **Task 1: 探针入库** — `e092643`（feat）：`build/lib/ctx-budget-probe.mjs`
2. **Task 2: 现场取证落册** — `73249e6`（docs）：`07-SUMMARY.md`（现场证据 + 一次性环境）
3. **Task 3: D-07 注记 + 定稿** — `1c1aa4e`（docs）：`.planning/REQUIREMENTS.md` + `07-SUMMARY.md` 定稿

**Plan metadata:** `docs(07-03): complete …`（SUMMARY + STATE + ROADMAP + REQUIREMENTS，见 completion notes）

## Files Created/Modified

- `build/lib/ctx-budget-probe.mjs` — 一次性 profile 取证插件（首个 tracked 且不进包的证据探针；`row-probe.mjs` 的同类 genre，但 exit code 只分 0/1）
- `.planning/phases/07-context-budget-tool/07-SUMMARY.md` — phase 级证据册：SC1–SC4 判定 + 原始行 + 计数算术 + 四条局限 + 5 条 probe 残余
- `.planning/REQUIREMENTS.md` — 仅 `CTX-01` 后追加 1 行带日期前向注记（D-07）

## Decisions Made

- SC1 第一句按 D-02 判「satisfied 但只证明组合行」：dump 里工具名零命中是负数证据，与 row 恰 1 行并列入册。
- 判定词全部从原始 CTX7 行推导（Gate C 的 Node 断言），不是从进程退出码（PROJECT.md:66：退出码不作判据）。
- D-07 注记开头取「前向注记（2026-11-29，Phase 7，D-07）：」——与 Task 3 verify 门的连续字面 `前向注记（2026-11-29` 一致（计划 prose 里「注（2026-11-29，Phase 7 前向注记，…）」的字序不含该字面，见 Deviations）。
- 5 条 probe 残余不补 backstop：旁证写进表里，状态保持 `unresolved → flagged assumption`。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] D-07 注记开头措辞与 verify 门的字面不匹配（plan 文本内部不一致）**
- **Found during:** Task 3（D-07 前向注记）
- **Issue:** 计划 action 给的注记开头形态「注（2026-11-29，Phase 7 前向注记，D-07）」不含其自有 verify 门 grep 的连续字面 `前向注记（2026-11-29`，照写第一次跑门时 `forward-note=0` 红。
- **Fix:** 改为「**前向注记（2026-11-29，Phase 7，D-07）：**」开头（满足门的字面（`grep -c` = 1），四要素——日期、`unavailable`、`D-07`、降级态语义——原样保留；CTX-01 原文一字未改。
- **Files modified:** `.planning/REQUIREMENTS.md`
- **Verification:** Task 3 Gate A 复跑 `D-07 forward note: PASS`
- **Committed in:** `1c1aa4e`

---

**Total deviations:** 1 auto-fixed (plan-text self-consistency wording)
**Impact on plan:** 语义零变化；仅把注记开头的字序对齐到机器门。无范围外改动。

## Issues Encountered

- `dsh plugin add file:$PWD` 的日志里没有 prepack 标记（`gates: all passed` 零命中、pnpm 汇总 476ms），说明这次 `file:` 安装没有肉眼可见地跑 prepack（RESEARCH A1 预见的形态）。Pitfall 8 的门因此改为**直接字节比对**闭合：快照内 `context-budget.js` / `context-budget-tool.js` / `index.js` 与工作树 `diff -q` 全部 IDENTICAL，读数里的 `source` / `compactionRatio` 正是 07-01/07-02 定稿行为。registry 无需重试（装依赖全走本机 store/缓存）。
- 头 12 行 `profile-created.txt` 与 E3 一致（base/headless 组合、插件管理器行在场），dump 从 E3 的 396 行变 408 行 = 本次多出的 `gsd` 两块 row，与预期一致。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- **Phase 7 完毕（3/3 plans）**：SC1–SC4 全 satisfied（SC1 两句、SC2 比值差 0、SC3 非递减+相等+隔离、SC4/D-08 结构化降级），D-13 现场相等；`07-SUMMARY.md` 定稿为 verifier 回填 Per-Task Verification Map 的直接输入（原始行已就位）。
- **交给 Phase 8**（skill 接线 / 分层文档 / `/gsd-health`）：CTX-04/05/06。
- **交给 Phase 9**（真机 UAT / 发布，D-12）：VER-02（真实会话读数同源 + 跨 50% 波界 advisory）、VER-03（回归门）；一次 3091 重启在那里，不是这里。
- **无阻断项**。真实 `~/.dsh` 与验证实例全程零触碰；`07-CONTEXT.md` 的用户修改与 `08.1-bridge-compat-ownership/` 目录全程未 stage、未 modify；`BUILD.md:16` 与 `tests/**` 零 diff。

---

*Phase: 07-context-budget-tool*
*Plan: 03*
*Completed: 2026-11-29*

## Self-Check: PASSED

- Key files exist on disk: `build/lib/ctx-budget-probe.mjs` / `07-SUMMARY.md` / `07-03-SUMMARY.md` / `.planning/REQUIREMENTS.md` — FOUND
- Task commits are ancestors of HEAD: `e092643` FOUND, `73249e6` FOUND, `1c1aa4e` FOUND
- `gsd_run check evaluation-scope --plan 07-03 --commits-only` → `status: resolved`, 3 commits on this branch (`1c1aa4e`, `73249e6`, `e092643`)
- Plan-level verification re-run: gate 5 (D-07 note) PASS · gate 6 (summary sections) PASS · gate 7 (cleanup, home gone + real `~/.dsh` zero probe profiles) PASS — gates 1–4 results logged above (all PASS at task time, unchanged on disk since)
- `BUILD.md:16` untouched (expected `66` verbatim) and `tests/**` zero diff across `858afbc..1c1aa4e`
- User-owned `07-CONTEXT.md` modification and `08.1-bridge-compat-ownership/` left unstaged throughout (verified via `git status --short` after every commit)
