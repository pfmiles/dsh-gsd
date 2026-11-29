# Phase 8: skill 接线与分层文档 - Context

**Gathered:** 2026-11-30
**Status:** Ready for planning

<domain>
## Phase Boundary

本 phase 交付**三条判据的落地与验证**（ROADMAP SC1-3 = `CTX-04` / `CTX-05` / `CTX-06`）：

1. `gsd-execute-phase` / `gsd-progress` 的波界与阶段门检查点文案包含工具调用与按 `level` 的三级处置（**只告知、不硬拦**）；
2. README 双语 + skill 文案成文「双层分工」：skill 在 50% 主动腾挪、harness `dsh-compaction-basic` 在 ~80% lossy 压缩兜底；工具输出可读出 `compactionRatio`；
3. `/gsd-health` 输出 context 自检段：工具是否注册 / `tokenMeter` 是否可用 / 当前读数（不可用如实报 unavailable，**不判失败**）。

**关键前提（侦察结论，不是假设）：代码已经存在。** 与 Phase 6/7 同构——进入流程前已落地（工作树干净，仅有用户三处未提交改动，详见 `<deferred>` 尾注）：

- `354db05`（feat: context-budget checkpoints + two-layer docs）：`build.mjs:94-168` 的构建期注入器 + README 双语双层分工段 + `build-smoke` 的 3×1 marker 断言。
- `80d2f9f`（align injected guidance with GSD 1.23.0's native tiers）：注入文案对齐引擎自带刻度、plugin-boot 契约测试。
- `index.js:49-70`：工具注册 + `config.contextBudget` row config（可关 / 可调阈值）已就绪。

因此本 phase 的实际工作是**收口文案 + 补防护 + 举证**：

- 按本轮 13 条决定微调注入文案（D-03/D-08/D-09/D-12）与 README（D-08/D-10）；
- 给 README/注入文案补防漂移测试锁（D-06）；
- 产出 SC1-3 的证据（D-11 层级：静态 + 一次性 profile 安装 + 工具表探针）。

**为什么这是"必须步骤"而非可选**：DSH 宿主**没有** Claude Code 式的 PreCompact/FileChanged 上下文事件 hook（PROJECT.md 已知宿主限制）——"到 50% 提醒腾挪"这类行为在 DSH 上没有事件挂点。Phase 7 已论证唯一合法出口是「插件注册工具、agent 主动调用」（DSH tokenMeter 的设计边界是不往 loop 里塞内容、不做循环内决策）。于是"谁提醒 agent 去调"只剩一条路：把检查点纪律写进 GSD skill 的执行文案。没有本 phase，Phase 7 的工具是死代码，v2.0 里程碑主线（50% 主动腾挪）永不成立。

**上游升级不丢注入**（用户本轮重点关切，机制定案）：注入是**构建期重放**——每次构建都从上游 tarball 全新 staging，然后 strip 旧段 → 追加插件当前版段落（`build.mjs` `stripContextBudget`/`injectContextBudget`，marker 幂等）。GSD 发 1.24.0 时插件换 tarball + 重放注入，插件增量只维护在 `build.mjs` 一处，**永不被上游升级冲掉**。上游改名/删除三份目标 skill 时按 D-07 处置。

### 不在本 phase

- 压缩行为本身与 80% 阈值改动（宿主所有，Out of Scope；文档只对齐分工）
- `read_context_budget` 工具本体语义与降级（Phase 7）
- hooks 桥接兼容声明权（Phase 8.1，PKG-01..03）；真实会话 UAT、回归门、发布（Phase 9，VER-02/03）
- 5 条 open Info findings（06/07 遗留 advisory）

</domain>

<decisions>
## Implementation Decisions

### 三级处置的力度与文案（灰区 ①）

