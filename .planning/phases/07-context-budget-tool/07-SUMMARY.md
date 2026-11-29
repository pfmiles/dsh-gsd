---
phase: 07-context-budget-tool
plan: [01, 02, 03]
subsystem: api
tags: [context-budget, read_context_budget, SC1, SC2, SC3, SC4, D-08, D-13, D-02, D-12, one-shot-profile, ctx-budget-probe, live-evidence, CTX7]
requires:
  - phase: 07-context-budget-tool
    provides: "07-01 的 `source` 三值闭集与 schema 方言；07-02 的 host-free `resolveReading`（五条降级路径、D-08 空参折算、D-13 运行时 compactionRatio）与 `BUILD.md:16` = 66"
provides:
  - "SC1–SC4 + D-08 + D-13 的现场判定与逐条可重放命令：一次性 `mkdtemp` home（D-01）里的真实 cordis 运行时证据（工具表 / schema 三件套 / 六条真读数 / 压缩比现场比对 / 矛盾阈值结构化降级）"
  - "`build/lib/ctx-budget-probe.mjs`（tracked、永不进安装包、零 `test(`）作为可重放证据源；`--dump-config` 只到 row 的局限（D-02）与读数由探针播种驱动（非模型流量）的边界成文"
  - "`CTX-01` 的 D-07 带日期前向注记（只追加、不改写历史签字）"
affects: [07-VALIDATION.md, 08-skill-wiring, 09-uat]
tech-stack:
  added: []
  patterns:
    - "现场证据三要素：可重放命令 + 原始 stdout 行（逐字，不重新排版）+ 进程 exit code；叙事不替代读数（用户的定性要求）"
    - "判据环境一律一次性 `mkdtemp('/tmp/dsh-uat-')` home，真实 `~/.dsh` 只读（STATE 纪律 10 与 D-01）；收尾用 `home.path` 里记的值删除，不手打路径"
key-files:
  created:
    - build/lib/ctx-budget-probe.mjs
    - .planning/phases/07-context-budget-tool/07-SUMMARY.md
  modified:
    - .planning/REQUIREMENTS.md
key-decisions:
  - "SC1 判成两句：--dump-config 只证明组合行存在（D-02 的局限逐字写进判定），工具可见性由 ctx.tools.schemas() 的工具表 + schema 三件套证明（D-15 的一级证据）。"
  - "读数矩阵的判定词全部现场比对得出：usedPct 与压力/窗口比值差 0（≤0.1）、A3b 与 A3 逐字节相等、两会话 sessionId 不同、RATIO host===fromTool=0.8——没有一条靠叙述。"
  - "D-07 前向注记以「前向注记（2026-11-29，Phase 7，D-07）：」开头（满足机器门的字面形态），CTX-01 的四档原文一字未改。"
  - "probe 残余 5 条 unresolved 逐条抄录，节末等式 probe-surfaced 5 = must_haves 0 + flagged assumption 5（无静默丢弃）。"

completed: 2026-11-29
status: complete
---

# Phase 07 — `read_context_budget` 现场证据册（`07-SUMMARY.md`）

> **建骨架：** 07-03 Task 2（「现场证据」+「一次性环境」两节，探针 `e092643` 入库）。
> **定稿（`status: complete`）：** 07-03 Task 3 —— 「SC 判定」/「计数算术」/「局限与推迟」/「Probe 残余」/「Task Commits」五节。
> 采集时 HEAD：`858afbc`（wave 1/2 已提交）；一次性 profile 装的是 `file:$PWD` 打包快照，与工作树逐字节一致（`context-budget.js` / `context-budget-tool.js` / `index.js` 三文件 `diff -q` 均 IDENTICAL —— Pitfall 8 门）。
> 本册的 SC1–SC4 判定由本计划（07-03）给出；`07-VALIDATION.md` 的 Per-Task Verification Map 由 execute 阶段的 verifier 回填。

## 现场证据

**五步序列（在仓库根目录，可原样重放）：**

