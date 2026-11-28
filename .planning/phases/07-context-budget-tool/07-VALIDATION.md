---
phase: "7"
slug: "context-budget-tool"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-11-28"
---

# Phase 7 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | `node:test`（Node 24 内置，`node --test`） |
| **Config file** | none — 无测试框架配置文件；命令即约定 |
| **Quick run command** | `node --test --test-concurrency=1 tests/context-budget.test.mjs` |
| **Full suite command** | `node --test --test-concurrency=1 tests/*.test.mjs` |
| **Estimated runtime** | ~6 秒（Phase 6 实测全量 `duration_ms` 5724–7752） |

---

## Sampling Rate

- **After every task commit:** Run `node --test --test-concurrency=1 tests/context-budget.test.mjs`
- **After every plan wave:** Run `node --test --test-concurrency=1 tests/*.test.mjs`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 07-01-01 | 01 | 1 | CTX-01 | T-07-01 | 工具只在 `config.contextBudget !== false` 时注册；失败仅 warn，不拖垮 skills row | unit | `node --test --test-concurrency=1 tests/context-budget.test.mjs` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

*本行是**示例行（illustrative）**，不是真实记录：真实映射在 execute 阶段由 verifier 回填成"一行一个任务 ID"的完整表（Phase 6 的 06-04 已固化该口径：行数必须等于任务数，且 `uniq -d` 为空）。*

---

## Wave 0 Requirements

- [ ] 无 — 现有 `tests/context-budget.test.mjs`（4 条纯函数）+ `tests/plugin-boot.test.mjs`（cordis effect 契约镜像）已覆盖基础设施；本 phase 只在其上扩展。

*Existing infrastructure covers all phase requirements.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| 工具出现在会话工具表（`ctx.tools.schemas()` 全局视图） | CTX-01 / SC1 | 需要一次性 profile 的 cordis 运行时；裸 checkout 里宿主包 `@deepseek-ai/dsh-tools` 不可解析，自动化测试只能 skip | 建一次性 profile（`file:$PWD` 装源码）→ 跑探针读 `ctx.tools.schemas()` → 断言输出含 `read_context_budget` 且 `parameters`/`output` 非空 → 删除 profile |
| `compactionRatio` 反映宿主真实配置 | CTX-01 / D-13 | 依赖 `ctx.get('compaction')` 这个运行时服务；无 profile 时该服务不存在 | 在一次性 profile 内读 `ctx.get('compaction').config.thresholdRatio`，与工具返回值里的 `compactionRatio` 比对相等 |
| 跨会话不串值（父会话 vs subagent） | CTX-02 / SC3 | 需要真实的两个 session（D-10 断言语义），单进程纯函数测不出 | 同一次 profile 运行里：父会话调一次 → 委派一个 subagent 调一次 → 两次读数的 `contextWindow` 相同但 tokens 各自独立，不回串 |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending