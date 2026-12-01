# Phase 9: 真实验证与发布 - Pattern Map

**Mapped:** 2026-12-01
**Files analyzed:** 8 项分类对象 —— 5 个 in-repo 文档落点（`README.md` / `CHANGELOG.md` / `BUILD.md` / `.planning/ROADMAP.md` / `.planning/REQUIREMENTS.md`）+ 1 个计划工件族（`09-*-PLAN.md` 等，自我参照）+ 2 个 runtime-only 件（gsdtest profile `cordis.patch.yml` 与探针 patch `/tmp/gsd09-probe.yml`，不入仓、不改 git 状态）
**Analogs found:** 10 / 10 tracked（所有被点名的类比路径经 `git ls-files -- <path>` 逐条验证非空；无 gitignored/安装镜像被当作 analog）
**Base commit:** local main `967a390`（本次映射零 git 写操作；read-only 命令仅 `git ls-files` 与 `git log`）

**Scope:** 本 phase 代码改动面 **≈ 0** —— 全部落点都是「文档 / 运行时 overlay / 计划工件」。Planner 要抄的不是架构，而是**每个插入点周围的既有形状与盯着它的断言**：README 两个状态句被 `docs-consistency` 的 ⑨⑫⑰⑲⑳ 双向锚夹着；CHANGELOG 首条目被 ⑧ 的日期 regex 与六小节闭集夹着；BUILD.md 只有 `:16` 与 `:200` 两行可动；ROADMAP `:64` 有一个陈旧的「4 格矩阵」必须改写（`:170` 已是对的，别动它）；gsdtest profile overlay 是 config **整体替换**语义；探针证据必须走「`CTX9 ` 前缀 + 单行 JSON + 落盘文件」通道。

> **行号复核：** 下面每条 `file:line` 都是本次在 `967a390` 工作树上重新读的，不是从 09-CONTEXT / 09-RESEARCH 继承。
> 一处必须纠正：任务提纲与 RESEARCH 沿用「`build/lib/ctx-budget-probe.mjs:1-58`（≤60 行）」口径，实测该文件 **184 行**；
> `:1-58` 只是形状关键面（header / usage / name+inject / print / finish / fail / read），`:60-184` 是播种助手与步骤表，
> 本次已全读（摘录见 §7）。另四处行号复核：README 状态句 zh 是 **:93**、en 是 **:209**；CHANGELOG `[Unreleased]`
> `:7-13`、`1.23.0-1.dsh022` 条目 `:15-33`；BUILD.md 活体计数行 **:16**、CI 状态句在 **:200**（矩阵语义段尾）；ROADMAP
> Phase 9 摘要块 `:60-65`、Details 块 `:163-173`。
>
> **Tracked-source gate（#3645 同款）：** 下列 10 个 analog 路径全部 `git ls-files` 非空——`README.md`、`CHANGELOG.md`、
> `BUILD.md`、`.planning/ROADMAP.md`、`.planning/REQUIREMENTS.md`、`cordis.patch.yml`、`build/lib/ctx-budget-probe.mjs`、
> `tests/docs-consistency.test.mjs`、`build/assets/pins.json`、`package.json`；计划工件族的 analog 目录另验
> `.planning/phases/07-context-budget-tool/`、`.planning/phases/08-skill/`、`.planning/phases/08.1-bridge-compat-ownership/`
> 全部 tracked。用户 dirt（`.planning/phases/07-context-budget-tool/07-CONTEXT.md`、`.deja/`、`.planning/phases/08.1-bridge-compat-ownership/`）
> 全程只读：只列文件名作命名序列参照，未改写，未引用其内容作逐字模板。
>
> **逐字约定：** 代码块里的 `// …` 与 `…` 表示「逐字节省略」；未标注省略的代码块都是逐字复制（含缩进与标点）。

---

## 0. Load-bearing findings（会改变 planner 动作的发现）

### F-01 — ROADMAP「4 格矩阵」陈旧串只在 `:64`；`:170` 已经是对的（本次实测）

`09-CONTEXT:13` 说 plan 必须含对 ROADMAP SC2 措辞的同步改写任务——精确改写面是 `ROADMAP.md:64`（Phases 摘要列表里的
SC2），**不是** `:170`。`:170`（Phase Details）早在 `5759649`（"docs(transition): evolve project after phase 08.1 →
ready for phase 9"）就已改成 7 格口径，两句现形如下——

```markdown
 64:     2. 回归门全绿：测试、4 格矩阵、72 skills、hooks 两行、`row-probe`、`check-pins`   ← 要改（旧数字）
170:   2. 回归门全绿：测试、回归矩阵全格（格数以 Phase 8.1 的 `pins.matrix` 为准）、72 skills、hooks 两行、`row-probe`、`check-pins`   ← 样式模板
```

plan 的改写任务 = 把 `:64` 的「4 格矩阵」逐字对齐到 `:170` 的「回归矩阵全格（格数以 Phase 8.1 的 `pins.matrix` 为准）」
句式（7 格 = `pins.matrix` 6 dsh 值 × 2 gsd 值，`build/assets/pins.json:26-39`）。ROADMAP 改写 commit 形态（`git log
--oneline -- .planning/ROADMAP.md | head -5` 实测，planner 提交时同款）：

```
5759649 docs(transition): evolve project after phase 08.1 → ready for phase 9
944f745 docs(phase-08.1): complete phase execution (next: phase 9 真实验证与发布)
87983d5 docs(phase-08.1): update tracking after wave 4
7d4b913 docs(08.1): create gap closure plan 08.1-04 (MIGRATION en-half D-04 sync)
4b3ca66 docs(08.1-03): complete 08.1-SUMMARY + plan closeout
```

### F-02 — CHANGELOG「发布条目带日期」的形状闸（⑧）与「绝不改 package.json.version」（⑥⑬）

