---
phase: 06
review: 06-REVIEW.md
titles: json
findings:
  - id: IN-02
    severity: info
    disposition: open
    title: "§⑨ 升级/回滚示例注释与当前发布版本（1.23.0-1.dsh022）的相对方向含混，照抄\"升级\"例会实际降级"
  - id: WR-03
    severity: warning
    disposition: fixed
    title: "⑨ 表 022 行硬编码 `0.2.2-rc.1` 与机器真源（pins.json/package.json = `0.2.2-rc.5`）漂移，且窗口串违反 check-pins 精确门禁"
  - id: WR-04
    severity: warning
    disposition: fixed
    title: "TL;DR 测试预期中 CI 档 pass/skip 相加 ≠ 声明总数（62 + 7 = 69 ≠ 68）"
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "BUILD.md:201 硬编码 4 个轴值版本串，与本行上方 :200 的「禁止多处硬编码」自相矛盾且无 gate 兜底"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "整行改写删掉了「CI 首绿时点归 Phase 3」这句全仓唯一记录，同时新文本新增了对 CI 行为的断言"
  - id: IN-01
    severity: info
    disposition: open
    title: "D-07 的「构建管线回归档」语义只存在于 YAML 注释里，运行时可观测面不区分 gsd 轴两格"
open: 2
total: 6
recorded: 2026-11-29T12:46:20.882Z
---

# Phase 06: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| IN-02 | info | open | - |
| WR-03 | warning | fixed | 06-REVIEW-FIX.md (not in the current review) |
| WR-04 | warning | fixed | 06-REVIEW-FIX.md (not in the current review) |
| WR-01 | warning | fixed | 06-REVIEW-FIX.md (not in the current review) |
| WR-02 | warning | fixed | 06-REVIEW-FIX.md (not in the current review) |
| IN-01 | info | open | - (not in the current review) |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