```bash
TMPH=$(mktemp -d /tmp/dsh-uat-ctx7-XXXXXX)
printf '%s\n' "$TMPH" > /tmp/ctx7-evidence/home.path
DSH_HOME="$TMPH" dsh --profile probe --from-default-profile headless --dump-config > /tmp/ctx7-evidence/profile-created.txt
DSH_HOME="$TMPH" dsh plugin --profile probe add "file:$PWD"          # exit 0，一次成功，未触发 registry 重试
DSH_HOME="$TMPH" dsh --profile probe --dump-config > /tmp/ctx7-evidence/dump.txt
# probe-patch.yml 内容（一条 insert，name 用绝对路径：宿主把 isAbsolute(name) 转成 file:// URL）：
#   - insert:
#       - id: ctx-budget-probe
#         name: '<$PWD>/build/lib/ctx-budget-probe.mjs'
( sleep 8; echo hi ) | DSH_HOME="$TMPH" dsh --profile probe --patch /tmp/ctx7-evidence/probe-patch.yml --json - \
  > /tmp/ctx7-evidence/probe.out 2> /tmp/ctx7-evidence/probe.err
```

### ① `--dump-config` 的 row（SC1 第一句）与「工具名零命中」这负数（D-02）

同一次 dump（`dump.txt`，408 行——比 RESEARCH E3 安装前的 396 行多出 `gsd` 两行的块）：`gsd` 与 `gsd-hooks-bridge` 两行**各恰 1 处**；`read_context_budget` **零命中**（`grep -c` = 0）；`toolName:` 全文件仅 2 次（`:298` `subagent` / `:303` `subagent_fork`，均为基础组合里 `tool-subagent` 自己的 row config）。两行 row 的原文（`dump.txt:397-412`）：

```yaml
# == dsh-gsd
- id: gsd
  name: dsh-gsd
- id: gsd-hooks-bridge
  name: '@deepseek-ai/dsh-hooks-claude-code'
  config:
    configPath: !!js >-
      process.getBuiltinModule('node:path').join(process.getBuiltinModule('node:path').dirname(process.getBuiltinModule('node:module').createRequire(baseUrl).resolve('dsh-gsd/package.json')),
      'config/gsd-hooks.json')
    pluginRoot: !!js >-
      process.getBuiltinModule('node:path').dirname(process.getBuiltinModule('node:module').createRequire(baseUrl).resolve('dsh-gsd/package.json'))
    defaultTimeoutMs: 300000
```

### ② 探针 stdout 原始行（SC1 第二句 + SC2/SC3/SC4 + D-08 + D-13）

`probe.out` 里的全部 `CTX7 ` 行**逐字原样**（单行 JSON 未重新排版）：

```text
CTX7 TOOLTABLE ["bash","create_goal","edit","exit_plan_mode","get_goal","glob","grep","job_kill","job_list","job_output","list_agents","read","read_context_budget","read_image","send_message","skill","subagent","subagent_fork","team_task_create","team_task_get","team_task_list","team_task_update","todo_write","update_goal","wait_agent","web_fetch","web_search","workflow","working_directory","write"]
CTX7 TOOLSCHEMA {"name":"read_context_budget","parameters":{"type":"object","properties":{"noticePct":{"type":"number","description":"override the notice threshold in percent (default 50)"},"warnPct":{"type":"number","description":"override the warn threshold in percent (default 65)"},"criticalPct":{"type":"number","description":"override the critical threshold in percent (default 75)"}}},"outputSchema":{"type":"object","additionalProperties":false,"properties":{"available":{"type":"boolean"},"level":{"type":"string","enum":["ok","notice","warn","critical","unavailable"]},"source":{"type":"string","enum":["tokenMeter","both","none"]},"usedPct":{"type":"number"},"pressureTokens":{"type":"integer"},"projectedTokens":{"type":"integer"},"contextWindow":{"type":"integer"},"noticePct":{"type":"number"},"warnPct":{"type":"number"},"criticalPct":{"type":"number"},"compactionRatio":{"type":"number"},"remainingToCompactionPct":{"type":"number"},"reason":{"type":"string"}},"required":["available","level","source"]},"hasRender":true}
CTX7 READING {"label":"A1","sessionId":"session-1","value":{"available":false,"level":"unavailable","noticePct":50,"warnPct":65,"criticalPct":75,"source":"none","reason":"contextWindow is unavailable for this session"}}
CTX7 READING {"label":"A2","sessionId":"session-1","value":{"available":true,"level":"ok","source":"both","usedPct":30,"pressureTokens":300000,"contextWindow":1000000,"noticePct":50,"warnPct":65,"criticalPct":75,"compactionRatio":0.8,"remainingToCompactionPct":50,"projectedTokens":300009}}
CTX7 READING {"label":"A3","sessionId":"session-1","value":{"available":true,"level":"ok","source":"both","usedPct":45,"pressureTokens":450000,"contextWindow":1000000,"noticePct":50,"warnPct":65,"criticalPct":75,"compactionRatio":0.8,"remainingToCompactionPct":35,"projectedTokens":450009}}
CTX7 READING {"label":"A3b","sessionId":"session-1","value":{"available":true,"level":"ok","source":"both","usedPct":45,"pressureTokens":450000,"contextWindow":1000000,"noticePct":50,"warnPct":65,"criticalPct":75,"compactionRatio":0.8,"remainingToCompactionPct":35,"projectedTokens":450009}}
CTX7 READING {"label":"A4","sessionId":"session-1","value":{"available":true,"level":"notice","source":"both","usedPct":52,"pressureTokens":520000,"contextWindow":1000000,"noticePct":50,"warnPct":65,"criticalPct":75,"compactionRatio":0.8,"remainingToCompactionPct":28,"projectedTokens":520009}}
CTX7 READING {"label":"B1","sessionId":"session-2","value":{"available":true,"level":"ok","source":"both","usedPct":5,"pressureTokens":100000,"contextWindow":2000000,"noticePct":50,"warnPct":65,"criticalPct":75,"compactionRatio":0.8,"remainingToCompactionPct":75,"projectedTokens":100009}}
CTX7 RATIO {"host":0.8,"fromTool":0.8}
CTX7 BADTHRESHOLDS {"value":{"available":false,"level":"unavailable","noticePct":50,"warnPct":65,"criticalPct":75,"source":"none","reason":"thresholds must satisfy notice <= warn <= critical (got 90 / 65 / 10)"}}
CTX7 DONE
```

