---
phase: 06-gsd-1-23-0
verified: 2026-11-27T17:26:18Z
# 机器状态：取值必须落在引擎闭集 passed | gaps_found | human_needed（ADR-5057 Phase 4；
# 越界即硬错，实测 `roadmap update-plan-progress` 拒收 `satisfied`，而 `phase complete`
# 的定义就是 status === passed）。逐条判定词仍用 satisfied / partial / not satisfied，
# 只活在下面的判定表里；6/6 全 satisfied ⇒ passed。
status: passed
score: 6/6
# 覆盖输入与指纹：由 `verification.fingerprint` 生成，逐字取自命令输出（未手写）。
# 命令自动补入本 phase 的 4 份 PLAN + 5 份 SUMMARY，并排除本报告自身。
# `.planning/REQUIREMENTS.md` / `.planning/ROADMAP.md` 属 planning-root 文档，按 #4623
# 只回显、不进 digest（本趟实测：带上它们与不带它们得到同一个 digest）。
covered_files: [".github/workflows/compat-matrix.yml",".planning/REQUIREMENTS.md",".planning/ROADMAP.md",".planning/phases/06-gsd-1-23-0/06-01-PLAN.md",".planning/phases/06-gsd-1-23-0/06-01-SUMMARY.md",".planning/phases/06-gsd-1-23-0/06-02-PLAN.md",".planning/phases/06-gsd-1-23-0/06-02-SUMMARY.md",".planning/phases/06-gsd-1-23-0/06-03-PLAN.md",".planning/phases/06-gsd-1-23-0/06-03-SUMMARY.md",".planning/phases/06-gsd-1-23-0/06-04-PLAN.md",".planning/phases/06-gsd-1-23-0/06-04-SUMMARY.md",".planning/phases/06-gsd-1-23-0/06-AUDIT.md",".planning/phases/06-gsd-1-23-0/06-CONTEXT.md",".planning/phases/06-gsd-1-23-0/06-REVIEW.md",".planning/phases/06-gsd-1-23-0/06-SUMMARY.md","BUILD.md","CHANGELOG.md","README.md","THIRD-PARTY-NOTICES.md","build.mjs","build/assets/pins.json","build/lib/check-pins.mjs","build/lib/row-probe.mjs","gsd-core/VERSION","package.json","tests/build-smoke.test.mjs","tests/compat-matrix.test.mjs","tests/docs-consistency.test.mjs","tests/run-gates.sh"]
covered_digest: "v4:sha256:1e42bd4e0c12a630805ad9b4fbca869972b8c661af8663ddc757ff55acf30298"
# 0 = 没有一条 truth 停在「在场可证、行为未跑」的中间态。证据面较弱的两个子项（④ 档那次
# 进程、`dsh plugin add` 的动作本身）已在 §Verification Method & Limits ② 单列：那是
# 「证据来源等级」问题，不是「缺证据」问题，也不是 PRESENT_BEHAVIOR_UNVERIFIED——
# ④ 的取件机制本趟在 /tmp 里独立复现过（见 §Verification Method & Limits ① 的 `npm pack` 行），其下游（tar 解包 / staging / gates）
# 由本趟两次真构建覆盖。
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 6/6
  previous_verified: 2026-11-27T16:46:54Z
  previous_digest: "not computed"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  note: "上一版没有 gaps: 段（status 一直是 passed），故本轮没有缺口可闭、也没有回退；真正被修掉的是覆盖指纹的缺失——引擎把 covered_digest: not computed 读成 stale，本趟重跑取证后重算为 v4 指纹。"
residuals:
  - id: R-6-01
    fact: "③ GSD_PACKAGE_DIR 档无运行证据（BASE-01 原文只点名三档，未点名该档）"
    disposition: accepted-deviation
  - id: R-6-02
    fact: "①/④ 两档没有自动化用例，承保方式为一次性命令 + 证据文件"
    disposition: accepted-deviation
  - id: R-6-03
    fact: "NOTICES ↔ registry 相等无自动化守卫（需网络）；本趟以一次 npm view 亲验"
    disposition: accepted-deviation
  - id: R-6-04
    fact: "D-07「回归档 / 不是支持声明」语义无机器守卫（可断言字符串存在，不能断言读者理解）"
    disposition: accepted-deviation
  - id: R-6-05
    fact: "④ 档那次 build.mjs 进程本趟未重跑（移动窗口按派发指令已关闭）；证据为 stdout 工件 + 取件机制复现 + 共享下游两次亲跑"
    disposition: recorded-and-mechanism-reproduced
  - id: R-6-06
    fact: "全量 58 条里 8 条本地 skip（7 uat-harness + 1 plugin-boot）是零证据面，不计入 BASE-01/02 判据"
    disposition: zero-evidence-surface
  - id: R-6-07
    fact: "`06-SUMMARY.md:166` 称 canBuild「只看这个文件是否存在」，实测 `tests/build-smoke.test.mjs:43-51` 还有 registry 兜底（缓存缺失但 registry 可达时走 ④ 档而非 skip）"
    disposition: record-precision
  - id: R-6-08
    fact: "新增：`build.mjs:317` 注释仍写「默认 1.20.1」，而 `:318` 默认值是字面量 '1.23.0'；build.mjs 不读 pins（读 pins 的是 tests/build-smoke.test.mjs:27）。两处都在本 phase 的 diff 之外"
    disposition: out-of-diff-stale-comment
  - id: R-6-09
    fact: "新增：当前 matrix（dsh 0.2.2-rc.5 / 0.2.1-rc.5 × gsd 1.23.0 / 1.20.1）从未在 CI 跑过——HEAD 领先 origin/main 48 个提交；最后一次 CI 绿跑在 eee1145（旧的 1.20.1/1.19.0 矩阵）"
    disposition: recorded-in-ci-section
  - id: R-6-10
    fact: "`06-SUMMARY.md` 的 Deferred / backlog 九条按 D-04 不构成本 phase 缺口（含 BUILD.md:16 的 52+7≠58 算术与 README 回滚死链）"
    disposition: deferred-by-decision
  - id: R-6-11
    fact: "上一版引用的 `06-VALIDATION.md:66` 锚点在本趟已下移为 `:75`（per-task 表回填后行号右移）；`06-AUDIT.md:138/:154` 引用的同一行号同样陈旧，但审计册是波 1 快照，不回改"
    disposition: anchor-drift
---

# Phase 06 —— `BASE-01` / `BASE-02` 逐条判定（`06-VERIFICATION.md`）

**Phase Goal（`ROADMAP.md:63` 原文）：** 把包内引擎从 `@opengsd/gsd-core@1.20.1` 换到 `1.23.0`，版本串 / pins / 桥接 pin / 文档 / 单测 / CI 矩阵全链同步，三种取件档与 gates A/B/C 全绿。
**Verified:** 2026-11-27T17:26:18Z
**Status:** passed
**Re-verification:** 是 —— 上一版判定（`e21d80b`，2026-11-27T16:46:54Z）`status: passed` 但 `covered_digest: not computed`，引擎因此读成 `stale`；本趟换一个 agent 重新取证、重新判定、重算指纹，**不是**对旧判定的抄写。

