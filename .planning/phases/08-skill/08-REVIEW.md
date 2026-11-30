---
phase: 08-skill
reviewed: 2026-11-30T03:05:00Z
depth: standard
files_reviewed: 1
files_reviewed_list:
  - tests/docs-consistency.test.mjs
findings:
  critical: 0
  warning: 0
  info: 2
  total: 2
  necessity: 0
status: issues_found
---

# Phase 08: Code Review Report — 增量复审 017e357（UAT 白盒残边收口）

**Reviewed:** 2026-11-30T03:05:00Z
**Depth:** standard
**Files Reviewed:** 1（`tests/docs-consistency.test.mjs`；`build.mjs` / `README.md` 作锚点核对只读交叉验证，不计入 delta）
**Status:** issues_found（0 critical / 0 warning / 2 info / necessity 0）

## Summary

增量边界（git 事实）：本轮只复审 `017e357` 一个提交——`git show --stat 017e357` = `tests/docs-consistency.test.mjs`（+22/−2），无新 `test(` 注册（文件顶层 `test(` 计数仍 18 处，套件总数仍 70，`BUILD.md:16` 无需改且未改）。`017e357..HEAD`（ddf5d66、07c85d1）只动了 `.planning/` 下的 08-UAT.md 与 08-SECURITY.md，三个受审文件的 HEAD 内容即 017e357 内容，无后续漂移。工作区唯一 dirty 项仍为用户三处 off-limits（`07-CONTEXT.md`、`.deja/`、`08.1-bridge-compat-ownership/`），全程零写入；本会话唯一写入为本 REVIEW.md；未 commit，未触碰 `08-REVIEW-DISPOSITION.md`（保留给 orchestrator 走 disposition gate 对账）。

**实测证据（本会话亲跑）：**
- 全量套件 `node --test --test-concurrency=1 tests/*.test.mjs`：**tests 70 / pass 61 / skip 9 / fail 0**——与 `BUILD.md:16` 「本地无宿主包时 61 pass / 9 skip」逐数吻合（本 checkout 无 `@deepseek-ai/dsh-*` 宿主包，确属无宿主包档）。
- **08-IN-02 独立收口核验（commit 017e357）**：⑱ 循环键已从两串扩为三串（`read_context_budget 未注册` / `tokenMeter` / `当前会话读数`，`docs-consistency.test.mjs:574`）；三锚字面逐串比对 `build.mjs` 全部在场——`:136` 子项一、`:137` 子项二、`:138` `'3. **当前会话读数**：…'` 子项三。第三子项如今有独立 `includes` 断言：若该行被整行删除或改写掉「当前会话读数」字样，第三轮循环即红。08-IN-02 → **fixed**（详见 Resolution Record）。
- **⑰ 42% 算术一致性断言核验（`:615-626`）**：两断言对 README 自述参数（ratio 0.8 / headroomTokens 65536 / 128k=131072 / 42%）的推导**完全正确**：前提断言 `ratioTermFloor(104857.6) > headroomTermFloor(131072-65536=65536)` 取了 R=0 的最强情形，由此对一切 reservedOutput ≥ 0 恒有 min 第二项 = 65536−R ≤ 65536 < 104857.6，min 恒取 headroom 项；结论断言反推 `neededReserved = 65536 − 0.42×131072 = 10485.76`，落于 [9000, 12000] 且离两端各余 ~1.5k，断言恒真、无 FP 尾数风险（131072×0.42 的浮点摆动 μ 级，相对 1.4k 余量无关）。锁齿有效：42%→50% 时 neededReserved=0、ratio 降至 ≤0.5 时前提断言、headroom 漂移时 `'65536'` 字面锚，任一漂移均触红。
- **IN-01 复认**：`README.md:68/175` 仍是确定性措辞「会**早于** `fires **earlier**` than ~80%」，`build.mjs:117/121` 仍是概率措辞「可能早于」——017e357 未触碰这两组行，措辞差原位成立 → **carry**（unchanged code，不重评、不移级）。

**Context-only 偏差（不重报，仅供后续维护参考）：**
① ⑰ 注释行 `:612` 的中间推导带「42% ± 1pp ⇔ reservedOutput ∈ [9193, 11777]」与精确值 [9175.04, 11796.48]（0.41/0.43×131072 反推）两端各差 ≈+18/−19 tokens——纯注释示意误差，且该带与精确带都 ⊂ 断言窗 [9000, 12000]，断言结果不受影响，不计 findings。
② 断言窗 [9000, 12000] 的来历是「宿主 reservedOutput 的合理量级」判断（宿主包在本 checkout 缺席、`07-RESEARCH.md:118` 指出 reservedOutput 出自 `session.requestHeader()` 无库内数值），无仓库内文档数字背书；测试注释已如实声明「本断言不冒充宿主事实」，时效性由 D-10 双语复核纪律句 + Phase 9 VER-02 兜底——设计诚实，不重报。

