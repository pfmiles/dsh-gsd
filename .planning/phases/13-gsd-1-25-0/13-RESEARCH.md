# Phase 13: GSD 1.25.0 追齐 - Research

**Researched:** 2026-12-14
**Domain:** 包内引擎版本升级（@opengsd/gsd-core 1.24.0 → 1.25.0）+ canonical 锁定取证 + 全链锁步
**Confidence:** HIGH

## Summary

本 phase 是纯基础设施升级：把 vendored 引擎从 `1.24.0` 追平到 `1.25.0`，canonical 双哈希锁定先行（THIRD-PARTY-NOTICES 行），三档取件（① GSD_TARBALL / ② .build-cache / ④ 在线 npm pack）构建取证 + gates A/B/C，然后全链锁步（build.mjs 默认值、pins/package/tests/CHANGELOG/compat-matrix/BUILD/README）。**本轮 = 执行轮**（1.24 轮同型第 2 次；playbook §3-B.4 判定：代码从零执行，差异清单驱动 13-DIFFS tier 标注）。

**三件新事实（相对 1.24 轮，全部现场实测）：**
1. **skills 72→73**：上游新增 `gsd-autopause` skill（`ls up*/package/skills` 现场 diff）→ 计数旋转必做（run-gates gate C 是 fail-closed fail=2 门:72 号硬编码 + README 双语 72 + BUILD 76/72）。
2. **hooks/hooks.json 上游有变**（三处）：`Read|Grep|Bash` matcher 扩入 3 个 `mcp__lean-ctx__ctx_*` 工具名、新增 `clear` matcher（→ gsd-resume-hook.js）、`SubagentStop`/`Stop` 组追加 `gsd-pause-hook.js`。→ 按 playbook §3-B.3「注册面判定」要求落地:DSH 侧 `build/assets/gsd-hooks.json`（tracked、手工维护)零改动 + 显式承保（autopause 特性 DSH 侧惰性复制、不接线——Loader 无 clear/Stop 事件通道。
3. **版本串文法锁点（Phase 13/14 的临界张力）**：目标字面 `1.25.0-1` 是无 `.dsh<line>` 后缀的新方案形态；`check-pins.mjs:28-33 parseVersion` 现正则**硬等** `-<rev>.dsh<ddd>`，(d) `if (!pv) finish(2,'invalid version format')` → `1.25.0-1` 必 exit 2，且 (e) 行解析 `pins.lines[pv.line]` 无行可查。而 CONTEXT 锁定「本 phase 仅在 REPO 落该字面」+「check-pins exit 0」，同时「文法重写/pins 行指示字段归 Phase 14」——**三锁不可同真**。本 phase 的可行性解（详见 §Version-String Tension）：13-03 把「最小文法共生」提前落地（parseVersion 双形态受理 + pins 顶层 `currentLine` 指示 + check-pins (e) 双路径），whitelist 收紧与文档面留 Phase 14；该提前量在 13-03 显式 FLAGGED 并承接 VER-01/02。

**Primary recommendation:** 严格按锁定切分 13-01(UPG-01) → 13-02(UPG-02) → 13-03(UPG-03) 串行执行；13-02 拆出「gate C 前置片旋转」（run-gates.sh 72→73,唯一 fail-closed 计数门，否则三档构建必 exit 2）——这与「计数旋转归 13-03」的表面切分冲突，但门嵌在 build 证据源内、不可后置，以 FLAGGED 例外记入 13-02。

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- 版本与差异面：目标版本串 `1.25.0-1`（rev 保留为 bug 修订位，`.dsh<line>` 后缀在新方案版不再出现）；本 phase 仅在 REPO 落该字面，不发布。
- 差异定级两分支：每类差异必须落入「纯引擎升级直追平」或「DSH 方言等效 / 显式承保」之一；DSH 方言承保须显式并附证据链接。
- canonical 唯一事实源 = registry.npmjs.org 回执（写入前重查）；本机 npm 镜像只作取件途径、不作事实源。
- THIRD-PARTY-NOTICES.md 新版本行置于旧行之上，旧行与协议段逐字节不动。
- 三档取件各至少一次构建 exit 0 且 stdout 含 `gates: all passed (A/B/C)`、gate A 双锚 `fetched == staged == 1.25.0`；①/② 档取件字节逐字节双哈希等于 canonical。
- 全链锁步：build.mjs 默认 `GSD_VERSION` → pins.json（version + matrix.gsd 轴 `[1.25.0, 1.24.0]`）→ package.json → tests 锚点 → CHANGELOG 新 dated 首条目（== pkg.version）→ compat-matrix 七格字面；`check-pins --offline` exit 0。
- 旧版本串白名单宇宙 = CHANGELOG 历史 + version.test 回归样本（文法重写归 Phase 14，本 phase 不提前改）。
- 若 skills / hooks 计数变化：run-gates.sh gate C、README 双语字面、BUILD.md 锚同波旋转到位。
- 执行契约（LSUS-G）：波内零 git 写，波界后按计划分组原子提交；不 `git add -A`。

