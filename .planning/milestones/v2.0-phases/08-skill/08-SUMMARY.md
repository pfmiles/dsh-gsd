---
phase: 08-skill
plan: [01, 02, 03]
subsystem: docs
tags: [context-budget, skill-wiring, two-layer-division, docs-consistency, static-anchor, advisory-only, one-shot-profile, ctx-budget-probe, live-evidence, CTX-04, CTX-05, CTX-06]
requires:
  - phase: 07-context-budget-tool
    provides: "read_context_budget 工具本体与字段语义（本 phase 零改动）、build/lib/ctx-budget-probe.mjs（原样复用）、一次性 profile 五步取证序列先例（07-SUMMARY）"
  - phase: 06-gsd-1-23-0
    provides: "build.mjs 注入器 + gates A/B/C（本 phase 注入文案唯一改动面）"
provides:
  - "SC1/SC2/SC3 ↔ CTX-04/05/06 逐条判定，判定词全部从原始证据行推导（exit code 不作判据，PROJECT.md:66）"
  - "D-11 三层证据完整落册：① build-smoke ⑤′ 承保复跑 ② 一次性 ctx8probe 安装后已装字节 grep（diff -q IDENTICAL 三连）③ 探针 CTX7 TOOLTABLE/TOOLSCHEMA（read_context_budget + parameters/outputSchema/hasRender 三件套）"
  - "BUILD.md:16 活体计数 68→70 路径与终态四处、全量套件 70 tests / 61 pass / 9 skip / 0 fail 实测"
  - "3 条 specless flagged assumption 与 3 条 prohibition 的 surfacing 记录（surfaced，不宣称解决）"
affects: [08.1-bridge-compat-ownership, 09-real-uat]
tech-stack:
  added: []
  patterns:
    - "一次性 mkdtemp home + home.path 记录 + 已装路径 diff -q IDENTICAL 是「装进去的是本次产物」的唯一机器证据（Pitfall 4/8）"
    - "判据环境一律一次性 DSH_HOME、真实 ~/.dsh 只读（STATE 决策 10）；收尾用 home.path 里的值 rm -rf 并复验零残留"
    - "探针 stdout 原始行逐字落册、判定词从行内容推导、进程 exit code 不作判据（PROJECT.md:66 / 07-SUMMARY 三要素）"
key-files:
  created:
    - .planning/phases/08-skill/08-SUMMARY.md
  modified:
    - BUILD.md
key-decisions:
  - "SC1/SC2/SC3 三判定的证据面固定在 08-SUMMARY（现场安装面 + 工具表现场 + 静态锚复跑）；行为级触发的真会话验证全部移交 Phase 9 VER-02（D-11 锁定）"
  - "plugin-boot ③ 在本 checkout 为 host-gated skip（@deepseek-ai/dsh-* 不在 repo node_modules）：如实入册，不冒充复跑绿；其 CI 真跑形态由 BUILD.md:16 CI 子句（63 pass / 7 skip，预测型）承保——与 Phase 6/7 同口径"
  - "3 条 flagged assumption（CTX-04/05/06）与 3 条 prohibition（CTX-04/05/06）全部 surfacing：机器只证字面在场（⑰⑱ 锚 + 安装字节），语义判读由人工复核与 Phase 9 承保"
patterns-established:
  - "Phase 级 SUMMARY 四节形制：SC 判定（判定词 ← 原始行）/ 现场证据（home.path + UTC + 逐字行）/ 计数算术（活体计数路径 + BUILD.md:16 四处 + 实测）/ 局限与推迟（deferred + flagged + prohibition surfacing）"
completed: 2026-11-30
status: complete
---

# Phase 08 — skill 接线与分层文档：现场证据与收官册（08-SUMMARY.md）

**SC1/SC2/SC3 ↔ CTX-04/CTX-05/CTX-06 按 D-11 三层证据逐条判 satisfied——⑰⑱ 静态锚复跑（docs-consistency 18/18）、build-smoke ⑤′ 真实构建 3×1、一次性 ctx8probe 安装后已装字节 diff -q IDENTICAL 三连、原样复用 ctx-budget-probe 的 CTX7 TOOLTABLE/TOOLSCHEMA 工具表现场；68→70 计数终态闭合（BUILD.md:16 四处一致）；真实会话 /gsd-health 报告与跨 50% advisory 及 3 条 flagged assumption / 3 条 prohibition 显式移交 Phase 9 VER-02**

## SC 判定

> 判定词一律从本册「现场证据」节（下一节）的原始行推导（PROJECT.md:66：exit code 不作判据；07-SUMMARY 三要素：可重放命令 + 原始 stdout 行 + 判定词不靠叙述）。三条 SC 的证据面都在该节内，本节只做判定。

### SC1（CTX-04）—— 波界/阶段门检查点文案含工具调用与按 level 的三级处置、只告知不硬拦

