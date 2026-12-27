# Requirements: dsh-gsd

> Milestone v2.3 — GSD 1.26.0 追平（2026-12-27 起）。
> 需求源：自动监控轮 N=14 版本判定（canonical npm `dist-tags.latest` = `1.26.0` > 基准 `matrix.gsd[0]` = `1.25.0`；GitHub latest tag `v1.26.0` 三方一致）+ [`docs/GSD-AUTO-UPGRADE-GUIDE.md`](../docs/GSD-AUTO-UPGRADE-GUIDE.md)（无人值守升级唯一 SOP；与 [`docs/GSD-UPGRADE-PLAYBOOK.md`](../docs/GSD-UPGRADE-PLAYBOOK.md) §1/§2 冲突时以 PLAYBOOK 为准）。
> 目标发布版本：`1.26.0-1`（沿 v2.2 已定型新方案 `<gsd-ver>-<rev>`）。
> 执行形态：无人值守定时轮；版本文法 / `pins.lines` 结构 / `engines.dsh` / dshmarket / 旧版本 deprecate 全部不在本轮改动面。

## v2.3 Requirements

### GSD 1.26.0 追齐（UPG）

- [ ] **UPG-01** 差异清点与分类决策：以 1.26.0 canonical tarball 双解包 `diff -rq` 为唯一事实源（旧基准 1.25.0），产出差异清单并逐行 tier 标注（实测/静态推断/未实测）——skills 数量变化、`hooks/hooks.json` 字节比对、`references/context-budget.md` 阈值字节、新 env / 命令行形态 / 宿主联动新特性；每类明确落入「纯引擎升级直追平」或「DSH 方言等效 / 显式承保」两分支（PLAYBOOK §3-A/B）；§12.0 三层镀层面的每个点名目标必须有「仍存在且形状正确」的显式 must-have 断言（通用适配器注入目标、`CONTEXT_BUDGET_SKILLS` 点名 skill、注册/桥接衍生面）
- [ ] **UPG-02** canonical 锁定与取证：`dist.shasum` / `dist.integrity` 以 registry.npmjs.org 现场重查后**先行**写入 `THIRD-PARTY-NOTICES.md` 新版本行（插旧行之上、旧行与协议段逐字节不动，LOCK 顺序铁律）；三档取件（① `GSD_TARBALL` / ② `.build-cache` / ④ 在线 `npm pack`）各至少一次构建 exit 0 且 stdout 含 `gates: all passed (A/B/C)` 与身份双锚（`gsd-core/VERSION` == 1.26.0 ∧ `runtime-identity --raw` == `{"packageName":"@opengsd/gsd-core","version":"1.26.0"}`）；①/② 逐字节双哈希等于 NOTICES 行、④ 残留 tgz 事后双哈希等于 canonical
- [ ] **UPG-03** 全链锁步：`build.mjs` 默认 `GSD_VERSION`（恰 1 个字面）→ `pins.json`（version + matrix.gsd 轴 `[1.26.0, 1.25.0]`）→ `package.json`（version + description 计数）→ tests 锚点（version / docs-consistency / notices-consistency / build-docs-rotation / upgrade-surface）→ CHANGELOG 新 dated 首条目（== pkg.version）→ compat-matrix.yml 七格字面（6×1.26.0 + 1×1.25.0 回归档）→ BUILD.md §⑨ 锚与活体计数（:16 预测→实测→回填）；`check-pins --offline` exit 0；旧串白名单宇宙恰在设计面内；若 skills 计数变化，run-gates gate C 默认值（env 注入口径 v2.2 已落地）、README 双语计数、package description 同波旋转；升级不变式三件套（计数等值 / context-budget 字节守恒 / 升级后真实可用性探针）

### 发布与收尾（PUB）

- [ ] **PUB-01** 发布前门与 verifier：本地门 ①-⑧ 全绿（check-pins offline / 全量 test registered / fail 0（build-smoke 真跑、skip 面逐条身份）/ row-probe / plugin-boot-bridge 面 / pack-contents 白名单断言 / 命名机判（`parseVersion('1.26.0-1')` 双形态断言 + `validateVersion` 不接线发布门）/ prepack）；候选自证 `candidate.shas`；profile 六庭（一次性 mkdtemp，真实 `~/.dsh` 只读指纹 before/after 相等）；BUILD.md:16 实测回填；独立 verifier 逐条判定（执行者与判定者分离）
- [ ] **PUB-02** 发布面（沿用户裁定）：先 push 触发 CI 七格全 success（含 1.25.0 回归档）→ `CI_GREEN_SHA` 硬闸（HEAD 祖先 + 差集豁免面 + porcelain 纯性守卫）→ `npm publish`（dry-run 先行；OTP/凭据断点 → `*-PREPUBLISH-HANDOFF.md` 停驻等用户回执，禁止自动重试密码）→ 发布后 registry 回读 + 传播窗重试 + tgz sha1 现场复算 → 三腿对照（candidate / dry-run 清单 / registry-tgz 清单 cmp 恒等 + sha1 字节判据）→ `gh release create 1.26.0-1 --target <CI_GREEN_SHA 全 40 位>`（标题纯版本号、双语中文在前、Added/Changed/Fixed 分类，取 CHANGELOG dated 条目）；**不 deprecate 旧版**（用户裁定）；**dshmarket 无 PR**（版本无关裁定）
- [ ] **PUB-03** 状态翻转与归档：CHANGELOG dated 条目日期 == 实际发布日 + `### Fixed` 红灯修复归类；PROJECT/MILESTONES/ROADMAP 状态句翻「已发布（npm latest + GitHub Release）」；milestone-2.3 注解 tag；audit → complete → cleanup 链（phase 目录归档入 `milestones/v2.3-phases/`）；§11 exit criteria 全部勾选（npm latest == `1.26.0-1`、三腿恒等、GitHub Release 非 draft、远端 tag、全量测试绿、audit passed、origin/main == local HEAD、工作树干净、无 deprecate、无 dshmarket PR）

## Out of Scope

- **版本串文法 / `pins.lines` / `currentLine` / `LEGACY_RELEASES` 结构** — v2.2 Phase 14 已定型，本轮只消费不改造（§4）
- **`engines.dsh` / check-pins (g)(h) / `dshRange` / 三钉等值 / WR-06 矩阵回溯** — 保持不变面（§4）
- **DSH 0.2.3 实测面扩入矩阵** — 无宿主版本变化触发；新宿主发布时按 PLAYBOOK §2 常规动作另行处理
- **dshmarket 目录条目任何改动** — 版本无关裁定（2026-12-04）；本 milestone 版本号变化不触发
- **旧版本号 / 已发布字节 / tag 改写或重发布、旧版本 deprecate** — 恒不做（用户裁定）
- **上游新增硬依赖而 DSH 无对应宿主面** — 若阶段 A 命中：停驻通知用户二选一（§12.4），不自动降级发布

## Traceability

| REQ-ID | Phase | Status |
| --- | --- | --- |
| UPG-01 | Phase 16 | Pending |
| UPG-02 | Phase 16 | Pending |
| UPG-03 | Phase 16 | Pending |
| PUB-01 | Phase 17 | Pending |
| PUB-02 | Phase 17 | Pending |
| PUB-03 | Phase 17 | Pending |
