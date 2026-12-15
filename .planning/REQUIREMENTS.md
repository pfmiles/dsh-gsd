# Requirements: dsh-gsd

> Milestone v2.2 — GSD 1.25.0 追齐与版本串简化（2026-12-14 起）。
> 需求源：用户目标（追平 `@opengsd/gsd-core@1.25.0` + 对外版本串去 `.dsh022`）+ [`docs/GSD-UPGRADE-PLAYBOOK.md`](../docs/GSD-UPGRADE-PLAYBOOK.md)（两轮升级经验提炼）+ 对话裁定记录（2026-12-06 版本方案四问四答）。
> 目标发布版本：`1.25.0-1`（新方案首版）。

## v2.2 Requirements

### GSD 1.25.0 追齐（UPG）

- [x] **UPG-01** 差异清点与分类决策：以 1.25.0 canonical tarball 双解包 `diff -rq` 为唯一事实源，产出差异清单并逐行 tier 标注（实测/静态推断/未实测）——skills 数量变化、`hooks/hooks.json` 字节比对、`references/context-budget.md` 阈值字节、新 env / 命令行形态 / 宿主联动新特性；每类明确落入「纯引擎升级直追平」或「DSH 方言等效 / 显式承保」两分支（playbook §3-A/B；先例 = 1.24 轮 ON_CRASH 三段链与 FileChanged 切 phase）
- [x] **UPG-02** canonical 锁定与取证：`dist.shasum` / `dist.integrity` 以 registry.npmjs.org 核对后先行写入 `THIRD-PARTY-NOTICES.md` 新版本行（新增在旧行之上、旧行与协议段逐字节不动）；三档取件（① `GSD_TARBALL` / ② `.build-cache` / ④ 在线 `npm pack`）各至少一次构建 exit 0 且 stdout 含 `gates: all passed (A/B/C)`（gate A 双锚 `fetched == staged == 1.25.0`）；①/② 档逐字节双哈希等于 canonical（playbook 铁律 1/3/4/5/6）
- [x] **UPG-03** 全链锁步：`build.mjs` 默认 `GSD_VERSION` → `pins.json`（version + matrix.gsd 轴 `[1.25.0, 1.24.0]`）→ `package.json` → tests 锚点 → CHANGELOG 新 dated 首条目（== pkg.version）→ compat-matrix.yml 七格字面；`check-pins --offline` exit 0；旧版本串白名单宇宙 = CHANGELOG 历史 + version.test 回归样本（playbook §3-C；若 skills/hooks 计数有变，同波旋转 run-gates.sh gate C、README 双语字面、BUILD.md 锚——playbook §3-C.5 计数旋转）

### 版本串简化（VER）

- [x] **VER-01** 新文法 `<gsd-ver>-<rev>`：`parseVersion` / `validateVersion` 重写支持无行号形态（rev 保留作 bug 修订位）；`<gsd-ver>-1` 判定为新方案合法形态、`<gsd-ver>-<rev>.dsh<line>` 旧形态按「历史白名单 + 回归样本」收紧；`version.test.mjs` 样例全套同步
- [x] **VER-02** `pins.json` 版本与行解耦：顶层加当前内部行指示字段（`lines` 键保留为纯代号、值结构与三钉/`dshRange` 原样）；`check-pins` 的（g）`engines.dsh` === `dshRange`、（h）`"*"` 回缩断言、三钉等值、WR-06 矩阵回溯**全部原样保留**（仅行定位改由顶层指示字段）；`engines.dsh` 恒 `"*"` 最大容忍度不变
- [x] **VER-03** 文档面版本方案字样同步：README 版本声明节、CHANGELOG 头部版本方案段、BUILD.md §⑨、PROJECT 状态句/技术上下文、发布清单模板（`docs/`）全部改为 `<gsd-ver>-<rev>` 新方案口径；历史版本号（`1.x.y-*.dsh022`）在历史记录中如实保留不改写
- [x] **VER-04** 实现完成后更新 [`docs/GSD-UPGRADE-PLAYBOOK.md`](../docs/GSD-UPGRADE-PLAYBOOK.md)：§2 版本串条目改为新文法、删「换行旋转」清单，并把本轮新经验补入（用户裁定：指南在实现之后更新）

### 发布与收尾（PUB）

- [x] **PUB-01** 发布前门与 verifier：本地门全绿（check-pins / 全量测试 registered / fail 0（build-smoke 真跑 / skip 面按既有三项前置如实记身份）/ row-probe / plugin-boot / pack-contents / profile 实装 / prepack）；`1.25.0-1` 命名合法；independed verifier 逐条判定（执行者与判定者分离）
- [x] **PUB-02** 发布面（沿用户裁定）：npm publish `1.25.0-1`（publish 树纯性守卫、`CI_GREEN_SHA` 穿透）；GitHub Release 标题 = 纯版本号、正文双语（中文段在前）+ Added/Changed/Fixed 分类、`--target` 全 40 位 sha；旧版本**不 deprecate**；**dshmarket 无 PR**（版本无关裁定：仅核心能力新增才更新）
- [x] **PUB-03** 状态翻转与归档：CHANGELOG dated 条目发布日核对、PROJECT/MILESTONES 状态句翻「已发布」、ROADMAP 进度表、milestone-2.2 注解 tag；`docs/GSD-UPGRADE-PLAYBOOK.md` 同步收口（VER-04 产物随趟入库）

## Out of Scope

- **`pins.lines` 键重命名** — `022` 保留为纯代号（内部工程键，与宿主版本无条件关系）；仅加顶层当前行指示字段（VER-02），不重命名不重构 lines 结构
- **DSH 0.2.3 实测面扩入矩阵** — 本 milestone 无宿主版本变化触发；新宿主发布时按 playbook §2 常规动作另行处理（加 pins.tested/matrix + CI 真装，不改版本串）
- **dshmarket 目录条目的任何改动** — 版本无关裁定（2026-12-04）；本 milestone 版本号变化不触发
- **旧版本号形态改写 / 重发布** — 所有历史 `*-1.dsh022` 版本已发布字节与 tag 保持原样；仅文档口径说明新方案「自 1.25.0-1 起」

## Traceability

| REQ-ID | Phase | Status |
| --- | --- | --- |
| UPG-01 | Phase 13 | Complete |
| UPG-02 | Phase 13 | Complete |
| UPG-03 | Phase 13 | Complete |
| VER-01 | Phase 14 | Complete |
| VER-02 | Phase 14 | Complete |
| VER-03 | Phase 14 | Complete |
| VER-04 | Phase 14 | Complete |
| PUB-01 | Phase 15 | Complete |
| PUB-02 | Phase 15 | Complete |
| PUB-03 | Phase 15 | Complete |