- **判定：satisfied（Phase 8 判据面：静态 + 安装 + 构建产物）。** 三份证据并发成立：
  1. **⑱ 静态锚（docs-consistency 第 17 条注册）**：五档表按序（`ok`/`notice`/`warn`/`critical`/`unavailable`）、「由用户开新会话继续」恰 2 处（notice/warn 两行）、`advisory only` 字面、`每个波界 / 阶段门` 调用点字面、`安全余量` + `floor(min(contextWindow*ratio` 公式、`只作参考` 限定全部在场 —— 本 plan 实测 docs-consistency **18 tests / 18 pass / 0 fail / 0 skipped**（⑱ 在内全绿）。
  2. **build-smoke ⑤′（tests/build-smoke.test.mjs:105-114）**：真实构建产物树 grep `gsd:context-budget begin` 恰 3 份（gsd-execute-phase / gsd-progress / gsd-health）、各恰 1 —— 本 plan 实测 build-smoke **2 tests / 2 pass / 0 skipped**（真实构建 16.4 s 真跑，② 档暖缓存）。
  3. **D-11 ② 已装字节**：一次性 ctx8probe 安装后，已装 gsd-execute-phase / gsd-progress 的「由用户开新会话继续」**各恰 2**（`actor hits execute=2 progress=2`），三份已装 SKILL.md 与本树 skills/ 产物 `diff -q` **IDENTICAL 3/3** —— 「装进去的是本次构建产物」的机器证据（Pitfall 4）。
- **行为级（不在本 phase 判据内）**：真是会话里波界触发工具调用并照 level 处置留给 Phase 9 VER-02（08-01 的 FLAGGED ASSUMPTION，surfaced 不是 resolution）。

### SC2（CTX-05）—— README 双语 + skill 文案双层分工成文、工具输出可读出 compactionRatio

- **判定：satisfied（Phase 8 判据面：静态 + 运行 schema 现场）。** 三份证据：
  1. **⑰ 双语锚（docs-consistency 第 18 条注册）**：zh/en 双半各含 `42%` / `65536` / `双层分工`|`Two layers`，zh `只作参考`、en `reference-only`、README 双层段含 `compactionRatio` 示例键 —— 同上 18/18 全绿（⑰ 在内）。
  2. **CTX7 TOOLSCHEMA 原始行（运行现场）**：`outputSchema.properties` 逐字含 `"compactionRatio":{"type":"number"}` 与 `"remainingToCompactionPct":{"type":"number"}` —— compactionRatio 可读性的运行面证据（探针读的是 scroll 时注册的真实 tool def）。
  3. **plugin-boot ③（OUTPUT_SCHEMA 宿主方言编译）**：本 checkout 缺少宿主包（`@deepseek-ai/dsh-*` 不在 repo node_modules）→ **host-gated skip**，如实入册不冒充复跑绿（`context-budget-tool.js:34` 的 `compactionRatio` 字段字面已在案，由 CTX7 TOOLSCHEMA 行现场承保）；其真跑形态 = BUILD.md:16 CI 子句（63 pass / 7 skip，预测型）—— 与 Phase 6/7 的 host-gated 口径一致，非本 phase 新增红。

### SC3（CTX-06）—— /gsd-health 输出 context 自检段（工具注册 / tokenMeter / 当前读数或 unavailable）

- **判定：satisfied（Phase 8 判据面：静态 + 安装）。** 两份证据：
  1. **⑱ health 锚**：`## Context self-check` 固定小节 + `read_context_budget 未注册` + `tokenMeter` 三子项字面在 build.mjs 注入数组内 —— 18/18 全绿（⑱ 覆盖）。
  2. **D-11 ② 已装 health SKILL.md grep**：`fixed-heading=1`（`## Context self-check` 恰 1）、`health-token[read_context_budget 未注册]=1`、`health-token[tokenMeter]=2` —— 已装产物内的指令字面可 grep（D-12/D-13）。
- **端到端（must_haves 唯一 backstop 条）**：真实 /gsd-health 会话报告实际打印 `## Context self-check` 小节（含三子项结果与 unavailable 时的 reason）→ **Phase 9 VER-02 真跑**，本 phase 不宣称已证。

## 现场证据

### 取证环境（一次性，可重放）

