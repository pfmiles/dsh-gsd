---
phase: 09-real-uat
plan: "02"
subsystem: release
tags: [first-green, npm-publish, deprecate, byte-proof]

# Dependency graph
requires:
  - phase: 09-01
    provides: CHANGELOG dated 首条目 + README 双语 v2.0 状态句 + ROADMAP SC2 七格口径 + VER-03 本地回归门证据 + 发布字节 tgz 双 hash 存档
  - phase: 08.1-bridge-compat-ownership
    provides: 七格 pins.matrix（pins.tested 六值 × gsd 1.23.0 + rc.5 × 1.20.1 回归档）+ hooks 行改指 dsh-gsd/bridge
provides:
  - registry `dist-tags.latest = 1.23.0-1.dsh022`（真发）+ `1.20.1-1.dsh022 deprecated: "superseded by dsh-gsd@1.23.0-1.dsh022"`（同刻 deprecate）
  - BUILD.md CI 实测事实：:16 子句 70 pass / 7 skip（实测值）+ :200 七格首绿 run id 46504710895 / 日期 2026-11-30 回填
  - GHA 七格 first-green 裁决 PASS（run 46504710895, 7/7 success, headSha 1da0b6a）
affects: ["09-03 registry dist.shasum 逐字节核证（正确字节锚 = registry dist.shasum + pub-tgz-refresh.shas）", "09-04 GitHub Release 与里程碑收官（latest/deprecate 事实为其发布叙事前提）"]

# Actuals (#2632) — pairs with the plan's `estimate` (tokens 80000) to calibrate future estimates.
actuals:
  tokens: 3618    # chars/4 over the realized diff (f070600..HEAD: BUILD.md + compat-matrix.yml + 双探针 + bridge-gate.test.mjs)
  tasks: 4
  commits: 2      # MEASURED: git rev-list --count f07060071dca4fc431f445b78ea23a102a4cf0bb..HEAD
  plan_head_before: f07060071dca4fc431f445b78ea23a102a4cf0bb
  plan_head_after: 07f522aefe1b4faef83377952a70bcbe0d5ac94e

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "发布同刻序（D-01/D-02/08.1 D-05）：push → GHA 七格 first-green 硬闸（只认 push 后实测 run）→ 人类 npm login 修 E401 → 发布决策门 → 真发 → 7 分钟传播窗口 poll → 先证 1.23.0-1.dsh022 可读再 deprecate 1.20.1-1.dsh022"
    - "CI 探针两级 boot 候选 + 隔离树共装 spawnable pnpm@9.15.9 + npm_config_ignore_workspace_root_check=true（嵌套 hoisting 缺失的宿主不红）"
    - "字节判据 = content-level 三路（registry-tgz sha1 == dist.shasum ∧ 哨兵归一化 diff 0 ∧ 985/985 同表）；tar 级逐字节门按构造不可达（每构建随机 heredoc 哨兵）"

key-files:
  created:
    - /tmp/gsd09-evidence/push-evidence.txt（head-pushed PASS + prepublish-assert 各行）
    - /tmp/gsd09-evidence/first-green.txt（run 46504710895 conclusion success + first-green-verdict PASS + 红前驱 46500263330 在列）
    - /tmp/gsd09-evidence/publish-evidence.txt（post-publish dist-tags latest 行 + registry-byte-match PASS 三锚）
    - /tmp/gsd09-evidence/deprecate-evidence.txt（deprecated 行逐字 + dist-tags latest 行）
    - /tmp/gsd09-evidence/pub-tgz-3way-forensics.txt（三路取证 + verdict 行）
    - /tmp/gsd09-evidence/pub-tgz-refresh.shas（09-03 字节锚修订：fresh local pack sha1/sha512 两行）
  modified:
    - BUILD.md（:16 CI 子句 70 pass / 7 skip 实测值 + :200 七格首绿 run id/日期回填）
    - .github/workflows/compat-matrix.yml（探针两级 boot 候选 + pnpm 隔离共装三行）
    - build/lib/compat-probe.mjs（宿主求值 boot 候选两级化）
    - build/lib/row-probe.mjs（同一修复面）
    - tests/bridge-gate.test.mjs（矩阵门守卫跟进）