**一句话：** 六项判据（2 条需求 + 4 条 ROADMAP success criteria）本趟逐条亲验：② 与 ① 两档各真跑一次构建（exit `0` / `gates: all passed (A/B/C)` / `copied 76 trees … 72 skills (72 total)`）、全量 58 条套件亲跑（`pass 50` / `fail 0` / `skipped 8`，含真实构建与 WR-01 fail-closed 负向）、`check-pins --offline` 绿、72×1 adapter 计数成立、NOTICES 双哈希与本地 tarball 及 canonical registry 三处逐字节相等、gsdtest 快照 `runtime-identity` 报 `1.23.0` 且 `row-probe` 两行可加载。④ 档与「重装动作」这两处仍只落在记录面上：本趟把 ④ 的取件机制（`npm pack` 取到 canonical 字节）在 `/tmp` 里独立复现了两次，并核了当年那次运行的 stdout 工件 `/tmp/p6-t4.log`。据此 6/6 `satisfied`；残余由上一版的 8 条扩为 11 条 —— 新增 3 条（`build.mjs` 默认值的记录面纠正 `R-6-08`、当前矩阵未跑过 CI `R-6-09`、锚点漂移 `R-6-11`），上一版 8 条全部保留（编号微调）。

> **判定词闭集：** `satisfied` / `partial` / `not satisfied`。本文件不出现 `PASS` / `FAIL` / `OK` / `NG` 四种记账式判定词 —— 与 `06-AUDIT.md` 同一纪律，避免把判定读成计数。
>
> **frontmatter 的 `status` 与判定词不是同一层：** `status: passed` 是引擎侧的机器状态（闭集 `passed` / `gaps_found` / `human_needed`，ADR-5057 Phase 4），逐条判定的 `satisfied` 才是判据层；两者在本文件里一一对应（6/6 全 `satisfied` ⇒ `passed`），但机器字段不能写成 `satisfied` —— 那会被 `roadmap update-plan-progress` 与 `phase complete` 判为越界。
>
> **判定对象与计量口径：** 总项 = 2 条需求（`BASE-01` / `BASE-02`）+ 4 条 ROADMAP success criteria = 6 项。子项编号沿用 `06-AUDIT.md` §D 的 `BASE-01-a..g` / `BASE-02-a..e`（编号不改，`06-VALIDATION.md` 按同一套编号引用）。判 `satisfied` 是对**状态**的判定，不是对本 phase **交付**的认领 —— 见 `## Requirements Coverage` 末尾的 D-08 声明。

## 本趟相对上一版改了什么（先交代差异，免得读者以为只刷新了时间戳）

| # | 项 | 上一版（`e21d80b`） | 本趟 | 为什么改 |
| --- | --- | --- | --- | --- |
| 1 | `covered_digest` | `not computed`（自述「取 digest 必在提交时过期」） | `v4:sha256:1e42bd4e…f30298`（29 个覆盖输入） | 缺失指纹正是 `stale` 的唯一成因；本趟重跑取证后重算 |
| 2 | ② 档构建 | 只来自记录 | **亲见**：`node build.mjs` exit `0`，`/tmp/v6-t2.log:2` 档名标记行、`:3` 取件行、`:63` gates、`:64` 收尾行 | 本趟获准重跑构建 |
| 3 | ① 档构建 | 只来自记录 | **亲见**：`GSD_TARBALL=… node build.mjs` exit `0`，`/tmp/v6-t1.log:2` 是 `…GSD_TARBALL integrity verified…`（与 ② 不同字） | 同上 |
| 4 | 全量套件 | 只来自记录（`/tmp/p6-full.log` 摘录） | **亲见**：`npm test` exit `0` → `ℹ tests 58` / `pass 50` / `fail 0` / `skipped 8`（`/tmp/v6-full.log`） | 同上；并复核跑完缓存双哈希未变 |
| 5 | ④ 档 | 只来自记录（证据册叙述） | 记录 **+ 机制复现 + 工件核验**：`/tmp/v6-t4` 里两次 `npm pack`（默认镜像与 canonical registry）拿到的 tgz 双哈希 == canonical；`/tmp/p6-t4.log` 的 4 行关键行亲读 | 移动窗口按派发指令已关闭，改为把「能证明它取到 canonical 字节」这道唯一门独立复现 |
| 6 | `build.mjs:318` 的说法 | 「默认版本取自 pins」 | **纠错**：`env('GSD_VERSION') \|\| '1.23.0'` 是字面量，`build.mjs` 全文不读 pins（唯一 `pins` 字样在 `:348`，指 `CLAUDE_CONFIG_DIR`）；读 `pins.matrix.gsd[0]` 的是 `tests/build-smoke.test.mjs:27` | 上一版把「与 pins 同值」写成了「取自 pins」 |
| 7 | `06-VALIDATION.md` 锚点 | `:66`（Manual-Only 行） | `:75`（D-07 行；`:74` 是 ④ 行） | per-task 表回填 10 行后行号下移；旧行号现在落在「*Existing infrastructure covers…*」上 |
| 8 | CI 状态 | 未承接（`WR-02` 指出的信息缺口） | 新增 `## CI 运行面`：给出 run 证据与「当前矩阵从未跑过 CI」的实测 | 用 `WR-02` 自己给的第 2 条修法：在 VERIFICATION 里显式承接这条状态 |
| 9 | 判定者身份 | `self-verified`（与执行 `06-04` 的 agent 同一） | 另一 agent（`verifier-06`，未执行本 phase 任何计划），但仍读过 PLAN/SUMMARY 与上一版报告 | 如实披露独立性边界，不冒充「盲判」 |

## Goal Achievement

### ROADMAP Success Criteria

