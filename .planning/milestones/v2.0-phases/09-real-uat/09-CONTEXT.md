# Phase 9: 真实验证与发布 - Context

**Gathered:** 2026-12-01
**Status:** Ready for planning

<domain>
## Phase Boundary

本 phase 是 v2.0 里程碑收官:在 3091 验证实例上做**发布字节上的真实会话 UAT**(VER-02),跑完**回归门**(VER-03),然后**真实发布** `1.23.0-1.dsh022` 并同步发布面文档(ROADMAP SC3)。发布动作全量入 phase:npm 真发(latest)+ GitHub Release + dshmarket 目录版本 PR + `1.20.1-1.dsh022` deprecate 同刻(08.1 D-05 已登记)。

顺序锁定:**先发布,后 UAT**——3091 从 registry(裸名→`dist-tags.latest`)换装发布字节再开真实会话;若 UAT 暴露问题,按 BUILD.md 版本方案⑤ 发 `1.23.0-2.dsh022` + deprecate 1 引导。

需求 ID:`VER-02`、`VER-03`(`.planning/REQUIREMENTS.md:30-31`)。**注意:ROADMAP Phase 9 SC2 的「4 格矩阵」是 Phase 2 的旧数字**——回归矩阵格数以 Phase 8.1 的 `pins.matrix`(7 格)为准(PROJECT.md:40 与 REQUIREMENTS VER-03「回归矩阵全格」同向);plan 必须含对 ROADMAP SC2 措辞的同步改写任务,否则 verifier 按旧文裁决会撕(既往每 phase 同款纪律)。

不新增任何功能;不碰 Phase 7/8/8.1 已定文案与工具语义;不升级 web/headless 主 profile(D-08)。

### 归属本 phase 的继承收口项(全部已有人口,不是新范围)

- `08-UAT.md` Deferred Follow-Ups 3 条(08-skill 显式移交 Phase 9 VER-02):①真实会话波界触发 + 三级 advisory 行为级验证;②双层分工行为对照与 42% 宿主常量时效复核;③`/gsd-health` Context self-check 端到端报告真跑。
- 3091 重启与真机 UAT(07-CONTEXT D-12 判给 Phase 9):3091 当前仍是旧插件形态,需换装发布字节 + 重启。
- CI 七格 first-green 首次 push 复核(BUILD.md:200 在档:历史 6 次绿全是旧四格矩阵)。
- `1.20.1-1.dsh022` deprecate(08.1 D-05 登记「与发布同刻」,当前仍是 latest)。
- README 状态句过时(DOC-01 backlog)与「版本/CHANGELOG/README/pins 同步」(SC3)。

</domain>

<decisions>
## Implementation Decisions

### 发布面与顺序

- **D-01 — 发布面全量入 phase:**
  npm 真发 `1.23.0-1.dsh022`(`publishConfig.tag: latest` 自动成为 `dist-tags.latest`)+ GitHub Release + dshmarket 目录版本 PR + `1.20.1-1.dsh022` deprecate 同刻。— **Reversibility:** one-way — npm 发布字节不可变,发布后发现问题只能新 rev + deprecate 引导(registry 版本不可撤销);dshmarket PR 是其中唯一可关闭撤回件。
- **D-02 — 先发布、后 UAT,判决只落在发布字节上。**
  顺序 = npm 真发 → 3091 `dsh plugin add dsh-gsd`(裸名→latest)换装 + 重启 → 发布字节上跑真实会话 UAT。发布传播窗口按 PROJECT.md 硬教训 4:回执到版本可读约 7 分钟,**一次 404 不判红**。若 UAT 判失败:按版本方案⑤ 发 `1.23.0-2.dsh022` + deprecate 1 引导,不试图「修 registry」。— **Reversibility:** one-way — npm 发布不可撤销;顺序本身决定证据面(v1.0 Phase 5「7 条 live 用例在发布字节上」先例 + 硬教训 2「产物能否被宿主消费必须走真实消费路径」)。

### 3091 UAT 触发形态

