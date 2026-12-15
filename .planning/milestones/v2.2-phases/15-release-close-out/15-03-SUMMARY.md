---
phase: 15-release-close-out
plan: 03
subsystem: release
tags: [release, changelog, status-flip, milestone-tag]
requires: []
provides: [状态翻转已发布, 仓库外发布清单, milestone-2.2 口径]
affects: [CHANGELOG.md, .planning/PROJECT.md, .planning/MILESTONES.md]
key-files:
  modified: [CHANGELOG.md, .planning/PROJECT.md, .planning/MILESTONES.md]
  created: [.planning/phases/15-release-close-out/15-03-SUMMARY.md, /Users/wenyue/frontWorkspace/gsd-on-dsh/RELEASE-1.25.0-1.md]
requirements-completed: [PUB-03]
duration: 2h
completed: 2026-12-15
coverage:
  - name: 状态翻转与归档口径
    verification: {kind: test-suite, ref: "tests/docs-consistency.test.mjs + 行级 grep 守锚 + 终态全量 102/95/0/7", status: pass}
    human_judgment: false
---

# Phase 15 Plan 03: 状态翻转与归档 Summary
**发布面（2026-12-15 npm `dsh-gsd@1.25.0-1` latest）与文档状态面钉成一致：CHANGELOG 旋日+Fixed、PROJECT/MILESTONES 翻「已发布」、ROADMAP 只核零触碰、playbook VER-04 核对通过、仓库外清单落盘、milestone-2.2 本地注解 tag。**

## 一、CHANGELOG 日期判决（lead 补丁裁定超越 plan 字面）
- 发布日 = 2026-12-15 = 今天（lead 读回核验；15-02 停在 PREPUBLISH-HANDOFF、其 SUMMARY 尚未落 ⇒ plan gate 的 15-02-SUMMARY 取值面以 lead 权威替代，记偏差）。plan 字面「同 12-14 零改」不成立 → 单行旋 `## [1.25.0-1] - 2026-12-14` → `- 2026-12-15`；并补 `### Fixed` bullet（lead 裁定 2，Changed 段后，恰 1 行）：compat-matrix 1.24.0 回归格 gate C 计数红灯修复（15-01 CI 修复片）：`GATE_C_EXPECT_SKILLS` env 注入，默认 73 = 当前轴、回归档 72；七格 CI 全绿（run 49315598497）。
- diff = 恰 2 hunk（日期 1 删 1 增 + Fixed 2 行）；[Unreleased] 头与全部历史条目零触碰；docs-consistency 复跑 exit 0（⑧ 日期 regex + pkg.version 等值 + 六类小节闭集全绿，13-doc-consistency.log）。

## 二、PROJECT / MILESTONES diff 摘要
- PROJECT 六处：What This Is 增 v2.2 已发布句（npm 1.25.0-1 latest、Release 按「由 lead 随后建立」口径写、零「Release 已存在」断言）；Status 句「进行中（」→「已发布 2026-12-15（」+ 尾句 →「**Phase 15 已发布 2026-12-15 → v2.2 全链收官**…」；PUB Target 行 → ~~划销~~ ✅ Phase 15 已完成；Active 区 PUB 行删除、语义迁 Validated（Active 引注同步并入 PUB）；Validated 增 `- ✓ **PUB-01..03 — Phase 15（v2.2）**` 行；当前版本行 → `dsh-gsd@1.25.0-1`（已发布 npm latest 2026-12-15）→ **v2.2 已发布**；footer 前置 `*Last updated: 2026-12-15 after Phase 15 — …`（旧句降历史注记）。机器面（13-flip-gates.log）：version-tokens=6、published=9、phase15-published=1、old-sentence=0、in-progress=0 → PASS。
- MILESTONES 顶部新 v2.2 段（倒序惯例，v2.1 等历史行零触碰）：`## v2.2 GSD 1.25.0 追齐与版本串简化 (Shipped: 2026-12-15)` + `**Status:** 已发布 2026-12-15`（Phases 13–15、CI_GREEN_SHA=8653db7feb320d7aacb9a3b92d4ac54dd53d0a9a、run 49315598497、npm latest=1.25.0-1、不 deprecate、dshmarket 无 PR、Release 由 lead 随后建立）+ `### Closeout` 占位指向里程碑归档。机器面：first-section ✓、已发布=5、milestone-2.2 / Closeout / 不 deprecate 各在场。