| # | success criterion（`ROADMAP.md:67-70` 原文） | 判定 | 依据 |
| --- | --- | --- | --- |
| 1 | `node build.mjs`（默认 1.23.0）exit 0，`gates: all passed (A/B/C)`，注入 72 份 adapter（技能数不变） | satisfied（本趟亲跑） | `/tmp/v6-t2.log`：`exit=0`；`:1` `build: fetching @opengsd/gsd-core@1.23.0`（无 `GSD_VERSION` 环境变量 = 走默认值）；`:2` `build: .build-cache integrity verified …`；`:3` `build: fetched via .build-cache; unpacking with system tar`；`:63` `gates: all passed (A/B/C)`；`:64` `build: fetched @opengsd/gsd-core@1.23.0, copied 76 trees, rewrote paths in 295 files, injected notes into 72 skills (72 total)`。gates 非空心：`build.mjs:437-441` 以真 `GSD_STAGING_ROOT` 内嵌 spawn `tests/run-gates.sh`，而该脚本 `:24-27` 在两个 env 缺失时 exit 1（本趟实测：不传 `GSD_STAGING_ROOT` → exit `1` + `gates: GSD_VERSION and GSD_STAGING_ROOT required`；传一个伪造根 → `gates: all passed (A/B/C)` exit `0`，即 `06-AUDIT.md` §A″ 的空心绿确实存在、确实不可用作证据）。72×1：`ls skills/gsd-*/SKILL.md \| wc -l` = `72`，逐文件 `grep -c "gsd:dsh-adapter begin"` 取 `sort -u` 后只有 `1`，总计 `72` |
| 2 | `THIRD-PARTY-NOTICES.md` 新增 1.23.0 行（`dist.shasum` / `dist.integrity` 与 registry 一致），`GSD_TARBALL` 离线档校验通过 | satisfied（本趟亲跑 ① 档 + 三处字节比对） | ① 档：`GSD_TARBALL=$PWD/.build-cache/opengsd-gsd-core-1.23.0.tgz node build.mjs` → `exit=0`，`/tmp/v6-t1.log:2` `build: GSD_TARBALL integrity verified against THIRD-PARTY-NOTICES.md (sha512 + sha1)`、`:3` `build: fetched via GSD_TARBALL; unpacking with system tar`、`:63` gates、`:64` 收尾行；三处字节相等：`THIRD-PARTY-NOTICES.md:8` 的 `f86a165d…492dd` / `sha512-OdmPcCSZ…Ox5g==` == 本地 tarball 重算（`6,255,609 B`，`node:crypto` SHA-1/SHA-512）== `npm view @opengsd/gsd-core@1.23.0 dist.shasum dist.integrity --registry https://registry.npmjs.org/`（exit `0`，同两值） |
| 3 | `pins.json` / `package.json` / README / CHANGELOG 版本对齐，`check-pins --offline` 与全量测试（52+）全绿 | satisfied（本趟亲跑；读法见右） | 亲见：`package.json` `version=1.23.0-1.dsh022`、`engines.dsh=0.2.2-rc.5`；`build/assets/pins.json` `version` 同值、`matrix={"dsh":["0.2.2-rc.5","0.2.1-rc.5"],"gsd":["1.23.0","1.20.1"]}`、`lines.022` 的 `dsh`/`dshRc`/`dshRange` 三值全 `0.2.2-rc.5`、bridge 两包与 peer 同值；`README.md:84`/`:191`「当前版本 `1.23.0-1.dsh022`：包内引擎 `@opengsd/gsd-core@1.23.0`」；`CHANGELOG.md:9` `## [1.23.0-1.dsh022] - 2026-11-27`；`node build/lib/check-pins.mjs --offline` → `pins: all consistent (line dsh022)`，exit `0`；`npm test` → exit `0`，`ℹ tests 58` / `ℹ pass 50` / `ℹ fail 0` / `ℹ skipped 8`。「52+」按**注册数**读成立（58 ≥ 52 且 0 fail），与 `BUILD.md:16` 的「预期 58」及 `06-VALIDATION.md:35` 的「本地 50 pass / 8 skip 为正常形态」同口径；按 **pass 数**读则为 50 —— 该读法歧义与 8 条 skip 一并记入 `R-6-06`，不隐去反事实 |
| 4 | 重装到 gsdtest 后 `row-probe` 两行可加载、引擎 `runtime-identity` 报 1.23.0 | satisfied（结果态三处本趟亲跑） | 亲见：`cat ~/.dsh/profiles/gsdtest/node_modules/dsh-gsd/gsd-core/VERSION` → `1.23.0`；`node …/gsd-core/bin/gsd-tools.cjs runtime-identity --raw` → `{"packageName":"@opengsd/gsd-core","version":"1.23.0"}`，exit `0`；`DSH_INSTALL_DIR=$(npm root -g)/@deepseek-ai/dsh node build/lib/row-probe.mjs --profile ~/.dsh/profiles/gsdtest --dsh 0.2.2-rc.5` → `row gsd: dsh-gsd@1.23.0-1.dsh022` / `row gsd-hooks-bridge: @deepseek-ai/dsh-hooks-claude-code@0.2.2-rc.5` / `row-probe: all 2 rows load under dsh 0.2.2-rc.5`，exit `0`；另核快照 `package.json` `version=1.23.0-1.dsh022`、profile 声明 `dsh-gsd: file:/Users/yue.weny/frontWorkspace/gsd-on-dsh/dsh-gsd`。**重装动作本身**（`dsh plugin --profile gsdtest add --force "file:$PWD"`）只来自记录 + 工件 `/tmp/p6-add.log`（末行 `Done in 567ms using pnpm v12.11.2`），见 §Verification Method & Limits ② |

### Required Artifacts

| 工件 | 存在 | 关键内容在 | 锚点（本趟实测） |
| --- | --- | --- | --- |
| `.github/workflows/compat-matrix.yml` 的 matrix 轴注释块 | ✅（69 行，tracked，`git status` 干净） | 4 行注释含「构建管线回归档」与「不是支持声明」，插在 `matrix:` **之上**（要求的位置），不在任何 `if:`/`run:` 缝隙里；缩进 6 空格 | `:18`「构建管线回归档」、`:19`「不是支持声明」、`:20`「1.20.1 引擎」、`:22` `matrix:`；`git diff 46c7d9c..HEAD` 显示这 4 行是纯新增、其余零改动 |
| `BUILD.md` 的 `matrix 轴语义` 行 | ✅（tracked） | 单行同现：两个宿主值（`0.2.2-rc.5` / `0.2.1-rc.5`）、两个引擎值（`1.23.0` / `1.20.1`）、指针句（真源 → `build/assets/pins.json` 的 `matrix`）、「构建管线回归档（build-pipeline regression tier）」、**不是支持声明** | `BUILD.md:201`（整行 1 行换 1 行，文件行数不变）；旧值 `0.2.2-rc.1` 与 `1.19.0` 在该行零残留（`git diff` 的 `-` 行可见旧值只在删除侧） |
| `THIRD-PARTY-NOTICES.md` 的 1.23.0 canonical 行 | ✅ | `@opengsd/gsd-core \| 1.23.0 \| f86a165d… \| sha512-OdmPcCSZ… \| MIT \| registry 链接` | `:8`；与本地 tarball、canonical registry 三处逐字节相等 |
| `build/assets/pins.json` | ✅ | `version` / `matrix` / `lines.022` 的 `dsh`+`dshRc`+`dshRange`+`bridge`+`peer` | 本趟 `node -e` 读出，值见 SC3 行 |
| `gsd-core/VERSION` | ✅ | `1.23.0`（6 B，无尾换行） | `od -c` 实测 |
| `.planning/phases/06-gsd-1-23-0/06-AUDIT.md` | ✅（177 行） | 七节齐全：A 事实、A′ 命令清单、A″ 空心绿警示、B 缺口清单、C 裁决与承保边界、D 判据映射 12 行、E 待办映射；全册无 `PASS`/`FAIL` 判定列 | `:14` / `:45` / `:77` / `:93` / `:111` / `:134` / `:161`；§D 的 5 已满足 / 7 缺口 / 0 需人工复核 = 12，无一行留空 |
| `.planning/phases/06-gsd-1-23-0/06-SUMMARY.md` | ✅（376 行，`status: complete`） | 三档取件证据（`## 三档取件证据 :45`）、缓存归位复核（`:107`）、非缺口裁决（`:121`）、全量套件（`:129`）、SC4（`:226`）、既有改动未认领（`:298`）、backlog 九条（`:331`）、Task Commits（`:349`） | 上述节号本趟逐条 `grep -n '^## '` 核过 |
| `.planning/phases/06-gsd-1-23-0/06-VALIDATION.md` | ✅（88 行） | `## Per-Task Verification Map` 恰 10 行、无重复，覆盖 `06-01-01..02` / `06-02-01..03` / `06-03-01..03` / `06-04-01..02` | `:46-55`；`grep -cE '^\| 06-0[1-4]-0[1-3] '` = `10`，`uniq -d` 为空。frontmatter `status: draft` / `nyquist_compliant: false` 按派发说明**故意**保持不动（归 `/gsd-validate-phase`），不是缺口 |

