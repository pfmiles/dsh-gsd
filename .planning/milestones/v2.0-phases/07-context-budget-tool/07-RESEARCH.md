# Phase 7: 上下文读数工具 - Research

**研究日期:** 2026-11-28
**域:** DSH（DeepSeek Harness）0.2.2-rc.5 宿主插件 API + Cordis 服务/工具注册 + 一次性 profile 取证
**置信度:** HIGH（两条 Open Question 均已由宿主源码 + 可重跑实测闭合；宿主 API 形状逐条落到 file:line）

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** SC1 的"运行时工具列表可见"用**一次性 profile + 新会话**作证：新建一个临时 profile，以 `file:$PWD`（源码目录）安装 `dsh-gsd`，在里面新开会话、列出工具表并真调一次 `read_context_budget`。**不动 3091 实例**。选择理由是它证明的是"改源码 → 重装 → 工具出现"这条链，而不是证明一个已构建产物；且不打断用户当前会话。 — **Reversibility:** reversible — 一次性 profile 用完即删，不进入任何发布面。
- **D-02:** 若宿主根本不提供"工具表"可观测面（`--dump-config` 只打印 composition row、不打印工具名），退路是**在新会话里真调一次工具并拿到真读数**作为可见性证据，并把该局限写进 CONTEXT / SUMMARY，而不是把 SC1 判成 partial。
- **D-03:** `source` 表示**数据来源服务**，值域 `tokenMeter` / `sessionProjections` / `both` / `none`。它回答"这份数字是谁给的"，因此能直接解释 `projectedTokens` 为何可能缺席（投影读不到时 `source` 就不是 `both`）。否决了"新鲜度"读法（`live`/`unavailable`）——它与既有的 `available` 布尔几乎重叠，信息量偏低。
- **D-04:** `source` 作为**纯函数入参**传给 `budgetReport`，并在两条降级路径（缺 `contextWindow` / 缺 `pressureTokens`）上被**强制为 `'none'`**，与 `available:false` + `reason` 三者并存。不采用"降级时省略该字段"（`CTX-01` 把 `source` 写成必选）也不采用 `'unavailable'`（会与 `level` 的取值集合耦合）。
- **D-05:** `source` 的断言**并入现有 4 条用例**（② 正常路径 / ③ 降级路径），测试总数与 `BUILD.md:16` 的 `58` **均不动**。 — **Reversibility:** reversible — 后续若需独立用例，随时可拆。
- **D-06:** `level` **保留 5 档**（第 5 档 `unavailable`）。理由是代码（`LEVELS`）、`OUTPUT_SCHEMA` 的 `enum`、`execute-phase` 技能的 context-budget 表三处**已经一致**，收窄到 4 档反而要改两处已落地物，且与 `CTX-01` 的对齐可以用注记达成（见 D-07）。 — **Reversibility:** costly — 收窄 4 档需同步改 `LEVELS`、schema enum、技能文档与所有调用方判定。
- **D-07:** `CTX-01` 的原文**不改写**，只在它后面**追加一条带日期的前向注记**说明第 5 档的语义。遵循仓内 v1.0 已固化的惯例：历史签字只追加前向注记，不改写原文。
- **D-08:** 模型传入自相矛盾的阈值（如 `noticePct=90, criticalPct=10`）时，`normalizeThresholds` **仍抛 `RangeError`**（纯函数契约不变，调用方给了自相矛盾的参数就该被告知），但 **`execute()` 包 try/catch**，转成 `{ available:false, reason:'thresholds must satisfy notice <= warn <= critical', source:'none' }`。即：工具永不失败，纯函数仍然严格。否决了"纯函数静默排序修正"（会静默改变模型给的意图）。
- **D-09:** 把 `execute()` 的**决策逻辑下移**到 `context-budget.js` 的 host-free 函数（形如 `resolveReading({ meter, projections, session, thresholds })`），`context-budget-tool.js` 只剩 `defineTool` + 薄调度。这与两个文件原本的分工理由（注释原话："单测只能安全地 import 纯函数模块"）完全一致，且能把服务缺失 / 服务抛错 / 投影缺失 / session 缺失 / 阈值矛盾五条路径全部纳入单测。
- **D-10:** `CTX-02` 的"同会话单调不减 / 跨会话不串值"取**断言语义**：工具不缓存、不记忆、不纠偏，只如实报宿主读数；用一次性 profile 连调 3 次、并在两个会话各调一次来**证明**它是宿主计量的性质。明确否决"保证语义"（插件内部记 `last-usedPct` 取 max）——那会在宿主压缩后回退时掩盖真实读数。 — **Reversibility:** costly — 一旦按"工具只报真值"发布，后续加内部记忆会改变已发布的外部行为契约。
- **D-11:** 允许为新增逻辑增加用例，并在**同一提交**里把 `BUILD.md:16` 的活体计数改成实测新值。`BUILD.md:16` 是仓内唯一允许改写的活体计数，"加一条 `test(` 就 +1，没有例外"。
- **D-12:** 不重启 3091 实例，重启与真机 UAT 统一归 **Phase 9**。本 phase 的证据不依赖 3091 的内存态。

### Claude's Discretion

无。四块灰区全部由用户逐条选定，未留下"你决定"的项。

### Deferred Ideas (OUT OF SCOPE)

- **`compactionRatio` / `remainingToCompactionPct` 的承保** —— 交给 research（本文件 §Open Questions Q1 已答）。
- **`exec.agent.session` 在子代理里的归属** —— 交给 research（本文件 §Open Questions Q2 已答）。
- **3091 重启与真机 UAT** → Phase 9（D-12）。
- **skill 接线、分层文档、`/gsd-health`** → Phase 8。
- **`BUILD.md:179` 的 022 行 rc.1 遗留、`build.mjs:317` 的陈旧注释、README 回滚死链** → Phase 6 已判 backlog，不在本 phase 复活。

</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CTX-01 | 注册 `read_context_budget`（`defineTool` + `output.schema` + `render`），返回 `{ available, pressureTokens, projectedTokens, contextWindow, usedPct, level, compactionRatio?, source }`；`usedPct = pressureTokens / contextWindow * 100`（1 位小数）；`level` 四档（50/65/75，可覆盖）；数据来源按 rc.5 实测 | §Standard Stack 给出 `tokenMeter.contextPressure` → `{pressureTokens?, contextWindow?}` 与投影 wire view 三段字段的逐条源码位置；§Code Examples 给出经实测编译通过的 `source` schema 写法（含 `required:true` 方言的正/负例） |
| CTX-02 | session 只能从 `exec.agent.session` 取；`exec.agent` 可缺省；不同会话互不串值；同会话连续调用单调不减（压缩点除外） | §Standard Stack 给出 `exec.agent` 的注入点（`dsh-agent-loop/src/agent.ts:597`）与 `Agent.session` 声明；Q2 证明 subagent 拥有**自己的** session（`agents.create({ sessionId: childId })`）⇒ 跨会话隔离可用"同进程两会话"作证 |
| CTX-03 | `tokenMeter` 缺失或读数缺失时返回 `{ available:false, reason }`，不抛未捕获异常，不影响同会话其它工具 | §Pitfall 1/2 给出"注册期抛错＝工具静默消失"的完整链条（`assertSupportedJsonSchema` 在 `tools.register` 同步执行）；§Code Examples 给出 `ctx.get()` 缺席返回 `undefined` 的实测；D-09 的 host-free seam 让五条降级路径进单测 |
| VER-01 | 纯函数单测覆盖 `usedPct` 计算与四舍五入、`level` 四档边界（49.9/50/65/75）、缺失字段降级、阈值入参覆盖 | §Validation Architecture 给出"现有 4 条 + `resolveReading` 五路径"的映射与精确的 `BUILD.md:16` 四个数字的改法 |

</phase_requirements>

## Summary

本 phase 不是从零实现：`context-budget.js`（86 行纯函数）、`context-budget-tool.js`（103 行 wiring）、`index.js:49-70` 的注册门与 `tests/context-budget.test.mjs` 的 4 条用例都已由 `d810389` / `7e9955e` 落地（本会话核实两条提交均存在）。真正的缺口只有三个：**(1) `source` 字段完全缺席**（`grep` 零命中，而 CTX-01 与 ROADMAP SC2 都要求它）；**(2) `execute()` 里约 100 行决策逻辑零覆盖**（它所在模块 `import '@deepseek-ai/dsh-tools'`，本仓 checkout 解析不到宿主包）；**(3) `normalizeThresholds` 的 `RangeError` 没有被 `execute()` 接住**（模型传矛盾入参会得到一次工具调用失败）。D-08/D-09 正是对 (2)(3) 的处置。

宿主侧本轮最重要的发现不在"读数怎么取"（那三条事实成立且已被源码复核），而在**注册期与返回期的两道强制校验**：`ctx.tools.register()` 会**同步**调用 `assertSupportedJsonSchema(output.schema)`，`defineTool` 又会先把 author DSL 编译成 raw JSON Schema；工具返回的每个成功值还要过 `validateJsonSchemaValue(tool.output.schema, …, 'value')`，不合法即抛 `INVALID_TOOL_OUTPUT`。因此"`source` 是必选字段"不是文档措辞而是**运行期硬约束**：任何一条返回路径漏掉 `source`，该次工具调用就是失败调用，而不是"少个字段"。这也让 D-04 的"降级路径强制 `'none'`"从"口味选择"变成"必须"。

两条 Open Question 都已有确定答案，且都改变了 CONTEXT 的默认假设：**Q1** —— `compactionRatio` **可以在运行时读到**（`ctx.get('compaction').config.thresholdRatio` 是 `BasicCompactionEngine` 的 public readonly 字段，`ResolvedConfig` 里带 `readonly thresholdRatio: number`），但**"剩余到压缩线"无法从公开 API 精确算出**，因为真正的触发阈值是 `floor(min(contextWindow*ratio, contextWindow - reservedOutput - headroomTokens))`，headroom 默认 65536，小窗口下 headroom 项会压过 ratio 项。**Q2** —— subagent 拥有**自己的 session**（`manager.ts` 用 `agents.create({ sessionId: childId })` 建子代理），所以 `exec.agent.session` 在子代理里指向子会话，D-10 的"跨会话不串值"**不需要跨进程**，同会话内一次 subagent 委派就是一次天然的跨会话对照。

