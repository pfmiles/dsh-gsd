---
phase: 06-gsd-1-23-0
plan: 03
subsystem: docs
tags: [base-01, base-02, full-suite, build-smoke, wr-01, sc4, row-probe, runtime-identity, reinstall, d08, backlog, d04]
requires:
  - phase: 06-gsd-1-23-0
    provides: "`06-AUDIT.md` §B/§E 的指派：`BASE-01-d`（WR-01 负向）与 `BASE-02-e`（全量实数）→ 本计划 Task 1；SC4（重装 + row-probe）→ Task 2；backlog 落账 → Task 3"
  - phase: 06-gsd-1-23-0
    provides: "`06-02` 建好 `06-SUMMARY.md` 骨架（6 列表头 + ①②④ 三条证据行 + `## 缓存归位复核` + `## 非缺口裁决`）并落地 D-07 两处文本"
  - phase: 01-build-mjs
    provides: "取源四档链 `fetchEngine()`、`checkTarballIntegrity`、内嵌 gates A/B/C（真 `GSD_STAGING_ROOT`）"
provides:
  - "全量套件实测五实数：`ℹ tests 58` / `ℹ pass 50` / `ℹ fail 0` / `ℹ skipped 8` / `ℹ duration_ms 7752.812375`（exit 0，串行一次跑）"
  - "`BASE-01-d` 的机器证据：`build-smoke` 第 2 条 WR-01 负向真跑（篡改缓存 → `exit 2` + `checksum mismatch`），不是手写篡改实验"
  - "SC4 双证据：快照 `gsd-core/VERSION` = `1.23.0` + 快照内 `runtime-identity --raw` = `{\"packageName\":\"@opengsd/gsd-core\",\"version\":\"1.23.0\"}`；`row-probe` 两行可加载、exit 0"
  - "`06-SUMMARY.md` 定稿：`## 全量套件` / `## SC4 重装与两行可加载` / `## 既有改动（未认领）` / `## Deferred / backlog` / `## Task Commits` 五节"
  - "D-04 的 backlog 九条（含本轮新点名的 `BUILD.md:179` 022 行 rc.1 遗留）与 D-08 的四提交/五项聚合关系"
affects: [06-04]
tech-stack:
  added: []
  patterns:
    - "全量套件的证据形态是五个实数 + 命令原文 + exit code + 跑的时刻 + 三项前置自检实测值；「全部通过」不是证据"
    - "skip 面本身就是判据：8 = uat-harness 7 + plugin-boot ①；缓存缺失会让 build-smoke 从跑变 skip（8→9、pass 50→49），这种「只差 1」的漂移必须靠 `ℹ skipped` 而不是 `ℹ fail` 发现"
    - "重装顺序不可颠倒：先 `node build.mjs` 再 `add --force`；快照 `VERSION` 的 mtime 落在构建窗口内，是「装进去的是本次产物」的机器证据"
    - "引擎身份取两处（快照文件 + 快照内 CLI），单取一处不能排除「文件在但加载的是别处」"
    - "SC4 是进程外证据：不覆盖 3091 实例内存里的旧插件，重启归 Phase 9"
key-files:
  created:
    - .planning/phases/06-gsd-1-23-0/06-03-SUMMARY.md
  modified:
    - .planning/phases/06-gsd-1-23-0/06-SUMMARY.md
key-decisions:
  # 本块内不放 ASCII 冒号 —— summary-extract 会把第一个 ASCII 冒号当成 summary/rationale 的分隔符
  # （06-02 的收尾提交 ed537fe 已因同一原因清理过一次）。
  - "全量套件只跑一次、带 `--test-concurrency=1` —— `build-smoke` 会原地重建四棵产物树，并发会让别的用例读到半写状态"
  - "WR-01 负向只由全量套件提供证据，不手写篡改实验（手跑会额外写 `.build-cache/`，与缓存完整性冲突）"
  - "重建 → 重装 → 取值的顺序硬约束 —— pnpm 的 file 协议是打包冻结快照，跳过构建装进去的就是旧字节"
  - "行号一律按 `06-AUDIT.md` 的实测值写 —— `CHANGELOG.md` 第 29 行（`06-PATTERNS.md` F-07 记作 36）、`BUILD.md` 的 022 行在第 179 行（波 3 交接记 178）"
  - "本计划不认领既有改动（D-08）—— 四个具名提交只做清单与聚合说明，注入面语义归 Phase 8"
