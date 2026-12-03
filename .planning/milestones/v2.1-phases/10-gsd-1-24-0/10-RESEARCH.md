# Phase 10: GSD 1.24.0 追齐 - Research

**Researched:** 2026-12-02
**Domain:** 包内引擎版本升级（@opengsd/gsd-core 1.23.0 → 1.24.0）+ 构建取证 + 桥接回归
**Confidence:** HIGH

## Summary

本 phase 是纯基础设施升级：换引擎版本字面量（`build.mjs` 默认值 + `THIRD-PARTY-NOTICES.md` 新行）后重跑既有构建管线，再校订 tracked 面锚点并回归。管线本身零改造（里程碑研究已固化，10-CONTEXT "Existing Code Insights" 与本文件引述一致）。预研差异清点（387-file delta = 155 新增 / 232 变更 / 0 删除）已在本仓 `.planning/research/` 固化；本文件把预研事实与今日现场核对合并到可规划粒度。

**今日新增事实（里程碑研究原为"候选/待核对"）：**
1. canonical registry（registry.npmjs.org）上 `@opengsd/gsd-core@1.24.0` 的 `dist.shasum`/`dist.integrity` 已现场取得，与预研 npmmirror 候选值逐字节一致 → 不再是候选，可直接写入 notices 行 `[VERIFIED: npm registry]`。
2. README.md 当前**零** `1.23.0-1.dsh022` 字样（2026-12-02「README 不追踪具体版本」决策已落地，tests/docs-consistency.test.mjs ⑨ 注释明载）→ UPG-03 的 README/docs 字样联动面实际为空，剩余锚点 = CHANGELOG(7) / package.json(1) / pins.json(2) / build.mjs(3) / BUILD.md(12) / tests(4) / compat-matrix.yml(6)。
3. `.github/workflows/compat-matrix.yml:27-33` 的 7 个字面格硬编码 gsd 轴值（6×"1.23.0" + 1×"1.20.1"），由 compat-matrix.test ② 以 pins 派生期望守卫——**pins.matrix.gsd 换轴时必须同步改这 7 格**（milestone 计划 U4 未点名此文件）。
4. 快速子套件今日实跑：`check-pins --offline` exit 0 + 8 个版本锚相关测试文件 65 registered / 65 pass / 0 fail（基线绿）。

**Primary recommendation:** 按既定序执行：**U1 取证写 notices 行 → U2 版本常量 → U3 三档构建 + gates → U4 tracked 面联动（含 compat-matrix.yml 7 格）→ U5 桥接回归与全量测试 → U6 引擎 smoke / 测试 profile 实装 → U7 命名与 check-pins 收口**。任何一步先改 `build.mjs` 版本再跑构建都会因 `checkTarballIntegrity` 无 1.24.0 行 fail-closed（exit 2）——U1 必须最先。

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- 版本目标锁定 `@opengsd/gsd-core@1.24.0`（UPG-01..04）；36 行「Specific Ideas」已固化的里程碑研究事实为计划输入，**不复研**。Phase 边界不含 FileChanged 适配器（Phase 11）与发布面（Phase 12）。

### Claude's Discretion

All implementation choices are at Claude's discretion — pure infrastructure phase. 约束仅来自 REQUIREMENTS `UPG-01..04` 与 CONTEXT `## Specific Ideas` 中已固化的里程碑研究事实；一切可逆技术选择由执行 agent 基于研究自行拍板。

### Deferred Ideas (OUT OF SCOPE)

