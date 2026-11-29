---
phase: 07-context-budget-tool
fixed_at: 2026-11-29T07:26:45Z
review_path: /Users/yue.weny/frontWorkspace/gsd-on-dsh/dsh-gsd/.planning/phases/07-context-budget-tool/07-REVIEW.md
iteration: 1
findings_in_scope: 1
fixed: 1
skipped: 0
status: all_fixed
---

# Phase 07: Code Review Fix Report

**Fixed at:** 2026-11-29T07:26:45Z
**Source review:** /Users/yue.weny/frontWorkspace/gsd-on-dsh/dsh-gsd/.planning/phases/07-context-budget-tool/07-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 1（WR-01；fix_scope = critical_warning）
- Fixed: 1
- Skipped: 0

**Out of scope（未动，仍留在 07-REVIEW.md）：** IN-01（BUILD.md CI 子句算术残差的记录滞后）、IN-02（测试头注释 `ENOTFOUND` 笔误）、IN-03（探针 `process.exit` 缓冲窗）。fix_scope 为 critical_warning，Info 级不在本次修复范围，未做任何编辑。

## Fixed Issues

### WR-01: `source:'both'` 的来源判定与 `projectedTokens` 的在场判定谓词不一致——畸形投影值会让工具宣称一个并不存在的来源

**Files modified:** `context-budget.js`, `tests/context-budget.test.mjs`, `BUILD.md`
**Commit:** f3375eb
**Status:** fixed: requires human verification（WR-01 属条件/谓词逻辑错误，按 fixer 纪律标记；语义已由红→绿回归测试钉住，见下）
**Applied fix:** 采纳 REVIEW.md「更彻底」方案，把谓词提成模块内单一 helper `isUsableProjection = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0`（context-budget.js:68），三处共用同一份布尔，杜绝再次漂移：
1. `budgetReport` 的 `projectedTokens` 输出守卫（原 :102-104）改为调 `isUsableProjection`——新增 `>= 0`，负数不再流出；
2. `budgetReport` 的 source 回溯归因（原 :88-92，source 未显式声明时）改为调同一谓词；
3. `resolveReading` 的归因（原 :148）从 `projectedTokens === undefined ? 'tokenMeter' : 'both'` 改为 `isUsableProjection(projectedTokens) ? 'both' : 'tokenMeter'`，并将原始值原样透传给 `budgetReport`（守卫谓词同一，`source:'both'` ⟺ `projectedTokens` 键在场，恒成立）。
   新增回归测试 ⑬（tests/context-budget.test.mjs:192）：REVIEW.md 实测复现的 5 组畸形投影（null / {} / 'garbage' / NaN / -100）必须全部归因 `tokenMeter` 且不出现 `projectedTokens` 键；并直测 `budgetReport` 对 `-100` 的守卫与回溯归因。按 D-11 同提交律，BUILD.md:16 活体计数行 67→68（本地 59 pass / 9 skip，CI 62 pass / 7 skip，live 68/68）随新增 `test(` 一并更新。

## Verification

- 环境：`workflow.use_worktrees = false`（.planning/config.json 直读验证）——本次修复与验证全部在主 checkout 的 `main` 分支上执行（无 worktree、无临时分支）。
- Tier 1（复读）：三处修改点与 helper 定义已复读确认，周边代码无破坏。
- Tier 2：`node -c` 不适用于 ESM（export 语法），改用真实执行验证（更强）：
  - **红方向**（修复前，仅有测试 ⑬）：`node --test --test-concurrency=1 tests/context-budget.test.mjs` → 12 pass / **1 fail**，失败即 `malformed projection null must not be claimed as 'both'`（与 REVIEW.md 复现逐字一致）。
  - **绿方向**（修复后）：同命令 → **13 pass / 0 fail / 0 skip**。
  - **全量回归**：`npm test`（= `node --test --test-concurrency=1 tests/*.test.mjs`）→ **68 tests / 59 pass / 0 fail / 9 skip，exit 0**，与 BUILD.md:16 新计数逐字一致，无跨 phase 回归。
- 工作树复核：提交后仅剩用户自有未提交内容（`07-CONTEXT.md` 改动、`.planning/phases/08.1-bridge-compat-ownership/` 未跟踪、`.deja/` 未跟踪），全部未触碰；`git show f3375eb --stat` 确认只含 3 个在册文件。

---

_Fixed: 2026-11-29T07:26:45Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
