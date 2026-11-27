---
phase: 06-gsd-1-23-0
reviewed: 2026-11-27T17:10:26Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - .github/workflows/compat-matrix.yml
  - BUILD.md
findings:
  critical: 0
  warning: 2
  info: 1
  total: 3
  necessity: 0
status: issues_found
---

# Phase 06: Code Review Report

**Reviewed:** 2026-11-27T17:10:26Z
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

**审查者身份（强制披露，D-03 证据纪律）：** 本次 reviewer 角色由**派发方 agent 内联执行**，不是独立的 `gsd-code-reviewer` 子代理。原因与本轮约束：DSH 运行时不把 `agents/*.md` 注册为子代理类型（`init.code-review` 的 `agents_installed: false`，`missing_agents` 含 `gsd-code-reviewer`），且本会话的子代理委派额度已用尽（`subagent` 剩余层级 0）。按 `gsd-code-reviewer.md` 的 `<role>` / `<required_reading>` / `<config>` 契约原文执行审查，产出仍符合 REVIEW.md 唯一 schema；但「谁判的」与独立派发不等价，读者据此折算权重。

**文件作用域来源：** Tier 2（`*-SUMMARY.md` 的 `key_files` 抽取）得到 9 条路径，经 D-03 排除（`.planning/*`、`*-SUMMARY.md`、`*-VERIFICATION.md`）后余 2 条源码；Tier 3 的 `gsd_run check evaluation-scope --phase 06` 返回 `status: resolved`、`source: task-commits`、`files` 恰为同样 2 条，`outsideUnion` 为空，故 #2666 交叉核对**未追加**任何文件。两条独立路径同值，且与 `git diff 46c7d9c..HEAD -- . ':!.planning'` 逐字节一致（`2 files changed, 5 insertions(+), 1 deletion(-)`）。本轮未发现 `06` 范围之外的源码改动。

**未纳入审查：** `.planning/` 下全部 phase 产物按 D-03 排除，仅作判据背景读取，**未作为源码审查**。

**解析器注记（`unparsedSummaries`）：** resolver 报告 `06-03-SUMMARY.md`、`06-04-SUMMARY.md`、`06-SUMMARY.md` 的 Task Commits 段未能抽出 commit id，其工作不在 union 内。此警告不改变本轮作用域：上述 3 份 SUMMARY 的 `key_files` 已由 Tier 2 抽取（全部为 `.planning/` 产物，被排除），且 phase 的非 `.planning` 源码 delta 已由 git diff 独立证实仅 2 文件。

**结构性前置：** 未提供（`fallow_enabled: false`，`section_manifest.included` 不含 `structural-pre-pass`）。故本报告无 `## Structural Findings (fallow)` 段，下述全部为 narrative findings。

**总体判断：** 本 phase 的源码 delta 是**纯注释 + 纯文档**（workflow 内 4 行 YAML 注释块 + `BUILD.md` 单行改写），无功能代码、无数据流、无鉴权/注入面改动，因此无 Critical。语言相关检查（JS/Shell）与 CI/CD 检查（`cicd-review-patterns.md` 八项）逐项过一遍后：job 有 `timeout-minutes: 30`（`compat-matrix.yml:15`）、action 均为版本 tag 固定（`:32`/`:34`）、无 `continue-on-error`、无静态云凭据、`npm install --no-save --ignore-scripts --no-package-lock` 属「全局工具安装」负空间，不构成 finding。本轮实测 `actionlint .github/workflows/compat-matrix.yml` **rc=0（0 findings）**，`tests/docs-consistency.test.mjs` + `tests/compat-matrix.test.mjs` **25/25 pass**，与派发方给定的事实一致。

保留的 3 条 finding 全部集中在**该 delta 自身引入的文档事实契约**上：本 phase 修的正是「`BUILD.md:201` 写错矩阵轴值」这一个病（`06-AUDIT.md` A18），所以审查重点是「新文本会不会再烂一次」以及「改写过程是否顺手删掉了真话」。

**necessity 已评估（standard 深度要求）：0 条。** 按 `necessity-review.md` 的五类子型逐一对照，本轮 delta 无「防御不可能状态」「他处已防」「照搬模式」「幽灵需求」「无实例化泛化」——注释块与文档句不构成可执行守卫，无 subtype 可落。