- FileChanged 等效补齐（Phase 11）、发布面三件与发布字节验证（Phase 12）
- PreCompact 通知、更新横幅 — 需 DSH 上游能力，版本外
- `dsh-gsd@0.0.0-stage` 未 deprecate、旧版 deprecate 措辞 — Phase 12 沿 v2.0 先例
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| UPG-01 | 三档取件（① `GSD_TARBALL` / ② `.build-cache` / ④ 在线 `npm pack`）各至少一次构建 exit 0，字节双哈希与 THIRD-PARTY-NOTICES.md 的 `@opengsd/gsd-core@1.24.0` 行逐字节一致（canonical npmjs 核对后写入）；`fetched == staged == 1.24.0`（gate A 双锚：VERSION + runtime-identity），gates A/B/C 全绿 | §Canonical Registry Facts（哈希已 VERIFIED）；§Fresh Repo Verification F-4（完整性门）；§Validation Architecture（run-gates 契约）；MILESTONE-PLAN §2.2/§2.5-U3 |
| UPG-02 | 5 个变更 hook + 3 个共享 lib 以 1.24 形态通过桥接行为回归（uat-harness / bridge-gate）；`GSD_SECRET_READ_GUARD_ON_CRASH=deny` 在 DSH 的可用性判明并记入差异表 | §Milestone Facts M-4/M-5；§Fresh Repo Verification F-8（hook 注册面现状）；MILESTONE-PLAN §2.3 差异清点 |
| UPG-03 | `package.json` / `pins.json` / `build.mjs` 默认值 / tests 4 处锚点 / README 与 docs 的 `1.23.0-1.dsh022` 字样统一为 `1.24.0-1.dsh022` 且 check-pins 通过；全量测试 77 registered / fail 0（9 skip 维持） | §Fresh Repo Verification F-1..F-6（逐文件锚点普查，含 README/docs 零字样新事实与 compat-matrix.yml 追加面）；F-9（65/65 子套件基线） |
| UPG-04 | 72 skills == 72 commands（仅 4 份内容变化）；`references/context-budget.md` 与 50/65/75 阈值体系零改动；`read_context_budget` 在 1.24 引擎包上可用 | §Milestone Facts M-1..M-3；§Validation Architecture（build-smoke 72×1 + gate C） |
</phase_requirements>

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| 引擎取件与校验 | 构建管线（build.mjs） | — | 四档取件 + fail-closed 双哈希，单一入口 |
| 版本真值 | 静态资产（build/assets/pins.json） | package.json | check-pins 裁定 pins 为单一真值源，package.json 为执行真值 |
| 产物树生成 | 构建管线 | — | skills/gsd-core/hooks/config/scripts 全部 gitignored 再生 |
| 桥接 hook 行为 | hooks/（产物树）+ bridge.js | — | stdin 载荷模拟回归，无宿主依赖 |
| 版本锚守卫 | tests/ + check-pins.mjs | CI compat-matrix | 77 registered 测试 + workflow 格派生校验 |

## Fresh Repo Verification（2026-12-02 现场核对，read-only）

标记：**[FRESH]** = 本会话现场核实（Read/grep/实跑）；**[INHERITED]** = 里程碑研究固化事实（.planning/research/），未重复验证但已核对与预研原文一致。

**F-1 [FRESH] `build.mjs` 版本常量形态** — `build.mjs:320` 逐字：`const GSD_VERSION = env('GSD_VERSION') || '1.23.0'`；`:321` 强校验 `/^\d+\.\d+\.\d+$/`。另有 3 处 1.23.0：`:346` 注释（fetched 1.23.0 / staged 1.20.1 历史实例）、`:363` 注释、`:453` 成功行模板 `fetched @opengsd/gsd-core@${GSD_VERSION}, copied ${counters.copied} trees ...`（模板变量，无字面量）。注意 `:319` 注释仍写「默认 1.20.1」是陈旧注释，顺手修为「默认 1.24.0」或删。升级 = 只改 `:320` 字面量。