requirements-completed: [BASE-01, BASE-02]
actuals:
  tokens: 7704        # chars/4 over 本计划实际改动的两份文档：实测 30,819 字符（`wc -m`），测量点 9a140f3..e0bcccb
  tasks: 3
  commits: 3          # 三个任务提交（plan_head_before..plan_head_after 实测 = 3）；其后的元数据提交不计入本字段
plan_head_before: 9a140f3bf700afa64e0619a270abc8dc9e41c0f6
plan_head_after: e0bcccbbbe12531eeab3509743650a797d89775c
coverage:
  - id: D1
    description: "全量套件一次实跑：58 注册 / 50 pass / 0 fail / 8 skip，含 build-smoke 的真实构建与 WR-01 负向"
    requirement: BASE-02
    verification:
      - kind: integration
        ref: "node --test --test-concurrency=1 tests/*.test.mjs → /tmp/p6-full.log（ℹ tests 58 / pass 50 / fail 0 / skipped 8 / duration_ms 7752.812375，exit 0）"
        status: pass
    human_judgment: false
  - id: D2
    description: "SC4 引擎身份：重装后快照 gsd-core/VERSION = 1.23.0 且快照内 runtime-identity --raw 报 1.23.0"
    requirement: BASE-02
    verification:
      - kind: other
        ref: "cat ~/.dsh/profiles/gsdtest/node_modules/dsh-gsd/gsd-core/VERSION → 1.23.0；node …/gsd-core/bin/gsd-tools.cjs runtime-identity --raw → {\"packageName\":\"@opengsd/gsd-core\",\"version\":\"1.23.0\"}"
        status: pass
    human_judgment: false
  - id: D3
    description: "SC4 两行可加载：row-probe 在 DSH_INSTALL_DIR 指向全局 dsh 时 exit 0，两行 load"
    requirement: BASE-02
    verification:
      - kind: integration
        ref: "DSH_INSTALL_DIR=$(npm root -g)/@deepseek-ai/dsh node build/lib/row-probe.mjs --profile ~/.dsh/profiles/gsdtest --dsh 0.2.2-rc.5 → row gsd: dsh-gsd@1.23.0-1.dsh022 / row gsd-hooks-bridge: @deepseek-ai/dsh-hooks-claude-code@0.2.2-rc.5 / all 2 rows load（exit 0）"
        status: pass
    human_judgment: false
  - id: D4
    description: "`06-SUMMARY.md` 定稿为可复核证据册：既有改动（未认领）+ backlog 九条 + Task Commits，使 06-04 的干净 verifier 可只凭文件复核"
    verification: []
    human_judgment: true
    rationale: "「清单是否让一个不看执行叙述的 verifier 能独立复核」是判断问题：grep 只能证明小节与锚点存在（本轮 6 条 grep 全过），证明不了聚合关系写得清、backlog 理由引用正确。该判断由 06-04 的 verifier 承担（D-03）"
duration: 13 min
completed: 2026-11-27
status: complete
---

# Phase 6 Plan 03: 全量套件 + SC4 重装双证据 + 证据册定稿 Summary

**全量 58 条在真实构建下 0 fail（50 pass / 8 skip，`build-smoke` 两条真跑含 WR-01 fail-closed 负向）；gsdtest 重装后引擎身份（快照文件 + 快照内 CLI）双双 `1.23.0`，`row-probe` 两行可加载且 exit 0；`06-SUMMARY.md` 定稿为九条 backlog + 五项/四提交聚合关系的可复核证据册。**

## Performance

- **Duration:** 13 min（起 `2026-11-27T16:19:13Z` → 收 `2026-11-27T16:32Z` 左右）
- **Started:** 2026-11-27T16:19:13Z
- **Completed:** 2026-11-27T16:32Z
- **Tasks:** 3
- **Files modified:** 2（均在 `.planning/` 内：本文件为新建，`06-SUMMARY.md` 为定稿）

## Accomplishments

