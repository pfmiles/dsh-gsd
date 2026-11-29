---
phase: 07
review: 07-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "`source:'both'` 的来源判定与 `projectedTokens` 的在场判定谓词不一致——畸形投影值会让工具宣称一个并不存在的来源"
  - id: IN-01
    severity: info
    disposition: open
    title: "`BUILD.md:16` CI 子句 `61 pass / 7 skip` 合计 68 ≠ 67，且该残差的既有记录（07-SUMMARY 计数算术）已滞后一代"
  - id: IN-02
    severity: info
    disposition: open
    title: "`tests/context-budget.test.mjs:4` 注释里的错误码仍是手误的 `ENOTFOUND`，与本仓既定口径 `ERR_MODULE_NOT_FOUND` 漂移"
  - id: IN-03
    severity: info
    disposition: open
    title: "探针把 `CTX7 DONE` 写入 stdout 后立即 `process.exit`——管道缓冲在理论上可被截断，属可检测失败而非静默污染"
open: 3
total: 4
recorded: 2026-11-29T07:29:18.766Z
---

# Phase 07: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | 07-REVIEW-FIX.md |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