**F-2 [FRESH] THIRD-PARTY-NOTICES.md 行格式** — `:8` 逐字：`| @opengsd/gsd-core | 1.23.0 | f86a165df902c5c5972d74cf1dabaf32d6e492dd | sha512-OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g== | MIT | https://registry.npmjs.org/@opengsd/gsd-core |`。1.24.0 行照此格式插在 `:8` 之上（`checkTarballIntegrity` 按 `| @opengsd/gsd-core | ${version} |` 前缀查找，行序无关）；`:12` 备注行核对日期需补 1.24.0 条目（Phase 06 先例：每行各记核对日期）。

**F-3 [FRESH] 逐文件版本锚普查（tracked 面）** — `1.23.0` 相关字样 count：
- `package.json:3` 1 处：`"version": "1.23.0-1.dsh022"`
- `build/assets/pins.json:3` `"version": "1.23.0-1.dsh022"` + `:36` `matrix.gsd` 轴 `["1.23.0", "1.20.1"]`（2 处）
- `tests/version.test.mjs:54` 1 处：`assert.equal(validateVersion('1.23.0-1.dsh022', pins), true, '当前行 + 当前 gsd 轴值应为 true')`——换轴后此断言失败点即新轴值未被 `matrix.gsd` 收录
- `tests/docs-consistency.test.mjs` 3 处：`:138` `assert.equal(pkg.version, '1.23.0-1.dsh022')`、`:159` `assert.equal(m[1], '1.23.0-1.dsh022')`（CHANGELOG 首条目 == pkg.version，含日期 regex）、`:373` README 锚句 `'（本包 `1.23.0-1.dsh022` 就是）在写网络之前硬拒'`（publishConfig 防漂移断言文案）
- `CHANGELOG.md` 7 处：`:9` dated 首条目 `## [1.23.0-1.dsh022] - 2026-12-01`、`:26/:31` 历史叙事（**勿盲改**——历史记录保留原字样，`:31`「rev 归 1」叙事在新条目延续）
- `BUILD.md` 12 处：`:10/:14/:26/:35/:142/:155/:171` 等（默认版本、成功形态 `copied 76 trees ... injected notes into 72 skills (72 total)`、SBOM 行引用）
- `.github/workflows/compat-matrix.yml:27-33` 6 处字面 `gsd: "1.23.0"` 格（+32 行 `1.20.1` 回归格）——**pins.matrix.gsd 换轴必须同步改**，由 compat-matrix.test ②（`pins.matrix.gsd[0]/[1]` 派生期望）守卫
- **README.md：0 处**；**docs/MIGRATION.md：0 处**（新事实，F-2 见 Summary 第 2 条）

**F-4 [FRESH] 完整性门与 gates 契约** — `build.mjs:243-263` `checkTarballIntegrity`：notices 无该版本行 → `finish(2, 'build: checksum mismatch (expected <sha512> per THIRD-PARTY-NOTICES.md: no record for @opengsd/gsd-core@<v>)')`；sha512(base64→hex)/sha1 双比对不符 → exit 2。`tests/run-gates.sh` 契约：gate A 双锚（`gsd-core/VERSION` 内容 === GSD_VERSION + `runtime-identity --raw` 的 `packageName==="@opengsd/gsd-core" && version===GSD_VERSION`）；gate B 三段式（staging 根残留 / homedir 残留 / skills 字面路径 regex，grep 0=命中=失败）；gate C = `skills/gsd-*/SKILL.md` 各恰 1 个 `gsd:dash-adapter begin` 且总计 72（脚本 `:94-98`：`if [ "$TOTAL" != "72" ]`；`:88` `COUNT=$(grep -c "gsd:dsh-adapter begin" "$f")`）。

**F-5 [FRESH] 产物树与构建缓存现状** — `gsd-core/VERSION` = `1.23.0`（当前产物）；skills/ 下 72 个 `gsd-*`；`.build-cache/` 含 `opengsd-gsd-core-1.23.0.tgz`（6,255,609 B，2026-11-27），**无 1.24.0 档**；`.gsd-build-tmp/` staging 残留存在（含旧 package 树）——**升级构建前须清理**（Pitfall 3）。工作树干净（`git status --short` 空）。