- **Task 1（全量套件）**：`node --test --test-concurrency=1 tests/*.test.mjs` → **exit 0**，`/tmp/p6-full.log` 尾部逐字为 `ℹ tests 58` / `ℹ pass 50` / `ℹ fail 0` / `ℹ skipped 8` / `ℹ duration_ms 7752.812375`。跑前三项前置自检实测：缓存 `6,255,609 B` 且 SHA-1 = canonical、`DSH_UAT_LIVE` 未设（`0`）、repo `node_modules/@deepseek-ai/` 为空（`0`）。`build-smoke` 的两条**真跑未 skip**（`✔ 真实构建 → 产物断言（76 树 / identity / 零 ~/.dsh / adapter 72×1 / hooks 桥接守卫） (6278.773709ms)` 与 `✔ WR-01 负向… (49.772667ms)`），依据是 `ℹ skipped 8` 而非 9。
- **WR-01 负向（`BASE-01-d`）**：篡改 `.build-cache` 的 tgz 后构建 fail-closed `exit 2`，断言文案含 `checksum mismatch`（`tests/build-smoke.test.mjs:227` / `:240-241`）；用例 `finally` 复原缓存，跑完复测 SHA-1 仍为 `f86a165…`、无 `.smoke-backup` 残留。
- **Task 2（SC4）**：`node build.mjs` → exit 0，`gates: all passed (A/B/C)` + `build: fetched @opengsd/gsd-core@1.23.0, copied 76 trees, rewrote paths in 295 files, injected notes into 72 skills (72 total)`；`dsh plugin --profile gsdtest add --force "file:$PWD"` → exit 0（`Done in 567ms using pnpm v12.11.2`）；引擎身份两处 = `1.23.0`；`row-probe` exit 0 且收尾行为 `row-probe: all 2 rows load under dsh 0.2.2-rc.5 (host …/dsh-app-boot)`。
- **Task 3（定稿）**：`06-SUMMARY.md` 追加五节（`## 全量套件` / `## SC4 重装与两行可加载` / `## 既有改动（未认领）` / `## Deferred / backlog` / `## Task Commits`），frontmatter 从 `status: draft` 置为 `status: complete`；backlog 九条覆盖 `BUILD.md` 陈旧行、README 三处联动、D-07 无守卫、线号宽度、`STATE.md` 自相矛盾、D-05 兼容表、`BUILD.md:16` 算术、`.gsd-build-tmp` 残留，外加本轮新点名的 `BUILD.md:179` 022 行 rc.1 遗留。

## Task Commits

Each task was committed atomically:

1. **Task 1: 全量套件跑一次（58/50/0/8）+ `## 全量套件`** - `34d1a77` (docs)
2. **Task 2: 重装 gsdtest + SC4 双证据 + `## SC4 重装与两行可加载`** - `3efdee6` (docs)
3. **Task 3: `06-SUMMARY.md` 定稿（未认领 + backlog + Task Commits）+ 本文件** - `docs(06-03): …`（与本文件同提交）

**Plan metadata:** `docs(06-03): complete …`（含 `STATE.md` / `ROADMAP.md`；本文件的 Self-Check 附录与其同批）

> `commits` 的 #3968 口径（**实测，不是叙述**）：`git rev-list --count 9a140f3bf7..e0bcccbbbe` = **3**，即三个任务提交 `34d1a77` → `3efdee6` → `e0bcccb`；`plan_head_before` = `9a140f3`、`plan_head_after` = `e0bcccb`。其后的两次收尾提交（`c363aa6` 元数据，含 `STATE.md` / `ROADMAP.md` 与 Self-Check 附录；以及随后那次 key-decisions 冒号清理的收尾修订）落在 `plan_head_after` 之后，故收尾时 `git rev-list --count 9a140f3..HEAD` = **5** —— 差额 2 是两次收尾提交，不是遗漏的任务提交（与 06-02 的「3 任务 + 2 收尾 = 5」同一口径；`git log --oneline 9a140f3..HEAD` 可逐条复核，此处不写第二次收尾的 hash —— 那会自指）。

## Files Created/Modified

- `.planning/phases/06-gsd-1-23-0/06-SUMMARY.md`（改）— 追加五节 + frontmatter 定稿（`status: complete`），把三档证据骨架升级为证据册
- `.planning/phases/06-gsd-1-23-0/06-03-SUMMARY.md`（新）— 本文件

**本计划对 tracked 源零改动**：`git status --porcelain -- BUILD.md .github/workflows/compat-matrix.yml README.md package.json tests build build.mjs THIRD-PARTY-NOTICES.md CHANGELOG.md` 为空（Task 3 的第三条 `<automated>` 即查这条）；`.build-cache/` 与产物树（`skills/ gsd-core/ hooks/ config/ scripts/`、`.gsd-build-tmp/`）全在 `.gitignore` 内。

