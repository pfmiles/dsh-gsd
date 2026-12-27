# Changelog

本文件记录 dsh-gsd 所有值得注意的变更。
格式基于 [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)，版本方案为 `<gsd-ver>-<rev>`（自 `1.25.0-1` 起；更早版本为 `<gsd-ver>-<rev>.dsh<line>`，历史条目按原样保留）。
发布约定：每个发布对应一个与版本串逐字相同的 git tag（如 `1.25.0-1`，**不加 v 前缀**）；GitHub Release 的正文直接取本文件对应条目。本阶段只把条目成文，Release 本体随首次发布在 Phase 5 执行。

## [Unreleased]

## [1.26.0-1] - 2026-12-27

### Changed
- 包内引擎升级到 `@opengsd/gsd-core@1.26.0`（skills 73→73，计数不变；9 份 skills 内容变化：gsd-cleanup / gsd-complete-milestone / gsd-graphify / gsd-map-codebase / gsd-mempalace-capture / gsd-mempalace-recall / gsd-quick / gsd-resume-work / gsd-review；路径改写面 300 → 315 个文件〔16-02 实测〕）；hooks 注册面零改动（上游 hooks/hooks.json 字节相同；gsd-antigravity-adapter 与 hooks/lib/invisible-chars 惰性进包承保、不接线）。
- `THIRD-PARTY-NOTICES.md` 新增 1.26.0 canonical 行（registry.npmjs.org 写入前重查，双哈希逐字节一致，2026-12-27）。
- compat-matrix 的 GSD 轴由 `[1.25.0, 1.24.0]` 改为 `[1.26.0, 1.25.0]`（当前引擎 + 上一个引擎；gate C env 表达式恒等 73）。
- 版本串 `1.25.0-1` → `1.26.0-1`。

## [1.25.0-1] - 2026-12-15

### Changed
- 包内引擎升级到 `@opengsd/gsd-core@1.25.0`（skills 72→73，新增 gsd-autopause；8 份 skills 内容变化；路径改写面 298 → 300 个文件〔13-02 实测〕）；hooks 注册面零改动（autopause 二 hook 惰性复制承保、不接线）。
- `THIRD-PARTY-NOTICES.md` 新增 1.25.0 canonical 行（registry.npmjs.org 写入前重查，双哈希逐字节一致，2026-12-14）。
- compat-matrix 的 GSD 轴由 `[1.24.0, 1.23.0]` 改为 `[1.25.0, 1.24.0]`（当前引擎 + 上一个引擎）。
- 版本串 `1.24.0-1.dsh022` → `1.25.0-1`（新方案无 `.dsh<line>` 后缀首版；check-pins 最小文法共生 13-03 Plan A）。

### Fixed
- compat-matrix 1.24.0 回归格 gate C 计数红灯修复（15-01 CI 修复片）：`GATE_C_EXPECT_SKILLS` env 注入，默认 73 = 当前轴、回归档 72；七格 CI 全绿（run 49315598497）。

## [1.24.0-1.dsh022] - 2026-12-03

### Added
- 新增 `FileChanged` 等效（Phase 11）：DSH 方言适配器使会话内 `write|edit` 命中 `<cwd>/.planning/config.json` 时经 PostToolUse 通道热重载并注入「GSD config reloaded」摘要；17 hooks / 14 触发组，失败一律 fail-open 不阻塞会话。
- 回归守卫补齐：notices 双哈希字节校验、build/docs 旋转锚、配置热重载 8 用例（hooks-config-reload）、registry 直挂豁免面；全量 99 registered / 0 fail（skip 面如实保持）。

### Changed
- 包内引擎升级到 `@opengsd/gsd-core@1.24.0`（skills 仍 72 个；路径改写面 295 → 298 个文件），`build.mjs` 默认 `GSD_VERSION` 1.23.0 → 1.24.0。
- `THIRD-PARTY-NOTICES.md` 新增 1.24.0 canonical `dist.shasum` / `dist.integrity`（registry.npmjs.org 核对）。
- compat-matrix 的 GSD 轴由 `[1.23.0, 1.20.1]` 改为 `[1.24.0, 1.23.0]`（当前引擎 + 上一个引擎）。
- 版本串 `1.23.0-1.dsh022` → `1.24.0-1.dsh022`：换 gsd-ver 时 rev 归 1（延续旧条目叙事）。

## [1.23.0-1.dsh022] - 2026-12-01