## 三、ROADMAP 只核 + playbook 核对实数
- ROADMAP / STATE / REQUIREMENTS porcelain 全空（progress 勾齐归引擎 transition——lead 侧；本波零 transition 零写入）。playbook 零差分；`<gsd-ver>-<rev>` 新文法 token 在场（:36）、「自 1.25.0-1 起」句在场、`1.24.0-1.dsh022` 全文零出现（旧形态仅 `.dsh<line>` 史述，13-readonly-gates.log）→ VER-04 收口面守恒。

## 四、清单落点（FL-03 = 仓库外 /Users/wenyue/frontWorkspace/gsd-on-dsh/RELEASE-1.25.0-1.md）
- 已执行事后手账（v2.1 同款 10 步表单）：① 完成（CI 得触发）② run 49315598497 全绿 + CI_GREEN_SHA 在册 ③ publish 12-15 完成（sha1=e11505c0…、integrity=sha512-e6k2r69… 全长、fileCount=1002、承办=凭据持有者 OTP、lead 核验）④ latest=1.25.0-1 / versions 5 ⑤ 三腿 lead 核（tgz sha1==dist.shasum、leg2==leg3 1002 逐字节）⑥ 跳过（裁定）⑦ Release 待 lead 建（gh 命令字面在册）⑧ 无 PR ⑨ 翻转本波完成 ⑩ tag 本波本地建、推归 lead。仓内 docs/ 零新文件（repo-release-files=0，13-checklist-gate.log）。

## 五、里程碑 tag 口径（字面在册）
- 计划口径 verbatim：`git tag -a milestone-2.2 -m "Milestone v2.2: GSD 1.25.0 追齐与版本串简化"`；推送 = HTTPS + `git -c credential.helper= -c credential.helper='!gh auth git-credential'` push https://github.com/pfmiles/dsh-gsd.git refs/tags/milestone-2.2（annotated `-a`、同名 tag 先人工确认不静默覆盖；v2.1 先例）。
- lead 补丁裁定改消息字面 → 本波按 lead 字面**本地**建 annotated tag（指向最后提交的 HEAD，不 push、push 归 lead）：`git tag -a milestone-2.2 -m "milestone v2.2 shipped: GSD 1.25.0 追齐 + 版本串简化, published 1.25.0-1 (2026-12-15)"`。

## 六、终态复数（13-final-* 证据，13-* 前缀沿用）
- 全量 `node --test --test-concurrency=1 tests/*.test.mjs` exit 0：tests 102 / pass 95 / fail 0 / skipped 7（7 条全 DSH_UAT_LIVE 未设 live 档，skip 不记 pass）。`node build/lib/check-pins.mjs --offline` exit 0：`pins: all consistent (line dsh022)`。registry 现场读回与 lead 记账逐字符一致（13-registry-readback.log）。

## 七、extinction 面断言 + 偏差（出场 gate 全报）
- 出场 gate ⑩ 项：①dated-head=1/2026-12-15 ②head==publish（权威=lead）③docs-consistency 0 ④changelog-scope：dated-lines=2、content-lines=5（lead-patch 形态）⑤project-flip ⑥milestones-flip ⑦readonly-faces 4 文件零差 ⑧checklist 仓库外 ⑨tag-caliber 双字面 ⑩终态 102/95/0/7 + check-pins 0 —— 全 PASS。
- 偏差：1) plan Task1 gate 取 15-02-SUMMARY 而文件未落 ⇒ 以 lead 权威发布日 2026-12-15 替代。2) lead 补丁（旋日+Fixed）使 CHANGELOG diff ≠ plan gate 的 0|2 分支（该 gate 还把 ---/+++ 头计数在内、与自身「1 删 1 增=R2」注释自矛盾）⇒ 修正机械计数现报 content-lines=5、dated-lines=2，内容面零放宽。3) gate 字面 `cut -d' ' -f3` 取日期实为 `-` ⇒ 改 awk $4（机械修复，判据不变）。4) tag 消息用 lead 裁定字面替代 plan 字面（两字面并录 §五）。5) PROJECT Active 区引注行随 PUB 行迁移同步并入（plan 只写删行；引注是同一句子后半，并入维持叙事一致）。

## Self-Check: PASSED