key-decisions:
  - "publish-now：发布决策门按 D-01/D-02 既定裁定通过——发布字节一经 registry 收下即不可变，字节完整性由 dist.shasum 恒可验，不因 tar 级逐字节不可达而转挂起"
  - "accept-content-comparator（人类裁定）：tar 级字节门按构造 FAIL-by-construction（每次构建随机 heredoc 哨兵 GSD_[A-Z_]*_END_<32hex> 落在 gsd-core 生成物 + gsd-quick-batch SKILL 注入面）；PASS 判据改为 registry-tgz sha1 == dist.shasum（daa515f8…）∧ 哨兵归一化 diff 0 ∧ 985/985 文件表同构"

patterns-established:
  - "CI first-green 只认 push 后新矩阵 run（headSha == 已推 SHA 且 createdAt 晚于 push 时刻）；红前驱 run 记录不擦除"
  - "registry 写面 E401/EOTP 一律人类终端执行；npm whoami 只存用户名单行，OTP/令牌零入仓零入 transcript"

requirements-completed: []  # VER-03 与 09-04 共声明（ready-ids shared gate），本 plan 不勾选；REQUIREMENTS.md 零改动

# Metrics
duration: 62min
completed: 2026-12-01
status: complete
---

# Phase 9 Plan 02: push/首绿/发布同刻 Summary

**GHA 七格 first-green 硬闸 7/7 通过（run 46504710895）后 `dsh-gsd@1.23.0-1.dsh022` 真发为 latest，旧版 `1.20.1-1.dsh022` 同刻 deprecate，BUILD.md :16/:200 两处 CI 子句由预测改实测值**

## Performance

- **Duration:** 62 min（plan04-start-epoch 标记 2026-12-01T10:35:37+0800 → 完成 2026-12-01T11:37+08:00；前序 checkpoint 波不在本度量内）
- **Started:** 2026-12-01T10:35:37+0800
- **Completed:** 2026-12-01T11:37+0800
- **Tasks:** 4
- **Files modified:** 5（in-repo）+ 6（/tmp/gsd09-evidence/ 新增证据文件）

## Accomplishments

- push 修复树 `1da0b6a` 至 main 并取得 GHA 七格 first-green：run 46504710895（headSha `1da0b6a`，createdAt 2026-11-30T20:18:38Z 晚于 push 时刻）`conclusion: success`、7 个 job 全 success；红前驱 46500263330 记录未擦除
- BUILD.md :16 CI 子句回填实测 70 pass / 7 skip、:200 回填七格首绿 run id + 日期（`07f522a`，与修复原子推同刻第二提交，均按 D-06 纪律推送远端）
- npm 真发 `dsh-gsd@1.23.0-1.dsh022`（dist-tags.latest 实读 = 1.23.0-1.dsh022；dist.shasum = daa515f8d25b5c5ec12316d767c20a2eba666471）
- 同刻 deprecate `1.20.1-1.dsh022` → `superseded by dsh-gsd@1.23.0-1.dsh022`（先证新版本可读再执行，08.1 D-05 序）
- 字节面以 content-level 三路证明收口：registry-tgz sha1 == dist.shasum ∧ 哨兵归一化 diff 0 ∧ 985/985 文件表同构（tar 级逐字节按构造不可达，人类裁定 accept-content-comparator）

## Task Commits

Each task was committed atomically（registry 外部面零仓内 diff）:

1. **Task 1: push 修复树 + Rule-3 CI auto-fix** - `1da0b6a` (fix(09-02): repair seven-cell CI first-green blockers)
2. **Task 2-4: seven-cell first-green 裁决 + publish/7min poll/deprecate 同刻 + BUILD.md 回填** - `07f522a` (docs(09-02): BUILD.md CI 首绿实测回填)

**Plan head before:** `f070600`（09-01 元数据提交，已种子化 ledger `.git/gsd-plan-head-before-09-02`）
**Plan head after:** `07f522aefe1b4faef83377952a70bcbe0d5ac94e`（已推 main）

## Files Created/Modified