### Added
- `read_context_budget` 工具（CTX-01..03）：把宿主 `ctx.tokenMeter` 的**真**读数交给 agent —— `contextPressure(session)` 给 `pressureTokens` / `contextWindow`，会话投影给 `projectedTokens`；输出 `usedPct`（一位小数）、四档 `level`（默认 50/65/75，可入参覆盖）、距 ~80% 压缩线的百分点。
- `context-budget.js`（纯计算，无宿主依赖）+ `context-budget-tool.js`（注册层，`defineTool` + `ctx.tools.register`）。分层是为了让单测在无 `node_modules` 的 checkout 里也能跑。
- 优雅降级：`tokenMeter` 缺席、无 agent 会话、读数缺失时返回 `{available:false, reason}`，不抛未捕获异常；`peerDependencies` 增加 `@deepseek-ai/dsh-tools@0.2.2-rc.5`（宿主安装闭包供给，不声明为依赖）。
- 加载期隔离：工具模块用动态 `import` 且失败只降级为一条 warn——即使某个 profile 解析不到 `@deepseek-ai/dsh-tools`，72 个技能也照常加载。
- 修 `TypeError: Invalid effect`（2026-11-27 真机 boot 抓到）：cordis 的 `ctx.effect` 生成器里**只能** yield disposer，yield 一个 Promise 会让整个 `gsd` row 直接失败（技能全丢）。改为普通函数 effect + 自管 async import，并在 `index.js` 注释里写明这条契约。
- 构建期向 `gsd-execute-phase` / `gsd-progress` / `gsd-health` 注入 context-budget 检查点块（marker 幂等，重复构建不叠加）：波界按 `level` 处置（50 收尾腾挪 / 65 落盘换会话 / 75 停手），health 增一节用量自检。
- build-smoke 断言：注入只落在上述 3 份 skill、各恰 1 份，其余 69 份为 0。
- 与上游档位对齐：GSD 1.23.0 自带 `gsd-core/references/context-budget.md`（PEAK/GOOD/DEGRADING/POOR = 0-30/30-50/50-70/70%+），注入块显式给出映射（`ok` ≈ PEAK/GOOD、`notice` = 进 DEGRADING、`warn` = 后段、`critical` ≈ POOR），并说明 `.planning/config.json` 的 `context_window` 是静态假设、工具读数是运行时真值。
- 新增 `tests/plugin-boot.test.mjs`：用 cordis 的 effect 契约镜像在测试期复现 `Invalid effect` 规则（生成器里 yield Promise 即失败），守住"单测绿但启动挂"的缺口。

### Changed
- 桥接层兼容自持（Phase 8.1）：`cordis.patch.yml` 的 hooks 行改指本包导出 `dsh-gsd/bridge`（`bridge.js` 纯 re-export 上游桥），`engines.dsh` 定为 `"*"` 全量放行——任何 DSH 版本安装零拦截、零豁免，宿主 `allow-version` 不再需要。
- CI 矩阵改为七格阳性实测备忘（6 个实测 dsh 版本格 + 构建管线回归档格），全部 `expect: install-ok`、零 reject 格；轴值单一真源为 `pins.json` 的 `tested` / `matrix`，负向对照由 `tests/bridge-gate.test.mjs` 的 doctored fixture 机制回归承担（无 `engines.dsh` 的行仍会被宿主判定不兼容）。
- README 双语新增「实测建议表 + 无闸声明」（未实测版本不保证 hooks/工具行为）与 `0.0.0-stage` 占位版本警示句。
- 退役指引（D-05）：`0.0.0-stage` 占位版本的 deprecate 已在取证人检查点（Task 3）授权后执行一次，重试仍被 registry 拒（404，`npm error 404 Not Found - PUT https://registry.npmjs.org/dsh-gsd`，真实回执原文已记录在案）→ 按 SC5 以 npm description + README 指引等价回退。`1.20.1-1.dsh022` 的 deprecate 已随 `1.23.0-1.dsh022` 发布同刻执行——先证新版本可读再 deprecate，消息指向当刻真实存在的 `1.23.0-1.dsh022`。
- README 双语新增「上下文预算 / Context budget」章节：返回值字段、四档阈值、双层分工（skill 主动 50% / harness 兜底 ~80%）、关闭与改阈值方式。
- 包内引擎升级到 `@opengsd/gsd-core@1.23.0`（skills 仍 72 个；路径改写面 286 → 295 个文件），`build.mjs` 默认 `GSD_VERSION` 1.20.1 → 1.23.0。
- `THIRD-PARTY-NOTICES.md` 新增 1.23.0 的 canonical `dist.shasum` / `dist.integrity`（registry.npmjs.org 与 registry.npmmirror.com 双源核对一致）。
- compat-matrix 的 GSD 轴由 `[1.20.1, 1.19.0]` 改为 `[1.23.0, 1.20.1]`（当前引擎 + 上一个引擎）。
- 版本串 `1.20.1-2.dsh022` → `1.23.0-1.dsh022`：换 gsd-ver 时 rev 归 1。

