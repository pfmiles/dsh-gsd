---
phase: 10-gsd-1-24-0
reviewed: 2026-12-02T18:10:00Z
depth: standard
files_reviewed: 13
files_reviewed_list:
  - THIRD-PARTY-NOTICES.md
  - build.mjs
  - BUILD.md
  - CHANGELOG.md
  - build/assets/pins.json
  - package.json
  - tests/version.test.mjs
  - tests/docs-consistency.test.mjs
  - .github/workflows/compat-matrix.yml
  - tests/notices-consistency.test.mjs
  - tests/build-docs-rotation.test.mjs
  - tests/on-crash-chain.test.mjs
  - tests/upgrade-surface.test.mjs
findings:
  critical: 0
  warning: 0
  info: 0
  total: 0
status: clean
---

# Phase 10: Code Review Report（RE-REVIEW / converged）

**Reviewed:** 2026-12-02T18:10:00Z
**Depth:** standard
**Files Reviewed:** 13
**Status:** clean

## Summary

第二轮复核（fixer iteration 1 之后）。逐一验证 10-REVIEW-FIX.md 声称的全部 4 条修复（WR-01、IN-01、IN-02、IN-03），并对 13 文件 scope 重新做修补回归与新发现扫描。**4 条修复全部属实，未发现修补引入的回归，亦无新发现，本轮收敛为 clean。**

**修复逐条核验（源码 + 实跑双证）：**

- **WR-01（commit 6c79be9）已修。** `tests/on-crash-chain.test.mjs:29-32` 现读 `build/assets/pins.json` 的 `PINS.matrix.gsd[0]` 与产物树 `gsd-core/VERSION`（缺席 → 空串）；① 的 skip 条件在 `productTreeBuilt` 外追加 `TREE_ENGINE !== PINS.matrix.gsd[0]`（:39-42），skip 文案点名引擎版本专属面并报出当前树引擎值；②（run.cjs 透传，与引擎版本无关）按原文要求不加前置。实跑证据：当前树引擎 = 1.24.0，① 以**真实断言**执行并通过（0 skip）——fail-closed 语义与假红消除机制同时成立。回归档格中该 case 会按名 skip 而非对旧树判红。
- **IN-01（commit 8c4cf2e）已修。** `tests/build-docs-rotation.test.mjs:95` ⑤ 改为 `line16.includes('预期 89')`，与 docs-consistency ⑯ 的活体计数口径（89 == 注册行总数）同源；断言消息与注释改述为活体计数令牌语义，并注明 77 为旋转前旧计数。BUILD.md:16 实测含「预期 89」令牌，⑤ 实跑绿。
- **IN-02（commit 071c349）已修。** BUILD.md 两处（TL;DR :22-26 与 §⑦ :140-144）均新增「当前口径示例」（`npm view @opengsd/gsd-core@1.24.0 …`），原 1.20.1 行降为带「勿动行——测试④守护其保留；按此行字面照抄会核对错版本」注释的历史归档示例；§⑦ 并指向 1.24.0 canonical 记录表。测试④（`count('1.20.1')>=1`）语义未变、实跑绿；① 零 `1.23.0` 残留断言同步实跑绿（未引入新版本字面）。
- **IN-03（commit 335f0e3）已修，且用更硬的双层锚替代了字面硬编码。** 文档互核层（rotation ②，`build-docs-rotation.test.mjs:28,45-67`）：从 CHANGELOG 当前条目「路径改写面 X → Y 个文件」提取 Y（=298）动态构造 BUILD.md 成功形态逐字匹配，并新增 `build.mjs` 成功模板仍含 `rewrote paths in ${counters.rewritten} files` 的观测通道断言（build.mjs:453 模板在场）。真值对账层（build-smoke ①′，`build-smoke.test.mjs:71-90`）：真实构建 stdout 捕获 `rewrote paths in N files` 与 BUILD.md 声明 N 全等。实跑证据：真实构建 5.4s 完成，**298 == 298 对账实测通过**；WR-01 负向（篡改 tgz → exit 2 checksum mismatch）仍绿。sub-block 未新增注册行——活体计数 89 不变，docs-consistency ⑯ 实跑绿（89 == 89）。

**回归扫描结论（零回归）：** 4 个 fix commit 的 `git show --stat` 确认各只碰了自己声称的文件（on-crash-chain / build-docs-rotation / BUILD.md / build-smoke），无附带改动；工作树仅剩未跟踪的 `10-REVIEW-FIX.md`。BUILD.md 新增两行 `npm view @opengsd/gsd-core@…` 不产生 `dsh-gsd@` 捕获（docs-consistency ③ 绿）、不增加「预期 <数字>」或「N/N」形态位点（⑯ 的恰 1 处断言绿）、不含 `1.23.0`（rotation ① 绿）；on-crash-chain 与 build-smoke 的 pins.json 读取口径一致（`matrix.gsd[0]` = 1.24.0，与 `build-smoke.test.mjs:27` 同源）。

**实测矩阵（本轮全部实跑，0 修改）：**
- 命令 1：`node --test --test-concurrency=1 tests/on-crash-chain.test.mjs tests/build-docs-rotation.test.mjs tests/build-smoke.test.mjs tests/docs-consistency.test.mjs` → **30/30 pass / 0 fail / 0 skip**（含真实构建 5.4s；on-crash-chain ① 在 1.24.0 树上实断言非 skip）。
- 命令 2：`node build/lib/check-pins.mjs --offline` → `pins: all consistent (line dsh022)`，**exit 0**。
- 补充实跑（scope 内其余测试文件）：`tests/version.test.mjs tests/notices-consistency.test.mjs tests/upgrade-surface.test.mjs` → **8/8 pass / 0 fail**（含暖缓存 tgz 双哈希逐字节命中）。
- 与全量基线（89 registered / 80 pass / 0 fail / 9 env skip）无冲突：本轮改动的 4 文件未增删注册行，其余 8 个在 scope 内的测试文件实跑全绿；docs-consistency ⑯ 对 `tests/*.test.mjs` 全量 glob 完成 89 == 89 活体计数自校验。

**说明（环境限制）：** 本环境不存在 `~/.claude/gsd-core/references/`（necessity-review.md / cicd-review-patterns.md 均不在），因此 omit `necessity:` 计数；CI/CD 检查按标准清单执行（compat-matrix.yml 已核对：pinned actions、job 级 timeout-minutes 30、fail-fast: false、steps 级条件门，无新问题）。工作目录无 `CLAUDE.md` 与 `.claude/skills`/`.agents/skills`。

All reviewed files meet quality standards. No issues found.

---

_Reviewed: 2026-12-02T18:10:00Z_
_Reviewer: gsd-code-reviewer (agent-19, RE-REVIEW after fixer iteration 1)_
_Depth: standard_