**Primary recommendation:** 按 D-09 把决策逻辑整体搬进 `context-budget.js` 的 `resolveReading({ meter, projections, compaction, session, thresholds })`，让 `source` 由"哪个服务真的贡献了数字"决定（`both` / `tokenMeter` / `sessionProjections` / `none`），`budgetReport` 只保留"数字 → 形状"的纯折算并在降级分支强制 `source:'none'`；`compactionRatio` 改为**从 `ctx.get('compaction')` 读取、读不到才回落 `HARNESS_COMPACTION_RATIO`**；SC1/SC3 的证据落在**一次性 headless profile 的 `--json` 事件流**上（`tool_call.tool` / `tool_result`），并把"`--dump-config` 只能证明 row、不能证明工具"写进 SUMMARY（D-02）。

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| 上下文占用数字的产生（pressureTokens / contextWindow / projectedTokens） | 宿主服务层（`ctx.tokenMeter` + `ctx.sessionProjections`） | — | 插件不得自行计量（REQUIREMENTS 把"自建 token 计量"列入 Out of Scope）；投影 wire view 已含三字段，见 `dsh-token-meter/src/usage-projection.ts:202-211` |
| 数字 → `{usedPct, level, source}` 的折算与降级判定 | 插件纯函数层（`context-budget.js`） | — | D-09：host-free 才能被单测钉住；本仓 checkout 无宿主包是结构性约束 |
| 工具定义 / schema / render / 注册 | 插件 wiring 层（`context-budget-tool.js`）+ `index.js` 注册门 | 宿主 `ctx.tools` | `defineTool` 的方言编译与 `assertSupportedJsonSchema` 都由宿主拥有，插件不自建校验 |
| session 归属 | 宿主 agent loop（`exec.agent.session`） | — | CTX-02 明令"宿主没有 `session` 服务"；`dsh-session` 提供给 `ctx` 的名字是 `sessions`（复数） |
| "距压缩还有多远"的上限承保 | 宿主 `ctx.compaction` 服务（可选） | 插件常量 `HARNESS_COMPACTION_RATIO` | 见 Q1：只有 ratio 可读，token 级阈值不可读 |
| SC1/SC3 的可观测性 | 宿主命令行/事件流（`dsh --profile … --json`） | 插件自带日志（**不可用**，见 Pitfall 4） | `--dump-config` 只渲染 loader entry，不枚举工具表 |

## Standard Stack

本 phase **不安装任何新 npm 包**。全部"栈"是宿主已安装的 0.2.2-rc.5 API 面与本仓既有文件。

### Core — 宿主 API 面（逐条落实 file:line）

| API | 实测/实证形状 | 证据 |
|-----|--------------|------|
| `ctx.tokenMeter.contextPressure(session)` | 返回**恰好两个可选键**：`{ pressureTokens?, contextWindow? }`；`undefined` 的键**不出现在对象里**（展开式拼装），**不含** `projectedTokens` | `dsh-token-meter/src/index.ts:122-128`（逐字：`contextPressure(session: Session): Pick<ContextPressureProjection, 'pressureTokens' \| 'contextWindow'>` → `...pressureTokens === undefined ? {} : { pressureTokens }`） |
| `ctx.sessionProjections.snapshot(session, keys)` | **同步**返回 `{ asOfSeq, values }`；`values[key]` 是该 unit 的 wire view；未注册/未选中/`refs===0` 的键**缺席** | `dsh-session-projection/src/index.ts:514-528`（逐字：`return { asOfSeq: cursorBefore(session.seq), values }`）；键选择接受数组或 Set，见 `:176-179` `keys instanceof Set ? keys : new Set<string>(keys)` |
| `values.contextPressure` 的 wire 形状 | `{ contextWindow?, pressureTokens?, projectedTokens? }`；`projectedTokens = Math.max(0, pressureTokens + surfaceTokens - sampledSurfaceTokens)`，且**仅当 `pressureTokens` 与 `sampledSurfaceTokens` 都有值时才出现** | `dsh-token-meter/src/usage-projection.ts:202-211`（逐字含公式）；`pressureSchema` 定义在 `:67-75` |
| 上述 state 是 Host-only，**不在** session summary 里 | `wire.summary: false` | `dsh-token-meter/src/usage-projection.ts:211`（逐字 `summary: false,`） |
| `ctx.get(id)` 对缺席服务 | 返回 `undefined`，**不抛** | 本会话实测（见 §Code Examples E1）；源码 `cordis/src/reflect.ts:239-249`（逐字 `@returns the service value, or \`undefined\` when not (yet) provided.` → `return getTraceable(this.ctx, this._getImpl(name, strict)?.value)`） |
| `ctx.tools.register(def)` 的返回 | 返回**注销 disposer**（`() => void`），并在注册时**同步**校验 output schema | `dsh-tools/src/index.ts:128-151`（逐字：`* @returns the exact disposer that unregisters the tool.`；`:136` `assertSupportedJsonSchema(output.schema)`） |
| `defineTool` 的 schema 方言 | `parameters` 与 `output.schema` **同一套 author DSL**：对象节点的每个属性用 `required: true` 标注必填，编译成顶层 `required: [...]`；对象节点**必须显式**写 `additionalProperties` | `dsh-tools/src/schema.ts:98`（`export type ParameterPropertySpec = ValueSchemaSpec & { required?: true }`）、`:293-296`、`:367-370`（逐字 `authorError(\`${path}.additionalProperties must be explicitly true or false\`)`）、`:578-580` |
| 成功返回值的强制校验 | 每个成功 canonical value 都过 `validateJsonSchemaValue(output.schema, detached, 'value')`，违规抛 `ToolOutputError`（码 `INVALID_TOOL_OUTPUT`） | `dsh-tools/src/pipeline.ts:544-548`（逐字）；`dsh-tools/src/contracts.ts:327-334` |
| `exec.agent` | 可选字段，注释即"调用所代表的 agent（由 agent loop 设置）" | `dsh-tools/src/contracts.ts:187-188`（逐字 `/** The agent on whose behalf the call runs (set by the agent loop). */` + `readonly agent?: Agent`） |
| `Agent.session` | 该 agent 驱动的**活会话** | `dsh-agent/src/runtime-types.ts:193-195`（逐字 `/** The live session this agent drives; its log is the durable source of truth. */` + `readonly session: Session`） |
| 谁把 `agent` 填进 exec | agent loop 自己：`calls: toolCalls, signal, agent: this, log: { turn, step }` | `dsh-agent-loop/src/agent.ts:597` |
| 会话服务名是 `sessions`（复数），没有 `session` | `super(ctx, 'sessions')`；`interface Context { sessions: SessionStore }` | `dsh-session/src/index.ts:1172` 与 `:39-41`（逐字）——这就是 CTX-02 "`inject:['session']` 会永远 pending"的机制 |
| `ctx.compaction` | 单例服务名 `compaction`；**抽象基类无 `config` 字段** | `dsh-compaction/src/index.ts:119-122`（逐字 `super(ctx, 'compaction')`），抽象类只声明 `compactIfNeeded` / `compactNow` / `compactRegion` |
| `BasicCompactionEngine.config` | public readonly，类型 `ResolvedConfig`，含 `readonly thresholdRatio: number` | `dsh-compaction-basic/src/index.ts:129-130`（逐字 `/** Resolved and validated compaction configuration. */` + `readonly config: ResolvedConfig`）；`types.ts:59-60`、`:70` |
| 压缩触发的**真实**公式 | `thresholdTokens = Math.floor(Math.min(contextWindow * policy.thresholdRatio, pressureBudgetTokens))`，其中 `pressureBudgetTokens = contextWindow - reservedCompletionTokens - policy.headroomTokens` | `dsh-compaction-basic/src/config.ts:191-194`；`headroomTokens` 默认 65536（`:75`），`DEFAULT_THRESHOLD_RATIO = 0.8`（`:20`） |
| 工具表的运行时读取面 | `ToolsService.schemas(scope?: ScopeKey)` 是 public；`scope` 省略 = **全局视图**（`view()` 显式从 `layers.global` 起底） | `dsh-tools/src/index.ts:305-317`；`:199-202`（逐字 `const inherited = new Map(this.layers.global.tools.entries())`） |
| 工具表变更事件 | `tools/change` 在每次 layer 变化时 emit | `dsh-tools/src/events.ts:56`（逐字 `'tools/change'(): void`）；emit 点 `index.ts:113` |

### Supporting — 本仓既有资产（全部已存在，只改不建）