- **D-03 — 跨档触发双轨:** 第一轨用 `config.contextBudget` 阈值覆盖(或工具入参)把跨档门槛压到小值,同一机制快速验证 advisory 链路(便宜、可重跑);第二轨按 VER-02 原文字面灌大内容跨真实 50% 终证。两档证据都入 SUMMARY;**终证以字面跨界为准**,阈值覆盖只做机制预验。
  - **前向注记(2026-12-01,plan-phase 期间用户裁定)**:跨界判据按**百分比口径,不写死绝对量**——终证 = 工具自己的读数 `usedPct ≥ 50`(实测窗口的百分比、`level ≥ notice`)+ 同一会话下一个检查点出现腾挪 advisory;灌入多少内容由 UAT 会话的实测 `contextWindow` 决定(预算推导公式 `ceil(实测窗口 × 50%)` 只作成本估算:现场 1M 窗 ≈500k+ tokens、200k 窗 ≈100k+ tokens,均不入判据)、随宿主窗口演进而自适。plan/SUMMARY 不得将「200k ↔ 100k」这类硬值写进判据。
- **D-04 — 驱动分工(狗食路径):** 编排器备料(任务文案 + 取证口径),用户在 3091 开新会话下达一次任务,由 3091 的 agent(本插件自驱动,v1.0 同款狗食)自然跑 GSD 流程在波界/检查点触发 advisory;3080 主实例只做基建协助(PROJECT.md dogfooding 约定)。
- **D-05 — 同源证据形态:** 一级证据 = 探针逐字段对照(Phase 7 D-15 手法:3091 会话内直接读 `ctx.tokenMeter.contextPressure` + `sessionProjections`,与工具输出逐字段比对——同 session、`contextWindow` 相等、`pressureTokens` 差分 0,输出落盘可重跑);宿主 GUI/展示面可见读数作旁证。截图转述不得作一级证据。

### 回归门与 CI 首绿

- **D-06 — GHA 七格 first-green 为硬闸。** `compat-matrix.yml` 七格形态从未在 GHA 跑过(历史 6 次绿全是旧四格矩阵,BUILD.md:200),push 后必须等到**新矩阵**首次 run 全绿(不含旧矩阵 run)。网络按 PROJECT.md 推送纪律(`gh auth git-credential` + 显式 https,抖动降级 `-c http.version=HTTP/1.1`);真无法打通则该收口项**显式挂起入 SUMMARY、不计绿**,不冒充。
- **D-07 — 发布面文档同频 + 顺手收 DOC-01。** SC3 的「版本/CHANGELOG/README/pins 同步」落地为:CHANGELOG 定稿发布条目(带日期)、README 状态句改写(v2.0 已发布、对照表行先导 `1.23.0-1.dsh022`)、pins 已就位复核(现已是候选串);README 过时状态句(DOC-01)在本 phase 收口,发布叙事必须真实。
- VER-03 其余项(全量测试 / 72 skills / hooks 两行 / `row-probe` / `check-pins --offline`、`--test-concurrency=1`)按既定证据纪律机械执行:exit code 永不作判据、判据 = stdout 标记行 grep、一次性 `mkdtemp('/tmp/dsh-uat-')` 判据、registry 显式 npmjs.org。

### web/headless 更新时机

- **D-08 — 主 profile 不随本 phase 升级。** 照 v1.0 DEV 惯例「milestone 稳定后另行安装」:3091 发布字节 UAT 通过即示意 milestone 收官转交,web/headless 升级是 milestone 收尾动作;web 就是当前 3080 会话所在 profile,本 phase 动它 = 原地重启打断自己。本 phase 只动 3091。

### Claude's Discretion

- npm publish / GitHub Release / dshmarket PR 的具体回执门、tag 与提交组织(Release notes 取自 CHANGELOG 条目)
- 双轨 UAT 探针脚本的落法(沿用 ctx7/ctx8probe 手法)与证据文件布局
- CI 首绿等待期间的并行安排(如先跑本地 VER-03 全量回归门)
- CHANGELOG 发布条目粒度与日期、README 具体措辞(硬约束:docs-consistency 锚同步、双语)

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### 判据与路线图(本仓)

