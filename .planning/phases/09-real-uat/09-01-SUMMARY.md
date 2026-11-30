---
phase: 09-real-uat
plan: "01"
subsystem: release-docs
tags: [release-candidate, changelog, readme-state-line, roadmap-sc2, regression-gate, check-pins, npm-pack, dual-probe, mkdtemp-evidence]

# Dependency graph
requires:
  - phase: 08.1-bridge-compat-ownership
    provides: 桥接层兼容自持（engines.dsh "*" 全量放行 + 七格阳性实测备忘 + hooks 行改指 dsh-gsd/bridge）
  - phase: 08-skill
    provides: README 双语上下文预算叙事与 docs-consistency ⑰⑱ 锚网
provides:
  - CHANGELOG dated 首条目 `## [1.23.0-1.dsh022] - 2026-12-01`（四条 [Unreleased] bullet 折叠 + D-05「已随发布同刻执行」叙事）
  - README zh:93 / en:209 双语 v2.0「已发布」状态句（DOC-01 收口；对照表行先导 `1.23.0-1.dsh022`）
  - ROADMAP :64 SC2「4 格矩阵」→ 七格口径改写（与 :170 逐字一致，ROADMAP 全文旧数字零残留）
  - VER-03 本地回归门四证据 + 发布字节 tgz 双 hash 存档（/tmp/gsd09-evidence/，runtime-only 不入 git）
affects: ["09-02 push/GHA 七格首绿/npm publish", "09-03 registry dist.shasum 逐字节核证", "09-04 GitHub Release 与里程碑收官"]

# Actuals (#2632) — pairs with the plan's `estimate` (tokens 60000) to calibrate future estimates.
actuals:
  tokens: 685      # chars/4 over the realized diff (CHANGELOG.md + README.md + .planning/ROADMAP.md, 692c45c..91f8bab)
  tasks: 3
  commits: 1       # MEASURED: git rev-list --count 692c45c..91f8bab（plan ledger .git/gsd-plan-head-before-09-01；Tasks 2-3 为零源 diff 证据任务）

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "发布预飞切片：先折叠文档叙事（date = 执行日、D-05 现实叙事）→ docs-consistency 五件套 + check-pins 秒级收口 → 全量 VER-03 门 → 发布字节双 hash 存档，全部判据 = stdout 标记行 grep"
    - "evidence-only 任务零 in-repo diff：本地回归 / tgz 存档 / mkdtemp 双探针全部落 /tmp/gsd09-evidence/，工作树保持发布候选三文件 diff"

key-files:
  created:
    - /tmp/gsd09-evidence/local-regression.txt（prepack gates + 77 套件 + check-pins 证据行）
    - /tmp/gsd09-evidence/pub-tgz.shas（sha1/sha512 两行）+ /tmp/gsd09-evidence/pub-1.23.0-1.dsh022.tgz
    - /tmp/gsd09-evidence/mkdtemp-evidence.txt（install-ok ×2 + 两行 row ×2 + all-2-rows-load）
  modified:
    - CHANGELOG.md（dated 首条目 :9 + [Unreleased] :7 零 bullet + `### Changed` 折叠四条）
    - README.md（zh:93 / en:209 双语状态句 v2.0 已发布叙事）
    - .planning/ROADMAP.md（:64 SC2 七格口径 + Phase 9 Plans 1/4 + Wave 1 勾选）

key-decisions:
  - "CHANGELOG 折叠形态：四条 [Unreleased] bullet 按 Keep a Changelog 新序并入 dated 首条目 `### Changed`，D-05 行由「本 phase 不执行」改写为「已随 `1.23.0-1.dsh022` 发布同刻执行——先证新版本可读再 deprecate」；[Unreleased] 头保留、其下零 bullet；package.json 零触碰"
  - "BUILD.md:16 守恒：实跑 77 注册 / pass 68 / skip 9 / fail 0 与 :16 本地子句完全一致 ⇒ 本 phase 零 test 增量、:16 不改（活体纪律）"
  - "Task 3 mkdtemp 证据补齐（Rule 3）：plan gate 块逐字跑通打印 PASS，但其 row-probe 缺 --host 接线，profile-only `file:` 安装缺桥的宿主 peer ⇒ 以 compat-matrix.yml:56-72 隔离宿主树形态补跑取得 `row-probe: all 2 rows load` 零 finding（详见 Deviations）"