**F-6 [FRESH] 快速子套件基线（今日实跑）** — `node build/lib/check-pins.mjs --offline` → `pins: all consistent (line dsh022)` exit 0；`node --test --test-concurrency=1 tests/{version,docs-consistency,bridge-gate,row-probe,compat-matrix,rewrite-map,context-budget,pack-contents}.test.mjs` → `tests 65 / pass 65 / fail 0 / skipped 0`（662ms）。

**F-7 [FRESH] check-pins.mjs 门面** — `build/lib/check-pins.mjs` 出口：schema(b) / 格式白名单(d)（`<gsd-ver>-<rev>.dsh<line>`，rev 纯数字、线号去点三位）/ `pkg.version === pins.version` 单一真值 / 行存在(e) / WR-06 matrix.dsh 回溯 / 三钉等值 / dshRc 备忘一致性。`1.24.0-1.dsh022` 形态天然过 (d) 白名单。

**F-8 [FRESH] DSH hook 注册面现状** — `config/gsd-hooks.json` ≡ `build/assets/gsd-hooks.json`（diff 零差异，16 hooks / 14 matcher 行，Phase 11 目标 17/14 不在本 phase）。5 个变更 hook 与 3 个共享 lib 均在产物树：`hooks/{gsd-workflow-guard,gsd-agent-isolation-guard,gsd-secret-read-guard,gsd-context-monitor,gsd-read-injection-scanner}.js` + `hooks/lib/{config-read,hook-exit,secret-read-exemptions}.js`。注册行形态=经 `dsh-gsd-suite/run.cjs` 转发（timeout 120/10/5 不等）。

## Canonical Registry Facts（今日 VERIFIED）

在 canonical registry 现场取得（命令 `npm view @opengsd/gsd-core@1.24.0 dist.shasum dist.integrity --registry https://registry.npmjs.org/`，exit 0）：

```
dist.shasum    = '468084a01814a4e41702df73e63a5506a64dd146'
dist.integrity = 'sha512-g3YWTXwqeI+6RfPpjEmteQke74LCDjtDG33bcatNcFeQBcjNRaxdQl+T6MBQ+/gbaSnEf+HvpUSkJHcCFOxSjw=='
```

`[VERIFIED: npm registry]` —— 与 MILESTONE-PLAN §2.1 的 npmmirror 候选值**逐字节一致**（Pitfall 4 判据满足：canonical 已核对，可直接写入 notices 行，无需执行期再取）。写入行模板：

```
| @opengsd/gsd-core | 1.24.0 | 468084a01814a4e41702df73e63a5506a64dd146 | sha512-g3YWTXwqeI+6RfPpjEmteQke74LCDjtDG33bcatNcFeQBcjNRaxdQl+T6MBQ+/gbaSnEf+HvpUSkJHcCFOxSjw== | MIT | https://registry.npmjs.org/@opengsd/gsd-core |
```

## Milestone Research Facts Inherited

（源：`.planning/research/MILESTONE-PLAN-2026-12-02.md` §2.1-§2.6，±SUMMARY/FEATURES。执行期不复查、不推翻。）

