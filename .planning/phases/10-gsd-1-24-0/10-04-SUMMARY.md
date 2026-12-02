---
phase: 10-gsd-1-24-0
plan: 04
subsystem: infra
tags: [gsd-core-1.24.0, diff-table, invariants, gates]
requires: [{ phase: 10-gsd-1-24-0, provides: "notices/cache(01) + BUILD.md N=298(02) + 9-file tracked face(03)" }]
provides: ["10-DIFFS.md 差异表", "npm test 77/0 全量回归", "72==72 / context-budget 字节零 diff / read_context_budget L2 现场"]
affects: [11-file-changed, 12-release]
tech-stack: { added: [], patterns: [raw-diff-evidence, mkdtemp-probe, tier-labeling] }
key-files:
  created: [.planning/phases/10-gsd-1-24-0/10-DIFFS.md, .planning/phases/10-gsd-1-24-0/10-04-SUMMARY.md]
  modified: []
key-decisions: []
requirements-completed: [UPG-02, UPG-03, UPG-04]
actuals: { tokens: 55000, tasks: 3, commits: 0 }
plan_head_before: 3c6b9747c9be53b674a6a01f3b4007f7897e7a84
plan_head_after: 3c6b9747c9be53b674a6a01f3b4007f7897e7a84
duration: 20min
completed: 2026-12-03
status: complete
---
# Phase 10 Plan 04: 差异面取证 + 升级不变式 Summary
**全量 77/0 + uat hook ①② 真跑绿 + raw-diff 驱动 10-DIFFS.md + 72==72 / context-budget 字节零 diff / read_context_budget 在 1.24 引擎包 L2 现场可用（dsh-exit 0）。**
## Suite（Task 1）
- npm test: `ℹ tests 77` / pass 68 / `ℹ fail 0` / skipped 9（拆账：plugin-boot ①③ 宿主未装 2 + uat ③-⑨ opt-in 未开 7；skip 如实，不是 pass）
- build-smoke 两用例真跑未 skip；WR-01 负向篡改 fail-closed exit 2
- `DSH_UAT_LIVE=1` uat: tests 7 / `pass 2`（hook ① 三段对照 exit2/0/0 + ② injection HIGH/3 advisory）/ `fail 0` / skipped 5；live skip 逐字：DEEPSEEK_API_KEY 缺 | /tmp/uat-tgz 0 candidates
## Plan defects（gate 层，如实记录）
- T1 gate2：npm-test tee 档案按构造不含 `fetched…`/`gates:` 行（tests/build-smoke.test.mjs:65 stdio:'pipe'）⇒ 两 grep 红；代偿证据 = 10-04-direct-build.out（`…298 files…(72 total)` + `gates: all passed (A/B/C)`，直接构建 stdout，同前三波 tier 形态）
- T3 gate2：references/context-budget.md 两版本均无 50/65/75 字样（上游 30/50/70 档位表）⇒ 该 grep 红为计划错误；50/65/75 守恒由更强实测承保：probe 现场默认 50/65/75、A4@52→notice、BADTHRESHOLDS 回显；repo context-budget.js:26 DEFAULT_THRESHOLDS{50,65,75} 零 M
## 差异表（Task 2 → 10-DIFFS.md 全绿）
- raw diff：研究锁 8 文件全在场 + 超集 2（gsd-cursor-subagent-start/gsd-statusline，DSH 注册面零引用）；gsd-config-reload 不入 diff（R1 复证）；5 钩 ×1.24.0 头、7 钩 payload 双向、3 libs node --check、registry cmp identical、skills Only-in 0 恰 4 目录
- ON_CRASH 判定：可用（消费点 :252 grep 实测 + run.cjs:63 无 env 键逐字 + 宿主级未实测声明）→ tier 静态推断，差异表行已标注
## 不变式 + 探针（Task 3）
- 72==72（skill 文件数 == `^name: gsd-` 行数 == 72）；skills diff 变更恰 {gsd-capture, gsd-execute-phase, gsd-pause-work, gsd-resume-work}
- context-budget.md cmp BYTE-IDENTICAL exit 0（阈值体系零漂移）；tracked 面本波零增量（footprint 门绿）
- L2：一次性 home + 隔离宿主树实装本包 1.24 快照 → `row-probe: all 2 rows load`；CTX7 TOOLTABLE 含 read_context_budget / TOOLSCHEMA name+parameters+outputSchema+hasRender:true+source / DONE==1 / ERROR==0 / dsh-exit=0（writer SIGPIPE 141 为探针设计内早退噪声）
## 委托面（Phase 12 发布前门）
- 点名：全量 npm test / build-smoke / row-probe / plugin-boot / pack-contents / 测试 profile 实装；真实 ~/.dsh 与 3091 本波零触碰；tracked 面恰 9 文件 carry 集（无新增 M/A/D/??）
## Self-Check: PASSED（T1 gates 1/3/4/5 + T2 4/4 + T3 1/3/4 全绿；2 条 gate 缺陷上记，无跨档 claim）