## Decisions Made

- **全量只跑一次、必须串行**：`--test-concurrency=1` 不是风格问题 —— `build-smoke` 会原地重建四棵产物树，并发会让别的用例读到半写状态（`docs-consistency` ⑮ 断言的「三处齐备」就是这条约束）。
- **WR-01 只由套件提供证据**：按 `06-AUDIT.md` §E，手写篡改实验会额外写 `.build-cache/`，与「缓存必须保持 canonical」这条硬前提冲突。
- **构建 → 重装 → 取值的顺序不可颠倒**，并用快照 `gsd-core/VERSION` 的 mtime（`16:22:38Z`，落在构建窗口 `16:22:36Z`–`16:22:40Z` 内）作为「装进去的是本次产物」的机器证据。
- **引擎身份取两处**（快照文件 + 快照内 CLI）：单取一处无法排除「文件在但加载的是别处」。
- **SC4 只做进程外取证**：不重启 3091 验证实例（`06-AUDIT.md` §E 明写运行期结论归 Phase 9）。
- **backlog 不修**：`BUILD.md` 九处陈旧/算术问题、README 三处联动、D-07 无守卫、线号宽度、`STATE.md` 矛盾 —— 一律按 `D-04` 进 backlog，本 phase 的 tracked diff 仍只有那两处（Wave 2 的 D-07 落地）。
- **本计划不认领既有改动（D-08）**：`7e9955e` / `c3e3b93` / `1311d51` / `fde93c6` 只做清单与聚合说明（`fde93c6` 一个提交承载三项改动），注入块的 50/65/75 三级与 `read_context_budget` 文案归 Phase 8，本 phase 只断言 72 个 adapter 块、构建 exit 0、gates A/B/C。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug（文档事实）] 计划正文里的两个行号与本机实测不一致，按 `06-AUDIT.md` §C ⑥ 的「以实测为准」纠正**

- **Found during:** Task 3（backlog 落账）与验收自查
- **Issue:** ① `06-03-PLAN.md` 的 Task 3 `<automated>` 要求 `grep -qF 'CHANGELOG.md:36'`，而 `06-AUDIT.md` A19/§C ⑥ 实测 `1.20.1-2.dsh022` 条目在 `CHANGELOG.md:29`（`06-PATTERNS.md` F-07 记的 `:36` 是错的）；② 波 3 交接把 `| **022**（dsh022）|` 行记作 `BUILD.md:178`，本机 `sed -n '179p'` 实测在 `:179`。
- **Fix:** 两处都在 `06-SUMMARY.md` 里写成「实测值 + 交叉引用」：backlog ② 用 `CHANGELOG.md:29` 并注明「`06-PATTERNS.md` F-07 记作 `CHANGELOG.md:36`，本轮实测 `:29` 以实测为准」（故计划的 grep 也能过，且读者拿得到两个值）；backlog ⑨ 用 `BUILD.md:179` 并注明「波 3 交接记 `:178`，本册以实测 `:179` 为准」。判据与结论零变化，只是把「引述的行号」换成「可重跑命令测出来的行号」。
- **Files modified:** `.planning/phases/06-gsd-1-23-0/06-SUMMARY.md`（仅文本）
- **Verification:** `sed -n '179p' BUILD.md` 与 `grep -n '^## \[1.20.1-2.dsh022\]' CHANGELOG.md` 各复测一次；Task 3 的三条 `<automated>` 全过
- **Committed in:** 与 Task 3 的提交同批

---

**Total deviations:** 1 auto-fixed（1 文档事实纠正 / 行号口径）；无新增判据、无源文件改动
**Impact on plan:** 判据面零变化。两个行号在 `06-AUDIT.md` 里已各自记录，本计划只是让证据册与审计口径一致，避免 06-04 的 verifier 读到两个互斥的行号。

## Issues Encountered