patterns-established:
  - "本地 mkdtemp 判据与 CI 同形：host + 发布 tgz 同树 --prefix 安装、双探针 --host，bridge WR-02 真装入才可判绿"
  - "发布字节预证 = /tmp 目录双 hash 存档 + 仓内零 tgz；09-03 以 npm view dist.shasum × 本地 sha1 逐字节收口"

requirements-completed: [VER-03]

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "发布候选文档快照：CHANGELOG dated 首条目（2026-12-01 + D-05 发布同刻叙事）+ README 双语 v2.0 已发布状态句 + ROADMAP :64 SC2 七格口径（文档锚网全绿）"
    verification:
      - kind: unit
        ref: "tests/docs-consistency.test.mjs#⑧ CHANGELOG 首条目版本与 package.json.version 等值，小节名在六类闭集内"
        status: pass
      - kind: other
        ref: "node build/lib/check-pins.mjs --offline → pins: all consistent (line dsh022)"
        status: pass
      - kind: other
        ref: "plan T1 行级 grep 门：roadmap SC2 wording: PASS / changelog dated + readme status anchors: PASS"
        status: pass
    human_judgment: false
  - id: D2
    description: "VER-03 本地回归门：prepack 构建 gates A/B/C + (72 total)、全量 77 注册 fail 0（68/9 与 BUILD.md:16 一致）、check-pins 全绿"
    requirement: VER-03
    verification:
      - kind: other
        ref: "npm run prepack → gates: all passed (A/B/C) + (72 total)"
        status: pass
      - kind: other
        ref: "node --test --test-concurrency=1 tests/*.test.mjs → ℹ tests 77 / ℹ pass 68 / ℹ fail 0 / ℹ skipped 9"
        status: pass
    human_judgment: false
  - id: D3
    description: "一次性 mkdtemp 安装面：dsh 0.2.2-rc.5 宿主安装 + file: 双 add + compat-probe install-ok + row-probe 两行 load（同本包 1.23.0-1.dsh022）"
    requirement: VER-03
    verification:
      - kind: integration
        ref: "plan T3 gate：mkdtemp-install-evidence: PASS（compat-probe install-ok ×2；row-probe: all 2 rows load under dsh 0.2.2-rc.5，隔离宿主树补跑零 finding）"
        status: pass
    human_judgment: false
  - id: D4
    description: "发布字节预证存档：pub-1.23.0-1.dsh022.tgz + pub-tgz.shas 双 hash（供 09-03 与 registry dist.shasum 逐字节对照）"
    verification:
      - kind: other
        ref: "plan T2 gate：pub tgz archived: PASS（shas 两行：sha1 66398c94… / sha512 7e7dc2cc…；仓内零 tgz 残留）"
        status: pass
    human_judgment: false

# Metrics
duration: 12 min
completed: 2026-12-01
status: complete
plan_head_before: 692c45cea2a46eca28b2126d61e2efcee6b7ee7d
plan_head_after: 91f8bab7405ea1797cfb0fdda19212763567edbf
---

# Phase 9 Plan 1: 发布候选 tracer 预飞 Summary

**CHANGELOG 折叠成带执行日日期的 dated 首条目 + README 双语「已发布」状态句 + ROADMAP SC2 七格口径改写，并跑通 VER-03 本机可验证面（gates A/B/C、77 注册 fail 0、pins、mkdtemp 双探针、发布字节 tgz 双 hash 存档）——工作树成为全绿发布候选。**

## Performance

- **Duration:** 12 min
- **Started:** 2026-11-30T19:35:36Z
- **Completed:** 2026-11-30T19:48:19Z（北京 2026-12-01 03:48）
- **Tasks:** 3（1 tracer + 2 证据任务）
- **Files modified（tracked）:** 3（Task 1 原子提交；Tasks 2-3 零 in-repo source diff）+ SUMMARY/STATE/ROADMAP 元数据

