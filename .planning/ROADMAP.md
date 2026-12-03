# Roadmap: dsh-gsd

## Overview

v1.0 已发布（2026-11-27）：`dsh plugin --profile <name> add dsh-gsd` 一条命令把 GSD Core 装进 DSH 任一 profile，npm `dsh-gsd@1.20.1-1.dsh022` 为首发版本。

**v2.0 上下文预算已发布（2026-11-27 → 2026-12-01）**：基线抬到 DSH `0.2.2-rc.5` + GSD `1.23.0`；插件把 `ctx.tokenMeter` 的真数字经 `read_context_budget` 工具交给 agent（全百分比口径判据），GSD skill 在波界按 50% advisory 腾挪，宿主 ~80% 的 lossy 压缩只作兜底。npm `dsh-gsd@1.23.0-1.dsh022`（`dist-tags.latest`）+ GitHub Release + dshmarket PR #20286（2026-12-01 已合并）。

**v2.1 FileChanged 补齐与 GSD 1.24.0 追齐（2026-12-02 → 2026-12-03，READY-TO-SHIP）**：引擎追齐 `1.24.0`（升级不变式守恒）+ PostToolUse `write|edit` 通道的 `FileChanged` 等效（`config.json` 热重载摘要）全部落地并验证（verifier 25/25 + 13/13 + 16/16，code review 三轮收敛 clean，全量 99 registered / 0 fail）；发布候选 `1.24.0-1.dsh022` 字节自证完成，发布面三件待用户按本机执行清单 /Users/yue.weny/frontWorkspace/gsd-on-dsh/RELEASE-1.24.0-1.dsh022.md （本地执行清单，已移出仓库） 执行。

## Milestones

- ✅ **v1.0 首发** — Phases 1–5（shipped 2026-11-27）· 完整阶段记录见 [milestones/v1.0-ROADMAP.md](milestones/v1.0-ROADMAP.md)，需求归档见 [milestones/v1.0-REQUIREMENTS.md](milestones/v1.0-REQUIREMENTS.md)，成败与缺口见 [MILESTONES.md](MILESTONES.md)
- ✅ **v2.0 上下文预算** — Phases 6–9（shipped 2026-12-01）· 完整阶段记录见 [milestones/v2.0-ROADMAP.md](milestones/v2.0-ROADMAP.md)，需求归档见 [milestones/v2.0-REQUIREMENTS.md](milestones/v2.0-REQUIREMENTS.md)，成败与缺口见 [MILESTONES.md](MILESTONES.md)
- 📦 **v2.1 FileChanged 补齐与 GSD 1.24.0 追齐** — Phases 10–12（READY-TO-SHIP 2026-12-03；发布面三件待用户执行）· 完整阶段记录见 [milestones/v2.1-ROADMAP.md](milestones/v2.1-ROADMAP.md)，需求归档见 [milestones/v2.1-REQUIREMENTS.md](milestones/v2.1-REQUIREMENTS.md)，成败与缺口见 [MILESTONES.md](MILESTONES.md)

## Phases

<details>
<summary>✅ v1.0 首发（Phases 1–5）— SHIPPED 2026-11-27</summary>

- [x] Phase 1: 生产化构建（build.mjs 换源 + 引擎独立可用）(3/3 plans) — completed 2026-11-11
- [x] Phase 2: 版本与兼容矩阵 (3/3 plans) — completed 2026-11-12
- [x] Phase 3: 发布（GitHub + npm + dshmarket）(3/3 plans) — completed 2026-11-12
- [x] Phase 4: 迁移与并存 (5/5 plans) — completed 2026-11-15
- [x] Phase 5: 端到端 UAT 与 1.0 收官 (4/4 plans) — completed 2026-11-26

</details>

<details>
<summary>✅ v2.0 上下文预算（Phases 6–9）— SHIPPED 2026-12-01</summary>

- [x] Phase 6: GSD 1.23.0 基线迁移 — `BASE-01, BASE-02` (4/4 plans) — completed 2026-11-28
- [x] Phase 7: 上下文读数工具 — `CTX-01..03, VER-01` (3/3 plans) — completed 2026-11-29
- [x] Phase 8: skill 接线与分层文档 — `CTX-04..06` (3/3 plans) — completed 2026-11-30
- [x] Phase 8.1: 桥接层兼容自持 — `PKG-01..03` (4/4 plans + gap-closure) — completed 2026-11-30
- [x] Phase 9: 真实验证与发布 — `VER-02, VER-03` (4/4 plans) — completed 2026-12-01

</details>

<details>
<summary>📦 v2.1 FileChanged 补齐与 GSD 1.24.0 追齐（Phases 10–12）— READY-TO-SHIP 2026-12-03（发布面三件待用户执行）</summary>

- [x] Phase 10: GSD 1.24.0 追齐 — `UPG-01, UPG-02, UPG-03, UPG-04` (4/4 plans) — completed 2026-12-03
- [x] Phase 11: FileChanged 等效补齐 — `CFG-01, CFG-02, CFG-03, CFG-04, CFG-05` (3/3 plans) — completed 2026-12-03
- [x] Phase 12: 发布与验证 (Release & UAT) — `PUB-01, PUB-02, PUB-03` (3/3 plans) — completed 2026-12-03（发布面 defer 至用户清单）

</details>
## Progress

| Milestone | Phase | Plans Complete | Status | Completed |
|---|---|---|---|---|
| v1.0 | 1–5 | 18/18 | complete | 2026-11-26 |
| v2.0 | 6–9 | 18/18 | complete | 2026-12-01 |
| v2.1 | 10 | 4/4 | complete | 2026-12-03 |
| v2.1 | 11 | 3/3 | complete | 2026-12-03 |
| v2.1 | 12 | 3/3 | complete | 2026-12-03 |