`tests/docs-consistency.test.mjs:135-145`（⑧）只认首条**带日期**条目 `^## \[([^\]]+)\] - (\d{4}-\d{2}-\d{2})$` 且
`m[1] === pkg.version`（`'1.23.0-1.dsh022'`），小节名闭集 6 项。因此 D-07 的可执行形态 = 把 `:9-13` 的 `[Unreleased]`
三 bullet **折叠进** `## [1.23.0-1.dsh022] - <发布日>`（发布日 ≠ 现条目日期 `2026-11-27`），`## [Unreleased]` 头保留为空。
同时 ⑥（`:118-125`，`pkg.version` 严格等 `'1.23.0-1.dsh022'` + 无 `private` 键）与 ⑬（`:327-359`，`publishConfig` 精确形态）
意味着**本 phase 不被允许动 `package.json` 的 version / publishConfig**——发布不改版本串（D-02 已锁），文档只改日期与叙事。

### F-03 — BUILD.md 的两处可动行与「预期 N / N/N 各恰 1 处」的形态闸

`:16` 活体计数 + `:200` CI 状态句是本 phase 在 BUILD.md 仅有的可动行；本 phase 代码面 0 ⇒ test 不增减 ⇒ `:16` 默认不动，
实际落点几乎只有 `:200` 尾部（「矩阵尚未 push、CI 首绿待激活」→ 七格首绿 run id + 日期回填）。注意 ⑯ 的形态闸：BUILD.md 全文
「`预期 <数字>`」与「N/N 等值自配对」各**恰 1 处**且互等并等于 `tests/*.test.mjs` 顶层 `test(` 注册行总数（现 77）——
任何散文改写都不能新增这两类形态（§9 给逐字断言）。

### F-04 — gsdtest profile overlay 的 config 是**整体替换**语义：覆盖块必须完整重述 `insert:` 行

第一轨（D-03 阈值覆盖）改 `~/.dsh/profiles/gsdtest/cordis.patch.yml` 里 `id: gsd` 行的 `config:` 时，语义是**整行替换**
（web profile 的 cordis.patch.yml 注释明示；runtime peek，仅此一处引用）。⇒ 覆盖块必须 `id/name/config` 三字段齐，
不能只写一个 `noticePct` 键——`id: gsd` + `name: 'dsh-gsd'` + `config: { contextBudget: { noticePct: 5, warnPct: 6,
criticalPct: 7 } }`（第一轨压门槛样例，RESEARCH:157；必须过 `context-budget.js` 的 `notice ≤ warn ≤ critical` 归一化门）。
关工具形态为 `config: { contextBudget: false }`（README:71 / `index.js:49` 门）。

### F-05 — 探针证据通道：`CTX9 ` 前缀 + 单行 JSON + 写文件落盘；exit code 永不作判据

同 boot 长驻探针（`--patch` overlay 随 3091 启动）沿用 `build/lib/ctx-budget-probe.mjs` 的证据纪律（可用 protocol 标记行
是 `CTX7 `；3091 版换 `CTX9 ` 前缀，RESEARCH:154 已定）。三硬条：① stdout 早退截断（Phase 7 IN-03）⇒ 长驻探针一律
**写文件**到 `/tmp/gsd09-evidence/`，不在进程 stdout 拼证据；② 逐字段差分断言只落在「探针 execute 工具 ↔ 探针裸读」的
**背靠背**读数对上（两者之间若有新 request 事件，读数台阶式前进，全零只承诺这一对，RESEARCH:155）；③ 判据 = 标记行
grep / 文件行，exit code 一律不作判据（PROJECT.md:68 硬教训 3）。

---

## 1. README.md — 发布叙事用户面（in-repo，tracked）

**Role:** 双语（zh 前半 / en 后半，切点 = 第二个 `# dsh-gsd` 标题）安装与发布叙事载体；D-07 与 DOC-01 的唯一落地处。
**Data Flow:** `build/assets/pins.json`（机器真源：`version` / `tested` 六值）→ 实测建议表 zh `:77-84` / en `:193-200`
（⑳ 逐字节锚，零硬编码）；npm registry `dist-tags.latest` 的**现实** → 状态句 zh `:93` / en `:209`（发布成功之后才能写
「已发布」叙事，这正是 DOC-01「写在发布之前」的反面）；变更叙事 → 链接 CHANGELOG 条目（`./CHANGELOG.md` 两半各一）。
**最近类比:** 文件自身（锚网 §9 + 既有段落形态）——本 phase 是收口式微改，不是新文段。

状态句现形（逐字，D-07 改写对象）——

```markdown
 91: ## 当前状态
 92:
 93: 当前版本 **`1.23.0-1.dsh022`**：包内引擎 `@opengsd/gsd-core@1.23.0`，面向 DSH `0.2.2-rc.5`（hooks 桥与 protocol 同钉 `0.2.2-rc.5`，安装后由行级探针校验每个注册行）。`1.20.1-2.dsh022` 引入了 pin-per-rc 与行级探针；首个正式版本 `1.20.1-1.dsh022` 的 8 项 UAT 已在干净机器（一次性 `/tmp` 新 `DSH_HOME`，零 GSD 残留）全部通过。变更见 [`CHANGELOG.md`](./CHANGELOG.md) 的对应条目。
207: ## Status
208:
209: The current release is **`1.23.0-1.dsh022`**: the bundled engine is `@opengsd/gsd-core@1.23.0`, targeting DSH `0.2.2-rc.5` (hooks bridge and protocol pinned to `0.2.2-rc.5`, installation verified row-by-row by the row-level probe). `1.20.1-2.dsh022` introduced the pin-per-rc policy and the row-level probe; the first public release `1.20.1-1.dsh022` passed all 8 UAT items on a clean machine (a throwaway `/tmp` `DSH_HOME` with zero GSD residue). What changed is in the matching [`CHANGELOG.md`](./CHANGELOG.md) entry.
```

