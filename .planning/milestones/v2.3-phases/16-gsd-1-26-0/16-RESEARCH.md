# Phase 16: GSD 1.26.0 追齐 - Research

**Researched:** 2026-12-27（无人值守轮 N=14，planner 子代理现场）
**Domain:** 包内引擎版本升级（@opengsd/gsd-core 1.25.0 → 1.26.0）+ canonical 锁定取证 + 全链锁步
**Confidence:** HIGH（canonical/双哈希/diff census 全部本会话现场实测；宿主行为面 tier=未实测 显式承保）

## Summary

本 phase 是纯基础设施升级：把 vendored 引擎从 `1.25.0` 追平到 `1.26.0`，canonical 双哈希锁定先行（THIRD-PARTY-NOTICES 行），三档取件（① GSD_TARBALL / ② .build-cache / ④ 在线 npm pack）构建取证 + gates A/B/C，然后全链锁步（build.mjs 默认值、pins/package/tests/CHANGELOG/compat-matrix/BUILD）。**本轮 = 执行轮**（1.25 轮同型第 3 次；playbook §3-B.4 判定：代码从零执行，差异清单驱动 16-DIFFS tier 标注）。版本串文法、`pins.currentLine`、`LEGACY_RELEASES`、`engines.dsh`、check-pins (g)-(k) 全部是 v2.2 已定型的**工具面**而非本轮对象（§4 不变式）。

**三件新事实（相对 1.25 轮，全部现场实测）：**
1. **skills 计数不变 73→73**：`ls up*/package/skills/gsd-*/SKILL.md` 双侧各 73、目录名集合逐字节相同（零改名）；9 份 SKILL.md 内容变化（gsd-cleanup / gsd-complete-milestone / gsd-graphify / gsd-map-codebase / gsd-mempalace-capture / gsd-mempalace-recall / gsd-quick / gsd-resume-work / gsd-review，同名单的命令文档 9 份随动；commands 总数 73→73 零新增）。→ **gate C / README 双语 / locale / package description / upgrade-surface / build-smoke 计数面全部零旋转**；SOP §3.5「计数旋转例外前置」**不触发**（见 16-CONTEXT 与 N-AUTO-DECISIONS D-03）。
2. **hooks/hooks.json 字节相同**（`cmp` exit 0，现场）→ 按 playbook §3-B.3 注册面判定：DSH 侧 `config/gsd-hooks.json` 与 `build/assets/gsd-hooks.json` **零改动**。但 10 份变更 hook + 2 个新文件仍须逐项分类（见 §Bridge-Face Differences）：新文件 `gsd-antigravity-adapter.js`（上游自有 managed-hooks-registry.cjs 引用、hooks.json 零引用，Antigravity 宿主专属）与 `hooks/lib/invisible-chars.js`（gsd-read-injection-scanner.js 消费）→ 惰性进包、DSH 不接线，显式承保。
3. **零删除纯增面**：`diff -rq` 总 518 行 = 470 `Files differ` + 48 `Only in up126`，`Only in up125` == 0。新增全部是引擎内务（bin/lib 10 件、references 5 件、workflows steps 13 件、scripts 件组 16 件）与上述 2 个 hook 文件——**无任何 DSH 无对应宿主面的硬依赖**（§12.4 判定树走完：antigravity = 可选宿主适配器且不接线；THREAT_SCAN/TMPDIR = 引擎内务 env）→ 不停驻。

**Primary recommendation:** 严格按锁定切分 16-01(UPG-01) → 16-02(UPG-02) → 16-03(UPG-03) 串行执行；**本轮无需任何 FLAGGED 例外前置片**（gate C 73 硬编码在两轴树全部成立，三档取证无死锁）。16-02 成功形态期待 `fetched @opengsd/gsd-core@1.26.0, copied 77 trees, rewrote paths in N files, injected notes into 73 skills (73 total)`（trees/skills 数与 1.25 轮相同，N 现场实测）；16-03 的旋转面显著小于 13-03（无 check-pins 文法改动、无 README/locale/upgrade-surface/run-gates 功能计数改动、零新测试文件）。

<user_constraints>
## User Constraints (from 16-CONTEXT.md)