- `BUILD.md` - :16 CI 子句 70 pass / 7 skip 实测值 + :200 七格首绿 run id/日期回填
- `.github/workflows/compat-matrix.yml` - 探针两级 boot 候选 + 隔离树共装 spawnable pnpm@9.15.9
- `build/lib/compat-probe.mjs` - 宿主求值 boot 候选两级化（同一修复面）
- `build/lib/row-probe.mjs` - 同上修复面
- `tests/bridge-gate.test.mjs` - 矩阵门守卫跟进
- `/tmp/gsd09-evidence/{push-evidence,first-green,publish-evidence,deprecate-evidence}.txt` + `pub-tgz-3way-forensics.txt` + `pub-tgz-refresh.shas` - runtime-only 证据（不入 git）

## Decisions Made

- **publish-now**（D-01/D-02 既定裁定沿续）：发布字节恒可经 dist.shasum 验证，不因 tar 级逐字节不可达转挂起
- **accept-content-comparator**（人类裁定）：tar 级字节门按构造不可达（每构建随机 heredoc 哨兵），字节 PASS 改判 content-level 三路

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - CI 红修复] 七格首跑 46500263330 红 → 探针两级 boot 候选 + 隔离树共装 spawnable pnpm**
- **Found during:** Task 1（push 修复树）→ 首跑 GHA 矩阵
- **Issue:** first CI run 46500263330 红：5 个嵌套 hoisting 缺失的 boot 候选格 + 2 个 pnpm 缺失格
- **Fix:** compat-probe/row-probe 改为两级 boot 候选；工作流隔离树共装 spawnable pnpm@9.15.9 + npm_config_ignore_workspace_root_check=true
- **Files modified:** .github/workflows/compat-matrix.yml, build/lib/compat-probe.mjs, build/lib/row-probe.mjs, tests/bridge-gate.test.mjs
- **Verification:** 新 run 46504710895 7/7 success（first-green-verdict: PASS）
- **Committed in:** `1da0b6a`（红前驱 46500263330 记录保留，不擦除）

**2. [Plan gate 冲突] BUILD.md:200 `7/7 success` 字面 vs docs-consistency ⑯ N/N self-pairing**
- **Found during:** Task 4（BUILD.md 回填）
- **Issue:** plan 要求 :200 回填 `7/7 success` 字面，docs-consistency ⑯ 要求 N/N self-pairing 形（7/7 与全行 21/21 冲突）
- **Fix:** 取 in-repo 套件实测真相（21/21）；里程碑事实由 CI JSON + :200 实测句承载
- **Files modified:** BUILD.md
- **Verification:** docs-consistency 套件全绿（npm test fail 0）
- **Committed in:** `07f522a`

**3. [原子提交拆分] 回填落于绿后第二原子提交（双推）**
- **Issue:** BUILD.md 回填在首绿取得之后产生，与修复提交分属两棵原子树
- **Fix:** 按 D-06 纪律两个提交（`1da0b6a` + `07f522a`）均推送远端；D-06 判决针对修复 push 及其新 run（46504710895，headSha 1da0b6a），回填 run 46505635398 只作 review-only 不计绿
- **Committed in:** `07f522a`

**4. [证据快照过期] 09-01 pub-tgz 快照比较器被取代（不删除）**
- **Issue:** 09-01 存档的 pub-tgz.shas（66398c94…）早于 `1da0b6a` 修复，字节锚失效
- **Fix:** 比较器改为 fresh local pack（d9d92516…，久存 /tmp/gsd09-evidence/pub-tgz-refresh.shas）；09-01 工件原样保留；probe/test 文件本就在发布 `files` 白名单之外、非包内容
- **Verification:** 三路取证比对目标全部落于 CI-green 树（HEAD 07f522a）

**5. [字节门裁决] tar 级逐字节 gate FAIL-by-construction → 人类 accept-content-comparator**
- **Issue:** 发布 tgz 与任意重打包 tgz 存在 22-byte 压缩级差异；60/985 文件 diff 全部是每构建随机 heredoc 哨兵 `GSD_[A-Z_]*_END_<32hex>`（gsd-core 生成工作流 + gsd-quick-batch SKILL 注入面）——tar 级逐字节按构造不可达
- **Fix:** 人类裁定 accept-content-comparator；PASS = registry-tgz sha1 == dist.shasum（daa515f8d25b5c5ec12316d767c20a2eba666471）∧ 哨兵归一化 diff 0 ∧ 985/985 文件表同构
- **Verification:** /tmp/gsd09-evidence/pub-tgz-3way-forensics.txt（full detail；发布与 deprecate 依旧照 D-01/D-02 既定序执行）

