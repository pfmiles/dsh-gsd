---
phase: "06"
slug: "gsd-1-23-0"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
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
| **Full suite command** | `node --test --test-concurrency=1 tests/*.test.mjs`（执行期 58 个注册测试；2026-11-29 re-audit 复跑实测 68 注册 / 59 pass / 9 skip，与 `BUILD.md:16` 活体计数同值；含 `build-smoke` 的真实构建与 WR-01 负向） |
| **Estimated runtime** | quick ≈ 10 s；full ≈ 90–150 s（`build-smoke` 单例 timeout 420 s 兜底） |

---

## Sampling Rate

- **After every task commit:** Run quick run command（`check-pins --offline` + 两个受影响套件）
- **After every plan wave:** Run full suite command
- **Before `/gsd-verify-work`:** Full suite must be green（执行期本地 50 pass / 8 skip；2026-11-29 re-audit 起本地形态为 59 pass / 9 skip，同 `BUILD.md:16`）
- **Max feedback latency:** 120 秒

---

## Per-Task Verification Map

> 执行期回填（06-04 Task 2）：一行一个任务 ID，10 行 = 本 phase 的 10 个任务（`06-01-01/02`、`06-02-01/02/03`、`06-03-01/02/03`、`06-04-01/02`）。`Status` 与 `06-VERIFICATION.md` 的逐条判定同源（该文件判 `BASE-01` / `BASE-02` 均为 `satisfied`）。frontmatter 的 `status` / `nyquist_compliant` / `wave_0_complete` 与 `## Validation Sign-Off` 的生命周期归 `/gsd-validate-phase`，执行期不翻转。
> 2026-11-29 re-audit（review fix `bcba0b6` 之后）：`BUILD.md:201` 改为 pins.matrix 指针语义（WR-01 修法 ①，4 个硬编码轴值已移除）+ 恢复 CI 状态行（`gh run list` 实测 6 次历史 run 全绿均在旧矩阵、最新 run id `45939871087`，当前矩阵未 push）。10 行映射与逐行 Status 复验不变（全绿），无新增缺口。

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 06-01-01 | 01 | 1 | BASE-01 | T-06-02 | 只读预检：零构建，产物树不被重建 | gate | `node build/lib/check-pins.mjs --offline` | ✅ | ✅ green |
| 06-01-02 | 01 | 1 | BASE-02 | T-06-01 | 事实册每条带「命令 + 实测值 + HEAD sha」，判定词零出现 | gate | `bash -c "…06-AUDIT.md 子项数 ≥ 12 且判定词零出现…"` | ✅ | ✅ green |
| 06-02-01 | 02 | 2 | BASE-02 | T-06-04 | `tests/**` 零 diff；D-07 两处文本落地且 ⑯ 的两处活体计数不被撞坏 | gate | `node --test --test-concurrency=1 tests/docs-consistency.test.mjs tests/compat-matrix.test.mjs` | ✅ | ✅ green |
| 06-02-02 | 02 | 2 | BASE-01 | T-06-05 / T-06-06 | ①② 档各跑一次，专属标记行不同字；双哈希对 NOTICES 逐字节相等 | gate | `GSD_TARBALL=$PWD/.build-cache/opengsd-gsd-core-1.23.0.tgz node build.mjs`（①）与 `node build.mjs`（②）→ 各自 `integrity verified` 行 + `gates: all passed (A/B/C)` | ✅ | ✅ green |
| 06-02-03 | 02 | 2 | BASE-01 | T-06-06 | ④ 窗口：缓存移走 → 在线取件 → 无条件归位，归位后双哈希不变 | gate | `mv` 缓存 → `npm_config_registry=https://registry.npmjs.org/ node build.mjs` → `shasum -a 1` / `shasum -a 512` 对照 → `mv` 归位 | ✅ | ✅ green |
| 06-03-01 | 03 | 3 | BASE-01, BASE-02 | T-06-10 | `ℹ skipped 8` 与 `build-smoke` 真跑互为证据，skip 面不被读成 pass | gate | `node --test --test-concurrency=1 tests/*.test.mjs` | ✅ | ✅ green |
| 06-03-02 | 03 | 3 | BASE-01 | T-06-08 | 先构建后 `add --force`；两处独立取值排除旧快照 | e2e | `dsh plugin --profile gsdtest add --force "file:$PWD"` → 快照内 `gsd-tools.cjs runtime-identity --raw` 与 `DSH_INSTALL_DIR=… node build/lib/row-probe.mjs --profile ~/.dsh/profiles/gsdtest --dsh 0.2.2-rc.5` | ✅ | ✅ green |
| 06-03-03 | 03 | 3 | BASE-01, BASE-02 | T-06-09 | 既有改动只验证不认领（四个 hash + 三项聚合）；注入面语义归 Phase 8 | gate | `bash -c "…06-SUMMARY.md 五节门：三档表 / 全量套件 / SC4 / 未认领 / backlog…"` | ✅ | ✅ green |
| 06-04-01 | 04 | 4 | BASE-01, BASE-02 | T-06-11 | 判定者输入白名单 + 身份披露；判定不复述执行叙述 | gate | `bash -c "…06-VERIFICATION.md 形状门：六节齐备 + BASE-01/02 各一行 + 闭集判定词…"` | ✅ | ✅ green |
| 06-04-02 | 04 | 4 | BASE-01, BASE-02 | T-06-12 | 行数 = 10 ∧ 无重复 ∧ ID 集合等值三子句同立；生命周期字段自封被门压住 | gate | `bash -c "…per-task 行数 = 10 / uniq -d 空 / ID 集合等值…"` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] 现有基础设施已覆盖本 phase 全部判据 —— 58 个注册测试 + `check-pins` + `row-probe` + `tests/run-gates.sh` 均在库，无需新建框架或夹具。
- [x] （执行期确认）`06-SUMMARY.md` 明写 **③ `GSD_PACKAGE_DIR` 档不计作缺口**（D-02 的锁定范围），避免 verifier 按 BASE-01 原文把它判成未覆盖。