### ③ 探针进程的 exit code

`/tmp/ctx7-evidence/probe.exit` = **0**；`CTX7 ERROR` 计数 = 0；`CTX7 DONE` 恰 1。以进程没崩佐证工具存在**不是**本证据面的判据（PROJECT.md:66），判据是上面 ② 的内容行。

## 一次性环境

- **home：** `/tmp/dsh-uat-ctx7-urltkM`（`mktemp -d /tmp/dsh-uat-ctx7-XXXXXX` 产物，路径记录在 `/tmp/ctx7-evidence/home.path`；profile 名 `probe`，模板 `--from-default-profile headless`）。
- **版本：** `dsh --version` → `0.2.2-rc.5`；`node --version` → `v24.21.0`；装的是 `dsh-gsd@file:$PWD` 打包快照（与工作树三文件 `diff -q` IDENTICAL）。
- **三句事实**（全程成立，每步均有 exit code / 计数为证）：全程**未导出 `DEEPSEEK_API_KEY`**（`env | grep -c '^DEEPSEEK_API_KEY='` = 0；证据面不需要模型）；**未触碰 3091 实例**（不执行任何针对它进程的 `kill` / 重启命令）；**真实 `~/.dsh` 只读**（`ls -d ~/.dsh/profiles/*probe*` 计数为 0，每条命令都显式带 `DSH_HOME=$TMPH`）。

## SC 判定

> 每条给出「判定词 + 证据出处 + 该证据的命令」；上一节的原始行是本节的证据面，本节只做判定。

### SC1 —— 工具出现在运行时工具表（拆两句）

- **第一句（组合行，`--dump-config`）**：`satisfied`。`dump.txt:398` 的 `- id: gsd` 与 `:400` 的 `- id: gsd-hooks-bridge` 各恰 1 行。按 D-02 明写：**这一句只证明组合行存在，证明不了工具可见**——同一份 dump 里 `read_context_budget` 零命中（dump 从不枚举工具注册表）。
  - 证据命令：`DSH_HOME=$TMPH dsh --profile probe --dump-config`
- **第二句（工具表 + schema 三件套，D-15 的一级证据）**：`satisfied`。`CTX7 TOOLTABLE` 末行含 `read_context_budget`（全局视图 30 个工具；`ctx.tools.schemas()` 省略 scope）；`CTX7 TOOLSCHEMA` 同时载有 `parameters`（恰三个阈值入参 `noticePct`/`warnPct`/`criticalPct`）、`outputSchema`（其中 `source` 的 `enum` **恰三值** `["tokenMeter","both","none"]`，与 D-14 逐字一致）、`hasRender:true`（`output.render` 是函数）。三件套都从 `ctx.tools.get(name)` 读——`schemas()` 只白名单 name/description/parameters。
  - 证据命令：`( sleep 8; echo hi ) | DSH_HOME=$TMPH dsh --profile probe --patch /tmp/ctx7-evidence/probe-patch.yml --json -`

