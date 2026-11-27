---
phase: 06-gsd-1-23-0
plan: "04"
subsystem: docs
tags: [verification, verdict, base-01, base-02, per-task-map, threat-ref, d03, d04, d08, self-verified, row-gate]

requires:
  - phase: 06-gsd-1-23-0
    provides: "`06-AUDIT.md` 的 12 子项落位（5 已满足 / 7 缺口）与 `06-SUMMARY.md` 的三档取件 / 全量套件 / SC4 证据"
provides:
  - "`06-VERIFICATION.md`：`BASE-01` / `BASE-02` 各一行逐条判定（均 `satisfied`）+ 4 条 SC 独立判定行 + 四条承保项 + 方法与限制"
  - "`06-VALIDATION.md` 的 `## Per-Task Verification Map` 10 行（= 10 个任务 ID，含 `06-03-03` 与 `06-04-02`），威胁引用全部真实"
  - "行数门的三子句形态（行数 = 10 ∧ `uniq -d` 空 ∧ ID 集合等值）与三份输出：红（回填前）/ 绿（回填后）/ 两份负控（11 行、10 行含重复）"
  - "判定 `6/6`；残余 8 条（4 条承保 + 3 条记录面 + 1 条 backlog 指引）逐条带仓内锚点"
affects: [06-verify-work, 06-complete-milestone]

# 口径：chars/4 over 本计划实际改动的三份文档（`06-VERIFICATION.md` 全文 + `06-VALIDATION.md` 的新增/删除字符
# + 本文件），实测 33,528 字符（`wc -m`，含 `e21d80b` 的修订）⇒ 8,382；不是 harness 的 token 计数。
actuals:
  tokens: 8382
  tasks: 2
  commits: 3

tech-stack:
  added: []
  patterns:
    - "判定行必须能回到树：每条 verdict 配 file:line 或命令输出要点，判定词只取闭集 `satisfied` / `partial` / `not satisfied`"
    - "「亲见」与「记录」分列：字节 / 版本身份 / 映射锚点本趟亲跑；三次构建 / 全量套件 / 重装动作如实标为记录面"
    - "per-task 映射门是三子句（行数 = 10、`sort | uniq -d` 空、ID 集合等值）—— 只查 `sort -u` 的计数门会让「10 行里有一条重复」空心通过"

key-files:
  created:
    - .planning/phases/06-gsd-1-23-0/06-VERIFICATION.md
    - .planning/phases/06-gsd-1-23-0/06-04-SUMMARY.md
  modified:
    - .planning/phases/06-gsd-1-23-0/06-VALIDATION.md

key-decisions:
  - "SC3 的「全量测试（52+）全绿」按注册数读（58 ≥ 52 且 0 fail，与 `06-VALIDATION.md` 第 35 行的「本地 50 pass / 8 skip 为正常形态」一致），并把「按 pass 数读则为 50」与 8 条 skip 一并写进 residual，不隐去反事实"
  - "身份披露写 `self-verified`（判定计划的执行者与判定者是同一 agent）；D-03 要防的「波 1–3 执行者自证」这条轴仍成立（事实册与证据册由另两个 agent 产出）"
  - "`06-VALIDATION.md` 的 `status`（draft）/ `nyquist_compliant`（false）/ `wave_0_complete`（false）与 sign-off 的 Approval 行（pending）一律不动 —— 生命周期归 `/gsd-validate-phase`，执行期自封等于给自己发合格证"
  - "发现 `06-SUMMARY.md` 第 166 行对 `canBuild` 的机制说过头（还有 registry 兜底），按 D-04 只记清、不回改证据册"

requirements-completed: [BASE-01, BASE-02]

duration: 14 min
completed: 2026-11-27
status: complete
plan_head_before: 82fff4ab7b12add18745e1164f72776796fde8fa
plan_head_after: e21d80bf56c790ef637adada777c55c54ee04ef2
---

# Phase 06 Plan 04: 干净判定与 per-task 映射回填 Summary