## Requirements Coverage

### `BASE-01`（`REQUIREMENTS.md:14` 原文：GSD 引擎升级到 `@opengsd/gsd-core@1.23.0`（skills 仍 72 个）；三种取件档（在线 `npm pack` / `.build-cache` / `GSD_TARBALL`）构建均 exit 0，`THIRD-PARTY-NOTICES.md` 新增 1.23.0 canonical 行（`dist.shasum` + `dist.integrity`），双 gate A/B/C 通过）

| 子项 | 判据落在哪半句 | 判定 | 依据 |
| --- | --- | --- | --- |
| BASE-01-a | `.build-cache` 档，走 `checkTarballIntegrity` | **satisfied（本趟亲跑）** | `/tmp/v6-t2.log` exit `0`；`:2` `.build-cache integrity verified`（档名标记，与 ① 不同字）；`:3` `fetched via .build-cache`；`:63` gates；`:64` 76 树 / 72 total |
| BASE-01-b | `GSD_TARBALL` 档（显式档） | **satisfied（本趟亲跑）** | `/tmp/v6-t1.log` exit `0`；`:2` `GSD_TARBALL integrity verified…`、`:3` `fetched via GSD_TARBALL`；gates + 收尾行同 ①。上一版只是记录面，本趟升为亲见 |
| BASE-01-c | 在线 `npm pack` 档，判据实质是「取到 canonical 字节」 | **satisfied（机制复现 + 工件核验；那次进程未重跑）** | 代码路径：`build.mjs:282` 的 `existsSync(cacheTgz)` 早于 `:295` 的 `if (!tgzPath)` ⇒ 缓存命中即止，必须挪走才落到 ④；`:297` 的 `npm pack` 不传 `--registry`（吃本机配置）。本趟在 `/tmp/v6-t4` 用同一条 `npm pack @opengsd/gsd-core@1.23.0` 跑了两次（默认镜像 `registry.npmmirror.com` 与 `--registry https://registry.npmjs.org/`），两次都得到 `6,255,609 B` + SHA-1 `f86a165d…` + SHA-512 `OdmPc…`，与 NOTICES 逐字节相等 ⇒ 两档 registry 都供 canonical 字节。当年那次运行的 stdout 工件 `/tmp/p6-t4.log` 本趟亲读：`:1` fetching 1.23.0、`:2` `opengsd-gsd-core-1.23.0.tgz`（npm pack 自己打印的文件名）、`:3` `fetched via npm pack`、`:63` gates、`:64` 收尾行 —— 这 5 行只可能由成功路径产生（`build.mjs` 在 gates 失败处 `process.exit(gates.status)`，走不到 `:64`）。未重跑的原因与残余见 `R-6-05` |
| BASE-01-d | ② 档被篡改必须 fail-closed `exit 2` + `checksum mismatch`（WR-01 负向） | **satisfied（本趟亲跑）** | `/tmp/v6-full.log:4` `✔ WR-01 负向：②档 .build-cache 篡改 tgz → 完整性校验 fail-closed exit 2 (46.674708ms)`；断言在 `tests/build-smoke.test.mjs:239`（`assert.equal(r.status, 2, …)`）与 `:240`（`assert.match(out, /checksum mismatch/)`）；`finally` 在 `:241-248` 还原。跑完复核：缓存 SHA-1/SHA-512 仍是 canonical、`6,255,609 B`、无 `.smoke-backup` 残留 |
| BASE-01-e | 双 gate A/B/C 通过 | **satisfied（本趟亲跑两次构建）** | `gates: all passed (A/B/C)` 分别出现在 `/tmp/v6-t2.log:63` 与 `/tmp/v6-t1.log:63`，两次都在真 `GSD_STAGING_ROOT` 下（`build.mjs:437-441`）；空心绿已排除：单独跑 `tests/run-gates.sh` 必须自带一个根，伪造根下照样 `all passed`（本趟实测），故只认构建内嵌那行 |
| BASE-01-f | skills 仍 72 个，且各恰 1 个 adapter 块 | **satisfied（本趟亲跑）** | `ls -d skills/gsd-*/` = `72`、`skills/gsd-*/SKILL.md` = `72`；逐文件 `grep -c "gsd:dsh-adapter begin"` 的 `sort -u` = `1`；合计 `72`。与 `tests/run-gates.sh` gate C 同判 |
| BASE-01-g | NOTICES 新增 1.23.0 canonical 行（`dist.shasum` + `dist.integrity`） | **satisfied（本趟亲跑）** | `THIRD-PARTY-NOTICES.md:8` 逐字含 `f86a165df902c5c5972d74cf1dabaf32d6e492dd` 与 `sha512-OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g==`；本地 tarball 两哈希重算相等；canonical registry `npm view` 返回同两值（exit `0`） |

**③ `GSD_PACKAGE_DIR` 不在原文**（`REQUIREMENTS.md:14` 只点名三档），按 D-02 只做代码审阅：`build.mjs:286-293` 要求目标目录同时有 `bin/install.js` 与 `package.json`，条件不满足**不 return**、落下一档；且它在探测链上排在 ② 之后（`:282` 早于 `:286`）。见 `R-6-01`，**不得读成 `BASE-01` 的未覆盖子项**。

`BASE-01` 判定：**satisfied**（a–g 七项全 satisfied；其中 a/b/d/e/f/g 本趟亲跑，c 为机制复现 + 工件核验）。

### `BASE-02`（`REQUIREMENTS.md:15` 原文：插件版本升到 `1.23.0-<rev>.dsh022`，`pins.json`（`version` / `dshRc` / bridge / peer）与本仓库单测、README、CHANGELOG 同步；`check-pins --offline` 全绿）

