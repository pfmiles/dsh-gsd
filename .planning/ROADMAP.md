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

- [x] **Phase 7: 上下文读数工具** — `CTX-01, CTX-02, CTX-03, VER-01` (completed 2026-11-29)
  - Goal: 交付 `read_context_budget` 工具：会话作用域取 session，读 `ctx.tokenMeter`，输出 `usedPct` / `level` / 窗口与预测值，服务缺失时优雅降级。
  - Success criteria:
    1. 工具出现在会话工具表（`--dump-config` 有对应 row，运行时工具列表可见），入参 schema 可被模型正确调用
    2. 返回 `{ available, pressureTokens, projectedTokens, contextWindow, usedPct, level, source }`，`usedPct` 与窗口比值一致（±0.1）
    3. 同一会话连续调用读数单调不减（除压缩点外）；不同会话互不串值
    4. `tokenMeter` 不可用时返回 `{ available:false, reason }` 而非抛错；纯函数单测覆盖四档边界与降级

- [x] **Phase 8: skill 接线与分层文档** — `CTX-04, CTX-05, CTX-06` (completed 2026-11-30)
  - Goal: 让 GSD skill 在波界/阶段门主动调用该工具并按 50/65/75 三级 advisory；把「skill 主动 50% / harness 兜底 80%」写进文档与 `/gsd-health`。
  - Success criteria:
    1. `gsd-execute-phase` / `gsd-progress` 的检查点文案包含工具调用与三级处置（只告知、不硬拦）
    2. README 双语 + skill 文案成文双层分工，工具输出可读出 `compactionRatio`
    3. `/gsd-health` 输出 context 自检段（工具注册 / tokenMeter 可用 / 当前读数或 unavailable）

- [x] **Phase 8.1: 桥接层兼容自持** — `PKG-01, PKG-02, PKG-03` (completed 2026-11-30)
  - Goal: 把桥接层的兼容性声明权从上游 `@deepseek-ai/dsh-hooks-claude-code` 的精确 pin 收回到本包，使第三方在任何 dsh 版本上「一条命令装好」，不需要 `allow-version`。
  - Success criteria:
    1. patch 的 hooks 行不再以上游桥接包的名义被评估（行名指向本包导出），放行与否由本包自有 `engines.dsh` 单独决定
    2. `engines.dsh` 为 `"*"` 全量放行（用户裁定 D-01：任何 dsh 版本安装零拦截零豁免；已实测 rc 记入 `pins.json` `tested` 备忘并进矩阵，未实测只备忘不拦）
    3. 一次性 profile 里 `dsh plugin add dsh-gsd` 一次成功、无需豁免，启动日志无 `disabling profile plugin` 行
    4. README 双语给出 dsh ↔ dsh-gsd 对照表，旧版本的 deprecate 消息指向正确版本

- [x] **Phase 9: 真实验证与发布** — `VER-02, VER-03` (completed 2026-12-01)
  - Goal: 在 3091 验证实例上做真实会话 UAT 并出 `1.23.0-1.dsh022` 发布候选（rev 按 `(gsd-ver, 行)` 计数——`BUILD.md` § 版本方案 ⑤；1.23.0 首发即 rev 1，见 `phases/06-gsd-1-23-0/06-CONTEXT.md` D-06）。
  - Success criteria:
    1. [x] 真实会话调用读数与宿主同源（同 session / 同 `contextWindow`），灌入大内容跨过 50% 后 skill 在下一检查点给出腾挪 advisory
    2. [x] 回归门全绿：测试、回归矩阵全格（格数以 Phase 8.1 的 `pins.matrix` 为准）、72 skills、hooks 两行、`row-probe`、`check-pins`
    3. [x] 版本、CHANGELOG、README、pins 同步到发布候选并提交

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

**Plans**: 4/3 plans complete

Plans:
**Wave 1**
- [x] 07-01: `source` 端到端 tracer（execute → `budgetReport` → `OUTPUT_SCHEMA` → `render` → 既有断言）+ D-16 schema 方言门，活体计数 58 → 59

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 07-02: 决策逻辑下移成 host-free `resolveReading`（D-09 + D-08）、`compactionRatio` 运行时读取与 ratio 空间文案（D-13）、七条新用例，活体计数 59 → 66

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 07-03: 一次性 profile 现场取证（SC1/SC2/SC3/SC4 + D-08 + D-13，探针入 `build/lib/`）、`CTX-01` 的 D-07 前向注记、`07-SUMMARY.md` 定稿

### Phase 8: skill 接线与分层文档

**Goal**: 让 GSD skill 在波界/阶段门主动调用该工具并按 50/65/75 三级 advisory；把「skill 主动 50% / harness 兜底 80%」写进文档与 `/gsd-health`。
**Depends on**: Phase 7
**Requirements**: CTX-04, CTX-05, CTX-06
**Success Criteria** (what must be TRUE):
  1. `gsd-execute-phase` / `gsd-progress` 的检查点文案包含工具调用与三级处置（只告知、不硬拦）
  2. README 双语 + skill 文案成文双层分工，工具输出可读出 `compactionRatio`
  3. `/gsd-health` 输出 context 自检段（工具注册 / tokenMeter 可用 / 当前读数或 unavailable）

**Plans**: 4/3 plans complete
- [x] 08-01-PLAN.md
- [x] 08-02-PLAN.md
- [x] 08-03-PLAN.md

### Phase 8.1: 桥接层兼容自持