### SC2 —— 读数由真服务产出，usedPct 与窗口比值一致（±0.1）

- `satisfied`。六条 `CTX7 READING` 的 `usedPct` 与 `pressureTokens / contextWindow × 100` 逐条**精确相等**（差 0 ≤ 0.1）：A2 300000/1000000→30.0、A3 450000/1000000→45.0、A3b 同 A3、A4 520000/1000000→52.0、B1 100000/2000000→5.0。可用路径 `source` 全为 `both`（真 `ctx.tokenMeter` 主读数 + 真 `ctx.sessionProjections` 补 `projectedTokens`：300009/450009/520009/100009）。
  - 证据命令：Gate C 的读数断言（Node，逐行 `JSON.parse` 后比对，全 PASS）。

### SC3 —— 同一会话非递减 / 两个会话互不串值（D-10 断言语义）

- `satisfied`。同一会话 A2→A3→A3b→A4 = 30→45→45→52 **非递减**（D-17：相等被允许且显式留在证据里）；**不追加任何事件**再读的 A3b 与 A3 的值对象**逐字节相等**（`JSON.stringify` 深比较 PASS）——工具内部无记忆。会话隔离：A4 的 `sessionId`=`session-1` ≠ B1 的 `sessionId`=`session-2`，且两遍读数各按自己会话的窗口/用量算出（B 的 2M 窗口 + 100k 压力 → 5%，与 A 的 52% 无串值）。
  - 证据命令：probe 的六条 `READING` + Gate C 的 deep-equal / non-decreasing / sessionId 断言。

### SC4 + D-08 —— 未播种与矛盾阈值都结构化降级，不抛

- `satisfied`。A1（未播种用量的新会话）→ `available:false` + `reason:"contextWindow is unavailable for this session"` + `source:'none'`，调用正常返回；`BADTHRESHOLDS`（`noticePct:90 > criticalPct:10`）→ `available:false` + `source:'none'` + 固定短语 reason `thresholds must satisfy notice <= warn <= critical (got 90 / 65 / 10)`，**不是一次失败的工具调用**——探针随后照常打印 `CTX7 DONE` 并 exit 0。

### D-13 —— `compactionRatio` 与宿主 `thresholdRatio` 现场相等

- `satisfied`。`CTX7 RATIO` = `{"host":0.8,"fromTool":0.8}`：`host` 是探针从 `ctx.get('compaction').config.thresholdRatio` 真读到的值，与工具返回值的 `compactionRatio` 严格相等（0.8，headless 组合压缩后端的有效默认值）——现场比对，不是文档断言。

### D-14（附带现场面）

- 现场只出现 `both`（可用）与 `none`（降级）两档；`tokenMeter` 单独一档由 07-02 的单测 ⑦ 承保，现场无该路径属预期。

## 计数算术

`58 → 59（+1 host-gated：07-01 的 ③「OUTPUT_SCHEMA 宿主方言」用例，本地 skip / CI 真跑）→ 66（+7 host-free：07-02 的 ⑤–⑪ resolveReading 五路径 / 单调 / 压缩比用例）`。

`BUILD.md:16` 当前五个数字（逐字抄写）：`预期 66（tests 总数；本地无宿主包时 57 pass / 9 skip，CI 含宿主包 60 pass / 7 skip，live 环境 66/66）`。本计划的探针（`build/lib/ctx-budget-probe.mjs`）**零 `test(`**，计数恒为 66，`BUILD.md:16` 与 `tests/**` 零 diff。

**观察（既有残差，记录不修）**：改前那一行的 CI 子句 `52 pass / 7 skip` 与当时总数 58 存在 1 的算术差（52+7=59≠58）；现在 `60 pass / 7 skip` 与总数 66 同样差 1（60+7=67≠66）。这是 `BUILD.md:16` 自存在以来的延续残差，本 phase 按 PATTERNS R-5 口径沿用 `+N+M` 算法、**不去改判据**，也不属本 phase 的修复边界（`06-CONTEXT.md` D-04 的纪律）。

## 局限与推迟