- **M-1 [INHERITED]** 1.23.0→1.24.0 delta = 387 文件（155 新增 / 232 变更 / 0 删除）；skills 仅 4 份变更（`gsd-capture`/`gsd-execute-phase`/`gsd-pause-work`/`gsd-resume-work`），无增删 → 72 skills == 72 commands 不变。
- **M-2 [INHERITED]** `references/context-budget.md` 字节级零改动；50/65/75 阈值体系不变 → `DEFAULT_THRESHOLDS {50,65,75}` 与「与 GSD 自带档位对齐」口径零改动。
- **M-3 [INHERITED]** 上游 `hooks/hooks.json` 两版本字节相同 → `config/gsd-hooks.json`（DSH 注册面）升级零改动（本 phase 不碰注册表）。
- **M-4 [INHERITED]** 5 变更 hook 输出仍只用 `hookSpecificOutput.additionalContext`，无 systemMessage/updatedInput → DSH 桥可消费；新增 env `GSD_SECRET_READ_GUARD_ON_CRASH=deny`（secret-read-guard 失败转 block；未设保持 fail-open），UPG-02 要求在测试 profile 判明 DSH 侧 env 传递可用性并记入差异表。
- **M-5 [INHERITED]** `hooks/gsd-config-reload.js` 两版本字节相同（R1 无返工）；`gsd-tools.cjs` 引擎 CLI 有变更但 skills 调用形状不变（gate A runtime-identity 验证）。
- **M-6 [INHERITED]** 基线 `77 registered / 68 pass / 0 fail / 9 skip`（9 skip = uat-harness 7 ＋ plugin-boot 2 环境 skip；BUILD.md:16 活体计数纪律）。

## Standard Stack

| Library | Version | Purpose | Why Standard |
|---------|---------|----------|--------------|
| @opengsd/gsd-core | 1.24.0（升级目标） | 引擎/技能/hooks 树 | 上游唯一引擎源；已在仓 vendored（1.23.0） |
| node:test | Node ≥24 | 测试框架 | 既有全套件；`--test-concurrency=1` |
| @deepseek-ai/dsh-hooks-claude-code | 0.2.2-rc.5 | hooks 桥 | 已 pin，不动 |
| build.mjs 管线 | 现仓 | 取件→staging→捕获→改写→gates | 零改造，只换字面量 |

**零新增 npm 依赖**（STACK.md "What NOT to Add" 全适用）。版本验证：`npm view @opengsd/gsd-core@1.24.0 version` 由今日 registry 查询隐含确认（shasum/integrity 可取即版本存在）；1.24.0 发布于 2026-11-29。

## Package Legitimacy Audit

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| @opengsd/gsd-core | npm | 3d (2026-11-29) | 21.7k/wk | github.com/open-gsd/gsd-core | SUS（仅 age "too-new" 信号；无 postinstall、deprecated=false） | Flagged — planner 加 `checkpoint:human-verify`；canonical 双哈希核对待执行 |

升级的是本包已 vendored 的同一官方项目（@opengsd/gsd-core@1.23.0 → 1.24.0，同 repo URL），SUS 仅为发布龄启发式；缓解 = 官方 release（open-gsd/gsd-core v1.24.0 tag）+ 双哈希字节判据（UID/UPG-01）。

## Runtime State Inventory

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data | 无。引擎不含持久数据；用户项目 `.planning/` 由用户 workspace 持有，引擎替换不触碰 | none |
| Live service config | 测试 profile（3091 验证实例）仍在跑 `dsh-gsd@1.23.0-1.dsh022`；产物树在盘 | code edit：`node build.mjs` 重建 + `dsh plugin add --force` 重装（UPG-06 smoke） |
| OS-registered state | 无（无全局 gsd_run、无调度任务；Key Decision 3） | none |
| Secrets/env vars | 无仓内 secret；新 env `GSD_SECRET_READ_GUARD_ON_CRASH=deny` 由 vendored hook 消费 | none（判明可用性，UPG-02） |
| Build artifacts | `.build-cache/opengsd-gsd-core-1.23.0.tgz`（保留：compat-matrix 1.20.1/1.23.0 回归档取证仍需历史缓存）；`.gsd-build-tmp/` 残留；产物树 5 树 gitignored | 清理 `.gsd-build-tmp/`；新增 `opengsd-gsd-core-1.24.0.tgz` 进 `.build-cache/` |

## Common Pitfalls

