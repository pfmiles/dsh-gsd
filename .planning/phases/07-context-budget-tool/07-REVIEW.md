---
phase: 07-context-budget-tool
reviewed: 2026-11-29T06:48:10Z
depth: standard
files_reviewed: 6
files_reviewed_list:
  - context-budget.js
  - context-budget-tool.js
  - tests/context-budget.test.mjs
  - tests/plugin-boot.test.mjs
  - build/lib/ctx-budget-probe.mjs
  - BUILD.md
findings:
  critical: 0
  warning: 1
  info: 3
  total: 4
  necessity: 0
status: issues_found
---

# Phase 7: Code Review Report

**Reviewed:** 2026-11-29T06:48:10Z
**Depth:** standard
**Files Reviewed:** 6
**Status:** issues_found

## Summary

对 Phase 07 六个源文件做了标准深度的逐文件对抗式审读（纯函数层 `context-budget.js`、wiring 层 `context-budget-tool.js`、两个测试文件、取证探针 `build/lib/ctx-budget-probe.mjs` 与 `BUILD.md:16`）。总体质量高：七个敌对关注面里六个全绿——`resolveReading` 的「阈值 catch 先于 session 判定」顺序被 ⑫ 用可观察的 reason 前缀真钉住（若顺序颠倒，`no owning agent session` 会替代固定短语前缀而变红）；五条降级路径均不抛（thresholds 分支的 `budgetReport({})` 空参折算规避了 F-02 二次抛，已实测）；schema 方言是逐属性 `required: true`（根节点无顶层 `required` 数组），`enum: [...SOURCES]` 单一真源；`render()` 降级分支与 S-5 受控 reason 形态（PATTERNS:860 逐字）不变，D-13 的 `ratio-space` / `headroom` 双限定词在案；探针零 import、`inject:['tools','sessions']` 齐、只写 stdout、零凭据、零文件写入、`build/` 被 `package.json files` 白名单与 `FORBIDDEN_PREFIXES` 双重排除不进安装包；host-gated ③ 只在 `ERR_MODULE_NOT_FOUND` 时 `t.skip`、其余 rethrow；`BUILD.md:16` 的 `预期 67` 与 `grep -cE '^test(\.(skip|todo|only))?\(' tests/*.test.mjs` = 67 及实跑 `ℹ tests 67` 三方一致，本地 `58 pass / 9 skip` 与实测逐字相符。

一个 Warning 级缺口在 `source` 的诚实性（T-07-02 的原始关切）：`resolveReading` 用 `projectedTokens === undefined` 判定来源，而 `budgetReport` 用 `Number.isFinite` 判定是否输出该键——两个谓词不一致，投影像被宿主给成 `null` / `NaN` / 字符串时，返回值会带 `source:'both'` 却**没有** `projectedTokens` 键（已用 5 组畸形值实测复现），负数值还会原样流出 `projectedTokens:-100`。工具不崩（降级语义不受影响），但「这份数字是谁给的」这句承诺在畸形投影下会说谎。

## Critical Issues

None

## Warnings

### WR-01: `source:'both'` 的来源判定与 `projectedTokens` 的在场判定谓词不一致——畸形投影值会让工具宣称一个并不存在的来源

**File:** `context-budget.js:148`（判定源），`context-budget.js:102-104`（输出键守卫），`context-budget.js:88-92`（白名单）
**Issue:** `resolveReading` 在 `:148` 以 `projectedTokens === undefined ? 'tokenMeter' : 'both'` 归因，而 `budgetReport` 在 `:102-104` 只对 `typeof v === 'number' && Number.isFinite(v)` 的值输出 `projectedTokens` 键。两个谓词不同构：当宿主投影把 `projectedTokens` 给成畸形值（`null`、`NaN`、字符串、对象——投影缺值场景里 `null` 并非不可思议），`resolveReading` 归因 `'both'`，`budgetReport` 随后省略 `projectedTokens` 键，最终返回值是 `{ available:true, source:'both' }` 且**没有** `projectedTokens`——与 D-03/D-14 的语义（`both` = 投影补上了 `projectedTokens`）和 07-01 must_have「工具永不宣称一个自己不能承保的来源」直接冲突。另有同根次生形态：负数（如 `-100`）满足 `Number.isFinite`，会原样进入输出（`projectedTokens:-100`，schema 校验通过，`render` 打印 `next request ≈ -100 tokens`）。
已实测复现（本机 Node 24.21.0）：

```text
resolveReading(meter-ok, projections.snapshot → projectedTokens: null)   → {"available":true,"source":"both", ...}  (无 projectedTokens 键)
resolveReading(... → {})                                                 → {"available":true,"source":"both", ...}  (无 projectedTokens 键)
resolveReading(... → 'garbage' / NaN)                                    → 同上
resolveReading(... → -100)                                               → {"source":"both","projectedTokens":-100, ...}
```

不崩溃、不影响其它路径（焦点 #1 的「不抛」成立），但这是焦点 #2（`source` 诚实性）在畸形投影输入下的可证失败路径，对应威胁寄存器 **T-07-02**（尾随残余）。现有测试 ⑦ 只覆盖 `undefined` 与「抛错」两种投影形态，畸形值形态零断言，故该缺口无守卫。

