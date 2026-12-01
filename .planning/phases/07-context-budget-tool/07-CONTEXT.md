# Phase 7: 上下文读数工具 - Context

**Gathered:** 2026-11-28
**Status:** Ready for planning

<domain>
## Phase Boundary

本 phase 只交付**一个 agent 可调用的工具** `read_context_budget`，满足 `CTX-01` / `CTX-02` / `CTX-03` / `VER-01` 四条判据。不接线 skill、不写分层文档、不做 `/gsd-health`（Phase 8），不做真机 UAT 与发布（Phase 9）。

关键前提（侦察结论，不是假设）：**代码已经存在**。`context-budget.js`（86 行纯函数）与 `context-budget-tool.js`（103 行 wiring）已由 `d810389` / `7e9955e` 落地，`index.js:45-70` 已在 `config.contextBudget` 门后注册它，`tests/context-budget.test.mjs` 已有 4 条纯函数用例。

因此本 phase 的实际工作不是"从零实现"，而是**补缺口 + 把盲区变成证据**：

1. `grep -rn "source" context-budget.js context-budget-tool.js` → **零命中**，而 `CTX-01` 与 ROADMAP SC2 都要求返回 `source`。这是本 phase 唯一确凿的功能缺口。
2. `execute()` 里 **39 行**决策逻辑（服务查找、两次 try/catch、session 缺失、投影失败）**零测试覆盖**（`07-PATTERNS.md` 实测纠正了此前"约 100 行"的估数） —— 因为它所在的模块 `import '@deepseek-ai/dsh-tools'`，而该包在本仓 checkout 里 `require.resolve` 直接 `MODULE_NOT_FOUND`。
3. `normalizeThresholds` 在阈值顺序颠倒时抛 `RangeError`，`execute()` 没有接住它 ⇒ 模型传矛盾入参会得到一次**工具调用失败**，与 `CTX-03` 的降级精神相悖（`CTX-03` 字面只写了 `tokenMeter` 缺失）。
4. 3091 实例（`PID 27841`）起于 **2026-11-27 14:55:25**，而两个工具文件的时间戳是 **17:50 / 18:00** ⇒ 当前会话的工具表里没有该工具。SC1 要的"运行时工具列表可见"在这个实例上无法凭空出现。

</domain>

<decisions>
## Implementation Decisions

### SC1 的证据面（重启时机）
- **D-01:** SC1 的"运行时工具列表可见"用**一次性 profile + 新会话**作证：新建一个临时 profile，以 `file:$PWD`（源码目录）安装 `dsh-gsd`，在里面新开会话、列出工具表并真调一次 `read_context_budget`。**不动 3091 实例**。选择理由是它证明的是"改源码 → 重装 → 工具出现"这条链，而不是证明一个已构建产物；且不打断用户当前会话。 — **Reversibility:** reversible — 一次性 profile 用完即删，不进入任何发布面。
- **D-02:** 若宿主根本不提供"工具表"可观测面（`--dump-config` 只打印 composition row、不打印工具名），退路是**在新会话里真调一次工具并拿到真读数**作为可见性证据，并把该局限写进 CONTEXT / SUMMARY，而不是把 SC1 判成 partial。

### `source` 字段
- **D-03:** `source` 表示**数据来源服务**，值域 `tokenMeter` / `sessionProjections` / `both` / `none`。它回答"这份数字是谁给的"，因此能直接解释 `projectedTokens` 为何可能缺席（投影读不到时 `source` 就不是 `both`）。否决了"新鲜度"读法（`live`/`unavailable`）——它与既有的 `available` 布尔几乎重叠，信息量偏低。
- **D-04:** `source` 作为**纯函数入参**传给 `budgetReport`，并在两条降级路径（缺 `contextWindow` / 缺 `pressureTokens`）上被**强制为 `'none'`**，与 `available:false` + `reason` 三者并存。不采用"降级时省略该字段"（`CTX-01` 把 `source` 写成必选）也不采用 `'unavailable'`（会与 `level` 的取值集合耦合）。
- **D-05:** `source` 的断言**并入现有 4 条用例**（② 正常路径 / ③ 降级路径），测试总数与 `BUILD.md:16` 的 `58` **均不动**。 — **Reversibility:** reversible — 后续若需独立用例，随时可拆。