1. **notices 行未先写 → 构建即红**：`checkTarballIntegrity` 对 ①/② 档无 1.24.0 行直接 exit 2。**序**：U1 必须先落。警戒信号：`no record for @opengsd/gsd-core@1.24.0`。
2. **staging 残留合并**：installer 读 HOME 合并旧树（2026-11-27 前例 fetched 1.23.0 / staged 1.20.1）。升级前 `rm -rf .gsd-build-tmp`；post-staging gate + gate A 兜底。
3. **PITFALLS.md Pitfall 4 镜像哈希**：本机默认 npmmirror；今日已由 canonical 双哈希核对消解（§Canonical Registry Facts），执行期只按字节判据。
4. **CHANGELOG 与 pkg.version 锁步**：docs-consistency ⑧ 断言首条目 `## [<v>] - <date>` == pkg.version。pkg.version 翻 1.24.0-1.dsh022 时 CHANGELOG 首条目必须同波翻转（新 dated 条目或改头条，历史条目原样保留）——Phase 09 折叠先例:发布日 dated 条目。
5. **compat-matrix.yml 字面 7 格**：pins.matrix.gsd 换轴需同波改 `:27-33`（守卫生成期望派生自 pins，漂移必红 compat-matrix.test ②）。
6. **buid-smoke 76 树断言与 72×1**：copied 树数（76）与 `72 total` 不因引擎升级变——若 1.24 install 布局改变捕获面，先看 build-smoke 断言与 post-staging gate 现场（failed staging 留场取证）。
7. **`--test-concurrency=1` 三处齐备**（Key Decision 8）：test/prepack/CI，升级不引入并行跑法。
8. **不得 git 操作**（用户本会话裁定）：`git diff` 只读可，stage/commit 一律禁止；提交由编排器负责。

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|------|
| 双哈希校验 | 自写哈希比对 | `build.mjs checkTarballIntegrity`（node:crypto sha512/sha1） | 既有 fail-closed exit 2（WR-01 先例） |
| 版本一致性 | 手改多重版本面 | `build/lib/check-pins.mjs --offline` | pins 单一真值 + 白名单 + 三钉等值 |
| gates | 手动 validate | `node build.mjs` 内嵌 `tests/run-gates.sh` | prepack/CI 共享契约 |
| 桥接回归 | 存根宿主 | uat-harness / bridge-gate stdin 载荷模拟惯例 | stdin 载荷驱动，无宿主依赖 |

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | node:test（`node --test`），Node v24.21.0 |
| Config file | 无独立配置 — `package.json` scripts：`"test": "node --test --test-concurrency=1 tests/*.test.mjs"`；`"prepack"` 叠加 `node build.mjs` |
| Quick run command | `node build/lib/check-pins.mjs --offline && node --test --test-concurrency=1 tests/version.test.mjs tests/docs-consistency.test.mjs tests/bridge-gate.test.mjs tests/row-probe.test.mjs tests/compat-matrix.test.mjs tests/rewrite-map.test.mjs tests/context-budget.test.mjs tests/pack-contents.test.mjs`（今日基线 65/65 pass，<1s） |
| Full suite command | `npm test`（77 registered；基线 68 pass / 9 env skip / 0 fail） |
| Full build gate | `node build.mjs`（含 gates A/B/C），只跑 `run-gates.sh` 是空心绿（Phase 06 判定）——gate 证据须来自 build.mjs 构建 stdout |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| UPG-01 | 三档构建 exit 0 + fetched==staged==1.24.0 + gates 全绿 + 双哈希一致 | build/smoke | `GSD_VERSION=1.24.0 node build.mjs` ×3 档；`node --test --test-concurrency=1 tests/build-smoke.test.mjs` | ✅ |
| UPG-02 | 5 hooks + 3 libs 1.24 形态桥接行为 + ON_CRASH env | regression | `node --test --test-concurrency=1 tests/bridge-gate.test.mjs tests/uat-harness.test.mjs`；profile 实装 live probe | ✅ |
| UPG-03 | 版本联动 + check-pins + 77/0 | unit/static | quick run + `npm test` + `npm run prepack`（dry） | ✅ |
| UPG-04 | 72==72 / context-budget 零 diff / read_context_budget 可用 | build/smoke + diff | build-smoke 72×1 断言；`diff <(tar r-e) references/context-budget.md`；profile 实装 TOOLTABLE | ✅ |