- `.planning/REQUIREMENTS.md` — VER-02(真实会话同源 UAT 与 50% 后下一检查点 advisory)、VER-03(回归门全量:测试/矩阵全格/72 skills/两行 hooks/row-probe/check-pins)原文;VER-03「52+ 项测试」按注册行数读(`BUILD.md:16` 现行 77)
- `.planning/ROADMAP.md` § Phase 9 — Goal(发布候选 `1.23.0-1.dsh022`,rev 按 `(gsd-ver, 行)` 计数)与 SC1-3;**SC2「4 格矩阵」是旧数字,plan 需改写为 pins.matrix 七格口径**(既定纪律:对照 PROJECT.md:40 / VER-03)
- `.planning/PROJECT.md` — Core Value、dogfooding 约定(3080 基建协助/3091 驱动)、推送与 registry 纪律、四条硬教训(真实消费路径 / exit code 不作判据 / 7 分钟传播窗口)、`engines.dsh "*"` 当代编排、Backlog(DOC-01、CI 未设 DSH_UAT_LIVE)
- `.planning/phases/08-skill/08-UAT.md` § Deferred Follow-Ups — 3 条移交项原文(本 phase 收口)

### 前序决策(沿用,不重开)

- `.planning/phases/08.1-bridge-compat-ownership/08.1-CONTEXT.md` D-05 — deprecate 同刻登记与执行序(先 `npm view 1.23.0-1.dsh022` 可读 → 传播窗口重试 → deprecate 消息指向当刻版本);D-03 七格矩阵来源(阳性备忘全覆盖、零 reject 格、负向由 doctored fixture)
- `.planning/phases/08-skill/08-CONTEXT.md` — D-03(换会话主体句式「由用户开新会话继续」,UAT 交接路径依赖)、D-11(证据层级与 Phase 9 移交)、42% 例证复核入口
- `.planning/phases/07-context-budget-tool/07-CONTEXT.md` — D-12(3091 重启与真机 UAT 归 Phase 9)、D-15(探针手法)、D-17(非递减断言形态)
- `.planning/phases/06-gsd-1-23-0/06-CONTEXT.md` — D-05/D-06(版本串形态与 rev 计数;pins 已是 `1.23.0-1.dsh022`)

### 构建与发布面(本仓)

- `BUILD.md` § 版本方案⑤(:166-179)— rev/线号编码、`022` 行语义、7 格矩阵口径;:199-200 — matrix 轴语义与 CI 状态(最后一次旧矩阵绿 run id `45939871087`);:16 — 活体计数纪律(唯一可改写计数行)
- `build/assets/pins.json` — 版本/矩阵/实测备忘单一真源(`version: 1.23.0-1.dsh022`、`matrix.dsh` 六值 × `matrix.gsd` 两项 = 7 格)
- `.github/workflows/compat-matrix.yml` — 七格矩阵 workflow(首绿对象)
- `build/lib/{row-probe,compat-probe,check-pins}.mjs` — 回归门三探针
- `tests/`(`uat-harness.test.mjs` ①② live 用例、`compat-matrix.test.mjs`、`version.test.mjs`、`docs-consistency.test.mjs` 等)— VER-03 执行面
- `package.json` — `publishConfig.tag: latest`、`exports`/`files`(待发布形态已含 `bridge.js`)
- `README.md` / `CHANGELOG.md` — D-07 发布面同步处(DOC-01)

### 背景事实