| 资产 | 位置 | 用途 |
|------|------|------|
| `DEFAULT_THRESHOLDS` / `HARNESS_COMPACTION_RATIO` / `LEVELS` | `context-budget.js:17,23,25` | 阈值、压缩假设值、5 档闭集 |
| `levelOf` / `round1` / `normalizeThresholds` / `budgetReport` | `context-budget.js:31-85` | 纯折算层；D-04/D-08/D-09 都落在这里 |
| `OUTPUT_SCHEMA`（12 属性，`additionalProperties:false`） | `context-budget-tool.js:20-37` | 要加 `source`；`enum` 与 `LEVELS` 相邻 |
| `render()` | `context-budget-tool.js:10-18` | 一行人类可读文本；降级时只输出 `context budget unavailable: <reason>` |
| `defineTool` 调用（3 个阈值入参） | `context-budget-tool.js:50-102` | 入参 schema 已可被模型调用（本 phase 不改参数面） |
| 注册门 + 普通函数 effect + 自管 async import | `index.js:49-70` | 仓储契约：生成器里 `yield` Promise 会抛 `TypeError: Invalid effect`，整行挂掉 |
| `cordisEffect()` 契约镜像 + `ERR_MODULE_NOT_FOUND` → `t.skip` | `tests/plugin-boot.test.mjs:15-30`、`:37-39` | 新用例沿用同一 skip 策略 |
| 4 条纯函数用例（①四档边界 ②费率 ③降级 ④阈值归一） | `tests/context-budget.test.mjs:19,33,52,67` | D-05 往 ②③ 折 `source` 断言 |
| 活体计数行 | `BUILD.md:16` | D-11：`test(` 增量必须同提交改这里 |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `ctx.get('compaction').config.thresholdRatio`（推荐） | 保留硬编码 `HARNESS_COMPACTION_RATIO = 0.8` | 硬编码在**出厂 profile 下恰好等于真值**（`dsh-base` 的 `compaction-basic` row **无 config**，默认 0.8），但用户 patch 或 `modelPolicies` 一改就漂；读服务是零成本的真相 |
| 同左 | 把 ratio 读成 `dsh-base` 的 `cordis.patch.yml` 文本（配置解析） | 需要解析别人的 YAML 层叠，且 `!!js` 表达式无法在插件内求值——不可行 |
| `remainingToCompactionPct` 继续由 ratio 推 | 改成调用 `resolveCompactSpec()` 算 `thresholdTokens` | `resolveCompactSpec` 是 `@deepseek-ai/dsh-compaction-basic` 的模块函数，插件要 import 一个后端包 + 需要 routed model 的 reservedOutput（`session.requestHeader()`）——越界且脆弱 |
| 真实模型调用作 SC1 证据（headless `--json`） | `cordis_inspect_query { provider:'Tool', method:'listTools' }` | `Tool/listTools` 返回 `ctx.tools.schemas(agent)`，是**最正的"工具表"**，但 `dsh-tool-cordis/host` 只挂在 `dsh-web-app` 组合里（`dsh-base`/`dsh-headless` 都没有），且 `cordis_inspect_*` 工具本身在 web preset 里——一次性 web profile 取证要起 HTTP/GUI，违背 D-01 的"轻" |
| 插件 `ctx.logger.warn` 作注册失败证据 | 探针插件直接 `process.stdout.write` | 见 Pitfall 4：cordis 内置 exporter 只入 buffer |

**Installation:** 无（本 phase 不新增依赖）。

**Version verification:** 宿主 `dsh --version` → `0.2.2-rc.5`（本会话实测）；`node --version` → `v24.21.0`；`pnpm --version` → `12.11.2`；仓库 `package.json` 的 `engines.dsh` 逐字为 `"dsh": "0.2.2-rc.5"`，与宿主完全相等 ⇒ 不会触发 `allow-version` 兼容门。

## Package Legitimacy Audit

**本 phase 不安装任何外部 npm 包。** 唯一的"安装"动作是 D-01 的一次性 profile 里 `dsh plugin --profile <tmp> add file:$PWD`，即安装**本仓自己的打包快照**。

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `dsh-gsd`（`file:$PWD`） | 本地路径，非 registry | 本仓 | — | 本仓 | N/A | 允许（D-01 指定） |
| `@deepseek-ai/dsh-hooks-claude-code` / `@deepseek-ai/dsh-hook-protocol` | npm | — | — | 宿主官方 | 已在 `package.json.dependencies`，非本 phase 新增 | 不评估 |

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none

## Architecture Patterns

### System Architecture Diagram

```
                        ┌──────────────────────────────────────────────┐
  model turn            │  agent loop (dsh-agent-loop/src/agent.ts:597) │
  (tool_call)  ────────► │  exec = { arguments, signal, agent: this }    │
                        └───────────────────────┬──────────────────────┘
                                                │ exec.agent.session
                                                ▼
                     ┌─────────────────────────────────────────────────────┐
                     │ context-budget-tool.js  (wiring, 薄)                │
                     │  defineTool({ parameters, output:{schema,render},   │
                     │              execute })                             │
                     │  execute(args, exec):                               │
                     │    meter       = ctx.get('tokenMeter')       ──┐    │
                     │    projections = ctx.get('sessionProjections') ─┼─┐  │
                     │    compaction  = ctx.get('compaction')       ──┼─┼┐ │
                     │    return resolveReading({...})              │ │ │ │
                     └──────────────────────────────────────────────┼─┼─┼─┘
                                                                    │ │ │
        ┌───────────────────────────────────────────────────────────┘ │ │
        │        ┌────────────────────────────────────────────────────┘ │
        │        │        ┌─────────────────────────────────────────────┘
        ▼        ▼        ▼
  ┌──────────────────────────────────────────────────────────────────────────┐
  │ context-budget.js  (host-free, 无 import 宿主包)                          │
  │                                                                          │
  │  resolveReading({ meter, projections, compaction, session, thresholds }) │
  │       │                                                                  │
  │       ├─ normalizeThresholds()  ── RangeError ─► {available:false,       │
  │       │                                            reason, source:'none'}│
  │       ├─ !session                ─────────────► 同上（'no owning agent…'）│
  │       ├─ meter.contextPressure(session)  try/catch ─► 抛错则记 undefined │
  │       ├─ projections.snapshot(session,['contextPressure']) try/catch     │
  │       │      └─ values.contextPressure → {pressureTokens, contextWindow, │
  │       │                                   projectedTokens}               │
  │       ├─ 数值取 meter 优先、投影兜底；source = 谁真的贡献了数字            │
  │       │      both / tokenMeter / sessionProjections / none               │
  │       └─ budgetReport({ ..., source, compactionRatio })                  │
  │              └─ 两条降级路径**强制** source:'none'（D-04）                │
  └──────────────────────────────────────────────────────────────────────────┘
                                                │
                                                ▼
                        ┌──────────────────────────────────────────────┐
                        │ dsh-tools pipeline.ts:544-548                │
                        │  validateJsonSchemaValue(output.schema,…)    │
                        │  → 违规 = INVALID_TOOL_OUTPUT（调用失败）     │
                        └──────────────────────────────────────────────┘
```

### Recommended Project Structure（本 phase 触及的文件，全部已存在）

```
dsh-gsd/
├── context-budget.js          # 纯函数层：+source 入参、+normalizeSource、+resolveReading、+compactionRatio 入参
├── context-budget-tool.js     # wiring：+source 属性、execute() 瘦身为 4 行读服务 + 1 行 resolveReading
├── index.js                   # 不改（注册门与 effect 形态已合规）
├── tests/
│   ├── context-budget.test.mjs # 4 条既有用例扩断言 + resolveReading 五路径新用例
│   └── plugin-boot.test.mjs    # 不改（契约镜像无需变更）
└── BUILD.md                   # :16 活体计数（若新增 test( 则同提交改）
```

### Pattern 1: host-free seam（D-09 的落地形态）

**What:** `execute()` 不再做任何判定，只做三件事：取 `exec.agent.session`、取三个服务（用 `ctx.get`，缺席得 `undefined`）、调用纯函数。判定（阈值归一、服务可用性、抛错捕获、投影兜底、source 归因、降级文案）全部在 `resolveReading` 里，靠**注入的假对象**做单测。

**When to use:** 任何"依赖宿主服务但决策逻辑是纯的"工具。

**Example（形态来自 D-09 + 现有 `execute()` 的 5 条真实路径）:**
```js
// context-budget.js —— 不 import 任何 @deepseek-ai/*，单测可直接 import
export function resolveReading({ meter, projections, compaction, session, thresholds } = {}) {
  let t
  try { t = normalizeThresholds(thresholds) }
  catch (error) { return { ...budgetReport({ thresholds }), source: 'none', reason: error.message } } // D-08
  if (!session) return { ...budgetReport({ thresholds: t }), source: 'none', reason: 'no owning agent session …' }
  …
}
```

### Pattern 2: `source` 归因 = "谁真的贡献了数字"

**What:** 不按"哪个服务存在"判，按"这份返回值里的数字来自谁"判。

| 情形 | `source` | 依据 |
|------|----------|------|
| meter 给了 `pressureTokens`+`contextWindow`，投影还给了 `projectedTokens` | `both` | 正常路径（base/headless 组合默认如此） |
| meter 给了数，投影缺席 / 抛错 / `projectedTokens` 未定义 | `tokenMeter` | D-03 原文："投影读不到时 `source` 就不是 `both`" |
| meter 缺席或不可用，但投影 wire view 同时给出 `pressureTokens`+`contextWindow` | `sessionProjections` | 投影 view **确实含这两字段**（`usage-projection.ts:202-211`），这是 `sessionProjections` 这个枚举值唯一可达的路径 |
| 缺 `contextWindow` 或 缺 `pressureTokens` | `none` | D-04 强制；同时 `available:false` + `reason` |

> ⚠️ **planner 必须显式选定**：若不实现"投影兜底出全量数字"，则 `source:'sessionProjections'` 是**死枚举值**（只在 HMR/服务 reload 的窄窗口出现）。两条路都自洽，但必须写进 PLAN，否则执行者会随手写成"meter 缺就 none"，让 D-03 的四值域退化成三值。

### Pattern 3: 一次性 profile 取证链（D-01 的可执行形态，全程不碰 `~/.dsh`）