周边形状（改写时的禁区与可用素材）——

```markdown
  1: <!-- generated-by: gsd-doc-writer -->          ← 首行 HTML 注释，⑨ 的徽章锚以它为前提
  3: [![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
  4: [![DSH](https://img.shields.io/badge/DSH-0.2.2--rc.1-blue)](https://github.com/pfmiles/dsh-gsd#requirements)
 23: dsh plugin --profile web add dsh-gsd@1.23.0-1.dsh022                ← ③ 只认精确版本形态
 28: dsh plugin --profile web add dsh-gsd                               ← ⑫ 裸名整行 zh 恰 1、byte 相等
 71: 可用 row config 关掉：在 profile 的 `cordis.patch.yml` 里覆盖 `id: gsd` 行为 `config: { contextBudget: false }`，或用 `config: { contextBudget: { noticePct: 40, warnPct: 60, criticalPct: 70 } }` 改默认阈值。
 79: | `0.2.2-rc.1` | `1.23.0-1.dsh022` |                              ← 对照表行（⑳：逐字 = pins.tested × pins.version；六行 × 双语）
 89: > **占位版本警示**：`0.0.0-stage` 是发布占位版本、不含任何功能，请勿显式安装；始终使用裸名 `dsh plugin add dsh-gsd`（走 dist-tags latest）。
```

**编辑纪律:** ① 状态句新增叙事只能引入 `1.23.0-1.dsh022` 或既有合法版本串（③ 对每个 `dsh-gsd@X` 跑 `parseVersion`；⑤
禁 range/tag 形态，`dsh-gsd@latest` 字面零容忍）；② 裸名 install 整行 zh/en 各恰 1、与 canonical 逐字节相等（⑫）；③ 徽章
恰 2 枚且都在首个 H1 之前（⑨）；④ 不动 `:56-71` 上下文预算段（⑰ 的 42% / 65536 / 128k / 131072 / 只作参考 / 升级复核句
都在这里）；⑤ 对照表 12 行不动只复核（⑳ 已经 `1.23.0-1.dsh022` 先导，D-07 的「对照表行先导」事实已成立）。双语同改、
每一半在新字面后跑语言判别风格自查（「已发布」↔ "published"，zh 半的改动不得复制进 en 半）。

---

## 2. CHANGELOG.md — 发布条目单一载体（in-repo，tracked）

**Role:** 所有值得注意变更的唯一记录；**GitHub Release 正文的直接源**（D-07：Release notes 取自本文件条目）。
**Data Flow:** `[Unreleased]`（`:7-13`，Phase 8.1 积压）→ 发布日折叠进 dated 条目；发布明显事实（npm publish 回执、
deprecate 同刻、Release tag）→ dated 条目叙事；⑧ 断言回读首条目 ⇄ `package.json.version`。
**最近类比:** 既有条目行形态（`:15-33` 的 `## [1.23.0-1.dsh022] - 2026-11-27` + `### Added/Changed`；`:48` 的
`## [1.20.1-1.dsh022] - 2026-11-12`），全部同一基因。

现形（逐字）——

```markdown
 3: 本文件记录 dsh-gsd 所有值得注意的变更。
 4: 格式基于 [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)，版本方案为 `<gsd-ver>-<rev>.dsh<line>`。
 5: 发布约定：每个发布对应一个与版本串逐字相同的 git tag（如 `1.20.1-1.dsh022`，**不加 v 前缀**）；GitHub Release 的正文直接取本文件对应条目。本阶段只把条目成文，Release 本体随首次发布在 Phase 5 执行。
 7: ## [Unreleased]
 8:
 9: ### Changed
10: - 桥接层兼容自持（Phase 8.1）：`cordis.patch.yml` 的 hooks 行改指本包导出 `dsh-gsd/bridge`（`bridge.js` 纯 re-export 上游桥），`engines.dsh` 定为 `"*"` 全量放行——任何 DSH 版本安装零拦截、零豁免，宿主 `allow-version` 不再需要。
11: - CI 矩阵改为七格阳性实测备忘（6 个实测 dsh 版本格 + 构建管线回归档格），全部 `expect: install-ok`、零 reject 格；轴值单一真源为 `pins.json` 的 `tested` / `matrix`，负向对照由 `tests/bridge-gate.test.mjs` 的 doctored fixture 机制回归承担（无 `engines.dsh` 的行仍会被宿主判定不兼容）。
12: - README 双语新增「实测建议表 + 无闸声明」（未实测版本不保证 hooks/工具行为）与 `0.0.0-stage` 占位版本警示句。
13: - 退役指引（D-05）：`0.0.0-stage` 占位版本的 deprecate 已在本 phase 取证人检查点（Task 3）授权后执行一次，重试仍被 registry 拒（404，`npm error 404 Not Found - PUT https://registry.npmjs.org/dsh-gsd`，真实回执原文已记录在案）→ 按 SC5 以 npm description + README 指引等价回退。`1.20.1-1.dsh022` 的 deprecate 只登记为 Phase 9 与发布同刻的步骤（消息指向当刻真实存在的 `1.23.0-1.dsh022`），本 phase 不执行。
15: ## [1.23.0-1.dsh022] - 2026-11-27
16:
17: ### Added
```

**编辑纪律:** ① 折叠时保持 `### Changed` 小节归属（闭集 = `Added / Changed / Deprecated / Removed / Fixed / Security`，
⑧ 全量扫 `^### (.+)$`）；② dated 条目头 regex `^## \[([^\]]+)\] - (\d{4}-\d{2}-\d{2})$` 且版本 = `pkg.version`——日期写
**发布日**（预期 2026-12-0X），不是 `2026-11-27`（那是 1.23.0 内容成文日）；③ `:13` 的「本 phase 不执行（08.1）」行在
折叠进发布条目时必须改写为「已随发布同刻执行」的现实叙事（08.1 D-05 执行序只许在此刻发生；deprecate 引导消息指向
`1.23.0-1.dsh022` 的当刻事实照 STATE.md:145）；④ 新条目行引版本串只引 `1.23.0-1.dsh022` 等合法值（③ 捕获面不含
CHANGELOG，但 ⑧ 的版本等值锚在）；⑤ `:5` 的「Release 本体随首次发布在 Phase 5 执行」是 v1.0 历史句——本 phase 是否
补一句 v2.0 现实由 planner 裁量，不改它不触发任何断言。**本 phase 版本串已定（`pins.json:3` = 候选串），发布条目不带新版本号。**

