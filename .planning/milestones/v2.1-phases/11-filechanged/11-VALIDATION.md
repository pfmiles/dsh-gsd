---
phase: "11"
slug: "filechanged"
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-03"
validated: "2026-12-03"
---

# Phase 11 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> 依据 11-RESEARCH.md "## Validation Architecture" 与 11-CONTEXT.md 生成。
> 本文件由 gsd-validate-phase（Nyquist，State A audit）于 2026-12-03 回填执行期实际并签署；自主决策记录见同目录 11-AUTO-DECISIONS.md。

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | `node:test`（Node built-in runner），`--test-concurrency=1`，`node:assert/strict` |
| **Config file** | none — `tests/*.test.mjs` glob（package.json scripts） |
| **Quick run command** | `node --test --test-concurrency=1 tests/hooks-config-reload.test.mjs tests/build-smoke.test.mjs tests/docs-consistency.test.mjs tests/build-docs-rotation.test.mjs` |
| **Full suite command** | `npm test`（prepack：`node build.mjs && npm test`） |
| **Estimated runtime** | 快速子套件 10.6s 实测（38 pass，<15s）；全量 12.3s 实测 + real build ~1 min |

---

## Sampling Rate

- **After every task commit:** Run quick run command
- **After every plan wave:** Run full suite（89 → 99 registered：11-02 `tests/hooks-config-reload.test.mjs` 8 用例 + 11-03 docs-consistency ㉒㉓ 2 锚；fail 0 / skip 9 env 维持）
- **Before `/gsd-verify-work`:** Full suite must be green + `node build.mjs` gates A/B/C green
- **Max feedback latency:** < 15s（stdio 子套件）

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 11-01-T1 | 01 | 1 | CFG-01, CFG-02 | T-11-01, T-11-04 | 摘要只摘录 runtime/mode/hooks/workflow/models 五行（readConfigFileBounded 读入）；basename+resolve 双守卫，非目标静默 | unit(stdin e2e) + build gate | `node build.mjs` && `node --test --test-concurrency=1 tests/hooks-config-reload.test.mjs tests/build-smoke.test.mjs` | ✅ | ✅ green |
| 11-01-T2 | 01 | 1 | CFG-02 | —（防漂移） | 注册表 17 command / 5 事件键 / 14 行 / 11 matcher 守恒 + 构建产物字节等值（pre-rm 对抗前置） | integration | `node --test --test-concurrency=1 tests/build-smoke.test.mjs` | ✅ | ✅ green |
| 11-02-T1 | 02 | 2 | CFG-03 | T-11-02, T-11-03 | fail-open 全矩阵：八用例每条首断言 exit 0；ENOENT/坏 JSON 锁定文本；8s 停滞守卫 env 覆盖机证 | unit (stdin) | `node --test --test-concurrency=1 tests/hooks-config-reload.test.mjs` | ✅ | ✅ green |
| 11-02-T2 | 02 | 2 | CFG-04 | T-11-02（防漂移） | BUILD.md:16 同波旋转（89→97）+ ⑯ 活体计数自校验，predict→实跑→backfill | integration | `node --test --test-concurrency=1 tests/docs-consistency.test.mjs tests/build-docs-rotation.test.mjs` | ✅ | ✅ green |
| 11-03-T1 | 03 | 3 | CFG-05 | T-11-05 | README/MIGRATION 双语新口径 + 盲区句如实成文；㉒㉓ per-half 正/负锚同波 | integration (static anchors) | `node --test --test-concurrency=1 tests/docs-consistency.test.mjs` | ✅ | ✅ green |
| 11-03-T2 | 03 | 3 | CFG-04 | T-11-05（防漂移） | BUILD.md:16 二次旋转（97→99）+ build-docs-rotation ⑤ 跨守卫同波旋转 | integration | `node --test --test-concurrency=1 tests/docs-consistency.test.mjs tests/build-docs-rotation.test.mjs` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky。全表审计实跑（2026-12-03）确认：全量 `ℹ tests 99 / pass 90 / fail 0 / skipped 9` exit 0，每条命令对号绿。*

---

## Wave 0 Requirements

- [x] `tests/hooks-config-reload.test.mjs` — new；8 `test(` registrations，skip-if-unbuilt 惯例（uat-harness:876-895 先例）— **审计核验在盘（10138 B，8 注册，8/8 pass）**
- [x] build-smoke — new byte-equality block + recommended 17/14 row-count assertion — **审计核验：⑩ 前置组在场（:15/:66/:255；2/2 pass，含 pre-rm 对抗前置 + 字节等值 + 注册表守恒）**
- [x] docs-consistency — new anchors ㉒（README）/ ㉓（MIGRATION），与 wording 同波落地 — **审计核验：㉒ :781 / ㉓ :814 在场，套件 21→23 注册，23/23 pass**
- [x] `BUILD.md:16` rotation（predict → backfill）— **审计核验：最终态 `预期 99` / `live 环境 99/99` / 本地 `90 pass / 9 skip（2026-12-03 全量实测）`，旧 89/97 双形态零残留（11-02 首旋 89→97、11-03 次旋 97→99 同波落地）**

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| 宿主级 live 会话内 reload 摘要（真实 `tool_input.file_path` 形态 A1 假设） | CFG-01 | 宿主 live hook 触发在一次性 DSH 会话中构造成本高；预留 Phase 12 PUB-02 live probe | 真实 dsh 会话中 `edit .planning/config.json` → 观察「GSD config reloaded」摘要 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 15s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** signed (auto) — 用户已委托全部决策；审计实跑数 = BASELINE（tests 99 / pass 90 / fail 0 / skipped 9；build gates A/B/C；check-pins 一致），2026-12-03。决策记录见 11-AUTO-DECISIONS.md。

## Validation Audit 2026-12-03

| Metric | Count |
|---|---|
| Gaps found | 1 |
| Resolved | 1 |
| Escalated | 0 |
