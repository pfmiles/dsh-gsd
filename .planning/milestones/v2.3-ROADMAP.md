# Roadmap: dsh-gsd

## Overview

v1.0 已发布（2026-11-27）：`dsh plugin --profile <name> add dsh-gsd` 一条命令把 GSD Core 装进 DSH 任一 profile，npm `dsh-gsd@1.20.1-1.dsh022` 为首发版本。

**v2.0 上下文预算已发布（2026-11-27 → 2026-12-01）**：基线抬到 DSH `0.2.2-rc.5` + GSD `1.23.0`；插件把 `ctx.tokenMeter` 的真数字经 `read_context_budget` 工具交给 agent（全百分比口径判据），GSD skill 在波界按 50% advisory 腾挪，宿主 ~80% 的 lossy 压缩只作兜底。npm `dsh-gsd@1.23.0-1.dsh022`（`dist-tags.latest`）+ GitHub Release + dshmarket PR #20286（2026-12-01 已合并）。

**v2.1 FileChanged 补齐与 GSD 1.24.0 追齐（2026-12-02 → 2026-12-03，已发布 2026-12-03/04）**：引擎追齐 `1.24.0`（升级不变式守恒）+ PostToolUse `write|edit` 通道的 `FileChanged` 等效（`config.json` 热重载摘要）全部落地并验证（verifier 25/25 + 13/13 + 16/16，code review 三轮收敛 clean，全量 99 registered / 0 fail）；发布面完成——npm `dsh-gsd@1.24.0-1.dsh022` latest 上线、GitHub Release 双语 notes、dshmarket v2.1 新 PR（旧版本不 deprecate：用户裁定）；发布史见 [MILESTONES.md](MILESTONES.md)。

**v2.2 GSD 1.25.0 追齐与版本串简化（2026-12-14 → 2026-12-15，已发布 2026-12-15）**：引擎追齐 `@opengsd/gsd-core@1.25.0`（skills 72→73，差异清点 31 行 tier 定级 + canonical 双哈希 + 三档取证 gates A/B/C），对外版本串简化为 `<gsd-ver>-<rev>`（`1.25.0-1` = 新方案首版；parseVersion 单解析器双形态 + validateVersion 分轴 + `pins.currentLine` 行解耦），发布与收尾 PUB-01..03 全绿——npm `dsh-gsd@1.25.0-1` latest（2026-12-15）+ GitHub Release `/releases/tag/1.25.0-1`（--target CI_GREEN_SHA 8653db7、双语 notes）；旧版本不 deprecate、dshmarket 无 PR（版本无关裁定）。Phases 13–15；完整阶段记录见 [milestones/v2.2-ROADMAP.md](milestones/v2.2-ROADMAP.md)，需求归档见 [milestones/v2.2-REQUIREMENTS.md](milestones/v2.2-REQUIREMENTS.md)，发布史与 Closeout 见 [MILESTONES.md](MILESTONES.md)。

## Milestones

- ✅ **v1.0 首发** — Phases 1–5（shipped 2026-11-27）· 完整阶段记录见 [milestones/v1.0-ROADMAP.md](milestones/v1.0-ROADMAP.md)，需求归档见 [milestones/v1.0-REQUIREMENTS.md](milestones/v1.0-REQUIREMENTS.md)，成败与缺口见 [MILESTONES.md](MILESTONES.md)
- ✅ **v2.0 上下文预算** — Phases 6–9（shipped 2026-12-01）· 完整阶段记录见 [milestones/v2.0-ROADMAP.md](milestones/v2.0-ROADMAP.md)，需求归档见 [milestones/v2.0-REQUIREMENTS.md](milestones/v2.0-REQUIREMENTS.md)，成败与缺口见 [MILESTONES.md](MILESTONES.md)
- ✅ **v2.1 FileChanged 补齐与 GSD 1.24.0 追齐** — Phases 10–12（shipped 2026-12-03/04）· 完整阶段记录见 [milestones/v2.1-ROADMAP.md](milestones/v2.1-ROADMAP.md)，需求归档见 [milestones/v2.1-REQUIREMENTS.md](milestones/v2.1-REQUIREMENTS.md)，成败与缺口见 [MILESTONES.md](MILESTONES.md)
- ✅ **v2.2 GSD 1.25.0 追齐与版本串简化** — Phases 13–15（shipped 2026-12-15，发布版本 `1.25.0-1`）· 完整阶段记录见 [milestones/v2.2-ROADMAP.md](milestones/v2.2-ROADMAP.md)，需求归档见 [milestones/v2.2-REQUIREMENTS.md](milestones/v2.2-REQUIREMENTS.md)，成败与缺口见 [MILESTONES.md](MILESTONES.md)
- 🔵 **v2.3 GSD 1.26.0 追平** — Phases 16–17（进行中，2026-12-27 启动，无人值守轮 N=14）· 目标发布版本 `1.26.0-1`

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
<summary>✅ v2.1 FileChanged 补齐与 GSD 1.24.0 追齐（Phases 10–12）— SHIPPED 2026-12-03（npm 1.24.0-1.dsh022 + GitHub Release 双语 notes）</summary>

- [x] Phase 10: GSD 1.24.0 追齐 — `UPG-01, UPG-02, UPG-03, UPG-04` (4/4 plans) — completed 2026-12-03
- [x] Phase 11: FileChanged 等效补齐 — `CFG-01, CFG-02, CFG-03, CFG-04, CFG-05` (3/3 plans) — completed 2026-12-03
- [x] Phase 12: 发布与验证 (Release & UAT) — `PUB-01, PUB-02, PUB-03` (3/3 plans) — completed 2026-12-03（发布面 defer 至用户清单）

</details>

<details>
<summary>✅ v2.2 GSD 1.25.0 追齐与版本串简化（Phases 13–15）— SHIPPED 2026-12-15（npm 1.25.0-1 latest + GitHub Release 双语 notes）</summary>

- [x] Phase 13: GSD 1.25.0 追齐 — `UPG-01, UPG-02, UPG-03` (3/3 plans) — completed 2026-12-14
- [x] Phase 14: 版本串简化 — `VER-01, VER-02, VER-03, VER-04` (3/3 plans) — completed 2026-12-14
- [x] Phase 15: 发布与收尾 (Release & Close-out) — `PUB-01, PUB-02, PUB-03` (3/3 plans) — completed 2026-12-15

</details>

<details open>
<summary>🔵 v2.3 GSD 1.26.0 追平（Phases 16–17）— 进行中（2026-12-27 启动）</summary>

- [x] Phase 16: GSD 1.26.0 追齐 — `UPG-01, UPG-02, UPG-03` (completed 2026-12-27)
- [x] Phase 17: 发布与收尾 (Release & Close-out) — `PUB-01, PUB-02, PUB-03` (completed 2026-12-27)

</details>

## Progress

| Milestone | Phase | Plans Complete | Status | Completed |
|---|---|---|---|---|
| v1.0 | 1–5 | 18/18 | complete | 2026-11-26 |
| v2.0 | 6–9 | 18/18 | complete | 2026-12-01 |
| v2.1 | 10 | 4/4 | complete | 2026-12-03 |
| v2.1 | 11 | 3/3 | complete | 2026-12-03 |
| v2.1 | 12 | 3/3 | complete | 2026-12-03 |
| v2.2 | 13 | 3/3 | complete | 2026-12-14 |
| v2.2 | 14 | 3/3 | complete | 2026-12-14 |
| v2.2 | 15 | 3/3 | complete | 2026-12-15 |
| v2.3 | 16 | 3/3 | Complete - in-progress | 2026-12-27 |
