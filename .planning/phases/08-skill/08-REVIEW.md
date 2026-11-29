---
phase: 08-skill
reviewed: 2026-11-29T18:55:00Z
depth: standard
files_reviewed: 4
files_reviewed_list:
  - build.mjs
  - README.md
  - BUILD.md
  - tests/docs-consistency.test.mjs
findings:
  critical: 0
  warning: 0
  info: 2
  total: 2
  necessity: 0
status: issues_found
---

# Phase 08: Code Review Report

**Reviewed:** 2026-11-29T18:55:00Z
**Depth:** standard
**Files Reviewed:** 4（`build.mjs` / `README.md` / `BUILD.md` / `tests/docs-consistency.test.mjs`）
**Status:** issues_found（0 critical / 0 warning / 2 info / necessity 0）

## Summary

FINAL phase review。增量边界（git 事实）：`git log 9284f16..HEAD` = 8 提交（e525ba2…ef84c34，3 plan × task/docs 原子对）。阶段 diff 的源文件改动**恰好**是 dispatcher 声明的 4 个文件；其余 7 个改动为 `.planning/` 规划工件（REQUIREMENTS/ROADMAP/STATE 及 phase 目录文档），按评审纪律不在 scope、不评审。工作区干净：唯一 dirty 项为用户三处 off-limits（`07-CONTEXT.md`、`.deja/`、`08.1-bridge-compat-ownership/`），全程未写入。

**实测证据（本会话亲跑）：**
- 全量套件：`tests 70 / pass 61 / skip 9 / fail 0`——与 `BUILD.md:16` 新行「本地无宿主包时 61 pass / 9 skip」**逐数吻合**（`node_modules/@deepseek-ai` 缺席，确属无宿主包档）；`⑯` 活体计数自校验、`⑰`、`⑱` 全绿。
- `tests/build-smoke.test.mjs` 单独复跑 2/2 pass（真实构建 + 76 树产物断言 + WR-01 负向 fail-closed），注入产物 3×1 marker 无漂移。
- `build.mjs` 注入数组逐行比：五档行按序（ok/notice/warn/critical/unavailable）、`advisory only`、公式句、health 三子项、begin/end marker、D-07 console.error 报警行全部在场；`git diff` 证实改动**仅数组字符串元素**（注入器/`stripContextBudget`/`CONTEXT_BUDGET_SKILLS` 映射未动）。
- `README.md` zh:68 / en:175 双语镜像逐词比：≥65% 段「落盘并告知用户换会话 / persist state and tell the user to open a fresh session」（D-03 镜像）✓；ratio 空间限定（`只作参考` / `reference-only`）✓；`~80%` 前撤掉「才/only」（D-08 最小改法）✓；42% 例证与「升级后复核」纪律句在场，42% 数值与 Phase 7 `07-CONTEXT.md` D-13 实测推导（128k 窗口 headroom 项胜出，实际约 42%）同源 ✓。
- `BUILD.md:16` 四处（预期/本地/CI/live 自配对）同提交改齐：`61+9 = 63+7 = 70/70 = 70` 算术闭合。CI 子句是 **07-WR-01 已处置推导链（61/7）+2 条永不 skip 静态用例**的算术顺延，非新推导、且「预测型，待首次 push 后首次 CI 实测复核」字样保留——不重开 07-WR-01。

**已记录偏差（context only，不重报）：** ① notice 行词序调整（§B verbatim 缺连续 D-03 锚串，词全保留仅换序——08-01-SUMMARY key-decisions #1，auto-fixed）；② zh:68 `compactionRatio` 默认 0.8 最小括注（§C verbatim 缺该子串而 plan grep gate 要求——08-02-SUMMARY，auto-fixed；值由 README JSON 示例 / CTX-05 / Phase 7 实测三方承保）。

**Open advisories 连续性：** 06-IN-01/02、07-IN-01/02/03 为未授权修复的 OPEN 项；phase 8 改动面未触及它们所在行（本次 `BUILD.md` 仅 :16、workflow 与旧示例段零改动），按纪律不重新打开。

**Necessity（#4100，standard 必评）：** 0。新增面 ⑰⑱ 是**防漂移锁**（锁的是下一次 commit 真实可能发生的文案漂移），无守卫不可能态/已在他处防御/幽灵需求形态；文案改写是事实陈述纠偏，非防御代码。

**只读确认：** 本会话唯一写入为新建本 REVIEW.md；未 commit（按规由 orc 处置）。off-limits 三处零写入；`07-CONTEXT.md` 仅以 grep 只读核实 42% 推导来源行，未改动其内容。

## Info

### IN-01: README 双语「会早于 / earlier」与 build.mjs critical 行「可能早于」的确定性措辞不一致

**File:** `README.md:68` / `README.md:175`（对照 `build.mjs:117`、`:121`）
**Issue:** 兜底触发点公式 `floor(min(contextWindow*ratio, contextWindow - reservedOutput - headroomTokens))` 的 `min` 两项里，当窗口满足 `contextWindow*ratio < contextWindow - reservedOutput - headroomTokens`（即 `contextWindow ≳ (reservedOutput + headroomTokens)/0.2 ≈ 40 万 tokens`）时 **ratio 项胜出，触发点恰等于 ~80%**。`build.mjs` 的 critical 行与公式行用的都是概率措辞「受 headroom 拖累**可能**早于 ~80%」（准确），而 README 双语用了绝对措辞「会**早于** ~80% 触发 / so it fires **earlier** than ~80%」——对当前宿主窗口域（128k 实测 42%）字面成立，但作为一般性声明在大窗口畴不成立。两处出自同一 phase 的同一事实句，确定性等级却不一致（D-08「诚实口径」的同一目标面）。方向偏保守（读者只会更谨慎，不会误操作），故为 Info 而非 Warning。
**Fix:** README 与 build.mjs 措辞统一，任选其一：
- 对齐概率措辞：`会早于 / fires earlier` → `可能早于 / may fire earlier`；
- 或改为不含窗口假设的恒真表述：`~80% 或更早（视窗口而定）/ at ~80% or earlier depending on window size`。

### IN-02: ⑱ health 三子项锚只覆盖前两子项，第三子项（当前会话读数）无独立锚

**File:** `tests/docs-consistency.test.mjs:572`
**Issue:** D-12 契约是 health 注入「逐字点名三子项」，但 ⑱ 的关键词循环 `for (const k of ['read_context_budget 未注册', 'tokenMeter'])` 只锚了子项 1（工具未注册）与子项 2（tokenMeter 可用性）；子项 3「当前会话读数」（`level` / `usedPct` / `pressureTokens / contextWindow` / `remainingToCompactionPct`）无独立锚串——若未来该行被整行删除或改写，防漂移锁仍绿（漏检类盲点，非误报）。属测试可靠性问题（防漂移锁承诺三子项却只锁两项），故按本仓规则记入；与 06/07 的 OPEN advisories 无涉，是本 phase 新增测试自身的盲点。
**Fix:** 把循环键列表扩成三串，例如：
```js
for (const k of ['read_context_budget 未注册', 'tokenMeter', '当前会话读数']) {
  assert.ok(buildMjs.includes(k), `health 注入缺三子项关键词: ${k}（D-12）`)
}
```
（锚短串「当前会话读数」即可，与该测试既有短词+计数风格一致，不锁整句。）

---

_Reviewed: 2026-11-29T18:55:00Z_
_Reviewer: DeepSeek (gsd-code-reviewer)_
_Depth: standard_
