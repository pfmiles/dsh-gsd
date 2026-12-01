# Roadmap: dsh-gsd

## Overview

v1.0 已发布（2026-11-27）：`dsh plugin --profile <name> add dsh-gsd` 一条命令把 GSD Core 装进 DSH 任一 profile，npm `dsh-gsd@1.20.1-1.dsh022` 为首发版本。

**v2.0 上下文预算已发布（2026-11-27 → 2026-12-01）**：基线抬到 DSH `0.2.2-rc.5` + GSD `1.23.0`；插件把 `ctx.tokenMeter` 的真数字经 `read_context_budget` 工具交给 agent（全百分比口径判据），GSD skill 在波界按 50% advisory 腾挪，宿主 ~80% 的 lossy 压缩只作兜底。npm `dsh-gsd@1.23.0-1.dsh022`（`dist-tags.latest`）+ GitHub Release + dshmarket PR #20286（待人类合并）。

## Milestones

- ✅ **v1.0 首发** — Phases 1–5（shipped 2026-11-27）· 完整阶段记录见 [milestones/v1.0-ROADMAP.md](milestones/v1.0-ROADMAP.md)，需求归档见 [milestones/v1.0-REQUIREMENTS.md](milestones/v1.0-REQUIREMENTS.md)，成败与缺口见 [MILESTONES.md](MILESTONES.md)
- ✅ **v2.0 上下文预算** — Phases 6–9（shipped 2026-12-01）· 完整阶段记录见 [milestones/v2.0-ROADMAP.md](milestones/v2.0-ROADMAP.md)，需求归档见 [milestones/v2.0-REQUIREMENTS.md](milestones/v2.0-REQUIREMENTS.md)，成败与缺口见 [MILESTONES.md](MILESTONES.md)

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

