---
phase: 08-skill
plan: "02"
subsystem: docs
tags: [context-budget, two-layer-division, docs-consistency, static-anchor, ratio-space-estimate, CTX-05]

# Dependency graph
requires:
  - phase: 08-01
    provides: build.mjs 注入文案最终形态、⑱ 第 17 条注册、BUILD.md:16 = 69 中间态（本 plan 推终态 70）
  - phase: 07-context-budget-tool
    provides: read_context_budget 工具本体与 compactionRatio 运行时读取（本 plan 只改 README 两行与锚，不改语义）
provides:
  - README zh:68 / en:175 双语双层分工行最终形态（D-08 ratio 空间限定 + D-09 公式/65536 + D-10 42% 例证 + 复核纪律句 + D-03 镜像）
  - tests/docs-consistency.test.mjs ⑰ 第 18 条注册（恒可跑、永不 skip、CI 等价）+ 文件头⑰⑱覆盖句
  - BUILD.md:16 活体计数终态 70（预期/本地/CI/live 四处同提交）
affects: [08-03, Phase 9 VER-02]

# Actuals (#2632) — pairs with the plan's `estimate` to calibrate future estimates.
actuals:
  tokens: 364
  tasks: 2
  commits: 2
  plan_head_before: 0dc15cb198a8b9f6d0f20a91a9b8c47068b29cf3
  plan_head_after: e3b54f97ec20074cdb8348c178d5ba79a14320f4

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "docs-consistency 静态锚 = 短词 + 半切片断言（⑰ 双半 includes + 语言判别，⑭ 风格的直接延伸）"
    - "BUILD.md:16 活体计数与 test( 增量同提交、一行四处改齐（Phase 7 D-11 / Pitfall 3）"

key-files:
  created: []
  modified: [README.md, tests/docs-consistency.test.mjs, BUILD.md]

key-decisions:
  - "§C verbatim 行缺 compactionRatio 锚而本 plan 自己的 Task-1 行级 grep 门要求它在场（Rule 1，与 08-01 notice 行同类内部矛盾）：保留 §C 全部词，仅在 defaults 括号内补「compactionRatio 默认 0.8 / compactionRatio defaults to 0.8」——0.8 与 README JSON 示例、CTX-05 compaction-basic .8、Phase 7 实测 RATIO host 0.8 三处一致"
  - "BUILD.md:16 走预测→实测→回填：先落预测终态 70 形态，全量实测 tests 70 / pass 61 / skip 9 / fail 0 与预测一致无需回填（CI 63 pass / 7 skip 为本地+2 算术延续，保留预测型字样）"
  - "CTX-05 经 ready-ids 门（#2388）：08-03 只声明 CTX-06、CTX-05 仅本 plan 声明 → mark-complete"

patterns-established:
  - "行级 grep 门与 verbatim 表矛盾的化解范式：保留 verbatim 全部词、作最小锚补入（08-01 词序置换 → 08-02 defaults 括号补键），Rule 1 记录"

requirements-completed: [CTX-05]

# Coverage metadata (#1602) — one entry per shipped deliverable.
coverage:
  - id: D1
    description: "README zh:68 / en:175 双语双层分工行收口（撤「才做/only」暗示、ratio 空间估算只作参考限定、floor 公式 + headroomTokens 65536、42% 例证 + 宿主升级复核句、D-03 镜像告知用户开新会话）"
    requirement: "CTX-05"
    verification:
      - kind: unit
        ref: "tests/docs-consistency.test.mjs#⑰ README 双语双层分工锚"
        status: pass
      - kind: unit
        ref: "grep 电池：zh 7 + en 7 短锚逐行命中 README.md:68/:175（bilingual two-layer rows: PASS）"
        status: pass
    human_judgment: false
  - id: D2
    description: "⑰ 第 18 条注册 + 文件头⑰⑱覆盖句 + BUILD.md:16 活体计数 69→70 同提交（⑯ 动态扫描闭合），全量套件实测闭合"
    requirement: "CTX-05"
    verification:
      - kind: unit
        ref: "tests/docs-consistency.test.mjs#⑯ BUILD.md 的活体套件计数自校验（注册 18 = 预期 70 - 其余套件 52）"
        status: pass
      - kind: integration
        ref: "node --test --test-concurrency=1 tests/*.test.mjs（tests 70 / pass 61 / skip 9 / fail 0）"
        status: pass
      - kind: integration
        ref: "node build.mjs（stdout: gates: all passed (A/B/C)；context-budget checkpoints in 3 skills）"
        status: pass
    human_judgment: false
  - id: D3
    description: "CTX-05 行为级判据：双层分工在真实会话里的行为验证 + 42% 例证的语义时效（随宿主 headroom/ratio 漂移）"
    requirement: "CTX-05"
    verification: []
    human_judgment: true
    rationale: "specless probe —— Phase 8 只承保静态锚（⑰）+ plugin-boot ③ 复跑（OUTPUT_SCHEMA 编译含 compactionRatio 字段）；真会话行为验证留给 Phase 9 VER-02（D-11 锁定），42% 时效只有 D-10 人工复核纪律可保（T-8-03 缓解面）。"

