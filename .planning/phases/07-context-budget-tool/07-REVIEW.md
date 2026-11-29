---
phase: 07-context-budget-tool
reviewed: 2026-11-29T10:49:48Z
depth: standard
files_reviewed: 3
files_reviewed_list:
  - BUILD.md
  - context-budget.js
  - tests/context-budget.test.mjs
findings:
  critical: 0
  warning: 0
  info: 3
  total: 3
  necessity: 0
status: issues_found
---

# Phase 7: Code Review Report

**Reviewed:** 2026-11-29T10:49:48Z
**Depth:** standard
**Files Reviewed:** 3
**Status:** issues_found

## Summary

增量复审（incremental re-review）：复核范围为 `a8066a8..HEAD` 在 3 个在册文件上的 delta，主体是代码复审修复提交 `f3375eb`（WR-01：把「可用投影数」谓词统一为单一真源）及其计数同步更新（BUILD.md:16 67→68）。评估域解析器对本收窄的状态为 `degraded (no-task-commits-since)` —— 可用，按角色口径在此注记。

**结论：WR-01 已修复且经独立验证。** 谓词 `isUsableProjection = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0`（context-budget.js:68）确为单一真源：三处谓词点全部收口（context-budget.js:97 source 回溯归因、:108 输出守卫、:154 resolveReading 归因），全仓 grep 无第四处同型散装的 `Number.isFinite(projected...)` 判定；工具层 `context-budget-tool.js:16` 的 `projectedTokens !== undefined` 渲染判定与「键缺席 → undefined」严格同构，无漂移。原始 WR-01 的 5 组畸形复现（null / {} / 'garbage' / NaN / -100）现全部归因 `tokenMeter` 且不出现 `projectedTokens` 键（回归测试 ⑬ 钉住，本人聚焦实跑 13/13），负数不再流出；完整套件实测 **68 tests / 59 pass / 0 fail / 9 skip，exit 0**，与 BUILD.md:16 的本地子句逐字一致，注册行 grep 合计 2+9+13+16+4+3+7+4+7+3 = 68。

修复未引入新回归（收紧方向：仅剔除 `projectedTokens:-100` 与假 `source:'both'` 两种不诚实形态，合法路径行为不变；`projectedTokens: 0` 仍属可用投影且 schema 中该键非 `required`，键缺省合法）。剩 3 条 Info：CI 子句算术残差换代后原样幸存（IN-01）；测试头注释 `ENOTFOUND` 笔误仍在（IN-02）；显式 `source:'both'` 仍是不经谓词的白名单信任路径——修复报告「`source:'both'` ⟺ 键在场恒成立」的断言对此路径不成立（IN-03，已在 Node 24.21 实测复现反例）。新增谓词守卫的是宿主会话投影这一信任边界数据，按必要性评审负面空间（trust boundary）不属于 necessity 发现，`necessity: 0`。

范围旁注（不做发现）：`a8066a8..HEAD` 的 BUILD.md diff 还含 `bcba0b6`（phase-06 fix 的 matrix 轴语义重写，1 行）。已对照 `build/assets/pins.json`：`matrix.dsh` 与 `matrix.gsd` 均为两元素数组、`[0]` 当前 / `[1]` 上一版，与重写文案一致；该行属 phase 06 复审车道，不在此次复审的裁决范围内。

## Info

### IN-01: BUILD.md:16 换代后的 CI 子句仍是 `62 + 7 = 69 ≠ 68`——计数更新修好了 total 与本地子句，唯独算术残差原样幸存