## Accomplishments

- 发布候选文档快照（D-07 + SC3 + F-01/F-02）：CHANGELOG 首条目日期 2026-12-01（执行当日，不再保留 2026-11-27）、版本与 package.json 等值、六类小节闭集；README zh:93/en:209 双语 v2.0「已发布」叙事（DOC-01 收口）；ROADMAP :64「4 格矩阵」→ 七格口径，全文旧数字零残留。
- Task 1 tracer verify 四门全绿并复跑端到端：docs-consistency 五件套（version/row-probe/pack-contents/compat-matrix/docs-consistency）`ℹ tests 43 / ℹ fail 0`；`pins: all consistent (line dsh022)`；`roadmap SC2 wording: PASS`；`changelog dated + readme status anchors: PASS`。
- VER-03 本机可验面全量在场：`gates: all passed (A/B/C)` + `(72 total)`；全量套件 `ℹ tests 77 / ℹ pass 68 / ℹ fail 0 / ℹ skipped 9`（与 BUILD.md:16 本地子句 68/9 一致 ⇒ :16 守恒不动）；check-pins 全绿。
- mkdtemp 一次性安装面双探针：compat-probe `install-ok confirmed (dsh 0.2.2-rc.5 satisfies engines.dsh *)`；row-probe `row gsd: dsh-gsd@1.23.0-1.dsh022` + `row gsd-hooks-bridge: dsh-gsd/bridge@1.23.0-1.dsh022` + `all 2 rows load`（隔离宿主树补跑零 finding，见 Deviations）。
- 发布字节预证：`npm pack` 产出 `dsh-gsd-1.23.0-1.dsh022.tgz`（4,882,261 B / 985 files），sha1/sha512 双 hash 存档 `/tmp/gsd09-evidence/pub-tgz.shas`，tgz 本体移入 `/tmp/gsd09-evidence/pub-1.23.0-1.dsh022.tgz`；仓内零 tgz、零 node_modules 残留。

## Task Commits

Each task was committed atomically:

1. **Task 1 (tracer): 发布候选文档快照** - `91f8bab`（docs(09-01)）——CHANGELOG/README/ROADMAP 三文件原子提交
2. **Task 2: 本地 VER-03 回归门** - 零 in-repo source diff（证据全入 `/tmp/gsd09-evidence/local-regression.txt` + `pub-tgz.shas` + `pub-1.23.0-1.dsh022.tgz`）——无 commit（evidence-only，按 plan 口径）
3. **Task 3: mkdtemp 安装面** - 零 in-repo source diff（证据入 `/tmp/gsd09-evidence/mkdtemp-evidence.txt`）——无 commit（evidence-only）

**Plan metadata:** 最终元数据提交（SUMMARY + STATE + ROADMAP）——见下方完成格式。

## Evidence（判据 = stdout 标记行，exit code 永不作判据）

| 证据文件 | grep 判据 | 抽样行（field sample） |
| -------- | --------- | --------------------- |
| `/tmp/gsd09-evidence/local-regression.txt` | `gates: all passed (A/B/C)`、`(72 total)`、`ℹ fail 0`、`pins: all consistent (line dsh022)` | `gates: all passed (A/B/C)`；`build: fetched @opengsd/gsd-core@1.23.0, copied 76 trees, rewrote paths in 295 files, injected notes into 72 skills (72 total)`；`ℹ tests 77` / `ℹ pass 68` / `ℹ fail 0` / `ℹ skipped 9`（×2 次实跑）；`pins: all consistent (line dsh022)` |
| `/tmp/gsd09-evidence/pub-tgz.shas` | 恰 2 行：`sha1 <40hex> <basename>` / `sha512 <128hex> <basename>` | `sha1 66398c94dc2cfc24c60e547844ccdce65d8a8fbc dsh-gsd-1.23.0-1.dsh022.tgz` / `sha512 7e7dc2cc2b424ad356b67eb6a2e3995d9db85afebc84bc85084a284f92ec5314043c3249c26129d3dba29444aa070e2ca4a9ef74177fd980903103736e30032a dsh-gsd-1.23.0-1.dsh022.tgz` |
| `/tmp/gsd09-evidence/mkdtemp-evidence.txt` | `install-ok`、`gsd-hooks-bridge`、`1.23.0-1.dsh022`、`row-probe: all 2 rows load` | `compat-probe: install-ok confirmed (dsh 0.2.2-rc.5 satisfies engines.dsh *)`（×2）；`row gsd: dsh-gsd@1.23.0-1.dsh022` / `row gsd-hooks-bridge: dsh-gsd/bridge@1.23.0-1.dsh022`；`row-probe: all 2 rows load under dsh 0.2.2-rc.5 (host /tmp/dsh-uat-host-fJ0b/...)` |