### `level` 与错误态
- **D-06:** `level` **保留 5 档**（第 5 档 `unavailable`）。理由是代码（`LEVELS`）、`OUTPUT_SCHEMA` 的 `enum`、`execute-phase` 技能的 context-budget 表三处**已经一致**，收窄到 4 档反而要改两处已落地物，且与 `CTX-01` 的对齐可以用注记达成（见 D-07）。 — **Reversibility:** costly — 收窄 4 档需同步改 `LEVELS`、schema enum、技能文档与所有调用方判定。
- **D-07:** `CTX-01` 的原文**不改写**，只在它后面**追加一条带日期的前向注记**说明第 5 档的语义。遵循仓内 v1.0 已固化的惯例：历史签字只追加前向注记，不改写原文。
- **D-08:** 模型传入自相矛盾的阈值（如 `noticePct=90, criticalPct=10`）时，`normalizeThresholds` **仍抛 `RangeError`**（纯函数契约不变，调用方给了自相矛盾的参数就该被告知），但 **`execute()` 包 try/catch**，转成 `{ available:false, reason:'thresholds must satisfy notice <= warn <= critical', source:'none' }`。即：工具永不失败，纯函数仍然严格。否决了"纯函数静默排序修正"（会静默改变模型给的意图）。

### wiring 层与单调性
- **D-09:** 把 `execute()` 的**决策逻辑下移**到 `context-budget.js` 的 host-free 函数（形如 `resolveReading({ meter, projections, session, thresholds })`），`context-budget-tool.js` 只剩 `defineTool` + 薄调度。这与两个文件原本的分工理由（注释原话："单测只能安全地 import 纯函数模块"）完全一致，且能把服务缺失 / 服务抛错 / 投影缺失 / session 缺失 / 阈值矛盾五条路径全部纳入单测。
- **D-10:** `CTX-02` 的"同会话单调不减 / 跨会话不串值"取**断言语义**：工具不缓存、不记忆、不纠偏，只如实报宿主读数；用一次性 profile 连调 3 次、并在两个会话各调一次来**证明**它是宿主计量的性质。明确否决"保证语义"（插件内部记 `last-usedPct` 取 max）——那会在宿主压缩后回退时掩盖真实读数。 — **Reversibility:** costly — 一旦按"工具只报真值"发布，后续加内部记忆会改变已发布的外部行为契约。
- **D-11:** 允许为新增逻辑增加用例，并在**同一提交**里把 `BUILD.md:16` 的活体计数改成实测新值。`BUILD.md:16` 是仓内唯一允许改写的活体计数，"加一条 `test(` 就 +1，没有例外"。

### 边界
- **D-12:** 不重启 3091 实例，重启与真机 UAT 统一归 **Phase 9**。本 phase 的证据不依赖 3091 的内存态。

### 研究期修正（`07-RESEARCH.md` 实测后追加，2026-11-28）

- **D-13:** `compactionRatio` 改为**运行时读取** `ctx.get('compaction').config.thresholdRatio`（cordis `Service` 构造即 `provide(name, self)`，`BasicCompactionEngine.config` 是 public readonly 字段），读不到才回落 `0.8`。同时**字段语义与 `render` 文案必须标明这是 ratio 空间的估算**，不得暗示真实压缩点 —— 真实触发是 `floor(min(contextWindow*ratio, contextWindow - reservedOutput - headroomTokens))`，`headroomTokens` 默认 65536，小窗口下 headroom 项胜出（128k 窗口实际约 42%）。配套防御：非 `compaction-basic` 后端无 `config` 字段、per-model `modelPolicies` 可覆盖。 — **Reversibility:** costly — 一旦按"可读 + 估算语义"发布字段，改为省略或改名会改变已发布的外部契约。
- **D-14:** `source` 值域由 D-03 的四值**收为三值**：`tokenMeter` / `both` / `none`。依据：`CTX-03` 原文写死"`tokenMeter` 不可用时返回 `{available:false, reason}`"，因此**投影不得充当主读数**，`sessionProjections` 单独一档不可能出现。`both` 表示 tokenMeter 给了 pressure/window、投影补上了 `projectedTokens`。D-04 的两条降级路径强制 `'none'` 不变。
- **D-15:** SC1 的**一级证据**改为：一次性 profile 里跑一段探针读 `ctx.tools.schemas()`（该 API 是 public，省略 `scope` 即全局视图），打印 `read_context_budget` 的 name / parameters / output schema。依据：`--dump-config` 实测只输出 composition row（一次性 home 396 行、`read_context_budget` 零命中），而 headless 真调用需要凭据（实测 `MISSING_CREDENTIAL … export DEEPSEEK_API_KEY`，exit 1）。D-02 的"真调一次"降级为**可选加分项**，不再是主路径。
- **D-16:** 把 `OUTPUT_SCHEMA` 从 `context-budget-tool.js` **导出**，并新增一条 host-gated 测试（宿主包缺失时 `t.skip`）验证 schema 方言。依据：DSH 的方言是**每个属性对象内写 `required: true`**（注册期编译成顶层 `required` 数组），顶层 `required: [...]` 会被 `JsonSchemaError` 拒收；schema 写错只在真 profile 的注册期炸，单测看不见。
- **D-17:** SC3 的断言写**非递减**，不写严格递增。依据：`pressureTokens` 每个 step 才前进一次，同一 step 内连调会返回**相等**值；若探针要展示"读数真的在长"，把三次调用放到三个 step 里，而不是把断言收紧。