# Metrics
duration: 4min
completed: 2026-11-29
status: complete
---

# Phase 8 Plan 2: README 双语双层分工收口与 ⑰ 双语文档锚 Summary

**README zh:68/en:175 双层分工行 D-08/D-10 限定收口（ratio 空间估算只作参考 + floor 公式 + 42% 例证 + 复核纪律句 + D-03 镜像）；⑰ 双语锚注册为第 18 条恒可跑防线；BUILD.md:16 活体计数 69→70 同提交；全量套件 70/61/9/0 实测闭合**

## Performance

- **Duration:** 4 min
- **Started:** 2026-11-29T18:09:45Z
- **Completed:** 2026-11-29T18:13:48Z
- **Tasks:** 2/2
- **Files modified:** 3

## Accomplishments

- D-08：zh/en 两行撤「~80% 才做 / only compacts」对真实压缩点的暗示，补「ratio 空间估算、偏乐观、只作参考 / a ratio-space estimate, optimistic and reference-only」限定
- D-09/D-10：写入 `floor(min(contextWindow*ratio, contextWindow - reservedOutput - headroomTokens))` 公式、`headroomTokens` 默认 65536、128k（131072 tokens）窗口实约 42% 例证与「宿主升级后请复核 / re-check after every host upgrade」纪律句
- D-03 镜像：zh 行「≥65% 落盘并告知用户换会话」、en 行「≥65% persist state and tell the user to open a fresh session」
- ⑰ 双语锚注册为 docs-consistency 第 18 条：双半 42%/65536/双层分工|Two layers + zh 只作参考 / en reference-only / compactionRatio 短锚断言，恒可跑、永不 skip、CI 等价（D-06）
- 计数与链路全闭合：docs-consistency 顶层注册 18；npm test 实测 tests 70 / pass 61 / skip 9 / fail 0；`node build.mjs` gates: all passed (A/B/C)；BUILD.md:16 四处（预期 70 / 本地 61 pass、9 skip / CI 63 pass、7 skip（预测型）/ 70/70）同一 commit（⑯ 动态扫描绿）

## Task Commits

1. **Task 1: README zh:68/en:175 双层分工行收口（D-08/D-10 + D-03 镜像）** - `8e10bcb` (feat)
2. **Task 2: ⑰ 第 18 条注册 + 文件头⑰⑱句 + BUILD.md:16 → 70 同提交** - `e3b54f9` (feat)

**Plan metadata:** `__FINAL__` (docs)

## Files Created/Modified

- `README.md` - zh:68 与 en:175 各一行改写（其余行零改动；git diff 仅 2 insertions / 2 deletions）
- `tests/docs-consistency.test.mjs` - ⑰ 注册（第 18 条，⑱ 之后追加，⑭ 风格双半断言）+ 文件头⑰⑱覆盖清单一句话（纯注释）
- `BUILD.md` - :16 单行四处改齐（预期 70 / 本地 61 pass、9 skip / CI 63 pass、7 skip（预测型）/ 70/70）；:201 一带全程未碰

## Decisions Made