- **D-01:** 处置表**维持现表**（`build.mjs:114-118` 逐字不动档位语义）：`ok` 继续 ｜ `notice`(≥50%) 收尾当前任务、不再开新的大块工作，下一个波界腾挪 ｜ `warn`(≥65%) 立即把剩余工作写进磁盘状态、换新会话继续 ｜ `critical`(≥75%) 停手、保存状态并告知用户 ｜ `unavailable` 如实说明原因、退回 prose 估算继续。**advisory only**——只告知、不硬拦（REQUIREMENTS Out of Scope 锁定）。否决了"向引擎原生 `context_guard_mode` 措辞靠齐"（另一套刻度，已用对齐说明并存，见 `<canonical_refs>` 引擎条目）。— **Reversibility:** reversible — 文案改动只触注入块与 docs-consistency 锚句，随改随验。
- **D-02:** 调用频次取**字面语义**：每次**波界 + 每次阶段门**各调用一次 `read_context_budget`；计划内其它节点（review gate / verifier / regression gate）**不增加**调用。
- **D-03:** 「换新会话」的**主体写明"由用户执行"**（DSH agent 无自换会话能力）：notice/warn 两行改为「告知用户、由用户开新会话继续」。Phase 9 真实 UAT 的交接路径依赖此主体表述。
- **D-04:** skill 侧注入文案**只中文**（`level` 值、工具名、字段名保持英文）；中英对称由 README 承担（CTX-05 原义）。

### 接线落点与防护（灰区 ②）

- **D-05:** **维持文末独立章节**形态（marker 定界 `<!-- gsd:context-budget begin/end -->`，构建期 strip→re-add 幂等），**不织入**上游正文的 CHECKPOINT 模板。零侵入保证长期追随 GSD 升级（每版全新 staging + 重放注入）。
- **D-06:** `tests/docs-consistency.test.mjs` **新增锚句断言**：锁 README 中英双层分工段（含「skill 50% / harness ~80%」句与 D-10 的 42% 例证句），并可将注入表关键词纳入锚点——文案漂移必红。与既有 16 条同库同风格。
- **D-07:** 上游升级把三份目标 skill 改名/删除时**维持现行为**：`injectContextBudget` `console.error` 警告 + `build-smoke` 3×1 marker 断言兑底（测试红 ⇒ 发版前必被发现），**不改判构建失败**。

### 80% 兜底叙述的诚实度（灰区 ③）

- **D-08:** README（双语）与注入表补 Phase 7 D-13 的短限定：兜底距离是「**ratio 空间估算、偏乐观、只作参考**」——不得暗示真实压缩点。现状文案「~80% 才做 lossy 压缩 / 就是距这条兜底线的百分点」需按此改写。
- **D-09:** critical 行**写入理由句**：真实压缩点受 headroom 拖累可能**早于 ~80%**（`floor(min(contextWindow*ratio, contextWindow - reservedOutput - headroomTokens))`，`headroomTokens` 默认 65536），75 停手是**安全余量**而非 5 个点的精确算术。
- **D-10:** 具体数字**写入 README 双语**作例证：128k 窗口实际触发约 **42%**（Phase 7 实测推导）。注意：此数随宿主 headroom/ratio 配置变化，宿主升级时必须与 `check-pins` 同步复核（D-06 的锚句会把过时值暴露为红）。

### /gsd-health 自检的证据形态（灰区 ④）

- **D-11:** Phase 8 证据层级 = **静态 + 安装**：① build-smoke 3-marker 断言（已有）；② 一次性 `mkdtemp('/tmp/dsh-uat-')` profile 安装后 gsd-health SKILL.md 含自检段；③ 工具表探针（沿用 Phase 7 D-15 手法：一次性 profile 内跑探针读 `ctx.tools.schemas()`，打出 `read_context_budget` 的 name / parameters / output schema）。**真跑** `/gsd-health` 会话（看报告真含自检段）与灌内容跨 50% 后的 advisory **留给 Phase 9**（VER-02，避免重复构造凭据环境——历史有 `MISSING_CREDENTIAL` 障碍）。
- **D-12:** health 注入段**逐字点名 CTX-06 三子项**：工具是否已注册 / `tokenMeter` 是否可用 / 当前会话读数——`available:false` 写具体 `reason`、不可用如实报 unavailable 不判失败。
- **D-13:** 自检段在报告中**固定小节标题**（`## Context self-check`），使 Phase 8/9 判据可证（产物可 grep）；unavailable 也照常落段、在段内写 reason。