---

## 3. BUILD.md — 构建契约 + 活体计数 + CI 状态在档处（in-repo，tracked）

**Role:** 发布链契约（`node build.mjs` exit 0 = 唯一可信任信号 → `prepack` → `npm publish`）与两个「现状句」载体。
**Data Flow:** `tests/*.test.mjs` 顶层 `test(` 注册行数 → `:16` 活体计数（⑯ 自校验夹逼，改动只在 test 增减时）；
GHA 新矩阵 run 事实 → `:200` CI 状态句（本 phase 真正的写入点）；pins → `:198/:199` 指针式语义段（只读）。
**最近类比:** 文件自身（`:15-16` 邻行与 `:198-200` 待更新尾句就是模板）；历史更新同款见 ROADMAP F-01 的 commit 流。

两处可动行现形（逐字）——

```markdown
 16: # 每波可重跑测试（含真实构建 smoke）——预期 77（tests 总数；本地 68 pass / 9 skip（bridge-gate ①② 经 DSH_INSTALL_DIR 全局宿主实跑真值；无宿主 checkout 时 66 pass / 11 skip），CI 含宿主包 70 pass / 7 skip（预测型，待首次 push 后首次 CI 实测复核；CI 增量 = bridge-gate ①② 与 plugin-boot ①③ 共 4 条——本包 tarball 与宿主同树安装，均经 DSH_INSTALL_DIR 隔离宿主实跑；⑩⑪ 纯函数/静态守卫用例本地即实跑、不构成 CI 增量），live 环境 77/77）

200: - **matrix 轴语义**：dsh 轴 = `pins.matrix.dsh` 6 值 = `pins.tested` 六实测备忘格（全部 install-ok，无负向格；负向对照由 `tests/bridge-gate.test.mjs` 的 doctored fixture 机制回归承担）；gsd 轴 = `pins.matrix.gsd` 两项（`[0]` = 当前引擎、`[1]` = 上一版引擎，后者为构建管线回归档，且**只在 `lines.022.dsh` 一档保留**——其余五个 dsh 实测格均只带当前引擎）。**gsd 轴第二格是构建管线回归档（build-pipeline regression tier）**——它证明上一版引擎仍能走通 `build.mjs` 与 gates A/B/C（回滚能力），**不是支持声明**：README 不得据此声称支持上一版引擎（该格产物版本串仍是当前发布版本串、引擎却是上一版，本就不可能是发布物；`.build-cache/` 只按当前引擎版本存 tgz，故该格在 CI 必然走在线取件档——此判断出自本地取件逻辑、非 CI 实测）。逐字轴值真源是 [build/assets/pins.json](./build/assets/pins.json) 的 `matrix`，本节只陈述语义。**CI 状态**：历史 6 次 run 全绿均在旧矩阵（`gh run list` 实测，最新 run id 45939871087，2026-11-27T04:25:38Z）；本 phase 矩阵尚未 push，其 CI 首绿仍待 push 后激活（本地 actionlint 已备，0 findings）。
```

相关契约行（发布链要用，不动）——