**`BASE-01` / `BASE-02` 各写下可复核的逐条判定（`6/6`），`06-VALIDATION.md` 的 per-task 映射回填成恰 10 行 = 10 个任务 ID；四条「像缺口但不是」逐条承保，生命周期字段与 sign-off 原样留给 `/gsd-validate-phase`。**

## Performance

- **Duration:** 14 min（`2026-11-27T16:40:xxZ` → `2026-11-27T16:54:xxZ`）
- **Tasks:** 2/2
- **Files:** 3（1 新增判定文件 + 1 回填 + 1 本摘要）
- **Commits:** 3 个任务提交（`53d6e6d`、`43f366b`、`e21d80b`）+ 1 个元数据提交（与本草同提交）

## Accomplishments

- **`06-VERIFICATION.md` 落盘：`score: 6/6`（2 条需求 + 4 条 ROADMAP SC）。** `BASE-01` 的 a–g 与 `BASE-02` 的 a–e 共 12 个子项逐条给落点；4 条 SC 各有独立判定行（不是「整体 satisfied」一句话）；`compile-time` 面与 `byte` 面分开写。
- **四条承保项在案（每条一句「为什么不是缺口」+ 仓内锚点）：** ③ `GSD_PACKAGE_DIR`（`build.mjs:278-304`，D-02）/ ①④ 无自动化用例（`tests/docs-consistency.test.mjs:505-528` 的 ⑯ 双计数）/ NOTICES↔registry 无自动化（`build.mjs:241-261` 的双哈希门）/ D-07 无机器守卫（`06-VALIDATION.md:66` 的人工复核行）。外加 backlog 指引（`06-SUMMARY.md:331-347`，D-04）。
- **本趟亲见的判定锚点（不是转述）：** `node build/lib/check-pins.mjs --offline` → `pins: all consistent (line dsh022)` exit 0；两个静态套件 `25 / 25 pass / 0 fail / 0 skip`；`ls skills/gsd-*/SKILL.md` = `72` 且逐文件 adapter 计数 `sort -u` = `1`；`.build-cache` tarball 实测 `6,255,609 B` + SHA-1 `f86a165d…` + SHA-512(base64) 与 `THIRD-PARTY-NOTICES.md:8` 逐字节相等；canonical registry `npm view` 返回同两值；gsdtest 快照 `VERSION` = `1.23.0`、`runtime-identity` = `{"packageName":"@opengsd/gsd-core","version":"1.23.0"}`、`row-probe` 两行 load（exit 0）。
- **记录面逐条标注，不冒充观测：** 三次 `node build.mjs`、全量 `58 / 50 / 0 / 8`、`dsh plugin add --force` 重装动作、④ 窗口的缓存移走/归位，均写成「只来自记录」并指向 `06-SUMMARY.md` 的节号与采集时 HEAD。
- **`06-VALIDATION.md` 回填成 10 行**（`06-01-01/02`、`06-02-01/02/03`、`06-03-01/02/03`、`06-04-01/02`）：逐行**改写**规划期样例行而不是再复制一行；`Threat Ref` 全部引用对应计划 `<threat_model>` 的真实 ID（`T-06-01/02/04/05/06/08/09/10/11/12`）；`File Exists` 全 `✅`；`Status` 全 `✅ green`（与判定文件同源）。另：Wave 0 第二条勾选（先 `grep` 确认 `06-SUMMARY.md:125` 的 ③ 不计缺口），Manual-Only 两行各补一列「证据指针」。
- **行数门非空心（三份输出）：** 回填前 `per-task-rows=1 dupes=[]` → exit 1（红）；回填后 `per-task-rows=10 dupes=[] map-ids=<10 个 ID>` → PASS；负控两份：11 行（样例行 + 改写版）→ `FAIL: per-task rows=11, want 10`，10 行含重复 → `FAIL: duplicated per-task row(s): 06-01-01`。负控跑在 `/tmp` 副本上，真文件未动。
- **零 tracked 源改动：** `git status --porcelain -- README.md tests build build.mjs package.json THIRD-PARTY-NOTICES.md CHANGELOG.md BUILD.md .github/workflows` 为空；本 phase 的全部 tracked diff 仍是 `.github/workflows/compat-matrix.yml` + `BUILD.md` 两处（wave 2 的 D-07 落地）。

