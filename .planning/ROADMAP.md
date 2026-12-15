# Roadmap: dsh-gsd

## Overview

v1.0 已发布（2026-11-27）：`dsh plugin --profile <name> add dsh-gsd` 一条命令把 GSD Core 装进 DSH 任一 profile，npm `dsh-gsd@1.20.1-1.dsh022` 为首发版本。

**v2.0 上下文预算已发布（2026-11-27 → 2026-12-01）**：基线抬到 DSH `0.2.2-rc.5` + GSD `1.23.0`；插件把 `ctx.tokenMeter` 的真数字经 `read_context_budget` 工具交给 agent（全百分比口径判据），GSD skill 在波界按 50% advisory 腾挪，宿主 ~80% 的 lossy 压缩只作兜底。npm `dsh-gsd@1.23.0-1.dsh022`（`dist-tags.latest`）+ GitHub Release + dshmarket PR #20286（2026-12-01 已合并）。

**v2.1 FileChanged 补齐与 GSD 1.24.0 追齐（2026-12-02 → 2026-12-03，已发布 2026-12-03/04）**：引擎追齐 `1.24.0`（升级不变式守恒）+ PostToolUse `write|edit` 通道的 `FileChanged` 等效（`config.json` 热重载摘要）全部落地并验证（verifier 25/25 + 13/13 + 16/16，code review 三轮收敛 clean，全量 99 registered / 0 fail）；发布面完成——npm `dsh-gsd@1.24.0-1.dsh022` latest 上线、GitHub Release 双语 notes、dshmarket v2.1 新 PR（旧版本不 deprecate：用户裁定）；发布史见 [MILESTONES.md](MILESTONES.md) 首条。

**v2.2 GSD 1.25.0 追齐与版本串简化（2026-12-14 起，规划中）**：按 playbook 两轮经验追平 `@opengsd/gsd-core@1.25.0`（UPG-01..03：canonical 双哈希 + 差异定级 + 三档取证），对外版本串简化为 `<gsd-ver>-<rev>` 新方案（VER-01..04：`1.25.0-1` = 新方案首版），发布与收尾（PUB-01..03）。Phases 13–15，目标发布版本 `1.25.0-1`；逐条需求与 Traceability 见 [REQUIREMENTS.md](REQUIREMENTS.md)。

## Milestones

- ✅ **v1.0 首发** — Phases 1–5（shipped 2026-11-27）· 完整阶段记录见 [milestones/v1.0-ROADMAP.md](milestones/v1.0-ROADMAP.md)，需求归档见 [milestones/v1.0-REQUIREMENTS.md](milestones/v1.0-REQUIREMENTS.md)，成败与缺口见 [MILESTONES.md](MILESTONES.md)
- ✅ **v2.0 上下文预算** — Phases 6–9（shipped 2026-12-01）· 完整阶段记录见 [milestones/v2.0-ROADMAP.md](milestones/v2.0-ROADMAP.md)，需求归档见 [milestones/v2.0-REQUIREMENTS.md](milestones/v2.0-REQUIREMENTS.md)，成败与缺口见 [MILESTONES.md](MILESTONES.md)
- ✅ **v2.1 FileChanged 补齐与 GSD 1.24.0 追齐** — Phases 10–12（shipped 2026-12-03/04）· 完整阶段记录见 [milestones/v2.1-ROADMAP.md](milestones/v2.1-ROADMAP.md)，需求归档见 [milestones/v2.1-REQUIREMENTS.md](milestones/v2.1-REQUIREMENTS.md)，成败与缺口见 [MILESTONES.md](MILESTONES.md)
- 🚧 **v2.2 GSD 1.25.0 追齐与版本串简化** — Phases 13–15（2026-12-14 起，目标发布版本 `1.25.0-1`）· 需求见 [REQUIREMENTS.md](REQUIREMENTS.md)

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

## 🚧 v2.2 GSD 1.25.0 追齐与版本串简化（Phases 13–15）— 进行中

- [x] **Phase 13: GSD 1.25.0 追齐** — `UPG-01, UPG-02, UPG-03` (completed 2026-12-14)
- [x] **Phase 14: 版本串简化** — `VER-01, VER-02, VER-03, VER-04` (completed 2026-12-14)
- [x] **Phase 15: 发布与收尾 (Release & Close-out)** — `PUB-01, PUB-02, PUB-03` (completed 2026-12-15)

### Phase 13: GSD 1.25.0 追齐

**Requirements:** `UPG-01, UPG-02, UPG-03`

**Goal:** 按 playbook 两轮经验把引擎追平 `@opengsd/gsd-core@1.25.0`——以 canonical tarball 双解包 `diff -rq` 为唯一事实源逐行 tier 定级，每类差异落「纯引擎升级直追平 / DSH 方言等效·显式承保」两分支之一；canonical 双哈希锁定先行，全链锁步到 `1.25.0-1` 字面，三档取件构建 + gates A/B/C 取证。

**Depends on:** —（v2.2 起点）