```bash
# 0) 变量
TMPH=$(mktemp -d /tmp/dsh-ctx7-XXXXXX)

# 1) 用 shipped 模板建 profile（boot-free；prepareProfile 会写 profile 的 cordis.yml）
DSH_HOME=$TMPH dsh --profile ctx7probe --from-default-profile headless --dump-config >/dev/null
#    → 生成 $TMPH/profiles/ctx7probe/{package.json,cordis.patch.yml,cordis.yml,pnpm-workspace.yaml}
#    → package.json.dsh.profile.bundles = ['@deepseek-ai/dsh-base','@deepseek-ai/dsh-headless']

# 2) 装本仓快照（注意：`file:` 装的是**打包快照**，改源码后必须重装）
DSH_HOME=$TMPH dsh plugin --profile ctx7probe add file:$PWD

# 3) 组合面证据：row 出现（SC1 第一句）
DSH_HOME=$TMPH dsh --profile ctx7probe --dump-config | grep -nE "id: (gsd|gsd-hooks-bridge)" -A1

# 4) 运行时证据（SC1 第二句）：真调一次，NDJSON 里看 tool_call/tool_result
DSH_HOME=$TMPH dsh --profile ctx7probe --json "调用 read_context_budget 工具一次，把原始 JSON 原样贴出来"

# 5) 清理（D-01 要求 profiles/ 无残留）
rm -rf "$TMPH"
```

### Anti-Patterns to Avoid

- **把 `source` 写成"新鲜度"**（`live`/`stale`）：D-03 已否决；且与 `available` 语义重叠。
- **在 `execute()` 里 catch 之后 return 一个"少了 source"的对象**：`validateJsonSchemaValue` 会把它变成 `INVALID_TOOL_OUTPUT`（Pitfall 1）。
- **给 `budgetReport` 加"记住上次读数取 max"**：D-10 明令否决——压缩后回退会被掩盖。
- **用 `ctx.logger.warn` 作"工具注册失败"的观测面**：见 Pitfall 4，出厂组合下 `ctx.logger` 只入 buffer。
- **把 `inject: ['session']` 加上去"顺手拿 session"**：`dsh-session` 提供的是 `sessions`（复数），`session` 永远 pending，整个 `gsd` row 会卡住（72 个技能一起消失）。
- **在生成器 effect 里 `yield` 一个 Promise**：`TypeError: Invalid effect`，`index.js:50-52` 的注释与 `tests/plugin-boot.test.mjs` 都是为此立的碑。

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| 上下文占用计量 | 自己读 provider usage 累加 | `ctx.tokenMeter.contextPressure` + `ctx.sessionProjections.snapshot` | REQUIREMENTS 已把"自建 token 计量"列入 Out of Scope；宿主带 `cacheRead/cacheWrite` 口径 |
| 输出 schema 校验 | 自己写 if-else 保证字段齐 | 让 `defineTool` 的 `output.schema` + `pipeline` 的 `validateJsonSchemaValue` 兜 | 宿主已经在校验，重复实现只会漏；把 `source` 写进 schema 就自动获得保障 |
| 工具表枚举 | 自己遍历插件内部状态 | `ctx.tools.schemas()`（public，`scope` 省略=全局） | 宿主的 layer 合并/restriction 语义自己实现必错 |
| 压缩阈值 | 解析别人的 `cordis.patch.yml` 层叠 | `ctx.get('compaction').config.thresholdRatio`（有则用），否则常量 | 见 Q1 |
| 一次性环境 | 手写 `~/.dsh/profiles` 目录 | `dsh --profile <tmp> --from-default-profile <tpl>` + `dsh plugin add` | 宿主负责 `package.json`/`pnpm-workspace.yaml`/`cordis.yml` 三件套与版本兼容门 |

**Key insight:** 本 phase 的所有"难"都在**宿主的强制边界**上（schema 方言、返回期校验、effect 契约、服务名复数），这些边界宿主都已经实现并会替你做检查——插件该做的是**不要绕过它们**，而不是替它们兜。

## Runtime State Inventory

> 本 phase 不是 rename/refactor，但 D-01 引入了一次性环境，故只列"会留下状态"的三类。

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data（会话日志） | 一次性 profile 里的会话写进 **`$DSH_HOME/sessions`**（`dsh-base` 的 `session-persistence-jsonl` 配 `root: !!js dshHomePath('sessions')`），**不在** `profiles/<name>` 下 | 若不希望留痕，按 sessionId 删；D-01 只约束 `~/.dsh/profiles/` 无残留，故可接受 |
| Live service config（一次性 profile 目录） | `$TMPH/profiles/<name>/{package.json,cordis.patch.yml,cordis.yml,pnpm-workspace.yaml,node_modules}` | `rm -rf "$TMPH"`（本会话已用 `mktemp -d` 验证：dump-config 会创建这三/四个文件） |
| Build artifacts / installed packages | profile 里的 `node_modules/dsh-gsd` 是**打包快照**（实测 `~/.dsh/profiles/gsdtest/node_modules/dsh-gsd` 是实目录、内容=package.json `files` 列表，非 symlink） | 改源码后必须重跑 `add`（或 `pnpm add --force`）；仓内 `cordis.patch.yml` 顶部 DEV NOTE 已写明 |
| 3091 实例内存态 | 起于 2026-11-27 14:55:25，早于两个工具文件（17:50/18:00） | **不重启**（D-12），本 phase 证据不依赖它 |
| Installed snapshot 是否含新代码 | `~/.dsh/profiles/gsdtest/node_modules/dsh-gsd/context-budget-tool.js` 为 4805 B @ Nov 27 18:00，与仓内当前文件同尺寸 | 说明"当前会话看不到工具"是**加载时机**而非代码问题（CONTEXT 的判断成立） |

## Common Pitfalls

### Pitfall 1: `source` 漏在任何一条返回路径上 = 一次失败的调用，不是"少个字段"
**What goes wrong:** 工具对模型返回 `INVALID_TOOL_OUTPUT` 错误，而不是缺字段的读数；在降级路径上尤其容易漏（`budgetReport` 现在的 floor 只有 `available/level/noticePct/warnPct/criticalPct`）。
**Why it happens:** 两道校验串联：(a) `tools.register()` 同步 `assertSupportedJsonSchema(output.schema)`；(b) 每个成功值还要过 `validateJsonSchemaValue(tool.output.schema, detached, 'value')`，违规抛 `ToolOutputError`。本会话实测：把 `source` 设为 `required: true` 后，一个不带 `source` 的降级值校验结果是 `["missing required property \"value.source\""]`。
**How to avoid:** 让 `budgetReport` 成为**唯一**产出形状的函数，并在 floor 对象里就把 `source` 写死（D-04），available 分支从入参取；`resolveReading` 只负责决定传什么。
**Warning signs:** 模型说"工具报错 INVALID_TOOL_OUTPUT"；或 schema 改了但某条 `return` 分支没跟着改。
**Evidence:** `[VERIFIED: dsh-tools/src/index.ts:128-151]`、`[VERIFIED: dsh-tools/src/pipeline.ts:544-548]`、`[VERIFIED: .planning/phases/07-context-budget-tool/07-RESEARCH.md 内实测输出 E2]`

### Pitfall 2: 输出 schema 不是"随便写个 JSON Schema"——方言对了才不炸注册
**What goes wrong:** 两种典型写法会直接让 `defineTool` 抛 `JsonSchemaError`、工具静默不注册：(a) 在 `output.schema` 根上写顶层 `required: [...]`；(b) 对象节点漏写 `additionalProperties`。
**Why it happens:** `defineTool` 的 `output.schema` 类型是 `ValueSchemaSpec`（author DSL），由 `compileValueSchema` 编译：根节点 `allowRequired: false`（顶层 `required` 被 `assertAuthorKeys` 拒），属性节点 `allowRequired: true`（`required: true` 被收进 `required[]`）；`type:'object'` 分支强制 `additionalProperties must be explicitly true or false`。
**How to avoid:** 沿用现有写法：每个属性对象里写 `required: true`；对象节点写 `additionalProperties: false`。加 `source` 时照抄 `level` 的形态。
**Warning signs:** `JsonSchemaError: unsupported JSON schema: schema.required is not supported by the value schema DSL`（本会话实测，见 §Code Examples E2-C）。
**Evidence:** `[VERIFIED: dsh-tools/src/schema.ts:98,293-296,367-370,578-580]`

### Pitfall 3: 注册期抛错会被 `index.js` 的 `.catch` 吞成一行 warn ⇒ 工具"凭空消失"
**What goes wrong:** 任何注册期异常（schema 不合法、`normalizeThresholds` 因 row config 自相矛盾抛 `RangeError`、`@deepseek-ai/dsh-tools` 解析不到）都只走 `ctx.logger.warn`，`apply()` 正常返回、skills 正常、进程正常——**工具没了但没人报错**。
**Why it happens:** `index.js:56-64` 的 `.then(...).catch(...)` 是刻意设计的（"失败的只能是这个工具，绝不能把 skills 那一行一起拖垮"），且 `registerContextBudgetTool` 在 `then` 里先跑 `normalizeThresholds({notice: config.noticePct, …})`（`context-budget-tool.js:45-49`）——**注册期就有一次可能抛错的阈值归一**。
**How to avoid:** (a) `execute()` 里的阈值归一必须 try/catch（D-08，注意这跟注册期那次是两次独立调用）；(b) SC1 的证据必须是"工具真的能被调用"，而不是"进程没崩"；(c) 单测里给 `registerContextBudgetTool` 加一条 host-gated 冒烟（`ERR_MODULE_NOT_FOUND` → `t.skip`，沿用既有惯例）。
**Warning signs:** `--dump-config` 有 row、boot 成功、但模型调不到工具。
**Evidence:** `[VERIFIED: index.js:49-70]`、`[VERIFIED: context-budget-tool.js:44-49]`

### Pitfall 4: `ctx.logger` 在出厂组合下只入 buffer，**不能**当证据面
**What goes wrong:** 把 SC1 的判据押在 `[dsh-gsd] context budget tool: read_context_budget` 这行 info（或 `… unavailable: …` 这行 warn）上，结果 headless/web 的 stdout/stderr 里什么都没有。
**Why it happens:** cordis 的 `LoggerService` 构造函数安装的默认 exporter 只做 `self.buffer.push(message)`（环形 1000 条），不打印；`dsh-base` / `dsh-headless` 的 patch 里**没有** `ctx.logger` exporter 行（唯一的 `exporter:` 键属于 `session-telemetry-otel` 的 OTLP 配置）。
**How to avoid:** 证据面只用三种可观测物：`--dump-config`（row）、`--json` 的 NDJSON 事件（`tool_call.tool` / `tool_result`）、或探针插件 `process.stdout.write`。
**Warning signs:** 期望看到日志却只看到 help/usage 文本。
**Evidence:** `[VERIFIED: cordis/src/logger.ts:208-228]`；`[ASSUMED]` "出厂 profile 无 logger exporter" 这一负向结论（见 Assumptions Log A2 + 其证伪步骤）

