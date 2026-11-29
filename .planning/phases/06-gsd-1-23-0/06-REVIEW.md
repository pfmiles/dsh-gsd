---
phase: 06-gsd-1-23-0
reviewed: 2026-11-29T12:40:00Z
depth: standard
files_reviewed: 1
files_reviewed_list:
  - BUILD.md
findings:
  critical: 0
  warning: 0
  info: 1
  total: 1
  necessity: 0
status: issues_found
---

# Phase 06: Code Review Report (FINAL stale 复验 — incremental，终止轮)

**Reviewed:** 2026-11-29T12:40:00Z
**Depth:** standard
**Files Reviewed:** 1
**Status:** issues_found（0 critical / 0 warning / 1 info / necessity 0）——唯一新发现为 Info 级文档观察，见 IN-02。

## Summary

FINAL 增量复验轮。**Scope resolver 状态：`degraded (no-task-commits-since)`**（`--since 362f2f9` 无任务级提交），dispatcher 显式收窄为 Tier 1 单文件 `BUILD.md`。本报告按序使用。

**增量边界（git 事实，比 dispatcher 措辞更精确）：** `git log 362f2f9..HEAD -- BUILD.md` 含两个提交——`183d8b1`（fix(06): WR-03 WR-04：022 行 rc.1→指针、line 16 `62/7`→`62/6`；属**上一轮已审增量**）与 `1860164`（fix(07): WR-01 WR-02：021 行 `0.2.1-rc.5`→指针、line 16 `62/6`→`61/7` 派生型；属**本轮新增增量**）。`git show 1860164 -- BUILD.md` 确认其自身补丁仅两处：line 16 与 021 行。

**本轮增量（1860164）按最终文本逐条独立复核——全部成立，无缺陷：**

1. **BUILD.md:16 CI 计数 `61 pass / 7 skip` 派生链完整复现：**
   - 68 锚点静态可证：`tests/*.test.mjs` 顶层 `test(` 注册数 = 2+9+13+16+4+3+7+4+7+3 = **68**（build-smoke/compat-matrix/context-budget/docs-consistency/pack-contents/plugin-boot/rewrite-map/row-probe/uat-harness/version）；且 `docs-consistency.test.mjs` 以 BUILD.md 声明数为对照做注册行计数断言（源 `test.skip(` 不存在，注册与运行口径一致），68 锚有测试兜底。
   - 7 个 uat-harness skip 在 CI 必然存续：全仓唯一 workflow = `.github/workflows/compat-matrix.yml`（glob 实证），他们的测试步骤 `node --test --test-concurrency=1 tests/*.test.mjs`（:69）不经 `DSH_UAT_LIVE` / `DEEPSEEK_API_KEY`（grep：workflow 全文 0 命中）；uat-harness 全部 7 个顶层用例的 skip 门首判 `DSH_UAT_LIVE !== '1'`（`missingPrereqs` :84-85 覆盖③④⑤⑥⑦、`hookPrereqs` :102-103 覆盖①②）。
   - 2 个 plugin-boot skip 在 CI 必然消失："宿主求值探针"步 `npm install --no-save --ignore-scripts --no-package-lock @deepseek-ai/dsh@${{ matrix.dsh }}`（:43）把 `@deepseek-ai/dsh-tools` 等宿主包 hoist 到仓根 node_modules；plugin-boot ①②③中仅①③带 `ERR_MODULE_NOT_FOUND → t.skip` 门（:39、:78-80），②永跑。故 CI = 59+2 pass、9−2 skip：**61 + 7 = 68 ✓**（本地档 59+9=68、live 68/68 亦自洽）。显然的遗留项——61 pass 中每个字面上都要真过（含 reject 格内 0.2.1 宿主上的③及所有格的完整测试）——已由行内"（预测型，待首次 push 后首次 CI 实测复核）"如实覆盖，无过度声张。