### Claude's Discretion
- 具体代码修改形态、commit 切分粒度、单测与 gate 实现细节由实现者裁量，但必须满足本文件锁定判据与 ROADMAP Phase 13 成功判据 1–5。

### Deferred Ideas (OUT OF SCOPE)
- 发布面（npm publish / GitHub Release / baseline tag）→ Phase 15。
- 版本串文法改动、pins 行指示字段、文档面字样 → Phase 14。
- dshmarket 条目与旧版本 deprecate：本轮不动（用户裁定）。
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| UPG-01 | 以 1.25.0 canonical tarball 双解包 `diff -rq` 为唯一事实源，产出差异清单并逐行 tier 标注（实测/静态推断/未实测）——skills 数量变化、`hooks/hooks.json` 字节比对、`references/context-budget.md` 阈值字节、新 env / 命令行形态 / 宿主联动新特性；每类明确落入「纯引擎升级直追平」或「DSH 方言等效 / 显式承保」两分支 | §Canonical Facts（双哈希 VERIFIED）；§Diff Census（403=378+25 现场）；§Bridge-Face Differences（7 变更 + 2 新增 hook）；§F-1..F-9 Anchor Census |
| UPG-02 | `dist.shasum`/`dist.integrity` 以 registry.npmjs.org 核对后先行写入 NOTICES 新版本行（新增在旧行之上、旧行与协议段逐字节不动）；三档取件各至少一次构建 exit 0 + `gates: all passed (A/B/C)` + gate A 双锚；①/② 档逐字节双哈希等于 canonical | §Canonical Facts；§Package Legitimacy Audit（SUS=too-new → canonical 双哈希为 disposition）；§三档取件形态（BUILD.md:459-461 权威描述 + 10-02-PLAN 先例） |
| UPG-03 | 全链锁步：build.mjs 默认 GSD_VERSION → pins.json（version + matrix.gsd 轴）→ package.json → tests 锚点 → CHANGELOG 新 dated 首条目（== pkg.version）→ compat-matrix 七格字面；check-pins --offline exit 0；旧版本串白名单宇宙 = CHANGELOG 历史 + version.test 回归样本；计数有变时 run-gates gate C、README 双语、BUILD.md 锚同波旋转 | §Version-String Tension（最小文法共生提前的可行解）；§F-1..F-9 Anchor Census（逐文件行号表）；§计数旋转面（run-gates 4 字面 / README 9 处 / BUILD 15 锚 / build.mjs 4 注释） |

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| 引擎取件与校验 | 构建管线（build.mjs + checkTarballIntegrity） | NOTICES（SBOM canonical 真值） | 三档取件单一入口 + fail-closed 双哈希；LOCK 顺序由 `no record` exit 2 强制 |
| 版本真值 | 静态资产（build/assets/pins.json） | package.json（执行真值） | check-pins 裁定 pins 为单一真值源、package 为执行真值；漂移 exit 2 |
| 产物树生成 | 构建管线（全树再生） | — | skills/gsd-core/hooks/config/scripts 全部 gitignored 再生；计数由构建成功行动态打印 |
| DSH 桥接注册面 | 静态资产（build/assets/gsd-hooks.json） | 构建拷贝（config/gsd-hooks.json） | 上游 hooks.json 变化不自动流入；注册面改动必须显式、本 phase 决策零改动 |
| 桥接 hook 行为 | hooks/（产物树）+ tests/（payload 回归） | — | wheel 载荷 + 一次性 profile 探针；宿主级行为 tier=未实测 显式声明 |
| 版本锚守卫 | tests/ + check-pins.mjs | CI compat-matrix（七格） | 全链锁步的机器门；旧版本串白名单宇宙恰两文件 |
</phase_requirements>

