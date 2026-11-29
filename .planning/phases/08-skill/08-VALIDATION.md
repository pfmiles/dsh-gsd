---
phase: "8"
slug: "skill"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-11-30"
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
| D-01 维持现表 + advisory only | 五档行按序在场、`advisory only` 在场 | unit（静态锚）+ review | ⑱ 五档行顺序断言 + `advisory only` | ⬜ pending |
| D-02 波界+阶段门各一次 | 「每个波界 / 阶段门」字面在场；行为级 deferred | unit（静态锚） | ⑱ `includes('每个波界 / 阶段门')`；真实触发 = Phase 9 VER-02 | ⬜ pending |
| D-03 换会话主体=用户 | notice/warn 两行含「由用户开新会话继续」恰 2 处 | unit（静态锚） | ⑱ `matchAll` 恰 2 | ⬜ pending |
| D-04 注入文案只中文 | prose 行 CJK 在场（英文仅 level 值/工具名/字段名） | unit（静态锚）+ review | ⑱ 可加负哨兵（discretion） | ⬜ pending |
| D-05 marker 幂等 | 3×1 marker 不减不扩散；strip→re-add 在源码 | smoke（产物）+ unit | build-smoke ⑤′（已有）+ ⑱ begin/end marker | ⬜ pending |
| D-06 新增锚句断言 | 文案漂移必红 | unit（静态锚） | ⑰⑱ 两条新注册（自证） | ⬜ pending |
| D-07 上游删/改名保现行为 | console.error 行在 + ⑤′ 兑底 | unit + smoke | ⑱ `include('build: context-budget target skill missing')` + ⑤′ | ⬜ pending |
| D-08 ratio 空间限定 | 注入 + README 双语都有「只作参考」限定 | unit（静态锚） | ⑰ zh `只作参考` / en `reference-only`；⑱ 注入块 | ⬜ pending |
| D-09 critical 理由句 | 安全余量 + 公式 + headroom 默认值 | unit（静态锚） | ⑱ `安全余量` + `floor(min(contextWindow*ratio`；⑰ `65536` | ⬜ pending |
| D-10 42% 双语例证 | zh/en 各含 `42%` + 升级复核句 | unit（静态锚） | ⑰ 双边 `42%` + `65536` | ⬜ pending |
| D-11 证据层级 | ①⑤′ ②安装后 SKILL.md grep ③探针 | smoke + live evidence | ②③：一次性 profile 五步序列（见 RESEARCH §Pattern 3），证据落 `08-SUMMARY.md` | ⬜ pending |
| D-12 health 三子项 | 注入段逐字点名三子项 | unit + live（安装 grep）；真报告 deferred | ⑱ health 锚；D-11 ② grep | ⬜ pending |
| D-13 固定小节标题 | `## Context self-check` 字面 | unit（静态锚，skill 指令侧）→ 报告侧 Phase 9 | ⑱；`08-SUMMARY.md` 引安装侧证据 | ⬜ pending |
| **CTX-04** | 检查点文案含工具调用与三级处置（只告知不硬拦） | unit（静态）+ smoke + 行为 deferred | ⑱ 全部注入锚 + ⑤′；真实 advisory = Phase 9 VER-02 | ⬜ pending |
| **CTX-05** | 双语双层分工 + `compactionRatio` 可读 | unit（静态）+ 既有 schema 门复跑 | ⑰（双语双层/42%/限定/示例）+ plugin-boot ③ | ⬜ pending |
| **CTX-06** | /gsd-health 自检段三子项 | unit + live（安装 grep）+ 真报告 deferred | ⑱ health 锚 + D-11 ②；真报告 = Phase 9 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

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
| 已装快照的 gsd-health SKILL.md 含固定小节 + 三子项（D-11 ②） | CTX-06 / D-12 / D-13 | 需要真实安装路径（`file:` 打包快照进一次性 profile）；裸 checkout 无此面 | 一次性 `mkdtemp('/tmp/dsh-uat-')` profile 五步序列（RESEARCH §Pattern 3 步骤 0-3）：`grep -n "## Context self-check"` 命中 + `diff -q` 逐字节一致；`home.path` 与原始输出记进 `08-SUMMARY.md`；收尾门复验真实 `~/.dsh` 零 `*probe*` profile、一次性 home 已 `rm -rf` |
| 工具表含 `read_context_budget` + schema 三件套（D-11 ③） | CTX-04（工具可见性半）/ D-11 | 依赖 cordis 运行时 + 异步注册窗口 | 五步序列步骤 4：`probe.out` 含 `CTX7 TOOLTABLE`（`read_context_budget` 在场）/`CTX7 TOOLSCHEMA`/`CTX7 DONE` 恰 1 且 `CTX7 ERROR` = 0（与 `07-03` 门同形） |
| 档位语义与「只告知不硬拦」读法 | D-01 / CTX-04 | 语义正确性机器断不了（只能断字符串在场） | 人工复核 ⑱ 所锚的注入表五行与 advisory 规则行（逐行比 RESEARCH §Code Examples B 的新文案） |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s (quick) / ≤ 150s (full)
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
