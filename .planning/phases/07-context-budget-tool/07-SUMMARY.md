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
key-decisions: []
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
