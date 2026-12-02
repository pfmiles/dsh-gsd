---
phase: "11"
slug: "filechanged"
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-03"
---

# Phase 11 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> 依据 11-RESEARCH.md "## Validation Architecture" 与 11-CONTEXT.md 生成。

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | `node:test`（Node built-in runner），`--test-concurrency=1`，`node:assert/strict` |
| **Config file** | none — `tests/*.test.mjs` glob（package.json scripts） |
| **Quick run command** | `node --test --test-concurrency=1 tests/hooks-config-reload.test.mjs tests/build-smoke.test.mjs tests/docs-consistency.test.mjs` |
| **Full suite command** | `npm test`（prepack：`node build.mjs && npm test`） |
| **Estimated runtime** | 快速子套件 <15s；全量 ~80-120s（含 build-smoke 真实构建） |

---

## Sampling Rate

- **After every task commit:** Run quick run command
- **After every plan wave:** Run full suite（89 → 97 registered，fail 0 / 9 env skip 维持）
- **Before `/gsd-verify-work`:** Full suite must be green + `node build.mjs` gates A/B/C green
- **Max feedback latency:** < 15s（stdio 子套件）

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 11-NN-01 | NN | 1 | CFG-01/02 | T-11-01 | 仅规划配置路径动作；bounded read | unit (stdin) | `node --test tests/hooks-config-reload.test.mjs` | ❌ W0 | ⬜ pending |

*任务行由执行期按计划任务回填；每行 automated 命令与 File Exists 状态必填。Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `tests/hooks-config-reload.test.mjs` — new；8 `test(` registrations，skip-if-unbuilt 惯例（uat-harness:876-895 先例）
- [ ] build-smoke — new byte-equality block + recommended 17/14 row-count assertion
- [ ] docs-consistency — new anchors ㉒（README）/ ㉓（MIGRATION），与 wording 同波落地
- [ ] `BUILD.md:16` rotation to 97（predict → backfill）— 与测试文件同波

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| 宿主级 live 会话内 reload 摘要（真实 `tool_input.file_path` 形态 A1 假设） | CFG-01 | 宿主 live hook 触发在一次性 DSH 会话中构造成本高；预留 Phase 12 PUB-02 live probe | 真实 dsh 会话中 `edit .planning/config.json` → 观察「GSD config reloaded」摘要 |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
