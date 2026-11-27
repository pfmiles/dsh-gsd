---
phase: "06"
slug: "gsd-1-23-0"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-11-27"
---

# Phase 06 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Seeded from `06-RESEARCH.md` § Validation Architecture. This phase is **evidence + two doc/CI edits**, so "verification" means *re-runnable deterministic gates*, not new feature tests.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | `node --test`（Node ≥ 24 内置，无外部测试框架） |
| **Config file** | none — 由 `package.json` 的 `test` / `prepack` 脚本与 `tests/run-gates.sh` 承载 |
| **Quick run command** | `node build/lib/check-pins.mjs --offline && node --test --test-concurrency=1 tests/docs-consistency.test.mjs tests/compat-matrix.test.mjs` |
| **Full suite command** | `node --test --test-concurrency=1 tests/*.test.mjs`（58 个注册测试；含 `build-smoke` 的真实构建与 WR-01 负向） |
| **Estimated runtime** | quick ≈ 10 s；full ≈ 90–150 s（`build-smoke` 单例 timeout 420 s 兜底） |

---

## Sampling Rate

- **After every task commit:** Run quick run command（`check-pins --offline` + 两个受影响套件）
- **After every plan wave:** Run full suite command
- **Before `/gsd-verify-work`:** Full suite must be green（本地 50 pass / 8 skip 为正常形态；CI 含宿主包时 52/7）
- **Max feedback latency:** 120 秒

---

## Per-Task Verification Map

> 计划尚未生成；`gsd-planner` 落盘后由 `/gsd-validate-phase` 或执行期回填。下方为首行形态样例。

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 06-01-01 | 01 | 1 | BASE-01 | — | N/A（只读审计，无输入面） | gate | `node build/lib/check-pins.mjs --offline` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] 现有基础设施已覆盖本 phase 全部判据 —— 58 个注册测试 + `check-pins` + `row-probe` + `tests/run-gates.sh` 均在库，无需新建框架或夹具。
- [ ] （执行期确认）`06-SUMMARY.md` 明写 **③ `GSD_PACKAGE_DIR` 档不计作缺口**（D-02 的锁定范围），避免 verifier 按 BASE-01 原文把它判成未覆盖。

*Existing infrastructure covers all phase requirements.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| ④ 在线档触发 | BASE-01 | 必须临时 `mv` 走 `.build-cache/opengsd-gsd-core-1.23.0.tgz` 才能落到 `npm pack`；这是对本地持久状态的写操作，不能进自动化套件 | ① 记录移走前 tgz 的 SHA-1/SHA-512；② `mv` 到暂存路径；③ 跑 `node build.mjs`，确认 stdout 出现 `npm pack` 路径且产物 72 adapter；④ 移回并复核双哈希不变；⑤ 确认 `git status` 干净（缓存 gitignored） |
| D-07「回归档」语义落地 | BASE-02（配套 D-07） | 语义正确性无法由断言表达 —— 测试只能断言字符串存在，不能断言读者能理解「不是支持声明」 | 人工复核 `.github/workflows/compat-matrix.yml` 注释与 `BUILD.md` 矩阵轴说明是否明确写出「构建管线回归档 / 非支持声明」 |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 120s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending