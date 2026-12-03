# Phase 12 — API Coverage Probe 判定

**Ran:** 2026-12-03 · **Detector:** `gsd-core/bin/lib/api-coverage.cjs`（1.24.0 引擎工具）· **Scope:** 三份 `12-0*-PLAN.md` 全文 + `roadmap.get-phase 12`（116,682 字节）

```json
{"detected":false,"signals":[],"terms":{"verbs":["integrate",...,"wire",...],"nouns":["api","apis","sdk",...,"webhook","webhooks","mcp"]}}
```

## Reasoned declaration: detected ⇒ false 成立

探测器的目标面是「本 phase 计划是否引入需要 API 覆盖审计的对外接口/集成面」（新 SDK、REST/GraphQL/gRPC endpoint、OAuth、webhook、MCP 接线）。本 phase 的计划文本零命中该类信号，与实证相符：

- **零新增依赖、零新增接口**：三个计划全程复用现役工具面——`node build/lib/check-pins.mjs --offline`、`node:test`（tests/*.test.mjs）、`node build.mjs` / `npm run prepack` / `npm pack`、`node build/lib/row-probe.mjs`、`dsh plugin add`、`gh api` / `gh auth status` / `npm view`（registry 只读 GET）。没有一行是新 SDK 调用或新 endpoint 消费。
- **registry / GitHub 外围触点全部只读且已既有**：`npm view dsh-gsd ...` 与 `gh api pulls/20286` 是 Phase 9 先例的只读核对形态，不构成集成面；对外写（publish/deprecate/Release/PR）只出现在 12-03 清单 TEXT（等待用户执行项），不在任何任务的 runnable 自动化里。
- **`roadmap.get-phase 12`** 输出正常参与 scope（rc=0）。

**结论：`detected:false` — 本 phase 无 API/集成面需要 coverage 判,维持声明。**

## Assumption-delta

`node gsd-core/bin/gsd-tools.cjs query assumption-delta scan 12` → `{"detected": false}`（规划时现场跑）。编排器在执行前按 recipe 复核一次（计划文本自 12-RESEARCH 行锚引用，无新假设面）。

## Coverage 侧记

- 前 schema-gate：本 phase 无 ORM 文件，无动作。
- pattern-mapper：编排器本 phase 有意跳过（context-budget notice 档）；三份计划以 12-RESEARCH 行锚 + 09-* 先例引用替代 PATTERNS。
- 需求覆盖：PUB-01（12-01 + 12-03）、PUB-02（12-01 + 12-02）、PUB-03（12-02 + 12-03）——3/3，无空 requirements 面。
