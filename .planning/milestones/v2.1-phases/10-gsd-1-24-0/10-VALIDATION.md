---
phase: "10"
slug: "gsd-1-24-0"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-02"
validated: "2026-12-03"
---

# Phase 10 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> 依据 10-RESEARCH.md "## Validation Architecture" 与 10-CONTEXT.md 生成。
> 2026-12-03 validate-phase 审计收口:4 缺口全部机器化,frontmatter 翻 validated。

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | node:test（`node --test`），Node v24.21.0 |
| **Config file** | 无独立配置 — `package.json` scripts：`"test": "node --test --test-concurrency=1 tests/*.test.mjs"`；`"prepack"` 叠加 `node build.mjs` |
| **Quick run command** | `node build/lib/check-pins.mjs --offline && node --test --test-concurrency=1 tests/version.test.mjs tests/docs-consistency.test.mjs tests/bridge-gate.test.mjs tests/row-probe.test.mjs tests/compat-matrix.test.mjs tests/rewrite-map.test.mjs tests/context-budget.test.mjs tests/pack-contents.test.mjs tests/notices-consistency.test.mjs tests/build-docs-rotation.test.mjs tests/on-crash-chain.test.mjs tests/upgrade-surface.test.mjs` |
| **Full suite command** | `npm test`（validate 收口现场 89 registered / 80 pass / 9 env skip / 0 fail，2026-12-03） |
| **Estimated runtime** | ~8s（全套件，含 env skip）；build-smoke 真跑另 ~5-30s；每档真实构建另 ~10-30s |

---

## Sampling Rate

- **After every task commit:** Run quick run command
- **After every plan wave:** Run full suite + 至少一档真实构建（build-smoke 真跑）
- **Before `/gsd-verify-work`:** Full suite must be green（89/0，9 env skip 维持）
- **Max feedback latency:** < 10s（子套件）

---

## Per-Task Verification Map

*validate-phase 回填:一行一个任务 ID,10 行 = 本 phase 的 10 个任务。Status 与执行期
四份 SUMMARY 的 Gate Results 同源,且 validate 期对持久化缺口补测(见下方 Audit 记录)。*

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 10-01-01 | 01 | 1 | UPG-01 | T-10-01 / T-10-02 / T-10-03 | notices canonical 行 byte-exact 判据 + 缓存双哈希 fail-closed + 默认值切换 | smoke → unit | `node build.mjs`（②档，10-01 已跑）+ `node --test --test-concurrency=1 tests/notices-consistency.test.mjs` | ✅ | ✅ green |
| 10-01-02 | 01 | 1 | UPG-01 | T-10-03 | 记账形状（≤40 行、实测三数、gates 行）+ tracked 面恰两处 M | gate | `bash -c`（10-01 verify gates 已跑）+ `tests/notices-consistency.test.mjs` | ✅ | ✅ green |
| 10-02-01 | 02 | 2 | UPG-01 | T-10-04 / T-10-05 | ①/④档各一次构建 + tier token 不可互替 + ④事后字节判据 + 缓存归位 | gate → unit | `GSD_TARBALL=… node build.mjs`（①）、裸跑 `node build.mjs`（④）+ `tests/notices-consistency.test.mjs` ③ | ✅ | ✅ green |
| 10-02-02 | 02 | 2 | UPG-01 / UPG-03 | T-10-06 | BUILD.md 12 锚旋转 + :26 实测 N + canonical 四锚 + 勿动行守恒 | gate → unit | `node --test --test-concurrency=1 tests/build-docs-rotation.test.mjs` | ✅ | ✅ green |
| 10-03-01 | 03 | 3 | UPG-03 | T-10-07 / T-10-08 | pins/package 双真值 + 双测试锚 + CHANGELOG 首条目 + CI 七格,同一任务锁步 | unit | `node --test --test-concurrency=1 tests/version.test.mjs tests/docs-consistency.test.mjs tests/compat-matrix.test.mjs` | ✅ | ✅ green |
| 10-03-02 | 03 | 3 | UPG-03 | T-10-09 / T-10-10 | check-pins 单一真值绿 + 五文件子套件 46/46 + whitelist 恰两文件 | gate | `node build/lib/check-pins.mjs --offline` + `node --test …tests/{version,docs-consistency,compat-matrix,rewrite-map,row-probe}.test.mjs` | ✅ | ✅ green |
| 10-04-01 | 04 | 4 | UPG-02 / UPG-03 | T-10-SC / T-10-11 | 全量套件 0 fail + build-smoke 真跑 + uat ①②真跑(pass≥2),skip 如实 | smoke | `npm test` + `DSH_UAT_LIVE=1 node --test --test-concurrency=1 tests/uat-harness.test.mjs` | ✅ | ✅ green |
| 10-04-02 | 04 | 4 | UPG-02 | T-10-11 / T-10-12 | 差异表六要素 + 5×`gsd-hook-version: 1.24.0` + 3 libs `node --check` + ON_CRASH 链 (a)(b) tier 标注 | gate → unit | `node --test --test-concurrency=1 tests/on-crash-chain.test.mjs tests/upgrade-surface.test.mjs` | ✅ | ✅ green |
| 10-04-03 | 04 | 4 | UPG-04 | T-10-12 / T-10-13 | 72==72 仅 4 份内容变化 + context-budget 字节零 diff + `read_context_budget` 在 1.24 引擎包可用(L2 现场或诚实降级) | probe → unit | `node --test --test-concurrency=1 tests/upgrade-surface.test.mjs tests/context-budget.test.mjs` + L2 现场 `build/lib/ctx-budget-probe.mjs`（10-04 已跑绿） | ✅ | ✅ green |
| 10-04-04 | 04 | 4 | UPG-02/03/04 | T-10-13 | tracked 面零增量(对照 10-03 九文件集合)与证据面落位 | gate | `git status --porcelain -- ':!.planning'`（只读）+ `tests/build-docs-rotation.test.mjs` ⑤ | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

注意:10-04 执行期实际 3 个任务,第 10 行(10-04-04)为 validate 对「tracked 面零增量」应然的持久守卫映射(执行期 gate 沉淀),非执行期任务。见 Audit 记录备注。

---

## Nyquist Gap-Fill (validate-phase 2026-12-03)

执行期约定「tests 零新增(77 registered 不动)」,全部判据走 inline `<automated>` gate。
validate 审计把 4 条「未持久化」缺口机器化(审计派发受限,按角色契约就地执行,见
`10-AUTO-DECISIONS.md`):

| Gap | 需求 | 旧态 | 新增测试 | 现场 |
| --- | --- | --- | --- | --- |
| G1 notices canonical 行/默认值/缓存双哈希 | UPG-01 | 执行期 inline 3 门 | `tests/notices-consistency.test.mjs`(3 用例) | 12/12 pass,直连构建 `298 files` + `gates: all passed (A/B/C)` 复核绿 |
| G2 BUILD.md 旋转契约五门 | UPG-01/UPG-03 | 执行期 inline 5 门 | `tests/build-docs-rotation.test.mjs`(5 用例) | green |
| G3 ON_CRASH 判定链 (a)(b) | UPG-02 | Manual-Only | `tests/on-crash-chain.test.mjs`(2 用例) | green;宿主级 (c) 段留 Manual-Only(Key Decision 10) |
| G4 registry 面零改动 + 72==72 计数 | UPG-02/UPG-04 | 执行期一次性 grep/计数 | `tests/upgrade-surface.test.mjs`(2 用例) | green(1 轮测试断言纠错后通过,见审计记录) |

注册数 77 → 89:BUILD.md:16 活体计数按 R-5(注册数变化即回填)+ ⑯ 守卫自身指引同步为
89/89,CI 两分布算术外推并标注「推算」。

---

## Wave 0 Requirements

- [x] 原无 — Existing infrastructure covers all phase requirements.(check-pins + 既有套件 + 执行期已建 gates 均在场并绿;validate 追加的 4 文件为缺口填充,非 Wave 0)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| ON_CRASH 宿主级 live crash/deny 注入(DSH 进程 → bridge → run.cjs 真实分发) | UPG-02 | Key Decision 10 禁真实 ~/.dsh/在跑 profile 实机破坏;可自动化部分((a) 消费点 + (b) 透传)已由 `tests/on-crash-chain.test.mjs` 承保 | Phase 12 发布前门:测试 profile 实装后注入一次 hook crash,观察 deny→block;静态链 + wheel payload 已绿 |
| uat-harness ③-⑨ live 会话用例(新会话/六类闭集/升级回滚/启动开销等) | UPG-02 | 需 DEEPSEEK_API_KEY 与直播会话环境,env skip 如实(70/7 口径) | Phase 12 发布前门:DSH_UAT_LIVE=1 + 凭据环境下全量 uat run,skip 归零或逐字出账 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify（10 任务全 automated）
- [x] Wave 0 covers all MISSING references（无 Wave 0 条目）
- [x] No watch-mode flags
- [x] Feedback latency < 10s
- [x] `nyquist_compliant: true` set in frontmatter（validate-phase §6）
- [x] Gap-fill tests 全跑绿(12/12)且全套件 89/0(9 env skip 如实)

**Approval:** validated — 2026-12-03（validate-phase 自动决策,见 `10-AUTO-DECISIONS.md`;提交由编排器执行）

## Validation Audit 2026-12-02

| Metric | Count |
|---|---|
| Gaps found | 4 |
| Resolved | 4 |
| Escalated | 0 |
