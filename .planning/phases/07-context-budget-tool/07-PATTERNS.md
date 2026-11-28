# Phase 7: 上下文读数工具 - Pattern Map

**Mapped:** 2026-11-28
**Files analyzed:** 6 个 tracked 落点（3 改实现/测试 + 2 改文档 + 1 改判据）+ 1 个 throwaway 探针（不入库）
**Analogs found:** 6 / 6 tracked（4 个 self-analog + 2 个同 genre analog）+ 1 个探针 genre（`role-match`）
**Base commit:** `a82778a`（`git status --porcelain` 空，本文件写入前实测）

**Scope:** 本 phase **不是 greenfield** —— `context-budget.js`（86 行）与 `context-budget-tool.js`（103 行）已由
`d810389` / `7e9955e` 落地，`index.js:49-70` 已在 `config.contextBudget` 门后注册。因此「closest existing analog」
对四个代码/测试落点而言**就是文件自身**：planner 需要的不是「抄哪个架构」，而是**每个插入点周围的既有形状**
（哪些 `return` 分支、哪个 `destructure` 列表、哪条断言逐字符盯着、哪个 count 同提交必须跟着动）。

> **行号复核：** 下面每条 `file:line` 都是本次在 `a82778a` 工作树上重新读的，不是从 `07-RESEARCH.md` 继承。
> 一处**必须纠正**：CONTEXT 与 RESEARCH 反复说 `execute()` 有「约 100 行决策逻辑」，实测 `context-budget-tool.js:63-101`
> 是 **39 行**（含首尾括号），整个文件 103 行。D-09 的 diff 规模按 **39 行上移 + 约 12 行读服务**估，不是 100 行。
> 另一处：CONTEXT 记的注册点是 `index.js:52-76`，实测是 **`index.js:45-70`**（注释从 `:45` 起，effect 块 `:53-69`）。
>
> **Tracked-source gate（#3645）：** 本文件引用的 24 个 analog 路径全部经 `git ls-files` 验证为 tracked。
> 仓内**没有任何 gitignored 镜像**被当作 analog：`skills/` `gsd-core/` `hooks/` `config/` `scripts/` 是
> `.gitignore:4-8` 内的构建产物，本文件一次都没引用它们（`scripts/` 的特殊风险见 F-04）。
>
> **逐字约定：** 代码块里的 `// …` 表示「逐字节省略」；未标注省略的代码块都是逐字复制（含缩进与标点）。

---

## 0. Load-bearing findings（会改变 planner 动作的发现）

按对 plan 的影响排序。**F-02 / F-04 / F-05 / F-07 是本次新增**（RESEARCH 未点名），且每一条都能让「看起来正确」的编辑打红或静默说谎。

### F-01 — 四个代码/测试落点的 analog 是自身；分类照常，但「抄」的对象是**插入点形状**

`context-budget.js` 仍是 `utility / transform`，`context-budget-tool.js` 仍是 `wiring / request-response`。
本 phase 没有任何新 tracked 文件（唯一新产物是一次性探针，见 §R-7 与 F-04）。因此
「Analog」列写「自身 + 目标行段」，planner 的 action 应写「在 `:55-61` 的 floor 加一行」而不是「新建一个纯函数文件」。

### F-02 — RESEARCH §Architecture Patterns Pattern 1 的示例代码会**二次抛错**（本次实测）

RESEARCH 给的是：

```js
  try { t = normalizeThresholds(thresholds) }
  catch (error) { return { ...budgetReport({ thresholds }), source: 'none', reason: error.message } } // D-08
```

`budgetReport` 的**第一行**就是 `const t = normalizeThresholds(thresholds)`（`context-budget.js:54`）⇒ 把同一个
矛盾阈值再喂回去必然再抛一次，D-08「工具永不失败」当场失效。本次实测：

```
$ node --input-type=module -e "import {budgetReport} from './context-budget.js'; budgetReport({thresholds:{notice:90,warn:65,critical:10}})"
invalid-thresholds budgetReport THREW: RangeError - thresholds must satisfy notice <= warn <= critical (got 90 / 65 / 10)
```

⇒ catch 分支只能 `budgetReport({})`（让它落回 `DEFAULT_THRESHOLDS`）或 `budgetReport({ thresholds: DEFAULT_THRESHOLDS })`。
**这是本文件里最值得逐字抄进 PLAN 的一条**：示例代码照抄即回归。

### F-03 — gate ⑯ 的硬形态（三个 assert，实测口径），以及 BUILD.md 里**恰好 2 个** `N/M` 形态

`tests/docs-consistency.test.mjs:505-549` 对 `BUILD.md` 下四个 assert（下面的消息文本以注释代替，原文是模板串），任一不满足即红：

```js
  const declaredHits = [...buildMd.matchAll(/预期\s+(\d+)/g)].map((m) => m[1])
  assert.equal(declaredHits.length, 1, /* 「预期 <数字>」的形态应恰 1 处 */)
  const selfPairs = [...buildMd.matchAll(/(\d+)\s*\/\s*(\d+)/g)].filter((m) => m[1] === m[2]).map((m) => m[1])
  assert.equal(selfPairs.length, 1, /* 「N/N」自配对形态应恰 1 处 */)
  assert.equal(Number(selfPairs[0]), declared, /* 两处活体计数互相矛盾 */)
  const REGISTRATION = /^test(?:\.(?:skip|todo|only))?\(/
  // …逐文件统计 ^test(… 的行数之和，与 declared 相等
```

本次在 `BUILD.md` 上复算：`预期N hits: 1 ['58']`、`self-pairs: 1 ['58']`、全部 `N/M` 形态只有 **2 个**：`58/58`，以及 `:99` 那句里的 `exit 1/2`（`1≠2`，不是 self-pair）。

**三个具体陷阱（每一条都能让一次「顺手改写」打红）：**

| 陷阱 | 触发方式 | 后果 |
|---|---|---|
| 第二个「预期 N」 | 在 `BUILD.md` 任何位置再写一句「预期 62」 | `declaredHits.length == 1` 红 |
| 第二个 `N/N` 自配对 | 写「2/2 条断言」「62/62」而没替换旧的 `58/58` | `selfPairs.length == 1` 红 |
| 注册行口径 | 只数 `test(`（漏 `test.skip(` / `test.todo(` / `test.only(`） | 与 `declared` 不等 ⇒ 红（`docs-consistency:530-541` 的注释即此意） |

⇒ D-11 的「同提交」不是礼貌要求：**新增 `test(` 的那个提交里若没改 `:16`，该提交上的 `npm test` 就是红的**。
plan 的任务边界不能切在「加测试」与「改计数」之间。

### F-04 — 入库探针**不能**放 `scripts/`；`build/lib/` 才是 tracked 且不进包的落点

- `scripts/` 在 `.gitignore:8` 内 ⇒ 放进去的文件**永远进不了 git**（`git status` 看不见，提交为空）。
- `build.mjs:204-205,373-374` 每次构建都对 `['skills','gsd-core','hooks','config','scripts']` 做 `rm -rf` + 重拷 ⇒
  手工放进去的文件**下一次 `node build.mjs` 就被删掉**（`npm test` 的 `build-smoke` 会真跑一次构建）。
- `build/` 本身**不在** `.gitignore`，且 `tests/pack-contents.test.mjs:60-63` 的 `FORBIDDEN_PREFIXES` 含 `'build/'`
  ⇒ `build/lib/*.mjs` 是 **tracked 且永不进安装包**的纯逻辑落点。`build/lib/row-probe.mjs` 就是先例。
- `tests/` 同样不进包，但 `tests/*.test.mjs` 的每个 `^test(` 都会被 gate ⑯ 计入 ⇒ 入库即连带改 `BUILD.md:16`。

⇒ 三条路各自成立，但**只有一条符合 D-01「不污染发布面」的最轻读法**：

| 落点 | tracked | 进包 | 计入 ⑯ | 评价 |
|---|---|---|---|---|
| `scripts/ctx7-probe.mjs` | ❌ 被 gitignore | ✅（构建产物树） | ❌ | **禁止**（F-04 前两条） |
| `build/lib/ctx7-probe.mjs` + `tests/ctx7-probe.test.mjs` | ✅ | ❌ | ✅（+1） | 若用户要「可重跑脚本」则选这条，`row-probe` 三层是现成 genre（§R-7） |
| `$TMPDIR` 下的临时文件 | — | ❌ | ❌ | **D-01/D-15 的默认路**：一次性 profile 用完即删，零入库成本 |

### F-05 — `render()` 把 80% 写死在文案里（`context-budget-tool.js:14`）⇒ D-13 的静默不一致点

```js
    `${remainingToCompactionPct}pp to the ~${Math.round(HARNESS_COMPACTION_RATIO * 100)}% harness compaction`,
```

读到宿主的 `thresholdRatio` 之后，若 `budgetReport` 改用它算 `remainingToCompactionPct`，而这一行仍读常量，
**读数与文案会来自两个不同的 ratio**（用户 patch 成 0.7 时：剩余百分点按 70% 算，文案还说 80%）。D-13 明确要求
「字段语义与 `render` 文案必须标明这是 ratio 空间的估算」⇒ `render` 的 destructure 列表（`:10`）必须收进
`compactionRatio`，收益是文案与数字同源、且降级时不会 undefined（floor 不含该键，但 `!available` 已提前 return）。

### F-06 — 三条降级 `return` 都是 `{ ...budgetReport({...}), reason }` 形态 ⇒ 把 `source:'none'` 放进 **floor** 即可全覆盖

`context-budget-tool.js:71,74,81`（session 缺失 / meter 缺失 / `contextPressure` 抛错）三处都是
`{ ...budgetReport({ thresholds, contextWindow: undefined }), reason: '…' }`。`budgetReport` 的 floor 实测今天是
5 键无 `source`：

```
floor keys= available,level,noticePct,warnPct,criticalPct,reason
```

⇒ 在 `context-budget.js:55-61` 的 `floor` 里加 `source: 'none'`（D-04），三条降级路径**自动**合规，
D-09 搬走决策逻辑后也一样；只改 happy path 则降级路径会漏字段 ⇒ `INVALID_TOOL_OUTPUT`（RESEARCH Pitfall 1）。
**这是「一处改动换四条路径正确」的最小编辑点。**

### F-07 — D-13 的读通**不强制**改测试 ②：不传 `compactionRatio` 时回落常量，`0.8 / 30` 仍成立（本次实测）

```
baseline compactionRatio= 0.8 remaining= 30 keys= available,level,usedPct,pressureTokens,contextWindow,noticePct,warnPct,criticalPct,compactionRatio,remainingToCompactionPct
```

`tests/context-budget.test.mjs:39-40` 的两条断言（`compactionRatio === HARNESS_COMPACTION_RATIO`、`remainingToCompactionPct === 30`）
在「参数缺省 → 回落 `HARNESS_COMPACTION_RATIO`」的形状下**原样保持绿**。⇒ D-13 的义务是**新增**一条
「显式传 0.7 ⇒ 读数与剩余都按 0.7」的用例，不是改旧的。RESEARCH Q1 的 R2（读不到就省略键）才会逼改旧断言——**D-13 选的是 R1**。

### F-08 — `tests/plugin-boot.test.mjs` ① 有 `warnings.every(...)` 白名单：新增 warn 文案必须含两个词之一

```js
  assert.ok(warnings.every((w) => w.includes('read_context_budget') || w.includes('context budget')), `unexpected warnings: ${warnings.join(' | ')}`)
```

`index.js:63` 的 warn 是 `[dsh-gsd] read_context_budget unavailable: …` —— 两个词都含，故今天恒绿。
本 phase **不动 `index.js`**，所以这条只是「别顺手加第三条 warn」的边界；若 planner 决定在注册路径新增 warn
（RESEARCH Pitfall 3 的建议 (c)），文案必须落在 `read_context_budget` / `context budget` 之内，否则 ① 立刻红。

### F-09 — 假对象的既有 genre 就在 `plugin-boot.test.mjs:45-51`，不需要引入 mock 库

本仓没有 `sinon` / `jest` / 任何 mock 依赖（`package.json` 连 `devDependencies` 键都没有，测试只用 Node 内置 `node:test`）。
「注入假服务」的既有形态是**手写对象字面量**：

```js
  const ctx = {
    logger: { info: () => {}, warn: (line) => warnings.push(String(line)) },
    effect: (fn, label) => cordisEffect(fn, label ?? 'anonymous'),
    skills: { registerProvider: () => { registered.push('skills-provider'); return () => {} } },
    tools: { register: (definition) => { registered.push(definition.name); return () => {} } },
    get: () => undefined,
  }
```

D-09 的 `resolveReading({ meter, projections, compaction, session, thresholds })` 正好吃同一套字面量（`{ contextPressure() { throw … } }` /
`{ snapshot: () => ({ values: {} }) }`），这是 D-09 能落地的第二个理由。

---

## 1. D-01..D-17 → 落点索引（只列会落到文件里的；其余是证据面/纪律）

| 决策 | 落点（实测行号） | 形态 |
|---|---|---|
| D-04 `source` 入参 + 降级强制 `'none'` | `context-budget.js:53`（签名）、`:55-61`（floor）、`:69-80`（available 分支） | 纯函数加 1 个入参 + floor 加 1 行 |
| D-08 `RangeError` 转结构化返回 | `context-budget.js` 新函数的第一段 `try/catch`（**F-02 的坑**） | catch 内 `budgetReport({})` |
| D-09 决策下移 | `context-budget-tool.js:63-101`（39 行）→ `context-budget.js` 新 `resolveReading` | 上移 + `:63-101` 瘦成读服务 |
| D-13 ratio 读通 | `context-budget.js:78-79`（两处常量）、`context-budget-tool.js:14`（文案）、`execute()` 里 `:73` 邻近处新增 `ctx.get('compaction')` | 入参 + 回落，不改 schema 键名 |
| D-14 `source` 三值 | `context-budget.js:25` 旁新增 `SOURCES`；`context-budget-tool.js:20-37` 的 `enum` | 复用 `LEVELS` 的既有形态 |
| D-16 `OUTPUT_SCHEMA` 导出 | `context-budget-tool.js:20`（`const` → `export const`） | 1 个词 |
| D-05 `source` 断言并入 ②③ | `tests/context-budget.test.mjs:33-50`、`:52-65` | 不增 `test(` |
| D-11 活体计数同提交 | `BUILD.md:16` | 4 个数字一起动 |
| D-07 判据前向注记 | `.planning/REQUIREMENTS.md:19`（`CTX-01` 行后） | 追加，不改写（§R-6） |
| D-15 SC1 一级证据 | 一次性 profile 里的探针（§R-7） | throwaway 或 `build/lib/` |
| — | **不落文件**：D-01/D-02/D-10/D-12/D-17 | 证据面与纪律 |

---

## 2. File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `context-budget.js` | utility（纯函数层 / host-free seam） | transform（数字 → 返回形状，零 I/O） | 自身 — `:52-85` `budgetReport` + `:41-48` `levelOf` + `:30-39` `normalizeThresholds` | exact (self)，**hard-constrained**（`validateJsonSchemaValue`：任一分支漏 `source` = 调用失败） |
| `context-budget-tool.js` | wiring / provider（工具注册 + 薄调度） | request-response（模型入参 → 宿主服务 → 返回值） | 自身 — `:63-101` `execute()` 的两条 `try/catch` + `:20-37` `OUTPUT_SCHEMA` | exact (self)，**hard-constrained**（`assertSupportedJsonSchema` 的 author DSL 方言） |
| `tests/context-budget.test.mjs` | test（纯函数单测，本地可跑） | batch（`node --test`，串行） | 自身 ②③；假对象形态抄 `plugin-boot.test.mjs:45-51` | exact (self) |
| `tests/plugin-boot.test.mjs` | test（host-gated 契约回归） | batch | 自身 ① 的 skip 分支 `:32-41` | exact (self) |
| `BUILD.md` `:16` | config（活体计数，单行） | file-I/O（被 ⑯ 读取） | 自身 + 断言体 `tests/docs-consistency.test.mjs:505-549` | exact (self)，**hard-constrained**（⑯ 四 assert） |
| `.planning/REQUIREMENTS.md` `CTX-01` | docs（判据 + 前向注记） | static content | `01-01-PLAN.md:99` / `03-SECURITY.md:112,135` / `04-DRILL-EVIDENCE.md:50` | role-match（**同文件无先例**） |
| 一次性探针（**不入库**或 `build/lib/`） | script / probe | file-I/O + event-driven（`tools/change`） | `.github/workflows/compat-matrix.yml:56-61` + `build/lib/row-probe.mjs:1-26` | role-match |

---

## 3. Pattern Assignments（R-1 … R-7）

### R-1. `context-budget.js`（utility / transform）

**Analog:** 自身。要抄的不是「新文件怎么开」，而是**三种既有形态**：文件头部的版本契约注释、模块级冻结常量、
以及 `budgetReport` 的「唯一产出形状」纪律。

**文件头形态（`:1-14`，新增函数要接在同一段契约注释之后）：**

