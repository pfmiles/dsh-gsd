---
phase: "14"
slug: "bfsb"
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-14"
---

# Phase 14 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | node:test（Node v26.15.0 内建） |
| **Config file** | none — `package.json` `scripts.test` = `node --test --test-concurrency=1 tests/*.test.mjs` |
| **Quick run command** | `node --test tests/version.test.mjs` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | ~5 s（quick）/ ~60 s（full，含 build-smoke 真实构建） |

---

## Sampling Rate

- **After every task commit:** Run `node --test tests/version.test.mjs`（14-01）；`node --test tests/docs-consistency.test.mjs tests/build-docs-rotation.test.mjs`（14-02/14-03）
- **After every plan wave:** Run `npm test`（14-01 收官 + 14-02 收官各一次）
- **Before `/gsd-verify-work`:** Full suite must be green（BUILD.md:16 已按实测数回填）
- **Max feedback latency:** < 10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 14-01-01 | 01 | 1 | VER-01 | T-14-01 / T-14-02 | 双形态文法 + (d) 回正规 + check-pins --offline exit 0 | unit+spawn | `node --test tests/version.test.mjs && node build/lib/check-pins.mjs --offline` | ✅ / ❌ W0 | ⬜ pending |
| 14-01-02 | 01 | 1 | VER-01 | T-14-01 | validateVersion 分轴（新=轴/旧=白名单） | unit | `node --test tests/version.test.mjs` | ❌ W0 | ⬜ pending |
| 14-01-03 | 01 | 1 | VER-02 | T-14-02 / T-14-03 | key 集等值判定（无放行降级） | unit | `node --test tests/version.test.mjs` | ❌ W0 | ⬜ pending |
| 14-01-04 | 01 | 1 | VER-02 | T-14-02 | pins.currentLine 字段/值断言 | unit | `node --test tests/version.test.mjs` | ❌ W0 | ⬜ pending |
| 14-01-05 | 01 | 1 | VER-02 | T-14-03 | (g)-(k)/WR-06 零触碰（diff 门） | static+diff | `bash -c "git diff HEAD~0 -- build/lib/check-pins.mjs"` 结合行数门 | ✅ | ⬜ pending |
| 14-01-06 | 01 | 1 | VER-01/02 | T-14-03 | 注册旋转 + 回填 + 全量绿 | full | `npm test` | ✅ | ⬜ pending |
| 14-02-01 | 02 | 2 | VER-03 | T-14-04 | README/CHANGELOG/BUILD/PROJECT/docs 方案句新口径 | static | `node --test tests/docs-consistency.test.mjs tests/build-docs-rotation.test.mjs` | ✅ | ⬜ pending |
| 14-02-02 | 02 | 2 | VER-03 | T-14-04 | 历史段零改写（git diff 断点门） | static | 14-02-Task2 内嵌 bash 门 | ✅ | ⬜ pending |
| 14-02-03 | 02 | 2 | VER-03 | T-14-04 | PROJECT 状态句/footer + 全量守卫复跑 | static+full | `npm test` | ✅ | ⬜ pending |
| 14-03-01 | 03 | 3 | VER-04 | T-14-05 | playbook §2/§3/§5/§6/附录 改写面逐条在场 | static | 14-03-Task1 行级 grep 门 | ✅ | ⬜ pending |
| 14-03-02 | 03 | 3 | VER-04 | T-14-05 | 终态复跑 + tracked footprint | static+full | `npm test` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `tests/version.test.mjs` ⑤ 白名单机器门（CHANGELOG 头 == LEGACY_RELEASES）——14-01 内落地
- [ ] `tests/version.test.mjs` ⑥ resolveLine 负向矩阵（5 态 doctored pins）——14-01 内落地
- [ ] pins.currentLine 存在/值断言 = 14-01 Task 2 内嵌 node 门（键面精确门）——14-01 内落地

*（无独立新测试文件、无新框架——全部在既有 version.test.mjs 注册体内闭环。）*

---

## Manual-Only Verifications

*All phase behaviors have automated verification.*（发布面属 Phase 15；14-03 plan 内嵌 grep 门为静态自动化，无 manual-only 项。）

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** {pending / approved YYYY-MM-DD}