### Sampling Rate
- **Per task commit:** quick run command（check-pins + 8 文件子套件）
- **Per wave merge:** `npm test` + 至少一档真实构建（build-smoke 真跑）
- **Phase gate:** 三档各一次构建 exit 0 + `npm test` 77/0 + gates A/B/C + profile 实装证据

### Wave 0 Gaps
- 无。既有测试基建全覆盖（uat-harness 7 + plugin-boot 2 的 env skip 为前置现状，非 gap）。

## Security Domain

### Applicable ASVS Categories
| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V1 Architecture/Threat | yes | 供应链完整性：sha512+sha1 双哈希 fail-closed（notices 行） |
| V5 Input Validation | yes | GSD_VERSION 白名单 regex + check-pins 版本格式白名单 |
| V6 Stored Cryptography | no | 只用哈希校验（node:crypto），无密钥管理 |
| V14 Config | yes | pins 单一真值 + check-pins；50/65/75 阈值零改动 |

### Known Threat Patterns
| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| 镜像投毒 tarball | Tampering | canonical 双哈希判据 + ①/② 档同源校验（WR-01） |
| 残留 staging 旧树 | Spoofing | fakehome + post-staging gate + gate A 双锚 |
| 版本静默漂移 | Repudiation | 恒显式 GSD_VERSION（BUILD.md:39 口径） |

## Open Questions (planner assumptions)

> **(RESOLVED — 2026-12-02 planning round 2 全闭环)**：Q1/Q2/Q3/Q4/Q5/Q6 六问均已由 10-01..10-04-PLAN 采纳（见各 PLAN 的 `decisions_applied`：Q1 CHANGELOG 本 phase 翻 dated 首条目、Q2 轴 `["1.24.0","1.23.0"]`、Q3 判据是字节不是来源、Q4 ON_CRASH 静态+现场双 tier 判定、Q5 发布面零动作、Q6 版本命名 `1.24.0-1.dsh022`）。

1. **CHANGELOG 首条目形态**（docs-consistency ⑧）：pkg.version 翻转时首条目是否新建 dated `## [1.24.0-1.dsh022] - 2026-12-0X`（发布由 Phase 12 定稿）还是维持 `[Unreleased]` 架构——需计划内定；任一路线 ⑧（首条目==pkg.version）必守。已知约束（Q1 公布日期留待 Phase 12 定稿的可能性）——建议 Phase 10 就翻（UPG-03 全链联动），Phase 12 只收口叙事。
2. **pins.matrix.gsd 换轴形态**：`["1.24.0","1.23.0"]`（回归档 1.23.0）或 `["1.24.0","1.20.1"]`。建议前者：1.23.0 缓存伴随 `.build-cache` 仍在，回归档成本更低，且 compat-matrix.yml 回归格 32 行由 `1.20.1`→`1.23.0`；compat-matrix.test ② 会强制 7 格同步。
3. **④ 档在线 pack 取证**：本机直接 `npm pack` 即自带镜像候选（npmmirror），判据只看双哈希字节（Phase 06 口径）——计划中要明确「判据是字节，不是来源」。
4. **GSD_SECRET_READ_GUARD_ON_CRASH env 传导路径不明**：milestone 研究未定桥 hook 执行环境是否透传自定义 env（§2.3 遗留验证点）——UPG-02 判定落在执行期，需 profile live probe 或 bridge.js/run.cjs 静态证据；差异表写入措辞由证据决定。
5. **发布面零触碰**：UPG-01..04 无 npm publish / deprecate / Release 动作（Phase 12）。
6. **`× 版本命名`**：`1.24.0-1.dsh022`（Q1 建议值）已隐含被 UPG-03 采用，rev 不归零沿 1.23.0-1 先例。