---

**Total deviations:** 5（Rule-3 自动修复 1 + plan gate 冲突 1 + 原子提交拆分 1 + 证据快照过期 1 + 字节门人类裁决 1）
**Impact on plan:** 全部为发布链正确性/字节证据面所必需，无 scope creep；红 run 与旧快照均如实记录不删除。

## Auth Gates

| 任务 | 门槛 | 处置 | 结果 |
|------|------|------|------|
| Task 2（registry 写面前置） | E401（09-RESEARCH 实测） | checkpoint:human-action | 人类终端 npm login → `npm whoami` = pf_miles1（/tmp/gsd09-evidence/whoami-verified.txt 单行用户名） |
| Task 3（npm publish） | EOTP（registry 拒收 `This operation requires a one-time password`） | checkpoint:human-action | 人类终端完成 publish；回执 latest = 1.23.0-1.dsh022 |
| Task 4（npm deprecate） | EOTP（deprecate OTP 闸） | checkpoint:human-action | 人类终端完成 deprecate；消息含 1.23.0-1.dsh022 |

凭证纪律：OTP/令牌零入仓、零入 transcript、零入证据文件；证据只存用户名单行与 registry 回执行。

## Evidence

| 文件 | 判据（grep 标记行） | 样例行 |
|------|---------------------|--------|
| /tmp/gsd09-evidence/publish-evidence.txt | `post-publish dist-tags` 行含 `latest: '1.23.0-1.dsh022'` | `post-publish dist-tags (npm view dsh-gsd dist-tags --registry=https://registry.npmjs.org/): latest: '1.23.0-1.dsh022'` |
| /tmp/gsd09-evidence/deprecate-evidence.txt | deprecated 行逐字含 `1.23.0-1.dsh022` | `superseded by dsh-gsd@1.23.0-1.dsh022` |
| /tmp/gsd09-evidence/first-green.txt | `first-green-verdict: PASS` | `first-green-verdict: PASS {"run":"success","jobs":7}`（run 46504710895；红前驱 46500263330 同文件在列） |
| /tmp/gsd09-evidence/pub-tgz-3way-forensics.txt | 三锚行 | `registry-dist-shasum = daa515f8d25b5c5ec12316d767c20a2eba666471` / `normalized-diff-lines: 0` / `file-list identity: yes (985 files both sides)` |
| /tmp/gsd09-evidence/pub-tgz-refresh.shas | sha1 行（09-03 锚） | `sha1 d9d925168893a54db9cccebff1316a96631046cd pub-fresh-1.23.0-1.dsh022.tgz` |

判据口径：全部 stdout 标记行 grep；exit code 一律不作判据（PROJECT.md:66）。首绿 run = 46504710895（7/7 success）；红前驱 = 46500263330（保留记录）。

## Next Phase Readiness

- 09-03 字节核证可用锚已修订：registry dist.shasum（daa515f8…）+ /tmp/gsd09-evidence/pub-tgz-refresh.shas（fresh pack sha1/sha512）+ 哨兵归一化内容比对 + registry-tgz sha1 完整性；09-01 旧 pub-tgz.shas 为陈旧快照、不再作锚
- debug：VER-03 仍处 ready-ids shared gate（09-04 亦声明）——本 plan 不勾选、REQUIREMENTS.md 零改动；09-03/09-04 依序执行，勿 force mark-complete

## Self-Check: PASSED

- `FOUND: .planning/phases/09-real-uat/09-02-SUMMARY.md`（本文件，单 Write 落盘）
- `FOUND: 1da0b6a`（git merge-base --is-ancestor 1da0b6a HEAD）
- `FOUND: 07f522a`（git merge-base --is-ancestor 07f522a HEAD）
- `FOUND: /tmp/gsd09-evidence/{push-evidence,first-green,publish-evidence,deprecate-evidence}.txt, pub-tgz-3way-forensics.txt, pub-tgz-refresh.shas`（6/6）
- 工作树仅三个 user-dirt 项（07-CONTEXT.md / .deja/ / 08.1 .gitkeep），零 tgz 残留

---
*Phase: 09-real-uat*
*Completed: 2026-12-01*