```markdown
 96: - `node build.mjs` 以 **exit 0** 收尾 = 唯一可信任的成功信号；成功后才允许 `npm run prepack` 进入发布链。
110: - **prepack**（package.json 实际契约）：`node build.mjs && node --test --test-concurrency=1 tests/*.test.mjs`——gates 内嵌 build。（…`--test-concurrency=1` 不可省：`tests/build-smoke.test.mjs` 会重建构建树，文件级并发会让其余套件读到半写的树。）
```

**编辑纪律:** ① `:16` 只在 test 增减时动（本 phase 默认不动）；哪怕是改日期/回填实测，也必须同提交保持
「预期 N」=「N/N」= 顶层注册行总数（77）三方相等，且**只允许一处** `预期 <数字>` 形态与**一处**等值 `N/N`
形态（⑯ 全文恰 1 处断言——`:99` 的 `exit 1/2` 不是等值自配对，别学那种写法）；② `:200` 的改写面 = 尾部
「CI 状态」句：七格首绿后回填新 run id + 日期（形态同现存「run id 45939871087，2026-11-27T04:25:38Z」），保留
「历史 6 次 run 全绿均在旧矩阵」史实；③ 别顺手改 `:194-195` 的升级/回滚示例硬值（deja 已登记 WR-01：与邻行
「禁止多处硬编码」纪律相左的既有 finding，不属本 phase 面）。

---

## 4. .planning/ROADMAP.md — 里程碑地图与 SC 收款线（in-repo，tracked）

**Role:** Phase 9 的 Goal/SC 与 Plans 计数；SC2 的「4 格矩阵」陈旧数字是本 phase 显式改写任务（09-CONTEXT:13）。
**Data Flow:** ① PLAN 生成 → `:173` `Plans: 0 plans` → `N plans complete`（+ Wave 列表，形态参照 08.1 `:152-161`）；
② ⑨的事实 → SC1/2 勾选与 `:65` 的「版本/CHANGELOG/README/pins 同步」回填；③ 改写任务本身 → `:64`（F-01）。
**最近类比:** `:163-173` 自身（`:170` 已是 7 格句式 = 改写目标串的现成来源）+ 08.1 wave 列表形态。
**Rewrite commit form:** F-01 的 5 条 `git log` 消息。

Phase 9 两块现形（逐字）——

```markdown
 60: - [ ] **Phase 9: 真实验证与发布** — `VER-02, VER-03`
 61:   - Goal: 在 3091 验证实例上做真实会话 UAT 并出 `1.23.0-1.dsh022` 发布候选（rev 按 `(gsd-ver, 行)` 计数——`BUILD.md` § 版本方案 ⑤；1.23.0 首发即 rev 1，见 `phases/06-gsd-1-23-0/06-CONTEXT.md` D-06）。
 62:   - Success criteria:
 63:     1. 真实会话调用读数与宿主同源（同 session / 同 `contextWindow`），灌入大内容跨过 50% 后 skill 在下一检查点给出腾挪 advisory
 64:     2. 回归门全绿：测试、4 格矩阵、72 skills、hooks 两行、`row-probe`、`check-pins`
 65:     3. 版本、CHANGELOG、README、pins 同步到发布候选并提交
          …
163: ### Phase 9: 真实验证与发布
164:
165: **Goal**: 在 3091 验证实例上做真实会话 UAT 并出 `1.23.0-1.dsh022` 发布候选（rev 按 `(gsd-ver, 行)` 计数——`BUILD.md` § 版本方案 ⑤；1.23.0 首发即 rev 1，见 `phases/06-gsd-1-23-0/06-CONTEXT.md` D-06）。
166: **Depends on**: Phase 6, Phase 7, Phase 8, Phase 8.1
167: **Requirements**: VER-02, VER-03
168: **Success Criteria** (what must be TRUE):
169:   1. 真实会话调用读数与宿主同源（同 session / 同 `contextWindow`），灌入大内容跨过 50% 后 skill 在下一检查点给出腾挪 advisory
170:   2. 回归门全绿：测试、回归矩阵全格（格数以 Phase 8.1 的 `pins.matrix` 为准）、72 skills、hooks 两行、`row-probe`、`check-pins`
171:   3. 版本、CHANGELOG、README、pins 同步到发布候选并提交
172:
173: **Plans**: 0 plans
```

**编辑纪律:** ① 只改 `:64`（对齐 `:170` 句式）、`:173`（Plans 计数）与收官勾选，Goal 文本不动；② SC2 含「4 格矩阵」
字样在 ROADMAP **全文恰此一处**（本次 grep 复核：`:170` 无、`:39`（Phase 8.1 SC2 的 07 描述）无——verifier 按旧文裁决
的撕扯点只有 `:64`）；③ Plans/Wave 列表在 plan 定稿后再写，先让 ROADMAP 与 09 目录 remark 同步（08.1 节奏：CONTEXT →
PLANs → tracking update）。

---

## 5. .planning/REQUIREMENTS.md — 判据原文（in-repo，tracked；「如需」档）

**Role:** VER-02 / VER-03 判据原文，本 phase 不动措辞；收官时勾选。
**Data Flow:** 收官证据（VER-02 双轨证据 + VER-03 回归门全绿）→ `:30-31` checkboxes、`:65-66` Traceability
`Pending → Complete`、`:75` footer 日期（可选）。
**最近类比:** 文件自身（`:14-25` 已勾选行的形态）。

现形（逐字）——

```markdown
 29: - [x] **VER-01**: 纯函数单测覆盖：`usedPct` 计算与四舍五入、`level` 四档边界（49.9/50/65/75）、缺失字段降级、阈值入参覆盖
 30: - [ ] **VER-02**: 真实会话 UAT：在 3091 验证实例里调用 `read_context_budget`，读数与宿主报告同源（同 session、同 `contextWindow`）；灌入大内容跨过 50% 后，skill 在下一个检查点给出腾挪 advisory
 31: - [ ] **VER-03**: 回归门不破：52+ 项测试全绿、回归矩阵全格、72 skills、hooks 两行、`row-probe` 通过、`check-pins --offline` 全绿
          …
 65: | VER-02 | Phase 9 | Pending |
 66: | VER-03 | Phase 9 | Pending |
```

**编辑纪律:** ① 措辞零改动——「52+ 项测试」按 `BUILD.md:16` 注册行数读（现行 77，09-CONTEXT:70 已有注记，判据不写死
新数字）；「回归矩阵全格」以 Phase 8.1 `pins.matrix` 七格为准（`:31` 原文即已同向，无需补注）；② D-03 前向注记的
**百分比口径**（`usedPct ≥ 50`、`level ≥ notice` + 下一检查点 advisory）是判据口径，落 SUMMARY 不落 REQUIREMENTS；
③ 本文件不是 D-07 点名处（「版本/CHANGELOG/README/pins 同步」不在这里），除 checkboxes/Traceability 外零必改。

---

## 6. gsdtest profile `cordis.patch.yml` — 运行时 overlay（runtime-only，不入仓）

**位置:** `~/.dsh/profiles/gsdtest/cordis.patch.yml`。**现状 = 不存在**（RESEARCH 实测 profiles 只有 `web`）——
首个动作是重建 profile（`dsh plugin --profile gsdtest add dsh-gsd`，裸名 → dist-tags.latest → 发布字节；CLI 对缺失
profile「initialized on first use」），overlay 随后生成。**分类:** runtime-only——不在仓、不改 git 状态（与
`/tmp/gsd09-*` 同列）。
**Role:** 双轨 UAT 第一轨（D-03 机制预验）的阈值压点：把 `read_context_budget` 四档门槛压到小值，便宜可重跑地走全
advisory 链；第二轨字面跨界终证不改它。
**Data Flow:** 发布字节内的根 `cordis.patch.yml` insert 行（`gsd` + `gsd-hooks-bridge` 两行，plugin add 时写入 profile
overlay）→ 编排器补 `config:` 覆盖块（**整行替换**语义，F-04）→ `dsh gsdtest --port 3091 --no-open --patch
/tmp/gsd09-probe.yml` 同 boot。阈值由 `index.js:49` 的 `config.contextBudget !== false` 门与
`registerContextBudgetTool(ctx, config.contextBudget ?? {})` 消费 → `context-budget-tool.js` 归一化。
**最近类比:** 根 `cordis.patch.yml`（tracked ✓）`insert:` 行形态 + `README.md:71` 的 config 示例（§1 摘录）——两者合成
覆盖块模板。

根 `cordis.patch.yml` 行形态（逐字，发布字节内；覆盖块 = 同一行加 config）——

```yaml
19: - insert:
20:     - id: gsd
21:       name: 'dsh-gsd'
22:     - id: gsd-hooks-bridge
23:       name: 'dsh-gsd/bridge'
24:       config:
25:         configPath: !!js "process.getBuiltinModule('node:path').join(process.getBuiltinModule('node:path').dirname(process.getBuiltinModule('node:module').createRequire(baseUrl).resolve('dsh-gsd/package.json')), 'config/gsd-hooks.json')"
26:         pluginRoot: !!js "process.getBuiltinModule('node:path').dirname(process.getBuiltinModule('node:module').createRequire(baseUrl).resolve('dsh-gsd/package.json'))"
27:         defaultTimeoutMs: 300000
```

**编辑纪律:** ① 覆盖块完整重述三字段（第一轨样例）：

```yaml
- insert:
    - id: gsd
      name: 'dsh-gsd'
      config:
        contextBudget: { noticePct: 5, warnPct: 6, criticalPct: 7 }
```

② 只覆盖 `gsd` 行——`gsd-hooks-bridge` 行不动（那是 row-probe 判定物，VER-03 两行 hook 证据面，改它会坏判据）；
③ `noticePct ≤ warnPct ≤ criticalPct` 必须成立（`normalizeThresholds` 对矛盾值结构化降级，`ctx-budget-probe.mjs:140-148`
的 BADTHRESHOLDS 先例）；④ `--dump-config` **非只读**（重写 `<profile>/cordis.yml` 且不 evaluate `!!js`）——对新建的
gsdtest 可接受、对 web 禁（D-08 + PROJECT.md 验证纪律）；⑤ 发布字节换装证据链加一条：`npm view dsh-gsd@1.23.0-1.dsh022
dist.shasum` × 本地 `npm pack` tgz sha1 逐字节相等（RESEARCH:133），防止把旧 file: 快照当发布字节。

---

## 7. `/tmp/gsd09-probe.yml` + 同 boot 探针模块 — runtime-only 证据面

**分类:** runtime-only——不入仓、不改 git 状态（同 `.planning/tmp/09-UAT-draft.md` 历史草稿与 Phase 08-skill 的
`/tmp/ctx8-evidence/` 先例；本 phase 落 `/tmp/gsd09-evidence/` + `/tmp/gsd09-pump/` 填充件 + `/tmp/gsd09-instance.log`）。
**Role:** D-05 一级证据（同源对照）探针：3091 会话内直接读宿主读数，与工具输出逐字段比对；宿主 GUI/展示面读数只作旁证，
截图转述不作一级证据。
**Data Flow:** 编排器（3080，基建协助方）预写 patch 与探针模块 → `dsh gsdtest --port 3091 --no-open --patch
/tmp/gsd09-probe.yml > /tmp/gsd09-instance.log 2>&1 &`（`--patch` = profile layer 之后的 extra patch-list overlay，
repeatable）→ 同 boot `apply(ctx)` 内 `ctx.on('agent/pre-step')` 拿 `payload.agent.session` → 裸读
`ctx.get('tokenMeter').contextPressure(session)` + `ctx.get('sessionProjections').snapshot(session,['contextPressure'])
.values.contextPressure.projectedTokens` ↔ 工具侧 `ctx.tools.get('read_context_budget').execute({}, { agent: { session } })`
背靠背 → `CTX9 DIFF` 单行 JSON 落盘 `/tmp/gsd09-evidence/probe-<sessionId>.jsonl` → SUMMARY 引用（文件名 + grep 判据 +
抽样行）。逐字段判据（D-05/RESEARCH:154）：`tool.pressureTokens - raw.pressureTokens === 0`、
`tool.contextWindow === raw.contextWindow`、`tool.usedPct === round1(pressureTokens/contextWindow*100)`、
`tool.projectedTokens === raw.projection.projectedTokens`、`tool.level` 与 thresholds 映射一致——全零即一级证据。
**最近类比:** `build/lib/ctx-budget-probe.mjs`（tracked ✓，机制同款；它是一次性 profile 的 SC1-4 取证探针，3091 版是
它的「同 boot 长驻 + 同 session」变体）。**行数勘误:** 该文件 184 行（不是提纲说的 ≤60 行）；关键形状 `:16-58` 逐字如下：

```js
16: // Usage（宿主进程必须靠 stdin 多活几秒，等工具异步注册完成）：
17: //   ( sleep 8; echo hi ) | DSH_HOME=$TMPH dsh --profile <p> --patch <probe-patch.yml> --json -
18: //   <probe-patch.yml> 的 insert 行里 name 用本文件的**绝对路径**（宿主把 isAbsolute(name)
19: //   转成 file:// URL，实测可行）。
20: //
21: // 证据纪律：只用 process.stdout.write（ctx.logger 在出厂组合里只入 buffer，Pitfall 4）；
22: // 每行以 "CTX7 " 前缀 + 一个空格开头、单行 JSON、无缩进不换行（下游 grep + 逐行
23: // JSON.parse）；不写任何文件、不 import 任何宿主包（barer checkout 里解析不到）。
24: //
25: // Exit codes: 0 六种证据行全部打印完成 / 1 任一证据行失败（CTX7 ERROR + label）。
26: // （本探针不沿用 row-probe 的 exit(2) 第三档语义。）
27: export const name = 'ctx-budget-probe'
28: export const inject = ['tools', 'sessions']
29:
30: const TICK_MS = 100
31: const MAX_TICKS = 40 // 40 × 100ms = 4000ms 轮询上限
32:
33: export function apply(ctx) {
34:   let errors = 0
35:   let settled = false
36:
37:   const print = (tag, value) => process.stdout.write(`${tag} ${JSON.stringify(value)}\n`)
38:
39:   const finish = () => {
40:     if (settled) return
41:     settled = true
42:     process.stdout.write('CTX7 DONE\n')
43:     process.exit(errors ? 1 : 0)
44:   }
45:
46:   const fail = (label, error) => {
47:     errors += 1
48:     print('CTX7 ERROR', { label, message: error && error.message ? error.message : String(error) })
49:   }
50:
51:   const getTool = () => ctx.tools.get('read_context_budget')
52:
53:   // 单行证据：一次真实读数。工具返回的值对象原样打印（含 source / compactionRatio）。
54:   const read = async (label, session) => {
55:     const value = await getTool().execute({}, { agent: { session } })
56:     print('CTX7 READING', { label, sessionId: session.id, value })
57:     return value
58:   }
```

`:60-184` 的其余形状（同读）：`seedRequest`（`request/context` 是 log-only，**不得**带 surfaceOp）/
`seedAssistantMessage`（第三个参数必须 `{ surfaceOp: 'append' }`，usage 是 `pressureTokens` 的 last-wins 槽位）/
`RATIO` 步（`ctx.get('compaction').config.thresholdRatio`，非 compaction-basic 后端记 null——42% 复核的机器落法同源）/
`BADTHRESHOLDS` 步。3091 版差异：不用 `process.exit` 早退（长驻同 boot）、改用 `ctx.on('agent/pre-step')` 订阅、
证据写文件、前缀换 `CTX9 `。

**编辑纪律:** ① 长驻探针**写文件**不改 web stdout（Phase 7 IN-03 早退截断教训）；② 差分断言只承诺背靠背对（F-05）；
③ 时序语义：`pressureTokens` 只计 prompt 侧、「下一 request 报 usage 才前进一步」、看不见 compaction——agent 真实调用与
探针取样的数值差如实记录（monotonic，不冒充精度）；④ 42% 复核同一探针打
`ctx.get('compaction').config.thresholdRatio` + `headroomTokens`，按
`floor(min(window*ratio, window - reservedOutput - headroomTokens))/window` 现场重算对照 README zh:68/en:175 例证锚；
⑤ `/tmp/gsd09-pump/` 填充件（3-4 个 ~1MB 纯文本）只作成本预算，**不写死 200k/100k 硬值入判据**（D-03 前向注记：跨档目标
= `ceil(UAT 会话实测 contextWindow × 50%)`，现场 1M 窗 ≈ 500k+ tokens）。

---

## 8. 计划工件族 `09-*-PLAN.md` 等（本 phase 目录，自我参照）

**Role:** 本 phase 的计划/小结/验证链（`09-PATTERNS.md` 本文件即其一）。
**Data Flow:** `09-CONTEXT.md`（8 条锁定决策）+ `09-RESEARCH.md`（事实锚全集）+ 本 PATTERNS → `09-0X-PLAN.md` →
`09-0X-SUMMARY.md` → `09-SUMMARY.md` → `09-VERIFICATION.md`；执行序 = RESEARCH:61-66 的 1-6 步直译成任务依赖边。
目录现状（tracked 已验）：`09-CONTEXT.md` / `09-RESEARCH.md` / `09-DISCUSSION-LOG.md` / `09-VALIDATION.md` 已在。
**最近类比:** 08.1 目录同构系列（命名序列 `08.1-01..04-PLAN.md` + 每计划 SUMMARY + `08.1-SUMMARY/VALIDATION/
VERIFICATION/SECURITY`，全部 tracked ✓；07 与 08-skill 同款）。ROADMAP `:173` 的 Plans 计数随定稿回写。

**编辑纪律:** ① 计划内显式包含三件被 09-CONTEXT 点名的前置任务：ROADMAP SC2 改写（F-01）、gsdtest profile 重建
（RESEARCH 事实 #1：真空，先建后装）、npm 鉴权人类 `npm login` 检查点（事实 #2 E401）；② 发布次序链的依赖边显式成文
（09-CONTEXT:133：文档同步 → 本地 VER-03 → push → GHA 七格首绿 → npm publish → 7 分钟传播窗口 → 3091 换装重启 → 发布
字节 UAT → Release + dshmarket PR + deprecate 同刻 → 收官转交）；③ 判据公式化不硬编码（D-03 百分比口径、D-06 只认
新矩阵 run、exit code 不作判据）；④ 引用 08.1/07 目录只读，不让模板抄写触碰用户 dirt。

---

## 9. 文档锚纪律 — `tests/docs-consistency.test.mjs` 断言网（tracked ✓；本 phase 的全部文字编辑都在这张网内）

**Role:** 每-commit 秒级反馈回路的静态防线；对 Phase 9 而言它是「文档编辑的护栏清单」。**Data Flow:** 断言只读
README/BUILD/CHANGELOG/package.json/pins 的字节，值**读自 pins 与 parseVersion**（`check-pins.mjs` 单一真值导入，见
`:27`），不写任何文件。**最近类比:** 无——它是锚源自身；PLAN 里每条文档任务都应带「其 ①-㉑ 锚编号」的验证列。

与 Phase 9 编辑直接相关的锚（本次全读；断言语义逐字）——

```js
133: const CHANGELOG_SECTIONS = ['Added', 'Changed', 'Deprecated', 'Removed', 'Fixed', 'Security']
135: test('⑧ CHANGELOG 首条目版本与 package.json.version 等值，小节名在六类闭集内', () => {
137:   const m = /^## \[([^\]]+)\] - (\d{4}-\d{2}-\d{2})$/m.exec(changelog)
138:   assert.ok(m, 'CHANGELOG.md 缺少 "## [<version>] - <YYYY-MM-DD>" 形态的首条目')
139:   assert.equal(m[1], pkg.version, 'CHANGELOG 首条目版本与 package.json.version 漂移')
140:   assert.equal(m[1], '1.23.0-1.dsh022')
141:   const heads = [...changelog.matchAll(/^### (.+)$/gm)].map((x) => x[1].trim())
142:   const bad = heads.filter((h) => !CHANGELOG_SECTIONS.includes(h))
143:   assert.deepEqual(bad, [], `CHANGELOG 出现非 Keep a Changelog 小节名: ${bad.join(', ')}`)
145: })
```

```js
118: test('⑥ Pitfall 7 哨兵：发布态——version 已迁新方案且 private 键已移除', () => {
119:   assert.equal(pkg.version, '1.23.0-1.dsh022')
120:   assert.ok(
121:     !('private' in pkg),
122:     'package.json 仍有 private 键 ⇒ 发布态未成立…'
125: })
```

```js
519:   const declaredHits = [...buildMd.matchAll(/预期\s+(\d+)/g)].map((m) => m[1])
521:     `BUILD.md 里「预期 <数字>」的形态应恰 1 处…`
527:   const selfPairs = [...buildMd.matchAll(/(\d+)\s*\/\s*(\d+)/g)]
530:     `BUILD.md 里「N/N」自配对形态应恰 1 处…`
536:     `BUILD.md 的两处活体计数互相矛盾：「预期 ${declared}」vs「${selfPairs[0]}/${selfPairs[0]}」…`
546:   const REGISTRATION = /^test(?:\.(?:skip|todo|only))?\(/
555:     `BUILD.md:16 的活体计数已过期：它写 ${declared}，而 tests/*.test.mjs 的实际顶层注册行总数是 ${actual}…`
```

其余与 Phase 9 相关的锚一览（PLAN 验证列素材）——

| 锚 | 目标 | 形态（本次读自测试件） | Phase 9 影响 |
| -- | -- | -- | -- |
| ③ `:74-85` | README/BUILD 全部 `dsh-gsd@` 示例 | 逐一 `parseVersion` ≠ null | 状态句新叙事只能引 `1.23.0-1.dsh022` |
| ⑤ `:102-116` | refuse-by-design | `dsh-gsd@` 后必须数字开头；`dsh-gsd@latest` 零出现 | 裸名安装句别加 tag |
| ⑨ `:147-189` | 徽章与致谢 | shields.io 恰 2 枚、全在首个 H1 前；双语各含 THIRD-PARTY-NOTICES 链接与 MIT | 状态句改写不动头部 |
| ⑫ `:284-325` | 裸名 install 串 | README 整行 zh/en 各 1、canonical 逐字节；dshmarket README ≥1 | 双语同步忌复制粘贴错半 |
| ⑰ `:605-643` | 双层分工/42% | 每半含 `42%`/`65536`/`128k`/`131072` 等 + 算术相容自检 | 不碰 `:56-71` 段 |
| ⑲ `:647-664` | 无闸声明 | 每半含 `engines.dsh`/`"*"`/allow-version 等 | 只读 |
| ⑳ `:668-682` | 实测建议表 | 六行逐字 = `pins.tested × pins.version`，双语表头在场 | D-07 的对照表复核即此 |
| ⑬ `:350-358` | publishConfig | `{ registry: 'https://registry.npmjs.org/', tag: 'latest' }` 精确形 | 别动 package.json |
| ② `:57-72` | engines.dsh + 对照表锚 | 值读自 pins.tested / pins.lines['022'].dshRange | 只读 |

---

## 10. 判据→文件落点速查（PLAN 编验证列的即用表）

| 判据（非 exit code） | 证据命令/面 | 落点或引用文件 |
| -- | -- | -- |
| `pins: all consistent (line dsh022)` | `node build/lib/check-pins.mjs --offline` | pins.json / package.json / BUILD.md:198 |
| `gates: all passed (A/B/C)`（`(72 total)`） | `npm run prepack`（`node build.mjs` 内嵌） | BUILD.md:26/:109 |
| 注册行 77 全账 + pass/skip 与 :16 一致 | `npm test`（`--test-concurrency=1`） | BUILD.md:16 |
| GHA 七格首绿（只认新 run） | `gh run view … --json conclusion` | BUILD.md:200 回填 + ROADMAP SC2 |
| 裸名换装为发布字节 | `npm view … dist.shasum` × 本地 tgz sha1 相等 | §6/§7 |
| 同源读数一级证据 | 探针 `CTX9 DIFF` 全零 | /tmp/gsd09-evidence/ |
| 跨 50% advisory | `"name":"read_context_budget"` ∧ `"level":"notice"`+ ∧ 锚串「由用户开新会话继续」∧ 无 `kind:error` | session 记录行级 grep（百分比口径，写 SUMMARY 不写 REQUIREMENTS） |
| 两行 hooks | `node build/lib/row-probe.mjs --profile ~/.dsh/profiles/gsdtest --dsh 0.2.2-rc.5` | cordis.patch.yml:19-27 |
| 发布回执 | `npm view dsh-gsd dist-tags --registry=https://registry.npmjs.org/` → `latest: '1.23.0-1.dsh022'` | CHANGELOG dated 条目 + README 状态句 |

---

*Phase: 9-real-uat · Pattern map generated 2026-12-01 · tracked-source gate 10/10 verified*
