# Roadmap: dsh-gsd

## Overview

v1.0 已发布（2026-11-27）：`dsh plugin --profile <name> add dsh-gsd` 一条命令把 GSD Core 装进 DSH 任一 profile，npm `dsh-gsd@1.20.1-1.dsh022` 为首发版本。

**v2.0 上下文预算**（进行中）：把基线抬到 DSH `0.2.2-rc.5` + GSD `1.23.0`，并让插件第一次能精确感知 DSH 会话的上下文占用——`ctx.tokenMeter` 的真数字经 `read_context_budget` 工具交给 agent，GSD skill 在波界按 50% 主动腾挪，宿主 ~80% 的 lossy 压缩只作兜底。

## Milestones

- ✅ **v1.0 首发** — Phases 1–5（shipped 2026-11-27）· 完整阶段记录见 [milestones/v1.0-ROADMAP.md](milestones/v1.0-ROADMAP.md)，需求归档见 [milestones/v1.0-REQUIREMENTS.md](milestones/v1.0-REQUIREMENTS.md)，成败与缺口见 [MILESTONES.md](MILESTONES.md)
- 🚧 **v2.0 上下文预算** — Phases 6–9（2026-11-27 起）· 需求见 [REQUIREMENTS.md](REQUIREMENTS.md)

## Phases

<details>
<summary>✅ v1.0 首发（Phases 1–5）— SHIPPED 2026-11-27</summary>

- [x] Phase 1: 生产化构建（build.mjs 换源 + 引擎独立可用）(3/3 plans) — completed 2026-11-11
- [x] Phase 2: 版本与兼容矩阵 (3/3 plans) — completed 2026-11-12
- [x] Phase 3: 发布（GitHub + npm + dshmarket）(3/3 plans) — completed 2026-11-12
- [x] Phase 4: 迁移与并存 (5/5 plans) — completed 2026-11-15
- [x] Phase 5: 端到端 UAT 与 1.0 收官 (4/4 plans) — completed 2026-11-26

</details>

### 🚧 v2.0 上下文预算（Phases 6–9）

- [x] **Phase 6: GSD 1.23.0 基线迁移** — `BASE-01, BASE-02` (completed 2026-11-28)
  - Goal: 把包内引擎从 1.20.1 换到 1.23.0，版本/pins/文档/单测全链同步，构建三档与 gates 全绿。
  - Success criteria:
    1. `node build.mjs`（默认 1.23.0）exit 0，`gates: all passed (A/B/C)`，注入 72 份 adapter（技能数不变）
    2. `THIRD-PARTY-NOTICES.md` 新增 1.23.0 行（`dist.shasum` / `dist.integrity` 与 registry 一致），`GSD_TARBALL` 离线档校验通过
    3. `pins.json` / `package.json` / README / CHANGELOG 版本对齐，`check-pins --offline` 与全量测试（52+）全绿
    4. 重装到 gsdtest 后 `row-probe` 两行可加载、引擎 `runtime-identity` 报 1.23.0

- [ ] **Phase 7: 上下文读数工具** — `CTX-01, CTX-02, CTX-03, VER-01`
  - Goal: 交付 `read_context_budget` 工具：会话作用域取 session，读 `ctx.tokenMeter`，输出 `usedPct` / `level` / 窗口与预测值，服务缺失时优雅降级。
  - Success criteria:
    1. 工具出现在会话工具表（`--dump-config` 有对应 row，运行时工具列表可见），入参 schema 可被模型正确调用
    2. 返回 `{ available, pressureTokens, projectedTokens, contextWindow, usedPct, level, source }`，`usedPct` 与窗口比值一致（±0.1）
    3. 同一会话连续调用读数单调不减（除压缩点外）；不同会话互不串值
    4. `tokenMeter` 不可用时返回 `{ available:false, reason }` 而非抛错；纯函数单测覆盖四档边界与降级

- [ ] **Phase 8: skill 接线与分层文档** — `CTX-04, CTX-05, CTX-06`
  - Goal: 让 GSD skill 在波界/阶段门主动调用该工具并按 50/65/75 三级 advisory；把「skill 主动 50% / harness 兜底 80%」写进文档与 `/gsd-health`。
  - Success criteria:
    1. `gsd-execute-phase` / `gsd-progress` 的检查点文案包含工具调用与三级处置（只告知、不硬拦）
    2. README 双语 + skill 文案成文双层分工，工具输出可读出 `compactionRatio`
    3. `/gsd-health` 输出 context 自检段（工具注册 / tokenMeter 可用 / 当前读数或 unavailable）