- **home：** `/tmp/dsh-uat-ctx8-LmOaYw`（`mktemp -d /tmp/dsh-uat-ctx8-XXXXXX` 一次生成，路径记录在 `/tmp/ctx8-evidence/home.path`；profile 名 `ctx8probe`，模板 `--from-default-profile headless`）。
- **UTC：** build 起点 `2026-11-29T18:22:32Z`；证据盘收齐 `2026-11-29T18:26:58Z`（`date -u` 实测）。
- **版本：** `dsh --version` → `0.2.2-rc.5`；`node --version` → `v24.21.0`；装的是 `dsh-gsd@file:$PWD` 打包快照；`.build-cache/opengsd-gsd-core-1.23.0.tgz` ② 档在场（完整性校验 sha512+sha1 通过）。
- **三句事实（全程成立）：** 全程未导出 `DEEPSEEK_API_KEY`（`env | grep -c '^DEEPSEEK_API_KEY='` = 0）；真实 `~/.dsh` 只读（每条命令显式 `DSH_HOME="$TMPH"`，`ls -d "$HOME/.dsh/profiles/"*probe*` = 0）；一次性 home 收尾已 `rm -rf`（cleanup gate `home-still-present=0`）。

### 五步序列（在仓库根目录，可原样重放；证据盘 `/tmp/ctx8-evidence/`）

```bash
node build.mjs                                                              # exit 0 + gates: all passed (A/B/C) + context-budget checkpoints in 3 skills
TMPH=$(mktemp -d /tmp/dsh-uat-ctx8-XXXXXX)
printf '%s\n' "$TMPH" > /tmp/ctx8-evidence/home.path
DSH_HOME="$TMPH" dsh --profile ctx8probe --from-default-profile headless --dump-config > /tmp/ctx8-evidence/profile-created.txt
DSH_HOME="$TMPH" dsh plugin --profile ctx8probe add "file:$PWD"             # exit 0，一次成功（pnpm，未触发 registry 重试）
DSH_HOME="$TMPH" dsh --profile ctx8probe --dump-config > /tmp/ctx8-evidence/dump.txt
# probe-patch.yml 内容（一条 insert，name 用绝对路径：宿主把 isAbsolute(name) 转成 file:// URL）：
#   - insert:
#       - id: ctx-budget-probe
#         name: '/Users/yue.weny/frontWorkspace/gsd-on-dsh/dsh-gsd/build/lib/ctx-budget-probe.mjs'
( sleep 8; echo hi ) | DSH_HOME="$TMPH" dsh --profile ctx8probe --patch /tmp/ctx8-evidence/probe-patch.yml --json - \
  > /tmp/ctx8-evidence/probe.out 2> /tmp/ctx8-evidence/probe.err              # stdin 保活（Pitfall 5）
```

### D-11 ② 已装字节 grep 计数原文（Task-1 gate 输出）

