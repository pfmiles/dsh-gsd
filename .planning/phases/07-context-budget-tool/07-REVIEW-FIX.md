---
phase: 07-context-budget-tool
fixed_at: 2026-11-29T12:22:33.234Z
review_path: /Users/yue.weny/frontWorkspace/gsd-on-dsh/dsh-gsd/.planning/phases/07-context-budget-tool/07-REVIEW.md
iteration: 1
findings_in_scope: 2
fixed: 2
skipped: 0
status: all_fixed
---

# Phase 07: Code Review Fix Report

**Fixed at:** 2026-11-29T12:22:33Z
**Source review:** /Users/yue.weny/frontWorkspace/gsd-on-dsh/dsh-gsd/.planning/phases/07-context-budget-tool/07-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 2
- Fixed: 2
- Skipped: 0

## Fixed Issues

### WR-01: BUILD.md:16 CI 分拆 "62 pass / 6 skip" 按仓内环境门控推导不可复现（预测值偏向乐观一格）

**Files modified:** `BUILD.md`
**Commit:** `1860164`
**Status:** fixed: requires human verification
**Applied fix:** 按仓内证据把 line 16 的 CI 子句从手推乐观值 `CI 含宿主包 62 pass / 6 skip` 改为与门控推导一致的预测值 `CI 含宿主包 61 pass / 7 skip（预测型，待首次 push 后首次 CI 实测复核）`。推导已自行复核：compat-matrix.yml 是唯一 workflow，全文件无 `DSH_UAT_LIVE` env 注入（"完整测试"步 :67-69 跑全套）；tests/uat-harness.test.mjs 恰 7 条顶层 `test(`，每条都以 `DSH_UAT_LIVE === '1'` 为 opt-in 门（`missingPrereqs`/`hookPrereqs`），故 CI 必 7 skip；tests/plugin-boot.test.mjs 仅 ①(:40) ③(:79) 两条在宿主包缺失时 skip，而 workflow :43 对所有矩阵格 `npm install @deepseek-ai/dsh@<ver>` 后宿主包在场 → 2 skip 消失。68 − 7 = **61 pass / 7 skip**。D-11 锚点逐字保留：`预期 68` 仍全文恰 1 处，`68/68` 自配对未动，tests 总数 68 不变。该数值仍是预测值（历史 6 次 CI run 全为旧矩阵），故 human verification 待首次 push 后的首次 CI 实测。

### WR-02: BUILD.md:180 行 021 定位格硬编码 `0.2.1-rc.5`，违反本方自身的"不硬抄第二份"纪律

**Files modified:** `BUILD.md`
**Commit:** `1860164`
**Status:** fixed: requires human verification
**Applied fix:** ⑨ 表 021 行 Position 格由裸字面 `前一行：DSH \`0.2.1-rc.5\`` 指针化为与 022 行同款语义式 `前一行：DSH \`pins.lines.021.dsh\``。pins.json 真源已自行复核：`lines["021"].dsh === "0.2.1-rc.5"`（node -e 实测）。Window 格 `<unsupported>` 与 `expect: reject` 负向格语义原样保留，未触碰。指针化属文档契约变更，需人工确认。

## Verification

- **运行位置**：主检出区（main checkout, branch `main`）——已按 role 的 setup_worktree 步骤从 `.planning/config.json` 直接验证 `workflow.use_worktrees = false`，故无 worktree / 临时分支 / 哨兵 / cleanup 尾部。
- **Tier 1**：修复后重读 BUILD.md:16 与 :180 区域，改动文本与 D-11 锚点（`预期 68` x1、`68/68` x1）逐字节核对。
- **Tier 3**（Markdown，无语法检查器）：接受 Tier 1。
- **Gate 测试**（主检出区）：`node --test --test-concurrency=1 tests/docs-consistency.test.mjs tests/compat-matrix.test.mjs` → **25 pass / 0 fail / 0 skip**，其中 ⑯ 活体套件计数自校验（`预期 N` 全文恰 1 处、`N/N` 自配对恰 1 处、N = tests 顶层注册行总数 68）、④ 旧编码哨兵与全套 compat-matrix 哨兵均绿。

## Out of Scope

- **IN-01**（Info, BUILD.md:195-196 升级/回滚示例对方向问题）：`fix_scope = critical_warning`，不处理；保持 open，留在 REVIEW.md。
- 用户自有脏文件全程未触碰：modified `.planning/STATE.md`、modified `06-VERIFICATION.md`、modified `07-CONTEXT.md`、untracked `.planning/phases/08.1-bridge-compat-ownership/`、untracked `.deja/`——未 stage、未 commit、未 revert（git status 确认其状态与入场时一致）。

## Commits

- `1860164` `fix(07): WR-01 WR-02 BUILD.md CI 61/7 derived tally + 021 row pin pointer` — 单条原子提交覆盖两个 finding（二者同改 BUILD.md，按 scope 说明允许合并），提交路径仅 `BUILD.md` 一个文件。

---

_Fixed: 2026-11-29T12:22:33Z_
_Fixer: DeepSeek (gsd-code-fixer)_
_Iteration: 1_