- [ ] **Phase 9: 真实验证与发布** — `VER-02, VER-03`
  - Goal: 在 3091 验证实例上做真实会话 UAT 并出 `1.23.0-1.dsh022` 发布候选（rev 按 `(gsd-ver, 行)` 计数——`BUILD.md` § 版本方案 ⑤；1.23.0 首发即 rev 1，见 `phases/06-gsd-1-23-0/06-CONTEXT.md` D-06）。
  - Success criteria:
    1. 真实会话调用读数与宿主同源（同 session / 同 `contextWindow`），灌入大内容跨过 50% 后 skill 在下一检查点给出腾挪 advisory
    2. 回归门全绿：测试、4 格矩阵、72 skills、hooks 两行、`row-probe`、`check-pins`
    3. 版本、CHANGELOG、README、pins 同步到发布候选并提交

## Phase Details

### Phase 6: GSD 1.23.0 基线迁移

**Goal**: 把包内引擎从 `@opengsd/gsd-core@1.20.1` 换到 `1.23.0`，版本串 / pins / 桥接 pin / 文档 / 单测 / CI 矩阵全链同步，三种取件档与 gates A/B/C 全绿。
**Depends on**: Nothing（v2.0 起点）
**Requirements**: BASE-01, BASE-02
**Success Criteria** (what must be TRUE):
  1. `node build.mjs`（默认 1.23.0）exit 0，`gates: all passed (A/B/C)`，注入 72 份 adapter（技能数不变）
  2. `THIRD-PARTY-NOTICES.md` 新增 1.23.0 行（`dist.shasum` / `dist.integrity` 与 registry 一致），`GSD_TARBALL` 离线档校验通过
  3. `pins.json` / `package.json` / README / CHANGELOG 版本对齐，`check-pins --offline` 与全量测试（52+）全绿
  4. 重装到 gsdtest 后 `row-probe` 两行可加载、引擎 `runtime-identity` 报 1.23.0

**Plans**: 4/4 plans complete

Plans:
**Wave 1**
- [x] 06-01: 只读事实册 `06-AUDIT.md`（12 子项落位 + 缺口清单 + 承保边界，零构建）

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 06-02: D-07 两处文本（workflow 注释 + `BUILD.md:201` 整行改写）→ ① ② ④ 三档取件证据

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 06-03: 全量 58 条套件 → 重装 gsdtest + `row-probe`/identity → `06-SUMMARY.md` 定稿

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 06-04: 干净 verifier 逐条 ID 判定 `06-VERIFICATION.md` → 回填 `06-VALIDATION.md` 映射

### Phase 7: 上下文读数工具

**Goal**: 交付 `read_context_budget` 工具：session 只从工具回调的 `exec.agent.session` 取，读 `ctx.tokenMeter.contextPressure` 与会话投影，输出 `usedPct` / `level` / 窗口与预测值，服务缺失时优雅降级。
**Depends on**: Phase 6
**Requirements**: CTX-01, CTX-02, CTX-03, VER-01
**Success Criteria** (what must be TRUE):
  1. 工具出现在会话工具表（`--dump-config` 有对应 row，运行时工具列表可见），入参 schema 可被模型正确调用
  2. 返回 `{ available, pressureTokens, projectedTokens, contextWindow, usedPct, level, source }`，`usedPct` 与窗口比值一致（±0.1）
  3. 同一会话连续调用读数单调不减（除压缩点外）；不同会话互不串值
  4. `tokenMeter` 不可用时返回 `{ available:false, reason }` 而非抛错；纯函数单测覆盖四档边界与降级

**Plans**: 0 plans

### Phase 8: skill 接线与分层文档

**Goal**: 让 GSD skill 在波界/阶段门主动调用该工具并按 50/65/75 三级 advisory；把「skill 主动 50% / harness 兜底 80%」写进文档与 `/gsd-health`。
**Depends on**: Phase 7
**Requirements**: CTX-04, CTX-05, CTX-06
**Success Criteria** (what must be TRUE):
  1. `gsd-execute-phase` / `gsd-progress` 的检查点文案包含工具调用与三级处置（只告知、不硬拦）
  2. README 双语 + skill 文案成文双层分工，工具输出可读出 `compactionRatio`
  3. `/gsd-health` 输出 context 自检段（工具注册 / tokenMeter 可用 / 当前读数或 unavailable）

**Plans**: 0 plans

### Phase 9: 真实验证与发布

**Goal**: 在 3091 验证实例上做真实会话 UAT 并出 `1.23.0-1.dsh022` 发布候选（rev 按 `(gsd-ver, 行)` 计数——`BUILD.md` § 版本方案 ⑤；1.23.0 首发即 rev 1，见 `phases/06-gsd-1-23-0/06-CONTEXT.md` D-06）。
**Depends on**: Phase 6, Phase 7, Phase 8
**Requirements**: VER-02, VER-03
**Success Criteria** (what must be TRUE):
  1. 真实会话调用读数与宿主同源（同 session / 同 `contextWindow`），灌入大内容跨过 50% 后 skill 在下一检查点给出腾挪 advisory
  2. 回归门全绿：测试、4 格矩阵、72 skills、hooks 两行、`row-probe`、`check-pins`
  3. 版本、CHANGELOG、README、pins 同步到发布候选并提交

**Plans**: 0 plans