**Goal**: 把桥接层的兼容性声明权从上游桥接包收回到本包。上游 `@deepseek-ai/dsh-hooks-claude-code` 没有 `engines.dsh`，只有 7 条**精确 pin** 的 `@deepseek-ai/dsh-*` peer；而 DSH 的兼容闸（`evaluatePluginCompatibility`）对「无 `engines.dsh`」的包逐条比对 peer，精确 pin 在任何一个新 rc 下必然不满足。于是每当 dsh rc 前进一步，旧桥接版本就使整个 `dsh plugin add dsh-gsd` 在**安装后扫描**阶段被回滚——报错还指向 hooks 包而非本插件（依据：`2026-11-28` 实测 `dsh-gsd@1.20.1-1.dsh022` + dsh `0.2.2-rc.5`）。本 phase 把 patch 的 hooks 行改为指向**本包自己的导出**，使闸门读到的是本包自有 `engines.dsh`，从而由本包以 `"*"` 全放行 `engines.dsh` + 实测备忘矩阵声明。

**Depends on**: Phase 8
**Requirements**: PKG-01, PKG-02, PKG-03
**Success Criteria** (what must be TRUE):
  1. `cordis.patch.yml` 的 hooks 行指向本包导出（如 `dsh-gsd/bridge`），`bridge.js` re-export 上游插件的 `Config` / `apply` / `inject` / `name`；`npm pack` 产物含该文件，`exports` 与 `files` 同步
  2. 兼容判定改由本包 `engines.dsh` 单独决定：在测量点上 `evaluatePluginCompatibility` 对 patch 行给出的结果是本包 manifest，且该结果在声明范围内为 `undefined`
  3. `engines.dsh` 为 `"*"` 全量放行（用户裁定 D-01：未实测 rc 不再从范围剔除，已实测记入备忘、不实测不拦）；`pins.json` 的 `dshRange` / `matrix` 同步，`check-pins --offline` 与全量测试全绿
  4. 一次性 `mkdtemp` home 的新 profile 里 `dsh plugin add dsh-gsd` 一次成功、无需 `allow-version`，且启动日志无 `disabling profile plugin` 行
  5. README 双语给出 dsh ↔ dsh-gsd 对照表；旧版本在 registry 的 `deprecate` 消息指向正确版本（registry 拒绝时以等价的 npm description + README 指引替代并在 SUMMARY 记明）

**Why here（插在 Phase 9 之前的理由）**:
- 本 phase 改变的是**发布物形态**（patch 行名、`exports`/`files`、`engines.dsh`、矩阵格数），必须进入发布候选；放在 Phase 9 之前，Phase 9 的回归门才能一次验完，且 Phase 9 保持「纯验证者」角色（生产者与判定者分离，与 `06-CONTEXT.md` D-03 同一条轴）。
- 不阻塞旗舰功能：Phase 7 的工具由 `gsd` 行注册，与 hooks 行互不影响；Phase 7 已 research/patterns/validation 三件齐备、可立即规划，本 phase 不插在它前面。
- 与 Phase 8 的 README 改动不冲突：Phase 8 写「双层分工」叙事，本 phase 写「版本对照表」；顺序上让文档 phase 先落，本 phase 再补安装契约，避免同一段重复改写。
- 与 Phase 9 的版本/CHANGELOG/pins 收尾天然衔接：本 phase 产出改动，Phase 9 只做版本号、发布候选与提交。

**Plans**: 4/4 plans complete
- [x] 08.1-04-PLAN.md
**Wave 1**
- [x] 08.1-01-PLAN.md — hooks 行改指本包导出 + `"*"` 声明权收回

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 08.1-02-PLAN.md — pins/矩阵阳性实测备忘化 + 负向 fixture 机制回归

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 08.1-03-PLAN.md — 文档（README/REQUIREMENTS/ROADMAP/CHANGELOG）与 registry 收口

### Phase 9: 真实验证与发布

**Goal**: 在 3091 验证实例上做真实会话 UAT 并出 `1.23.0-1.dsh022` 发布候选（rev 按 `(gsd-ver, 行)` 计数——`BUILD.md` § 版本方案 ⑤；1.23.0 首发即 rev 1，见 `phases/06-gsd-1-23-0/06-CONTEXT.md` D-06）。
**Depends on**: Phase 6, Phase 7, Phase 8, Phase 8.1
**Requirements**: VER-02, VER-03
**Success Criteria** (what must be TRUE):
  1. 真实会话调用读数与宿主同源（同 session / 同 `contextWindow`），灌入大内容跨过 50% 后 skill 在下一检查点给出腾挪 advisory
  2. 回归门全绿：测试、回归矩阵全格（格数以 Phase 8.1 的 `pins.matrix` 为准）、72 skills、hooks 两行、`row-probe`、`check-pins`
  3. 版本、CHANGELOG、README、pins 同步到发布候选并提交

**Plans**: 5/4 plans complete
**Wave 1**
- [x] 09-01-PLAN.md — 首发链 tracer 预飞:CHANGELOG dated 首条目 + README 双语状态句 + ROADMAP:64 七格口径改写 + 本地 VER-03 回归门与发布字节 tgz 双 hash 存档

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 09-02-PLAN.md — push + GHA 七格 first-green 硬闸 + npm login checkpoint + 发布决策门 + publish/7min poll/deprecate 同刻

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 09-03-PLAN.md — registry 字节核证 + 3091/gsdtest 重建换装 + 双轨 UAT(用户下达 checkpoint + CTX9 DIFF 三合取取证)

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 09-04-PLAN.md — GitHub Release + dshmarket 单文件 PR + SUMMARY/VERIFICATION/SECURITY 定稿 + 勾选与 D-08 转交