## Canonical Registry Facts（2026-12-14 现场核对，[VERIFIED: npm registry]）

`npm view @opengsd/gsd-core@1.25.0 dist.shasum dist.integrity version --registry=https://registry.npmjs.org/` 当场回执（写入前已按锁定重查）：

- `dist.shasum` = `8ff7e954dc5b5d42011e2d18b37dd20ef6fb1937`
- `dist.integrity` = `sha512-m6A+LTZXxw7YI2+p6dxG32o0g5Fnb+X50+xFf/HOiX1fCiLEMNrOIgMx8n9IanN0wIsRK3FpHEavXuCoFsRvwQ==`
- `version` = `1.25.0`

`npm pack @opengsd/gsd-core@1.25.0 --registry=https://registry.npmjs.org/`（/tmp/gsd13-evidence/opengsd-gsd-core-1.25.0.tgz，6,793,815 bytes）node:crypto 复算：sha1 == `8ff7e954dc5b5d42011e2d18b37dd20ef6fb1937` ✓、sha512(base64) == `6Rf…` 前缀完整形 `m6A+LTZXxw7YI2+p6dxG32o0g5Fnb+X50+xFf/HOiX1fCiLEMNrOIgMx8n9IanN0wIsRK3FpHEavXuCoFsRvwQ==` ✓。**与回执逐字节一致 → 解除候选，可直接写入 notices 行**。

## Package Legitimacy Audit

| Package | Registry | Published | Downloads | Source Repo | Verdict | Disposition |
|---|---|---|---|---|---|---|
| @opengsd/gsd-core | npm (registry.npmjs.org) | 2026-12-12 | 23,545/wk | github.com/open-gsd/gsd-core | **SUS**（only signal: too-new） | Approved（canonical 双哈希为处置） |

理由：升级目标 = 已 vendored 的同官方项目的新版本（自举引擎本身），1.24 轮同 verdict 同处置先例（10-RESEARCH §Package Legitimacy Audit）。处置 = canonicaaal 双哈希锁定 + `/tmp` 证据 + build 内置 checkTarballIntegrity fail-closed；不需要 blocking-human checkpoint（升级路径即验证本身，用户裁定本 phase 无需人类决策）。

## Diff Census（canonical 双解包 `diff -rq` 现场，2026-12-14）

基线 = `.build-cache/opengsd-gsd-core-1.24.0.tgz`（= 当前 vendored 形态来源）解包 up124；1.25.0 canonical tgz 解包 up125：

- **diff 总 403 行 = `378 Files differ` + `25 Only in up125`；`Only in up124` == 0**（纯增面，零删除）——全部现场留 `/tmp/gsd13-evidence/13-research-diff.txt`。
- 新增文件：`skills/gsd-autopause/`（新 skill）、`holes/gsd-pause-hook.js`、`hooks/gsd-resume-hook.js`、`hooks/lib/{autopause-cli,autopause-shared,shell-tool-command}.js`（+dist 同名三件）、`commands/gsd/autopause.md`（新 `/gsd:autopause` command）、`gsd-core/bin/lib/{git-commit-timeout,review-read-check}.cjs`、`gsd-core/references/{executor-ready-ids-gate,executor-state-sections}.md`、`gsd-core/workflows/plan-phase/steps/agent-teams-check.md`、`scripts/` 3 个 lint 脚本 + static-checks 4 件、`pi/package-skills/gsd-autopause`。

### 关键字节面
- `skills`：72 → **73**（+gsd-autopause）；1.24→1.25 内容变化 8 份将逐份在 13-DIFFS 列出（执行期 diff 列表）。
- `hooks/hooks.json`：**DIFFER**（三处）：`Read|Grep|Bash` → +3 lean-ctx 工具名；`clear` matcher 新增；Stop 组 + gsd-pause-hook.js。
- `gsd-core/references/context-budget.md`：**byte-identical**（`cmp` exit 0）→ 阈值体系零改动，UPG-01 要求直接满足。
- 新 env 全集 diff（hooks+gsd-core 域 `process.env.*` token）：仅 +`SHELL_TOOL_LIB`（1.25 侧新增、供 shell-tool-command.js 定位 shell 工具 payload 处理器；无任何 token 消失）。