1. **`--dump-config` 只到 row（D-02）**：dump 渲染的是 loader entry（`id`/`name`/`config`），从不枚举工具注册表——`dump.txt` 里 `gsd` 行在、`read_context_budget` 零命中。因此 SC1 的第一句只证明组合行存在；工具可见的一级证据是第二句（`ctx.tools.schemas()`）。
2. **3091 未重启、真机 UAT 归 Phase 9（D-12）**：本册全部证据来自一次性 headless profile（`/tmp/dsh-uat-ctx7-urltkM`）；3091 验证实例从未被重启、被依赖（两条记录在案的 PID 均未执行任何 `kill`/重启命令）。
3. **读数是真服务算的，但驱动它的是探针写入的 session 事件，不是模型真实流量**：`pressureTokens`/`contextWindow`/`projectedTokens` 由真 `ctx.tokenMeter` + 真 `ctx.sessionProjections` 产出，但触发链是探针 append 的 `request/context` 与 `assistant/message`。模型真实流量下的读数与 skill 波界 advisory 属 `VER-02` / Phase 9——漂亮的 30/45/52 不能冒充 UAT。
4. **注册期 `normalizeThresholds` 仍可能让工具「凭空消失」（RESEARCH Pitfall 3，推迟项）**：D-08 只管 `execute()` 那次阈值；**注册期**（`registerContextBudgetTool` 里 `defaults` 那次）若 row config 自相矛盾仍会抛 `RangeError`，走 `index.js` 的 `.catch` 变成一行 warn，工具静默不注册而进程一切正常。本 phase 不改 `index.js`，此残余作为推迟项记录在案（自愿加固需显式进入后续计划）。
5. **`BUILD.md:16` CI 子句的既有算术残差**（60+7=67≠66，承自 52+7=59≠58）：按 R-5 记录不修（见「计数算术」观察）。

## Probe 残余

spec-less 边探针的 **5 条 `unresolved`** 逐条抄录（来源：`07-01-PLAN.md` / `07-02-PLAN.md` 的 probe-dispositions；本 phase 给出旁证，但旁证**不构成 resolution**，全部按 flagged assumption 记账，不补 backstop）：

| # | 需求 ID | 类别 | 状态 | 本 phase 给的旁证 | 仍缺什么 |
| --- | --- | --- | --- | --- | --- |
| 1 | CTX-01 | idempotency | unresolved → flagged assumption | A3 与 A3b（不追加事件连调）返回值**逐字节相等**，给「重复调用稳定」一个现场数据点 | 形式化保证（等价的边界：同一 step 内相等、跨 step 前进）只有枚举性数据点，无契约测试承保 |
| 2 | CTX-01 | concurrency | unresolved → flagged assumption | 无现场旁证（本 phase 不构造并发）；「零模块级可变状态」仍是阅读结论 | 并发/中断下的行为测试 |
| 3 | CTX-02 | unclassified | unresolved → flagged assumption | A/B 两个真实 `sessionId`（`session-1`/`session-2`）各自算读、互不串值 | 真子代理委派里 `exec.agent.session` 指向子会话的进程级证据（Q2 是宿主源码结论） |
| 4 | CTX-03 | unclassified | unresolved → flagged assumption | 同一 profile 里其它 29 个工具仍在 TOOLTABLE、探针六步后正常收尾 exit 0（间接佐证「不影响其它工具」） | 与 `read_context_budget` 同会话并行调用其它工具的正面证据 |
| 5 | VER-01 | unclassified | unresolved → flagged assumption | 无新增旁证（四档边界既有 ① 在 07-02 前已钉住） | CTX-01 原文四档 vs 代码五档的机器化对齐——由本计划的 D-07 前向注记（文书对齐）承保，不改测试 |

**等式（§C，无静默丢弃）：`probe-surfaced 5 = must_haves 0 + flagged assumption 5`。**

## Task Commits

1. **Task 1: 探针入库** — `e092643`（feat）：`build/lib/ctx-budget-probe.mjs`（tracked、零 import、零 `test(`、六种证据行）。
2. **Task 2: 现场取证 + 证据落册** — `73249e6`（docs）：一次性 profile 五步序列、`现场证据` 与 `一次性环境` 两节（原始行 + exit code + 三句事实）。
3. **Task 3: D-07 前向注记 + 本册定稿** — 与 `.planning/REQUIREMENTS.md` 注记同一提交（hash 见 `07-03-SUMMARY.md`）。

---

*Phase: 07-context-budget-tool*
*Completed: 2026-11-29*