```js
// context-budget.js — `read_context_budget`: 把 DSH 的**真**上下文数字交给 agent。
//
// …
// 版本契约（dsh 0.2.2-rc.5 源码实测，2026-11-27）：
//   - `ctx.tokenMeter.contextPressure(session)` → `{ pressureTokens?, contextWindow? }`
//     （**不含** projectedTokens；探查文档 §3.2 的写法需要按此修正）
//   - `projectedTokens` 只在会话投影里：
//     `ctx.sessionProjections.snapshot(session, ['contextPressure']).values.contextPressure`
//   - session 只能从工具回调的 `exec.agent.session` 取：宿主**没有** `session` 服务，
//     `inject: ['session']` 会永远 pending。
```

**常量形态（`:16-25`，`SOURCES` 要插在 `LEVELS` 紧邻处，供 schema 复用）：**

```js
/** 默认分档（百分比，按 usedPct 判定）：ok < notice < warn < critical。 */
export const DEFAULT_THRESHOLDS = Object.freeze({ notice: 50, warn: 65, critical: 75 })

/**
 * 宿主压缩兜底线的**假设值**：`dsh-compaction-basic` 的默认 `thresholdRatio = 0.8`。
 * 它是可配置的，插件读不到对方的实际配置，所以此值只作 advisory 参考。
 */
export const HARNESS_COMPACTION_RATIO = 0.8

export const LEVELS = Object.freeze(['ok', 'notice', 'warn', 'critical', 'unavailable'])
```

> 注：`:19-22` 的注释「插件读不到对方的实际配置」在 D-13 之后**已经不完全成立**（能读到时就用读到的）。
> 这句要么改，要么在 `SOURCES`/`resolveReading` 的注释里补一句「有则用读到的，读不到才回落此常量」。
> 这是仓内「注释是契约」的既有纪律（`plugin-boot.test.mjs` 的 ① 就是为一条注释立的碑）。

**`budgetReport` 全文（`:52-85`）——`source` 与 `compactionRatio` 的插入点都在这里面：**

```js
/** 纯函数：把宿主读数折算成工具返回值（不含任何 I/O，单测直接覆盖）。 */
export function budgetReport({ pressureTokens, projectedTokens, contextWindow, thresholds } = {}) {
  const t = normalizeThresholds(thresholds)
  const floor = {
    available: false,
    level: 'unavailable',
    noticePct: t.notice,
    warnPct: t.warn,
    criticalPct: t.critical,
  }
  if (typeof contextWindow !== 'number' || !Number.isFinite(contextWindow) || contextWindow <= 0) {
    return { ...floor, reason: 'contextWindow is unavailable for this session' }
  }
  if (typeof pressureTokens !== 'number' || !Number.isFinite(pressureTokens) || pressureTokens < 0) {
    return { ...floor, reason: 'pressureTokens is unavailable for this session' }
  }
  const usedPct = round1((pressureTokens / contextWindow) * 100)
  const report = {
    available: true,
    level: levelOf(usedPct, t),
    usedPct,
    pressureTokens: Math.round(pressureTokens),
    contextWindow: Math.round(contextWindow),
    noticePct: t.notice,
    warnPct: t.warn,
    criticalPct: t.critical,
    compactionRatio: HARNESS_COMPACTION_RATIO,
    remainingToCompactionPct: round1(Math.max(0, HARNESS_COMPACTION_RATIO * 100 - usedPct)),
  }
  if (typeof projectedTokens === 'number' && Number.isFinite(projectedTokens)) {
    report.projectedTokens = Math.round(projectedTokens)
  }
  return report
}
```

**本次要落的形状（三处，均为「最小编辑」）：**

1. `:55-61` 的 `floor` 加 `source: 'none'`（D-04）⇒ 三条降级路径自动合规（F-06）。
2. `:53` 签名加 `source`、`compactionRatio`；`:78-79` 的两处 `HARNESS_COMPACTION_RATIO` 改用
   `const ratio = typeof compactionRatio === 'number' && compactionRatio > 0 && compactionRatio <= 1 ? compactionRatio : HARNESS_COMPACTION_RATIO`
   （**RESEARCH E6 第二段逐字**），available 分支补 `source: <入参>`。
3. 新增 host-free `resolveReading`（D-09）。**候选形态**（planner 定稿；正确性已按 F-02/F-06 校正）：

```js
export const SOURCES = Object.freeze(['tokenMeter', 'both', 'none'])   // D-14 三值，形态同 :25 的 LEVELS

/** 纯函数：把可选的宿主服务折算成工具返回值。服务全部由调用方注入，本函数不做 I/O、不 import 宿主包。 */
export function resolveReading({ meter, projections, compaction, session, thresholds } = {}) {
  let t
  try {
    t = normalizeThresholds(thresholds)
  } catch (error) {
    // ⚠ 不能把原 thresholds 再喂给 budgetReport（它会二次抛，见 F-02）；空参即落回 DEFAULT_THRESHOLDS。
    return { ...budgetReport({}), source: 'none', reason: error.message }
  }
  if (!session) {
    return { ...budgetReport({ thresholds: t }), reason: 'no owning agent session (call this tool inside an agent turn)' }
  }
  if (meter === undefined || typeof meter.contextPressure !== 'function') {
    return { ...budgetReport({ thresholds: t }), reason: 'tokenMeter service is unavailable in this profile' }
  }
  let pressure = {}
  try {
    pressure = meter.contextPressure(session) ?? {}
  } catch (error) {
    return { ...budgetReport({ thresholds: t }), reason: `contextPressure failed: ${error && error.message ? error.message : error}` }
  }
  let projectedTokens
  try {
    const snapshot = projections && typeof projections.snapshot === 'function'
      ? projections.snapshot(session, ['contextPressure'])
      : undefined
    projectedTokens = snapshot && snapshot.values && snapshot.values.contextPressure
      ? snapshot.values.contextPressure.projectedTokens
      : undefined
  } catch {
    // 投影是可选增强：读不到就不返回 projectedTokens，绝不影响主读数。
  }
  const ratio = typeof compaction === 'number' && compaction > 0 && compaction <= 1 ? compaction : undefined
  return budgetReport({
    pressureTokens: pressure.pressureTokens,
    projectedTokens,
    contextWindow: pressure.contextWindow,
    thresholds: t,
    compactionRatio: ratio,
    source: projectedTokens === undefined ? 'tokenMeter' : 'both',
  })
}
```

> 三处**必须由 planner 拍板**的微决策（本文件只给证据，不代决）：
> (a) `source` 的归因依据是「`projectedTokens !== undefined`」还是「投影确实贡献了数字」——D-14 的三值域下两者等价，但写法要一致；
> (b) **只有**阈值矛盾那条分支必须用 `budgetReport({})`（F-02）；其余三条降级分支应传已归一化的 `{ thresholds: t }`，否则用户给的阈值回显会丢；
> (c) `SOURCES` 之外是否再加一层「非法值回落」——若加，回落值只有 `'none'` 是安全的（`'tokenMeter'` 会在降级路径上说谎）。
>
> **D-04 的「降级强制 `'none'`」为什么能自动成立（值得一条断言）：** 两条降级 `return` 都是 `{ ...floor, reason }`，
> 而 `source:'none'` 已在 floor 里；只有 available 分支把入参写进 `report`。⇒ 即使调用方在降级路径上传了 `'both'`，
> 返回值仍是 `'none'`。建议在 ③ 里加一句反向断言（「传了 `source:'both'` 但缺 window ⇒ 仍是 `none`」），
> 否则将来把 `source` 直接并进 `report` 初始化时，这个性质会静默丢失。

---

### R-2. `context-budget-tool.js`（wiring / request-response）

**Analog:** 自身。D-09 之后本文件只剩 `defineTool` + 薄调度，要抄的是**它现有的三块形状**：import 块、
`OUTPUT_SCHEMA` 的 author DSL、以及 `execute()` 里那两个刻意的 `try/catch`。

**Imports（`:1-6`，改后仍必须只有一条宿主 import；新增的纯函数从 `./context-budget.js` 取）：**

```js
// context-budget-tool.js — 工具注册层：只做 wiring，纯计算在 context-budget.js。
// 单独成文件的原因：本模块 import 宿主的 `@deepseek-ai/dsh-tools`，而单测（以及无
// node_modules 的本地 checkout）只能安全地 import 纯函数模块。
import { defineTool } from '@deepseek-ai/dsh-tools'

import { budgetReport, HARNESS_COMPACTION_RATIO, LEVELS, normalizeThresholds, round1 } from './context-budget.js'
```

**`render`（`:8-18`，F-05 的改动点；注意调用形态是 `render: (_args, value) => render(value)`）：**