### Pitfall 5: headless 一次性会话**没有可用凭据**（本机实测）
**What goes wrong:** SC1/SC3 想用 `dsh --profile <tmp> --json "…"` 拿真实读数，第一次跑就在 step 1 结束：`llm-deepseek: no API key … MISSING_CREDENTIAL`，exit 1。
**Why it happens:** headless 组合把 `credentials` / `authorization` / `deepseek-account` 三行 `disabled: true`（"One-shot jobs use launch-time credentials instead of the interactive store"），于是 `resolveDeepSeekApiKey` 只剩 `launchEnvironmentOf(ctx).get(ref)` 一条路，即需要 `DEEPSEEK_API_KEY` 在被启动环境里；本机 `env` 里没有该变量。
**How to avoid:** 计划里必须给 SC1 留**第二条不依赖模型的取证路**（探针插件 / `ctx.tools.schemas()`），或把"导出 `DEEPSEEK_API_KEY` 再跑"写成显式的 checkpoint（用户环境动作，不是代码动作）。
**Warning signs:** NDJSON 只有 `status` 帧 + `type:"final"` 带 `reason.error.code = MISSING_CREDENTIAL`。
**Evidence:** 本会话实测输出（见 §Code Examples E4）；`[VERIFIED: dsh-headless/cordis.patch.yml]`、`[VERIFIED: dsh-llm-deepseek/src/credential.ts:15-22]`

### Pitfall 6: `projectedTokens` 天然会缺席——别把它当 bug，也别在降级时把它当必需
**What goes wrong:** 期望每次调用都有 `projectedTokens`；一旦投影未就绪（`sampledSurfaceTokens` 尚未采样，即首个带 usage 的 `assistant/message` 之前）就以为投影坏了。
**Why it happens:** wire view 的公式是 `Math.max(0, pressureTokens + surfaceTokens - sampledSurfaceTokens)`，**仅当 `pressureTokens` 与 `sampledSurfaceTokens` 都有值**时才输出该键（`...pressureTokens === undefined || sampledSurfaceTokens === undefined ? {} : { projectedTokens: … }`）。
**How to avoid:** 沿用现有约定——无值就**不出现该键**（`tests/context-budget.test.mjs:41-42` 已钉住"不塞 null/0"），`render()` 用 `projectedTokens !== undefined` 判。
**Warning signs:** 同一会话第一次调用没有 `projectedTokens`，第二次有。
**Evidence:** `[VERIFIED: dsh-token-meter/src/usage-projection.ts:202-211]`

### Pitfall 7: `--dump-config` 证明不了工具存在（D-02 的判据要写死在计划里）
**What goes wrong:** 把"`--dump-config` 里有 `gsd` row"当成 SC1 达成，从而漏掉 CTX-01 真实成败。
**Why it happens:** dump 渲染的是 loader entry 列表（`id`/`name`/`config`/`disabled`/`insert`）加上逐层来源注释；它**从不枚举工具注册表**。本会话在一次性 `DSH_HOME` 里跑 headless 组合的 dump：396 行、无 `read_context_budget`；`toolName:` 只出现两次，是 `tool-subagent` 自己的 **row config**（`toolName: subagent` / `subagent_fork`）。
**How to avoid:** 计划里把 SC1 拆成两句判据：①dump 里的 row（第一句）；②运行时真调（第二句，D-02 退路）。两者都要有命令与期望输出。
**Warning signs:** SUMMARY 里只贴了一段 YAML。
**Evidence:** 本会话实测（§Code Examples E3）；`[VERIFIED: dsh/src/dump-config.ts:32-52]`、`[VERIFIED: dsh-app-boot/src/index.ts:651-700]`

### Pitfall 8: `file:` 装的是**打包快照**，改完源码不重装就测的是旧代码
**What goes wrong:** 改完 `context-budget.js` 直接跑探针，读数里没有 `source`，误判"代码没生效"。
**Why it happens:** `dsh plugin add file:<path>` 走 pnpm 的目录依赖，落盘成 `node_modules/dsh-gsd` 的**实目录快照**（实测 `~/.dsh/profiles/gsdtest/node_modules/dsh-gsd` 非 symlink，内容恰为 `package.json.files`），并且快照里还带自己的 `node_modules`。
**How to avoid:** 取证链顺序固定为「改源码 → `add --force`（或 `remove` 后 `add`）→ 再跑」；本仓 `cordis.patch.yml` 顶部 DEV NOTE 已写明。
**Warning signs:** 探针读数与仓内源码不一致；快照里文件 mtime 早于本次编辑。
**Evidence:** 本会话实测（`ls -la ~/.dsh/profiles/gsdtest/node_modules/dsh-gsd`）；`[VERIFIED: cordis.patch.yml:14-16]`

## Code Examples

> 全部为本会话在本机真实执行过的命令与**原始输出**（宿主目录：`$DSH_INSTALL=/Users/yue.weny/.nvm/versions/node/v24.21.0/lib/node_modules/@deepseek-ai/dsh`）。可原样重跑。

### E1 — `ctx.get(absent)` 返回 `undefined`，不抛

```bash
cd "$DSH_INSTALL" && node --input-type=module -e "
import { Context } from '@deepseek-ai/cordis'
const ctx = new Context()
let r
try { r = ctx.get('nope') } catch (e) { r = 'THREW: ' + e.message }
console.log('ctx.get(absent) =>', JSON.stringify(r))
"
# ctx.get(absent) => undefined
# typeof ctx.get => function
```

⇒ `execute()` 里 `ctx.get('tokenMeter') === undefined` 判空是**正确**写法（`context-budget-tool.js:74` 已如此）。

### E2 — output schema 方言：正例、加 `source` 的正例、顶层 `required` 的**负例**、返回期校验

```bash
cd "$DSH_INSTALL" && node --input-type=module -e "
import { valueSchemaSpecToJsonSchema, validateJsonSchemaValue } from '@deepseek-ai/dsh-tools'
const LEVELS = ['ok','notice','warn','critical','unavailable']
const current = { type:'object', additionalProperties:false, properties:{
  available:{type:'boolean', required:true},
  level:{type:'string', required:true, enum:[...LEVELS]},
  usedPct:{type:'number'}, pressureTokens:{type:'integer'} } }
console.log('A', JSON.stringify(valueSchemaSpecToJsonSchema(current)))
const withSource = { ...current, properties: { ...current.properties,
  source:{type:'string', required:true, enum:['tokenMeter','sessionProjections','both','none']} } }
console.log('B required =>', JSON.stringify(valueSchemaSpecToJsonSchema(withSource).required))
try { valueSchemaSpecToJsonSchema({ type:'object', required:['available'], additionalProperties:false,
      properties:{ available:{type:'boolean'} } }); console.log('C ACCEPTED') }
catch (e) { console.log('C REJECTED:', e.name + ': ' + e.message) }
"
```

原始输出：

```
A {"type":"object","additionalProperties":false,"properties":{"available":{"type":"boolean"},
  "level":{"type":"string","enum":["ok","notice","warn","critical","unavailable"]},
  "usedPct":{"type":"number"},"pressureTokens":{"type":"integer"}},
  "required":["available","level"]}
B required => ["available","level","source"]
C REJECTED: JsonSchemaError: unsupported JSON schema: schema.required is not supported by the value schema DSL
```

返回期校验（`source` 必选后的三条）：

```
D1 floor WITHOUT source => ["missing required property \"value.source\""]
D2 floor WITH source    => []
D3 extra key            => ["\"value.extra\" is not a declared property (additionalProperties: false)"]
```

⇒ **`required: true` 写在每个属性对象里是正确方言**（编译成顶层 `required: [...]`），加 `source` 合法；顶层 `required: [...]` 会被拒。降级返回值不带 `source` ⇒ 调用失败。

### E3 — `--dump-config` 在一次性 `DSH_HOME` 里的真实输出（证明"只到 row"）

```bash
TMPH=$(mktemp -d /tmp/dsh-ctx7-XXXXXX)
DSH_HOME=$TMPH dsh --profile ctx7probe --from-default-profile headless --dump-config
```

输出前几行（原样）：

```yaml
# == @deepseek-ai/dsh-base
- id: tool-plugin-manager
  name: '@deepseek-ai/dsh-plugin-manager/tools'
  disabled: true
...
# == @deepseek-ai/dsh-base, patched by @deepseek-ai/dsh-headless
- id: hmr
  name: '@deepseek-ai/dsh-hmr'
  disabled: true
```

同时创建的文件（实测）：

```
$TMPH/profiles/ctx7probe/cordis.patch.yml
$TMPH/profiles/ctx7probe/package.json          # dsh.profile.bundles = [dsh-base, dsh-headless]
$TMPH/profiles/ctx7probe/cordis.yml
$TMPH/profiles/ctx7probe/pnpm-workspace.yaml
```

全量 396 行；`grep -cE "read_context_budget"` = **0**；`toolName:` 仅 2 次，均为 `tool-subagent` 的 row config：

```
298:    toolName: subagent
303:    toolName: subagent_fork
```

⇒ D-02 的前提成立：**dump 只到 row**。顺手得到一条好消息：`dsh-base` 组合里 `token-meter`（:268-269）、`compaction-basic`（:270-271）、`session-projection`（:100-101）**都在**，且 `compaction-basic` **无 config**（默认 0.8 就是真值）。