### Claude's Discretion

- docs-consistency 锚句的具体措辞、条数与注入表关键词选择（约束：漂移必红、双语同步即可）
- 注入文案按 D-03/D-08/D-09/D-12 语义改写后的精确中文措辞
- 各 plan 拆波方式与证据格式（沿用 Phase 6/7 纪律：证据可重跑、叙述不代替读数、一次性 profile 探针重放）

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### 需求与路线图
- `.planning/REQUIREMENTS.md` §CTX-04/05/06 — 判据逐字原文；§Out of Scope 锁定"不硬拦 / 不改 80% 阈值 / 不做 system prompt 注入"
- `.planning/ROADMAP.md` § Phase 8 — Goal 与 3 条 Success Criteria（SC1 检查点文案 / SC2 双语双层分工 / SC3 health 自检段）
- `.planning/PROJECT.md` — 核心价值（一条命令装好）、已知宿主限制（无 PreCompact/FileChanged/statusline 事件）、四条硬教训、活体计数纪律

### 本 phase 的实现对象（已落地，本轮要微调）
- `build.mjs:94-168` — 注入器：`CONTEXT_BUDGET_WAVE` / `CONTEXT_BUDGET_HEALTH` 文案、`CONTEXT_BUDGET_SKILLS` 目标表、`stripContextBudget`/`injectContextBudget`（strip→re-add 幂等）；D-03/D-08/D-09/D-12 改这里
- `build.mjs:40-70` — DSH adapter 注记（72 份注入，本 phase 不动）
- `index.js:49-70` — `config.contextBudget` 注册门：`false` 关闭、对象传阈值；加载失败只 warn 不拖垮 skills
- `README.md` §56-71（zh）/ §163-178（en）— 双层分工段，D-08/D-10 要改这里
- `tests/build-smoke.test.mjs` ⑤′ — 「恰 3 份、各 1 份」marker 断言（D-07 的兑底哨）
- `tests/docs-consistency.test.mjs` — 既有 16 条文档锚句断言；D-06 在此新增
- `context-budget.js` / `context-budget-tool.js` — 工具字段语义真源（`DEFAULT_THRESHOLDS` 50/65/75、`LEVELS` 五档、`source` 三值、`remainingToCompactionPct` 计算）；本 phase 不改语义

### 上游引擎自带刻度（注入文案对齐说明引用它）
- `gsd-core/references/context-budget.md` — PEAK(0-30)/GOOD(30-50)/DEGRADING(50-70)/POOR(70%+) 与 `workflow.context_guard_mode`（`auto|warn|off`，默认 `warn`：POOR 只警告 + 建议 `/gsd-pause-work`）。与 50/65/75 是**两把尺子**，冲突时以工具运行时真值为准，已在注入文案说明。

### 前序决策（沿用，不重开）
- `.planning/phases/07-context-budget-tool/07-CONTEXT.md` — D-13（compactionRatio 运行时读取、ratio 空间估算偏乐观、headroom 65536、128k 实约 42%）；D-14（source 三值）；D-15（工具表探针方式）；D-16（schema 方言）
- `.planning/phases/06-gsd-1-23-0/06-CONTEXT.md` — D-08（注入块**语义**归 Phase 8 认领，本 phase 前只断言 72 adapter/构建/gates）；D-04（只修使判据变红的问题）
- `.planning/STATE.md` — Phase 7 悬置项移交清单（SECURITY.md 未跑、IN-01/02/03 注记）