## Warnings

### WR-01: BUILD.md:201 硬编码 4 个轴值版本串，与本行上方 :200 的「禁止多处硬编码」自相矛盾且无 gate 兜底

**File:** `BUILD.md:201`
**Category:** drift-surface（维护性/健壮性）
**Issue:** 新写入的 `BUILD.md:201` 一次性写死 4 个版本串——`0.2.2-rc.5`、`0.2.1-rc.5`、`1.23.0`、`1.20.1`。而**紧邻上一行** `BUILD.md:200` 的同一节纪律原文是「改值永远先改 pins.json 单点，**禁止在多处硬编码行号/版本（漂移面）**」。同一节内，规则行与规则的下一条实例互相拆台。

可证性（不靠判断，靠检索）：

- 没有任何测试读 `BUILD.md:201` 的矩阵轴值。`tests/compat-matrix.test.mjs:43` 的 gate ② 只把 **workflow** 的格集合与 `pins.matrix` 笛卡尔积做双向精确等值；`tests/docs-consistency.test.mjs:62` 的 gate ③ 只校验 `dsh-gsd@` 示例能被 `parseVersion` 拆解，`:75` 的 gate ④ 只哨兵迁移前旧编码串。本轮实测 `grep -rn "matrix 轴语义" tests/ build/` **零命中**。
- 于是 `BUILD.md:200` 的 refresh 手续 ②（刷新 `pins.json` 的 `lines.<new>` 与 `matrix.dsh` 轴）与引擎版本递增（⑤ 发新版本）都会让 `BUILD.md:201` **静默变旧**，且没有任何 gate 会红。这正是 `06-AUDIT.md` A18 记录的病根（旧文本的 `0.2.2-rc.1` / `1.19.0` 与 `pins.matrix` 矛盾）——本 phase 修好了病灶，但把同一形态的复发面重新种了回去。
- 缓解项（据实计入，故不升 Critical、不列 BLOCKER）：该行已带指针句「逐字轴值真源是 build/assets/pins.json 的 matrix，本节只陈述语义」。这降低了误导读者的概率，但不消除陈旧事实被读者当真的风险，也不改变「无 gate」这一机器事实。

**已覆盖它的既有 gate：无。** 最近的三条相关 gate 都不触达该行——`compat-matrix ②` 只覆盖 workflow 文件，`docs-consistency ③/④` 只覆盖 `dsh-gsd@` 示例文法与迁移前旧串。
**Fix:** 二选一（前者更符合 :200 的单点真值纪律）：
① 去掉 4 个逐字版本串，只留语义 + 指针，例如「dsh 轴 = `pins.matrix.dsh` 两行（后一行为负向格）；gsd 轴 = `pins.matrix.gsd` 两项（`[0]` 当前引擎、`[1]` 上一版引擎，后者为构建管线回归档）」；
② 若要保留可读的具体值，则补一条 gate：读 `BUILD.md:201` 的 4 个版本串，与 `pins.matrix.dsh` / `pins.matrix.gsd` 做集合等值断言（形态比照 `compat-matrix.test.mjs` gate ②），使下一次刷新时该行必红而不是静默漂移。

### WR-02: 整行改写删掉了「CI 首绿时点归 Phase 3」这句全仓唯一记录，同时新文本新增了对 CI 行为的断言

**File:** `BUILD.md:201`
**Category:** documentation-regression（信息丢失）
**Issue:** 旧行以「**CI 首绿时点归 Phase 3**（workflow 本地 actionlint 0 findings 已备，push 后激活）。」结尾；`git diff 46c7d9c..HEAD` 显示该整行被替换，这个从句随之消失，且**未在任何其他地方重新出现**——本轮实测 `grep -rn "首绿"`（排除 `.planning/` 与 `node_modules`）**零命中**。

两件事叠在一起才成为 finding：