## [1.20.1-2.dsh022] - 2026-11-27

### Added
- `build/lib/row-probe.mjs`：行级探针。真装一次到一次性 profile，再按宿主规则（从 profile 解析包 + 宿主自己的 `evaluatePluginCompatibility`）逐行求值，抓"插件装得上、hooks 行却被宿主禁用"的缺口——`compat-probe` 只看插件自己的 manifest，看不见桥包；2026-11-27 在 DSH `0.2.2-rc.5` 上实测到该缺口（`dsh: disabling profile plugin row "gsd-hooks-bridge"`）。
- `pins.json` 新增 `lines.<line>.dshRc`：该 rev 服务的精确宿主版本，pin-per-rc 的单一真值。
- compat-matrix 增加行级探针步骤（install-ok 格里真装 + 逐行求值）。

### Changed
- 适配 DSH `0.2.2-rc.5`：hooks 桥与 `@deepseek-ai/dsh-hook-protocol` 由 `0.2.2-rc.1` 抬到 `0.2.2-rc.5`。
- `engines.dsh` 由全线窗口 `>=0.2.2-rc.1 <0.3.0-0` 收紧为精确 `0.2.2-rc.5`；compat-matrix 的 DSH 轴由 `0.2.2-rc.1` / `0.2.1-rc.5` 改为 `0.2.2-rc.5` / `0.2.1-rc.5`。
- 发布策略定为 **pin-per-rc**：一个插件 rev 只服务一个宿主 rc，宿主升级后装对应 rev；不匹配时由 `engines.dsh` 在安装期 fail-closed，而不是"装上了、技能在、hooks 静默失效"。
- `check-pins` 新增三条 fail-closed 断言：`dshRc == dsh`、`engines.dsh == dshRc`（精确门禁）、每个 bridge pin `== dshRc`。

## [1.20.1-1.dsh022] - 2026-11-12

### Added
- 72 个 `gsd-*` skills、GSD 1.20.1 引擎与生命周期守卫 hooks，作为一个 DSH 插件 bundle 分发。
- `cordis.patch.yml` 挂载 `gsd` 与 `gsd-hooks-bridge` 两行；hooks 桥接自带 stdio adapter（`dsh-gsd-suite`）。
- 干净机器 8 项 UAT 全部通过：判据跑在一次性 `/tmp` 新 `DSH_HOME`（零 GSD 残留）上，覆盖安装、卸载、同一条命令换版本号、两个 hooks 的三段对照、`.env` 拦截与阳性对照、启动开销；判据表与原始证据随仓（`05-UAT.md` / `05-UAT-EVIDENCE.md`）。
- 启动开销实测结论进入 README 双语（`## 启动开销` / `## Startup overhead`）：基线 9 ms、带插件 279 ms、插件段 ≈270 ms（事件时间戳口径，`n=3`、单机、暖页缓存）；技能目录 watch 如实标为 `not measured`。

### Changed
- 插件安装元数据合规化：`files` 白名单精确收录 `scripts/`、`locale/`、`icon.svg`，漏收即静默降级为技术名/头像。
- 根 peer `@deepseek-ai/dsh-skill-filesystem` 由开区间 `>=0.2.2-rc.1 <0.3.0-0` 收紧为 exact `0.2.2-rc.1`（与 `dependencies` 的 exact 钉法一致）。**维护义务**：`0.2.2-rc.2` 转正或 DSH `0.2.2` 正式发布时，必须随新版本号同步抬 peer —— exact 区间同样排除正式版。
- 发布态：移除 `private` 标记，`publishConfig.tag` 钉 `latest`（本机 npm 12 对 prerelease 版本缺显式 tag 时会在写网络之前硬拒；`registry` 仍钉 `https://registry.npmjs.org/`，该键只治理发布写入，读仍需显式 `--registry`）。

### Fixed
- 引擎 `MODULE_NOT_FOUND`：`scripts/` 兄弟目录随包分发。