**File:** `BUILD.md:16`
**Issue:** 更新后的行文「预期 68（tests 总数；本地无宿主包时 59 pass / 9 skip，CI 含宿主包 62 pass / 7 skip，live 环境 68/68）」。已逐一验证：注册行 grep 合计 68 ✓；本地实跑 59 pass / 9 skip = 68 ✓；但是 CI 子句 **62 pass + 7 skip = 69 ≠ 68**。这正是前次复审 IN-01 记录的同一个残差（67 代时 `61 + 7 = 68 ≠ 67`），本次 +N 外推把它带到了下一代而没有被一次真实 CI 计账替换。07-REVIEW-FIX.md:45「与 BUILD.md:16 新计数逐字一致」的宣称对本地子句为真、对 CI 子句为假。危害面同前次定性：文档算术不一致会在「按行核对 CI 数字」时误导读者，但该行无 gate 监视（`docs-consistency` 套件只核对测试总数），故维持 Info。
**Fix:** 二选一：(a) 守「记录不修」纪律但显式标注残差，如「CI 含宿主包 62 pass / 7 skip（62+7=69≠68，承自 61+7=68 历史残差，记录不修）」；(b) 用一次真实 CI 运行的三项计账（pass+skip+fail=68）改写该子句，终止 +N 外推。

### IN-02: tests/context-budget.test.mjs:4 注释里的错误码仍是 `ENOTFOUND`，与运行期事实 `ERR_MODULE_NOT_FOUND` 漂移（前次 IN-02 原样仍在）

**File:** `tests/context-budget.test.mjs:4`
**Issue:** 头注释「本地 checkout 无 node_modules，导入它会 ENOTFOUND」。运行期事实：本仓有 `node_modules`，缺的是宿主包，解析失败错误码是 `ERR_MODULE_NOT_FOUND`；07-01-PLAN Task 2 点名过这是「不要写注释里那个 ENOTFOUND 笔误」。修复提交只动文件尾部（新增 ⑬），该行未改，前次 disposition `open` 的发现原样仍在。按本仓「注释是契约」纪律，此漂移会误导下一次按注释排查注册层导入失败的人。
**Fix:** 将 `ENOTFOUND` 改为 `ERR_MODULE_NOT_FOUND`（或整句改写为「host package `@deepseek-ai/dsh-tools` 不在本 checkout 的 `node_modules` 里，导入注册层会 `ERR_MODULE_NOT_FOUND`」）。

### IN-03: 显式 `source:'both'` 仍是白名单信任路径——修复报告「`source:'both'` ⟺ `projectedTokens` 键在场恒成立」的断言对显式声明不成立

**File:** `context-budget.js:94-98`（白名单分支），谓词定义 `context-budget.js:68`
**Issue:** 谓词已统一到三个默认/派生归因点，但 `budgetReport` 的 source 白名单分支 `source === 'both'` 仍无条件放行、不咨询 `isUsableProjection`。已实测反例（Node 24.21.0）：`budgetReport({ pressureTokens: 100, contextWindow: 1000, projectedTokens: -100, source: 'both' })` → `{"source":"both", ...}` 且**无** `projectedTokens` 键——正是 WR-01 消灭的「宣称不在场来源」形态，经显式参数即可全额复活，故 07-REVIEW-FIX.md:35 的「恒成立」断言不覆盖此路径。生产路径不可达（`resolveReading` 只喂谓词推出的 `'tokenMeter'`/`'both'`；全仓唯一显式 `'both'` 调用方 `tests/plugin-boot.test.mjs:94` 传的是合法投影），因此计 Info：这是文档/一致性缺口而非现行缺陷。
**Fix:** 二选一：(a) 文档化——在 `budgetReport` jsdoc 写明「显式 `source` 是调用方自承（trusted caller assertion），不经谓词复核；诚实性不变式只覆盖 source 未显式声明的派生路径」；(b) 若想把不变式做成无条件成立，白名单分支同谓词复核：
```js
source: source === 'tokenMeter'
  ? source
  : source === 'both'
    ? (isUsableProjection(projectedTokens) ? 'both' : 'tokenMeter')
    : source === undefined
      ? (isUsableProjection(projectedTokens) ? 'both' : 'tokenMeter')
      : 'none',
```
（(b) 与既有测试不冲突：③ 的 forcedFloor 在可用性 early-return 之前、不受影响；plugin-boot 的合法投影仍得 `'both'`。）

---

_Reviewed: 2026-11-29T10:49:48Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