### E4 — headless 一次性会话：boot 成功，模型调用因缺凭据失败（exit 1）

```bash
DSH_HOME=$TMPH dsh --profile ctx7probe --help      # exit 0，打印 headless 自己的 help
DSH_HOME=$TMPH dsh --profile ctx7probe --json "say hi"   # EXIT=1
```

`--json` 的 NDJSON（原样，节选）：

```json
{"type":"session","sessionId":"session-82ca37e6-…","cwd":"/private/tmp"}
{"type":"status","phase":"turn_start","turn":1}
{"type":"status","phase":"step_start","turn":1,"step":1}
{"type":"status","phase":"step_end","turn":1,"step":1}
{"type":"turn_end","turn":1,"reason":{"kind":"error","error":{"message":"llm-deepseek: no API key for provider route \"deepseek-official\"; store DEEPSEEK_API_KEY through the credentials service (the web Models page writes it), or export DEEPSEEK_API_KEY in the launching environment","code":"MISSING_CREDENTIAL"}}}
```

stderr：`dsh: MISSING_CREDENTIAL: llm-deepseek: no API key …`，**EXIT=1**。

⇒ ①`--help` 能无凭据完成整树 boot（含本插件 `apply()`）⇒ boot 级冒烟可用；②真读数需要 `DEEPSEEK_API_KEY`；③NDJSON 的 `tool_call` / `tool_result`（`dsh-headless/src/json-stream.ts:293-310`）是 SC1/SC3 的最佳脚本化证据面。

### E5 — headless NDJSON 里"工具被调用"的确切形状

```jsonc
// dsh-headless/src/json-stream.ts:293-310（逐字）
case 'tool/call':
  write({ type: 'tool_call', callId: event.data.callId, tool: event.data.name,
          input: parseArguments(event.data.arguments) })
case 'tool/result': {
  if (event.surfaceOp !== 'append') return
  write({ type: 'tool_result', callId: message.toolCallId,
          status: message.isError === true ? 'error' : 'completed',
          result: resultText(message.content), … })
}
```

⇒ SC1 第二句的断言可写成：NDJSON 中存在 `{type:"tool_call", tool:"read_context_budget"}` 且对应 `{type:"tool_result", status:"completed"}`。

### E6 — 运行时读压缩比例（Q1 的落地写法）

```js
// wiring 层（context-budget-tool.js），一行，不破坏 D-09 的纯度
const compaction = ctx.get('compaction')
const ratio = compaction && compaction.config && typeof compaction.config.thresholdRatio === 'number'
  ? compaction.config.thresholdRatio
  : undefined
return resolveReading({ meter, projections, compaction: ratio, session, thresholds })
```

```js
// 纯函数层（context-budget.js）——compaction 只是一个数字或 undefined
const compactionRatio = typeof compaction === 'number' && compaction > 0 && compaction <= 1
  ? compaction
  : HARNESS_COMPACTION_RATIO
```

依据：`[VERIFIED: dsh-compaction-basic/src/index.ts:129-130]`（`readonly config: ResolvedConfig`）、`[VERIFIED: dsh-compaction-basic/src/types.ts:59-60,70]`（`readonly thresholdRatio: number`）、`[VERIFIED: cordis/src/service.ts:57]`（Service 构造即 `reflect.provide(name, self)`，故 `ctx.get('compaction')` **就是** `BasicCompactionEngine` 实例）。

### E7 — 宿主侧的"工具表"公开读取面（若要探针插件路线）

```js
// 探针插件（只装在一次性 profile 里，不进仓）—— 无凭据、可脚本化
export const name = 'ctx7-probe'
export const inject = ['tools']
export function apply(ctx) {
  const dump = () => process.stdout.write(
    'TOOLTABLE ' + JSON.stringify(ctx.tools.schemas().map(t => t.name).sort()) + '\n')
  ctx.on('tools/change', dump)   // 工具表每次变化都打印（含 gsd 的异步 import 落点）
  setTimeout(dump, 1500)         // 兜底：异步注册完成后再打一次
}
```

依据：`[VERIFIED: dsh-tools/src/index.ts:305-317]`（`schemas(scope?)` public，`scope` 省略=全局）、`:199-202`（global 起底）、`:113-114`（`tools/change` emit）、`[VERIFIED: dsh-tools/src/events.ts:56]`。

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| 假设 `contextPressure()` 同时给 `projectedTokens`（探查文档 §3.2 的写法） | `contextPressure()` 只给 `{pressureTokens?, contextWindow?}`；`projectedTokens` 只在投影 wire view | rc.5（2026-11-27 首次实测） | 本仓 `context-budget.js:8-14` 的注释与实现已按此修正；本 phase 复核成立 |
| 用 `inject:['session']` 拿会话 | 宿主服务名是 `sessions`（复数）；会话只能从 `exec.agent.session` 取 | rc.5 | `inject:['session']` 会永远 pending（CTX-02 的原话，机制已定位） |
| 压缩比只能硬编码 0.8 | `ctx.get('compaction').config.thresholdRatio` 可读（`BasicCompactionEngine` public readonly） | rc.5 | Q1 结论：可读，但要防御"非 basic 后端无 config"与"per-model 覆盖" |
| `ctx.effect` 生成器里 `yield` 动态 import | 普通函数 effect + 自管 async import | 2026-11-27 真机 boot（`7e9955e`） | 生成器 `yield` Promise 会抛 `TypeError: Invalid effect`，整行挂掉 |
| 认为 `ctx.logger` 会打印到终端 | 出厂组合只入 buffer（无 exporter 行） | rc.5 | 证据面必须换（Pitfall 4） |

**Deprecated/outdated:**
- `sessionProjections.cachedSnapshot()`：源码注释显式 `@deprecated`（"Returns only values another read already computed and may omit keys; never use it to decide behavior"）。本仓用的是 `snapshot()`，正确。
- 抽象 `CompactionEngine` 没有任何"距离阈值"的读取方法：不要指望 `ctx.compaction` 上还有别的公开字段。

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | 一次性 profile 的 `add file:$PWD` 会执行 `package.json` 的 `prepack`（`node build.mjs && node --test`），因此耗时与产物改写成本高于纯拷贝 | Pattern 3 / Pitfall 8 | 若 pnpm 不跑 prepack：省时间，无风险；若跑：计划需预留构建窗口，且**必须先于本次 phase 的源码改动构建**？——不，`files` 快照按当前工作树打包，故只需注意耗时与 `.gsd-build-tmp` 残留 |
| A2 | 出厂 `dsh-base`/`dsh-headless` 组合里没有任何 `ctx.logger` exporter，故 `index.js` 的 info/warn 在探针里不可见 | Pitfall 4 | 若某插件内部挂了 exporter，则日志可用，SC1 可少写一个探针；**证伪步骤**：装好后故意在临时副本里破坏 `OUTPUT_SCHEMA`，跑 `--help`，看是否出现 `read_context_budget unavailable: …` |
| A3 | 探针里"第一次调用就期望有 `pressureTokens`"是安全的（工具调用发生时首个 `assistant/message` 已带 usage 提交） | Pitfall 6 | 若为空：那是宿主尚无 usage 样本（合法降级），不是 bug；计划应把"首调可能 `available:false`"写进期望，或先跑一轮纯对话再调 |
| A4 | `remainingToCompactionPct` 的"ratio 空间"语义对 agents 足够，且出厂窗口下 headroom 项不压过 ratio 项 | Open Questions Q1 | 小窗口（如 128k：`min(0.8×128k, 128k-65536-reserved)` ⇒ headroom 项胜出，真实触发点≈42%）下该数会**偏乐观** |
| A5 | 本机 `~/.dsh/profiles/gsdtest/node_modules/dsh-gsd` 的快照内容等于当前工作树（尺寸/mtime 一致） | Runtime State Inventory | 若不等：说明 `gsdtest` 装的是旧快照，"看不到工具是加载时机"的结论需要重新表述 |

## Open Questions

### Q1 —— `compactionRatio` / `remainingToCompactionPct` 的承保（**已答**）

- **What we know（逐条有证据）：**
  1. **ratio 可读**：`BasicCompactionEngine` 有 `readonly config: ResolvedConfig`（`[VERIFIED: dsh-compaction-basic/src/index.ts:129-130]`，注释"Resolved and validated compaction configuration."），`ResolvedConfig` 含 `readonly thresholdRatio: number`（`[VERIFIED: types.ts:59-60,70]`）。`CompactionEngine extends Service` 且 `super(ctx, 'compaction')`（`[VERIFIED: dsh-compaction/src/index.ts:119-122]`），cordis 的 `Service` 构造即 `provide(name, self)`（`[VERIFIED: cordis/src/service.ts:57]`）⇒ `ctx.get('compaction')` 就是该实例，`.config.thresholdRatio` 在 JS 运行时可直接读。
  2. **出厂值就是 0.8**：`DEFAULT_THRESHOLD_RATIO = 0.8`（`[VERIFIED: dsh-compaction-basic/src/config.ts:20]`），`const thresholdRatio = config.thresholdRatio ?? DEFAULT_THRESHOLD_RATIO`（`:78`）；而 `dsh-base` 的 `compaction-basic` row **无 config**（`[VERIFIED: dsh-base/cordis.patch.yml:355-356]`）⇒ 所有 shipped profile 的有效默认比就是 0.8。
  3. **但"距压缩线多远"不可精确导出**：真实触发是 `thresholdTokens = Math.floor(Math.min(contextWindow * policy.thresholdRatio, pressureBudgetTokens))`，`pressureBudgetTokens = contextWindow - reservedCompletionTokens - policy.headroomTokens`，`headroomTokens` 默认 `65_536`（`[VERIFIED: config.ts:191-194,75]`）。headroom 项在小窗口下胜出 ⇒ 单看 ratio 会把"还剩多少"算得偏乐观。
  4. **per-model 可覆盖**：`modelPolicies` 允许按 provider/model 覆盖 `thresholdRatio`（`[VERIFIED: types.ts:37-43,59-67]`、`config.ts:88-100`）⇒ `.config.thresholdRatio` 只是**默认**，不是当前 routed model 的有效值。
  5. **非 basic 后端没有该字段**：抽象 `CompactionEngine` 只声明三个 `compact*` 方法（`[VERIFIED: dsh-compaction/src/index.ts:136-192]`）⇒ 读取必须防御。