### Locked Decisions
- 版本与差异面：目标版本串 `1.26.0-1`（v2.2 已定型 `<gsd-ver>-<rev>`，本轮不改文法）；本 phase 仅在 REPO 落该字面，不发布（发布归 Phase 17）。
- 差异定级两分支：每类差异必须落入「纯引擎升级直追平」或「DSH 方言等效 / 显式承保」之一；DSH 方言承保须显式并附证据链接。
- canonical 唯一事实源 = registry.npmjs.org 回执（写入前重查）；本机 npm 镜像只作取件途径、不作事实源（`npm pack` 显式 `--registry`）。
- THIRD-PARTY-NOTICES.md 新版本行置于旧行之上，旧行（1.25.0→1.19.0 五行）与协议段逐字节不动。
- 三档取件各至少一次构建 exit 0 且 stdout 含 `gates: all passed (A/B/C)`、gate A 双锚 `fetched == staged == 1.26.0`；①/② 档取件字节双哈希等于 canonical。
- 全链锁步：build.mjs 默认 `GSD_VERSION` → pins.json（version + matrix.gsd 轴 `[1.26.0, 1.25.0]`）→ package.json → tests 锚点 → CHANGELOG 新 dated 首条目（== pkg.version）→ compat-matrix 七格字面；`check-pins --offline` exit 0。
- 执行契约（LSUS-G）：波内零 git 写，波界后按计划分组原子提交；不 `git add -A`。
- 本轮 tools-not-objects（§4）：`parseVersion` 文法 / `validateVersion` 策略（LEGACY_RELEASES）/ 发布门安装门不接线 validateVersion / pins.currentLine / engines.dsh / check-pins (g)-(k) / 产物五树，全部逐字节不动。

### Claude's Discretion
- 具体代码修改形态、commit 切分粒度、单测与 gate 实现细节由实现者裁量，但必须满足本文件锁定判据与 ROADMAP Phase 16 成功判据。

### Deferred Ideas (OUT OF SCOPE)
- 发布面全部（npm publish / GitHub Release / baseline tag / CI_GREEN_SHA）→ Phase 17（PUB-01/02/03）。
- dshmarket 目录条目与旧版本 deprecate：本轮不动（用户裁定；docs/dshmarket/README.md 的引擎版本行随 catalog 冻结面豁免）。
- docs/GSD-AUTO-UPGRADE-GUIDE.md、docs/GSD-UPGRADE-PLAYBOOK.md 的 SOP 历史叙事字面（含 `1.25.0-1` 示例锚）：冻结不动。
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| UPG-01 | 以 1.26.0 canonical tarball 双解包 `diff -rq` 为唯一事实源，产出差异清单并逐行 tier 标注——skills 数量变化、`hooks/hooks.json` 字节比对、`references/context-budget.md` 阈值字节、新 env / 命令行形态 / 宿主联动新特性；每类落入两分支 | §Canonical Registry Facts（双哈希 VERIFIED）；§Diff Census（518=470+48 现场）；§Bridge-Face Differences（10 变更 + 2 新增 hook 文件）；§F-1..F-9 Anchor Census |
| UPG-02 | `dist.shasum`/`dist.integrity` registry 重查后先行写入 NOTICES 1.26.0 行（旧行之上、旧行与协议段逐字节不动）；三档取件各至少一次 exit 0 + `gates: all passed (A/B/C)` + 身份双锚；①/② 逐字节双哈希 == canonical、④ 残留 tgz 事后双哈希 | §Canonical Registry Facts；§三档取件形态（BUILD.md 权威 + 13-02-PLAN 先例） |
| UPG-03 | 全链锁步：build.mjs 默认值 → pins/package → tests 锚点 → CHANGELOG dated 首条目 → compat-matrix 七格；check-pins --offline exit 0；旧串白名单宇宙恰在设计面；skills 计数不变故 gate C/README/locale 面零旋转 | §F-1..F-9 Anchor Census（逐文件行号表，HEAD=78c7697）；§计数面判定（73→73 零旋转） |

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| 引擎取件与校验 | 构建管线（build.mjs + checkTarballIntegrity） | NOTICES（SBOM canonical 真值） | 三档取件单一入口 + fail-closed 双哈希；LOCK 顺序由 `no record` exit 2 强制 |
| 版本真值 | 静态资产（build/assets/pins.json） | package.json（执行真值） | check-pins 裁定 pins 单一真值、package 执行真值；漂移 exit 2 |
| 产物树生成 | 构建管线（全树再生） | — | skills/gsd-core/hooks/config/scripts gitignored 再生；计数由构建成功行动态打印 |
| DSH 桥接注册面 | 静态资产（build/assets/gsd-hooks.json） | 构建拷贝（config/gsd-hooks.json） | 上游 hooks.json 字节相同 → 注册面零改动（显式决策） |
| 版本锚守卫 | tests/ + check-pins.mjs | CI compat-matrix（七格） | 全链锁步机器门；旧形态白名单恰 CHANGELOG 旧形态历史头 |
</phase_requirements>