```js
const fmtTokens = (n) => (n >= 1_000_000 ? `${round1(n / 1_000_000)}M` : n >= 1000 ? `${round1(n / 1000)}k` : `${n}`)

function render({ available, level, usedPct, pressureTokens, contextWindow, projectedTokens, reason, remainingToCompactionPct }) {
  if (!available) return [{ type: 'text', text: `context budget unavailable: ${reason ?? 'unknown reason'}` }]
  const parts = [
    `context: ${usedPct}% used (${fmtTokens(pressureTokens)}/${fmtTokens(contextWindow)} tokens, level ${level})`,
    `${remainingToCompactionPct}pp to the ~${Math.round(HARNESS_COMPACTION_RATIO * 100)}% harness compaction`,
  ]
  if (projectedTokens !== undefined) parts.push(`next request ≈ ${fmtTokens(projectedTokens)} tokens`)
  return [{ type: 'text', text: parts.join('; ') }]
}
```

D-13 的落法：destructure 里加 `compactionRatio`，第二行改成用 `Math.round(compactionRatio * 100)`，并把措辞改成
ratio 空间（例如 `pp to the configured ~N% ratio line (ratio-space estimate)`）。**不要**在这里重算 `remainingToCompactionPct`。

**`OUTPUT_SCHEMA`（`:20-37`，`source` 照 `level` 的形态加；D-16 只需加 `export`）：**

```js
const OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    available: { type: 'boolean', required: true },
    level: { type: 'string', required: true, enum: [...LEVELS] },
    usedPct: { type: 'number' },
    pressureTokens: { type: 'integer' },
    projectedTokens: { type: 'integer' },
    contextWindow: { type: 'integer' },
    noticePct: { type: 'number' },
    warnPct: { type: 'number' },
    criticalPct: { type: 'number' },
    compactionRatio: { type: 'number' },
    remainingToCompactionPct: { type: 'number' },
    reason: { type: 'string' },
  },
}
```

⇒ 加 `source: { type: 'string', required: true, enum: [...SOURCES] }`。**方言红线（RESEARCH Pitfall 2 实测）**：
`required: true` 写在**属性对象里**（编译成顶层 `required` 数组），根上写顶层 `required: [...]` 会被
`JsonSchemaError` 拒收；对象节点必须显式写 `additionalProperties: false`。

**注册 + `defineTool`（`:44-62`，注册期那次 `normalizeThresholds` 是**第二次独立调用**，别与 `execute()` 里那次合并）：**

```js
export function registerContextBudgetTool(ctx, config = {}) {
  const defaults = normalizeThresholds({
    notice: config.noticePct,
    warn: config.warnPct,
    critical: config.criticalPct,
  })
  return ctx.tools.register(defineTool({
  name: 'read_context_budget',
  description:
    'Report this session\'s real context usage from the DSH token meter. '
    // …
  parameters: {
    noticePct: { type: 'number', description: 'override the notice threshold in percent (default 50)' },
    warnPct: { type: 'number', description: 'override the warn threshold in percent (default 65)' },
    criticalPct: { type: 'number', description: 'override the critical threshold in percent (default 75)' },
  },
  output: { schema: OUTPUT_SCHEMA, render: (_args, value) => render(value) },
```

> 注册期这次归一**仍可能抛**（row config 自相矛盾时）⇒ 它走 `index.js:62-64` 的 `.catch` 变成一行 warn，
> 工具「凭空消失」（RESEARCH Pitfall 3）。D-08 只管 `execute()` 那次；注册期这次**不在 D-08 范围内**，
> planner 若想兜，必须显式写进 PLAN 并说明这是超出 D-08 的自愿加固。

**`execute()` 现状全文（`:63-101`，39 行；两个 `try/catch` 的形状是要保住的东西）：**

```js
  async execute(args, exec) {
    const thresholds = {
      notice: args.noticePct ?? defaults.notice,
      warn: args.warnPct ?? defaults.warn,
      critical: args.criticalPct ?? defaults.critical,
    }
    const session = exec.agent && exec.agent.session
    if (!session) {
      return { ...budgetReport({ thresholds, contextWindow: undefined }), reason: 'no owning agent session (call this tool inside an agent turn)' }
    }
    const meter = ctx.get('tokenMeter')
    if (meter === undefined || typeof meter.contextPressure !== 'function') {
      return { ...budgetReport({ thresholds, contextWindow: undefined }), reason: 'tokenMeter service is unavailable in this profile' }
    }
    let pressure = {}
    try {
      pressure = meter.contextPressure(session) ?? {}
    } catch (error) {
      return { ...budgetReport({ thresholds, contextWindow: undefined }), reason: `contextPressure failed: ${error && error.message ? error.message : error}` }
    }
    let projectedTokens
    try {
      const projections = ctx.get('sessionProjections')
      const snapshot = projections && typeof projections.snapshot === 'function'
        ? projections.snapshot(session, ['contextPressure'])
        : undefined
      projectedTokens = snapshot && snapshot.values && snapshot.values.contextPressure
        ? snapshot.values.contextPressure.projectedTokens
        : undefined
    } catch {
      // 投影是可选增强：读不到就不返回 projectedTokens，绝不影响主读数。
    }
    return budgetReport({
      pressureTokens: pressure.pressureTokens,
      projectedTokens,
      contextWindow: pressure.contextWindow,
      thresholds,
    })
  },
```

**D-09 之后的目标形态（约 12 行，逐字对齐 RESEARCH E6 第一段）：**

```js
  async execute(args, exec) {
    const thresholds = {
      notice: args.noticePct ?? defaults.notice,
      warn: args.warnPct ?? defaults.warn,
      critical: args.criticalPct ?? defaults.critical,
    }
    const compaction = ctx.get('compaction')
    const ratio = compaction && compaction.config && typeof compaction.config.thresholdRatio === 'number'
      ? compaction.config.thresholdRatio
      : undefined
    return resolveReading({
      meter: ctx.get('tokenMeter'),
      projections: ctx.get('sessionProjections'),
      compaction: ratio,
      session: exec.agent && exec.agent.session,
      thresholds,
    })
  },
```

> **两条不能丢的语义**（否则 CTX-02/CTX-03 回归）：(a) `exec.agent && exec.agent.session` 的短路必须保留
> （`exec.agent` 可缺省）；(b) `ctx.get()` 缺席返回 `undefined`、不抛（RESEARCH E1 实测），所以三处读服务
> 都不需要 try/catch —— 需要 catch 的是**服务方法**（`contextPressure` / `snapshot`），它们已经在纯函数里了。

---

### R-3. `tests/context-budget.test.mjs`（test / 纯函数单测）

**Analog:** 自身。文件头把「为什么只能 import 纯函数模块」写死了，这条不变量是 D-09 的**验收标准**之一。

**文件头 + imports（`:1-17`）：**

```js
// tests/context-budget.test.mjs — `read_context_budget` 的纯函数防线。
//
// 只 import 纯计算模块（context-budget.js）：注册层 context-budget-tool.js 需要宿主
// 的 `@deepseek-ai/dsh-tools`，而本地 checkout 无 node_modules，导入它会 ENOTFOUND。
// 口径来自 dsh 0.2.2-rc.5 源码实测：contextPressure() 只给
// { pressureTokens, contextWindow }；projectedTokens 来自会话投影。
import { test } from 'node:test'
import assert from 'node:assert/strict'

import {
  DEFAULT_THRESHOLDS,
  HARNESS_COMPACTION_RATIO,
  budgetReport,
  levelOf,
  normalizeThresholds,
  round1,
} from '../context-budget.js'
```

> ⚠ 头部注释里的 `ENOTFOUND` 是**笔误**：本次实测 `await import('./context-budget-tool.js')` 报
> `code = ERR_MODULE_NOT_FOUND`。抄 skip 判据时用 `plugin-boot.test.mjs:37` 的写法，别抄这句注释。

**D-05 要扩的两条（`:33-50` 与 `:52-65`，逐字）：**