| 子项 | 判据落在哪半句 | 判定 | 依据 |
| --- | --- | --- | --- |
| BASE-02-a | 版本串形如 `1.23.0-<rev>.dsh022` 且 `package.json.version` == `pins.version` | **satisfied（本趟亲跑）** | `package.json:3` 与 `build/assets/pins.json:3` 同为 `1.23.0-1.dsh022`；文法由 `build/lib/check-pins.mjs:29` 的 `parseVersion` 正则把守，两处等值断言在 `:100-105`，随 `check-pins --offline` 绿。D-06：`(1.23.0, 022)` 首发即 rev 1，本 phase 不改版本号 |
| BASE-02-b | `dshRc` 同步 + 精确门禁（`engines.dsh` 无区间） | **satisfied（本趟亲跑）** | `pins.lines.022.dsh` = `dshRc` = `dshRange` = `package.json` `engines.dsh` = `0.2.2-rc.5`（四值同值、无区间）；断言 `build/lib/check-pins.mjs:129-130`（`engines.dsh` == `dshRange`）、`:142-146`（`dshRc` 非空且 == `dsh`）、`:149-154`（精确门禁），随 `check-pins` exit `0` 一起通过 |
| BASE-02-c | bridge / peer 同步 | **satisfied（本趟亲跑）** | `pins.lines.022.bridge` 两包（`@deepseek-ai/dsh-hooks-claude-code` / `@deepseek-ai/dsh-hook-protocol`）与 `peer`（`@deepseek-ai/dsh-skill-filesystem 0.2.2-rc.5`）全 `0.2.2-rc.5`；断言 `build/lib/check-pins.mjs:116-127`（bridge 非空对象、三件 pin 等值）与 peer 组随之通过。旁证：`row-probe` 的桥接行实测 `@deepseek-ai/dsh-hooks-claude-code@0.2.2-rc.5` |
| BASE-02-d | 文档同步面（`pins.json` / `package.json` / README / CHANGELOG 版本对齐 + D-07 的两处文本） | **satisfied（本趟亲跑静态套件 + 亲读两处文本）** | 机器面：`docs-consistency` 16 条全过（含 ② `engines.dsh` 双语 == `pins.lines.022.dshRange`、③ README/BUILD 全部 `dsh-gsd@` 示例可 `parseVersion`、⑧ CHANGELOG 首条目 == `package.json.version`、⑯ 活体计数自校验）；`compat-matrix` 9 条全过（含 ② 矩阵格集合双向精确等于 `pins.matrix.dsh × pins.matrix.gsd`）。文本面亲读：`compat-matrix.yml:18-21` 的 4 行注释 + `BUILD.md:201` 单行，两处都同现「构建管线回归档」与「不是支持声明」。语义可读性归 `06-VALIDATION.md:75` 的 Manual-Only 行（旧锚点 `:66` 已漂移，见 `R-6-11`） |
| BASE-02-e | 本仓库单测同步 + `check-pins --offline` 全绿 | **satisfied（本趟亲跑）** | `node --test --test-concurrency=1 tests/*.test.mjs`（= `npm test`）exit `0`：`ℹ tests 58` / `ℹ pass 50` / `ℹ fail 0` / `ℹ skipped 8` / `ℹ duration_ms 5702.748`；`build-smoke` 两条真跑（`✔ 真实构建… 4507.700125ms` / `✔ WR-01 负向… 46.674708ms`），故 `fail 0` 覆盖的是含真实构建的全量而非子集；`check-pins --offline` 独立再跑一次 exit `0`；`tests/` 相对 `46c7d9c` **零 diff**（没有任何断言被放宽来换绿） |

`BASE-02` 判定：**satisfied**（a–e 五项全 satisfied，全部本趟亲跑）。

**需求覆盖的完备性：** 4 份 PLAN 的 frontmatter `requirements:` 全部为 `BASE-01` + `BASE-02`（无第三 ID）；`REQUIREMENTS.md:46-47` 把这两条映射到 Phase 6；`grep "Phase 6"` 无其它 ID ⇒ **无孤儿需求**、无「plan 声明但 REQUIREMENTS 不存在」的 ID。

**D-08 声明（判定 ≠ 认领）：** `BASE-01`/`BASE-02` 的多数事实（引擎迁移本体、NOTICES canonical 行、pins 对齐、72 adapter）在进入本 phase 之前就已落地（`fde93c6` 等提交）。本文件判的是「这些验收原文现在是否成立」，不是「本 phase 交付了它们」；未认领清单与四项/五项的聚合关系见 `06-SUMMARY.md` §既有改动（未认领）`:298-329`。注入块的语义归 Phase 8（CTX-04/CTX-06），本 phase 只断言 72 个 adapter 块、构建 exit 0、gates A/B/C 三件事。

## 代码审查三条 open finding 的判定（`06-REVIEW.md` + `06-REVIEW-DISPOSITION.md`，3/3 仍 `open`）

> 派发要求逐条判「是否证伪 `BASE-01`/`BASE-02` 的判据」。结论先说：**三条都不证伪任何判据**，但三条都不是空话 —— 各有明确的残余与处置建议，且其中一条（`WR-02`）本趟用实测数据把它的状态承接了过来。

| Finding | 是否证伪 `BASE-01` | 是否证伪 `BASE-02` | 判定与理由 |
| --- | --- | --- | --- |
| `WR-01`：`BUILD.md:201` 一次性写死 4 个轴值，与紧邻 `:200` 的「禁止多处硬编码」纪律互相拆台，且无 gate 兜底 | 否 | 否 | 判据是**当前值是否与 pins 对齐**，不是**将来是否会漂移**。本趟实测 4 个值全部与 `pins.matrix` 相等（`0.2.2-rc.5` / `0.2.1-rc.5` / `1.23.0` / `1.20.1`），`BASE-02-d` 的机器面（`docs-consistency` ③/④ 与 `compat-matrix` ②）也全绿 ⇒ 现状成立。`WR-01` 命中的是**复发面**：该行无任何断言读它（`grep -rn "matrix 轴语义" tests/ build/` 零命中，本趟复核），下一次刷新 pins 时它会静默变旧。缓解项也属实：该行已带指针句（真源 → `build/assets/pins.json` 的 `matrix`）。**处置建议：** 保留 `open`；若后续要修，取 `WR-01` 的修法 ①（去掉逐字值、只留语义 + 指针）更符合 `:200` 的单点真值纪律 —— 修法 ②（补 gate）会撞 `⑯` 的两处活体计数与 58 条注册数，成本高于收益 |
| `WR-02`：整行改写删掉「CI 首绿时点归 Phase 3（workflow 本地 actionlint 0 findings 已备，push 后激活）」，同时新文本新增了对 CI 行为的断言 | 否 | 否 | 没有任何需求或 ROADMAP SC 把「CI 跑绿」列为判据：SC1–SC4 全部是本地可复现项，「CI 矩阵全链同步」是**值同步**（由 `compat-matrix` ② 双向精确等值把守，绿）。所以删掉一句状态注记不使任何判据变红。但 `WR-02` 的信息缺口是真的，且本趟拿到了更硬的事实（见 `## CI 运行面`）：那句被删的话**本身已经过期**（「push 后激活」「归 Phase 3」在 2026-11-27 早已不成立，CI 已有 6 次全绿记录），所以不是「删了真话」，而是「删了一句陈旧状态、又没有补一句新的」。**处置：** 采用 `WR-02` 自己给的第 2 条修法 —— 在 VERIFICATION 里显式承接这条状态（本文件 `## CI 运行面`），`BUILD.md:201` 暂不动（D-04 边界）。保留 `open` 仍然合理，但严重度可以理解为最低档 |
| `IN-01`：D-07 的「回归档」语义只在注释与散文里，运行时（job/step 名）不区分 gsd 轴两格 | 否 | 否 | 纯可观测性改进，没有任何判据点名 step 命名。D-07 要求的交付是「在该 workflow 的注释与 BUILD.md 的矩阵轴说明处写明回归档用途」，两处都已落地（本趟亲读 `compat-matrix.yml:18-21` 与 `BUILD.md:201`）。`IN-01` 自己也标了「不影响任何判据」。保留 `open`；若采纳，需先跑 `node --test tests/compat-matrix.test.mjs` 确认 ⑦/⑧ 的逐行消费面不受影响（⑦ 只扫含 `inputs.dsh && matrix.dsh` 的行，`name:` 为增行） |

