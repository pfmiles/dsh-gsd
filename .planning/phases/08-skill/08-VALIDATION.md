---
phase: "8"
slug: "skill"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-30"
validated: "2026-11-30"
---

# Phase 8 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Seeded from `08-RESEARCH.md` § Validation Architecture. This phase is **文案收口 + 防漂移防护 + 举证**, so "verification" means *runnable deterministic anchors + one-shot profile evidence*, not new feature tests.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | `node:test`（Node 24 内置，无外部框架） |
| **Config file** | none — `package.json` 的 `test`/`prepack` 脚本即约定（`--test-concurrency=1` 三处齐备，⑮ 守护） |
| **Quick run command** | `node --test --test-concurrency=1 tests/docs-consistency.test.mjs` |
| **Full suite command** | `node --test --test-concurrency=1 tests/*.test.mjs` |
| **Estimated runtime** | quick ≈ 5 s；full ≈ 90–150 s（build-smoke 内含真实构建，420 s 超时兜底） |

---

## Sampling Rate

- **After every task commit:** Run `node --test --test-concurrency=1 tests/docs-consistency.test.mjs`（+ 该 task 触及面同套件）
- **After every plan wave:** Run `node --test --test-concurrency=1 tests/*.test.mjs`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** quick < 5 s；full ≤ 150 s

---

## Per-Task Verification Map

*Task rows are populated by the executor from `08-*-PLAN.md` `<verify>` blocks as plans complete; the mapping below seeds the decision→validation contract from `08-RESEARCH.md` § Validation Architecture.*

| Decision / Req | Behavior | Test Type | Automated Command / Artifacts | Status |
|----------------|----------|-----------|-------------------------------|--------|
| D-01 维持现表 + advisory only | 五档行按序在场、`advisory only` 在场 | unit（静态锚）+ review | ⑱ 五档行顺序断言 + `advisory only` | ✅ green |
| D-02 波界+阶段门各一次 | 「每个波界 / 阶段门」字面在场；行为级 deferred | unit（静态锚） | ⑱ `includes('每个波界 / 阶段门')`；真实触发 = Phase 9 VER-02 | ✅ green |
| D-03 换会话主体=用户 | notice/warn 两行含「由用户开新会话继续」恰 2 处 | unit（静态锚） | ⑱ `matchAll` 恰 2 + D-11 ② 已装 execute=2/progress=2 | ✅ green |
| D-04 注入文案只中文 | prose 行 CJK 在场（英文仅 level 值/工具名/字段名） | unit（静态锚）+ review | ⑱ CJK 负哨兵：五档动作胞中文起头 + 三条 prose 行字面（2026-11-30 审计补入，discretion 已行使） | ✅ green |
| D-05 marker 幂等 | 3×1 marker 不减不扩散；strip→re-add 在源码 | smoke（产物）+ unit | build-smoke ⑤′（已有）+ ⑱ begin/end marker | ✅ green |
| D-06 新增锚句断言 | 文案漂移必红 | unit（静态锚） | ⑰⑱ 两条新注册（自证，DOCS 18/18） | ✅ green |
| D-07 上游删/改名保现行为 | console.error 行在 + ⑤′ 兑底 | unit + smoke | ⑱ `include('build: context-budget target skill missing')` + ⑤′ | ✅ green |
| D-08 ratio 空间限定 | 注入 + README 双语都有「只作参考」限定 | unit（静态锚） | ⑰ zh `只作参考` / en `reference-only`；⑱ 注入块 | ✅ green |
| D-09 critical 理由句 | 安全余量 + 公式 + headroom 默认值 | unit（静态锚） | ⑱ `安全余量` + `floor(min(contextWindow*ratio` + `` `headroomTokens` 默认 65536 ``（65536 锚 2026-11-30 审计补入）；⑰ `65536` | ✅ green |
| D-10 42% 双语例证 | zh/en 各含 `42%` + 升级复核句 | unit（静态锚） | ⑰ 双边 `42%` + `65536` + 复核纪律句（`宿主升级后请复核` / `re-check after every host upgrade`，2026-11-30 审计补入） | ✅ green |
| D-11 证据层级 | ①⑤′ ②安装后 SKILL.md grep ③探针 | smoke + live evidence | ②③：一次性 profile 五步序列一次性实跑 PASS（fixed-heading=1 / identical-pairs=3 / probe DONE=1·ERROR=0），证据落 `08-SUMMARY.md` §现场证据 + /tmp/ctx8-evidence/；本 phase 判据面执行完整 | ✅ green（covered-with-live-evidence） |
| D-12 health 三子项 | 注入段逐字点名三子项 | unit + live（安装 grep）；真报告 deferred | ⑱ health 锚；D-11 ② grep（health-token 1/2） | ✅ green |
| D-13 固定小节标题 | `## Context self-check` 字面 | unit（静态锚，skill 指令侧）→ 报告侧 Phase 9 | ⑱；`08-SUMMARY.md` 引安装侧证据（fixed-heading=1） | ✅ green |
| **CTX-04** | 检查点文案含工具调用与三级处置（只告知不硬拦） | unit（静态）+ smoke + 行为 deferred | ⑱ 全部注入锚 + ⑤′（2/2 真跑）；真实 advisory = Phase 9 VER-02 | ✅ green |
| **CTX-05** | 双语双层分工 + `compactionRatio` 可读 | unit（静态）+ 既有 schema 门复跑 | ⑰（双语双层/42%/限定/示例）+ CTX7 TOOLSCHEMA 现场（compactionRatio 字段）；plugin-boot ③ 本机 host-gated skip 如实入册 | ✅ green（covered-with-live-evidence） |
| **CTX-06** | /gsd-health 自检段三子项 | unit + live（安装 grep）+ 真报告 deferred | ⑱ health 锚 + D-11 ②；真报告 = Phase 9 VER-02 | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