```js
test('② budgetReport：usedPct 一位小数、窗口比值、剩余到压缩线的百分点', () => {
  const r = budgetReport({ pressureTokens: 524_288, contextWindow: 1_048_576 })
  assert.equal(r.available, true)
  assert.equal(r.usedPct, 50)
  assert.equal(r.level, 'notice')
  assert.equal(r.contextWindow, 1_048_576)
  assert.equal(r.compactionRatio, HARNESS_COMPACTION_RATIO)
  assert.equal(r.remainingToCompactionPct, 30) // 80 - 50
  // 无 projectedTokens 时不出现该键（而不是塞 null/0）
  assert.ok(!('projectedTokens' in r), 'projectedTokens must be omitted when the projection is unavailable')
  const withProjection = budgetReport({ pressureTokens: 300_000, contextWindow: 1_000_000, projectedTokens: 310_400 })
  assert.equal(withProjection.usedPct, 30)
  assert.equal(withProjection.level, 'ok')
  assert.equal(withProjection.projectedTokens, 310_400)
  assert.equal(round1(1.234), 1.2)
  // 超过压缩线时剩余百分点钳到 0，不出现负数
  assert.equal(budgetReport({ pressureTokens: 990_000, contextWindow: 1_000_000 }).remainingToCompactionPct, 0)
})

test('③ budgetReport：窗口/读数缺失时降级为 available:false + 原因，且回显阈值', () => {
  const noWindow = budgetReport({ pressureTokens: 123 })
  assert.equal(noWindow.available, false)
  assert.equal(noWindow.level, 'unavailable')
  assert.match(noWindow.reason, /contextWindow/)
  assert.equal(noWindow.noticePct, DEFAULT_THRESHOLDS.notice)

  const noPressure = budgetReport({ contextWindow: 1_000_000 })
  assert.equal(noPressure.available, false)
  assert.match(noPressure.reason, /pressureTokens/)

  const zeroWindow = budgetReport({ pressureTokens: 1, contextWindow: 0 })
  assert.equal(zeroWindow.available, false, 'a zero window must not divide by zero')
})
```

D-05 落法：② 加 `assert.equal(r.source, 'tokenMeter')` 与 `assert.equal(withProjection.source, 'both')`；
③ 三条降级各加 `assert.equal(x.source, 'none')`（外加 `SOURCES.includes(x.source)` 的值域断言更省事）。
**不新增 `test(`** ⇒ `BUILD.md:16` 不动（这是 D-05 与 D-11 的分水岭，见 F-03）。

**D-09 五路径新用例的形态**：标题沿用仓内的**带圈编号 + 中文短语**（① ② ③ ④ 5…），一个 `test(` 覆盖一条路径
或一组同族断言；假服务用手写字面量（F-09）。命名建议与 research 的五路径一一对应：
服务缺席 / 服务抛错 / 投影缺席 / session 缺席 / 阈值矛盾。**每条的断言终点必须是「形状」而非「值」**：
`available` / `level` / `source` / `reason` 四件套，理由见 S-4。

---

### R-4. `tests/plugin-boot.test.mjs`（test / host-gated）

**Analog:** 自身。D-16 的新用例只需**复用**三样现成物：`cordisEffect` 契约镜像、skip 分支、假 ctx 字面量。

**`cordisEffect` 契约镜像（`:15-30`，本 phase 不改，但它是「新增 registration 必须过这条」的唯一守卫）：**

```js
function cordisEffect(fn, label) {
  const effect = fn()
  if (typeof effect === 'function' || effect === null || effect === undefined) return effect
  if (typeof effect.then === 'function') throw new TypeError(`Invalid effect (promise returned) in ${label}`)
  if (typeof effect[Symbol.iterator] === 'function') {
    const iter = effect[Symbol.iterator]()
    while (true) {
      const step = iter.next()
      if (step.value !== null && step.value !== undefined && typeof step.value !== 'function') {
        throw new TypeError(`Invalid effect (yielded ${typeof step.value}) in ${label}`)
      }
      if (step.done) return undefined
    }
  }
  throw new TypeError(`Invalid effect in ${label}`)
}
```

**skip 惯例（`:32-41`，host-gated 用例的**唯一**合法写法；本地 skip、CI 真跑）：**

```js
test('① index.js apply 在 cordis effect 契约下不抛（skills 与 tool 两处 effect 都合规）', async (t) => {
  let mod
  try {
    mod = await import('../index.js')
  } catch (error) {
    if (error && error.code === 'ERR_MODULE_NOT_FOUND') {
      return t.skip('host packages (@deepseek-ai/dsh-*) are not installed in this checkout')
    }
    throw error
  }
```

**D-16 的新用例形态（建议追加在 ②`契约镜像自身可判定` 之后，成为 ③；`OUTPUT_SCHEMA` 需先 `export`）：**

```js
test('③ OUTPUT_SCHEMA 能被宿主方言编译（required:true 写在属性里，顶层无 required）', async (t) => {
  let valueSchemaSpecToJsonSchema
  let schema
  try {
    ({ valueSchemaSpecToJsonSchema } = await import('@deepseek-ai/dsh-tools'))
    ({ OUTPUT_SCHEMA: schema } = await import('../context-budget-tool.js'))
  } catch (error) {
    if (error && error.code === 'ERR_MODULE_NOT_FOUND') {
      return t.skip('host packages (@deepseek-ai/dsh-*) are not installed in this checkout')
    }
    throw error
  }
  const compiled = valueSchemaSpecToJsonSchema(schema)
  assert.ok(compiled.required.includes('available'))
  assert.ok(compiled.required.includes('source'))
  assert.deepEqual(compiled.properties.source.enum, [...SOURCES])
})
```

> 落地顺序有硬理由（gate ⑯ 的注释 `:503-504` 明说）：**先写这条 `test(` → 实跑取真实计数 → 把同一个数写回
> `BUILD.md:16`**，两者同提交。`SOURCES` 从 `../context-budget.js`（纯模块）导入，不要从 `-tool.js` 绕。

---

### R-5. `BUILD.md` `:16`（config / 活体计数）