```text
home=/tmp/dsh-uat-ctx8-LmOaYw
fixed-heading=1                          # 已装 gsd-health/SKILL.md 的 `## Context self-check` 恰 1（D-13）
health-token[read_context_budget 未注册]=1
health-token[tokenMeter]=2
actor hits execute=2 progress=2          # 「由用户开新会话继续」gsd-execute-phase / gsd-progress 各恰 2（D-03 notice+warn）
identical-pairs=3                        # diff -q 三连 IDENTICAL（gsd-health / gsd-execute-phase / gsd-progress）
D-11-2 installed bytes: PASS
```

### D-11 ③ 探针 stdout 原始行（probe.out 的全部 11 条 `CTX7 ` 行，逐字原样，单行 JSON 未重新排版）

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

### 探针判读口径（exit code 不作判据）

- `CTX7 ERROR` 计数 = **0**；`CTX7 DONE` = **1**（`done-markers=1`）；probe 进程 exit = 0（佐证，不作判据——PROJECT.md:66）。
- `probe.err` = **0 字节**（无 MISSING_CREDENTIAL 类错误；探针自驱 session 事件，无 LLM 回合，全程无凭据）。
- 一次性 home 隔离 gate：`real-home-probe-profiles=0`（真实 ~/.dsh 零 *probe* 残留）。

### D-11 ② diff -q IDENTICAL 三连

已装 `$TMPH/profiles/ctx8probe/node_modules/dsh-gsd/skills/{gsd-health,gsd-execute-phase,gsd-progress}/SKILL.md` 与本树 `skills/` 对应产物 `diff -q` 全部无差异输出（`identical-pairs=3`）——装进去的字节 = 本 plan 首步 `node build.mjs` 的产物（Pitfall 4：`file:` 装的是打包快照，diff 才证同源）。

## 计数算术

**68 → 70 的路径：** 08-01 新增 ⑱（build.mjs 注入文案锚，第 17 条注册）`68 → 69` 同提交；08-02 新增 ⑰（README 双语双层分工锚，第 18 条注册）`69 → 70` 同提交；本 plan（08-03）零新增 `test(`（探针零 `test(` 复用），计数恒 70 —— ⑯（BUILD.md:16 活体计数自校验）全程执法。

**BUILD.md:16 终态逐字（四处：预期 / 本地 / CI / live 自配对）：**

```text
# 每波可重跑测试（含真实构建 smoke）——预期 70（tests 总数；本地无宿主包时 61 pass / 9 skip，CI 含宿主包 63 pass / 7 skip（预测型，待首次 push 后首次 CI 实测复核），live 环境 70/70）
```

**CI 分句「预测型」注记：** CI 子句 `63 pass / 7 skip` 是「实测本地 61 pass + 2」的算术延续（plugin-boot ①③ 在 CI 含宿主包时从 skip 转 pass；uat-harness 7 条因 CI 未设 `DSH_UAT_LIVE` 恒 skip）——字样保留「预测型，待首次 push 后首次 CI 实测复核」，本 phase 不宣称 CI 已测。

**本 plan 实测（final-suite.log 复跑）：** `ℹ tests 70 / ℹ pass 61 / ℹ fail 0 / ℹ skipped 9`（skip 面 9 = uat-harness 7 + plugin-boot ①③ 的 host-gated），与 BUILD.md:16 本地子句逐字一致；docs-consistency 18/18、build-smoke 2/2 真跑。`node build.mjs` 复跑 exit 0 + `gates: all passed (A/B/C)` + `context-budget checkpoints in 3 skills`。

## 局限与推迟

1. **真跑 /gsd-health 会话（报告真含 `## Context self-check` 小节）与灌内容跨 50% 后 advisory 触发** → **Phase 9 VER-02/03**（D-11 锁定；本 phase 不构造凭据环境、不导出 DEEPSEEK_API_KEY——探针自驱 session 事件不是模型真实流量，漂亮的读数不能冒充 UAT）。
2. **D-02 调用频次取字面语义、行为级未证**：⑱ 锚只锁「每个波界 / 阶段门」字面在场；「每次波界 + 每次阶段门各调用一次、其余节点不增加调用」的行为级语义只能由 Phase 9 真实会话验证（08-01 FLAGGED ASSUMPTION 同轴）。
3. **D-10 的 42% 例证时效**：⑰ 锚只锁数字**在场**，不锁语义时效——宿主 headroom/ratio 配置升级后 42% 会漂；复查靠 README 双语纪律句（宿主升级后请复核 / re-check after every host upgrade）+ `check-pins` 同步复核（机器不可断，人工纪律兜底）。
4. **exit code 不作判据（PROJECT.md:66）的适用范围**：probe 判读只数内容行（`CTX7 DONE` 恰 1 / `CTX7 ERROR` 0 / TOOLTABLE·TOOLSCHEMA 字面在场），进程 exit 0 只作佐证；plugin-boot ③ 的 host-gated skip 同样如实记录而非判红，也不冒充「复跑绿」。
5. **FLAGGED ASSUMPTION 3 条（specless，surfaced 不是 resolution）**：
   - **CTX-04（08-01）**：检查点接线由 ⑱ 静态锚 + build-smoke ⑤′ 承保；行为级触发（真实会话波界调用 + 三级处置）→ Phase 9 VER-02。
   - **CTX-05（08-02）**：双层分工成文由 ⑰ 静态锚 + CTX7 TOOLSCHEMA 现场（compactionRatio 字段）承保；真会话双层行为与 42% 时效 → Phase 9 / D-10 复核纪律。
   - **CTX-06（08-03）**：/gsd-health 自检由 ⑱ health 锚 + D-11 ② 安装后字节 grep 承保；真实 /gsd-health 会话报告的端到端输出 → Phase 9 VER-02（backstop 条）。
6. **PROHIBITION 3 条（surfaced，unresolved——本 phase 不宣称解决）**：
   - **CTX-04（values）**：注入文案 MUST NOT 漂移成硬拦/责备措辞、三级处置恒 advisory-only、换会话主体必须用户——静态面由 ⑱（`advisory only` + 用户主体恰 2）承保，语义面人工复核。
   - **CTX-05（transparency）**：50/65/75/80/42/65536 不得表述成精确保证——静态面由 ⑰（只作参考 / reference-only 字面）承保。
   - **CTX-06（transparency）**：读数缺失 MUST NOT 判失败或编造读数、必须照常落段并写 reason——静态面由 ⑱（`read_context_budget 未注册` / `tokenMeter` 字面）+ D-11 ② 已装 grep 承保，端到端留给 Phase 9。

## Task Commits（三个 plan 的波级）

1. **08-01**（wave 1）`e525ba2` ⑱ 最小锚 + 69 同提交；`0a8096f` D-08/09/12/13 文案 + ⑱ 完整集。
2. **08-02**（wave 2）`8e10bcb` README 双语行收口；`e3b54f9` ⑰ 第 18 条 + BUILD.md:16=70 同提交。
3. **08-03**（wave 3，本 plan）一次性 profile 三层证据 + 本册定稿——详情见 `08-03-SUMMARY.md`。

---

*Phase: 08-skill*
*Completed: 2026-11-30*