## Canonical Registry Facts（2026-12-27 现场核对，[VERIFIED: npm registry]）

`npm view @opengsd/gsd-core@1.26.0 dist.shasum dist.integrity version dist.tarball --registry=https://registry.npmjs.org/` 当场回执（证据 `/tmp/gsdupg-evidence/16-00-registry-1.26.0.out`）：

- `dist.shasum` = `19f2244a43a211f5b4615ae8ebd494bdb4d97d74`
- `dist.integrity` = `sha512-de8Ou9DbGFVUjfL2Jq6wA9RYPeD1DhthDyLUH8EgftJmcCPpmSKGkmxHv6bAqn5k4v/9rHijbd4xdvPz8Li7Yg==`
- `version` = `1.26.0`
- `dist.tarball` = `https://registry.npmjs.org/@opengsd/gsd-core/-/gsd-core-1.26.0.tgz`

`npm pack @opengsd/gsd-core@1.26.0 --registry=https://registry.npmjs.org/`（`/tmp/gsdupg-evidence/opengsd-gsd-core-1.26.0.tgz`，7,330,382 bytes，total 1565 files）node:crypto 复算（证据 `16-01-tgz-hash.out`）：sha1 == `19f2244a43a211f5b4615ae8ebd494bdb4d97d74` ✓、sha512(base64) == `de8Ou9DbGFVUjfL2Jq6wA9RYPeD1DhthDyLUH8EgftJmcCPpmSKGkmxHv6bAqn5k4v/9rHijbd4xdvPz8Li7Yg==` ✓。**与回执逐字节一致 → 解除候选，可直接写入 notices 行**。旧基准 1.25.0 tgz 同机复算双哈希 == 13-RESEARCH 记录值（`8ff7e954…`/`m6A+…`）✓。

## Package Legitimacy Audit

| Package | Registry | Published | Downloads | Source Repo | Verdict | Disposition |
|---|---|---|---|---|---|---|
| @opengsd/gsd-core | npm (registry.npmjs.org) | 2026-12-26（tarball 现场；GitHub latest tag v1.26.0 与 npm dist-tags.latest=1.26.0 三方已由根层取证） | 例行高频 | github.com/open-gsd/gsd-core | **SUS**（only signal: too-new） | Approved（canonical 双哈希为处置） |

理由：升级目标 = 已 vendored 的同官方项目的新版本（自举引擎本身），13/10 轮同 verdict 同处置先例。处置 = canonical 双哈希锁定 + `/tmp` 证据 + build 内置 checkTarballIntegrity fail-closed；不需要 blocking-human checkpoint（升级路径即验证本身）。

## Diff Census（canonical 双解包 `diff -rq` 现场，2026-12-27）

基线 = canonical 1.25.0 tgz 解包 up125；1.26.0 canonical tgz 解包 up126（全部在 `/tmp/gsdupg-evidence/`，证据 `16-01-diff.txt`，LC_ALL=C）：