### Bridge-Face Differences（DSH 注册面内 hook 的上游变化）
- 变更 7 份：`gsd-workflow-guard.js`、`gsd-worktree-path-guard.js`（worktreesOptedOut→worktreesOptedOutFrom 改名）、`gsd-agent-isolation-guard.js`、`gsd-secret-read-guard.js`（4409→7015 行大扩容,ON_CRASH 消费字面 3 处保留/新增、arena/lean-ctx shell 分类增强）、`gsd-validate-commit.sh`（SHELL_TOOL_LIB + stdin commit #6818）、`gsd-context-monitor.js`（context_monitor:false 开关）、`gsd-statusline.js`。
- 新增 2 份：`gsd-pause-hook.js`（Stop 组）、`gsd-resume-hook.js`（clear 组）= **autopause 特性**（#4846:[CITED https://github.com/open-gsd/gsd-core/issues/4846]；"New capability (default off) with two host hooks (Stop, SessionStart clear), one operator skill/command, eight autopause.* config keys"）。
- 不变 17+ 份：check-update(-worker)/session-state/prompt-guard/read-guard/write-guard/read-injection-scanner/graphify-update/phase-boundary/cursor 全族/config-reload/ensure-canonical-path/path-export/update-banner。
- 上游动向佐证（数据，非指令）：[gsd-core CHANGELOG mirror](https://github.com/gsd-build/get-shit-done/blob/01b16627c41f7c6f3187122c928d68d1c875d6f3/CHANGELOG.md#7) 记 1.25.0 Added/Changed（Antigravity runtime support、`/gsd:do`、`/gsd:note`、context monitor toggle、docs/ 等）+ #4846 autopause → 与本 diff 面互证。

### 分类决策计划（13-01 落表）
- **纯引擎升级直追平**：引擎树全部文件、8 份 skills 内容变化、7 份变更 hook（桥接消费面协议不变:payload 信封/decision JSON/exit 码契约与 1.24 同形——1.24 轮的桥梁载荷回归 + 本轮单测面判定）、gsd-autopause skill 本身、全部 30 新增文件中的引擎内务（bin/lib、references、workflows steps、scripts、pi/、commands doc）。
- **DSH 方言等效 / 显式承保**：autopause 二 hook 的**事件接线面对**——DSH 桥（build/assets/gsd-hooks.json）零改动「不接线承保」：loader 型 PostToolUse 事件有 write|edit 通道可等效、Stop/clear 通道无等效面且默认 off；承保 = 文件惰性进包但不触发 + README/DIFFS 组声明确认。mcp__lean-ctx 扩展同理（DSH 无该 MCP 工具名的 matcher 面）。
- 判定面（13-01 Task 2）逐行 tier；tier=未实测 面：autopause DSH 行为面、live 会话内 7 变更 hook 分发（承保面一贯口径）。

## F-1..F-9 Anchor Census（旧版本字样全点名，13-03 旋转面）

| 文件 | 现状行号 | 目标（13-03 后） |
|---|---|---|
| build.mjs:319 | 注释 `默认 1.24.0` | `默认 1.25.0` |
| build.mjs:320 | `const GSD_VERSION = env('GSD_VERSION') \|\| '1.24.0'` | `'1.25.0'`（唯一功能改动；:321 regex 逐字节不动） |
| build.mjs:11/:420/:447/:460 | 注释 72/76/72×1/72 total | 73/77/73×1/73 total（纯注释，存真性） |
| build/assets/pins.json:3 | `"version": "1.24.0-1.dsh022"` | `"1.25.0-1"` |
| build/assets/pins.json matrix.gsd | `["1.24.0","1.23.0"]` | `["1.25.0","1.24.0"]` |
| build/assets/pins.json | （无顶层行指示） | **新增 `"currentLine": "022"`**（最小文法共生的行解析源，FLAGGED VER-02 提前片） |
| package.json:3 | `"1.24.0-1.dsh022"` | `"1.25.0-1"` |
| package.json:4 description | `(72 skills, …)` | `(73 skills, …)` |
| tests/version.test.mjs:53/:54 | `1.23.0-1.dsh022`/`1.24.0-1.dsh022` true | `1.24.0-1.dsh022` true（回归档）、`1.25.0-1` true（新方案）、`1.23.0-1.dsh022` false（离轴样本）、新增新方案非法样本进入 ② 组 |
| tests/docs-consistency.test.mjs:139/:160/:400 | `1.24.0-1.dsh022` | `1.25.0-1` |
| tests/notices-consistency.test.mjs | ROW_1240 canonical + 3 old + build.mjs 默认 1.24.0 + cache 1.24.0 | ROW_1250 canonical + 4 old（1.24.0 入围） + 默认 1.25.0 + cache 1.25.0 |
| tests/upgrade-surface.test.mjs:48-:65 | 72×2 asserts + titles | 73×2（titles 注释同转） |
| tests/run-gates.sh:95-:98 | gate C `!= "72"` + 消息 + :16/:81 注释 | 73（**前置片：13-02 Task 1 先转，否则三档构建 gate C exit 2**） |
| CHANGELOG.md | `## [Unreleased]` 空 + `## [1.24.0-1.dsh022] - 2026-12-03` 首 | 新 dated 首条目 `## [1.25.0-1] - <执行当日>`（== pkg.version），历史零改写 |
| BUILD.md:10/:14/:23/:29/:38/:40/:42/:140/:141/:149/:162/:166/:178/:179/:202 | `1.24.0` 引擎字面 ×15（含 :178/:179/:202 版本串 `1.24.0-1.dsh022`）| 全部 `1.25.0` / `1.25.0-1`；:149 canonical 记录表增新行（1.25.0 双哈希）；:29 实测三数（77 trees / N files / 73 total）取 13-02，N 实测 |
| README.md(:7/:12/:20/:31/:86 zh + :112/:117/:125 en) | `72` 技能计数 | `73`（hook 17 处不动；README 仍零版本串） |
| locale/en.json + zh.json description | `72` | `73` |
| .github/workflows/compat-matrix.yml:26-:32 | 七格 6×`gsd:"1.24.0"` + 1×`gsd:"1.23.0"` | 6×`1.25.0` + 1×`1.24.0`（:17-:24 散文「1.23.0 引擎」改「1.24.0 引擎」同波） |

## 三档取件与构建机制（BUILD.md 权威形态 + 1.24 轮证据先例）

- ② 档：`.build-cache/opengsd-gsd-core-1.25.0.tgz` 命中（裸 `GSD_VERSION=1.25.0 node build.mjs`）；① 档：`GSD_TARBALL=<abs>` 显式；④ 档：缓存移开、env 未设 → 在线 `npm pack`（无内置完整性门,事后对 `.gsd-build-tmp/opengsd-gsd-core-1.25.0.tgz` 双哈希是唯一字节判据）；② 档缓存「移开→构建→`;` 无条件归位→复算」单块串行禁 trap。
- 成功形态（本版期待）：`fetched @opengsd/gsd-core@1.25.0, copied 77 trees, rewrote paths in N files, injected notes into 73 skills (73 total)` + `gates: all passed (A/B/C)`；N 实测（1.24 轮=298，本轮以 13-02 实测为准并写入 BUILD.md:29 + CHANGELOG 条目联动）。
- gate A 双锚：`gsd-core/VERSION`==`1.25.0` ∧ `runtime-identity --raw`==`{"packageName":"@opengsd/gsd-core","version":"1.25.0"}`（13-02 取证）。
- LOCK 序：notices 行先行（否则 checkTarballIntegrity `no record … exit 2`）→ build.mjs 默认值切换在 13-03；13-02 全链显式 `GSD_VERSION=1.25.0` env 驱动（默认仍 1.24.0 属中间态,SUMMARY 写明）。

## Version-String Tension（13-03 FLAGGED 决议,执行依据）

三锁不可同真（详 Summary）；**选取最小违面**：13-03 在 `build/lib/check-pins.mjs` 落地「最小文法共生」——`parseVersion` 双形态受理（旧形态行为不变；新形态 `<gsd-ver>-<rev>` → `{gsd, rev, line: null}`）、`validateVersion` 新形态 → 轴判定、`main()` (e) 段行解析双路径（`pv.line ?? pins.currentLine`，缺指示器 fail-closed exit 2）、:244 输出行 `line dsh${…}` 适配；**pins.json 顶层新增 `currentLine: "022"`**（VER-02 提前片）；whitelist 收紧、validate 全套样例重写、README/BUILD 文档口径仍归 Phase 14（VER-01/03）。13-03 Task 1 显式 FLAGGED + SUMMARY/报告点名,Phase 14 执行者读 13-03-SUMMARY 改 FINAL 语法时把本片并入（避免重复劳动）。

## Standard Stack

| Library | Version | Purpose |
|---|---|---|
| node（执行环境） | v26.15.0 | 本机运行时（原 build 机制与 v24 相容） |
| node:crypto | 内置 | 双哈希唯一复算引擎（勿用管道类工具——本机 xxd 间歇 SIGKILL 前例） |
| node:test | 内置 | 全量守卫（99 registered） |
| npm（取件） | 本机 | `npm view`/`npm pack`，canonical 一律显式 `--registry=https://registry.npmjs.org/` |

无新依赖、无 hand-roll 面。

## Common Pitfalls（1.24 轮 + 本轮特有）

1. **首步倒序**：先动 build.mjs 默认值再补 notices → `no record` exit 2（机制不是故障）；13-02 顺序 = 重查→行→缓存→rm staging→三档。
2. **gate C 计数门前置**：run-gates.sh `!= "72"` 是嵌在 build 内的 fail-closed 门，73 skills 树必 exit 2 → 13-02 必须先转 gate C（FLAGGED 例外）。
3. **空心绿**：单独跑 run-gates.sh / 伪造 staging 根不计证据——只认 `node build.mjs` stdout 的 gates 行。
4. **镜像≠canonical**：`npm pack` 不传 `--registry` 吃镜像；证据行记录实测 registry。
5. **staging 残留**：忘 `rm -rf .gsd-build-tmp` → fetched==new / staged==old 假红。
6. **④ 档窗口期并发**（WR-01）：归位用 `;` 不用 trap。
7. **stats 字面反噬**：改 matrix.gsd[0] 会把 build-smoke 产物树重建回旧引擎（playbook #9）；compat-matrix 另 7 字面格。
8. **文法共生面**：parseVersion 变体不得改 ② 组语义词/不得动 validateVersion 旧形态语义；新增断言只往既有 test() 内加（registered 计数 99 不漂移、BUILD.md:16 活体计数不转）。
9. **tier 诚实性**：宿主级/autopause DSH 行为面 tier=未实测 显式声明，不写实测。
10. **N 实测**：`rewrote paths in N files` 必须当轮实测；CHANGELOG bullet 与 BUILD.md:29 与 build-docs-rotation ② 三处同值（机器锚联动）。

## Environment Availability

| Dependency | Required By | Available | Notes |
|---|---|---|---|
| registry.npmjs.org | UPG-02 写入前重查/①④ 档 | ✓（本会话 npm view/pack 实测 exit 0） | 失联则按 L1/L3 诚实降级协议停，不降级镜像 as canonical |
| node v26.15.0 + npm | 构建/测试/取件 | ✓ | 现场实测 |
| /tmp/gsd13-evidence | 证据目录（仓库零残留） | ✓（已建） | CONTEXT v2.1 惯例 |
| .build-cache 1.23.0/1.24.0 tgz | diff 基线 + 回归档 | ✓ | 现状在场 |

## Validation Architecture

### Test Framework
| Property | Value |
|---|---|
| Framework | node:test（`node --test --test-concurrency=1`；`--test-concurrency=1` 不可省），Node v26.15.0 |
| Config file | 无独立配置 — package.json scripts `test`（globs `tests/*.test.mjs`）；prepack = `node build.mjs && node --test …` |
| Quick run command | `node build/lib/check-pins.mjs --offline && node --test --test-concurrency=1 tests/version.test.mjs tests/docs-consistency.test.mjs tests/notices-consistency.test.mjs tests/build-docs-rotation.test.mjs tests/upgrade-surface.test.mjs tests/on-crash-chain.test.mjs tests/compat-matrix.test.mjs tests/rewrite-map.test.mjs tests/context-budget.test.mjs tests/pack-contents.test.mjs tests/row-probe.test.mjs tests/bridge-gate.test.mjs` |
| Full suite command | `npm test`（现 99 registered；本 phase 零新增 test() 注册） |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|---|---|---|---|---|
| UPG-01 | diff census / tier 表 / 两分支 | source assertion | 13-01 inline gates（diff 计数 + 表关键字 + tier/分支列 grep） | ✅ 计划内 gate（无新 test 文件） |
| UPG-02 | notices 行 byte-exact + 双哈希 + 三档 gates | smoke → unit | `node build.mjs`（三档）+ node:crypto 复算 + 13-02 inline gates | ✅ notices-consistency（13-03 旋转后） |
| UPG-03 | 全链锁步 + check-pins + 白名单 | unit + gate | `check-pins --offline` + version/docs-consistency/notices-consistency/build-docs-rotation/upgrade-surface + full suite | ✅ |
| UPG-03 计数 | gate C / README / BUILD 锚旋转 | source assertion | 13-03 inline grep gates（零残留 + 新字面计数） | ✅ |

### Sampling Rate
- **Per task commit:** quick run + 该计划 inline gates
- **Per plan wave:** full suite + 至少一档真实构建（build-smoke 真跑）
- **Phase gate:** full suite green（fail 0）+ check-pins --offline exit 0 before verify-work

### Wave 0 Gaps
None — 既有守卫体系全覆盖本 phase 判据面（13-01/02/03 inline gates 沉淀于 phase 文档，无新测试文件以免 BUILD.md:16 活体计数联动）。

## Security Domain

### Applicable ASVS Categories（L1）
| ASVS Category | Applies | Standard Control |
|---|---|---|
| V5 Input Validation | yes | GSD_VERSION 格式 regex(:321 不动)+ parseVersion（13-03 双形态,whitelist 收紧留 P14）|
| V6 Cryptography | yes | node:crypto sha1+sha512 双哈希;notices canonical 行 fail-closed |
| V10 Malicious Code | yes | package legitimacy SUS(too-new)→canonical 双哈希 disposition;供应链投毒面由字节判据 + diff 审查承保 |

### Known Threat Patterns
| Pattern | STRIDE | Standard Mitigation |
|---|---|---|
| 镜像投毒/错档 tgz | Tampering | 双哈希 == registry 回执;判据是字节不是来源 |
| staging 残留合并 | Spoofing | 构建前 rm -rf .gsd-build-tmp + post-staging gate + gate A 双锚 |
| 空心绿冒充 gates | Repudiation | 证据只认 build stdout 的 gates 行;tee 留证 |
| 文法共生引入 validate 语义漂移 | Tampering | 旧形态行为逐字节不动;② 组断言原样;新增断言仅扩面 |

## Open Questions (RESOLVED)

1. canonical 回执是否仍候选 — RESOLVED：2026-12-14 registry.npmjs.org 现场重查 + tarball 双哈希逐字节命中 → 可写入。
2. hooks.json 注册面判定 — RESOLVED：上游有变（3 处）→ DSH 侧零改动 + 显式承保（autopause 不接线、lean-ctx matcher 无 DSH 面）。
3. 版本串文法锁点（P13 落 1.25.0-1 vs check-pins 硬门 vs 文法归 P14）—— RESOLVED（FLAGGED）：最小文法共生提前进 13-03（parseVersion 双形态 + pins.currentLine + (e)/(d) 双路径）；whitelist 收紧留 P14。
4. 计数旋转与三档取证的序 — RESOLVED（FLAGGED）：run-gates gate C 前置片进 13-02 Task 1（fail-closed 门嵌在证据源内）；README/BUILD 面归 13-03。
5. SHELL_TOOL_LIB / context_monitor:false 等 1.25 新配置面 — RESOLVED：纯引擎升级（内嵌于 hooks/lib 与 gsd-context-monitor.js,随全树拷贝进包,无 DSH 注册面动作）。

## Sources

### Primary (HIGH confidence)
- registry.npmjs.org `npm view` 1.25.0 回执（本会话现场）
- `.build-cache` 1.24.0 tgz 与 1.25.0 canonical tgz 双解包 `diff -rq`（/tmp/gsd13-evidence/13-research-diff.txt）
- 本仓 tracked 源码现场读：check-pins.mjs / version.test.mjs / notices-consistency.test.mjs / docs-consistency.test.mjs / run-gates.sh / BUILD.md / build.mjs / pins.json / compat-matrix.yml / README.md / locale/*.json

### Secondary (MEDIUM confidence)
- [gsd-core #4846 autopause issue](https://github.com/open-gsd/gsd-core/issues/4846)（autopause 特性面互证）
- [gsd-core CHANGELOG mirror](https://github.com/gsd-build/get-shit-done/blob/01b16627c41f7c6f3187122c928d68d1c875d6f3/CHANGELOG.md#7)（1.25.0 Added/Changed 佐证，镜像数据）

## Metadata

**Confidence breakdown:** canonical/双哈希 = HIGH（本会话现场）；diff census = HIGH（现场）；文法共生设计 = HIGH（check-pins 源码逐行读毕）；autopause DSH 行为面 = 未实测（承保声明）。
**Research date:** 2026-12-14
**Valid until:** 2026-12-21（canonical 值长期稳定；registry 回执写入前仍按锁定纪律重查）