**Success Criteria**:
  1. 差异清单成文且每行带 tier 标注（实测/静态推断/未实测）；skills 计数、`hooks/hooks.json` 字节、`references/context-budget.md` 阈值、新 env/命令行形态/宿主联动新特性逐类落入两分支之一并附证据链接（UPG-01）
  2. `THIRD-PARTY-NOTICES.md` 新增 `1.25.0` 版本行置于旧行之上，`dist.shasum`/`dist.integrity` 与 registry.npmjs.org 回执一致，旧行与协议段逐字节不动（UPG-02）
  3. 三档取件（① `GSD_TARBALL` / ② `.build-cache` / ④ 在线 `npm pack`）各至少一次构建 exit 0 且 stdout 含 `gates: all passed (A/B/C)`，gate A 双锚 `fetched == staged == 1.25.0`；①/② 档取件字节逐字节双哈希等于 canonical（UPG-02）
  4. 全链锁步：`build.mjs` 默认 `GSD_VERSION`、`pins.json`（version + `matrix.gsd` 轴 `[1.25.0, 1.24.0]`）、`package.json`、tests 锚点、CHANGELOG 新 dated 首条目（== pkg.version）、`compat-matrix.yml` 七格字面全部一致，`check-pins --offline` exit 0（UPG-03）
  5. 旧版本串白名单宇宙 = CHANGELOG 历史 + version.test 回归样本；若 skills/hooks 计数有变，run-gates.sh gate C、README 双语字面、BUILD.md 锚同波旋转到位（UPG-03）

### Phase 14: 版本串简化

**Requirements:** `VER-01, VER-02, VER-03, VER-04`

**Goal:** 对外版本串从 `<gsd-ver>-<rev>.dsh<line>` 收窄为 `<gsd-ver>-<rev>`（`1.25.0-1` = 新方案首版），版本与内部行号解耦、文档字样同步；实现完成后更新 upgrade playbook。

**Depends on:** Phase 13（引擎已到 1.25.0）

**Success Criteria**:
  1. `parseVersion`/`validateVersion` 重写支持无行号形态且单测全绿：`<gsd-ver>-1` 判定为新方案合法形态，旧形态 `<gsd-ver>-<rev>.dsh<line>` 按「历史白名单 + 回归样本」收紧判定，`version.test.mjs` 样例全套同步（VER-01）
  2. `pins.json` 顶层新增当前内部行指示字段（`lines` 键保留纯代号、值结构与三钉/`dshRange` 原样）；`check-pins`（g）`engines.dsh` === `dshRange`、（h）`"*"` 回缩断言、三钉等值、WR-06 矩阵回溯全部原样保留；`engines.dsh` 恒 `"*"` 最大容忍度不变（VER-02）
  3. README 版本声明节、CHANGELOG 头部版本方案段、BUILD.md §⑨、PROJECT 状态句/技术上下文、发布清单模板（`docs/`）全部改为 `<gsd-ver>-<rev>` 新方案口径；历史 `1.x.y-*.dsh022` 版本号在历史记录中原样保留不改写（VER-03）
  4. `docs/GSD-UPGRADE-PLAYBOOK.md` 在实现完成后更新：§2 版本串条目改新文法、「换行旋转」清单删除、本轮新经验（1.25.0 追齐轮 + 版本串简化）补入（VER-04）

### Phase 15: 发布与收尾 (Release & Close-out)

**Requirements:** `PUB-01, PUB-02, PUB-03`

**Goal:** `1.25.0-1` 全绿上市（npm publish + GitHub Release；旧版本不 deprecate、无 dshmarket PR）；状态句翻转与 `milestone-2.2` 归档、playbook 同步收口。

**Depends on:** Phase 14

**Success Criteria**:
  1. 发布前本地门全绿：check-pins / 全量测试 registered / fail 0（build-smoke 真跑、skip 面按既有三项前置如实记身份）/ row-probe / plugin-boot / pack-contents / profile 实装 / prepack；`1.25.0-1` 命名机器校验合法；独立 verifier 逐条判定（执行者与判定者分离）（PUB-01）
  2. npm publish `1.25.0-1` 成功且 publish 树纯性守卫通过、`CI_GREEN_SHA` 穿透；GitHub Release 标题 = 纯版本号、正文双语（中文段在前）+ Added/Changed/Fixed 分类、`--target` 全 40 位 sha；旧版本不 deprecate；dshmarket 无 PR（PUB-02）
  3. 状态翻转与归档：CHANGELOG dated 条目发布日核对、PROJECT/MILESTONES 状态句翻「已发布」、ROADMAP 进度表勾齐、`milestone-2.2` 注解 tag；`docs/GSD-UPGRADE-PLAYBOOK.md` 同步收口（VER-04 产物随趟入库）（PUB-03）

## Progress

| Milestone | Phase | Plans Complete | Status | Completed |
|---|---|---|---|---|
| v1.0 | 1–5 | 18/18 | complete | 2026-11-26 |
| v2.0 | 6–9 | 18/18 | complete | 2026-12-01 |
| v2.1 | 10 | 4/4 | complete | 2026-12-03 |
| v2.1 | 11 | 3/3 | complete | 2026-12-03 |
| v2.1 | 12 | 3/3 | complete | 2026-12-03 |
| v2.2 | 13 | 3/3 | Complete    | 2026-12-14 |
| v2.2 | 14 | 3/3 | Complete    | 2026-12-14 |
| v2.2 | 15 | 3/3 | Complete    | 2026-12-15 |
