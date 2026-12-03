---
phase: 10-gsd-1-24-0
fixed_at: 2026-12-02T18:02:00Z
review_path: .planning/phases/10-gsd-1-24-0/10-REVIEW.md
iteration: 1
findings_in_scope: 4
fixed: 4
skipped: 0
status: all_fixed
---

# Phase 10: Code Review Fix Report

**Fixed at:** 2026-12-02T18:02:00Z
**Source review:** .planning/phases/10-gsd-1-24-0/10-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 4（WR-01 + IN-01 + IN-02 + IN-03，`fix_scope: all`）
- Fixed: 4
- Skipped: 0

**Verification environment（#2825 记录）：** `workflow.use_worktrees=false`（`.planning/config.json` 实测）→ 按角色定义 #2825 豁免路径，全部编辑、验证与提交都在 **main checkout** 内完成（无 worktree、无临时分支、无 recovery sentinel）。所有数字均可从 main checkout 复现。提交仅走 `gsd_run query commit`（禁止 `git add -A`/`.`/plain `git commit`）。

**全量套件终检（`npm test`，main checkout）：** 89 registered / 80 pass / 0 fail / 9 env skip —— 与基线快照**逐项一致**（fail 0 不变量成立；registered 89 未变：四个修复均只改既有用例/断言内部，未新增或删除 `test(` 注册行 → 按 BUILD.md:16 回填指引，活体计数 89 无需改动）。每条修复后另跑 `node build/lib/check-pins.mjs --offline`，四次均 `pins: all consistent` exit 0。

## Fixed Issues

### WR-01: on-crash-chain ① 断言 1.24.0 专属内容，却无引擎版本前置条件

**Files modified:** `tests/on-crash-chain.test.mjs`
**Commit:** `6c79be9`
**Applied fix:** 在文件顶部解析 `build/assets/pins.json`（`PINS.matrix.gsd[0]`，与 build-smoke 同源口径）并读取产物树 `gsd-core/VERSION`（缺席 → 空串）；① 的 skip 条件在 `productTreeBuilt` 之外追加 `TREE_ENGINE !== PINS.matrix.gsd[0]`，skip 文案点名 ON_CRASH 消费面是该引擎版本专属、并报出当前树引擎值（`named-reason skip`）。②（run.cjs 透传，与引擎版本无关）不加前置。当前树上 ① 实跑断言（树版本 = 1.24.0）；旧树（回归档格/取证构建残留）不再产生假红，fail-closed 语义不变。
**验证:** `node -c` OK；`node --test --test-concurrency=1 tests/on-crash-chain.test.mjs` → 2/2 pass / 0 fail / 0 skip；`check-pins.mjs --offline` exit 0。build-smoke 真跑重建（1.24.0）后复跑仍 2/2 pass。

### IN-01: build-docs-rotation ⑤ 的 `77` 令牌锚已失去「活体计数」语义

**Files modified:** `tests/build-docs-rotation.test.mjs`
**Commit:** `8c4cf2e`
**Applied fix:** ⑤ 的 `line16.includes('77')` 改为 `line16.includes('预期 89')`（当前活体计数令牌，与 docs-consistency ⑯ 同口径：⑯ 从 `tests/*.test.mjs` 顶层注册行总数实算 89 并断言与 BUILD.md:16 相等；本锚只守行级令牌在位与 :16 行号不漂）。断言消息与注释改述为「活体计数令牌『预期 89』」，并注明 77 为旋转前旧计数、历史注记「回填原为 70/7@77」是流水账散文不是活体计数；计数变更时随 BUILD.md:16 一起旋转（既有的「旋转即编辑测试」纪律）。文件头 ⑤ 摘要同步更新。
**验证:** `node -c` OK；`node --test --test-concurrency=1 tests/build-docs-rotation.test.mjs tests/docs-consistency.test.mjs` → 26/26 pass；`check-pins.mjs --offline` exit 0。

### IN-02: BUILD.md §⑦ 的 canonical 采样命令仍是 `@1.20.1`，按字面照抄会核对错版本

**Files modified:** `BUILD.md`
**Commit:** `071c349`
**Applied fix:** 两处 `npm view @opengsd/gsd-core@1.20.1 …` 采样命令（TL;DR 块与 §⑦「采样核对命令（canonical）」块）各自：上方新增当前口径示例 `npm view @opengsd/gsd-core@1.24.0 dist.integrity dist.shasum --registry=https://registry.npmjs.org`（§⑦ 并指向下文 1.24.0 canonical 记录表），原 1.20.1 行降为带注释的历史归档示例（「1.20.1 交叉核对审计叙事，勿动行——测试④守护其保留；按此行字面照抄会核对错版本」）。测试④负向语义未变（`count(BUILD,'1.20.1') >= 1` 仍成立）；未引入 `1.23.0` 字面（① 零残留断言保持）；插入位置在行 16 之后，⑤ 的 `LINES[15]` 行锚不受影响——无需改任何测试锚。
**验证:** `node --test --test-concurrency=1 tests/build-docs-rotation.test.mjs tests/docs-consistency.test.mjs tests/notices-consistency.test.mjs tests/version.test.mjs` → 32/32 pass；`check-pins.mjs --offline` exit 0。

### IN-03: 「路径改写面 295 → 298」/「rewrote paths in 298 files」无任何机器断言

**Files modified:** `tests/build-docs-rotation.test.mjs`, `tests/build-smoke.test.mjs`
**Commit:** `335f0e3`
**Applied fix:** 双层机械锚（替代「正则收紧为字面 298」的硬编码做法）：
- **文档互核层**（rotation ②）：从 `CHANGELOG.md` 当前条目（新条目永远在最上，首个匹配即当前）提取「路径改写面 X → Y 个文件」的 Y，把②的正则由 `rewrote paths in \d+ files` 改为用该 Y 动态构造并逐字匹配 BUILD.md 成功形态——BUILD↔CHANGELOG 两处数字互漂即红（正是原文点名的漂移通道）；另断言 `build.mjs` 成功输出模板仍含 `rewrote paths in ${counters.rewritten} files`（观测通道在位，不让数字变无人可核的散文）。
- **真值对账层**（build-smoke ①′，new sub-block 未新增注册行）：把真实构建 stdout 捕获（`stdio:'pipe' + encoding`），解析真实 `rewrote paths in N files`，与 BUILD.md 成功形态声明的 N 全等断言——下轮升级只改版本锚而忘改数字时，rotation ② 不红、**这里是红的**。
**验证:** `node -c` 两文件 OK；`node --test --test-concurrency=1 tests/build-docs-rotation.test.mjs` → 5/5 pass；`node --test --test-concurrency=1 tests/build-smoke.test.mjs` → 2/2 pass（真实构建 6.5s，298 == 298 对账实测；WR-01 负向仍 exit 2）；`check-pins.mjs --offline` exit 0。

---
_Fixed: 2026-12-02T18:02:00Z_
_Fixer: DSH agent (gsd-code-fixer, iteration 1)_
_Commits: 4 atomic fix commits (6c79be9, 8c4cf2e, 071c349, 335f0e3); this file is NOT committed — the orchestrator commits it._