1. §C verbatim 行缺 `compactionRatio` 锚而本 plan 自己的 Task-1 行级 grep 门要求它在场（与 08-01 notice 行同类矛盾）：保留 §C 全部词，仅在 defaults 括号内补「`compactionRatio` 默认 0.8 / defaults to 0.8」，锚补值与 README JSON 示例、CTX-05 `compaction-basic` `.8`、Phase 7 实测 RATIO host 0.8 三处一致。
2. BUILD.md:16 走预测→实测→回填：先落预测终态 70 形态，全量实测与预测一致（tests 70 / pass 61 / skip 9 / fail 0），无需回填；CI 63 pass / 7 skip 为本地+2 算术延续。
3. CTX-05 经 ready-ids 门：#2388 扫描确认 08-03 只声明 CTX-06，CTX-05 仅本 plan 声明 → mark-complete。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] §C verbatim 行与 Task-1 行级 grep 门（compactionRatio 锚）不可兼得**

- **Found during:** Task 1（README 双语两行改写）
- **Issue:** 08-RESEARCH §C 的 zh/en 新行均不含子串 `compactionRatio`，而本 plan 的 Task-1 `<verify>` 行级 grep 电池（zh 7 + en 7）与 objective 的五锚清单都要求它在 zh:68 / en:175 场内。verbatim 落地时两门必红（"FAIL: README zh:68 缺 compactionRatio" / en 同）。
- **Fix:** 保留 §C 新行全部词与语序，仅在 defaults 括号内补键：zh「（`compactionRatio` 默认 0.8、`headroomTokens` 默认 65536）」、en「(`compactionRatio` defaults to 0.8, `headroomTokens` defaults to 65536)」——0.8 有 README JSON 示例 / CTX-05 `.8` / Phase 7 实测三处背书，非新发明数字。
- **Files modified:** README.md（:68、:175）
- **Verification:** 行级 grep 电池 14/14 PASS；docs-consistency 17/17；⑰ 双半断言全绿（slice 级 compactionRatio 亦命中）；全部 §C 词在场、旧措辞零残留。
- **Committed in:** 8e10bcb（Task 1 commit）

---

**Total deviations:** 1 auto-fixed (Rule 1)
**Impact on plan:** 双语行比 §C 字面多 6/9 字符的键名补入，D-08/D-10/D-03 语义零丢失、无旧措辞残留；无 scope creep。

## Flagged Assumptions（specless probe，surfaced 不是 resolution）

- **FLAGGED ASSUMPTION（CTX-05，unclassified/unresolved）**：Phase 8 内「双层分工成文 + compactionRatio 可读」由 ⑰ 静态锚 + 既有 plugin-boot ③（OUTPUT_SCHEMA 编译含 compactionRatio 字段，Phase 7 已绿只复跑）承保；双层分工在真实会话里的行为级验证留给 Phase 9 VER-02。
- **backstop（数值时效）**：README 双语 42% 例证对应宿主 0.2.2-rc.5 的 Phase 7 实测推导（ratio 0.8 + headroomTokens 65536），宿主升级后需与 check-pins 同步复核——该复核纪律句已写入 README 双语（D-10，其时效性 machine 不可断）。

## Issues Encountered

None beyond the documented deviation (1).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Ready for 08-03：一次性 profile 三层证据（build → 安装 → SKILL.md grep → 探针重放 → `08-SUMMARY.md` 落册 → 清理），依赖本 plan 与 08-01 的最终文案。
- CTX-05 已 mark-complete（ready-ids 门确认 08-03 只声明 CTX-06）；CTX-06 待 08-03 落地后由后续 plan 收口。

## Self-Check: PASSED

- `[ -f README.md ] && [ -f tests/docs-consistency.test.mjs ] && [ -f BUILD.md ]` → FOUND（三文件均在）
- `git merge-base --is-ancestor 8e10bcb HEAD` → FOUND；`git merge-base --is-ancestor e3b54f9 HEAD` → FOUND
- 全量验证复跑：npm test tests 70 / pass 61 / skip 9 / fail 0；docs-consistency 顶层注册 18（⑰ 第 18 条）；`node build.mjs` gates: all passed (A/B/C)；evaluation-scope --plan 08-skill-02 已解析（task commits 2 条在位）

---

*Phase: 08-skill*
*Completed: 2026-11-29*
