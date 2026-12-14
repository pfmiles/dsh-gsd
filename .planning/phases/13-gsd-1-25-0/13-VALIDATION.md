---
phase: "13"
slug: "gsd-1-25-0"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-14"
---

# Phase 13 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> 依据 13-RESEARCH.md "## Validation Architecture" 与 13-CONTEXT.md 生成。

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | node:test（`node --test`），Node v26.15.0（本期执行环境） |
| **Config file** | 无独立配置 — `package.json` scripts：`"test": "node --test --test-concurrency=1 tests/*.test.mjs"`；`"prepack"` 叠加 `node build.mjs` |
| **Quick run command** | `node build/lib/check-pins.mjs --offline && node --test --test-concurrency=1 tests/version.test.mjs tests/docs-consistency.test.mjs tests/bridge-gate.test.mjs tests/row-probe.test.mjs tests/compat-matrix.test.mjs tests/rewrite-map.test.mjs tests/context-budget.test.mjs tests/pack-contents.test.mjs tests/notices-consistency.test.mjs tests/build-docs-rotation.test.mjs tests/on-crash-chain.test.mjs tests/upgrade-surface.test.mjs` |
| **Full suite command** | `npm test`（基线 99 registered / 0 fail / env skip 面如实；本 phase 零新增 test 注册，registered 计数不变） |
| **Estimated runtime** | ~8s（全套件，含 env skip）；build-smoke 真跑 ~5-30s；每档真实构建 ~10-30s |

## Sampling Rate

- **After every task commit:** 快速子套件 + 该 plan 的 verify gates
- **After every plan wave:** 全量测试 + 至少一档真实构建（build-smoke 真跑）
- **Before `/gsd-verify-work`:** 全量 green（99 registered / fail 0）+ `check-pins --offline` exit 0
- **Max feedback latency:** < 10s（子套件）

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|--------|
| 13-01-01 | 01 | 1 | UPG-01 | T-13-01 | canonical 双解包 diff 现场（零 up124 Only-in；计数与 RESEARCH 基线吻合） | smoke → unit | `diff -rq` 现场 + grep 计数门 | pending |
| 13-01-02 | 01 | 1 | UPG-01 | T-13-02 | 13-DIFFS 逐行 tier + 两分支，每类附证据链；未实测段显式声明 | source assertion | 13-01 verify gates（grep -F 关键证据串） | pending |
| 13-01-03 | 01 | 1 | UPG-01 | T-13-03 | 注册面零改动判定 + 承保声明 + SUMMARY 接力 | source assertion | registry `cmp` + grep 零引用 + SUMMARY 形状门 | pending |
| 13-02-01 | 02 | 2 | UPG-02 | T-13-04 | registry 现场重查 + notices byte-exact 行（旧行/协议段逐字节门） | source assertion | notices grep 门（byte-exact ×1 + 4 旧行全行字节）+ registry stdout 留存 | pending |
| 13-02-02 | 02 | 2 | UPG-02 | T-13-05 | 缓存 double-hash + 三档构建 exit 0 + gates + ④ 事后双哈希 + 身份双锚 | smoke → unit | `GSD_VERSION=1.25.0 node build.mjs`（②/①/④ 三档）+ `node:crypto` 双哈希 | pending |
| 13-03-01 | 03 | 3 | UPG-03 | T-13-07 | 版本链锁步（build.mjs/pins/package/check-pins 共生解析/version+docs+notices 测试/兼容七格） | unit + gate | `check-pins --offline` exit 0 + 快速子套件 | pending |
| 13-03-02 | 03 | 3 | UPG-03 | T-13-08 | 文档与计数旋转（BUILD/README/locale/CHANGELOG/run-gates/build-docs-rotation/upgrade-surface） | source assertion | 旋转门（旧字面==0 ∧ 新字面≥N）+ docs-consistency | pending |
| 13-03-03 | 03 | 3 | UPG-03 | T-13-09 | 全量回归 + 不变式守恒 + uat live 尝试 + SUMMARY 收口 | suite | `npm test` + uat-harness live + context-budget cmp + 白名单宇宙门 | pending |

## Manual-Only / Residual（13-DIFFS tier=未实测 面，如实结转）

- 宿主级（真实 ~/.dsh / 在跑 profile）autopause pause/resume 行为——DSH 注册面零接线，惰性复制承保；如需行为验证归后续 phase 或用户显式裁定。
- live 会话内 7 份变更 hook 的 DSH 分发行为——uat-harness 一次性 profile 探针面 + wheel 载荷回归覆盖；live 面按 skip/身份如实记录。