- **What's unclear:** 是否值得为"精确距离"去 import 后端包并复算 `resolveCompactSpec`（需要 `session.requestHeader()` 的 `maxTokens` 与 adapter 的 `defaultMaxTokens`）——本研究会判为**不值得**（越界依赖一个可选后端包，且路由信息可能缺席）。
- **Recommendation（planner 必须三选一并写进 PLAN）：**
  - **R1（推荐）**：`compactionRatio` = 运行时读取，读不到回落 `HARNESS_COMPACTION_RATIO`（0.8）；`remainingToCompactionPct` 保留、按同一 ratio 计算，并在 `render()` 文案里明确这是"ratio 空间"的估算（例如 `~30pp to the configured 80% ratio line`），在 CTX-01 的前向注记里写明 headroom 抵扣的存在。**代价**：无 schema 变更、现有 4 条用例只改断言数值来源。
  - **R2（更严格）**：ratio 读不到时**省略** `compactionRatio` 与 `remainingToCompactionPct` 两个键（沿用 `projectedTokens` 的"无值就不出现该键"惯例，`tests/context-budget.test.mjs:41-42` 是这条惯例的碑）。**代价**：测试 ② 现有断言（`r.compactionRatio === HARNESS_COMPACTION_RATIO`、`remainingToCompactionPct === 30`）要改成"显式传入 ratio 才有"，且 `render()` 要能无该字段。
  - **R3（最保守）**：删掉 `remainingToCompactionPct`（CTX-01/CTX-05 都没要求它），只留 `compactionRatio`。**代价**：改 schema + 改 `render()` + 改测试 ②；好处是彻底消除一个不可精确承保的数字。
- **不推荐**：保留硬编码 0.8 且不读服务（CONTEXT 明确问"若宿主有可读的配置面，是否改为读取"——答案是"有，且应该读"）。

### Q2 —— `exec.agent.session` 在子代理里的归属（**已答：子代理自己的会话**）

- **What we know：**
  1. `exec.agent` 由 agent loop 填成**自己**：`calls: toolCalls, signal, agent: this, log: { turn, step }`（`[VERIFIED: dsh-agent-loop/src/agent.ts:597]`），字段注释"set by the agent loop"（`[VERIFIED: dsh-tools/src/contracts.ts:187-188]`）。
  2. `Agent.session` 是"该 agent 驱动的活会话"（`[VERIFIED: dsh-agent/src/runtime-types.ts:193-195]`）。
  3. 子代理是**新建的 Agent，带独立 sessionId**：`await this.ownerCtx.agents.create({ sessionId: childId, … })`（`[VERIFIED: dsh-subagent/src/manager.ts:857-865]`；`childId` 与父会话不同，续接用 `agents.resume({ resumeSessionId: childId })`）。
  4. spawn 后端自述"runs each child as a fresh child Agent on the same cordis context (its own session, own system prompt, zero parent context)"（`[VERIFIED: dsh-subagent-spawn-in-process/src/index.ts:3-5]`）；fork 后端"SEEDED with a prefix of the parent's session log"——**seed 进的是子会话的日志，不是共享父会话的 Session 对象**（`[VERIFIED: dsh-subagent-fork-in-process/src/index.ts:1-8]`）。
- **结论对 D-10 证据设计的直接影响：**
  - 跨会话隔离**不需要两个进程**。同一个一次性 profile 里：父会话调 1 次 + 一次 subagent 委派（在子代理里调 1 次）⇒ 两次调用的 `exec.agent.session` 不同，读数应各自独立（子会话的 `contextWindow` 可能相同，`pressureTokens` 应反映子会话自己的量）。
  - 若要"两个会话"更纯粹，`dsh --profile … --session-id <id>` 可续接指定会话，也可连跑两次（每次新 sessionId，NDJSON 的 `{"type":"session","sessionId":…}` 会给出 id，见 E4）。
  - **取证时的坑**：子代理默认 delegation depth=1（本会话即 Example：`depth 1, maximum 1`），所以探针里**不能再嵌一层** subagent；且一次性 profile 的 headless 组合是否挂 `tool-subagent` 需按 dump 确认（本会话实测 dump 里有 `subagent` / `subagent_fork` 的 row config，即两行都在）。
  - 同时注意：`pressureTokens` 是**该会话**的 prompt 侧占用，所以"不串值"的断言应比较 sessionId 与读数，而**不要**假设父会话读数一定大于子会话（spawn 子是零上下文，fork 子带父前缀）。

### Q3 —— SC3 的"单调不减"在实现上具体断言什么（留给 planner 定口径）

- **What we know:** `pressureTokens` 是"最近一次 assistant usage 的 prompt 侧量和"，同一 step 内连调**会相等**（不是递增），下一个 request 才前进（`[VERIFIED: dsh-token-meter/src/usage-projection.ts:146-166]` 的文档逐字："`pressureTokens` is prompt-side only, so it holds still while a turn streams and steps forward once the next request reports its usage"）。
- **Recommendation:** 断言写成 `p2 >= p1 && p3 >= p2`（**非递减**），并显式允许相等；"除压缩点外"的例外点用 `level` 或 `projectedTokens` 的下降佐证，或干脆把 3 次调用放在 3 个不同 step（模型三条 tool call 串行）里以获得严格递增。

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| `dsh` CLI | D-01 一次性 profile、`--dump-config`、headless 一跑 | ✓ | `0.2.2-rc.5`（`dsh --version`） | — |
| `node` | 单测、`$DSH_INSTALL` 下的 schema 实测 | ✓ | `v24.21.0` | — |
| `pnpm` | `dsh plugin add file:$PWD` | ✓ | `12.11.2` | 无（`runPlugin` 在 127 时提示"pnpm was not found"） |
| 宿主包 `@deepseek-ai/dsh-*` | 仅 `context-budget-tool.js`、`index.js`、`plugin-boot.test.mjs` | ✗（仓内 `node_modules` 无宿主包；`require.resolve('@deepseek-ai/dsh-tools')` → `MODULE_NOT_FOUND`） | — | 既有惯例：`ERR_MODULE_NOT_FOUND` → `t.skip`；D-09 让核心逻辑不再需要宿主包 |
| `DEEPSEEK_API_KEY` | 真实模型调用（SC1 第二句 / SC3 证据） | ✗（本会话 `env` 无此变量；实测报 `MISSING_CREDENTIAL`） | — | **两条**：①让用户导出后再跑；②探针插件路线（E7，`ctx.tools.schemas()`，无需模型） |
| 网络（npm registry） | `add file:$PWD` 时解析 `dsh-gsd` 的两个 dependencies | 未验证 | — | 本机 registry 为镜像（默认 lagging）；如需可显式 `--registry https://registry.npmjs.org/`（仓规约第 9 条） |
| 3091 实例（PID 27841） | 不需要 | — | — | D-12：不重启、不依赖 |

**Missing dependencies with no fallback:**
- 无（`DEEPSEEK_API_KEY` 有探针插件这条 fallback；宿主包的缺失由 `t.skip` 与 D-09 的结构性分离兜住）。

**Missing dependencies with fallback:**
- `DEEPSEEK_API_KEY` → 探针插件路线（E7）或 checkpoint:human-verify。
- 宿主包（本地） → `t.skip`（既有惯例，CI 真跑）。

## Validation Architecture

> `workflow.nyquist_validation` 在 `.planning/config.json` 里为 `true` ⇒ 本节必填。

### Test Framework

| Property | Value |
|----------|-------|
| Framework | `node:test`（Node 内置，`node --test`） |
| Config file | 无（`package.json.scripts.test` 即配置：`node --test --test-concurrency=1 tests/*.test.mjs`） |
| Quick run command | `node --test --test-concurrency=1 tests/context-budget.test.mjs tests/plugin-boot.test.mjs` |
| Full suite command | `npm test`（= `node --test --test-concurrency=1 tests/*.test.mjs`） |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| CTX-01 | `usedPct` 一位小数 + 与窗口比值一致（±0.1） | unit | `node --test tests/context-budget.test.mjs`（用例 ②） | ✅（`context-budget.test.mjs:33`） |
| CTX-01 | `level` 四档边界 49.9/50/65/75 | unit | 同上（用例 ①） | ✅（`:19`） |
| CTX-01 | 阈值入参覆盖（`normalizeThresholds` 越界回落 + 顺序颠倒抛 `RangeError`） | unit | 同上（用例 ④） | ✅（`:67`） |
| CTX-01 | **`source` 出现在正常路径且值域合法** | unit | 同上（用例 ② 扩断言，D-05） | ✅ 文件在，断言待加 |
| CTX-01 | `output.schema` 能被宿主方言编译（`required:true` 写法对） | unit（host-gated） | `node --test tests/plugin-boot.test.mjs`（新增 1 条，`ERR_MODULE_NOT_FOUND`→skip） | ⚠️ Wave 0（需 `valueSchemaSpecToJsonSchema`，故须 skip 策略） |
| CTX-01 / SC1 | 工具出现在运行时工具表 | runtime probe | Pattern 3 第 3/4 步（`--dump-config` 的 row + `--json` 的 `tool_call`） | ❌ Wave 0（一次性 profile 脚本/手工序列） |
| CTX-02 | 缺 `exec.agent` 时返回结构化错误而非抛错 | unit | `context-budget.test.mjs`（`resolveReading` 新用例：`session: undefined`） | ❌ Wave 0 |
| CTX-02 | 跨会话不串值 / 同会话非递减 | runtime probe | Pattern 3 + E4 的 `sessionId`；子代理作第二会话（Q2） | ❌ Wave 0（探针脚本） |
| CTX-03 | `tokenMeter` 缺席 / 抛错 / 读数缺失 → `available:false` + `reason` + `source:'none'` | unit | `context-budget.test.mjs`（`resolveReading` 新用例 ×3，用假 meter） | ❌ Wave 0 |
| CTX-03 | 阈值矛盾 → `available:false` + `reason` + `source:'none'`（D-08） | unit | 同上（假 thresholds） | ❌ Wave 0 |
| VER-01 | 上述纯函数覆盖合并计数 | unit | `npm test` | ✅ 部分 |

