---
phase: "12"
slug: "release-uat"
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-03"
---

# Phase 12 — Validation Strategy

> 依据 12-RESEARCH.md "## Validation Architecture" 与 12-CONTEXT.md（18 锁定决策）生成。
> 本 phase 零对外发布写动作；全部判据在一次性环境内机器化。

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | `node:test`（Node v24.21.0），`--test-concurrency=1` |
| **Config file** | none — `tests/*.test.mjs` glob |
| **Quick run command** | `node build/lib/check-pins.mjs --offline && node --test --test-concurrency=1 tests/hooks-config-reload.test.mjs tests/build-smoke.test.mjs tests/docs-consistency.test.mjs` |
| **Full suite command** | `npm test`（99 registered / 90 pass / 0 fail / 9 env skip 基线） |
| **Release-candidate evidence** | 一次性 `mkdtemp('/tmp/dsh-uat-')` 环境；真实 `~/.dsh` 只读零触碰 |

---

## Sampling Rate

- **After every task commit:** quick run command
- **After every plan wave:** full suite + 该波相关门（profile 探针/ pack-contents 等）
- **Before `/gsd-verify-work`:** full pre-publish gate chain（8 步门序）green
- **Max feedback latency:** < 15s（快速子套件）

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 12-NN-01 | NN | 1 | PUB-01 | T-12-01 | 版本命名 check-pins 单一真值 | static | `node build/lib/check-pins.mjs --offline` | ✅ | ⬜ pending |

*任务行由执行期回填（计划任务 ID 落位后 reconcile）。Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] 无新测试基建缺口——既有 8 步门序全部现役（check-pins / npm test / build-smoke / row-probe / plugin-boot / pack-contents / profile 实装探针 / prepack），一次性环境惯例为现役能力。

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| registry-tgz sha1 == dist.shasum 对照、npm publish/deprecate、GitHub Release/tag、dshmarket 新 PR | PUB-03 | 需用户 OTP / 远程写权限（本 milestone 站立裁定：推后为待用户执行项） | 按 CONTEXT 10 步发布清单执行 |
| 宿主级 usedPct/level/source live 读数（DEEPSEEK_API_KEY 型） | PUB-02 | 本 shell 无宿主密钥;host-free 档（工具表/schema + hook stdin envelope）已备，不判红 | 清单第 4 步（发布日会话） |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