**Analog:** 自身 + 断言体。**当前行逐字（`awk 'NR==16'` 实测，注意它在 `:9-24` 的 ```bash 围栏内）：**

```
# 每波可重跑测试（含真实构建 smoke）——预期 58（tests 总数；本地无宿主包时 50 pass / 8 skip，CI 含宿主包 52 pass / 7 skip，live 环境 58/58）
```

**四个（实为五个）数字的改法**（RESEARCH §Validation Architecture 的表，本次复核口径仍成立：`grep -h "^test(" tests/*.test.mjs | wc -l` = **58**；
本地 skip 面 8 = `uat-harness` 7 + `plugin-boot ①` 1；`build-smoke` 的 skip 在暖缓存下不触发）：

| 位置 | 现在 | 新增 N 条 host-free（`context-budget.test.mjs`）+ M 条 host-gated（`plugin-boot.test.mjs`）后 |
|---|---|---|
| `预期 N`（tests 总数） | 58 | `58 + N + M` |
| 本地 pass | 50 | `50 + N` |
| 本地 skip | 8 | `8 + M` |
| CI pass | 52 | `52 + N + M` |
| CI skip | 7 | `7` |
| `N/N` 自配对 | `58/58` | `58+N+M / 58+N+M`（两处必须同一个数） |

**Do not touch（⑯ 会红）：** 该行以外的任何位置都不要再出现「预期 <数字>」（`:16` 是唯一合法载体）；
不要在该行写「2/2」「3/3」这类同数比值（会变成第二个 self-pair）；不要把该行拆成多行（`:16` 这个行号被
`06-PATTERNS.md`、`05-VERIFICATION.md` 等文档当锚点引用）。
**只往 ②③ 折断言（N=M=0）时**：这一行**一个字符都不动**，且该提交上 ⑯ 仍绿 —— 这正是 D-05 与 D-11 的分界。

---

### R-6. `.planning/REQUIREMENTS.md` `CTX-01`（docs / 判据前向注记）

**Analog（三种既有「追加不改写」形态，任选其一并在 PLAN 里写明选的是哪个）：**

**(a) 行内追加上下文（最贴近「同一条 bullet 后补一句」）—— `01-01-PLAN.md:99` 的形态：**

```
**执行期结果（2026-11-10 checkpoint，blocking-human）：** 人类决策将目标版本改为 `@opengsd/gsd-core@1.20.1`…
```

**(b) 文件尾追加「后置更正」节（当更正涉及整篇结论时）—— `03-SECURITY.md:112` + `:135` 的形态：**

```
## 后置更正（2026-11-12，HEAD `ab9e2f4`）
…
**证据完整性声明：** 本更正是**追加**，不删改原文——T-03-14 原句保留并加显式失效标记，使「当时的观测」与「现在的实情」都可追溯。
```

**(c) 表格/清单内的负向更正标记 —— `04-DRILL-EVIDENCE.md:50` 的形态：**

```
| ⚠ **采样口径更正（负向）**：收尾时在同一 shell 里跑 `npm ls -g --depth=0` | … | …那次是采样口径错误，不得充当"全局 CLI 被毁"的证据… |
```

**被注记的原文（`REQUIREMENTS.md:19`，**不得改写**，只在其后追加）：**

```
- [ ] **CTX-01**: 插件注册一个 agent 可调用的工具 `read_context_budget`（`ctx.tools.register(defineTool(...))`，`output.schema` + `render` 必填），返回 `{ available, pressureTokens, projectedTokens, contextWindow, usedPct, level, compactionRatio?, source }`；`usedPct = pressureTokens / contextWindow * 100`（1 位小数），`level` 分档 `ok | notice | warn | critical`（阈值 50 / 65 / 75，可由入参覆盖）。…
```

**实测约束：**

- `grep -rn "前向注记" .planning/*.md` → **零命中**。这个措辞在仓内**没有先例**，planner 必须从上面 (a)(b)(c)
  里挑一种，不要自创第四种文体（D-07 的原话是「遵循仓内已固化的惯例」）。
- `grep -rn "REQUIREMENTS\|ROADMAP" tests/ build/lib/` 只命中 `uat-harness` 的 live 用例注释与
  `rewrite-map.cjs:7` 的注释 ⇒ **没有任何 per-commit 测试解析 `.planning/REQUIREMENTS.md`**。
  因此这条注记**没有机器守卫**（也不需要）：它的价值在 `07-SUMMARY.md` 里逐字复述，而不是另加断言。
- CTX-01 原文写的是**四档** `ok | notice | warn | critical`，代码是**五档**（`LEVELS` 含 `unavailable`，D-06 保留）。
  注记必须说清：第 5 档只在 `available:false` 时出现，属**降级态**而非用量分档。

---

### R-7. 一次性探针（SC1 一级证据，D-15）

**Analog（仓内唯一成形的「一次性 profile」序列）—— `.github/workflows/compat-matrix.yml:56-61` 逐字：**

```yaml
            CI_HOME="$(mktemp -d)"
            # 必须带 file: 前缀：`dsh plugin add <目录>` 在全新 DSH_HOME 里会走 pnpm 的
            # link:（符号链接、**不装依赖**），桥包解析不到，行级探针必红。file: 才是
            # 与 profile 安装一致的"复制 + 装依赖"语义（2026-11-27 实测）。
            DSH_HOME="$CI_HOME" ./node_modules/.bin/dsh plugin --profile rowprobe add "file:$PWD" >/dev/null
            node build/lib/row-probe.mjs --profile "$CI_HOME/profiles/rowprobe" --dsh ${{ matrix.dsh }}
```

这段（`mktemp -d` → `DSH_HOME=$TMP dsh plugin --profile <name> add file:$PWD` → 跑探针）就是 D-01 的骨架。
差异只有两点：本 phase 要**新开一个会话**（D-01）而不是只验行，且探针要读 `ctx.tools.schemas()`（D-15）。

**探针脚本的 genre（若走「入库可重跑」路线，抄 `build/lib/row-probe.mjs:1-26` 的头与退出码约定）：**

```js
#!/usr/bin/env node
// dsh-gsd row-probe — 行级探针：…
//
// Usage: node build/lib/row-probe.mjs --profile <profile-dir> --dsh <runtime-version>
//        [--host <dsh-install-dir>]   缺省从仓库 node_modules 或 DSH_INSTALL_DIR 找宿主
//
// Exit codes: 0 全部行可加载 / 1 IO·环境不成立 / 2 有行会被禁用或 pin 漂移。
import { parseArgs } from 'node:util'
// …（`existsSync`/`readFile`/`createRequire`/`dirname`/`join`/`resolve`/`pathToFileURL` 的 import 见 :15-20）

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const finish = (code, msg) => {
  if (msg) (code === 0 ? console.log : console.error)(msg)
  process.exit(code)
}
```

**探针本体（RESEARCH E7，逐字；`inject: ['tools']` + `ctx.tools.schemas()` 省略 `scope` = 全局视图）：**

```js
export const name = 'ctx7-probe'
export const inject = ['tools']
export function apply(ctx) {
  const dump = () => process.stdout.write(
    'TOOLTABLE ' + JSON.stringify(ctx.tools.schemas().map(t => t.name).sort()) + '\n')
  ctx.on('tools/change', dump)   // 工具表每次变化都打印（含 gsd 的异步 import 落点）
  setTimeout(dump, 1500)         // 兜底：异步注册完成后再打一次
}
```

> **异步性是这条证据的命门**：`index.js:53-64` 是「普通函数 effect + 自管 async import」⇒ 工具注册发生在
> `apply()` 返回**之后**。裸 `dump()` 一次会打空；必须 `tools/change` 事件 + 定时兜底（E7 正是为此写的）。
> 探针落点选择见 **F-04 的三行表**；D-01 不要求入库，默认 `$TMPDIR` throwaway。

---

## 4. ⛔ 会与锁定裁决冲突的「自然」pattern（照抄即违背 D-xx）

| 「自然」写法 | 出处 | 冲突的锁定裁决 | 正确写法 |
|---|---|---|---|
| `enum: ['tokenMeter','sessionProjections','both','none']`（四值） | `07-RESEARCH.md:381`（E2 的 `withSource` 实测样例）、`:227-230`（Pattern 2 的归因表） | **D-14 已收为三值** | `enum: [...SOURCES]`，`SOURCES = ['tokenMeter','both','none']`；`sessionProjections` **不得**出现在代码或 schema 里 |
| 「投影兜底出 pressureTokens+contextWindow ⇒ `source:'sessionProjections'`」 | `07-RESEARCH.md:229` + `:232` 的 ⚠️（明确留给 planner 选） | **D-14 的依据是 CTX-03 原文**：「tokenMeter 不可用时返回 `{available:false, reason}`」⇒ 投影不得充当主读数 | 主数字只从 `meter.contextPressure()` 取；投影只补 `projectedTokens`。RESEARCH 那处 ⚠️ **已被 D-14 关闭**，planner 不需要再选 |
| catch 里 `budgetReport({ thresholds })` 再用矛盾阈值 | `07-RESEARCH.md:215`（Pattern 1 示例） | **D-08**「工具永不失败」 | `budgetReport({})`（F-02 实测会二次抛） |
| 纯函数里「静默排序」阈值而不是抛 | —（RESEARCH 未提，属容易想到的加固） | **D-08 明令否决**（会静默改变模型给的意图） | `normalizeThresholds` 保持 `RangeError`；只在调用方 catch |
| `level` 收窄到 4 档 | CTX-01 字面只列四档，容易被读成「代码多了」 | **D-06 保留 5 档** | 不改 `LEVELS`；用 D-07 的注记对齐判据 |
| 插件内部记 `last-usedPct` 取 max 保证单调 | 对 CTX-02「单调不减」最省事的实现 | **D-10 明令否决**（压缩后回退会被掩盖） | 工具只如实报宿主读数；单调性用一次性 profile 连调 3 次**证明**（并且断言写**非递减**，D-17） |
| 顺手把 `inject` 加上 `session` | 「拿 session 最直接」 | **CTX-02 / `context-budget.js:13-14`**：宿主服务名是 `sessions`（复数），`session` 永远 pending | 只从 `exec.agent.session` 取 |
| 为了让 SC1「看得见」去重启 3091 实例 | 最直觉的取证 | **D-12 明令不做** | 一次性 profile（D-01/D-15）；3091 归 Phase 9 |
| 把 `.planning/REQUIREMENTS.md` 的 `level` 那句改成四档 | 「让判据与代码一致」 | **D-07 只追加，不改写** | 追加带日期前向注记（§R-6） |
| 新增 `test(` 但把 `BUILD.md:16` 留给「收尾任务」 | 常见的任务切分 | **D-11 同提交**（且 F-03 证明中间提交就是红的） | 测试与计数放进**同一个 task / 同一个提交** |
| 在 `scripts/` 下加入库探针 | RESEARCH `:643` 把它列为选项之一 | 与仓规约冲突（非 D-xx，但同等硬）：`.gitignore:8` + `build.mjs:204-205` | 见 F-04 三行表 |
| 把 D-13 落实成「读不到就省略 `compactionRatio`」 | RESEARCH Q1 的 **R2** 方案 | **D-13 选的是 R1**（读不到回落常量） | 该键在 available 路径上恒在；只改值的来源与文案措辞 |

---

## 5. Shared Patterns（S-1 … S-7）

### S-1 — 「纯函数 / wiring 两文件分工」：决策逻辑只能住在 host-free 一侧

**Source:** `context-budget-tool.js:1-3`（注释即契约）、`context-budget.js:52`（`/** 纯函数：… 单测直接覆盖 */`）、
`tests/context-budget.test.mjs:1-6`（文件头复述同一条理由）
**Apply to:** R-1 R-2 R-3

```js
// context-budget-tool.js:1-3
// context-budget-tool.js — 工具注册层：只做 wiring，纯计算在 context-budget.js。
// 单独成文件的原因：本模块 import 宿主的 `@deepseek-ai/dsh-tools`，而单测（以及无
// node_modules 的本地 checkout）只能安全地 import 纯函数模块。
```

本仓 checkout **没有** `node_modules/@deepseek-ai/*`（`node --input-type=module -e "await import('./context-budget-tool.js')"`
实测 `ERR_MODULE_NOT_FOUND`）。任何「在 wiring 层做判断」的写法都会把判断推出单测覆盖范围 —— D-09 就是这条纪律的
一次显式延伸。判据：**新增的每个 `if` / `try` / 默认值，都应当能在 `context-budget.test.mjs` 里被一个假对象触达。**

### S-2 — 「依赖宿主包的测试在 `ERR_MODULE_NOT_FOUND` 时 `t.skip`」

**Source:** `tests/plugin-boot.test.mjs:36-40`（唯一 skip 点）、`:10-11`（文件头的理由）
**Apply to:** R-4（以及 R-3 若哪天引入宿主依赖 —— 那就说明分工破了）

```js
  } catch (error) {
    if (error && error.code === 'ERR_MODULE_NOT_FOUND') {
      return t.skip('host packages (@deepseek-ai/dsh-*) are not installed in this checkout')
    }
    throw error
  }
```

三条细节：`return t.skip(...)` 必须 `return`（不要 `assert` 之后继续跑）；只吞 `ERR_MODULE_NOT_FOUND`（其他错误
重新抛，`throw error` 不能省）；**不要**写 `error.code === 'ENOTFOUND'`（那是 DNS 的错误码，本仓
`context-budget.test.mjs:4` 的注释笔误就混用过）。

### S-3 — 「单一活体计数 + 同提交」：`BUILD.md:16` 是唯一可改写的计数行

**Source:** `tests/docs-consistency.test.mjs:505-549`（⑯）、`BUILD.md:16`、`06-PATTERNS.md` F-02（同一条纪律的先例）
**Apply to:** R-3 R-4 R-5

改动闭环固定为：**写测试 → 实跑 `npm test` 取真实四个数字 → 改 `BUILD.md:16` → 再跑 `npm test` 确认 ⑯ 绿 → 一次提交**。
**不要**手算（`node --test` 的 skip 面取决于暖缓存：`build-smoke` 的 skip 只在离线冷克隆上出现）。
**不要**改断言去凑数字（`06-02-PLAN.md:158` 的原话：「不要为了消红去改断言」）。

### S-4 — 两条**相反**的「缺值」惯例，别用错对象

**Source:** `tests/context-budget.test.mjs:41-42`（`projectedTokens` 无值即**不出现键**）、
`tests/docs-consistency.test.mjs` 之上的宿主校验（`validateJsonSchemaValue`，RESEARCH §Standard Stack）
**Apply to:** R-1 R-2

| 字段 | 惯例 | 依据 |
|---|---|---|
| `projectedTokens` | **无值就不出现该键**（不塞 `null`/`0`） | 投影天然会缺席（RESEARCH Pitfall 6）；`:41-42` 是这条惯例的碑 |
| `source` | **任何返回路径都必须出现**，降级时固定 `'none'` | CTX-01 写成必选；且 `output.schema` 的 `required:true` 会把漏字段变成 `INVALID_TOOL_OUTPUT`（不是「少个字段」） |
| `compactionRatio` / `remainingToCompactionPct` | **available 路径恒在**（D-13 的 R1：读不到回落常量）；降级路径**不出现**（floor 不含） | D-13 + 现有 floor 形状 |

推断规则：**「宿主可能不给我」→ 省键；「判据/模型必须看到」→ 恒在**。给一个字段选惯例前，先问它属于哪一类。

### S-5 — 「reason 只许固定短语 + 受控 message」：不把异常全文回给模型

**Source:** `context-budget-tool.js:71,75,81`（三处 `reason` 全是固定短语，仅 `:81` 拼接 `error.message`）、
RESEARCH §Security Domain（ASVS V5 / Information Disclosure）
**Apply to:** R-1（新增的 catch）

```js
      return { ...budgetReport({ thresholds, contextWindow: undefined }), reason: `contextPressure failed: ${error && error.message ? error.message : error}` }
```

既有形状：`<固定短语>: <error.message>`，**从不拼接 `error.stack`**，也不带文件路径。D-08 的新 reason
（`'thresholds must satisfy notice <= warn <= critical'`）同样是固定短语；若 planner 选择拼接 `error.message`
（`normalizeThresholds` 的 message 含三个数字，是安全的），要显式在 PLAN 里说明为什么安全。

### S-6 — 「Tracked-source gate + 构建树禁令」

**Source:** `gsd-pattern-mapper.md`（#3645）、`.gitignore:4-9`、`tests/pack-contents.test.mjs:58-73`
**Apply to:** 本文件的每个路径、以及 R-7 的探针落点

```bash
git ls-files -- context-budget.js context-budget-tool.js tests/context-budget.test.mjs \
  tests/plugin-boot.test.mjs BUILD.md .planning/REQUIREMENTS.md build/lib/row-probe.mjs
# 全部非空 ⇒ tracked
```

`skills/` `gsd-core/` `hooks/` `config/` `scripts/` 是构建产物（`build.mjs` 每次 `rm -rf` 重建，`.gitignore:4-8`）；
`build/` 是 tracked 但**永不进包**（`FORBIDDEN_PREFIXES` 含 `'build/'`）。这两条合起来决定 F-04 的三行表。

### S-7 — 「注入的 skill 文案有独立计数守卫」：本 phase 不碰 `build.mjs`

**Source:** `tests/build-smoke.test.mjs:105-114`
**Apply to:** 边界声明（不是本 phase 的动作）

```js
  // ⑤′ v2.0 / CTX-04：context-budget 检查点只注入 3 份 skill，且各 1 份
  //    （skills/ 是构建产物，手改会被覆盖；这条断言保证注入步骤没被删/没扩散）。
  const CONTEXT_TARGETS = ['gsd-execute-phase', 'gsd-progress', 'gsd-health']
```

`build.mjs:110-136` 里那几段 agent 使用纪律（含 `remainingToCompactionPct` 的诊断句）是**生成源**，改它要同时满足
「3 份 skill × 各 1 处」。它属于 **Phase 8 的 skill 接线**，本 phase 不动（见 §8）。

---

## 6. Phase-6 `<automated>` / `<fails_when>` 逐字样板（planner 直接套用）

三条都取自本仓已执行通过的计划，形状分别是：**双面计数**、**区域门（锚点 + 必备 token + 陈旧 token 归零 + 单行）**、
**无源码漂移**。planner 写本 phase 的 `<verify>` 时，照这三种骨架改写即可。

**(1) 双面计数（`06-02-PLAN.md:164-165`）—— 本 phase 的 `BUILD.md:16` + `REQUIREMENTS.md:19` 两面改动可直接套：**

```xml
    <automated>bash -c "set -u; W=.github/workflows/compat-matrix.yml; B=BUILD.md; for f in \"\$W\" \"\$B\"; do R=\$(grep -cF '构建管线回归档' \"\$f\"); N=\$(grep -cF '不是支持声明' \"\$f\"); echo \"\$f reg-tier=\$R not-support=\$N\"; [ \"\$R\" -eq 1 ] || { echo \"FAIL: \$f has \$R '构建管线回归档' line(s), want exactly 1\"; exit 1; }; [ \"\$N\" -eq 1 ] || { echo \"FAIL: \$f has \$N '不是支持声明' line(s), want exactly 1\"; exit 1; }; done; echo 'D-07 wording in both surfaces: PASS'"</automated>
    <fails_when>非零退出；红消息 `has N '构建管线回归档' line(s), want exactly 1` 或 `has N '不是支持声明' line(s), want exactly 1`——0 = 该面没写（D-07 只落了一半），>1 = 写到了别处（语义会分散，人工复核无从定位）</fails_when>
```

**(2) 区域门（`06-02-PLAN.md:167-168`）—— 本 phase 改 `BUILD.md:16` 单个数字时，用同一骨架（锚点行存在 → 必备 token 全在 → 陈旧 token 归零 → 仍是单行）：**

```xml
    <automated>bash -c "set -u; A=\$(awk '/^- \\*\\*matrix 轴语义\\*\\*/{print; exit}' BUILD.md); [ -n \"\$A\" ] || { echo 'FAIL: the matrix-axis bullet is gone from BUILD.md'; exit 1; }; for k in '0.2.2-rc.5' '0.2.1-rc.5' '1.23.0' '1.20.1' 'build/assets/pins.json'; do case \"\$A\" in *\"\$k\"*) : ;; *) echo \"FAIL: rewritten matrix-axis line lacks '\$k'\"; exit 1 ;; esac; done; S=\$(printf '%s' \"\$A\" | grep -cE '0\\.2\\.2-rc\\.1|1\\.19\\.0'); echo \"stale-axis-tokens=\$S\"; [ \"\$S\" -eq 0 ] || { echo 'FAIL: rewritten line still carries a stale axis value (old dsh current line or old gsd second cell)'; exit 1; }; L=\$(printf '%s\n' \"\$A\" | wc -l | tr -d ' '); echo \"bullet-lines=\$L\"; [ \"\$L\" -eq 1 ] || { echo \"FAIL: the matrix-axis bullet spans \$L lines, want exactly 1\"; exit 1; }; echo 'BUILD.md:201 region: PASS'"</automated>
    <fails_when>非零退出；红消息 `the matrix-axis bullet is gone`（锚点被改掉，区域门失效）、`rewritten matrix-axis line lacks '…'`（轴值或指针句缺项）、`rewritten line still carries a stale axis value`（旧轴值残留，正是 D-07 要消灭的误导源）、`spans N lines, want exactly 1`（把一行改写成了多行：`BUILD.md` 靠行号被引用，撑开会让 ⑥ 之外的读者错位）</fails_when>
```

**(3) 无源码漂移（`06-04-PLAN.md:205-206`）—— 本 phase 的「只改 4 个文件」任务（例如 D-05 只动测试 ②③ + 不放行 `BUILD.md`）可直接套：**

```xml
    <automated>bash -c "set -u; D=\$(git status --porcelain -- README.md tests build build.mjs package.json THIRD-PARTY-NOTICES.md CHANGELOG.md BUILD.md .github/workflows); [ -z \"\$D\" ] || { echo 'FAIL: a tracked source outside .planning/ is dirty — plan 04 must not change any source (D-04):'; printf '%s\n' \"\$D\"; exit 1; }; S=.planning/phases/06-gsd-1-23-0/06-04-SUMMARY.md; [ -f \"\$S\" ] || { echo 'FAIL: 06-04-SUMMARY.md missing'; exit 1; }; echo 'no source drift: PASS'"</automated>
    <fails_when>非零退出；红消息 `a tracked source outside .planning/ is dirty`（判定计划改了源码）或 `06-04-SUMMARY.md missing`</fails_when>
```

**三条结构规则（从上面三例归纳，写新 `<automated>` 时逐条自查）：**

1. `bash -c "set -u; …"` 开头；多行脚本的先取变量再判，`FAIL:` 消息**必须内插实际值**（`has $R line(s)`），
   否则红的时候不知道差多少。
2. 每个判定写成 `[ cond ] || { echo 'FAIL: …'; exit 1; }`，末尾一条 `echo '<区域名>: PASS'`
   —— 「通过」也要有可 grep 的字面。
3. 每条 `<automated>` 之后跟一条 `<fails_when>`，把**可区分的红消息逐条列出并解释其含义**；纯 Python/node 的单行
   命令（如 `node --test …`）可以只写 `exit != 0` 加计数条件。凡 `bash -c` 嵌在 XML 里，落盘后加一行
   `[VALIDATED: bash -n over the body and over its embedded bash -c script exit 0]`。

---

## 7. No Analog Found

| File / 内容 | Role | Data Flow | Reason / what to use instead |
|---|---|---|---|
| `resolveReading` 这个函数名与签名 | utility | transform | 仓内没有 host-free seam 的先例（这是第一个）。签名按 **D-09 原文** `resolveReading({ meter, projections, compaction, session, thresholds })`，不要自创；候选实现见 R-1。 |
| 「`source` 归因」的既有实现 | utility | transform | 无先例（`grep -rn "source" context-budget.js context-budget-tool.js` 零命中，CONTEXT §specifics 1）。归因规则只有 D-14 的三行（§4 表）。 |
| `.planning/REQUIREMENTS.md` 的前向注记 | docs | static content | **同文件零先例**（`grep -rn "前向注记" .planning/*.md` 零命中）。用 §R-6 的 (a)/(b)/(c) 三种既有形态之一，并在 PLAN 里写明选了哪个。 |
| SC1/SC3 的运行时证据编排（`tools/change` + 定时兜底 + 新会话） | script | event-driven | 仓内唯一贴近的是 CI 的 row-probe（`build/lib/row-probe.mjs` 只看 patch 行，不看工具表）。形态取 RESEARCH E7 + `compat-matrix.yml:56-61`，**不要**自己发明第三套 profile 创建方式（`dsh --profile … --from-default-profile <tpl>` 是宿主唯一入口）。 |
| D-13「ratio 空间」的文案措辞 | docs（`render` 文案） | static | 无先例（工具的文案只有 `context: …` 与 `context budget unavailable: …` 两种）。措辞由 D-13 规定的最小信息集决定：必须让读者知道这是**按 ratio 估算**、且真实触发点因 `headroomTokens` 可能更早。 |

---

## 8. 本 phase 明确不动（写进 `07-SUMMARY.md` 的 deferred / 边界）

| 文件 | 为什么不改 | 依据 |
|---|---|---|
| `index.js` | 注册门（`config.contextBudget !== false`）与「普通函数 effect + 自管 async import」已合规 | `index.js:45-70`；RESEARCH §Recommended Project Structure 明写「不改」 |
| `cordis.patch.yml` | 两行 patch 与 SC1 的 row 证据无关；改它会动 `row-probe.test.mjs` ① 的 `deepEqual` | `tests/row-probe.test.mjs:19-25` |
| `build.mjs` | 注入的 skill 文案属 Phase 8 skill 接线；改它要满足 3 份 × 各 1 处的守卫 | S-7 / `tests/build-smoke.test.mjs:105-114` |
| `skills/**`、`gsd-core/**`、`hooks/**`、`config/**`、`scripts/**` | gitignored 构建产物，`node build.mjs` 会 `rm -rf` 重建 | `.gitignore:4-8`；`build.mjs:204-205` |
| `package.json`（`files` / `version`） | 本 phase 不新增入库文件 ⇒ `files` 无需变更；版本串归发布 phase | `tests/pack-contents.test.mjs:48-52` 的 `ALLOWED_TOP_LEVEL` 未变 |
| `.planning/STATE.md` / `.planning/ROADMAP.md` | 本文件这次提交不动它们（pattern-mapping 的任务边界）；phase 收尾时的状态推进不在本文件管辖 | 本次任务书 |
| 3091 实例（PID 27841） | 不重启、不依赖（重启与真机 UAT 归 Phase 9） | D-12 |
| `tests/*.test.mjs` 里除 2 个目标文件外的全部 | 本 phase 的判据不含它们；动它们会连带 `BUILD.md:16` | F-03 / D-11 |

---

## Metadata

**Analog search scope:** 仓根（`context-budget.js` / `context-budget-tool.js` / `index.js` / `BUILD.md` / `package.json` /
`.gitignore`）、`tests/`、`build/lib/`、`.github/workflows/`、`.planning/`（REQUIREMENTS + phases/06 + milestones v1.0）
**Files scanned:** 24（全部经 `git ls-files` tracked 验证）：

```
context-budget.js · context-budget-tool.js · index.js · BUILD.md · package.json · .gitignore
tests/context-budget.test.mjs · tests/plugin-boot.test.mjs · tests/docs-consistency.test.mjs
tests/pack-contents.test.mjs · tests/row-probe.test.mjs · tests/build-smoke.test.mjs
build/lib/row-probe.mjs · .github/workflows/compat-matrix.yml
.planning/REQUIREMENTS.md
.planning/phases/06-gsd-1-23-0/06-02-PLAN.md · 06-04-PLAN.md · 06-PATTERNS.md
.planning/phases/07-context-budget-tool/07-CONTEXT.md · 07-RESEARCH.md · 07-VALIDATION.md
.planning/milestones/v1.0-phases/01-build-mjs/01-01-PLAN.md
.planning/milestones/v1.0-phases/03-github-npm-dshmarket/03-SECURITY.md
.planning/milestones/v1.0-phases/04-migration-coexistence/04-DRILL-EVIDENCE.md
```

**Pattern extraction date:** 2026-11-28
**Base commit:** `a82778a`（`git status --porcelain` 空）
**Safety:** 只读。未跑 `node build.mjs`、未跑 `npm test`、未改任何源文件。三处实测均在**内存/临时进程**里完成：
(1) `budgetReport` 的两条形状（基线 `0.8 / 30`、floor 5 键无 `source`）；
(2) 矛盾阈值下 `budgetReport` 二次抛 `RangeError`（F-02）；
(3) `BUILD.md` 的 ⑯ 双计数复算（`预期 1 处 / self-pair 1 处 / 全部 N/M 只有 58/58 与 1/2`）。
另实测一处错误码：`await import('./context-budget-tool.js')` → `ERR_MODULE_NOT_FOUND`（非 `ENOTFOUND`）。