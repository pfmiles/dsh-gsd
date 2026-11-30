---
phase: 08
review: 08-REVIEW.md
titles: json
findings:
  - id: IN-01
    severity: info
    disposition: open
    title: "README 双语「会早于 / earlier」与 build.mjs critical 行「可能早于」的确定性措辞不一致（carry，unchanged code）"
  - id: IN-03
    severity: info
    disposition: fixed
    title: "⑰ 新算术自洽锁不回读窗口尺寸字面——「128k/131072」双半无锚，窗口口径漂移时锁仍绿"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "⑱ health 三子项锚只覆盖前两子项，第三子项（当前会话读数）无独立锚"
open: 1
total: 3
recorded: 2026-11-30T03:06:36.087Z
---

# Phase 08: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| IN-01 | info | open | - |
| IN-03 | info | fixed | verified closed by dbfdfd5 (window literals anchored) |
| IN-02 | info | fixed | verified closed by 017e357 (review-08b) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