2. **BUILD.md:179-180 指针化逐键机器复核（对照 `build/assets/pins.json`）：**
   - `lines.021.dsh === "0.2.1-rc.5"` ✓（本会话机读，与 dispatcher 指纹一致）；`lines.022.dsh === "0.2.2-rc.5"` ✓；`lines.022.dshRange === "0.2.2-rc.5"`（exact 而非区间）✓；`lines.021.dshRange === "<unsupported>"` ✓——四格语义与两行单元格声称逐字相符。
   - Window 格"exact 而非区间窗口；pin-per-rc 精确门禁，check-pins (g)/(h3)"成立：`package.json` `engines.dsh === "0.2.2-rc.5"`（:22）等于 `dshRange`（(g) 严格相等，`build/lib/check-pins.mjs:128-130`）；(h3) 强制 `dshRange === dshRc` 同精度（:149-153），区间窗在现行 pins 状态确为不可能态。
   - `pins.matrix.dsh = ["0.2.2-rc.5","0.2.1-rc.5"]`、`pins.matrix.gsd = ["1.23.0","1.20.1"]` 与 compat-matrix.yml 矩阵格（:24-27）逐字一致。
   - 死引用一并消除：旧"（踩线示例见 §② 语义）"已不在表格内；022 行 rc.1 旧字面量（WR-03 根因）已彻底消失，""只陈述语义，不硬抄第二份"（:175）与"禁止多处硬编码"（:200）纪律现在实际成立。

**前次发现状态（台账连续性，基于当前最终文本复核）：**
- **WR-01（:201 硬编码轴串）→ CLOSED。** :201 轴语义段已无版本字面量，dsh/gsd 轴均指针式指向 `pins.matrix.*`。
- **WR-02（CI 首绿状态记录）→ CLOSED。** :201"本 phase 矩阵尚未 push，其 CI 首绿仍待 push 后激活"与历史 6 run 全绿记录在场（本会话不重跑 gh 取证；上轮已机器复核）。
- **WR-03（⑨ 022 行 stale rc.1）→ CLOSED**（183d8b1 指针化，含死交叉引用删除；见上文 2）。
- **WR-04（CI 62/7=69 不闭合）→ CLOSED**（183d8b1 改 62/6 → 1860164 派生为 61/7；终态算式闭合且标记预测型）。
- **IN-01（D-07 step-name observability）→ STILL OPEN（越权范围，维持 open）。** compat-matrix.yml 的 checkout/setup-node 两步（:31-34）仍无 `name:`；该文件不在本轮 Tier 1 `files:` 清单内，按前轮处置继续挂起 orc 决策。

**Necessity 评估（standard，按 necessity-review.md）：** 本轮增量无 category-4 形态——指针化是**去重复**而非守卫不可能态；"预测型"注释是如实免责而非幽灵需求。`necessity: 0`。

**只读确认：** 本会话未修改任何源码/共享文件；唯一写入是覆盖本 REVIEW.md；未 commit（按规由 orc 处置）。OFF LIMITS 文件（STATE.md/ROADMAP.md/07-CONTEXT.md/07-·06-VERIFICATION.md/08.1 目录/.deja/）未读写。

## Info

### IN-02: §⑨ 升级/回滚示例注释与当前发布版本（1.23.0-1.dsh022）的相对方向含混，照抄"升级"例会实际降级

**File:** `BUILD.md:195-196`（对照 `package.json:3`、`build/assets/pins.json:3`）
**Issue:** 两行示例将 `# 升级` 挂在 `dsh-gsd@1.20.2-1.dsh022`、`# 回滚` 挂在 `dsh-gsd@1.23.0-1.dsh022` 上，而当前发布版本即 `1.23.0-1.dsh022`（package.json:3 与 pins.version 同一真源）。1.20.2 < 1.23.0，故站在当前版本读："升级"示例是降级、"回滚"示例回到现状——每行都对特定隐藏前置状态成立（从 1.20.1 升到 1.20.2 / 从更高版本回落到 1.23.0 也可自洽），但注释标签与文档自己的当前版本语义相悖，照抄有实际下装旧版风险。该两行在 362f2f9 即已如此（非 1860164 引入）；按 FINAL-state 规则以自身价值报出，处置权在 orc。
**Fix:** 任择其一：① 换成与当前版本方向一致的成对示例（升级 = `1.23.x-1.dsh022` 的下一发布号示例，回滚 = 上一已发布如 `1.20.1-1.dsh022`）；② 去掉方向标签改写为"同命令换任意 exact 版本"的中性示例注释。

---

_Reviewed: 2026-11-29T12:40:00Z_
_Reviewer: DeepSeek (gsd-code-reviewer)_
_Depth: standard_