**Necessity（#4100，standard 必评）：0。** 增量面为两类防漂移锁的补强（第三子项独立锚 + 算术自洽锁），锁的是下一次真实可能发生的文案/参数漂移；无「不可能态守卫 / 已在他处防御 / 幽灵需求」形态。

## Resolution Record（本轮处置，非新 finding）

### IN-02（前次 Info）→ fixed，commit 017e357

**前次陈述：** 「⑱ health 三子项锚只覆盖前两子项，第三子项（当前会话读数）无独立锚」。
**处置核验：** ⑱ 循环键扩为三串，新增锚 `'当前会话读数'` 与 `build.mjs:138` 实际注入行字面一致（自证上述锚键对比）；删除/改写第三子项行即红。收口有效。
**引用：** `017e357`（`tests/docs-consistency.test.mjs:571-576`）。

## Info

### IN-01: README 双语「会早于 / earlier」与 build.mjs critical 行「可能早于」的确定性措辞不一致（carry，unchanged code）

**File:** `README.md:68` / `README.md:175`（对照 `build.mjs:117`、`:121`）
**Issue:** 兜底触发点公式 `floor(min(contextWindow*ratio, contextWindow - reservedOutput - headroomTokens))` 的 `min` 两项里，当窗口满足 `contextWindow*ratio < contextWindow - reservedOutput - headroomTokens` 时 ratio 项胜出、触发点恰等于 ~80%。`build.mjs` 两行用概率措辞「可能早于」（准确），README 双语用绝对措辞「会早于 ~80% 触发 / fires earlier than ~80%」——对当前宿主窗口域（128k 实测 42%）字面成立，但作为一般性声明在大窗口畴不成立。同一 phase 同一事实句确定性等级不一致，方向偏保守，故为 Info 而非 Warning。017e357 未触碰任何相关行，措辞差原位成立：按 unchanged-code 纪律 carry 不改判。
**Fix:** README 与 build.mjs 措辞统一，任选其一：
- 对齐概率措辞：`会早于 / fires earlier` → `可能早于 / may fire earlier`；
- 或改为不含窗口假设的恒真表述：`~80% 或更早（视窗口而定）/ at ~80% or earlier depending on window size`。

### IN-03: ⑰ 新算术自洽锁不回读窗口尺寸字面——「128k/131072」双半无锚，窗口口径漂移时锁仍绿

**File:** `tests/docs-consistency.test.mjs:615-626`（锚系对照 `:597-600`）
**Issue:** 新算术块的常量 `winTokens = 131072` 是**硬编码快照**，不是从 README 文本读出的；现有⑰字面锚只锁了 `42%`（`:598`）、`65536`（`:599`）、`compactionRatio`（`:603`，只锁键名不锁值 0.8），zh/en 两半均**无** `128k` / `131072` 的字符串锚。若未来把例证窗口改成 `64k（65536 tokens）` 并保留「42%」字样，算式仍用旧 131072 计算、照常落在 [9000, 12000] 而全绿——而对 64k 窗口，42% 推导在数学上不成立（headroom 项 = 65536−R−65536 ≤ 0）。这正是 08-IN-02 同型的「锁自述参数却漏锁一个操作数」盲点：ratio 在 [0.5,1] 区间内漂移不影响 128k 下 min 胜负（两 ratio 项均 ≥65536），真正承担 42% 推导的敏感参数是 headroom（已锚✓）与窗口尺寸（未锚✗），恰是缺口所在。
**Fix:** 在 ⑰ 双半循环体内（`:596-600`）补窗口尺寸锚，与 65536 同风格：
```js
assert.ok(half.includes('128k'), `README ${name} 段缺 128k 例证窗口尺寸锚（D-10；IN-03——算术锁同口径）`)
```
（zh 半「128k（131072 tokens）」与 en 半「a 128k window (131072 tokens)」均含 `128k`；如需更强锚改锁 `131072 tokens`。）

---

_Reviewed: 2026-11-30T03:05:00Z_
_Reviewer: DeepSeek (gsd-code-reviewer)_
_Depth: standard_