### 盘点注
- 无外部 specs/ADR；无 SPEC.md（`has_spec: false`）。`80d2f9f` 曾提交 `.planning/phases/09-real-uat/09-UAT.md` 但当前树中该文件已不存在（phase 目录清单仅 06/07/08.1）——研究/规划不得引用它，Phase 9 判据以 REQUIREMENTS VER-02/03 原文为准。

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `injectContextBudget()` — 现成的幂等注入器：strip 旧 marker 块 → 追加当前版块；改文案只动 `CONTEXT_BUDGET_WAVE/HEALTH` 两个数组，不改结构。
- `tests/build-smoke.test.mjs` ⑤′ 的 marker 计数手法 — 可直接扩展为「注入文案关键词在场」断言（或并给 docs-consistency）。
- Phase 7 的一次性 profile 探针手法 — `mkdtemp('/tmp/dsh-uat-')` + `file:$PWD` 安装 + `ctx.tools.schemas()` 读工具表，本 phase 的工具表证据沿用。
- `gates A/B/C`（build.mjs 内嵌）与 `check-pins --offline` — 回归门既有入口，本 phase 文案改动后照跑。

### Established Patterns
- **构建期注入唯一合法改动面**：`skills/` 是 gitignored 生成物，手改会被下次构建覆盖；上游文本与插件注记的合成只发生在 build.mjs。
- **docs-consistency 锚句**：README/CHANGELOG/BUILD.md 措辞漂移由既有 16 条断言守护——D-06 是这条纪律在本 phase 的直接延伸。
- **BUILD.md:16 活体计数**：唯一允许改写的计数行（当前 `预期 68`）；new test( 增量必须在同一提交改实测值（Phase 7 D-11 继承）。
- **`--test-concurrency=1` 三处齐备**，由计数断言守护（不改）。

### Integration Points
- `build.mjs` 主流程 `injectNote → injectContextBudget → gates`（:425-430）——新文案随下次构建自动分发到全部三份目标。
- `config.contextBudget` 是全部行为开关：`false` 关工具；对象改阈值（README 已写示例）。
- `cordis.patch.yml` 的 `gsd` row —— 工具随该 row 注册；SC1 里"检查点文案"指的是注入段在场，不是工具 row。
- 判据环境一律一次性 `mkdtemp` profile，真实 `~/.dsh` 只读。

</code_context>

<specifics>
## Specific Ideas

本轮三名硬事实（下游不必重新怀疑，但应复核仍成立）：

1. `git log -- build.mjs` → `354db05`（注入 + README）与 `80d2f9f`（对齐）已提交；工作树对 build.mjs/README/tests 干净。
2. `grep -n "context\|上下文" tests/docs-consistency.test.mjs` → **零命中**：README 双层分工段至今无防漂移锁（D-06 的原始动因）。
3. `gsd-core/references/context-budget.md` 存在（上游 1.23.0 自带）且 POOR 在默认 `warn` 下只"警告 + 建议 /gsd-pause-work"——与 D-01"维持现表"并存：两套刻度已用对齐段说明。

用户本轮反复确认的取向：**插件长期追随 GSD 版本升级**——因此「上游升级不丢注入」的构建期重放机制必须写清（已入 `<domain>` 与 D-05）；对"本 phase 改动原版 gsd"的说法应表述为**合成而非更改**。

</specifics>

<deferred>
## Deferred Ideas

- **真跑 `/gsd-health` + 灌内容跨 50% 后 advisory 触发** → Phase 9（VER-02/03，D-11）。
- **engine 原生 `context_guard_mode`（auto 触发 pause-work）与本工具三级（critical 停手）并存时的优先级/顺序** → 本 phase 只写并存说明，不在本 phase 整合；如 Phase 9 实测冲突再处理。
- **42% 例证数随宿主 headroom/ratio 配置漂移** → 宿主升级时与 `check-pins` 同步复核（已纳入 D-10 约束，非新 phase）。
- **hooks 桥接兼容声明权（PKG-01..03）与 README 版本对照表** → Phase 8.1（本 phase 只写双层分工叙事，不写版本对照表，避免同一段 README 重复改写）。
- **5 条 open Info findings（06-IN-01/02、07-IN-01/02/03）** → 用户未授权，不属本 phase。
- 本仓用户未提交改动（`07-CONTEXT.md`、`.planning/phases/08.1-bridge-compat-ownership/`、`.deja/`）**全程不得碰**。

</deferred>

---

*Phase: 8-skill 接线与分层文档*
*Context gathered: 2026-11-30*