- **diff 总 518 行 = 470 `Files differ` + 48 `Only in up126`；`Only in up125` == 0**（纯增面，零删除）。
- 新增文件组（48 件，全部 Only-in up126）：
  - `gsd-core/bin/lib/` +10：claude-settings-sources / gate-decision-format / ingest-docs / install-file-plan / lane-evidence / milestone-next-step / quick-resume / review-history / review-scope / session-advisor（.cjs）。
  - `gsd-core/references/` +5：decision-format-check / execute-plan-offer-next / phase-researcher-quick / verifier-own-processes / verifier-stub-patterns（.md）。
  - `gsd-core/workflows/` 步骤 +13：autonomous/steps〔audit-routing, final-completion, gap-closure〕×3、code-review/steps〔reviewer-rules〕×1、execute-phase/steps〔inline-run-end〕×1、plan-phase/steps〔plan-post-gates, record-planning, requirements-coverage-gate, threat-id-check, verify-command-probes〕×5、review/steps〔cycle-summary, scope-carry, scope-select〕×3。
  - `hooks/` +2 文件 ×(top+dist)：gsd-antigravity-adapter.js、lib/invisible-chars.js。
  - `scripts/` +5 文件/N 树：gen-install-manifest.cjs、lint-phase-resolution-drift.cjs、lint-shipped-contract.cjs、lib/{shipped-command-scan, shipped-markdown, shipped-shell-table}.cjs、**新目录 raw-state-write/**、static-checks/text-contracts/ +9（agents-read-before-write / audit-milestone-verification-owner / config-printout-masked / fixer-read-before-write / inline-run-end / plan-phase-coverage-gate / verifier-fingerprint-version / verifier-nyquist-after-gaps / wrap-up-routing-line .cjs）。
- `bin/gsd-tools.cjs` 与 ~159 件 `gsd-core/bin/lib/*.cjs` 全部 Files differ（引擎全量推进）；`workflows/import.md` 等大面 differ；`agents/*.md` 大量 differ（**agents 目录不进构建 4 树白名单，DSH 零影响**）。
- `pi/` 自举清单同步（package-skills 8 件 + gsd.cjs 等）——纯引擎内务。
- tarball 文件总数 1512 → 1565。

### 关键字节面
- `skills`：72→73 轮之后的 **73 → 73**（目录名集合逐字节相同，零改名；9 份内容变化；commands 73→73 零新增/删除——证据 `16-01-skills-nameset.txt`）。
- `hooks/hooks.json`：**IDENTICAL**（`cmp` exit 0）→ DSH 注册面零改动（证据 `16-01-hooks-contextbudget.cmp`）。
- `gsd-core/references/context-budget.md`：**IDENTICAL**（`cmp` exit 0）→ 阈值体系零改动，UPG-01 阈值面守恒判据直接满足。
- 新 env 全集 diff（hooks+gsd-core 域 `process.env.*` token）：60→62，仅 +`THREAT_SCAN`（workflows/plan-phase/steps/threat-id-check.md 与 workflows/import.md 内 shell 变量透传、喂给内嵌 node -e JSON 校验，引擎内务）+ `TMPDIR`（gsd-core/bin/lib/lane-evidence.cjs）；**零 token 消失**（证据 `16-01-env-delta.txt`）。
- 新命令行形态：commands/gsd/*.md 零新增零删除（73==73）；gsd-tools.cjs 的表驱动命令变化属引擎内务，无 DSH 注册面动作。

### Bridge-Face Differences（DSH 注册面内 hook 的上游变化）
- 变更 10 份（top+dist）：`gsd-context-monitor.js`、`gsd-node-runner.sh`、`gsd-pause-hook.js`、`gsd-phase-boundary.sh`、`gsd-prompt-guard.js`、`gsd-read-injection-scanner.js`、`gsd-resume-hook.js`、`gsd-secret-read-guard.js`、`gsd-session-state.sh`、`gsd-statusline.js`；共用 lib 3 份：hooks/lib/{autopause-cli, autopause-shared, cli-exit}.js；`managed-hooks-registry.cjs`（+gsd-antigravity-adapter.js 注册行）。
  - 其中 DSH 桥接名点消费的 6 份变更：gsd-session-state.sh / gsd-prompt-guard.js / gsd-secret-read-guard.js / gsd-context-monitor.js / gsd-read-injection-scanner.js / gsd-phase-boundary.sh —— 消费协议（run.cjs wrapper 调用 + 决策 JSON/exit 码契约）不变，纯引擎直追平（payload/决策形状的实跑验证归 16-03 全量 + uat-harness live 档）。
  - `gsd-secret-read-guard.js` 关键字面守恒（现场 grep）：`GSD_SECRET_READ_GUARD_ON_CRASH` ×4 且 `process.env.GSD_SECRET_READ_GUARD_ON_CRASH === 'deny'` 判定行仍在（:266）→ tests/on-crash-chain ① 在新树上继续成立，**零测试旋转**。
- 新增 2 份：`gsd-pause-hook.js` / `gsd-resume-hook.js` 是 1.25 轮autopause 特性已有文件（本轮为内容变化，非新增）；本轮真新增 = `gsd-antigravity-adapter.js`（Antigravity 宿主适配器）与 `hooks/lib/invisible-chars.js`（invisible-char 检测库，#6724）。
- 不变面：gsd-workflow-guard.js / gsd-validate-commit.sh 现场 `cmp` IDENTICAL；worktree-path-guard / agent-isolation-guard / write-guard / read-guard / check-update / graphify-update.sh 未在 differ 清单。

### 分类决策计划（16-01 落表）
- **纯引擎升级直追平**：引擎树全部文件、9 份 skills 内容变化、10 份变更 hook（桥接消费面协议不变）、context-budget identical、THREAT_SCAN/TMPDIR 引擎内务 env、agents/pi/ 内务、全部 48 新增内务文件（bin/lib、references、workflows steps、scripts）。
- **DSH 方言等效 / 显式承保**：`gsd-antigravity-adapter.js` —— 上游 hooks.json 零引用（现场 grep 0）、仅上游自有 managed-hooks-registry.cjs 接线（Antigravity 宿主专属运行时）；DSH 无 Antigravity 宿主面 → 惰性进包、不接线，build/assets/gsd-hooks.json 零改动；tier = 实测（字节面）/ 静态推断（DSH 行为面，无宿主可测）。
- 判定面逐行 tier；tier=未实测 面：antigravity 的 DSH 行为面、live 会话内 10 份变更 hook 的 DSH 分发（承保面一贯口径，16-03 uat-harness live 档按 VALIDATION 口径如实记录）。

## F-1..F-9 Anchor Census（旧版本字样全点名，16-03 旋转面；HEAD=78c7697，行号为规划期现场，执行期以 grep 全量为准）

| 文件 | 现状行号 | 目标（16-03 后） |
|---|---|---|
| build.mjs:319 | 注释 `默认 1.25.0` | `默认 1.26.0` |
| build.mjs:320 | `const GSD_VERSION = env('GSD_VERSION') \|\| '1.25.0'`（`grep -cF "\|\| '1.25.0'"` == 1，HEAD 实测） | `'1.26.0'`（唯一功能改动；:321 regex、:11 注释「73 SKILL.md」零触碰） |
| build/assets/pins.json:3 | `"version": "1.25.0-1"` | `"1.26.0-1"` |
| build/assets/pins.json:37-38 | `matrix.gsd: ["1.25.0","1.24.0"]` | `["1.26.0","1.25.0"]`（currentLine/lines 零触碰） |
| package.json:3 | `"version": "1.25.0-1"` | `"1.26.0-1"`（:4 description `73 skills` **零旋转**） |
| tests/version.test.mjs:24-25 | `parseVersion('1.25.0-1')`/`('1.25.0-2')` | `'1.26.0-1'`/`'1.26.0-2'`（注释同翻） |
| tests/version.test.mjs:48-51 | ② 非法组 `'1.25.0'`/`'1.25.0-0'`/`'1.25.0-01'`/`'1.25.0-x'` | 同型换 `1.26.0` 四样本 |
| tests/version.test.mjs:61/:73 | ③④ `validateVersion('1.25.0-1', pins) === true`（当前轴） | 首行换 `'1.26.0-1' true`；新增 `'1.25.0-1' true`（轴第二值回归句）；`'1.25.0-1.dsh022' false` 保留；④ 新增 `'1.26.0-1.dsh022' false`（新方案后不存在的组合）；旧白名单样本逐行保留 |
| tests/version.test.mjs:96 | ⑥ `pvNew = { gsd: '1.25.0', … }` | `gsd: '1.26.0'`（:101/:111 的 `{gsd:'1.24.0'}` 旧形态形状样本保留）；⑤ 白名单机器门零触碰 |
| tests/docs-consistency.test.mjs:140/:161/:404 | `'1.25.0-1'` ×3 | `'1.26.0-1'` ×3 |
| tests/notices-consistency.test.mjs:23 | `ROW_1250`（当前行常量） | 新增 `ROW_1260`（byte-exact 1.26.0 行）；① 断言改「1.26.0 行恰 1 + 五旧行（1.25.0/1.24.0/1.23.0/1.20.1/1.19.0）全行字节各恰 1」；② 默认值 `'1.25.0'→'1.26.0'`；③ 缓存名 `1.25.0→1.26.0` |
| tests/build-docs-rotation.test.mjs:41-44 | ① `count('1.24.0-1.dsh022')==1` ∧ `count('1.24.0')==1` ∧ `count('1.25.0')>=11` | `count('1.25.0-1')==1` ∧ `count('1.25.0')==1` ∧ `count('1.26.0')>=11`（注释/标题同翻） |
| tests/build-docs-rotation.test.mjs:47-61 | ② 成功形态 regex `@1\.25\.0, copied 77 trees, … 73 skills (73 total)` | `@1\.26\.0, copied 77 trees, … 73 skills (73 total)`（trees/skills 数字不变，N=CHANGELOG 声明值） |
| tests/build-docs-rotation.test.mjs:71-79 | ③ sha1 `8ff7e954…`/integrity `m6A+…`/`2026-12-14`/`dsh-gsd@1.25.0-1` | `19f2244a43a211f5b4615ae8ebd494bdb4d97d74` / `sha512-de8Ou9…Li7Yg==` / 执行当日 date / `dsh-gsd@1.26.0-1` |
| tests/run-gates.sh:17-18/:85 | 注释「回归档格 GSD_VERSION=1.24.0 构建 72 树、注入 72」 | 「GSD_VERSION=1.25.0 构建 73 树、注入 73（与当前轴同值，恒等形态）」；`:99` 功能值 `:-73` 零触碰 |
| BUILD.md:10/:14/:23/:29/:38/:40/:42/:140/:141/:149/:162/:166/:178/:179/:201 | `1.25.0` 字面 ×15 行（HEAD `grep -cF '1.25.0'` == 15） | 全部 `1.26.0` / `1.26.0-1`；:29 成功形态三数 = 16-02 实测（77 trees / N / 73）；:149 canonical 记录表换 1.26.0 双哈希 + 执行当日日期 |
| BUILD.md:202 | 回滚 `dsh plugin --profile web add dsh-gsd@1.24.0-1.dsh022   # 回滚` | `dsh-gsd@1.25.0-1   # 回滚`（上一已发布版本，与 :201 升级例 `1.26.0-1` 同波） |
| BUILD.md:87/:111 | gate C 描述「env 注入 72」 | 「env 注入 73（当前 GSD 轴两格 skills 数同为 73，注入恒等）」 |
| README.md / locale/{en,zh}.json / package.json description / tests/upgrade-surface.test.mjs / tests/build-smoke.test.mjs | `73` skills 计数面 | **全部零旋转**（73→73） |
| CHANGELOG.md | `## [1.25.0-1] - 2026-12-15` 为首 dated 条目 | 其上新 dated 首条目 `## [1.26.0-1] - <执行当日>`（== pkg.version），历史零改写 |
| .github/workflows/compat-matrix.yml:27-32 | 六格 `gsd: "1.25.0"` | `gsd: "1.26.0"` |
| .github/workflows/compat-matrix.yml:33 | 回归格 `gsd: "1.24.0"` | `gsd: "1.25.0"` |
| .github/workflows/compat-matrix.yml:20 | 散文「1.24.0 引擎」 | 「1.25.0 引擎」 |
| .github/workflows/compat-matrix.yml:95-97 | 注释 + `GATE_C_EXPECT_SKILLS: ${{ matrix.gsd == '1.24.0' && '72' \|\| '73' }}` | `matrix.gsd == '1.25.0' && '73' \|\| '73'`（恒等但保留机制形态） |

## 三档取件与构建机制（BUILD.md 权威形态 + 13-02 证据先例）

- ② 档：`.build-cache/opengsd-gsd-core-1.26.0.tgz` 命中（裸 `GSD_VERSION=1.26.0 node build.mjs`）；① 档：`GSD_TARBALL=<abs>` 显式；④ 档：缓存移开、env 未设 → 在线 `npm pack`（无内置完整性门，事后对残留 tgz 双哈希是唯一字节判据）；② 档缓存「移开 → 构建 → `;` 无条件归位 → 复算」单块串行禁 trap。
- 成功形态（本版期待，机制推导 + 16-02 实测确认）：`fetched @opengsd/gsd-core@1.26.0, copied 77 trees, rewrote paths in N files, injected notes into 73 skills (73 total)` + `gates: all passed (A/B/C)`。copied=73 skill dirs + gsd-core + hooks + scripts + config = 77（与 1.25 相同，16-01 目录计数现场复算）；N 实测（1.25 轮=300，本轮以 16-02 实测为准并写入 BUILD.md:29 + CHANGELOG 条目联动）。
- gate A 双锚：`gsd-core/VERSION`==`1.26.0` ∧ `runtime-identity --raw`==`{"packageName":"@opengsd/gsd-core","version":"1.26.0"}`（16-02 取证）。
- LOCK 序：notices 行先行（否则 checkTarballIntegrity `no record … exit 2`）→ build.mjs 默认值切换在 16-03；16-02 全链显式 `GSD_VERSION=1.26.0` env 驱动。**当前本地无产物树、`.build-cache` 空**（现场 `ls`）——三档前先落缓存。

## Standard Stack

| Library | Version | Purpose |
|---|---|---|
| node（执行环境） | v26 | 本机运行时（原 build 机制与 v24 相容） |
| node:crypto | 内置 | 双哈希唯一复算引擎（禁止 xxd 管道——SOP 铁律） |
| node:test | 内置 | 全量守卫（102 registered；本轮零新增 test() 注册） |
| npm（取件） | 本机 | `npm view`/`npm pack`，canonical 一律显式 `--registry=https://registry.npmjs.org/` |

无新依赖、无 hand-roll 面。

## Common Pitfalls（1.25 轮 + 本轮特有）

1. **首步倒序**：先动 build.mjs 默认值再补 notices → `no record` exit 2（机制不是故障）；16-02 顺序 = 重查→行→缓存→rm staging→三档。
2. **本轮无 gate C 死锁**：73 硬编码在两轴树全部成立（1.26 树 73、1.25 回归树 73）——SOP §3.5 例外**不触发**，16-02 不含 run-gates.sh 功能改动；compat-matrix env 表达式退化为恒等仍保留机制形态。
3. **空心绿**：单独跑 run-gates.sh 不计证据——只认 `node build.mjs` stdout 的 gates 行。
4. **镜像≠canonical**：`npm pack` 不传 `--registry` 吃镜像；证据行记录实测 registry；④ 档事后双哈希兜底。
5. **staging 残留**：忘 `rm -rf .gsd-build-tmp` → fetched==new / staged==old 假红。本地当前零产物树、`.build-cache` 空（现场已核）。
6. **④ 档窗口期并发**（WR-01）：归位用 `;` 不用 trap。
7. **stats 字面反噬**：改 matrix.gsd[0] 会把 build-smoke 产物树重建回旧引擎；compat-matrix 另有 7 字面格（compat-matrix.test ② 从 pins 派生，改 pins 与 workflow 必须同波）。
8. **tier 诚实性**：antigravity 的 DSH 行为面、live 会话 10 变更 hook 分发 = 未实测 显式声明，不写实测。
9. **N 实测**：`rewrote paths in N files` 必须当轮实测；CHANGELOG bullet 与 BUILD.md:29 与 build-docs-rotation ② 三处同值（机器锚联动）。
10. **build-docs-rotation ① 的 `count('1.25.0')==1`**：旋转后 BUILD.md 中 `1.25.0` 只许以回滚 `dsh-gsd@1.25.0-1` 唯一存在——任何其它残留（含注释）都会红（FL-07）。
11. **零新测试文件**：本轮所有验证 = 计划内 automated 门 + 既有套件旋转；新增 tracked test 文件会触发 BUILD.md:16 活体计数 + docs-consistency ⑯ 联动，非本轮目标。
12. **`:16` 活体计数预测→实测→回填**：数字每轮会变，回填纪律是唯一合法路径（16-03 Task 3）。

## Node Version

node 主版本 ≥ pins.node（当前 `>=24`）；本机现场 node 26 ✓（`node --version`）。

## Environment Availability

| Dependency | Required By | Available | Notes |
|---|---|---|---|
| registry.npmjs.org | UPG-02 写入前重查/①④ 档 | ✓（本会话 npm view/pack 实测 exit 0） | 失联则诚实降级停，不降级镜像 as canonical |
| node v26 + npm | 构建/测试/取件 | ✓ | 现场实测 |
| /tmp/gsdupg-evidence | 证据目录（仓库零残留） | ✓（已建，16- 前缀件 8 份） | v2.2 惯例 |
| .build-cache | 当前**空**（现场 ls 零条目） | 待 16-02 落位 | 三档前先落缓存；无旧 1.25.0 tgz 缓存依赖 |
| up125/up126 双解包 | diff/bridge 面比对基准 | ✓ | 执行期可比对件直引 |

## Validation Architecture

### Test Framework
| Property | Value |
|---|---|
| Framework | node:test（`node --test --test-concurrency=1`；flag 不可省），Node v26 |
| Config file | package.json scripts `test`（globs `tests/*.test.mjs`）；prepack = `node build.mjs && node --test …` |
| Quick run command | `node build/lib/check-pins.mjs --offline && node --test --test-concurrency=1 tests/version.test.mjs tests/docs-consistency.test.mjs tests/notices-consistency.test.mjs tests/build-docs-rotation.test.mjs tests/upgrade-surface.test.mjs tests/on-crash-chain.test.mjs tests/compat-matrix.test.mjs tests/rewrite-map.test.mjs tests/context-budget.test.mjs tests/pack-contents.test.mjs tests/row-probe.test.mjs tests/bridge-gate.test.mjs` |
| Full suite command | `npm test`（现 102 registered / 95 pass / 7 skip；本轮零新增 test() 注册，数字以执行期现场为准并按 BUILD.md:16 回填纪律处理） |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|---|---|---|---|---|
| UPG-01 | diff census / tier 表 / 两分支 / 点名目标形状 | source assertion | 16-01 inline gates（diff 计数 + 表关键字 + skills/hooks/env 面门） | ✅ 计划内 gate（无新 test 文件） |
| UPG-02 | notices 行 byte-exact + 双哈希 + 三档 gates | smoke → unit | `node build.mjs`（三档）+ node:crypto 复算 + 16-02 inline gates | ✅ notices-consistency（16-03 旋转后） |
| UPG-03 | 全链锁步 + check-pins + 白名单宇宙 + 计数零旋转 | unit + gate | `check-pins --offline` + version/docs-consistency/notices-consistency/build-docs-rotation + full suite | ✅ |
| UPG-03 计数 | gate C 73 守恒（零旋转） | source assertion | 16-03 inline grep gates（'73' 守恒 + run-gates 功能值字面未动）+ upgrade-surface ② | ✅ |

### Sampling Rate
- **Per task commit:** quick run + 该计划 inline gates
- **Per plan wave:** full suite + 至少一档真实构建（build-smoke 真跑）
- **Phase gate:** full suite green（fail 0）+ check-pins --offline exit 0

### Wave 0 Gaps
None — 既有守卫体系全覆盖本 phase 判据面（16-01/02/03 inline gates 沉淀于 phase 文档，无新测试文件以免 BUILD.md:16 活体计数联动）。

## Security Domain

### Applicable ASVS Categories（L1）
| ASVS Category | Applies | Standard Control |
|---|---|---|
| V5 Input Validation | yes | GSD_VERSION 格式 regex(:321 零触碰)+ parseVersion（v2.2 双形态，本轮零改动） |
| V6 Cryptography | yes | node:crypto sha1+sha512 双哈希;notices canonical 行 fail-closed |
| V10 Malicious Code | yes | package legitimacy SUS(too-new)→canonical 双哈希 disposition;供应链投毒面由字节判据 + diff 审查承保 |

### Known Threat Patterns
| Pattern | STRIDE | Standard Mitigation |
|---|---|---|
| 镜像投毒/错档 tgz | Tampering | 双哈希 == registry 回执;判据是字节不是来源 |
| staging 残留合并 | Spoofing | 构建前 rm -rf .gsd-build-tmp + gate A 双锚 |
| 空心绿冒充 gates | Repudiation | 证据只认 build stdout 的 gates 行;tee 留证 |
| 计数凑绿/断言漂移 | Repudiation | 73 守恒门 + 零新注册 + prohibitions |

## Open Questions (RESOLVED)

1. canonical 回执是否仍候选 — RESOLVED：2026-12-27 registry.npmjs.org 现场重查 + tarball 双哈希逐字节命中 → 可写入。
2. hooks.json 注册面判定 — RESOLVED：上游字节相同（cmp exit 0）→ DSH 侧零改动；antigravity-adapter 未进 upstream hooks.json（0 引用，只进 upstream 自有 managed registry）→ 惰性进包不接线（DSH 无 Antigravity 宿主面）。
3. skills 计数与 gate C 面 — RESOLVED：73→73 零旋转；SOP §3.5 例外不触发；compat-matrix env 表达式保留机制形态、值恒等。
4. 版本串文法面 — RESOLVED：v2.2 Phase 14 已定型（parseVersion 双形态 + currentLine + LEGACY_RELEASES），check-pins.mjs **零改动**；本轮无 13-03 型最小文法共生提前。
5. THREAT_SCAN/TMPDIR 新 env — RESOLVED：引擎内务（workflow 脚本变量透传 + lane-evidence 工具），无 DSH 注册面动作，纯引擎直追平。

## Sources

### Primary (HIGH confidence)
- registry.npmjs.org `npm view` 1.26.0 回执（本会话现场，16-00-registry-1.26.0.out）
- 1.25.0 与 1.26.0 canonical tgz 双解包 `diff -rq`（16-01-diff.txt，518=470+48）
- 双哈希现场（16-01-tgz-hash.out）+ skills 名集（16-01-skills-nameset.txt）+ hooks/context-budget cmp（16-01-hooks-contextbudget.cmp）+ env 差集（16-01-env-delta.txt）
- 本仓 tracked 源码现场读：check-pins.mjs / version.test.mjs / notices-consistency.test.mjs / docs-consistency.test.mjs / build-docs-rotation.test.mjs / run-gates.sh / BUILD.md / build.mjs / pins.json / compat-matrix.yml / compat-matrix.test.mjs / upgrade-surface.test.mjs / on-crash-chain.test.mjs

### Secondary (MEDIUM confidence)
- gsd-core #6724 invisible-chars 引用（hooks 源码内注释互证，镜像数据）

## Metadata

**Confidence breakdown:** canonical/双哈希 = HIGH（本会话现场）；diff census = HIGH（现场）；计数零旋转判定 = HIGH（双侧 ls + 名集 diff + gate C 取值面源码读毕）；antigravity DSH 行为面 = 未实测（承保声明）。
**Research date:** 2026-12-27
**Valid until:** 2027-01-03（canonical 值长期稳定；registry 回执写入前仍按锁定纪律重查）