- `../teamclaw-context-control-dsh-gsd-analysis.md` — v2.0 来源专题;本 phase 只作背景
- dshmarket 目录仓库(v1.0 PR [#18793](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/18793) 已合并)— D-01 的版本 bump PR 落点
- npm registry 纪律:本机默认镜像 `registry.npmmirror.com` 只读滞后,读写一律显式 `--registry https://registry.npmjs.org/`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets

- **`build/lib/row-probe.mjs`** — 「真装一次 + 按宿主规则验两行是否被禁」进程外证据;3091 换装后两行 hook 复核直接复用
- **`build/lib/compat-probe.mjs` / `compat-matrix.yml` 七格** — 回归矩阵执行面;CI 首绿的判定物
- **Phase 7 D-15 探针手法**(一次性 profile 内读 `ctx.tools.schemas()` / 直接读 `ctx.tokenMeter`)— D-05 同源对照沿用
- **`tests/uat-harness.test.mjs` ①② live 用例**(`DSH_UAT_LIVE` 门控)— CI 恒 skip 的既有先例,本 phase 的真实会话 UAT 是它们的终态形态
- **`build.mjs` gates A/B/C + `check-pins --offline`** — 回归门既有入口
- **一次性 `mkdtemp('/tmp/dsh-uat-')` 判据纪律(Phase 5/7)** — 判据环境;真实 `~/.dsh` 只读

### Established Patterns

- **证据纪律**:exit code 一律不作判据;判据 = stdout 标记行 grep / 探针输出落盘逐字段;`--dump-config` 非只读
- **发布先例(v1.0)**:Phase 5「UAT 在发布字节上」(7/0/0)+ npm `latest` + GitHub Release(`prerelease=false`)+ dshmarket PR;发布 commit 先例 `a0529ac`
- **活体计数**:`BUILD.md:16` 唯一允许改写的计数行,test 增量同提交改实测值
- **单一真值**:pins.json → package.json / README / CI / BUILD.md 同向,check-pins 夹逼
- **推送/registry 纪律**:`git -c credential.helper= -c credential.helper='!gh auth git-credential' https://...`;registry 显式 npmjs.org;npm 传播窗口 7 分钟一次 404 不判红

### Integration Points

- **3091(gsdtest profile)**:发布后 `dsh plugin add dsh-gsd`(registry 裸名→latest)→ 重启 → 真实会话 UAT;重启与换装是本 phase 第一道真实消费路径
- **npm 发布链**:`node build.mjs`(exit 0)→ `npm run prepack` → `npm publish --registry https://registry.npmjs.org/`;deprecate 同刻按 08.1 D-05 序
- **GitHub 面**:push(合并本 phase 全部提交)→ GHA 七格首绿 → Release;dshmarket 单文件 PR
- **`cordis.patch.yml` 两行**(`gsd` + `gsd-hooks-bridge` = `dsh-gsd/bridge`)— row-probe 判定物

</code_context>

<specifics>
## Specific Ideas

- **08-UAT.md 三条 deferred 原文**(本 phase 判据,plan 直接引用):①「真实会话波界触发与三级 advisory 行为级验证」;②「双层分工行为对照与 42% 宿主常量时效复核(42% 算术一致性已由 ⑰ 白盒锁)」;③「/gsd-health Context self-check 端到端报告(三子项已全锁于 ⑱)」
- **发布次序链**(由 D-02/D-06 推导,plan 应显式成任务依赖):版本/文档同步 → 本地 VER-03 全量回归门 → push → GHA 七格首绿 → npm publish → (7 分钟传播窗口)3091 换装重启 → 发布字节 UAT → GitHub Release + dshmarket PR + deprecate 同刻 → 里程碑收官转交
- **CI 旧矩阵最后绿**:run id `45939871087`(2026-11-27T04:25:38Z)——本 phase 判据只认新矩阵 run,旧 run 不计
- 发布候选版本串已在源树(`pins.json version = 1.23.0-1.dsh022`,Phase 6 落定),发布条目只需 CHANGELOG 日期 + README 叙事

</specifics>

<deferred>
## Deferred Ideas

- **启动时对未实测 dsh 版本打 advisory 日志**(08.1 候选加固:装得上且不装哑巴)——若本 phase 真实 UAT 暴露出「静默坏钩子」体验差,另起小任务;不在本 phase 判据
- **CI ①② live 用例设 `DSH_UAT_LIVE`**(PROJECT.md Backlog:CI 恒 skip)——本 phase 的真实会话 UAT 在 3091 完成,不等于 CI live;是否在 CI 开启另行裁决
- **web/headless 主 profile 升级** → milestone 收尾动作(D-08),本 phase 不执行
- **code-review open advisory(IN-01/02/03)**、`0.0.0-stage` E404 无果项——用户未授权,不在本 phase

</deferred>

---

*Phase: 9-真实验证与发布*
*Context gathered: 2026-12-01*