## CI 运行面（承接 `WR-02` 要的那条状态 —— 本文件是该状态的现行落点）

`WR-02` 的实质指控是「仓库里再没有地方说明这个 workflow 的 CI 状态」。本趟用 `gh run list` 与 git 图把状态查清并记在这里：

| 事实 | 实测 |
| --- | --- |
| `compat-matrix` 的历史运行 | 最近 6 条 run **全部 `success`**（最新 `45939871087`，`2026-11-27T04:25:38Z`，push，1m0s） |
| 最后一次绿跑对应哪个提交 | `eee1145`（`docs(milestone): record the milestone marker tag…`，`2026-11-27T12:25:20+08:00`）；它是本 phase 基线 `46c7d9c` 的**祖先** |
| 那次绿跑的矩阵真值 | `git show eee1145:build/assets/pins.json` → `version=1.20.1-1.dsh022`，`matrix={"dsh":["0.2.2-rc.1","0.2.1-rc.5"],"gsd":["1.20.1","1.19.0"]}` ⇒ **CI 绿的是旧矩阵，不是本 phase 的 1.23.0/1.20.1 矩阵** |
| 当前树是否已推送 | HEAD `72c22c0` 相对 `origin/main`（`42cc5ba`）**领先 48 个提交、落后 0** ⇒ 本 phase 的全部提交（含 `fde93c6` 的迁移与 4 行注释）尚未 push，当前 matrix 从未在 CI 跑过 |
| 本地等价门 | `actionlint .github/workflows/compat-matrix.yml` → exit `0`（无输出）；`compat-matrix` 9 条静态断言（含 ② 矩阵格 == pins 笛卡尔积、③ expect 列与支持窗一致、⑦ 每个 `run:` 上一行是四词 `if:`、⑧ canonical 门行整行锚定、⑨ `file:` 装法 + 探针在门内）全过 |

**结论：** 本 phase 的「CI 矩阵全链同步」成立在**值**上（由 ② 静态断言把守），不成立在**跑过**上（未 push）。这不是缺口（无判据要求 CI 已跑），但它是 `WR-02` 的真正内容，从此有据可查：**下一次 push 会把新矩阵送上 CI 首跑**。

## Residual / Accepted Deviations

> 四条「看起来像缺口但不是」+ 本趟新看见的记录面事实，逐条给「为什么不是缺口」与仓内锚点。**没有一条被记成缺口来「显得严谨」，也没有一条被记成绿而无依据。**

1. **③ `GSD_PACKAGE_DIR` 档无运行证据 —— 不是缺口。** `REQUIREMENTS.md:14` 只点名三档，该档不在原文；按 D-02 只做代码审阅，而它是「`bin/install.js` 与 `package.json` 同时存在才命中，否则不 return」的可选快捷档，且在探测顺序里排在 ② 之后（缓存命中就永远到不了它）。锚点：`build.mjs:286-293`（③ 分支）、`:282-284`（② 在前）、`:295-303`（④）。**本条不得被读成 `BASE-01` 的未覆盖子项。**
2. **①/④ 档没有自动化用例 —— 不是缺口。** 本仓对该判据的既定承保方式是「一次性命令 + 证据文件」（D-02/D-03）；加用例会把顶层注册数 58→59，连带 `BUILD.md:16` 的两处活体计数（`tests/docs-consistency.test.mjs:505-528` 各要求恰 1 处）与 CHANGELOG 措辞，而 `BASE-01` 原文不含「文档守卫覆盖率」。
3. **NOTICES ↔ registry 相等没有自动化守卫 —— 不是缺口。** 该等价需要网络；离线侧已由「构建期 tarball ↔ NOTICES 双哈希」这条 fail-closed 门部分替代（`build.mjs:241-261`：`cells[3]`=shasum、`cells[4]`=integrity，不等即 `finish(2, 'build: checksum mismatch …')`），registry 侧只能靠一次性 `npm view`（本趟已亲跑）。
4. **D-07 的两处文本没有机器守卫 —— 不是缺口。** 断言只能查字符串存在，查不出「读者是否把它理解为非支持声明」；语义正确性由 `06-VALIDATION.md:75` 的 Manual-Only 行承保，本文件在 `### Required Artifacts` 里给了该人工复核所需的两个锚点（`compat-matrix.yml:18-21`、`BUILD.md:201`）。
5. **④ 档那次 `build.mjs` 进程本趟未重跑 —— 记录面，不是缺口。** 派发指令明确「`tier-④` 的 move 窗口已关闭，不得移动或删除缓存」。因此本趟把可独立复核的部分都做了：代码路径（`build.mjs:282`/`:295-303`）、取件机制（两次 `npm pack` 得到 canonical 字节）、stdout 工件（`/tmp/p6-t4.log` 五处关键行）、共享下游（本趟两次真构建覆盖了 tar 解包 / staging / gates）。残余风险只剩「那一次进程本身」。
6. **8 条本地 skip 是零证据面 —— 不是 `BASE-01/02` 的缺口，但也不得读成 pass。** `/tmp/v6-full.log` 的 8 行 `﹣`：7 条 `uat-harness`（缺 `DSH_UAT_LIVE` 与凭据）+ 1 条 `plugin-boot` ①（repo 无宿主包，`ls node_modules/@deepseek-ai/` 为空）。它们与两条需求的判据面无交集（迁移判据由 `build-smoke` 的真构建、WR-01、`docs-consistency`、`compat-matrix` 承担，本趟全部亲跑且绿），故不扣分；但「58 条都跑过」这句话在本机不成立。
7. **记录面精度①：`06-SUMMARY.md:166` 对 `canBuild` 的机制说过头了。** 该句写「只看这个文件是否存在」，实测 `tests/build-smoke.test.mjs:43-51` 是「缓存文件存在 **或** `npm view` 探测 registry 可达」二者之一为真即 `true`。不改变本 phase 实测的五个实数（缓存当时在位、两条真跑、`skip=8`），只影响那段推理的机制表述；按 D-04 不回改证据册。
8. **记录面精度②（本趟新增）：上一版说「`build.mjs:318` 的默认版本取自 pins」不准确。** 实测 `:318` 是 `env('GSD_VERSION') || '1.23.0'` 的**字面量**，`build.mjs` 全文不读 pins；读 `pins.matrix.gsd[0]` 的是 `tests/build-smoke.test.mjs:27`（并在 `buildEnv()` 里以 `GSD_VERSION` 注入）。同时 `:317` 的注释还写着「默认 1.20.1」—— 这是一处**本 phase diff 之外**的陈旧注释（`git blame` 落在 `ebf35b4`，`:318` 由 `fde93c6` 改）。判据不受影响：本趟无 `GSD_VERSION` 环境变量跑 `node build.mjs`，`/tmp/v6-t2.log:1` 明确 `fetching @opengsd/gsd-core@1.23.0`，SC1 的「默认 1.23.0」是**跑出来的**，不是读注释读出来的。按 D-04 记 backlog，不在本 phase 修（`R-6-08`）。
9. **记录面精度③（本趟新增）：当前 matrix 从未在 CI 跑过。** 见 `## CI 运行面`。不构成缺口（SC1–SC4 无 CI 判据），但必须成文，否则读者会把「CI 矩阵全链同步」误读成「CI 已在新矩阵上跑绿」（`R-6-09`）。
10. **锚点漂移（本趟新增）：`06-VALIDATION.md:66` → `:75`。** per-task 表回填 10 行后，旧的 Manual-Only 锚点右移；`06-AUDIT.md:138` 与 `:154` 引用的同一行号同样陈旧。本文件一律用现行行号（`:74` 是 ④ 档 Manual-Only 行、`:75` 是 D-07 语义行）。审计册是波 1 快照，不回改（`R-6-11`）。
11. **backlog 指引（D-04）。** `06-SUMMARY.md` 的 `## Deferred / backlog`（`:331-347`）九条 —— `BUILD.md` 的陈旧行、README 回滚死链的三处联动、D-07 无守卫（F-06）、版本文法的线号宽度缺陷、`BUILD.md:16` 括号里 `52+7≠58` 的算术、`.planning/STATE.md` 的自相矛盾等 —— 按 D-04 一律不构成本 phase 的缺口，也不参与计分。本趟复核了其中与判据相邻的两条：`BUILD.md:16` 的「预期 58」与实测注册数 58 相等（`⑯` 在本次全量里通过），括号里的 `52+7` 算术仍不自洽（文档算术，不影响任何红绿）；README 的 `1.20.1-2.dsh022` 回滚示例仍指向未发布版本（本 phase `README.md` 零 diff）。

