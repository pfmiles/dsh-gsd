---
phase: 07-context-budget-tool
reviewed: 2026-11-29T12:16:00Z
depth: standard
files_reviewed: 1
files_reviewed_list:
  - BUILD.md
findings:
  critical: 0
  warning: 2
  info: 1
  total: 3
  necessity: 0
status: issues_found
---

# Phase 07: Code Review Report

**Reviewed:** 2026-11-29T12:16:00Z
**Depth:** standard
**Files Reviewed:** 1 (`BUILD.md`)
**Status:** issues_found

## Summary

FINAL 增量复验。范围解析器（`check evaluation-scope --phase 7 --since d65344b`）报 `degraded (no-task-commits-since)`，产出范围 = `[BUILD.md]`——本报告即按该范围评审，degraded 状态在此记录。

- **增量确认**：`git diff d65344b..HEAD -- BUILD.md` = 仅 commit `183d8b1`（`fix(06): WR-03 WR-04 BUILD.md pins pointer + CI tally 62/6`，2 处改动）；工作区 BUILD.md 无未提交改动（脏文件仅为 off-limit 的 STATE.md / 06-VERIFICATION.md / 07-CONTEXT.md / 08.1 / .deja，未触碰）。
- **改动行 ①（⑨ 表 022 行指针化，BUILD.md:179）判为准确**：`pins.lines.022.dsh` = `"0.2.2-rc.5"`、`pins.lines.022.dshRange` = `"0.2.2-rc.5"`（exact，非区间，build/assets/pins.json:5-8），与 package.json `engines.dsh` = `"0.2.2-rc.5"` 逐字一致；"check-pins (g)/(h3)" 引文存在（build/lib/check-pins.mjs:128-130 (g)、:149-153 (h3)、:217 `pins: all consistent`）。旧值 `0.2.2-rc.1` 与不可能的区间窗口已消失 ✓。逐字轴值真源 `matrix.dsh=[0.2.2-rc.5, 0.2.1-rc.5]`、`matrix.gsd=[1.23.0, 1.20.1]`（pins.json:26-35）与 BUILD.md:201 指针化语义一致 ✓。
- **改动行 ②（BUILD.md:16 CI 计数 62/7→62/6）**：内部奇偶性缺陷已修复（62+6=68；"预期 68"、`68/68` 自配对逐字节保留，docs-consistency.test.mjs:505-550 ⑯ 机械强制 `预期 N` == tests/*.test.mjs 顶层注册行数 = 实测 68）✓。但修正后的 CI 分拆仍是手推预测值，且按仓内门控推导不出（见 WR-01）。
- **Prior 07 findings 连续性**：WR-01（谓词统一）fixed，本会话早前已验证；旧 IN-01（62+7=69≠68）奇偶性已解、数值本身仍悬（新 WR-01）；IN-02（tests 文件 ENOTFOUND 注释笔误）、IN-03（context-budget-tool.js `source:'both'` 透传）位于本次范围之外的文件，按 scoped review 不重复报告，仅在此承带。
- **范围外新观察（不计入 findings）**：tests/docs-consistency.test.mjs:500 注释 "今天 47 条" 已过时（实际 68 条）——纯注释、不影响强制断言（断言与 BUILD.md 同源等值），随缘更新即可。
- **necessity（#4100）**：0。已读 necessity-review.md 参考；本范围内的两条 Warning 属事实/漂移面问题而非"守卫不可能状态"（单源纪律是执行规范而非运行分支），不构成 necessity 类。

## Warnings

### WR-01: BUILD.md:16 CI 分拆 "62 pass / 6 skip" 按仓内环境门控推导不可复现（预测值偏向乐观一格）

**File:** `BUILD.md:16`
**Issue:** 该行 CI 子句（"CI 含宿主包 62 pass / 6 skip"）是手推预测（本 phase 矩阵从未 push，6 次历史 run 全为旧矩阵，max 47 行披露于 BUILD.md:201），且与仓内可证的 skip 门组合矛盾：.github/workflows/compat-matrix.yml 是唯一 workflow，其"完整测试"步（:68-69）跑全套且**未设置** `DSH_UAT_LIVE`（全文件无 env 注入）；tests/uat-harness.test.mjs 的 7 条用例全部以 `DSH_UAT_LIVE === '1'` 为 opt-in 门（missingPrereqs :82-95 与 hookPrereqs :100-106），故这 7 条在 CI 必 skip、与构建产物/宿主可用性无关。CI 侧唯一消失的本地 skip 是 plugin-boot ①②③中的 2 条（tests/plugin-boot.test.mjs:40、:79 在宿主包缺失时 skip；workflow:43 `npm install @deepseek-ai/dsh@<ver>` 后跑真——line 47 显式 resolve 宿主包为证）。推导：本地（无宿主包 + 暖 `.build-cache`，本机实测状态与"59 pass / 9 skip"一致：node_modules/@deepseek-ai 空、cache tgz 在、uat 7 skip + plugin-boot 2 skip = 9）→ CI = 68 − 7 skip = **61 pass / 7 skip**，而非 62/6。要成立 62/6 必须再有一条 UAT 用例在 CI 通过，而 opt-in 门按 workflow 现状排除了这一点（除非仓库级/组织级 env 注入，仓内不可见）。
**Fix:** 二选一：(a) 直接改为与仓内门控一致的预测值，如 `CI 含宿主包 61 pass / 7 skip（预测，待首跑实测）`；(b) 保留数值但显式标注派生性质并承诺首跑后回填（与 :201 的披露对齐）。若该分拆确有 read-load（判读 CI 失败=回归 vs skip），建议把 skip 数由同一门控谓词机器派生（如环境探针脚本），避免第三次手推漂移。

### WR-02: BUILD.md:180 行 021 定位格硬编码 `0.2.1-rc.5`，违反本方自身的"不硬抄第二份"纪律

**File:** `BUILD.md:180`
**Issue:** ⑨ 表 021 行 Position 格写死 `0.2.1-rc.5`，是机器真源 build/assets/pins.json:16（`lines.021.dsh`）的第二份拷贝。同表兄弟行 022（:179）已被 183d8b1 指针化，而 :175 声称"本表只陈述语义，不硬抄第二份"、:200 明令"改值永远先改 pins.json 单点，禁止在多处硬编码行号/版本（漂移面）"——该格是现行唯一的裸版本字面残留。无任何 gate 监视这份散文拷贝（check-pins.mjs 不读 BUILD.md；docs-consistency.test.mjs:62 只解析 `dsh-gsd@` 示例串）。当前值与 pins 一致（未漂移），但若 021 行按 refresh 手续重 pin，此处将静默陈旧。
**Fix:** 迁移为与 022 行同款指针式（语义保留）：
```markdown
| **021**（dsh021） | 前一行：DSH `pins.lines.021.dsh` | `<unsupported>`（不宣称支持前一行） | `expect: reject`（负向格；前一行桥接包与本行不同号，行锁定 = 每行独立版本） |
```
（窗口格 `<unsupported>` 已是语义表述且与 pins `lines.021.dshRange` 的语义一致，可保留。）

## Info

### IN-01: BUILD.md:195-196 升级/回滚示例对的版本方向与标签互不达意

**File:** `BUILD.md:195-196`
**Issue:** "升级 = add `dsh-gsd@1.20.2-1.dsh022`" 与 "回滚 = add `dsh-gsd@1.23.0-1.dsh022`" 成对出现时方向颠倒：`1.20.2 < 1.23.0`，而 package.json version = `1.23.0-1.dsh022`（package.json:3）、矩阵 gsd 轴为 [1.23.0, 1.20.1]（pins.json:31-34）——照抄"升级"行会装上一个比当前发布版更旧、且全仓 pins/矩阵中不存在于任何位置的引擎版本。docs-consistency ⑬ 只校验示例可拆解，不校方向（与本 delta 无关、属现存内容，但恰在受评审的版本/pin 对齐域内）。
**Fix:** 让示例对与当前轴对齐，例如 回滚 → `dsh-gsd@1.20.1-1.dsh022`（= matrix.gsd[1]）、升级 → 一个比当前 `1.23.0` 更高的 `<gsd-ver>-1.dsh022`；或明确标注"示例版本仅示意，不构成方向承诺"。

---

_Reviewed: 2026-11-29T12:16:00Z_
_Reviewer: DeepSeek (gsd-code-reviewer)_
_Depth: standard_