> **为什么要把 `resolveReading` 的用例放 `context-budget.test.mjs`：** 该文件只 import 纯函数模块，**本地无宿主包也能跑**（`context-budget.test.mjs:1-6` 的注释即此意）。这是 D-09 最大的收益：把"100 行零覆盖"变成"五条路径可本地跑"。

### Sampling Rate

- **Per task commit:** `node --test --test-concurrency=1 tests/context-budget.test.mjs`
- **Per wave merge:** `npm test`（全量 58+N；注意 `build-smoke` 会真跑一次 `node build.mjs`，约 6-7 s）
- **Phase gate:** `npm test` 全绿 + Pattern 3 的探针证据（`--dump-config` 的 row 行原文 + NDJSON 的 `tool_call`/`tool_result` 原文）贴进 SUMMARY，之后才进 `/gsd-verify-work`

### Wave 0 Gaps

- [ ] `tests/context-budget.test.mjs` —— 新增 `resolveReading` 五路径用例（服务缺席 / 服务抛错 / 投影缺席 / session 缺席 / 阈值矛盾），并覆盖 `source` 四值归因（`both`/`tokenMeter`/`sessionProjections`/`none`）
- [ ] `tests/context-budget.test.mjs` —— 用例 ②③ 追加 `source` 断言（D-05，不增计数）
- [ ] `tests/plugin-boot.test.mjs` —— 新增 1 条 host-gated 用例：`registerContextBudgetTool` 在真实 `ToolsService.register` 下不抛（或退一步：`valueSchemaSpecToJsonSchema(OUTPUT_SCHEMA)` 通过）。**需要把 `OUTPUT_SCHEMA` 从 `context-budget-tool.js` 导出**（当前是模块私有，`:20`）——这是一处**必须由 planner 决定**的小接口变更
- [ ] 一次性 profile 探针序列（Pattern 3 五步）—— 建议落成 `scripts/` 下的可重跑脚本**或**直接写进 PLAN 的 verify 任务命令块（D-01 不要求入库脚本；若入库需过 `pack-contents` 测试的 `files` 面）
- [ ] Framework install：无（`node:test` 内置）

#### `BUILD.md:16` 的精确改法（D-11）

当前该行逐字为（本会话 `awk 'NR==16'` 实测）：

```
# 每波可重跑测试（含真实构建 smoke）——预期 58（tests 总数；本地无宿主包时 50 pass / 8 skip，CI 含宿主包 52 pass / 7 skip，live 环境 58/58）
```

现状锚点：`grep -h "^test(" tests/*.test.mjs | wc -l` = **58**；skip 面 8 = `uat-harness` 7 + `plugin-boot ①` 1（STATE.md 已记）。若新增 N 条**host-free** 用例（`context-budget.test.mjs`）与 M 条**host-gated** 用例（`plugin-boot.test.mjs`，本地 skip / CI 跑）：

| 位置 | 现在 | 改后 |
|------|------|------|
| tests 总数 | 58 | `58 + N + M` |
| 本地（无宿主包）pass | 50 | `50 + N` |
| 本地 skip | 8 | `8 + M` |
| CI pass | 52 | `52 + N + M` |
| CI skip | 7 | `7` |
| live 环境 | `58/58` | `58+N+M / 58+N+M` |

> 只增加 host-free 用例（M=0）时四个数字的改法同上（skip 面不变）。**D-05 的"58 不动"仅适用于只往 ②③ 折断言的子任务**；一旦新增 `test(`，按 D-11 同提交改这一行，没有例外。

## Security Domain

`workflow.security_enforcement: true`，`security_asvs_level: 1`，`security_block_on: high`。

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | 本工具不涉及身份；宿主 `credentials`/`authorization` 行在 headless 被禁用属宿主策略 |
| V3 Session Management | **yes（只读）** | 会话身份只从 `exec.agent.session` 取，禁止自建/猜测 sessionId；工具对会话**只读**（`contextPressure` / `snapshot` 均无副作用） |
| V4 Access Control | **yes** | 工具是全局注册（`ctx.tools.register` 无 scope），故**任何** agent 都能调；不得在返回值里泄露别的会话数据（Q2：session 来自 `exec.agent`，天然按调用者隔离） |
| V5 Input Validation | **yes** | 入参三阈值由 `defineTool` 的 `parameters` 面 + `validateArgs` 与 `normalizeThresholds` 双重把关；`normalizeThresholds` 抛的 `RangeError` 必须被 `execute()` 转成结构化返回（D-08），**不得**把 `error.message` 之外的栈/路径回给模型 |
| V6 Cryptography | no | 无加密操作 |

### Known Threat Patterns for {DSH 插件工具 + 一次性 profile}

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| 通过矛盾入参触发未捕获异常，拖垮同会话其它工具 | Denial of Service | D-08 的 try/catch + `{available:false, reason, source:'none'}`；单测钉住（Wave 0） |
| 返回值里回显异常全文（可能含服务器路径/配置） | Information Disclosure | `reason` 只允许**固定短语**（如 `'tokenMeter service is unavailable in this profile'`）+ 受控的 `error.message`；不要拼接堆栈 |
| 一次性 profile 把用户真实凭据带入 | Information Disclosure | headless 组合已禁用 `credentials`（E4 实测：无 key 时报 `MISSING_CREDENTIAL`）；探针**不要**导出 `DEEPSEEK_API_KEY`，能不用就不用 |
| 探针残留污染下一次复验（旧快照/旧 session 掩盖真实行为） | Tampering | `mktemp -d` + 用后 `rm -rf`；`file:` 快照必须在源码改动**之后**重装（Pitfall 8） |
| 工具表证据被"进程没崩"冒充 | Repudiation | SC1 必须是"真调用"或"工具表枚举"，不得以 boot 成功代替（Pitfall 7） |

## Sources

### Primary (HIGH confidence)
- 宿主安装目录（本机，`0.2.2-rc.5`）：`@deepseek-ai/dsh/src/{args,dump-config,profile-boot,plugin}.ts`、`@deepseek-ai/dsh-token-meter/src/{index,usage-projection}.ts`、`@deepseek-ai/dsh-session-projection/src/index.ts`、`@deepseek-ai/dsh-tools/src/{index,schema,json-schema,pipeline,contracts,events}.ts`、`@deepseek-ai/cordis/src/{reflect,service,logger}.ts`、`@deepseek-ai/dsh-agent/src/runtime-types.ts`、`@deepseek-ai/dsh-agent-loop/src/agent.ts`、`@deepseek-ai/dsh-subagent/src/manager.ts`、`@deepseek-ai/dsh-subagent-{spawn,fork}-in-process/src/index.ts`、`@deepseek-ai/dsh-compaction/src/index.ts`、`@deepseek-ai/dsh-compaction-basic/src/{index,types,config}.ts`、`@deepseek-ai/dsh-session/src/index.ts`、`@deepseek-ai/dsh-headless/src/{startup,json-stream}.ts`、`@deepseek-ai/dsh-base/cordis.patch.yml`、`@deepseek-ai/dsh-headless/cordis.patch.yml`、`@deepseek-ai/dsh-web-app/cordis.patch.yml`、`@deepseek-ai/dsh-tool-cordis/src/providers.ts`
- 本仓（本会话 Read）：`context-budget.js`、`context-budget-tool.js`、`index.js`、`cordis.patch.yml`、`package.json`、`tests/context-budget.test.mjs`、`tests/plugin-boot.test.mjs`、`BUILD.md:16`、`.planning/REQUIREMENTS.md`、`.planning/ROADMAP.md`、`.planning/STATE.md`、`.planning/phases/07-context-budget-tool/07-CONTEXT.md`
- 本会话实测（原始输出见 §Code Examples E1–E4）：`ctx.get` 缺席语义、schema 方言正/负例、`--dump-config` 的 396 行输出、headless boot/凭据失败

### Secondary (MEDIUM confidence)
- 无（本 phase 不需要外部文档；宿主源码即权威源）

### Tertiary (LOW confidence)
- A1（`prepack` 是否在 `file:` 安装时执行）：未实测，仅据 pnpm/`npm pack` 语义推断
- A2（出厂 profile 无 logger exporter）：据组合清单负向 grep + logger 源码推断，已给证伪步骤

## Metadata

**Confidence breakdown:**
- Standard Stack（宿主 API 形状）：**HIGH** — 每条都落到 file:line，关键三条（`contextPressure` 返回形状、投影 wire 形状、`ctx.get` 缺席语义）另有实测
- Architecture（host-free seam + source 归因）：**HIGH** — 与 D-09/D-03 一致，且五条路径都能用假对象覆盖
- Pitfalls：**HIGH** — 注册期/返回期两道校验、`--dump-config` 只到 row、`file:` 快照、logger 不打印、缺凭据，全部有源码或实测支撑（A2 例外，已标 ASSUMED）
- SC1 取证可行性：**MEDIUM** — boot 级与 dump 级已实测可用；真读数一级取决于 `DEEPSEEK_API_KEY`（当前不可用）或探针插件（设计已给，未实跑）

**Research date:** 2026-11-28
**Valid until:** 2026-12-28（宿主 rc 系列仍在动；任何 `dsh` 版本变化都应重跑 E1–E4 四条实测）

## RESEARCH COMPLETE