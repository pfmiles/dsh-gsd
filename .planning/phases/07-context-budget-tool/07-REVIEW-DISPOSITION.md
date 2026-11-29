---
phase: 07
review: 07-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "BUILD.md:16 CI 分拆 \"62 pass / 6 skip\" 按仓内环境门控推导不可复现（预测值偏向乐观一格）"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "BUILD.md:180 行 021 定位格硬编码 `0.2.1-rc.5`，违反本方自身的\"不硬抄第二份\"纪律"
  - id: IN-01
    severity: info
    disposition: open
    title: "BUILD.md:195-196 升级/回滚示例对的版本方向与标签互不达意"
  - id: IN-02
    severity: info
    disposition: open
    title: "tests/context-budget.test.mjs:4 注释里的错误码仍是 `ENOTFOUND`，与运行期事实 `ERR_MODULE_NOT_FOUND` 漂移（前次 IN-02 原样仍在）"
  - id: IN-03
    severity: info
    disposition: open
    title: "显式 `source:'both'` 仍是白名单信任路径——修复报告「`source:'both'` ⟺ `projectedTokens` 键在场恒成立」的断言对显式声明不成立"
open: 3
total: 5
recorded: 2026-11-29T12:23:46.807Z
---

# Phase 07: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | 07-REVIEW-FIX.md |
| WR-02 | warning | fixed | 07-REVIEW-FIX.md |
| IN-01 | info | open | - |
| IN-02 | info | open | - (not in the current review) |
| IN-03 | info | open | - (not in the current review) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