### Claude's Discretion

无。四块灰区全部由用户逐条选定，未留下"你决定"的项。

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### 本 phase 的实现对象与既有契约
- `context-budget.js` — 纯函数层：`DEFAULT_THRESHOLDS`（50/65/75）、`levelOf`、`budgetReport`、`round1`、`normalizeThresholds`、`HARNESS_COMPACTION_RATIO`。D-03/D-04/D-08/D-09 全部落在这个文件里。
- `context-budget-tool.js` — wiring 层：`defineTool` 调用、`parameters`（三个阈值入参）、`OUTPUT_SCHEMA`（含 `enum: LEVELS`）、`render()`、`execute()` 的 39 行决策逻辑（D-08/D-09 要动的地方；实测行数见 `07-PATTERNS.md`）。
- `index.js` §45-70 — 注册点：`config.contextBudget !== false` 门、`ctx.effect` 的**普通函数形态** + 自管 async import（刻意绕开"生成器只能 yield disposer"）、失败只 `logger.warn` 不拖垮 skills。
- `cordis.patch.yml` — bundle patch 的两行（`gsd` / `gsd-hooks-bridge`），SC1 里"composite row"指的就是这里。
- `tests/context-budget.test.mjs` — 现有 4 条纯函数用例（①四档边界 ②费率一位小数 ③降级 ④阈值归一）。D-05 要往里加 `source` 断言。
- `tests/plugin-boot.test.mjs` §1-40 — `cordisEffect` 契约镜像 + `ERR_MODULE_NOT_FOUND` 时 `t.skip` 的既有惯例；D-09 的新用例应沿用同一 skip 策略。
- `BUILD.md` §16 — 活体计数行（现 `预期的 58` 与 `58/58`），D-11 规定它必须与 `test(` 增量同提交。

### 判据与路线图
- `.planning/REQUIREMENTS.md` §19-21, §28 — `CTX-01` / `CTX-02` / `CTX-03` / `VER-01` 的逐字判据；D-07 的带日期注记追加在 `CTX-01` 后。
- `.planning/ROADMAP.md` — Phase 7 段：Goal 与 4 条 Success Criteria（SC1「工具出现在会话工具表」、SC2 返回形状、SC3 单调/不串值、SC4 降级不抛）。
- `.planning/PROJECT.md` — 核心价值与演进规则（"一条命令装好、声明式可回滚"决定了 D-01 不能污染发布面）。

### 沿用自前面 phase 的纪律
- `.planning/phases/06-gsd-1-23-0/06-CONTEXT.md` §D-02/D-04 — "审计 ≠ 判定"与"只修让判据变红的问题"两条纪律；本 phase 的 D-12（不越界做 Phase 9）与之同源。
- `.planning/phases/06-gsd-1-23-0/06-CONTEXT.md` §D-05 — 版本串不带宿主 rc；本 phase 新增的 `source` 值也**不得**内嵌版本号（这也是 D-03 否决"宿主+版本来源串"的第二个理由）。

### 宿主契约（本项目内唯一的 API 记载）
- `context-budget.js` §8-14 — 注释里记的 dsh 0.2.2-rc.5 源码实测三条：`ctx.tokenMeter.contextPressure(session)` 只返回 `{pressureTokens, contextWindow}`（**不含** `projectedTokens`）；`projectedTokens` 只在 `ctx.sessionProjections.snapshot(session, ['contextPressure']).values.contextPressure`；session 只能从 `exec.agent.session` 取（宿主没有 `session` 服务，`inject:['session']` 会永远 pending）。research 阶段应据此复核，而不是重新从零推断。

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `budgetReport({ pressureTokens, projectedTokens, contextWindow, thresholds })` — 已经是纯函数且无 I/O，D-03/D-04 只需给它加一个 `source` 入参，不必改结构。
- `levelOf(usedPct, thresholds)` — 四档边界判定（`>=critical` / `>=warn` / `>=notice` / 其余 `ok`），现有 ① 用例已经钉住 49.9/50/65/75 四个点。
- `normalizeThresholds()` — 越界回落默认值、顺序颠倒抛 `RangeError`；D-08 保留其契约。
- `render()` — 把读数折成一行中文/英文混排文本（`context: 43% used (86k/200k tokens, level ok)`），降级时只输出 `context budget unavailable: <reason>`。
- `OUTPUT_SCHEMA` — 已声明 `additionalProperties:false` 与 12 个属性；加 `source` 时要同时加进 schema 与 `enum` 相邻的位置。
- `tests/plugin-boot.test.mjs` 的 `cordisEffect(fn, label)` — 可直接复用的 cordis 契约镜像，用来证明新 effect 形态仍然合规。

