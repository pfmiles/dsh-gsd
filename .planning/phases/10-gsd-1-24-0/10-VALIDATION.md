---
phase: "10"
slug: "gsd-1-24-0"
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-02"
---

# Phase 10 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> 依据 10-RESEARCH.md "## Validation Architecture" 与 10-CONTEXT.md 生成。

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | node:test（`node --test`），Node v24.21.0 |
| **Config file** | 无独立配置 — `package.json` scripts：`"test": "node --test --test-concurrency=1 tests/*.test.mjs"`；`"prepack"` 叠加 `node build.mjs` |
| **Quick run command** | `node build/lib/check-pins.mjs --offline && node --test --test-concurrency=1 tests/version.test.mjs tests/docs-consistency.test.mjs tests/bridge-gate.test.mjs tests/row-probe.test.mjs tests/compat-matrix.test.mjs tests/rewrite-map.test.mjs tests/context-budget.test.mjs tests/pack-contents.test.mjs`（2026-12-02 基线 65/65 pass，<1s） |
| **Full suite command** | `npm test`（77 registered；基线 68 pass / 9 env skip / 0 fail） |
| **Estimated runtime** | ~8s（全套件，含 env skip）；每档真实构建另 ~10-30s |

---

## Sampling Rate

- **After every task commit:** Run quick run command
- **After every plan wave:** Run full suite + 至少一档真实构建（build-smoke 真跑）
- **Before `/gsd-verify-work`:** Full suite must be green（77/0，9 env skip 维持）
- **Max feedback latency:** < 10s（子套件）

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 10-NN-01 | NN | 1 | UPG-01 | T-10-01 | 双哈希 fail-closed（canonical bytes 判据） | build/smoke | `node build.mjs`（三档各一） + `tests/build-smoke.test.mjs` | ✅ | ⬜ pending |

*任务行由执行期按计划任务回填（计划任务 ID 落位后 reconcile）；每行必填 automated 命令与 File Exists 状态。Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] 无 — Existing infrastructure covers all phase requirements.（check-pins + 8 文件子套件 + bridge-gate/uat-harness/build-smoke 均已存在并今日基线绿）

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| `GSD_SECRET_READ_GUARD_ON_CRASH=deny` 在 DSH 桥的可用性判定 | UPG-02 | 若执行期 live probe 无法自动构造 crash 注入，则以桥静态证据 + hook 单测证据判明并记入差异表（wheel 内证据，不要求宿主现场 crash） | 测试 profile 实装后:① bridged hook 进程环境透传证据 ② uat-harness 载荷覆盖 |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
