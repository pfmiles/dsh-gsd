---
phase: 07
review: 07-REVIEW.md
titles: json
findings:
  - id: IN-01
    severity: info
    disposition: open
    title: "BUILD.md:16 换代后的 CI 子句仍是 `62 + 7 = 69 ≠ 68`——计数更新修好了 total 与本地子句，唯独算术残差原样幸存"
  - id: IN-02
    severity: info
    disposition: open
    title: "tests/context-budget.test.mjs:4 注释里的错误码仍是 `ENOTFOUND`，与运行期事实 `ERR_MODULE_NOT_FOUND` 漂移（前次 IN-02 原样仍在）"
  - id: IN-03
    severity: info
    disposition: open
    title: "显式 `source:'both'` 仍是白名单信任路径——修复报告「`source:'both'` ⟺ `projectedTokens` 键在场恒成立」的断言对显式声明不成立"
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "`source:'both'` 的来源判定与 `projectedTokens` 的在场判定谓词不一致——畸形投影值会让工具宣称一个并不存在的来源"
open: 3
total: 4
recorded: 2026-11-29T10:51:41.547Z
---

# Phase 07: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| WR-01 | warning | fixed | 07-REVIEW-FIX.md (not in the current review) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