## Recommended Implementation Sequence

**U1 取证与 notices 行**（今日已消解大半）：按 §Canonical Registry Facts 值写 `THIRD-PARTY-NOTICES.md` 1.24.0 行 + `:12` 备注行核对日期；`npm_config_registry=https://registry.npmjs.org npm pack @opengsd/gsd-core@1.24.0` 双哈希复核后 `.build-cache/opengsd-gsd-core-1.24.0.tgz` 落位（6,255,609B 量级）。
**U2 版本常量**：`build.mjs:320` → `'1.24.0'`；清理 `.gsd-build-tmp/`。
**U3 构建三档取证**：① `GSD_TARBALL=…/1.24.0.tgz`、② 裸缓存档（完整性门触发）、④ 在线 npm pack——各 exit 0 + `fetched == staged == 1.24.0` + gates A/B/C；stdout 三档留存。
**U4 tracked 面联动**：`build/assets/pins.json`（version + matrix.gsd 轴）→ `package.json:3` → `tests/version.test.mjs:54` → `tests/docs-consistency.test.mjs:138/159/373` → `CHANGELOG.md` 首条目 + 新 bullet → `build.mjs` 注释陈旧串 → `BUILD.md` 12 处 → `.github/workflows/compat-matrix.yml:27-33` 7 格。README/docs 零字样已核（F-2），仅复核无隐性版本叙事。同波 `check-pins --offline` green。
**U5 桥接回归与全量**：uat-harness（5 hooks 载荷）/ bridge-gate / row-probe 全绿；`npm test` 77/0（9 skip 维持）。
**U6 引擎 smoke 与不变式守恒证据**：`runtime-identity --raw` 报 `@opengsd/gsd-core@1.24.0`；抽查 1.24 新 verb（`state sessions`、`loop render-hooks`）；测试 profile 实装：72 skills 可见、`read_context_budget` 可用、ON_CRASH=deny 判定 + 差异表句。
**U7 收口**：`npm run prepack` gate 等效验证、git status 仅 tracked 面 9 文件、证据入 phase SUMMARY。

## Sources

- 现场核实（本会话 Read/grep/实跑）：build.mjs:238-453、THIRD-PARTY-NOTICES.md、build/assets/pins.json、package.json、tests/{version,docs-consistency,bridge-gate,row-probe,compat-matrix,uat-harness,build-smoke}.test.mjs、tests/run-gates.sh、build/lib/check-pins.mjs、config/gsd-hooks.json、.github/workflows/compat-matrix.yml、.planning/config.json
- `npm view @opengsd/gsd-core@1.24.0 dist.shasum dist.integrity --registry https://registry.npmjs.org/`（2026-12-02，exit 0）
- 里程碑固化：`.planning/research/MILESTONE-PLAN-2026-12-02.md` §2.1-2.6、SUMMARY / STACK / FEATURES / ARCHITECTURE / PITFALLS
- 决策源：10-CONTEXT.md、REQUIREMENTS.md UPG-01..04、ROADMAP.md Phase 10、STATE.md Key Decisions 1-10

## Metadata

**Confidence breakdown:**
- 版本锚点与管线面：HIGH — 全部本会话 Read/grep + 65/65 子套件实跑
- canonical 哈希：HIGH — npmjs registry 现场查询（exit 0）且与 npmmirror 候选一致
- 桥接回归覆盖：HIGH — 既有测试基建，Phase 08/08.1 先例同一 stdin 载荷惯例
- 1.24 引擎上游行为：MEDIUM — 依赖冻结的 387-diff 里程碑清点（预研一次核实），U5 回归兜底

**Research date:** 2026-12-02
**Valid until:** 2026-12-16（升级目标值冻结；若 npmjs 上 1.24.0 元数据被重发布需复核）