*表格于 2026-11-30 由 gsd-nyquist-auditor 按执行实况回填：16 行 = 16 条决策/需求契约行，全绿。独立复跑（非仅 08-SUMMARY/证据盘转述）：docs-consistency 18/18、build-smoke ⑤′ 2/2 真跑（0 skip，暖缓存在场）、全量 `node --test --test-concurrency=1 tests/*.test.mjs` = tests 70 / pass 61 / skip 9 / fail 0，与 BUILD.md:16 四处逐字一致（⑯ 动态扫描绿）。证据盘复验：probe.out 11 条 `CTX7` 行（DONE=1 / ERROR=0、TOOLTABLE 含 read_context_budget、TOOLSCHEMA 三件套）、probe.err 0 字节、一次性 home 已清理、真实 ~/.dsh 零 *probe* 残留。审计缝隙 3 条已填充（⑰⑱ 补锚，注册数不变）：D-04 CJK 负哨兵、D-09 `` `headroomTokens` 默认 65536 ``、D-10 复核纪律句（双语）+ D-03 镜像句（双语）——commit `a1f1f9b`。*

---

## Wave 0 Requirements

- [x] `tests/docs-consistency.test.mjs` — 既有 16 条注册（①–⑯），⑰⑱ 落点明确
- [x] `tests/build-smoke.test.mjs` — ⑤′ 3×1 marker 断言在场
- [x] `build/lib/ctx-budget-probe.mjs` — Phase 7 交付，本 phase 逐字复用（零 `test(`，不影响 `BUILD.md:16`）
- [x] `.build-cache` 暖缓存在场 ⇒ build-smoke 走真实构建 lane
- [x] `BUILD.md:16` 执法者 ⑯ 已在位（⑰⑱ 落地后自动要求计数同步，预期 `68 → 70`、本地 `61/9`、CI `63/7`、live `70/70`，同提交）

*No gaps: existing test infrastructure covers all phase requirements.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| 已装快照的 gsd-health SKILL.md 含固定小节 + 三子项（D-11 ②） | CTX-06 / D-12 / D-13 | 需要真实安装路径（`file:` 打包快照进一次性 profile）；裸 checkout 无此面 | **已实跑 PASS（2026-11-30 08-03）**：一次性 `mkdtemp('/tmp/dsh-uat-ctx8-')` profile 五步序列（08-SUMMARY §现场证据，可原样重放）——`fixed-heading=1`、`health-token[read_context_budget 未注册]=1`、`health-token[tokenMeter]=2`、`execute=2/progress=2`、`identical-pairs=3`（diff -q 三连 IDENTICAL）；`home.path` 与原始输出记进 `08-SUMMARY.md`；收尾门复验真实 `~/.dsh` 零 `*probe*` profile、一次性 home 已 `rm -rf` |
| 工具表含 `read_context_budget` + schema 三件套（D-11 ③） | CTX-04（工具可见性半）/ D-11 | 依赖 cordis 运行时 + 异步注册窗口 | **已实跑 PASS（2026-11-30 08-03）**：五步序列步骤 4 `probe.out` 11 条 `CTX7` 行——`CTX7 TOOLTABLE`（含 `read_context_budget`）、`CTX7 TOOLSCHEMA`（name/parameters/outputSchema + `"hasRender":true`）、`CTX7 DONE` 恰 1、`CTX7 ERROR` = 0（与 `07-03` 门同形）；`probe.err` 0 字节（无 MISSING_CREDENTIAL）；一次性 home 隔离 gate 绿 |
| 档位语义与「只告知不硬拦」读法 | D-01 / CTX-04 | 语义正确性机器断不了（只能断字符串在场） | 执行期按 RESEARCH §Code Examples B 逐字落地 + 审计复核字面承保链（⑱ 五档顺序/`advisory only`/用户主体恰 2 + ⑰ 双语限定词 + D-11 ② 已装字节）；真实会话「只告知不硬拦」的语义触发离场判据 → Phase 9 VER-02（08-SUMMARY §局限与推迟） |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 15s (quick) / ≤ 150s (full)
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated by gsd-nyquist-auditor on 2026-11-30（16/16 决策行 ✅ green；独立复跑 docs-consistency 18/18、build-smoke 2/2 真跑、全量 70 / 61 pass / 9 skip / 0 fail 与 BUILD.md:16 逐字一致；3 条持久锚缝隙已填充、注册数不变；行为级触发与端到端报告按 D-11 显式移交 Phase 9 VER-02，Manual-Only 三行均已实跑 PASS 或等效承保）

## Validation Audit 2026-11-29

| Metric | Count |
|---|---|
| Gaps found | 3 |
| Resolved | 3 |
| Escalated | 0 |
