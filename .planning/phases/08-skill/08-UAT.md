---
status: testing
phase: 08-skill 接线与分层文档
source: [08-VERIFICATION.md]
started: 2026-11-29T19:20:00Z
updated: 2026-11-29T19:20:00Z
---

## Current Test

number: 1
name: 真实会话波界触发 read_context_budget 与三级 advisory（行为级，backstop）
expected: |
  skill 主动发起工具调用；notice/warn/critical 文案以「告知用户、由用户开新会话继续」为主体；
  任何 level 下都只是 advisory、用户请求不被阻断。
awaiting: user response

## Tests

### 1. 波界触发与三级 advisory（CTX-04 行为级 backstop）
expected: 真实会话（有凭据）灌入大内容使 usedPct 跨过 50%，gsd-execute-phase / gsd-progress 在下一波界/阶段门真实调用 read_context_budget，按 level 给出 notice/warn/critical 三级 advisory，永不硬拦。
result: [pending]

### 2. 双层分工行为对照与 42% 时效（CTX-05 backstop）
expected: 实测 skill 50% 主动腾挪、harness ~80% 兜底为真；宿主升级后按双语纪律句复核 README zh:68/en:175 的 42% 例证（check-pins 同步）。
result: [pending]

### 3. /gsd-health Context self-check 端到端（CTX-06 backstop）
expected: 真实 /gsd-health 会话报告打印固定小节 `## Context self-check`；三子项要么给读数、要么如实写 reason（含「read_context_budget 未注册」形态）；其余诊断照常继续。
result: [pending]

## Summary

total: 3
passed: 0
issues: 0
pending: 3
skipped: 0
blocked: 0

## Gaps