## Task Commits

Each task was committed atomically:

1. **Task 1: 干净判定——逐条 ID 写 `06-VERIFICATION.md`** — `53d6e6d`（docs）
2. **Task 2: 回填 `06-VALIDATION.md` 的 per-task 映射（生命周期字段不动）** — `43f366b`（docs）
3. **Task 1 修订：`06-VERIFICATION.md` 的 `status` 归一为引擎闭集 `passed`** — `e21d80b`（fix；见 Deviations 2）

**Plan metadata:** 与本草同提交（`docs(06-04): complete 干净判定与映射回填 plan`，含 `STATE.md` / `ROADMAP.md` 与本文件）

## Files Created/Modified

- `.planning/phases/06-gsd-1-23-0/06-VERIFICATION.md` — **新增**（133 行）：frontmatter（`status: passed`（引擎闭集）/ `score: 6/6` / `residuals` 8 条）+ `## Goal Achievement`（4 条 SC + 4 件工件）+ `## Requirements Coverage`（`BASE-01` / `BASE-02`）+ `## Residual / Accepted Deviations`（8 条）+ `## Verification Method & Limits`（亲见 / 记录 / 身份）
- `.planning/phases/06-gsd-1-23-0/06-VALIDATION.md` — **回填**（16 insertions / 7 deletions）：per-task 表 10 行；Wave 0 第二条 `[x]`；Manual-Only 两行的证据指针列。**frontmatter 与 sign-off 零改动**
- `.planning/phases/06-gsd-1-23-0/06-04-SUMMARY.md` — 本草

## Decisions Made

1. **SC3 的「52+」读法显式化。** `ROADMAP.md:68` 写「全量测试（52+）全绿」。本判定按**注册数**读（58 ≥ 52 且 `fail 0`），理由写进行内与 residual：`06-VALIDATION.md:35` 把「本地 50 pass / 8 skip」定为本仓正常形态，而 8 条 skip 中 7 条是缺凭据的 `uat-harness`、1 条是缺宿主包的 `plugin-boot`，与 `BASE-01/02` 判据面无交集。**反事实一并写在同处**：若按 pass 数读，则本地 50 < 52，该行应为 `partial`。选择按注册数读而不隐去另一种读法，是为了让第三人对账时看得见分歧点。
2. **身份披露取 `self-verified` 而不是 `fresh context`。** 本 agent 既执行这份判定计划、又落这份判定，不是两个互不知情的 agent。D-03 要防的「执行者自证」在「波 1–3 执行者 ↔ 判定者」这条轴仍成立（事实册出自波 1、证据册出自波 2/3），但按计划门 3c 必须如实标 `self-verified` 并声明降级面（见 `06-VERIFICATION.md` §Verification Method & Limits ③）。
3. **生命周期字段不自封。** `status: draft` / `nyquist_compliant: false` / `wave_0_complete: false` / `**Approval:** pending` 与六个 sign-off 复选框原样保留 —— 它们的翻转属 `/gsd-validate-phase` 的独立复核；本 phase 恰恰是「谁判谁」的样板，执行期自封会把那份复核架空。
4. **发现记录面瑕疵只记不修（D-04）。** `06-SUMMARY.md:166` 称 `canBuild`「只看这个文件是否存在」，实测 `tests/build-smoke.test.mjs:43-51` 还有 registry 兜底（`npm view`）⇒ 缓存缺失但网络在时 `build-smoke` 会走 ④ 档而不是 skip。该句不影响实测五数（缓存当时在位、`skip=8`），故进 residual 第 7 条，不回改证据册。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - 内部矛盾] 回填后 `## Per-Task Verification Map` 的表头说明变成假话**
- **Found during:** Task 2（回填 per-task 映射）
- **Issue:** 原 blockquote 写「计划尚未生成；`gsd-planner` 落盘后由 `/gsd-validate-phase` 或执行期回填。下方为首行形态样例。」回填 10 行后，这句对**本表**的描述立刻失真（表里已不是「首行样例」），会误导下一个读者/verifier 以为表未回填。
- **Fix:** 只改写这一段 blockquote 为「执行期回填（06-04 Task 2）…10 行 = 10 个任务…生命周期归 `/gsd-validate-phase`，执行期不翻转」；表体与其余各节一字未动。
- **Files modified:** `.planning/phases/06-gsd-1-23-0/06-VALIDATION.md`（同一 hunk，见 `43f366b`）
- **Verification:** 三子句行数门 PASS（`rows=10 dupes=[]`）；生命周期门 PASS；`git diff` 复核改动仅落在该节与两处指定位置
- **Committed in:** `43f366b`