1. 该句是仓库内**唯一**记录「compat-matrix 尚未在 CI 跑绿、仅本地 actionlint 已备」的位置。删掉后，读者无从得知这个 workflow 的 CI 状态。本轮在 `06-VERIFICATION.md` / `06-VALIDATION.md` 中检索「首绿 / CI 未 / 未跑过 CI / push 后」均**无命中**，即 phase 产物也没有接手这条状态。
2. 与此同时，新写进 `BUILD.md:201` 与 `compat-matrix.yml:21` 的文本**新增**了一个正向 CI 行为断言：「故该格在 CI 必然走在线取件档」。即：一边删掉「CI 还没跑过」的老实话，一边新增「CI 里必然如何」的断言。该断言本身经核实为**真**（`.build-cache/` 被 `.gitignore:9` 忽略 ⇒ CI 无缓存目录；`build.mjs:273` 的缓存路径按版本命名 `opengsd-gsd-core-${GSD_VERSION}.tgz`，1.20.1 格无对应 tgz ⇒ 落到 ④ 在线 `npm pack`），所以本条**不是**「写了假话」，而是**可读状态的不对称**：读者会以为 CI 行为已被 CI 自身证实。

**已覆盖它的既有 gate：无。** CI 是否跑绿不是静态套件可断言的对象，`tests/*.test.mjs` 全部本地执行。
**Fix:** 在新行末尾补回一句状态，例如「（该 workflow 的 CI 首绿时点仍归 Phase 3：本地 actionlint 0 findings 已备，push 后激活）」；或在 `06-VERIFICATION.md` 里显式承接这条状态并在 `BUILD.md:201` 保留指针。若确认 CI 已跑绿，则改写成已绿的事实并给出 run 证据指针——两种写法都比「静默删除」可核查。

## Info

### IN-01: D-07 的「构建管线回归档」语义只存在于 YAML 注释里，运行时可观测面不区分 gsd 轴两格

**File:** `.github/workflows/compat-matrix.yml:64`
**Issue:** D-07 的核心交付是把 gsd 轴第二格定性为「构建管线回归档、非支持声明」（`compat-matrix.yml:18-21` 的 4 行注释）。但这层语义**只**活在注释与 `BUILD.md:201` 的散文里，而运行时可观测面（job/step 名）对两格完全同形：`:64` 的 `- name: build + gates（GSD 轴，gate A/B/C 内嵌）` 在 `1.23.0` 格与 `1.20.1` 格都渲染成同一个名字。后果是一个 `1.20.1` 格变红时，Actions UI 上它与 `1.23.0` 格变红不可区分，读者必须打开 YAML 才知道哪一格是回归档。

这条与 `06-VALIDATION.md` 已记录的 Manual-Only 行同源（该行理由：「测试只能断言字符串存在，不能断言读者能理解『不是支持声明』」）。本 finding 不要求把「读者能否理解」变成断言，只建议把**tier 的存在性**变成机器可见的运行时字符串——那是可断言的，且成本极低。据实说明：这是可读性改进，不影响任何判据，故列 Info 而非 Warning。

**已覆盖它的既有 gate：无**（`compat-matrix ②/③` 校验格集合与 expect 列，`⑦/⑧` 校验 inputs 消费面与门控形态，均不涉及 step 命名）。
**Fix:** 把格子维度带进 step 名，例如 `- name: build + gates（${{ matrix.gsd }} 引擎，gate A/B/C 内嵌）`，并对回归档显式标注，例如 `- name: build + gates（${{ matrix.gsd }}${{ matrix.gsd != '1.23.0' && ' · 回归档' || '' }}，gate A/B/C 内嵌）`。若采用，先跑 `node --test tests/compat-matrix.test.mjs` 确认 `⑦/⑧` 的逐行消费面断言不受影响（本轮核过：`⑦` 只扫描含 `inputs.dsh && matrix.dsh` 的行，`name:` 为增行，预期不破）。

---

_Reviewed: 2026-11-27T17:10:26Z_
_Reviewer: DSH 派发方 agent 内联执行（**非**独立 gsd-code-reviewer 子代理；见 Summary 的身份披露）_
_Depth: standard_
_Scope: 2 files（`.github/workflows/compat-matrix.yml`, `BUILD.md`），来源 Tier 2 SUMMARY.md，Tier 3 `check evaluation-scope` 交叉核对一致_