## Verification Method & Limits

### ① 本趟亲自跑过并亲读输出的（可复现）

| 命令 | 实测 |
| --- | --- |
| `node build.mjs`（无 env，走 ② 档） | exit `0`；`/tmp/v6-t2.log` 64 行；`:2` `.build-cache integrity verified…`、`:3` `fetched via .build-cache`、`:63` `gates: all passed (A/B/C)`、`:64` `copied 76 trees … 72 skills (72 total)`；跑后 `git status --porcelain` 为空 |
| `GSD_TARBALL=$PWD/.build-cache/opengsd-gsd-core-1.23.0.tgz node build.mjs`（① 档） | exit `0`；`/tmp/v6-t1.log` 同样 64 行；`:2` `GSD_TARBALL integrity verified…`（与 ② 不同字）、`:3` `fetched via GSD_TARBALL`、`:63` gates、`:64` 收尾；树干净 |
| `npm test`（= `node --test --test-concurrency=1 tests/*.test.mjs`） | exit `0`；`/tmp/v6-full.log`：`ℹ tests 58` / `pass 50` / `fail 0` / `skipped 8` / `duration_ms 5702.748`；`✔ 真实构建 → 产物断言… (4507.700125ms)`、`✔ WR-01 负向… (46.674708ms)`、`✔ ⑯ …`；8 行 `﹣` 中 7 条 `uat-harness` + 1 条 `plugin-boot` ① |
| 套件跑完后复核缓存 | SHA-1 `f86a165d…`、SHA-512 `OdmPc…`、`6,255,609 B`、无 `.smoke-backup` 残留 |
| `node build/lib/check-pins.mjs --offline` | `pins: all consistent (line dsh022)`，exit `0` |
| `ls -d skills/gsd-*/` / `ls skills/gsd-*/SKILL.md \| wc -l` / 逐文件 adapter 计数 | `72` / `72` / 并集 `1`，合计 `72` |
| `node -e` 读 `package.json` / `build/assets/pins.json`；`od -c gsd-core/VERSION` | `version=1.23.0-1.dsh022`、`engines.dsh=0.2.2-rc.5`；pins 同值 + `matrix` + `lines.022` 全字段；`1.23.0`（6 B） |
| `sed -n '8p' THIRD-PARTY-NOTICES.md`；`shasum -a 1`；`node:crypto` SHA-512(base64)；`wc -c` | 双哈希逐字；本地 tarball `6,255,609 B`，两哈希与 NOTICES 相等 |
| `npm view @opengsd/gsd-core@1.23.0 dist.shasum dist.integrity --registry https://registry.npmjs.org/` | 同两值，exit `0` |
| `/tmp/v6-t4`：`npm pack @opengsd/gsd-core@1.23.0`（默认镜像）与 `--registry https://registry.npmjs.org/` 各一次 | 两次都 `6,255,609 B` + 同两哈希（== canonical）⇒ ④ 的取件机制成立 |
| `cat …/gsdtest/…/gsd-core/VERSION`；`node …/gsd-tools.cjs runtime-identity --raw`；`DSH_INSTALL_DIR=$(npm root -g)/@deepseek-ai/dsh node build/lib/row-probe.mjs --profile ~/.dsh/profiles/gsdtest --dsh 0.2.2-rc.5` | `1.23.0`；`{"packageName":"@opengsd/gsd-core","version":"1.23.0"}` exit `0`；3 行 stdout、exit `0`（`row gsd: dsh-gsd@1.23.0-1.dsh022` / `row gsd-hooks-bridge: …@0.2.2-rc.5` / `all 2 rows load`） |
| `git diff 46c7d9c..HEAD -- . ':!.planning'`；`git diff … -- tests/`；`git status --porcelain` | `2 files changed, 5 insertions(+), 1 deletion(-)`；`tests/` 零输出；工作树空 |
| `GSD_VERSION=1.23.0 GSD_STAGING_ROOT=/definitely-not-a-real-staging-root bash tests/run-gates.sh`；不传 `GSD_STAGING_ROOT` | 前者 `gates: all passed (A/B/C)` exit `0`（证实 §A″ 的空心绿）；后者 exit `1` + `gates: GSD_VERSION and GSD_STAGING_ROOT required` |
| `actionlint .github/workflows/compat-matrix.yml` | exit `0`，无输出 |
| `gh run list --limit 10 --json …`；`git rev-list --left-right --count origin/main...HEAD`；`git show eee1145:build/assets/pins.json` | 6 条 run 全 `success`；`0	48`；`version=1.20.1-1.dsh022` + 旧矩阵 |
| `06-VALIDATION.md` 行数/重复；`06-AUDIT.md` 节数与子项落位 | 10 行、`uniq -d` 空；7 节、12 子项 = 5 已满足 / 7 缺口 / 0 需人工复核 |
| 只读读盘 | `BUILD.md:16`/`:201`、`compat-matrix.yml:18-27`、`build.mjs:241-261`/`:278-309`/`:317-318`/`:437-441`、`build/lib/check-pins.mjs:27-32`/`:100-105`/`:116-154`、`build/lib/row-probe.mjs:110-124`、`tests/build-smoke.test.mjs:27`/`:43-51`/`:227-249`、`tests/docs-consistency.test.mjs:45-90`/`:505-555`、`tests/compat-matrix.test.mjs:1-155`、`tests/run-gates.sh:1-56` |