---

**2. [Rule 3 - Blocking] `status` 的判定词闭集与引擎的机器状态闭集不兼容**
- **Found during:** 收尾（`roadmap.update-plan-progress 06`）
- **Issue:** 计划要求 `06-VERIFICATION.md` 的 frontmatter `status` 取 `satisfied` / `partial` / `not satisfied`；但 gsd-tools 自 ADR-5057 Phase 4 起把该字段锁进闭集 `passed | gaps_found | human_needed`，越界即硬错。实测 `gsd-tools query roadmap.update-plan-progress 06` → `Error: Verification report … has status "satisfied", which is outside the closed set`（rc=1）⇒ ROADMAP 的 plan-progress 更新这一条成功判据被挡住，`phase complete` 的定义也是 `status === passed`。
- **Fix:** 机器字段归一为 `status: passed`（6/6 全 `satisfied` ⇒ `passed`，语义等价），**判定词层一字不改**：两张判定表仍用 `satisfied`，四道门仍按闭集统计；文件内加两处注释说明两层对应关系。重跑 `roadmap.update-plan-progress 06` → `{"updated":true,"plan_count":4,"summary_count":4}`。
- **Files modified:** `.planning/phases/06-gsd-1-23-0/06-VERIFICATION.md`
- **Verification:** Task 1 的三道门重跑全绿（`BASE-01 rows=1` / `BASE-02 rows=1` / `roadmap-sc-rows=4` / `placeholder-tokens=0`）；`roadmap.update-plan-progress` 由 rc=1 变 rc=0
- **Committed in:** `e21d80b`

---

**Total deviations:** 2 auto-fixed（1 内部矛盾 + 1 阻塞）。**Impact:** 无判据影响——第 1 条改的是同一节内的过期说明（表体与行数不变），第 2 条把机器字段换成引擎认得的等价词（判定词、评分、残余全部不变）。两条都是「不改就会自相矛盾或流程走不动」，不是为了让判定好看。

## 交接口径差异（orchestrator 侧待裁，不是本计划的偏离）

orchestrator 的 `<success_criteria>` 写「`status` / `nyquist_compliant` frontmatter updated to reflect the completed state, and the checklist item `nyquist_compliant: true` set only if the evidence actually supports it」。**本计划没有照此翻转**，因为 `06-04-PLAN.md` 的 Task 2 禁令与门 4b 明确要求三者原样（`MUST NOT 为了让判定好看而回填`；`FAIL: nyquist_compliant was self-certified`），且 `06-CONTEXT.md` 把生命周期归 `/gsd-validate-phase`。

- **本计划的处置：** 服从计划（即不翻转），并把该差异显式提交给 orchestrator。
- **为什么不两边讨好：** 翻转会让 Task 2 的门 4b 当场变红（`status was flipped` / `nyquist_compliant was self-certified` / `wave_0_complete was self-certified`），等于用「好看」换掉「可复核」。
- **若 orchestrator 判定应翻转：** 需要 `/gsd-validate-phase` 走一遍（它才是 §6 的翻转者），或在计划层面移除禁令与门 4b；执行期不做单边例外。
- **另一个 `status` 字段不在此列：** `06-VERIFICATION.md` 的 frontmatter `status` **已**归一为引擎闭集 `passed`（见 Deviations 2，否则 `roadmap.update-plan-progress` 与 `phase complete` 都会硬错）。两处 `status` 是两个不同的字段、两个不同的归属：判定报告的机器状态归引擎，validation 契约的生命周期归 `/gsd-validate-phase`。

