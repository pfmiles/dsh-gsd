# dsh-gsd

## What This Is

[dsh-gsd](https://github.com/pfmiles/dsh-gsd) 是 GSD Core（规格驱动的编码工作流，73 个 skills + 引擎 + 守卫钩子）在 DeepSeek Harness（DSH）上的官方形态插件：`dsh plugin --profile <name> add dsh-gsd` 一条命令完成安装，不写任何 `~/.dsh` 受管文件、不需要安装脚本。它是 install-gsd-dsh.sh 脚本安装器的插件化替代，目标用户是 DSH 的 web/tui 使用者。

**v1.0 已发布（2026-11-27）**：npm `dsh-gsd@1.20.1-1.dsh022`（`dist-tags.latest`）+ GitHub Release `1.20.1-1.dsh022` + dshmarket 目录收录（[PR #18793](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/18793) 已合并）。完整里程碑记录见 `MILESTONES.md`。

**v2.0 已发布（2026-11-27 → 2026-12-01）—— 上下文预算**：基线抬到 DSH `0.2.2-rc.5` + GSD `1.23.0`；插件首次把 DSH 的**真**上下文占用（`ctx.tokenMeter`）交给 agent（`read_context_budget` 工具，全百分比口径判据），GSD skill 在波界按 50% advisory 腾挪，宿主 `compaction-basic` 的 ~80% lossy 压缩只作兜底。npm `dsh-gsd@1.23.0-1.dsh022`（`dist-tags.latest`）+ GitHub Release（`--target` 发布树）+ dshmarket 目录 PR [#20286](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/20286)（已于 2026-12-01 合并）；VER-02 在 3091 真实会话 UAT passed。里程碑归档见 [`milestones/v2.0-ROADMAP.md`](milestones/v2.0-ROADMAP.md)，需求见 [`milestones/v2.0-REQUIREMENTS.md`](milestones/v2.0-REQUIREMENTS.md)。

**v2.1 已发布（2026-12-03）—— FileChanged 补齐与 GSD 1.24.0 追齐**：安装链路完整 + PostToolUse `write|edit` 通道的 `FileChanged` 等效（`.planning/config.json` 热重载）落地，引擎追齐 `1.24.0`；npm `dsh-gsd@1.24.0-1.dsh022` + GitHub Release（双语 notes）+ dshmarket 条目；发布史与 Closeout 见 [`MILESTONES.md`](MILESTONES.md)。里程碑归档见 [`milestones/v2.1-ROADMAP.md`](milestones/v2.1-ROADMAP.md)，需求见 [`milestones/v2.1-REQUIREMENTS.md`](milestones/v2.1-REQUIREMENTS.md)。

**v2.2 已发布（2026-12-15）—— GSD 1.25.0 追齐与版本串简化**：引擎追齐 `@opengsd/gsd-core@1.25.0`（skills 72→73），对外版本串简化为 `<gsd-ver>-<rev>`（`1.25.0-1` = 新方案首版）；npm `dsh-gsd@1.25.0-1`（`dist-tags.latest`，2026-12-15）+ GitHub Release `1.25.0-1`（--target CI_GREEN_SHA 8653db7、纯版本号标题、双语 notes，2026-12-15 已建）+ dshmarket 无 PR（版本无关裁定）；发布史与 Closeout 见 [`MILESTONES.md`](MILESTONES.md)。

## Core Value

**一条命令装好、声明式可回滚的 GSD**：安装/升级/卸载全部由 DSH 原生 bundle 机制承载，如果其他都失败，`dsh plugin add dsh-gsd` → 重启 → `/gsd-health` 可用这条链路必须成立。

## Current Milestone: v2.3 GSD 1.26.0 追平

**Status**：**已发布 2026-12-27**（自动监控轮 N=14 无人值守 SOP = [`docs/GSD-AUTO-UPGRADE-GUIDE.md`](../docs/GSD-AUTO-UPGRADE-GUIDE.md)）。Phase 16 追齐 + Phase 17 发布与收尾全部完成：npm `dsh-gsd@1.26.0-1` latest + GitHub Release `1.26.0-1`（纯版本号标题、双语 notes）。

**Goal:** 按 [`docs/GSD-AUTO-UPGRADE-GUIDE.md`](../docs/GSD-AUTO-UPGRADE-GUIDE.md) 追平 `@opengsd/gsd-core@1.26.0`，发布 `1.26.0-1`。版本串方案沿 v2.2 已定型新文法 `<gsd-ver>-<rev>`；本轮不改文法、不改 `pins.lines` 结构、不改 `engines.dsh`、不改 dshmarket、不 deprecate 旧版（全部为保持不变面或用户既定裁定）。

**Target features:**
- ~~**UPG — GSD 1.26.0 追齐**~~ → **✅ Phase 16 已完成**（差异清点 tier 定级 → canonical 双哈希 NOTICES → 三档取证 → 全链锁步 `1.26.0-1` → 全量回归；verifier 21/21 + review clean）
- ~~**PUB — 发布与收尾**~~ → **✅ Phase 17 已完成**：发布前本地门 8/8 全绿 + 独立 verifier；CI 七格绿灯（CI_GREEN_SHA 穿透）+ 纯性守卫 + 三腿对照；npm `1.26.0-1` latest + GitHub Release；旧版本不 deprecate；dshmarket 无 PR（版本无关裁定）；状态翻转与归档收口



## Business Context

<!-- OPTIONAL — 开源社区项目，无商业化。 -->

## Requirements

### Validated（已判定）

- ✓ **BASE — Phase 6**：GSD 1.23.0 迁移 + 版本/pins/单测/文档同步（`dshRc 0.2.2-rc.5`、桥 pin、精确 `engines.dsh`）；三种取件档构建 exit 0 + gates A/B/C；`check-pins --offline` 全绿
- ✓ **CTX-01/02/03 + VER-01 — Phase 7**：`read_context_budget` 工具本体（会话作用域取 session、`source` 三值归因 fail-closed、`tokenMeter` 缺失/阈值矛盾结构化降级永不抛、`compactionRatio` 运行时读取）；纯函数单测 12 条 + host-gated ③ + 全量 67/58/9/0 绿；一次性 profile 现场证据（工具表含 schema 三件套、读数比值差 0、跨会话不串值、RATIO 0.8==0.8）由 verifier 亲自重放逐字节一致，`passed` 14/14
- ✓ **INST — v1.0**：单命令安装/卸载、零受管 `~/.dsh` 写入、装即注册（无需重启）、展示元数据合规（`locale/{en,zh}.json` + `icon.svg` + `files` 白名单）。全部在一次性 `/tmp` home 上实测，安装后 `cordis.patch.yml` 仍是空数组 `[]`
- ✓ **SKIL — v1.0**：72 个 `gsd-*` 在**真实会话**里可见（判据段 15：干净 home、无 home 级 `skills/`）、`/gsd-health` 端到端、独立 CLI 输出 `{"packageName":"@opengsd/gsd-core","version":"1.20.1"}`、SKILL.md 零机器特定路径
- ✓ **HOOK — v1.0**：桥接经 bundle patch 行挂载（`--dump-config` 两 row 各恰 1），真实分发路径上 `.env` 读被硬拦（exit 2 + 文案，双哨兵阳性/阴性对照），会话记录里有 `hook/invoked` / `hook/result`，行为与上游一致（basename 规则，不含内容判定）
- ✓ **VER — v1.0**：`engines.dsh` 干净拒绝不兼容版本（负向 doctored fixture 实测）、版本号 `<gsd-ver>-<rev>.dsh<line>`、4 格 × 6 步 CI 矩阵（当前行 install-ok / 前一行 reject）、Node ≥24 门槛与上游对齐
- ✓ **PUB — v1.0**：npm 首发（`latest`、958 files / 4,582,650 B、sha1 = registry `dist.shasum`、发布 commit `a0529ac`）、GitHub Release（`prerelease=false`）、dshmarket 单文件 PR 已合并、LICENSE(MIT)/第三方致谢/CHANGELOG 齐备
- ✓ **MIG — v1.0**：双语 runbook、三轴差异表、四层版本错配症状表、同 profile 与 codegraph/deja/dshmarket 并存实测（四源 row id 两两不相交、`COEXIST-REAL PASS`）、真实 `~/.dsh` 整体迁移（旧源 0、`web`/`headless` 各 1 插件 row）
- ✓ **UAT — v1.0**：7 条 live 用例在**发布字节**上 `7 pass / 0 fail / 0 skipped`；启动开销有基线（base 中位 9 ms / p5 中位 279 ms，事件时间戳口径）；技能 watch 按预登记退路记 `not measured`
- ✓ **DEV — v1.0**：5 个 phase 全程由 3091/gsdtest 上的本插件自己驱动（dogfooding）；插件已装到 `web` / `headless` 两个 profile
- ✓ **CTX-04/05/06 — Phase 8（v2.0）**：GSD skill 波界接线（gsd-execute-phase / gsd-progress / gsd-health 三份注入文案定稿：三级 50/65/75 advisory、D-03 用户主体句、公式/42%/65536 诚实口径、health 固定小节 + 三子项）+ README 双语双层分工成文；证据三面（⑰⑱ 静态锚 18/18 + build-smoke ⑤′ 真实构建 2/2 + 一次性 `ctx8probe` 安装字节 diff 3/3）；verifier `passed` 19/22（3 条 backstop 行为级真理经 UAT 移交给 Phase 9 VER-02）
- ✓ **PKG-01..03 — Phase 08.1（v2.0）**：hooks 行改指本包导出（`dsh-gsd/bridge`）收回兼容声明权、`engines.dsh` 放宽为 `"*"` 全量放行（未实测不拦，安装成功率优先）、阳性备忘矩阵七格 install-ok + row-probe 两行 + 双语对照表 + ㉑ 双语回归守卫；verifier `passed` 28/28；`0.0.0-stage` E404 取证入册
- ✓ **VER-02/03 — Phase 9（v2.0）**：VER-02 在 3091 真实会话 UAT `passed`（百分比口径 `usedPct 54.8% ≥ 50` ∧ `level notice`，实测窗口 1,048,576 同源；三合取 15/55/error-0 + CTX9 DIFF 23 样本全零）；VER-03 本地回归门 + GHA 七格 CI first-green（run `46504710895`，7/7）；发布面三件（npm latest+deprecate 同刻、GitHub Release `--target` 发布树、dshmarket PR #20286（2026-12-01 已合并））；字节门经用户裁定 accept-content-comparator；verifier `passed` 26/26
- ✓ **UPG-01..04 — Phase 10（v2.1）**：GSD 1.24.0 追齐——canonical 双哈希 notices 行、三档构建各 exit 0 + `gates: all passed (A/B/C)`（76 trees / 298 rewrites / 72 skills，三档 stdout 取证）、tracked 面全链旋转 `1.24.0-1.dsh022`（check-pins `all consistent`）、1.24 差异面桥接回归（5 hooks + 3 libs、ON_CRASH 静态推断判定入差异表）+ 升级不变式守恒（72==72、context-budget 字节零 diff、read_context_budget 现场可用）；verifier `passed` 25/25；code review 收敛 clean（WR-01/IN-01..03 全修）；Nyquist 4 gaps 机器化（89 registered / 0 fail / 9 env skip）
- ✓ **CFG-01..05 — Phase 11（v2.1）**：FileChanged 等效补齐——DSH 方言适配器 `dsh-config-reload.cjs`（PostToolUse `write|edit` 命中 `<cwd>/.planning/config.json` 注入「GSD config reloaded」摘要、basename+resolve 双守卫、payload-cwd 基准、exit-0-only 永不 exit 2、stdin 停滞 clamp 8000ms + env 注入）；注册面 17 command hooks / 14 触发组守恒（第二命令 timeout 5s、config/ 构建期字节同步）；8 用例全绿 + build-smoke 字节等值（canonical==built、built①==built②）+ docs-consistency ㉒㉓ 双语锚点；README/MIGRATION 双语盲区诚实口径；verifier `passed` 13/13；code review 收敛 clean（WR-01..03/IN-01..03/IN-05 全修、IN-04 如实归档：tool_response 不消费属执行级细节，代码分支延后至 Phase 12 live 载荷定型）；Nyquist 1 gap 填平（99 registered / 0 fail / 9 env skip）

- ✓ **PUB-01..03 — Phase 12（v2.1）**：发布与验证——本地门 8/8 全绿（check-pins / 全量 99 registered 0 fail / build-smoke / row-probe / plugin-boot / pack-contents / profile 实装 / prepack）、发布字节候选自证（sha1 `84c34474…` / 4,949,752 B / 990 entries / dry-run 清单互核）、四件状态句「已就绪待发布」收口 + 10 步发布清单（⑤ 三腿内容比较器）；verifier `passed` 16/16；code review 收敛 clean（6 findings 全修 + CR-01 三腿重写）；发布面已完成：npm latest 上线 + GitHub Release 双语 notes；deprecate 按用户裁定跳过（旧版本不 deprecate）；milestone 归档 SHIPPED
- ✓ **UPG-01..03 — Phase 13（v2.2）**：GSD 1.25.0 追齐——canonical 双哈希现场重查与 notices 1.25.0 行（四旧行与协议段逐字节不动）、差异清单 31 行 tier 定级（skills 72→73：新增 gsd-autopause；hooks DSH 注册面零改动、autopause 二 hook 惰性复制承保 tier=未实测 声明；context-budget 124↔125 byte-identical；新 env 全集仅 +`SHELL_TOOL_LIB`）、三档构建各 exit 0 + `gates: all passed (A/B/C)`（77 trees / 300 rewrites / 73 skills，①② 双哈希 + ④ 事后字节判据）、全链锁步 `1.25.0-1`（Plan A 文法共生：parseDeclaredVersion + check-pins (d)/(e) 双形态、三导出与 (g)-(k)/WR-06 逐字节未动；gate C 计数旋转例外前置 13-02）、compat 七格 6×1.25.0+1×1.24.0 与计数旋转同波；verifier `passed`；code review 收敛 clean（WR-01/02 fixed、IN-01 移交 Phase 14）；全量 99/92/0/7（build-smoke 真跑）
- ✓ **VER-01..04 — Phase 14（v2.2）**：版本串简化——`<gsd-ver>-<rev>` 新文法（parseVersion 单解析器双形态、parseDeclaredVersion 整删除、(d) 回迁；validateVersion 分轴 + LEGACY_RELEASES==CHANGELOG 旧形态头机器互锁）；`pins.json` 顶层 `currentLine`（lines 键保留纯代号、三钉/dshRange 原样；check-pins (g) `engines.dsh`===`dshRange`、(h) `"*"` 回缩断言、三钉等值、WR-06 逐字节守恒）；resolveLine fail-closed 负向 fixture 十二态（注册 99→102 三步闭环）；README/CHANGELOG/BUILD §⑨/PROJECT/发布清单/playbook §2-§6 新方案字样同步（历史 `1.x.y-*.dsh022` 原样保留、FL-07 守卫「恰 1 且恰为回滚全字面」）；verifier `passed` 20/20 + lead 独立复核 8/8；code review 收敛 clean（WR-01/02 fixed、IN-01..03 accepted-advisory）；全量 102/95/0/7
- ✓ **PUB-01..03 — Phase 15（v2.2）**：发布与收尾——发布前本地门 8/8 全绿 + 独立 verifier（verifier round 1ccfe96）；CI 七格绿灯（run 49315598497，含 1.24.0 回归档 gate C 72 计数修复 `GATE_C_EXPECT_SKILLS`）；发布面完成（npm `dsh-gsd@1.25.0-1` latest 发布于 2026-12-15、三腿对账 leg2==leg3 1002 文件清单逐字节一致、GitHub Release `1.25.0-1` 已建（纯版本号标题、双语 notes，2026-12-15）、零 deprecate/dshmarket）；状态翻转与归档收口（本波 15-03）

- ✓ **UPG-01..03 — Phase 16（v2.3）**：GSD 1.26.0 追齐——差异清点 tier 定级（skills 73→73 计数不变、9 份 content 变化、路径改写面 300→315 实测）+ NOTICES 1.26.0 canonical 双哈希行 + 三档取证（77 trees / 315 files / 73 skills，gates A/B/C 各 exit 0）+ 全链锁步 `1.26.0-1`（package/pins/tests/BUILD/CHANGELOG/compat 七格与 gate C 计数旋转同波；check-pins `all consistent`）；verifier `passed` 21/21；code review 收敛 clean 0/0/0（3 accepted-advisory 台账终态）；全量 102/93/0/9（build-smoke 真跑）

- ✓ **PUB-01..03 — Phase 17（v2.3）**：发布与收尾——发布前本地门 ①-⑧ 全绿（独立 verifier 复核 32/32 passed（17-VERIFICATION.md））；CI 七格绿灯（CI_GREEN_SHA `3b1d5bb2278e11eb3dd0cf54890b7b9030ef46ec`，run 52076310795）+ 纯性守卫 + 三腿对照（reg==local==1035 files / top-level 15，tgz sha1 == dist.shasum == df598b13…）；npm `dsh-gsd@1.26.0-1` latest（2026-12-27）+ GitHub Release `1.26.0-1`（draft=false、prerelease=false、target==CI_GREEN_SHA、双语 notes）；零 deprecate、dshmarket 无 PR（版本无关裁定）；状态翻转与归档收口（本波 17-03）
> **记账缺口（保留，不抹掉）**：上面 7 组里有 **10 个需求 ID**（SKIL-01/02/05、HOOK-01..04、DEV-01/02/04）从未被任何 phase 的 `Requirements:` 行承保 ⇒ 没有 verifier 针对这些 ID 逐条判过。能力有证据（6 条直接、4 条间接），缺的是 ID 级承保。逐条出处见 `MILESTONES.md` § Known gaps。

### Active（里程碑 v2.3）

> **Milestone v2.3 已发布（2026-12-27，自动监控轮 N=14）**：Phase 16 追齐 + Phase 17 发布与收尾全部完成，需求 UPG-01..03 / PUB-01..03 全部验证（Validated）。里程碑归档（audit → complete-milestone → cleanup 链 + `milestone-2.3` 注解 tag）由编排器/引擎侧收官，见 [`MILESTONES.md`](MILESTONES.md) v2.3 段与 17-03-SUMMARY。


### Backlog

- **Phase 02 遗留的 3 条 code review finding（`open`）** —— WR-05 `workflow_dispatch` 输入零匹配时 4 格全 skip 而 run 不红；WR-06 `pins.matrix.dsh` 轴值未要求回溯 `pins.lines`（幽灵轴）；IN-04 矩阵门哨兵 ⑦ 只断 token 存在、不断布尔语义且未覆盖 `uses` 步
- **`dsh-gsd@0.0.0-stage` 未 deprecate** —— npm staged-publishing 的占位版本（2 files / 329 B）仍留在 `versions` 里；registry 对该版本的 `PUT` 返回 `E404`。`dist-tags.latest` 不受影响，只有显式 `@0.0.0-stage` 才会装到它
- **CI 从未设 `DSH_UAT_LIVE`** —— ①②两个 live 用例在 CI 里恒 skip（T-5-12 的 opt-in 策略）；要覆盖需在 `compat-matrix.yml:56` 加 `env: DSH_UAT_LIVE: '1'`
- **`05-UAT.md` 与 `verify-work.md:368` 产物同名（PLAN-01）** —— 归档后已不冲突，但下个里程碑若用 `/gsd-verify-work` 仍会撞
- ~~`gsd-p3-release` profile 是 CR-01 修复前形态 ⇒ 0 个技能~~ → 已复核（2026-11-26 重装后 72 个技能，registry `1.20.1-1.dsh022`）
- **tui profile 未单独验** —— `headless` 已随 D-10-3 装成
- **GSD_PROFILE=core 精简档**（`dsh-gsd-core` 子包）
- **secret-read-guard 收紧版**（`.env` 结尾判定）—— 已决：保持上游行为

## Technical Context

- **当前版本**：`dsh-gsd@1.26.0-1`（已发布 npm `latest` 2026-12-27；包内引擎 `@opengsd/gsd-core` 1.26.0）→ **v2.3 已发布**（2026-12-27）：npm latest + GitHub Release `1.26.0-1`（纯版本号标题、双语 notes）；REPO 全链已锁步 `1.26.0-1`
- **栈**：Node ≥ 24、ESM plugin + cordis patch 层、pnpm（DSH 转发）、bash 构建脚本（`build.mjs`）
- **宿主契约（自 Phase 08.1 起：安装成功率优先）**：`engines.dsh` 放宽为 `"*"` 全量放行（D-01）——安装不再因宿主 rc 拒绝，未实测组合可安装但不保证 hooks/tool 行为，已实测组合由 `pins.json` 的 `pins.tested`/`matrix` 阳性备忘矩阵声明（D-03 七格）；`dshRc` 仍是发布组合单一真值，`check-pins` 三条 fail-closed 断言守护发布组合确定性（D-06）；宿主升级/修复发新 rev（同一 `gsd-ver` 内 rev +1；内部目标行切换 = pins.currentLine 翻转，对外版本串不变，VER-02），旧 rev 不再在安装期拒绝新 rc；`FileSystemSkillProvider` 由宿主安装闭包供给（`dsh-skill-filesystem@0.2.2-rc.5`）
- **资产源**：`@opengsd/gsd-core@<GSD_VERSION>`（默认 1.26.0）npm tarball → 官方安装器 `--claude` staging → staging 根相对改写 + runtime_note 注入 + gates A/B/C（`build.mjs` 已换源生产化，离线三档回退）
- **路径契约**：skills/hooks/引擎包内自定位（`!!js createRequire(baseUrl)`）；运行时引用 `$DSH_PROFILE_DIR/node_modules/dsh-gsd`；任务目录 `$DSH_HOME/tasks`
- **已知宿主限制**：无 PreCompact/FileChanged/statusline 事件、无 agents 注册、无 `@`-include 展开（与 GSD on Codex 同状态）
- **安全**：守卫钩子经 bash 沙箱运行；Linux 无 bubblewrap 时钩子 fail-open（与脚本版同行为）；pnpm 拦截生命周期脚本 = 设计使然（零安装脚本）
- **本次 milestone 学到的四条硬教训**：
  1. **包内自定位必须有守卫**（CR-01）：`skills/` 的定位一度写成 `resolve(dirname(import.meta.url), '..')`，而 `index.js` 本身就在包根 ⇒ 目录逃出包外 ⇒ 72 个技能全部加载不到；正确形态是 `dirname(fileURLToPath(import.meta.url))`（不加 `..`）。**版本号无法区分修复前后**，只有 `index.js` 的形态与技能加载结果能
  2. **凡「产物能否被宿主消费」类判据，必须走到真实消费路径**（不是 `ls` 数文件）
  3. **exit code 一律不作判据**：失败轮同样会创建 session 目录；`plugin add` / `--dump-config` 在 bundle 被静默跳过时同样 exit 0。会话判据的唯一有效形态是「`assistant/message` 在场 ∧ 任何 `turn/end` 递归无 `kind:error`」
  4. **一次 404 不判红**：npm publish 回执到版本可读约 7 分钟（实测），这是传播窗口不是失败

## Prior Art & 决策记录

- SPIKE.md：机制证据 + 真机验证 + 两个踩坑教训（ctx.plugin 不订阅事件；file: 安装打包冻结）
- PLAN.md：P0 已闭环（含 hooks 阳性拦截），P1-P5 规划 → 已全部落地为 v1.0
- 已决（跨 milestone）：命名 `dsh-gsd`（curated registry 主流形态）；引擎资产嵌入；全局 `gsd_run` 不再安装；守卫保持上游行为；dshmarket `category=workflow`
- **Phase 1**：目标版本 1.20.1；gate A 双锚 / gate B 三段式；hooks 桥接适配器 canonical 入库；sequential 执行（DSH 无 worktree 隔离原语）；`node --test` glob 形态（Node v24）
- **Phase 2**：矩阵轴 = 当前行 `0.2.2-rc.1`（install-ok）× 前一行 `0.2.1-rc.5`（expect-reject）× GSD [1.20.1, 1.19.0]；版本编码去点 `dsh022`；日提交工具移出 gitignored `scripts/`；`check-pins` 进 test 不进 prepack
- **Phase 3**：LICENSE=MIT；**对外发布全部推迟 Phase 5**（`private: true` 保留到那时）；先修漂移再 push（判据=四格绿+无红跑历史）；peer 收紧必须 manifest+pins 两文件同提交；README 不得出现 `dsh-gsd@latest`；catalog `icon` 留空（拒 SVG）
- **Phase 4**：runbook 分段（§① 全流程 / §② 三轴差异 / §③ 错配症状），每段命令块都在临时 20 字符 `DSH_HOME` 里真跑过；旧仓互链**只推英文片段**（旧仓 CJK 计数前后均 0）；`COEXIST` 拆静态段 / 演练专用 `COEXIST-DRILL` / 零安装 `COEXIST-REAL` 三段，真实迁移用 listed ⇔ labeled **配对**判据而不比较增量
- **Phase 5**：判据环境一律是一次性 `mkdtemp('/tmp/dsh-uat-')`（真实 `~/.dsh` 全程只读，否则旧源会静默满足判据）；`--test-concurrency=1` 三处齐备并由计数断言守护；`SKIP_DIRS` 补丁落 `build/assets/` + 构建期拷贝（不手改构建产物）；dshmarket **不等合并**（D-09）；D-08 撤掉 `delete_repo` scope
- **Phase 6**：GSD 1.23.0 三档取件构建与双 gate 证据口径（`SECURITY`-adapter 注入 72 块 = 引擎真身已入包）、`check-pins` 离线守卫、BUILD.md 活体计数纪律（唯一可改写行 `:16`）
- **Phase 7**：`source` 三值归因（`tokenMeter`/`both`/`none`，未知 fail-closed）；决策逻辑下移 host-free `resolveReading`（五路径单测，`execute()` 39→16 行）；`compactionRatio` 运行时读 `ctx.get('compaction').config.thresholdRatio` + ratio 空间诚实文案；SC1 工具表证据走一次性 profile 探针重放（`--dump-config` 只证组合行）；活体计数 58→67（含 Nyquist 对抗新增 ⑫）
- **Phase 8**：注入文案的三处 Rule 1 措辞裁定（⑱ 词序置换、§C 零点补全、D-07 前向注记只追加不改写——verify 门要求的连续字面锚与文案唯一解张力）；活体计数实测回填纪律；requirements.ready-ids 共享门（#2388）
- **Phase 8.1**：`engines.dsh "*"` 全量放行 + 桥行改指 `dsh-gsd/bridge` 收回兼容声明权（row-probe same-manifest 判定）；七格阳性备忘矩阵与旧负向格退场进 doctored fixture；`0.0.0-stage` deprecate → E404 取证入册（staged-publishing 只读 stub 现场确证）
- **Phase 9（发布判决面）**：**D-03 百分比口径终证**——上下文判据一律百分比（usedPct vs 实测窗口），写死 200k/100k 硬值按构造排除；在 1M 窗口真实会话上 54.8% ≥ 50 成立（若写死 200k 此证会整体误判）；**字节门修正**（用户裁定 accept-content-comparator）——tar 级 sha1 对每次构建随机 heredoc nonce 按构造不可达，发布字节 = CI-green 树构建产物（registry-tgz sha1 == dist.shasum ∧ 哨兵归一化 diff 0 ∧ 985/985）；**D-9B 消费路径 finding**——裸名/`@latest` 安装会踩坏 packument `0.0.0-stage` 条目（pnpm 12），换装以 exact pin 完成，packument 修复 vs 1.23.0-2 措辞留待下一个里程碑裁量；G1/G2（阈值回显、1M=2^20 显示口径）为改进项
- **验证纪律（本 milestone 反复证伪过的假绿通道，永不重引）**：session 目录存在；npm 的 `+` 行；本仓 commit 校验（`hooks.community` 未设，validator 默认 OFF）；injection scanner 默认只告警；runbook 代码块末尾无条件 `exit 0`；`MISSING:` / `SKIPPED` 仍打印 ok；`--dump-config` **不是**只读操作（会重写 `<profile>/cordis.yml`，且从不 evaluate `!!js`）
- **Phase 13（v2.2 追齐判决面）**：**版本串张力 → Plan A 文法共生**——parseDeclaredVersion 双形态门面 + check-pins (d)/(e) 双路径，parseVersion/validateVersion/matrixTraceability 三导出与 (g)-(k)/WR-06 逐字节未动（正式文法/顶层行指示字段归 Phase 14）；**gate C 计数旋转例外前置**（FLAGGED-2）——build.mjs 内嵌透传 run-gates.sh exit code，73 树三档构建必先旋转否则死锁；**autopause 承保口**（tier=未实测 声明）——hooks DSH 注册面零改动、惰性复制不接线；**六条计划内门裁决**以 CONTEXT 锁定决议为准（白名单宇宙优先、更严判据等价），未改计划文件；N=300（rewrote）三处联动同值（BUILD.md:29 / CHANGELOG / build-smoke）
- **Phase 14（v2.2 版本串简化判决面）**：**单解析器双形态**——parseVersion 唯一解析器（parseDeclaredVersion 整删除、(d) 回迁），validateVersion 分轴（新=matrix.gsd 轴 / 旧=LEGACY_RELEASES 白名单）+ LEGACY_RELEASES==CHANGELOG 旧形态头机器互锁；`pins.currentLine` 顶层行指示（`lines` 键保留纯代号、三钉/dshRange 原样）；历史 `1.x.y-*.dsh022` 版本字面在历史记录中字节不动，FL-07 守卫「恰 1 且恰为回滚全字面」；IN-01（validateVersion 对 `1.24.0-x` 放行 = 回归档轴值语义）接线发布/安装门者复审时处理
- **Phase 15（v2.2 发布判决面）**：CI 回归格 gate C 计数修复（`GATE_C_EXPECT_SKILLS` env 注入，零新注册；CI_GREEN_SHA 8653db7 / run 49315598497）；发布门 ①-⑧ 单程 + 独立 verifier（执行者与判定者分离）；OTP 断点按 plan 设计拆三段式承办（执行者前置腿 → 用户 publish 2026-12-15 → lead 发布后腿核对，#2648）；» publish 树零 .planning（白名单外）、三腿对账 leg2==leg3 1002 清单逐字节一致；milestone-2.2 注解 tag → 63254a1（里程碑编号空间与版本空间分居，v1.0 先例）
- **dogfooding 约定（本项目独有）**：GSD 流程由 3091 验证实例（gsdtest profile + 本插件）驱动；3080 主实例只做基建协助（重启/刷新/提交兜底），不推进 GSD phase

## Constraints

- ~~不在主 profile（3080）上推进任何 GSD phase，直至至少一个 milestone 在验证实例上稳定通过~~ → **已满足**（v1.0 全程在 3091 完成，插件随后装到 `web`/`headless`）
- `.planning/` 提交进 git（GSD 惯例）；构建产物（skills/gsd-core/hooks/config/scripts）不提交
- 每次插件源码变更后必须 `--force` 重装 + 重启验证实例（file: 快照机制）
- **不改本仓 hooks 配置**（`hooks.community` 保持未设）—— 「commit 校验在本仓默认不生效」是一条被断言的开放项，不是一句散文
- **推送纪律**：`origin` 是 SSH 且本机 key 对该账号无效；任何网络 git 操作都用 `git -c credential.helper= -c credential.helper='!gh auth git-credential' … https://github.com/pfmiles/<repo>.git`，HTTP/2 抖动时降级 `-c http.version=HTTP/1.1`
- **registry 纪律**：本机默认 registry 是只读滞后的镜像 `registry.npmmirror.com`，每次读写都要显式 `--registry https://registry.npmjs.org/`

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-12-27 after Phase 17 — 发布与收尾收官（v2.3 2/2：npm `dsh-gsd@1.26.0-1` 上线 latest 2026-12-27、GitHub Release `1.26.0-1` 已建（--target CI_GREEN_SHA 3b1d5bb、纯版本号标题、双语 notes）、CHANGELOG 同发布日零改、PROJECT/MILESTONES 状态句翻「已发布」、milestone-2.3 注解 tag 口径在册交编排器（tag 本体归编排器执）；REQ UPG/PUB 全部判 Complete）。历史注记（2026-12-15 — Milestone v2.2 archived（complete-milestone：3 phases / 9 plans / 25 tasks；audit passed（133b0b0）；归档件 milestones/v2.2-{ROADMAP,REQUIREMENTS,MILESTONE-AUDIT}.md + ROADMAP 收缩 SHIPPED、REQUIREMENTS.md 删除待下一里程碑新建；milestone-2.2 tag 未移动（63254a1）；未 push，统一由 lead 推）。历史注记（2026-12-15 after Phase 15 — 发布与收尾收官（v2.2 3/3：npm `dsh-gsd@1.25.0-1` 上线 latest 2026-12-15、CHANGELOG 日期如实旋至 12-15 + Fixed bullet、PROJECT/MILESTONES 状态句翻「已发布」+ milestone-2.2 本地注解 tag 落最终 HEAD；GitHub Release `1.25.0-1` 已建（纯版本号标题、双语 notes，2026-12-15）；REQ PUB-01..03 判 Complete）。历史注记（2026-12-14 after Phase 14 — 版本串简化完成（v2.2 2/3：<gsd-ver>-<rev> 新文法、pins.currentLine 行解耦、文档字样与 playbook 同步；verifier passed + 独立复核 8/8；code review 收敛 clean；全量 102/95/0/7；REQ VER-01..04 全部判 Complete）。历史注记（2026-12-14 after Phase 13 — GSD 1.25.0 追齐完成（v2.2 1/3：引擎 1.25.0、全链锁步 1.25.0-1；verifier passed；code review 收敛 clean；全量 99/92/0/7；REQ UPG-01..03 全部判 Complete）。历史注记（2026-12-14 — Milestone v2.2 started（需求与路线图定义完毕，Phase 13 三 plan 规划通过）。历史注记（2026-12-03 — Milestone v2.1 archived（READY-TO-SHIP 2026-12-03；3 phases / 10 plans 全部验证通过，发布面三件待用户执行）。历史注记（2026-12-03 after Phase 12 — 发布与验证收官：发布前本地门 8/8 全绿（99 registered / 0 fail）、发布字节候选已证（sha1/sha512 存档 + dry-run 清单互核）、四件状态句已就绪待发布——发布面三件待用户执行（10 步发布命令清单原本位于 docs/RELEASE-1.24.0-1.dsh022.md，后移出仓库至本机 /Users/yue.weny/frontWorkspace/gsd-on-dsh/RELEASE-1.24.0-1.dsh022.md）。历史注记（2026-12-03 after Phase 11 — FileChanged 等效补齐完成（v2.1 2/3：PostToolUse 通道热重载适配器上线，verifier passed 13/13，code review 收敛 clean，全量 99 registered / 0 fail / 9 env skip）。历史注记（2026-12-03 after Phase 10 — GSD 1.24.0 追齐完成（v2.1 1/3：引擎升 1.24.0，verifier passed 25/25，code review 收敛 clean，全量 89 registered / 0 fail / 9 env skip）。历史注记（2026-12-02 — Milestone v2.1 started（FileChanged 补齐与 GSD 1.24.0 追齐；需求见 REQUIREMENTS.md，预研固化于 research/）。历史注记（2026-12-01 after Phase 9 — 真实验证与发布收官：发布面三件齐（npm latest=1.23.0-1.dsh022 + 1.20.1-1.dsh022 deprecated；GitHub Release --target 07f522a；dshmarket PR #20286 待人类合并）；VER-02 在 3091 真实会话 UAT passed（百分比口径 usedPct 54.8% ≥ 50 ∧ level notice，实测窗口 1048576 同源）；VER-03 本地门 + CI 七格 first-green（run 46504710895）；字节门经用户裁定 accept-content-comparator——tar 级 sha1 对构建 nonce 按构造不可达，发布字节=CI-green 树构建产物（哨兵归一化 diff 0 ∧ 985/985）；code review 0 crit / WR-01..04 fixed（99ff936）/ IN-01..03 open advisory。历史注记（2026-11-30 after Phase 08.1 — 桥接层兼容自持收官（4 plans / 3 waves + gap-closure 波；`engines.dsh "*"` + 桥行改指本包导出 + 七格阳性备忘矩阵 + 双语 D-04 文档；verifier `passed` 28/28；CI 七格 first-green 待首次 push 复核、1.20.1-1.dsh022 deprecate 登记 Phase 9）。历史注记（2026-11-30 after Phase 8）：skill 接线与分层文档收官（3 plans / 3 waves，verifier passed；3 条行为级 backstop 经 UAT 显式移交 Phase 9 VER-02）。历史注记（2026-11-29 after Phase 7）：工具本体与现场证据收官；quarry（2026-11-27 after v1.0 milestone）：v1.0 归档（5 phases / 18 plans / 48 tasks / 132 must-haves passed），npm + GitHub Release + dshmarket 三处对外动作全部落地；两件不抹掉的事：10 个需求 ID 从未被任何 phase 承保（能力有证据、ID 无判定，见 MILESTONES.md § Known gaps）；5 份 VERIFICATION 的 `covered_digest` 在收官时全部过期（不是判定被推翻，是共享文件被后续 phase 合法修改；本次未重跑 verifier，也未重算 digest 去「刷新」报告 —— 见 MILESTONES.md § Known verification overrides）。*
