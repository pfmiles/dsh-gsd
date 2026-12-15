---
phase: "15"
slug: "release-close-out"
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-14"
---

# Phase 15 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution（由 15-RESEARCH §Validation Architecture 生成，draft 档；validated 归 validate-phase）。

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | node --test（Node v24） |
| **Config file** | package.json `scripts.test` / `scripts.prepack`（glob 形态 + `--test-concurrency=1`，三处齐备由 docs-consistency ⑮ 钉死） |
| **Quick run command** | `node build/lib/check-pins.mjs --offline` |
| **Full suite command** | `node --test --test-concurrency=1 tests/*.test.mjs` |
| **Estimated runtime** | ~30-60 s（build-smoke 真实构建 2× ~6-8 s） |

## Sampling Rate

- **After every task commit:** quick run（check-pins --offline）
- **After every plan wave:** full suite（15-01 Task 2；15-03 Task 2 终态复跑）
- **Before `/gsd-verify-work`:** Full suite must be green（102 registered / 0 fail）
- **Max feedback latency:** 60 s

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 15-01-01 | 01 | 1 | PUB-01 | T-15-01 | 零新测试注册、check-pins 不受影响、双形态门 fail-closed | shell-probe | `bash -n` + 双形态探针（默认 73 正 / 注入 72 负 / fixture 双向 / 1.24.0 全真构建） | ✅ | ⬜ pending |
| 15-01-02 | 01 | 1 | PUB-01 | T-15-01 | 证据册逐步 stdout 落盘、skip 身份零冒充、mkdtemp 纪律 | shell-gate | 门序 ①-⑥ verify（08-prepack 甚多）| ✅ | ⬜ pending |
| 15-01-03 | 01 | 1 | PUB-01 | T-15-02 | prepack 单次、hash 双行 40/128、dry-run 互核、零 tgz 入仓 | shell-gate | :08 ⑦ prepack/pack/dry-run interlock gates | ✅ | ⬜ pending |
| 15-02-01 | 02 | 2 | PUB-02 | T-15-03 | 只读 gh 面、零凭据入册 | shell-probe | `gh run list`/`gh run view` + 7/7 判定 | ✅ | ⬜ pending |
| 15-02-02 | 02 | 2 | PUB-02 | T-15-03 | 纯性守卫先于 publish、停点写明 | shell-gate | merge-base/diff/porcelain 三守卫 | ✅ | ⬜ pending |
| 15-02-03 | 02 | 2 | PUB-02 | T-15-03 | 三腿对照 + 回读、零 deprecate、零 dshmarket | shell-gate | sha1==dist.shasum / sentinel diff 0 / gh release view 四字段 | ✅ | ⬜ pending |
| 15-03-01 | 03 | 3 | PUB-03 | T-15-05 | 日期如实旋、docs-consistency 复跑 | shell-gate | CHANGELOG grep 恰 1 + ⑧ 复跑 | ✅ | ⬜ pending |
| 15-03-02 | 03 | 3 | PUB-03 | T-15-06 | 已发布句零冒充、playbook 零触碰、终态复跑 | shell-gate | PROJECT/MILESTONES 句计数 + 全量终态 | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

## Wave 0 Requirements

- [ ] 无——现有基础设施全覆盖本 phase 需求（零新 test 注册是 PUB-01 锁定面；BUILD.md:16 活体计数冻结）。

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| npm publish（OTP） | PUB-02 | 凭据由用户持有（先例：v2.1 发布 EOTP 用户终端） | 执行者停在 CHECKPOINT，用户终端跑 `npm publish --registry https://registry.npmjs.org/` 输 OTP，读回确认后 resume |
| web/headless 主 profile 升级 | — | 转交项（milestone 稳定后另行安装，CONTEXT Deferred） | 本 phase 零动作 |
| 独立 verifier 判定 | PUB-01 | 执行者与判定者分离（CONTEXT:26，lead 另派独立 verifier 子代理） | verifier 按 /tmp/gsd15-evidence/ 证据册 + 15-01-SUMMARY 逐条判 |

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