## Issues Encountered

- **`timeout` 命令在 macOS 上不存在**（`bash: timeout: command not found`）：首次想给 `npm view` 加超时保护时踩到；改为直接跑（只读网络命令，实测秒回），未影响判定。
- **一次负控写错后重做：** 第一次做「11 行」负控时用 `>>` 追加行，而 `06-VALIDATION.md` 末尾无换行 ⇒ 追加内容与 `**Approval:** pending` 合并成一行，门算出 `rows=10`（假通过）。改为 `{ cat 文件; printf '\n'; grep 行; }` 重建副本后，门正确报 `per-task-rows=11`。**这次失败只发生在 /tmp 副本上**，真文件自始至终 10 行；记在此处是因为它恰好演示了「负控本身也要被验证」。
- **`STATE.md` 的一处过期散文已随手修正：** `state.update-progress` 把 `completed_plans` 推到 4 后，正文 `Progress:` 行仍写「plans 3/4」——这是本次更新**自己制造**的失同步（不是 backlog ⑤ 记的那些既有矛盾），故只改这一句为「plans 4/4，判定 6/6 + 映射 10 行」。backlog ⑤ 的其余既有时序矛盾仍未动（D-04）。

## User Setup Required

None - 本计划只写 `.planning/` 下三份文档，无外部服务或环境变量。

## Next Phase Readiness

- **Phase 6 的 4 个计划全部完成**（`06-01` / `06-02` / `06-03` / `06-04`），逐条判定 `6/6` 已落盘，per-task 映射 10 行已回填。
- **留给 orchestrator 的两件事：** ① `REQUIREMENTS.md` 的 `BASE-01` / `BASE-02` 复选框未勾（本计划**刻意不动**——`phase.complete` 那一步归 orchestrator）；② 上面的「交接口径差异」需拍板。
- **留给 `/gsd-validate-phase` 的：** `06-VALIDATION.md` 的 `status` / `nyquist_compliant` / `wave_0_complete` / sign-off 六项。
- **留给 Phase 9 的：** 3091 验证实例的运行期状态（重装前已启动，内存里仍是旧插件；`06-SUMMARY.md:294-296` 与本摘要都没有起停它）。
- **残余 8 条不是 blocker：** 4 条承保项（D-02/D-04 锁定）+ 3 条记录面（含 8 条 skip 的零证据身份）+ 1 条 backlog 指引；逐条见 `06-VERIFICATION.md` 的 `## Residual / Accepted Deviations`。

---
*Phase: 06-gsd-1-23-0*
*Completed: 2026-11-27*

## Self-Check: PASSED

- **三份工件在盘：** `06-VERIFICATION.md` / `06-VALIDATION.md` / `06-04-SUMMARY.md` 逐条 `[ -f ]` → `FOUND`。
- **三个提交可达：** `53d6e6d` / `43f366b` / `e21d80b` 逐条 `git merge-base --is-ancestor` → `FOUND`。
- **判定门：** 形状（六节 + `BASE-01 rows=1` / `BASE-02 rows=1`）、内容（`roadmap-sc-rows=4` / 四条承保锚点齐 / `placeholder-tokens=0`）、身份（`self-verified` 在场）—— 三条全绿，改 `status` 后重跑仍全绿。
- **映射门：** 行数 10 ∧ `uniq -d` 空 ∧ ID 集合等值 三子句同立；生命周期门（`status: draft` / `nyquist_compliant: false` / `wave_0_complete: false` / `Approval: pending`）原样；森林门（`git status --porcelain -- . ':!.planning'`）空。两份负控（11 行 / 10 行含重复）各自红在预期消息上。
- **ROADMAP：** `roadmap.update-plan-progress 06` → `{"updated":true,"plan_count":4,"summary_count":4}`，`06-04` 复选框已勾。