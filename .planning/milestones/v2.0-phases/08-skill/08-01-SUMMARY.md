---
phase: 08-skill
plan: "01"
subsystem: docs
tags: [context-budget, build-injection, docs-consistency, static-anchor, advisory-only, CTX-04, CTX-06]

# Dependency graph
requires:
  - phase: 07-context-budget-tool
    provides: read_context_budget 工具本体与字段语义（本 plan 只改注入散文，不改语义）
  - phase: 06-gsd-1-23-0
    provides: build.mjs 注入器与 CONTEXT_BUDGET_WAVE/HEALTH 数组（本 plan 唯一改动面）
provides:
  - build.mjs 注入文案最终形态（D-03 用户主体句 / D-08 只作参考限定 / D-09 理由句与公式句 / D-12·D-13 health 三子项与固定小节）
  - tests/docs-consistency.test.mjs ⑱ 第 17 条注册（最小断言集 → 完整断言集，恒可跑永不 skip）
  - BUILD.md:16 活体计数中间态 69（08-02 推终态 70）
affects: [08-02, 08-03, Phase 9 VER-02]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
actuals:
  tokens: 864
  tasks: 2
  commits: 2
  plan_head_before: 9284f16552628b194883c24efcad5e23543336f4
  plan_head_after: 0a8096fc54d886b369228658b0b173ec9f004a4d

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "构建期注入唯一改动面：改 CONTEXT_BUDGET_WAVE/HEALTH 数组字符串元素，注入器结构不动（D-05）"
    - "docs-consistency 静态锚 = 短词 + 恰 N 计数，不断整句（D-06 直延既有 16 条纪律）"

key-files:
  created: []
  modified: [build.mjs, tests/docs-consistency.test.mjs, BUILD.md]

key-decisions:
  - "⑱ notice 行措辞裁定（Rule 1）：§B notice 新行「由用户在下一个波界开新会话继续」不含连续锚串「由用户开新会话继续」，与 ⑱ 恰-2 断言 / D-03 契约 / truth #2 不可兼得（verbatim 落地全门必红），故保留 §B 全部词只换词序为「告知用户，下一个波界由用户开新会话继续」；warn 行按 §B verbatim"
  - "BUILD.md:16 以预测形态先落行 → 实跑全文取真数（tests 69 / pass 60 / skip 9 / fail 0）→ 与预测一致无需回填（Phase 7 D-11 纪律）"
  - "requirements 收口走 shared-ID gate（#2388）：CTX-04 仅 08-01 声明 → mark-complete；CTX-06 与 08-03 共声明且 08-03 无 SUMMARY → 本 plan 不勾选，待 08-03 落地后续 plan 勾选"

patterns-established:
  - "注入文案锚先落最小断言集再扩完整集（tracer 一提交走通 编辑→锚→计数→构建→全绿 全链）"
  - "BUILD.md:16 活体计数与 test( 增量的同提交纪律（Phase 7 D-11 继承，⑯ 动态扫描执法）"

requirements-completed: [CTX-04, CTX-06]

# Coverage metadata (#1602) — one entry per shipped deliverable.
coverage:
  - id: D1
    description: "build.mjs 注入文案最终形态（D-03/D-08/D-09/D-12/D-13）与 marker 幂等结构"
    requirement: "CTX-04"
    verification:
      - kind: unit
        ref: "tests/docs-consistency.test.mjs#⑱ build.mjs 注入文案锚"
        status: pass
      - kind: integration
        ref: "node build.mjs（stdout: gates: all passed (A/B/C)）"
        status: pass
      - kind: integration
        ref: "tests/build-smoke.test.mjs#真实构建 → 产物断言（⑤′ 3×1 marker 真跑）"
        status: pass
    human_judgment: false
  - id: D2
    description: "⑱ 第 17 条注册（防漂移锁）+ BUILD.md:16 = 69 中间态同提交，⑯ 活体计数自校验"
    requirement: "CTX-04"
    verification:
      - kind: unit
        ref: "tests/docs-consistency.test.mjs#⑯ BUILD.md 的活体套件计数自校验"
        status: pass
      - kind: integration
        ref: "node --test --test-concurrency=1 tests/*.test.mjs（69 tests / 60 pass / 9 skip / 0 fail）"
        status: pass
    human_judgment: false
  - id: D3
    description: "CTX-04 行为级判据：真实会话里波界/阶段门调用工具并按 level 三级处置、只告知不硬拦"
    requirement: "CTX-04"
    verification: []
    human_judgment: true
    rationale: "specless probe —— Phase 8 只承保静态锚（⑱）与构建重放（build-smoke ⑤′）；行为级触发留给 Phase 9 VER-02（D-11 锁定），本 plan 不宣称已证。"

# Metrics
duration: 10min
completed: 2026-11-30
status: complete
---

# Phase 8 Plan 1: skill 接线文案定稿与 ⑱ 注入文案锚 Summary

**build.mjs 注入文案按 D-03/D-08/D-09/D-12/D-13 逐字收口、⑱ 静态锚（第 17 条注册）防漂移、BUILD.md:16 活体计数 68→69 同提交，全链 编辑→锚→计数→构建→全绿 一遍走通**

## Performance

- **Duration:** 10 min
- **Started:** 2026-11-29T17:50:29Z
- **Completed:** 2026-11-29T18:00:57Z
- **Tasks:** 2/2
- **Files modified:** 3

## Accomplishments

- D-03：notice/warn 两行的换会话主体改为「告知用户、由用户开新会话继续」，build.mjs 全文件恰 2 处，注入后 gsd-execute-phase / gsd-progress 各 2 处、gsd-health 0 处（⑤′ 语义）
- D-08/D-09：critical 行写入 headroom 理由句（安全余量，非精确算术），规则行补「ratio 空间估算、偏乐观、只作参考」，新增兜底线公式句元素（含 `headroomTokens` 默认 65536）
- D-12/D-13：health 注入主体改写为固定小节 `## Context self-check` + 三子项逐字清单（工具注册 / tokenMeter / 当前读数），skill 自身章节名保持不动（Pitfall 6）
- ⑱ build.mjs 注入文案锚注册为 docs-consistency 第 17 条（最小断言集 → Task 2 扩成完整断言集），恒可跑、永不 skip、CI 等价
- 编辑→锚→计数→构建→全绿整链在一个 commit 内证明：`node build.mjs` gates all passed；docs-consistency 17/17；BUILD.md:16 = 69 与⑱同提交（⑯ 动态扫描绿）

## Task Commits

1. **Task 1 (tracer): D-03 两行主体句 + ⑱ 最小锚 + BUILD.md:16=69 同提交** - `e525ba2` (feat)
2. **Task 2: D-08/D-09/D-12/D-13 文案收口 + ⑱ 扩成完整断言集** - `0a8096f` (feat)

**Plan metadata:** `__FINAL__` (docs)

## Files Created/Modified

- `build.mjs` - CONTEXT_BUDGET_WAVE 五档行 notice/warn 主体句（D-03）、critical 理由句（D-09）、规则行「只作参考」+ 公式句新元素（D-08/D-09）；CONTEXT_BUDGET_HEALTH 固定小节 + 三子项（D-12/D-13）；注入器结构、marker、D-07 报警行未动
- `tests/docs-consistency.test.mjs` - 新增 `const buildMjs = read('build.mjs')` 切片与 ⑱ 注册（第 17 条，最小集 + 完整集）
- `BUILD.md` - :16 活体计数 68→69，四处同改（预期 / 本地 / CI / live 自配对）

## Decisions Made

1. ⑱ notice 行措辞裁定：§B 逐字行与 D-03 锚串「由用户开新会话继续」恰-2 断言不可兼得（verbatim 落地时全文件只有 1 处，⑱/truth #2/注入 gate 全红），取「保留全部词、仅换词序」的最小改动；档位语义（D-01）完整保留。
2. BUILD.md:16 计数走「预测 → 实跑 → 回填」：实测 tests 69 / pass 60 / skip 9 / fail 0 与预测形态一致，无需回填。
3. CTX-06 因 shared-ID gate 暂不 mark-complete（08-03 也声明 CTX-06 且无 SUMMARY）；CTX-04 仅 08-01 声明，已 mark-complete。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] §B notice 行字面与 D-03 锚串（恰 2 处）不可兼得**

- **Found during:** Task 1（build.mjs notice 行改写）
- **Issue:** 08-RESEARCH §B 的 notice 新行「告知用户，由用户在下一个波界开新会话继续」不含连续子串「由用户开新会话继续」——按 verbatim 落地时该锚全文件仅 1 处（warn 行），⑱「恰 2 处」断言、must_haves truth #2、Task 1 inject gate（每份 WAVE skill 恰 2）与 acceptance（grep 恰 2 行 = notice+warn）全部变红。
- **Fix:** 保留 §B 行全部词与义，仅调序为「…；告知用户，下一个波界由用户开新会话继续 |」，使锚串连续；warn 行按 §B verbatim。
- **Files modified:** build.mjs（notice 行）
- **Verification:** `grep -nF '由用户开新会话继续' build.mjs` 恰 2 行（:115 notice / :116 warn）；docs-consistency 17/17；注入产物 execute-phase/progress 各 2、health 0。
- **Committed in:** e525ba2（Task 1 commit）

---

**Total deviations:** 1 auto-fixed (Rule 1)
**Impact on plan:** 全部词与 D-01 档位语义零丢失，仅 notice 行词序与 §B 表不同（无法避免的兼顾）；无 scope creep。

## Flagged Assumptions（specless probe，surfaced 不是 resolution）

- **FLAGGED ASSUMPTION（CTX-04，unclassified/unresolved）**：Phase 8 内 CTX-04 的接线判据只由静态锚 ⑱ 与既有 build-smoke ⑤′ 承保；行为级触发（真实会话波界调用 + 三级处置）留给 Phase 9 VER-02。
- **backstop（行为级）**：真实会话里 level≥notice/warn/critical 时 skill 只告知、不硬拦用户请求（Phase 9 VER-02 验证）。

## Issues Encountered

None beyond the documented deviation (1).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Ready for 08-02：README 双语 D-08/D-10 改写 + ⑰ README 双语锚（第 18 条注册）+ BUILD.md:16 推终态 70。
- 本 plan 产出的 69 中间态由 08-02 收口，⑱ 完整断言集已提前就位（08-02 零触碰 ⑱）。

## Self-Check: PASSED

- `[ -f build.mjs ] && [ -f tests/docs-consistency.test.mjs ] && [ -f BUILD.md ]` → FOUND（三文件均在）
- `git merge-base --is-ancestor e525ba2 HEAD` → FOUND；`git merge-base --is-ancestor 0a8096f HEAD` → FOUND
- 全量验证复跑：build gates all passed；docs-consistency 17 pass / 0 fail；build-smoke 2 pass / 0 skip；全文 69 tests / 60 pass / 9 skip / 0 fail

---

*Phase: 08-skill*
*Completed: 2026-11-30*
