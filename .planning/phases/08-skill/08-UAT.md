---
status: complete
phase: 08-skill 接线与分层文档
source: [08-VERIFICATION.md]
started: 2026-11-29T19:20:00Z
updated: 2026-11-30T02:41:57.606Z
---

## Current Test

[testing complete]

## Tests

### 1. 波界触发与三级 advisory（CTX-04 行为级 backstop）
expected: 真实会话（有凭据）灌入大内容使 usedPct 跨过 50%，gsd-execute-phase / gsd-progress 在下一波界/阶段门真实调用 read_context_budget，按 level 给出 notice/warn/critical 三级 advisory，永不硬拦。
result: skipped
reason: "Deferred follow-up: 补锚再 defer——真实会话波界触发与三级 advisory 的行为级验证移交 Phase 9 VER-02（白盒残边已由 ⑱/⑰ 补锚收口 commit 017e357）"

### 2. 双层分工行为对照与 42% 时效（CTX-05 backstop）
expected: 实测 skill 50% 主动腾挪、harness ~80% 兜底为真；宿主升级后按双语纪律句复核 README zh:68/en:175 的 42% 例证（check-pins 同步）。
result: skipped
reason: "Deferred follow-up: 补锚再 defer——行为对照与宿主常量时效复核移交 Phase 9（42% 算术一致性已白盒锁于 ⑰，017e357；升级复核纪律句在双语句内）"

### 3. /gsd-health Context self-check 端到端（CTX-06 backstop）
expected: 真实 /gsd-health 会话报告打印固定小节 `## Context self-check`；三子项要么给读数、要么如实写 reason（含「read_context_budget 未注册」形态）；其余诊断照常继续。
result: skipped
reason: "Deferred follow-up: 补锚再 defer——端到端报告输出移交 Phase 9 VER-02 真跑（三子项已全锁于 ⑱，017e357）"

## Summary

total: 3
passed: 0
issues: 0
pending: 0
skipped: 3
blocked: 0

## Deferred Follow-Ups

- test: 1
  idea: "补锚再 defer——真实会话波界触发与三级 advisory 行为级验证移交 Phase 9 VER-02（白盒残边已收口于 017e357）"
  deferred_at: 2026-11-30
- test: 2
  idea: "补锚再 defer——双层分工行为对照与 42% 宿主常量时效复核移交 Phase 9（42% 算术一致性已由 ⑰ 白盒锁）"
  deferred_at: 2026-11-30
- test: 3
  idea: "补锚再 defer——/gsd-health Context self-check 端到端报告移交 Phase 9 VER-02 真跑（三子项已全锁于 ⑱）"
  deferred_at: 2026-11-30

## Gaps