### Established Patterns
- **纯函数 / wiring 两文件分工**：理由写在 `context-budget-tool.js` 顶部——该模块 import 宿主包，而"单测（以及无 node_modules 的本地 checkout）只能安全地 import 纯函数模块"。D-09 是这条分工的自然延伸，不是新架构。
- **`ctx.effect` 只能用普通函数 + 自管 async import**：生成器里 `yield` 一个 Promise 会同步抛 `TypeError: Invalid effect`，曾导致整个 `gsd` row 挂掉、72 个技能全丢而单测全绿。任何新 effect 都必须遵守，且应有契约测试兜底。
- **依赖宿主包的测试在 `ERR_MODULE_NOT_FOUND` 时 `t.skip`**，不 fail —— 这是本地无 node_modules 与 CI 有依赖两种形态下的既定折中。
- **判据只追加前向注记**（v1.0 固化）：D-07 是这条惯例在本 phase 的直接应用。

### Integration Points
- `index.js` 的 `config.contextBudget` 门 —— 一次性 profile 试验里如需关闭工具，这是唯一的开关。
- `ctx.get('tokenMeter')` / `ctx.get('sessionProjections')` —— 两个可选服务；**故意不进 `inject`**，缺席时要降级而不是让插件永远 pending。
- `exec.agent.session` —— 唯一的 session 来源；`exec.agent` 本身可缺省（D-09 要覆盖这条路径）。
- `cordis.patch.yml` 的 `gsd` row —— SC1 里"`--dump-config` 有对应 row"指的是它，不是指工具本身有一行。

</code_context>

<specifics>
## Specific Ideas

三条在讨论中被当作硬事实使用的实测证据（下游不必重新怀疑，但应复核其仍然成立）：

1. `grep -rn "source" context-budget.js context-budget-tool.js` → **零命中**。这是 `CTX-01` 缺口的原始证据。
2. `ps -o lstart= -p 27841` → `Fri Nov 27 14:55:25 2026`；`ls -l context-budget*.js` → `17:50` / `18:00`。时间序证明"当前会话看不到该工具"是加载时机问题，不是代码问题。
3. `node -e "require.resolve('@deepseek-ai/dsh-tools')"` → `MODULE_NOT_FOUND`（仓库**有** `node_modules`，但没有宿主包）。这是 D-09 的直接动因。

用户在本轮反复要求的取向：**证据要能重跑，叙述不能代替读数**。因此 SC1 不接受"代码存在 ⇒ 工具可见"的推论，CTX-02 也不接受"插件应该会单调"的断言 —— 两者都要一次性 profile 里的实跑输出。

</specifics>

<deferred>
## Deferred Ideas

### 交给 research 的 Open Questions（尚未决定，不属于其他 phase）
- **`compactionRatio` / `remainingToCompactionPct` 的承保** —— `HARNESS_COMPACTION_RATIO = 0.8` 是硬编码的**假设值**（宿主 `dsh-compaction-basic` 的默认 `thresholdRatio`，插件读不到对方的实际配置）。研究要回答：这两个字段该留、该去、还是该在返回里显式标"这是假设值 / 可配置"？若宿主有可读的配置面，是否改为读取？
- **`exec.agent.session` 在子代理里的归属** —— 工具被 subagent 调用时，`exec.agent.session` 指向子代理自己的会话还是父会话？这决定 D-10 的"跨会话不串值"证据该怎么设计（两个会话各调一次，是否必须跨越 subagent 边界）。研究比追问用户更合适——这是宿主源码问题，不是产品取好问题。

### 明确判给其他 phase 的
- **3091 重启与真机 UAT** → Phase 9（D-12）。
- **skill 接线、分层文档、`/gsd-health`** → Phase 8。
- **`BUILD.md:179` 的 022 行 rc.1 遗留、`build.mjs:317` 的陈旧注释、README 回滚死链** → Phase 6 已判 backlog，不在本 phase 复活。

</deferred>

---

*Phase: 7-上下文读数工具*
*Context gathered: 2026-11-28*