### ② 亲读盘上工件、但不是本趟进程产生的（证据等级：工件核验）

- **④ 档的 stdout 工件** `/tmp/p6-t4.log`（3779 B，mtime `2026-11-28 00:00 +0800`）：`:1` `build: fetching @opengsd/gsd-core@1.23.0`、`:2` `opengsd-gsd-core-1.23.0.tgz`、`:3` `build: fetched via npm pack; unpacking with system tar`、`:63` `gates: all passed (A/B/C)`、`:64` 收尾行。这五行的形态只能来自 ④ 分支的成功路径。
- **三档的其余工件** `/tmp/p6-t1.log`、`/tmp/p6-t2.log`（本趟另行亲跑，值一致）、`/tmp/p6-full.log`（7634 B，`06-SUMMARY.md` 的五个实数即抄自它）、`/tmp/p6-final.log`、`/tmp/p6-add.log`（末行 `Done in 567ms using pnpm v12.11.2`）。
- **合并后的复跑工件** `/tmp/p6-postmerge-build.log`（`.build-cache integrity verified` + gates + 76 树）与 `/tmp/p6-postmerge-test.log`（`58 / 50 / 0 / 8`）—— 与派发方给定的事实一致，且本趟已独立复跑出同值。
- **`dsh plugin --profile gsdtest add --force "file:$PWD"` 的动作本身**只在记录与 `/tmp/p6-add.log` 上；本趟核的是它的**结果态**（快照 `VERSION` + `runtime-identity` + `row-probe` 三处亲跑），这与 SC4 的原文（「重装后 … 两行可加载、`runtime-identity` 报 1.23.0」）对齐。

### ③ 只来自记录、本趟没有亲见的

- **④ 档那次 `build.mjs` 进程的 exit code**：工件里没有 exit 码，只能由「gates 行 + 收尾行都在」反推成功路径（见 `R-6-05`）。
- **「先 `node build.mjs` 再 `add --force`」的时序**（快照 `VERSION` 的 mtime 落在构建窗口内）：`06-SUMMARY.md:268` 的自述，本趟未复核 mtime 历史（重装后 mtime 会被后续动作刷新，复核意义有限）。判据面（SC4 的结果态）不受影响。
- **`06-AUDIT.md` 的 22 条事实**：没有逐条重跑（A13 的 registry 读取本趟已独立重跑并一致，A16/A17 的注册数本趟独立数出 58），其余作为事实册输入使用。

### ④ 身份与独立性披露（不冒充「盲判」）

本文件由 `verifier-06` 写出 —— **不是**执行 `06-04` 的那个 agent，本趟也没有执行本 phase 的任何 PLAN、没有跑过本 phase 的任何计划任务；上一版披露的 `self-verified` 限制（判定计划的执行者 = 判定者）在本趟**不成立**。

但也不能声称 D-03 意义上的「不看执行叙述」：本趟按派发与 verifier 契约**读过** 4 份 PLAN 的 frontmatter、`06-SUMMARY.md` 全文、`06-02/03/04-SUMMARY.md` 与上一版 `06-VERIFICATION.md`（否则无法知道该测什么）。**据此的分级：**凡本文件标「本趟亲跑」的，都是我自己的进程与输出；凡标「记录」「工件」的，都逐条指明了来源等级，未混入前述分级。**本文件没有把任何一条记录面结论写成亲见。**

### ⑤ 能力边界（本趟证不了的）

- 不覆盖 3091 验证实例内存中的运行期状态（该进程在重装前已启动；运行期结论归 Phase 9，本趟没有起停它）。
- 不覆盖 CI 实跑（当前 matrix 未 push，见 `## CI 运行面`）。
- 不覆盖 `uat-harness` 的 7 条 live 行为（缺 `DSH_UAT_LIVE` 与凭据）。
- 不覆盖 registry 传播窗口（只做了单次 `npm view`）。

## Fingerprint 覆盖说明

- **覆盖输入 29 个**（命令回显的 `covered_files` 长度；本趟实测 `count=29`），其中 9 个由命令自动补入（`06-01..04-PLAN.md`、`06-01..04-SUMMARY.md`、`06-SUMMARY.md`），本报告自身不计入（#4857）。
- **纳入的非 planning-root 证据**：两处本 phase 的源码 delta（`BUILD.md`、`compat-matrix.yml`）+ 判据所依赖的实现与门（`build.mjs`、`build/lib/check-pins.mjs`、`build/lib/row-probe.mjs`、`build/assets/pins.json`、`gsd-core/VERSION`、`package.json`、`THIRD-PARTY-NOTICES.md`、`tests/run-gates.sh`、三个测试文件）+ 文档面（`README.md`、`CHANGELOG.md`）+ 本 phase 的事实册/决策册/审查册（`06-AUDIT.md`、`06-CONTEXT.md`、`06-REVIEW.md`）。
- **`REQUIREMENTS.md` / `ROADMAP.md` 只回显、不进 digest**（#4623）：本趟实测「带」与「不带」这两个文件得到同一个 `v4` digest，因此后续 roadmap/state 的勾选写入不会把本判定打成 `stale`。
- **两处刻意不纳入覆盖输入（说明理由，不做静默省略）：**
  - `06-VALIDATION.md`：其 `status` / `nyquist_compliant` 的生命周期归 `/gsd-validate-phase`，翻转是**预期动作**；把它纳入 digest 会让一次正常生命周期写入把本判定打成 `stale`，而两条需求的判据面并不随之改变。本文件引用了它的 10 行映射（`:46-55`），若那 10 行本身被改动，需重新判定。
  - `06-REVIEW-DISPOSITION.md`：它是 findings 的**处置台账**（`open` → `fixed`/`deferred` 属决策，不是代码证据）；findings 的事实面已由 `06-REVIEW.md` 纳入覆盖。处置变化不改变本判定，代码变化会经由 `BUILD.md` / `compat-matrix.yml` 的 digest 变动体现。

---

_Verified: 2026-11-27T17:26:18Z_
_Verifier: DeepSeek Harness (`verifier-06`；本 phase 计划的非执行者，独立重跑取证)_
_Score: 6/6 · behavior_unverified: 0 · overrides_applied: 0 · residuals: 11_