*Existing infrastructure covers all phase requirements.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions | 证据指针 |
|----------|-------------|------------|-------------------|----------|
| ④ 在线档触发 | BASE-01 | 必须临时 `mv` 走 `.build-cache/opengsd-gsd-core-1.23.0.tgz` 才能落到 `npm pack`；这是对本地持久状态的写操作，不能进自动化套件 | ① 记录移走前 tgz 的 SHA-1/SHA-512；② `mv` 到暂存路径；③ 跑 `node build.mjs`，确认 stdout 出现 `npm pack` 路径且产物 72 adapter；④ 移回并复核双哈希不变；⑤ 确认 `git status` 干净（缓存 gitignored） | `06-SUMMARY.md` §三档取件证据 的 ④ 行（`:54`）与 §缓存归位复核（`:107-119`）——移走前/归位后双哈希同值、`/tmp/p6-cache-backup.tgz` 不存在 |
| D-07「回归档」语义落地 | BASE-02（配套 D-07） | 语义正确性无法由断言表达 —— 测试只能断言字符串存在，不能断言读者能理解「不是支持声明」 | 人工复核 `.github/workflows/compat-matrix.yml` 注释与 `BUILD.md` 矩阵轴说明是否明确写出「构建管线回归档 / 非支持声明」 | `06-VERIFICATION.md` 的 `### Required Artifacts`——逐个核了 `compat-matrix.yml:18-21` 的 4 行注释块与 `BUILD.md:201` 单行。2026-11-29 re-audit（`bcba0b6`）：该行已改为 pins.matrix 指针语义（轴值不再逐字硬编码，WR-01 修法 ①）+ CI 状态行恢复；`grep -c` 复核两文件「构建管线回归档」/「不是支持声明」各恰 1 行，quick gate 25/25 绿 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 120s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated（2026-11-29 re-audit：review fix `bcba0b6` 后 quick gate 25/25 与全量 68/59/0/9 复跑绿）

## Validation Audit 2026-11-29

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
