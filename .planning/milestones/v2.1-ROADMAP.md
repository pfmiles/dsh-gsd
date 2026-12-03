# Roadmap: dsh-gsd

## Overview

v1.0 已发布（2026-11-27）：`dsh plugin --profile <name> add dsh-gsd` 一条命令把 GSD Core 装进 DSH 任一 profile，npm `dsh-gsd@1.20.1-1.dsh022` 为首发版本。

**v2.0 上下文预算已发布（2026-11-27 → 2026-12-01）**：基线抬到 DSH `0.2.2-rc.5` + GSD `1.23.0`；插件把 `ctx.tokenMeter` 的真数字经 `read_context_budget` 工具交给 agent（全百分比口径判据），GSD skill 在波界按 50% advisory 腾挪，宿主 ~80% 的 lossy 压缩只作兜底。npm `dsh-gsd@1.23.0-1.dsh022`（`dist-tags.latest`）+ GitHub Release + dshmarket PR #20286（待人类合并）。

**v2.1 FileChanged 补齐与 GSD 1.24.0 追齐（2026-12-02 起，进行中）**：引擎追齐 `1.24.0`（升级不变式守恒），并用 PostToolUse `write|edit` 通道补上 Claude Code 特有 `FileChanged` 事件的 DSH 等效（`config.json` 热重载摘要），最后发布 `1.24.0-1.dsh022`。

## Milestones

- ✅ **v1.0 首发** — Phases 1–5（shipped 2026-11-27）· 完整阶段记录见 [milestones/v1.0-ROADMAP.md](milestones/v1.0-ROADMAP.md)，需求归档见 [milestones/v1.0-REQUIREMENTS.md](milestones/v1.0-REQUIREMENTS.md)，成败与缺口见 [MILESTONES.md](MILESTONES.md)
- ✅ **v2.0 上下文预算** — Phases 6–9（shipped 2026-12-01）· 完整阶段记录见 [milestones/v2.0-ROADMAP.md](milestones/v2.0-ROADMAP.md)，需求归档见 [milestones/v2.0-REQUIREMENTS.md](milestones/v2.0-REQUIREMENTS.md)，成败与缺口见 [MILESTONES.md](MILESTONES.md)
- 🚧 **v2.1 FileChanged 补齐与 GSD 1.24.0 追齐** — Phases 10–12（2026-12-02 起）· 需求见 [REQUIREMENTS.md](REQUIREMENTS.md)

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

## 🚧 v2.1 FileChanged 补齐与 GSD 1.24.0 追齐（Phases 10–12）— 进行中

- [x] **Phase 10: GSD 1.24.0 追齐** — `UPG-01, UPG-02, UPG-03, UPG-04` (completed 2026-12-03)
- [x] **Phase 11: FileChanged 等效补齐** — `CFG-01, CFG-02, CFG-03, CFG-04, CFG-05` (completed 2026-12-03)
- [x] **Phase 12: 发布与验证 (Release & UAT)** — `PUB-01, PUB-02, PUB-03` (completed 2026-12-03)

### Phase 10: GSD 1.24.0 追齐

**Requirements:** `UPG-01, UPG-02, UPG-03, UPG-04`

**Goal:** 把包内引擎从 `@opengsd/gsd-core@1.23.0` 换到 `1.24.0`：构建三档取证与 gates 全绿、tracked 面版本全链联动、1.24 差异面桥接行为回归通过，升级不变式（72 skills / 阈值体系 / `read_context_budget`）守恒。

**Depends on:** —（v2.1 起点）

**Success Criteria**:
  1. 三档取件（① `GSD_TARBALL` / ② `.build-cache` / ④ 在线 `npm pack`）各至少一次构建 exit 0，`fetched == staged == 1.24.0`（gate A 双锚：VERSION + runtime-identity），gates A/B/C 全绿；取到字节的双哈希与 `THIRD-PARTY-NOTICES.md` 的 `@opengsd/gsd-core@1.24.0` 行逐字节一致（canonical npmjs 核对后写入）
  2. 5 个变更 hook（`gsd-workflow-guard` / `gsd-agent-isolation-guard` / `gsd-secret-read-guard` / `gsd-context-monitor` / `gsd-read-injection-scanner`）+ 3 个共享 lib 以 1.24 形态通过桥接行为回归（uat-harness / bridge-gate）；`GSD_SECRET_READ_GUARD_ON_CRASH=deny` 在 DSH 的可用性判明并记入差异表
  3. `package.json` / `build/assets/pins.json` / `build.mjs` 默认值 / `tests` 4 处锚点 / README 与 docs 中 `1.23.0-1.dsh022` 字样统一为 `1.24.0-1.dsh022`，`check-pins` 通过
  4. 全量测试 77 registered / fail 0（9 环境 skip 维持）
  5. 升级不变式守恒：72 skills == 72 commands（仅 capture/execute-phase/pause-work/resume-work 4 份内容变化）；`references/context-budget.md` 与 50/65/75 阈值体系零改动；`read_context_budget` 在 1.24 引擎包上可用

