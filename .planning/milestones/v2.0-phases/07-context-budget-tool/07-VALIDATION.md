---
phase: "7"
slug: "context-budget-tool"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-28"
validated: "2026-11-29"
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
| 07-01-01 | 01 | 1 | CTX-01（source 贯通） | T-07-02 | `source` 写进 floor（一处覆盖三条降级 return）、可用分支白名单/派生归因、`render` 带 `via <source>`；调用方传 `both` 仍被 floor 压回 `none` | unit + tracer | `node --test --test-concurrency=1 tests/context-budget.test.mjs`（13/13）+ TRACER `-e` 行 + wiring bash 门 | ✅ | ✅ green |
| 07-01-02 | 01 | 1 | CTX-01 / VER-01（D-16 schema 方言门） | T-07-02, T-07-03 | `export const OUTPUT_SCHEMA`；属性内 `required:true` 编译进顶层 required；`enum:[...SOURCES]`；真实降级/可用值过校验得 `[]`；删 `source` 负向对照恰 1 条错误 | integration (host-gated) + unit | `node --test --test-concurrency=1 tests/plugin-boot.test.mjs`（3 / pass 1 / skip 2 本机，CI 真跑 ③）+ ⑯ `tests/docs-consistency.test.mjs`（16/16） | ✅ | ✅ green |
| 07-02-01 | 02 | 2 | CTX-03 / D-08 / D-09 | T-07-05 | `resolveReading` 五路径 host-free；阈值 catch 空参折算（F-02 不二次抛）；纯函数层零宿主 import | unit + 结构门 | `node --test --test-concurrency=1 tests/context-budget.test.mjs`（13/13）+ 结构门（`resolveReading-sig=1 / rangeerror-catch=1 / host-imports=0`） | ✅ | ✅ green |
| 07-02-02 | 02 | 2 | CTX-02 / D-13 | T-07-04, T-07-06 | `execute()` ≤16 行薄调度；`exec.agent && exec.agent.session` 短路保留；压缩比运行时读取；`render` 文案含 `ratio-space`/`headroom` | unit + 接线门 | `node --test --test-concurrency=1 tests/context-budget.test.mjs`（13/13）+ 接线门（`execute-lines=16 / constant-percent-hits=0 / ratio-space=1 / headroom=1`） | ✅ | ✅ green |
| 07-02-03 | 02 | 2 | CTX-01/02/03 + VER-01 | T-07-04 | ⑤–⑪ 七条 host-free 用例（五路径 + 非递减/两会话隔离 + 压缩比回落）；`BUILD.md:16` 59→66 同提交 | unit | `node --test --test-concurrency=1 tests/context-budget.test.mjs` + `npm test` 全绿 | ✅ | ✅ green |
| 07-03-01 | 03 | 3 | CTX-01 / VER-01（探针入库） | T-07-08 | tracked 探针零 import、零 `test(`、`inject ['tools','sessions']`、六种 `CTX7` 证据行、只写 stdout | smoke (syntax+contract) | `node --check build/lib/ctx-budget-probe.mjs`（exit 0）+ 契约门（十 token 齐 / host-or-fs-imports=0 / test-registrations=0） | ✅ | ✅ green |
| 07-03-02 | 03 | 3 | CTX-01/02/03（SC1–SC4 + D-08 + D-13 现场证据） | T-07-07, T-07-08 | 工具表含 `read_context_budget`；schema 三件套；六读数 usedPct 与窗口比值差 0；A3b≡A3；`session-1`≠`session-2`；`RATIO 0.8==0.8`；矛盾阈值结构化降级 | live evidence（一次性 profile 探针） | `07-SUMMARY.md` §现场证据 五步序列（`mktemp -d /tmp/dsh-uat-ctx7-X` → headless 建 profile → `dsh plugin add file:$PWD` → `--dump-config` → `--patch` 跑探针）；证据盘 `/tmp/ctx7-evidence/probe.out` 与日志逐字一致 | ✅ | ✅ green（covered-with-live-evidence） |
| 07-03-03 | 03 | 3 | VER-01 / D-07（前向注记 + SUMMARY 定稿） | —（文书对齐） | CTX-01 原文一字未改 + 带日期前向注记（5 档 `unavailable` 是降级态）；`07-SUMMARY.md` 五节各恰 1；一次性 home 清理 | doc gates | D-07 注记门（`original-level-wording=1 / forward-note=1`）+ 五节门（unresolved 落账 ≥5 处，等式 5=0+5） | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

*表格于 2026-11-29 由 gsd-nyquist-auditor 按 Phase 6 的 06-04 口径回填：8 行 = 8 任务，Task ID `uniq -d` 为空。Nyquist 对抗审计新增用例 ⑫（矛盾阈值 ∧ session 缺席的组合降级优先序），`BUILD.md:16` 66→67 同提交（D-11）。2026-11-29 复审（code-review fix `f3375eb` 之后）：`isUsableProjection`（有限非负数字）统一三处可用投影谓词（WR-01），对抗用例 ⑬（5 组畸形投影 + 直测负数）入库，`BUILD.md:16` 67→68 同提交（D-11）；本表 focus 计数 (12/12) 已同步为 (13/13)。*

---

## Wave 0 Requirements

- [x] 无 — 现有 `tests/context-budget.test.mjs` + `tests/plugin-boot.test.mjs`（cordis effect 契约镜像）已覆盖基础设施；本 phase 只在其上扩展。8/8 任务均有 `<automated>` verify 且全绿，Wave 0 无 MISSING 引用。

*Existing infrastructure covers all phase requirements.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| 工具出现在会话工具表（`ctx.tools.schemas()` 全局视图） | CTX-01 / SC1 | 需要一次性 profile 的 cordis 运行时；裸 checkout 里宿主包不可解析，`node --test` 承载不了 | **已实跑 PASS（2026-11-29 07-03）**。重跑序列：`07-SUMMARY.md §现场证据` 五步（`mktemp -d /tmp/dsh-uat-ctx7-X` → headless 建 profile → `dsh plugin add "file:$PWD"` → `--dump-config` → `--patch` 跑 `build/lib/ctx-budget-probe.mjs`）；证据盘 `/tmp/ctx7-evidence/probe.out`（`CTX7 TOOLTABLE` 含 `read_context_budget`、11 条 `CTX7` 行、`ERROR=0/DONE=1`） |
| `compactionRatio` 反映宿主真实配置 | CTX-01 / D-13 | 依赖 `ctx.get('compaction')` 这个运行时服务；无 profile 时该服务不存在 | **已实跑 PASS（2026-11-29）**：`CTX7 RATIO {"host":0.8,"fromTool":0.8}` 现场相等（`probe.out` 与 `07-SUMMARY.md` 逐字一致） |
| 跨会话不串值 | CTX-02 / SC3 | 需要真实的两个 session（D-10 断言语义），单进程纯函数测不出 | **已实跑 PASS（2026-11-29）**：`A4.sessionId≠B1.sessionId`、B1=5%（自算自的窗口）、A3b≡A3 逐字节相等（工具无记忆）——证据同上，单测 ⑩ 永久钉住同会话非递减 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 15s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated by gsd-nyquist-auditor on 2026-11-29（8/8 任务绿，live-4 covered-with-live-evidence，对抗新增 ⑫）；复审 2026-11-29（f3375eb 之后）：0 gaps，全套件 68 / 59 pass / 9 skip / 0 fail，exit 0

## Validation Audit 2026-11-29

| Metric | Count |
|---|---|
| Gaps found | 3 |
| Resolved | 3 |
| Escalated | 0 |

## Validation Audit 2026-11-29

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