- **全量套件的实际耗时远低于预估：** `ℹ duration_ms 7752.812375`（7.75 s），而 `06-VALIDATION.md:27` 估的是 90–150 s。原因是 ② 档缓存命中（无网络取件）且 1.23.0 的 76 棵树体量小（真实构建那一条自身 6.28 s）。**这是实测值，不构成偏差**，但提醒后续 phase 不要用「跑得久」当「跑得全」的代理。
- **`dsh plugin add` 打了一条 pnpm 的审批提示：** `Agent skills awaiting approval: dsh-gsd@file:…` + `Run "pnpm approve" to review them`。它不影响行加载（`row-probe` 两行均 load、exit 0），也不改变 exit code；按 `PROJECT.md:66`「exit code 一律不作判据」，判据取的是 `VERSION` / `runtime-identity` / `row-probe` 三处取值。
- **`uat-harness` 的 7 条与 `plugin-boot` ① 未跑：** 前者要 `DSH_UAT_LIVE=1` 与 `DEEPSEEK_API_KEY`（本 phase 不跑 live），后者要 repo 里有宿主包（本机为空）。这是 `BUILD.md:16` 已写进预期的形态，不是遗漏；本计划在 `## 全量套件` 里逐条列了它们的 skip 理由，明确「skip 不是 pass、不构成本 phase 的证据」。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- `BASE-01` 的六条子项（a/b/c/d/e/f）与 `BASE-02` 的五条（a/b/c/d/e）现在都有机器证据可复核：三档取件的逐档证据行（`06-02`）、全量实数与 WR-01 负向（本计划 Task 1）、SC4 双证据（Task 2）；`BASE-01-g` 由 `06-01` 的 A10/A12/A13 覆盖。
- `06-SUMMARY.md` 已是定稿状态（`status: complete`），五节齐全，`06-04` 的干净 verifier 只需读树 + 本文件即可逐条判定，不必翻会话记录。
- 留给 06-04：逐条 ID 写 `06-VERIFICATION.md`、回填 `06-VALIDATION.md` 的 per-task 映射、并把 `06-VALIDATION.md` 的 `status` 从 `draft` 推进。**本计划不写判定**（`D-03`）。
- 留给 Phase 9：3091 验证实例的重启（本 phase 全部证据都是进程外的）、以及 backlog 九条的处置。

---

*Phase: 06-gsd-1-23-0*
*Completed: 2026-11-27*

## Self-Check: PASSED

- **两份交付物都在盘上：** `[ -f ]` 对 `.planning/phases/06-gsd-1-23-0/06-SUMMARY.md` 与 `06-03-SUMMARY.md` 各返回 `FOUND`；本计划对 tracked 源零改动（`git status --porcelain -- …` 为空）。
- **三个任务提交都在 HEAD 的祖先链上：** `git merge-base --is-ancestor` 对 `34d1a77` / `3efdee6` / `e0bcccb` 各返回 `FOUND`；`git rev-list --count 9a140f3..e0bcccb` = `3`。
- **套件形态可复算：** `/tmp/p6-full.log` 的 `ℹ tests 58` / `ℹ pass 50` / `ℹ fail 0` / `ℹ skipped 8` 逐行 `grep` 命中；`build-smoke` 两条在日志头两行为 `✔`，8 条 `﹣` 的构成与本节表格一致。
- **SC4 三处取值可复跑：** 快照 `gsd-core/VERSION` = `1.23.0`；快照内 `runtime-identity --raw` = `{"packageName":"@opengsd/gsd-core","version":"1.23.0"}`；`row-probe` exit `0` 且收尾行含 `all 2 rows load under dsh 0.2.2-rc.5`。
- **缓存与森林门：** `.build-cache/opengsd-gsd-core-1.23.0.tgz` 的 SHA-1 仍为 `f86a165df902c5c5972d74cf1dabaf32d6e492dd`（WR-01 的篡改件已复原、无 `.smoke-backup` 残留）；`git status --short` 在任务提交后为空。
- **证据册五节齐全：** `grep -E '^## '` 对 `06-SUMMARY.md` 命中 `## 全量套件` / `## SC4 重装与两行可加载` / `## 既有改动（未认领）` / `## Deferred / backlog` / `## Task Commits`，另加 `06-02` 的 `## 三档取件证据` / `## 缓存归位复核` / `## 非缺口裁决`。**三档证据行的单元格内容逐字保留**，只做了两处不影响内容的排版修正：文末补一个换行；把 ④ 行与 ①② 行之间那个空行去掉（否则 ④ 行脱离表头、在渲染时变成一根裸管道，`06-02` 建骨架时是分行写的）。