Task 1 verify 四门（行级 gate 原文照抄 plan `<automated>` 块执行）：

- `node --test --test-concurrency=1 tests/version.test.mjs tests/row-probe.test.mjs tests/pack-contents.test.mjs tests/compat-matrix.test.mjs tests/docs-consistency.test.mjs` → `ℹ tests 43 / ℹ pass 43 / ℹ fail 0 / ℹ skipped 0`（commit 后 tracer gate 复跑同值）
- `node build/lib/check-pins.mjs --offline` → `pins: all consistent (line dsh022)`
- ROADMAP :64/:170 行级 gate → `roadmap SC2 wording: PASS`（:64 已与 :170 逐字一致）
- CHANGELOG dated + README 状态句行级 gate → `changelog dated + readme status anchors: PASS`（dated 条目位于 :9、README zh「当前版本」位于 :93）

## Files Created/Modified

- `CHANGELOG.md` — 四条 `### Changed` bullet 折叠入 dated 首条目；:13 D-05 行改为「已随 `1.23.0-1.dsh022` 发布同刻执行——先证新版本可读再 deprecate，消息指向当刻真实存在的 `1.23.0-1.dsh022`」；`## [Unreleased]` 头保留、其下零 bullet
- `README.md` — zh:93 / en:209 两行状态句双语改写为 v2.0 已发布叙事（引擎 `@opengsd/gsd-core@1.23.0` + `read_context_budget` 随版本发布 + 对照表行先导 `1.23.0-1.dsh022`）；:56-71 上下文预算段、:1-4 徽章区、裸名安装行、对照表 12 行零改动（③⑤⑨⑫⑰⑳ 锚全绿）
- `.planning/ROADMAP.md` — :64 SC2 由「4 格矩阵」改写为七格口径（唯一改写点）；Phase 9 `**Plans**` 1/4 plans executed + Wave 1 `[x]` 勾选
- `/tmp/gsd09-evidence/{local-regression.txt, pub-tgz.shas, pub-1.23.0-1.dsh022.tgz, mkdtemp-evidence.txt}` — runtime-only 证据，不入 git

## Decisions Made

- CHANGELOG 折叠形态与 D-05 现实叙事（见 key-decisions ①；docs-consistency ⑧ 与两个行级 grep 门当天夹闭）
- BUILD.md:16 守恒（实跑 68/9 与 :16 完全一致，本 phase 零 test 增量 ⇒ 不动）
- Task 3 证据面补齐为 CI 同形隔离宿主树（Rule 3 auto-fix，源码零改动，见 Deviations）

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] mkdtemp gate 的 row-probe 调用缺 `--host` 隔离宿主树接线（bridge WR-02 真装入在 profile-only `file:` 安装下必红）**

- **Found during:** Task 3（mkdtemp 安装面）
- **Issue:** plan 的 Task 3 `<automated>` gate 块逐字执行后打印 `mkdtemp-install-evidence: PASS`（其 grep 判据 install-ok / gsd-hooks-bridge / 1.23.0-1.dsh022 均可满足），但 row-probe 输出含一条真实 finding：`row-probe: row-load — row gsd-hooks-bridge (dsh-gsd/bridge): cannot import dsh-gsd/bridge`（exit 2）。根因：profile-only `file:` 安装不包含桥包 `@deepseek-ai/dsh-hooks-claude-code` 的宿主 peer（`@deepseek-ai/dsh-llm` 等），WR-02 的 bridge 模块真装入判定在「两行 load」语义下不成立——plan gate 的 grep 面没有覆盖这条 finding（假绿通道）。
- **Fix:** 零源码改动。补跑 compat-matrix.yml:56-72（read_first 点名文件）的 CI 同形序列：宿主 `@deepseek-ai/dsh@0.2.2-rc.5` 与发布 tgz `/tmp/gsd09-evidence/pub-1.23.0-1.dsh022.tgz` 同树 `--prefix` 安装到一次性目录，随后 compat-probe 与 row-probe 均带 `--host <隔离树>` 执行。
- **Files modified:** 无（evidence-only 补跑；plan gate 块本身按原文逐字执行、未改写）
- **Verification:** 补跑输出 `compat-probe: install-ok confirmed (dsh 0.2.2-rc.5 satisfies engines.dsh *)` + `row-probe: all 2 rows load under dsh 0.2.2-rc.5 (host ...)`（零 finding）；mkdtemp-evidence.txt 如实保留首跑 finding 行与补跑零 finding 行；判据环境（CI_HOME + 隔离宿主树）已清理；真实 `~/.dsh` 零触碰（profiles 仍仅 `web`）。
- **Committed in:** 无 commit（evidence-only task）——出账为 SUMMARY 本偏差条 + STATE.md Phase 09 决策。

---

**Total deviations:** 1 auto-fixed（1 blocking/evidence-path，Rule 3）
**Impact on plan:** 证据面从「gate grep 判绿」收紧到「两行真装入零 finding」；无 scope creep、无源码改动、无外部动作。plan 后续本机重跑同款 gate 时建议沿用 `--host` 隔离树接线（口径与 compat-matrix.yml 一致）。

## Issues Encountered

- 无阻塞问题。`npm install @deepseek-ai/dsh@0.2.2-rc.5` 报告 77 条 audit findings（76 moderate / 1 high）为宿主包既有依赖面，与本 plan 无关（本包零新增第三方依赖，T-09-SC），不处置、不出账。

## Threat Flags

none — 本 plan 产物无新网络端点 / auth 面 / 文件访问面；threat_model T-09-01/T-09-02 的缓解（标记行判据、tgz 双 hash 存档、mkdtemp 一次性环境）全部落地。

## Next Phase Readiness

- 工作树 = 全绿发布候选：CHANGELOG/README/ROADMAP 三文件改写已提交（`91f8bab`）、本地 VER-03 门全套标记在场、发布字节 tgz 与双 hash 已存档 `/tmp/gsd09-evidence/`。
- 09-02 可直接站立：push（remote `eee1145` 是本地祖先、165 commits ahead 快进场景无分叉）→ GHA 七格 first-green 硬闸 → npm login 检查点 → publish；发布后 09-03 以 `npm view dsh-gsd@1.23.0-1.dsh022 dist.shasum` × `pub-tgz.shas` 的 sha1 逐字节对照收口。
- 提醒（不阻塞）：Task 3 plan gate 的本地 row-probe 形态缺 `--host` 接线（本 SUMMARY 已出账），09-03 的 3091 换装复核按 compat-matrix 隔离宿主树形态执行即可。

## Self-Check: PASSED

- Task 1 commit `91f8bab` 为 HEAD 祖先：FOUND（`git merge-base --is-ancestor`）
- CHANGELOG/README/ROADMAP 三文件在场且标记行在场：FOUND（`2026-12-01` dated 条目 :9、`当前版本` :93、`:64` 七格口径）
- /tmp/gsd09-evidence/ 四件证据物在场：FOUND
- commits 计数来自 plan ledger（.git/gsd-plan-head-before-09-01）：`git rev-list --count 692c45c..91f8bab` = 1（MEASURED）

---

*Phase: 09-real-uat*
*Completed: 2026-12-01*