### Phase 11: FileChanged 等效补齐

**Requirements:** `CFG-01, CFG-02, CFG-03, CFG-04, CFG-05`

**Goal:** 新增 DSH 方言适配器，使会话内 `write|edit` 命中 `<cwd>/.planning/config.json` 时经 PostToolUse 通道热重载并注入「GSD config reloaded」摘要；17 hooks / 14 触发组不变，失败一律 fail-open 不阻塞会话，通道盲区如实入档。

**Depends on:** Phase 10

**Success Criteria**:
  1. canonical `build/assets/dsh-config-reload.cjs`（构建拷贝进 `hooks/`）：PostToolUse 载荷中仅当 `tool_input.file_path` 解析为 `<cwd>/.planning/config.json` 时输出「GSD config reloaded」摘要（runtime / mode / hooks / workflow / models 行）；其余任何路径零输出
  2. `build/assets/gsd-hooks.json` 的 PostToolUse `write|edit` 行追加第二命令（timeout 5s），产物 `config/gsd-hooks.json` 构建期同步；输出恒为 `hookEventName: "PostToolUse"`（桥按 expectedEventName 消费）；总数 17 hooks / 14 触发组
  3. 失败语义 fail-open：非 JSON / 无输入 / 解析异常 / 不可读一律 exit 0 不阻塞会话；ENOENT →「deleted, falling back to defaults」、坏 JSON →「could not be parsed」；stdin 停滞 8s 保护（测试注入可覆盖）
  4. `tests/hooks-config-reload.test.mjs` 8 用例（目标命中 / 非目标静默 / 跨目录同名校验 / 坏 JSON / ENOENT / envelope 字段 / stdin 停滞 / 异常 exit 0）全绿；docs-consistency 锚点同步；连跑两次构建字节等值（适配器不被构建抹掉）
  5. README 中英两半改为「仅 `PreCompact` 不触发；`FileChanged` 经 PostToolUse `write|edit` 通道等效生效」，盲区（外部编辑器 / bash 直改，宿主无 file-watch 事件）如实成文；`docs/MIGRATION.md` 401/835 两半同步；`docs/dshmarket/README.md` 复核

### Phase 12: 发布与验证 (Release & UAT)

**Requirements:** `PUB-01, PUB-02, PUB-03`

**Goal:** 出 `1.24.0-1.dsh022` 发布候选：发布前本地门全绿后沿 v2.0 先例完成发布面三件与发布字节验证，README / CHANGELOG / PROJECT / MILESTONES 状态句收口。

**Depends on:** Phase 10, Phase 11

**Success Criteria**:
  1. `1.24.0-1.dsh022` 命名过 `check-pins`
  2. 发布前本地门全绿：全量测试 + `build-smoke` + `row-probe` + `plugin-boot` + `pack-contents` + 测试 profile 实装（72 skills 可见、`read_context_budget` 可用、新 hook 载荷 live probe）
  3. 发布面三件沿 v2.0 先例：npm `latest` + `1.23.0-1.dsh022` deprecate、GitHub Release `--target` 发布树、dshmarket 条目/PR
  4. 发布字节验证沿用 v2.0 口径（registry tgz sha1 == dist.shasum 等）
  5. README / CHANGELOG / PROJECT / MILESTONES 状态句更新为 v2.1 已发布

## Progress

| Milestone | Phase | Plans Complete | Status | Completed |
|---|---|---|---|---|
| v2.1 | 10 | 4/4 | complete | 2026-12-03 |
| v2.1 | 11 | 3/3 | complete | 2026-12-03 |
| v2.1 | 12 | 3/3 | complete | 2026-12-03 |