**Fix:**
```js
// resolveReading：与 budgetReport 共用同一个「可用投影数」谓词
const projectedTokens = /* 读值原样 */;
const hasProjection =
  typeof projectedTokens === 'number' && Number.isFinite(projectedTokens) && projectedTokens >= 0;
return budgetReport({
  pressureTokens: pressure.pressureTokens,
  projectedTokens: hasProjection ? projectedTokens : undefined,
  contextWindow: pressure.contextWindow,
  thresholds: t,
  compactionRatio: ratio,
  source: hasProjection ? 'both' : 'tokenMeter',
})

// budgetReport：输出守卫与归因谓词合一（同样加 >= 0）
if (typeof projectedTokens === 'number' && Number.isFinite(projectedTokens) && projectedTokens >= 0) {
  report.projectedTokens = Math.round(projectedTokens)
}
```

（更彻底的做法是把该谓词提成模块内单一 helper，两处只调它，杜绝再次漂移。）

## Info

### IN-01: `BUILD.md:16` CI 子句 `61 pass / 7 skip` 合计 68 ≠ 67，且该残差的既有记录（07-SUMMARY 计数算术）已滞后一代

**File:** `BUILD.md:16`
**Issue:** 本行现状 `预期 67（…；本地无宿主包时 58 pass / 9 skip，CI 含宿主包 61 pass / 7 skip，live 环境 67/67）`：`预期 67` 与 grep 注册行数 67、实跑 `ℹ tests 67 / pass 58 / skipped 9` 三方一致（焦点 #7 ✓）。但 CI 子句 `61 + 7 = 68 ≠ 67`——这是自 `52 pass / 7 skip`（52+7=59≠58）延续下来的既有算术残差，本仓纪律（PATTERNS R-5 / 06-CONTEXT D-04）规定「记录不修」，故不算本 phase 回归。真正的新缺口在**记录侧**：07-SUMMARY「计数算术」节对该残差的逐字记录仍是 66 代数值（`预期 66`、`60 pass / 7 skip`），而 `b155534`（新增 ⑫ + 活体计数 66→67）发生在该 SUMMARY 定稿之后——残差目前处于「继续存在但记载滞后」状态，下一个按图索骥的读者会读到过期行。
**Fix:** 非绑定建议两种取一：(a) 在 07-SUMMARY 或 BUILD.md 邻近处以一条 67 代观察刷新记录（如「61+7=68≠67，承自 52+7=59≠58，记录不修」）；(b) 若想根治，用含宿主包的实证环境（如 DSH_INSTALL 只读跑法）取一次真实 CI 数字改写子句，而不是继续按 +N+M 算术外推——但(b)触及既有纪律，需显式决策。

### IN-02: `tests/context-budget.test.mjs:4` 注释里的错误码仍是手误的 `ENOTFOUND`，与本仓既定口径 `ERR_MODULE_NOT_FOUND` 漂移

**File:** `tests/context-budget.test.mjs:4`
**Issue:** 头注释「本地 checkout 无 node_modules，导入它会 ENOTFOUND」。事实与口语不符：仓库有 `node_modules`，缺的是宿主包，解析失败的错误码是 `ERR_MODULE_NOT_FOUND`；07-01-PLAN Task 2 还专门点名「错误码必须写 `ERR_MODULE_NOT_FOUND`，不要写注释里那个 `ENOTFOUND` 笔误」（`plugin-boot.test.mjs` 一处已改，此处同源笔误漏改）。本仓纪律「注释是契约」，注释与运行期事实漂移会在下次按注释排查时误导。
**Fix:** 将 `ENOTFOUND` 改为 `ERR_MODULE_NOT_FOUND`（或整句改写为「host package `@deepseek-ai/dsh-*` 不在本仓 checkout 的 `node_modules` 里，导入工具注册层会 `ERR_MODULE_NOT_FOUND`」）。

### IN-03: 探针把 `CTX7 DONE` 写入 stdout 后立即 `process.exit`——管道缓冲在理论上可被截断，属可检测失败而非静默污染

**File:** `build/lib/ctx-budget-probe.mjs:37-44`
**Issue:** `finish()` 先 `process.stdout.write('CTX7 DONE\n')` 再 `process.exit(errors ? 1 : 0)`。Node 文档注明 `process.exit` 不排空事件循环，stdout 为管道（本用法正是 `> probe.out`）时尾部缓冲理论上可能丢失。本 phase 的实测证据（`probe.out` 含全部 11 条行含 `CTX7 DONE`、exit 0）表明当前宿主/Node 版本下无实际损失，且即使发生，后果是可检测的（缺 `CTX7 DONE` → 07-03 Gate C 直接红、`done-markers is N`），偏离安全方向而不是静默篡改证据——故按 Info 记录。
**Fix:**
```js
const finish = () => {
  if (settled) return
  settled = true
  process.stdout.write('CTX7 DONE\n', () => process.exit(errors ? 1 : 0))
}
```

---

_Reviewed: 2026-11-29T06:48:10Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
