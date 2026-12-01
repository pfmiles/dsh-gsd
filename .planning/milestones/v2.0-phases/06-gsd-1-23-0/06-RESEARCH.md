# Phase 6: GSD 1.23.0 基线迁移 - Research

**Researched:** 2026-11-27
**Domain:** 构建管线基线迁移 —— npm tarball 取源（四档）→ 官方 installer staging → 四树捕获/改写/注入 → gates A/B/C；外加版本真源链条（`pins.json` / `package.json` / `README` / `CHANGELOG` / `THIRD-PARTY-NOTICES.md` / CI 矩阵）与宿主行级可加载性
**Confidence:** HIGH（代码、测试、文档全部本次会话读取；registry 与本地 tarball 双向核对；关键判据已在只读范围内实跑）

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01：先审后补，不从零盲跑。** 第一轮派**独立审计子代理**（fresh context），按 `BASE-01` / `BASE-02` 逐条审当前树与文档，产出「已满足 / 缺口」清单——**只列事实与缺口，不下 PASS/FAIL 判定**；我据此只跑缺口所需的命令，不为了「看起来做过」而重复已成立的门。
- **D-02：取件档证据 ① ② ④ 各跑一次。** `BASE-01` 原文点名三档，逐字对应：
  - ① 显式档：`GSD_TARBALL=<repo>/.build-cache/opengsd-gsd-core-1.23.0.tgz node build.mjs`（同时证明 ①② 共用的 integrity 校验入口）
  - ② 缓存档：默认路径，`tests/build-smoke.test.mjs:65` 已含一次真实构建，`:227` 还有 WR-01 负向（篡改 tgz 必须 exit 2）
  - ④ 在线档：`fetchEngine()` 按 ①→②→③→④ 顺序取源，缓存命中就不会联网 ⇒ 必须**临时挪走** `.build-cache/opengsd-gsd-core-1.23.0.tgz` 才能落到在线 `npm pack`，跑完**必须移回**
  - ③ `GSD_PACKAGE_DIR` **不在 BASE-01 原文**，只做代码路径审阅，不构造证据
- **D-03：审计与判定由两个互不知情的子代理完成。** 第二轮派**干净的 verifier 子代理**，只看「树 + 我留下的命令证据」，写逐条 ID 的 `06-VERIFICATION.md`。理由：v1.0 的记账缺口正是「能力有证据、需求 ID 没被任何人判过」（`PROJECT.md:32` 记 10 个无承保 ID）；执行者自己下结论等于同一视角自证。
- **D-04：修复边界 = 只有使 BASE-01/02 判据变红的问题在本 phase 修。** 其余发现（陈旧文档句、状态文件自相矛盾、与基线无关的测试缺口）写进 `06-SUMMARY.md` 的 deferred/backlog，**不在 Phase 6 动手**——避免把 Phase 7/8 的话抢了，也避免 SUMMARY 混入大量「顺手改」。
- **D-05：版本串不带宿主 rc。** 保持 `<gsd-ver>-<rev>.dsh<line>`，`rc` **不写进版本串**。候选编码 `1.23.0-1.dsh022rc5` / `1.23.0-1.dsh022.5` / `1.23.0-1.dsh022-rc5` 实测在 `parseVersion`（`build/lib/check-pins.mjs:29`）下**全部为 `null`**；即使放宽文法也不可行——semver 规定 prerelease 字段更少者更小，于是「服务 0.2.2 正式版」的版本会排在自己「服务 rc.5」的版本之下，`latest` 与最大版本比较都会挑错（`tests/version.test.mjs:32-50` 已把这类形态记为「Pitfall 1 排序病理」并列为非法）。rc 由三处承载，均不需版本串参与：`package.json` 的 `engines.dsh`（精确、随包发出、安装期 fail-closed）、`pins.lines.022.dshRc`（发布期真值）、`rev` 单调递增（宿主每次 rc 变化必发新 rev）。宿主拒绝时返回结构化 `ManagementError{ code:'incompatible-version', incompatible[].requirements['engines.dsh'] }`，rc 在失败路径上显式可见。**替代做法（可纳入 BASE-02 的 README 同步，若 planner 判定超范围则记 backlog）**：README 兼容表补「插件版本 → 需要的 DSH 精确版本」对照，不动文法、不动测试。**唯一会推翻本决策的条件**：需要并行支持同一条线的多个 rc —— 那时 `pins.lines` 的键（`022`）与版本文法必须一次性同时放宽。 — **Reversibility:** costly — 版本串已对 npm 公开（`1.20.1-1.dsh022` 是 `dist-tags.latest`，且 tag 名与版本串逐字相同），日后改文法要连带 `parseVersion`、4 组单测、CHANGELOG 标题、tag 命名、README 双语示例与历史已发布版本的解释
- **D-06：`rev = 1`，并同步修正 ROADMAP 的「rev 3」。** `BUILD.md:200` §⑤ 的规则是「`(gsd-ver, 行)` 对 rev 递增」——rev 按 (GSD 版本, 行) 计数，换 GSD 版本从 1 起。npm 实际只有 `0.0.0-stage` 与 `1.20.1-1.dsh022`（`dist-tags.latest`）；`1.20.1-2.dsh022` 仅是 CHANGELOG 草稿，从未发布。故 `(1.23.0, 022)` 首发 = `1.23.0-1.dsh022`，`package.json` 现状正确，**本 phase 不改版本号**。`ROADMAP.md` Phase 9 的 Goal 已由「出 rev 3 发布候选」改为「出 `1.23.0-1.dsh022` 发布候选」并注明计数规则（同一次收尾提交）。 — **Reversibility:** costly — 版本串已对 npm 公开且 tag 名与版本串逐字相同，改 rev 语义要连带历史版本的 CHANGELOG 条目与已发布 `latest` 的解释
- **D-07：`matrix.gsd` 第二格 `1.20.1` = 构建管线回归档，不是支持声明。** 该格证明「上一版引擎仍能走通构建管线」（回滚能力）；**README 不得据此声称支持 1.20.1 引擎**。旁证两条：① 该格产物版本串为 `1.23.0-1.dsh022` 而引擎是 1.20.1，本就不可能是发布物；② `.build-cache` 只有 1.23.0，该格在 CI 里必然走在线 `npm pack`。要求：在该 workflow 的注释与 `BUILD.md` 的矩阵轴说明处写明「回归档」用途。
- **D-08：既有改动只验证不认领，且必须留显式清单。** `06-SUMMARY.md` 单列「既有改动（未认领）」一节，逐条列 commit hash——至少 `7e9955e`（effect 契约）、`c3e3b93`（import 隔离）、fakehome 清理 + staged 版本 gate、`build-smoke` 版本源改读 pins、`1311d51`（CI `file:` 修复）。注入块的**语义**（50/65/75 三级、`read_context_budget` 调用文案）归 Phase 8 的 CTX-04/CTX-06；Phase 6 只断言 `BASE-01` 自己的判据（72 个 adapter 块、构建 exit 0、gates A/B/C），**不得把注入内容写成本 phase 交付物**。

### Claude's Discretion

- 两轮子代理的具体 prompt、证据格式与 `06-VERIFICATION.md` 的表格形态（沿用 v1.0 `VERIFICATION` 惯例即可）
- ④ 档触发时临时挪动缓存的具体命令与恢复校验（前提：跑完 `.build-cache/opengsd-gsd-core-1.23.0.tgz` 必须回到原位且校验和不变；**不得让缓存处于缺失状态进入提交**）
- 缺口回填所需命令的执行顺序与是否需要 `tests/run-gates.sh` 参与
- `BASE-01` 的「三种取件档」如何拆成可判子项（建议每档一行：档名 / tgz 路径 / 校验和 / exit code / 关键输出行）

### Deferred Ideas (OUT OF SCOPE)

- **线号宽度缺陷（backlog，不在 Phase 6）** — `build/lib/check-pins.mjs:29` 的 `dsh(\d{3})` 把线号锁死 3 位，即 minor 与 patch 都只能是 1 位数；实测 `1.23.0-1.dsh0210`（0.2.10）与 `1.23.0-1.dsh0010`（0.10.0）均解析为 `null`，届时发布会以 `invalid version` 挡住且不提示真因。修法为定宽零填充（如 `dsh002002`），且必须与 `pins.lines` 键、版本文法、测试一次性同改。**本 phase 只记录不修。**

首轮 discuss 时排除的三块灰区（版本串格式、rev 数值、GSD 轴语义、归属边界）已于同日全部定案，见 D-05 / D-06 / D-07 / D-08。本 phase 没有其他界外想法。
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| BASE-01 | GSD 引擎升级到 `@opengsd/gsd-core@1.23.0`（skills 仍 72 个）；三种取件档（在线 `npm pack` / `.build-cache` / `GSD_TARBALL`）构建均 exit 0，`THIRD-PARTY-NOTICES.md` 新增 1.23.0 canonical 行（`dist.shasum` + `dist.integrity`），双 gate A/B/C 通过 | 三档的分档证据命令、各档专属 stdout 标记行与失败面见 §Code Examples / §Architecture Patterns；NOTICES 1.23.0 行已与 registry 逐字节核对通过（§Standard Stack 版本核对）；72×1 与 gate A 锚点已在只读范围内预检通过（§Summary 事实表）；`gates: all passed (A/B/C)` 由 `tests/run-gates.sh:100` 唯一产出 |
| BASE-02 | 插件版本升到 `1.23.0-<rev>.dsh022`，`pins.json`（`version` / `dshRc` / bridge / peer）与本仓库单测、README、CHANGELOG 同步；`check-pins --offline` 全绿 | 版本/`dshRc`/bridge/peer 四条对齐断言逐条给出出处（`build/lib/check-pins.mjs:100-186`），`check-pins --offline` 已实跑 exit 0；文档侧由 `tests/docs-consistency.test.mjs` 16 条守护，其中 4 条会在改文档时误伤（§Common Pitfalls 4/5）；套件活体计数 58 的自校验机制见 `tests/docs-consistency.test.mjs:505-550` |
</phase_requirements>

## Summary

本 phase 的代码面已在 HEAD 落地（`fde93c6` 迁移 + 后续直改提交，工作树干净、HEAD `e89699e`）。我在**只读范围内**对 4 条 success criteria 的每个可预检锚点做了实测，结论是：**基线的机器面基本已经成立，缺的是「证据」与两处显式交付物**。

已实测站得住的（本次会话直接跑出，非推断）：

| 判据锚点 | 实测 | 出处 |
| --- | --- | --- |
| `gsd-core/VERSION` = `1.23.0` | `1.23.0` | 文件内容；`gsd-core/VERSION` |
| 引擎 `runtime-identity --raw` | `{"packageName":"@opengsd/gsd-core","version":"1.23.0"}` | `node gsd-core/bin/gsd-tools.cjs runtime-identity --raw` |
| `skills/` 数量 | 72 | `ls skills \| wc -l` |
| 72 份 `SKILL.md` 各恰 1 个 adapter 标记 | 72/72 合格，0 例外 | 逐文件 `grep -c "gsd:dsh-adapter begin"` |
| gate A/B/C（当前产物树，B1 空转） | `gates: all passed (A/B/C)`，**exit 0** | `GSD_VERSION=1.23.0 GSD_STAGING_ROOT=/nonexistent-staging-dir-probe bash tests/run-gates.sh` |
| `check-pins --offline` | `pins: all consistent (line dsh022)`，**exit 0** | `node build/lib/check-pins.mjs --offline` |
| NOTICES 1.23.0 行 ↔ registry | `dist.shasum` / `dist.integrity` **逐字节相等** | `npm view @opengsd/gsd-core@1.23.0 dist.shasum dist.integrity --registry https://registry.npmjs.org/` vs `THIRD-PARTY-NOTICES.md:8` |
| `.build-cache` tgz 字节 ↔ NOTICES | SHA-1 `f86a165df902c5c5972d74cf1dabaf32d6e492dd`；SHA-512 base64 `OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g==` | `shasum -a 1/-a 512` on `.build-cache/opengsd-gsd-core-1.23.0.tgz` |
| 非构建套件 7 个文件 | 45 tests / **44 pass / 0 fail / 1 skip** | `node --test --test-concurrency=1 tests/{version,docs-consistency,compat-matrix,context-budget,rewrite-map,row-probe,plugin-boot}.test.mjs` |
| `pack-contents` 4 条 | 4/4 pass | `node --test tests/pack-contents.test.mjs` |
| gsdtest 已装快照 | `dsh-gsd@1.23.0-1.dsh022` + 引擎 1.23.0 | `node -p require('~/.dsh/profiles/gsdtest/node_modules/dsh-gsd/package.json').version` |
| `row-probe` 两行（gsdtest 现有快照） | 两行均 `load`，**exit 0** | `DSH_INSTALL_DIR=<global dsh> node build/lib/row-probe.mjs --profile ~/.dsh/profiles/gsdtest --dsh 0.2.2-rc.5` |

因此「缺口」集中在四类，且全部是**可枚举、可执行的**：

1. **三档取件的运行证据不存在**（没有任何一次带档名与校验和的记录）。`②` 档事实上被 `tests/build-smoke.test.mjs:65` 的真实构建覆盖，但输出被测试框架吞掉；`①` 与 `④` 从未在本轮跑过。
2. **一次全量 `npm test` 的证据不存在**。58 条注册数已由 `tests/docs-consistency.test.mjs:505` 的活体计数断言锁住（我实测 58），但含真实构建的 `build-smoke`（2 条）与 `uat-harness`（7 条，本地恒 skip）未跑。
3. **D-07 的显式交付物完全缺失**：`.github/workflows/compat-matrix.yml` 与 `BUILD.md` 里**都没有**「1.20.1 格 = 回归档」的字样（`grep -n "回归\|regression"` 在 workflow 无命中）。这是唯一一条「已锁决策但代码面尚未落地」的项，属本 phase 判据。
4. **若干文档句与已锁决策矛盾**（`BUILD.md:201` 的矩阵轴语义、`BUILD.md:142-147` §⑦ 的「1.23.0 canonical」表内实际是 1.20.1 的值、`README.md:43/150` 的回滚示例指向从未发布的 `1.20.1-2.dsh022`）。按 D-04，只有被判为「使 BASE-02 的『README 同步』变红」的才在本 phase 修，其余进 `06-SUMMARY.md` 的 deferred；本文件 §Common Pitfalls 与 §Open Questions 已把它们的判据归属标清。

**Primary recommendation:** 把本 phase 拆成三个不可合并的波：**波 1 只读审计**（不许跑 `build.mjs` / `npm test`，用本文件 §Code Examples 的只读预检命令产事实表）→ **波 2 缺口回填**（按「先文档后构建」还是「先构建后文档」有硬约束，见 §Common Pitfalls 3/4/5，推荐**先完成 D-07 文档改动并跑 `docs-consistency` 单文件**，再跑三档构建与全量套件，最后重装 gsdtest + row-probe）→ **波 3 干净 verifier 只读判定**（不看波 2 的叙述，只看树 + 证据文件）。三档证据行必须包含「档名 / tgz 绝对路径 / SHA-512 / SHA-1 / exit code / 该档专属 stdout 行」，仅写 `exit 0` 不构成证据（`PROJECT.md:66` 的 exit-code 纪律）。

## Architectural Responsibility Map

> 本仓不是多层 Web 应用，而是「构建管线 + 静态真源 + 宿主编排」三段式。下表按本仓真实的层归属改写，供 planner 做任务分派与 plan-checker 核对。

| Capability | Primary Tier | Secondary Tier | Rationale |
| --- | --- | --- | --- |
| 取源四档探测与完整性门（`GSD_TARBALL` / `.build-cache` / `GSD_PACKAGE_DIR` / `npm pack`） | **构建管线**（`build.mjs:263-310`） | 本地状态（`.build-cache/`，gitignored） | 取源顺序与 fail-closed 语义只在这一处；档位的可用性由本机文件系统决定，代码无权自愈（`BUILD.md:69`：build 从不写 `.build-cache`） |
| staging 与产物树生成 | **构建管线**（官方 installer 透传，`build.mjs:337-368`） | 上游 tarball（`@opengsd/gsd-core`） | 「绝不手写 staging」是既定纪律；产物形态由上游客商安装器决定，本仓只做白名单捕获 |
| gates A/B/C | **构建管线**（`tests/run-gates.sh`，build/prepack/CI 三方共享） | — | 单写模式：gate 语义只能改这一处 + `BUILD.md` §⑥ |
| 版本 / 宿主 pin / 桥 pin / 矩阵轴的**单一真值** | **静态真源**（`build/assets/pins.json`） | 执行真值 `package.json` | `check-pins.mjs:1-11` 明说 pins 是「single truth source of version strings」，package.json 是 execution truth，二者漂移即 exit 2 |
| 版本对齐的机器判定 | **构建管线**（`build/lib/check-pins.mjs`） | CI（`compat-matrix.yml:35`） | 唯一对照器；CI 只是复用同一条命令并加 `--offline` |
| 文档一致性（README/CHANGELOG/BUILD 措辞与计数） | **测试层**（`tests/docs-consistency.test.mjs`） | 文档本身（README / BUILD / CHANGELOG） | 文档是产物，断言才是真值；改文档必须先读这 16 条断言（否则会被自己的守卫打红） |
| CI 矩阵格与门控形态 | **CI**（`.github/workflows/compat-matrix.yml`） | 测试层（`tests/compat-matrix.test.mjs`） | 格集合 = `pins.matrix` 笛卡尔积（双向精确等值），所以改轴只能改 pins |
| 宿主行级可加载性 | **宿主消费面**（profile 的 `node_modules` 解析 + 宿主 `evaluatePluginCompatibility`） | 探针（`build/lib/row-probe.mjs`） | 只有宿主的求值函数是兼容性真值；探针只转述（`row-probe.mjs:1-9` 的立论） |
| 需求 ID 级判定 | **独立 verifier**（`06-VERIFICATION.md`） | 证据文件（`06-SUMMARY.md` / 命令日志） | D-03：执行者不下自己的结论 |

## Standard Stack

> 本 phase **不新增任何依赖**。下表是本 phase 判据实际消费的既有栈，版本均为本次会话 `--version` / `npm view` 实测。

### Core

| 组件 | 版本 | 用途 | 为什么是标准 |
| --- | --- | --- | --- |
| Node.js | `v24.21.0` | 引擎 CLI、构建脚本、`node --test` runner | `package.json:21` `"node": ">=24"`；`pins.json:2` `"node": ">=24"` |
| npm | `12.2.1` | ④ 档 `npm pack`；`npm view` canonical 取样 | `build.mjs:297` 直接 spawn `npm`；`check-pins.mjs:192` 用 `npm view` 做 registry 采样 |
| `@opengsd/gsd-core` | `1.23.0` | 被嵌入的 GSD 引擎资产 | `THIRD-PARTY-NOTICES.md:8` 的 canonical 行；`BUILD.md:35` 默认值表 |
| DeepSeek Harness (`dsh`) | `0.2.2-rc.5` | 宿主；`evaluatePluginCompatibility` 是兼容性真值；`plugin` 子命令转发 pnpm | `dsh --version` → `0.2.2-rc.5`；`package.json:22` `"dsh": "0.2.2-rc.5"` |
| bash | `/bin/bash` | `tests/run-gates.sh` 执行器 | `build.mjs:437` `spawnSync('bash', …)` |

### Supporting

| 组件 | 版本 | 用途 | 何时使用 |
| --- | --- | --- | --- |
| 系统 `tar` | `/usr/bin/tar`（bsdtar） | 解包 npm tarball | `build.mjs:306-308`；缺失即 exit 1（`tar unavailable`） |
| `@deepseek-ai/dsh-app-boot` | 随全局 dsh 一起安装 | `row-probe` 借它的 `evaluatePluginCompatibility` | 仅在要跑 `row-probe` 时；**唯一**可用注入点是 `DSH_INSTALL_DIR`（`row-probe.mjs:110-111`）或 `--host`（`:105`） |
| `zstd` | `/Users/yue.weny/miniconda3/bin/zstd` | 解 `session.v4.jsonl.zstd` | 仅 `uat-harness` 的 live 用例需要；本 phase 不跑 |
| pnpm（由 `dsh plugin` 转发） | 宿主内置 | `file:` 目录依赖的 `directory` 解析 | 只在「重装 gsdtest」这步出现 |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
| --- | --- | --- |
| ② 档 `.build-cache` 直接当证据 | ① 档 `GSD_TARBALL` 指同一文件 | 二者共用 `checkTarballIntegrity`（`build.mjs:236-261`），但 **stdout 标记行不同**（`build: GSD_TARBALL integrity verified…` vs `build: .build-cache integrity verified…`）⇒ 两档必须各跑一次，不能互相顶替（D-02） |
| ④ 档「挪走缓存」 | 改 `GSD_VERSION` 到无缓存版本 | 会直接把测试的构建版本改掉（`tests/build-smoke.test.mjs:27` 读 `pins.matrix.gsd[0]`），且污染矩阵；不采用 |
| ④ 档「挪走缓存」 | 设 `GSD_PACKAGE_DIR` 到一个不存在的目录 | **无效**：② 档先命中（`build.mjs:282` 的 `existsSync(cacheTgz)` 早于 `:286` 的 `pkgDirEnv`），仍走缓存 |
| `row-probe --profile <repo>` | 在 repo 里 `npm install @deepseek-ai/dsh` 再用 `compat-probe` | 会往 `node_modules/` 里装 100+ MB 宿主；且 `compat-probe` 本身不是本 phase 判据。不采用 |
| 直接 `bash tests/run-gates.sh` 当 gate 证据 | 跑完整 `node build.mjs` | 单独跑时 `GSD_STAGING_ROOT` 可传任意串 ⇒ **gate B1（staging 根残留）空转**，只能作审计预检，不能替代构建内嵌的 gates |

**Installation:**

```bash
# 本 phase 不安装任何新依赖。仅复用既有全局工具：
node --version          # v24.21.0
npm --version           # 12.2.1
dsh --version           # 0.2.2-rc.5
```

**Version verification**（本次会话实跑）：

```bash
npm view @opengsd/gsd-core@1.23.0 dist.shasum dist.integrity \
  --registry https://registry.npmjs.org/
# → f86a165df902c5c5972d74cf1dabaf32d6e492dd
# → sha512-OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g==

npm view dsh-gsd versions dist-tags --registry https://registry.npmjs.org/
# → versions: ["0.0.0-stage", "1.20.1-1.dsh022"]；dist-tags.latest: "1.20.1-1.dsh022"
```

第二行直接证实了 D-06 的判断：**`1.20.1-2.dsh022` 从未发布**（而 `README.md:43` / `README.md:150` 的回滚示例正指向它）。

## Package Legitimacy Audit

> 本 phase 不选型、不新增包；下表审计的是已被 `build.mjs` 取源的**唯一**第三方包，因为 BASE-01 的判据就压在它的字节上。

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `@opengsd/gsd-core@1.23.0` | npm | 该版本 `publishedAt` = `2026-11-23T02:38:10.387Z`（距研究日 4 天） | 24,122/wk | `git+https://github.com/open-gsd/gsd-core.git` | **[SUS]**（`reasons: ["too-new"]`） | 保留并显式标注。**不加 `checkpoint:human-verify`**：它不是新引入的包，而是本仓自 v1.0 起钉住的 incumbent 引擎；`postinstall: null`、`deprecated: false`、repo 存在；且其字节已被 `THIRD-PARTY-NOTICES.md:8` 的 SHA-512 + SHA-1 双锚与 registry 双向核对（本次会话逐字节相等）。风险远低于新包安装，且 D-02 已锁定证据路径 |

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** `@opengsd/gsd-core`（唯一信号是 `too-new`，即该版本刚发布 4 天；下载量与仓库地址均正常）

> 判定来源：`node gsd-core/bin/gsd-tools.cjs query package-legitimacy check --ecosystem npm @opengsd/gsd-core` → `verdict: "SUS"`、`signals.weeklyDownloads: 24122`、`signals.postinstall: null`。
> `query classify-confidence --provider npm --package @opengsd/gsd-core --ecosystem npm --verified` 返回 `confidence: "LOW"`（受 SUS 判定影响）⇒ 本文件对该包的一切**版本/字节**主张不引用该 seam 的档位，而引用「本次会话读到的仓内真源行 + registry dist 元数据」这两条可复查证据。

## Architecture Patterns

### System Architecture Diagram

```
                      ┌───────────────────────────────────────────────┐
   (用户 / CI)  ──────►│ node build.mjs     GSD_VERSION=env||'1.23.0'  │
                      │                   build.mjs:318（格式 ^\d+\.\d+\.\d+$）│
                      └───────────────┬───────────────────────────────┘
                                      ▼
                      ┌───────────────────────────────────────────────┐
                      │ fetchEngine()  ← 固定探测顺序，命中即止        │
                      │ build.mjs:263-310                             │
                      └──┬────────┬────────┬────────┬─────────────────┘
              ①GSD_TARBALL│  ②.build-cache│  ③GSD_PACKAGE_DIR│  ④npm pack
                         ▼        ▼        ▼        ▼
                    ┌────────────────────────┐  ┌──────────────────┐
                    │checkTarballIntegrity() │  │ 无完整性门（④）    │
                    │sha512 ⊕ sha1 vs NOTICES│  │ 只有 pre-gate 兜底 │
                    │build.mjs:241-261       │  │ build.mjs:295-303 │
                    └───────────┬────────────┘  └────────┬─────────┘
                                └──────────┬─────────────┘
                                           ▼
                    ┌──────────────────────────────────────────────┐
                    │ pre-gate: fetched.version == GSD_VERSION      │ ← exit 2
                    │ build.mjs:328-335                            │
                    │ staging: node <pkg>/bin/install.js --claude   │ ← exit 1
                    │ build.mjs:337-356（CLAUDE_CONFIG_DIR=staging, │
                    │   HOME=fakehome，每次重建 fakehome）           │
                    │ post-staging gate: staged/VERSION == GSD_VERSION│ ← exit 2
                    │ build.mjs:358-368                            │
                    └───────────────┬──────────────────────────────┘
                                    ▼
                    ┌──────────────────────────────────────────────┐
                    │ ⑤ 四树白名单捕获（skills/gsd-* + gsd-core +   │
                    │    hooks + scripts + config/gsd-hooks.json）  │
                    │    + hooks/dsh-gsd-suite/run.cjs 重放         │
                    │    + ui-frontend-evidence.cjs 整文件覆盖       │
                    │ ⑥ 以 staging 根为基准改写四树                 │
                    │ ⑦ 72 份 adapter note + 3 份 context-budget 块 │
                    └───────────────┬──────────────────────────────┘
                                    ▼
                    ┌──────────────────────────────────────────────┐
                    │ ⑧ bash tests/run-gates.sh（staging 清理前）    │
                    │    A: VERSION ⊕ runtime-identity 双锚         │
                    │    B: B1 staging根 / B2 homedir / B3 /Users  │
                    │    C: 72 × 每文件恰 1 个 adapter 标记         │
                    └───────────────┬──────────────────────────────┘
                          exit 2 ◄──┤
                                    ▼ exit 0
                    ┌──────────────────────────────────────────────┐
                    │ ⑨ rm staging + fakehome                      │
                    │ stdout: "…copied 76 trees… (72 total)"        │
                    └──────────────────────────────────────────────┘

  安装面（与构建面解耦，只读消费产物树）：
    产物树 ──► pnpm(directory) ──► <profile>/node_modules/dsh-gsd ──► 宿主 cordis
                                        │
                                        └─► row-probe.mjs：按宿主规则逐行求值
```

### Recommended Project Structure（本 phase 触及的文件，全部已存在）

```
dsh-gsd/
├── build.mjs                       # 取源四档 / 三道版本门 / 捕获改写注入 / spawn gates
├── build/
│   ├── assets/pins.json            # 版本与矩阵单一真源（BASE-02 的中心）
│   └── lib/
│       ├── check-pins.mjs          # 版本/pin 对照器（parseVersion 单一实现）
│       ├── row-probe.mjs           # 行级探针（SC4 的机器）
│       ├── compat-probe.mjs        # 宿主求值探针（本机不可跑，见 Pitfall 8）
│       └── rewrite-map.cjs         # 9 对改写映射（单一来源）
├── tests/
│   ├── run-gates.sh                # gates A/B/C 唯一实现
│   ├── build-smoke.test.mjs        # 唯一会原地重建产物树的测试（含 WR-01 负向）
│   ├── docs-consistency.test.mjs   # 16 条文档守卫（含 58 活体计数自校验）
│   └── compat-matrix.test.mjs      # 9 条 workflow 静态守卫
├── THIRD-PARTY-NOTICES.md          # SBOM canonical 表（①/② 档校验的真值）
├── BUILD.md                        # 构建契约（D-07 要求在此写明矩阵轴语义）
├── README.md                       # 双语版本/兼容声明（BASE-02 的「README 同步」）
├── CHANGELOG.md                    # 首条目必须 == package.json.version（docs-consistency ⑧）
└── .github/workflows/compat-matrix.yml  # 4 格矩阵（D-07 要求在此加注释）
```

### Pattern 1: 三档取件分档取证（每档一条独立证据行）

**What:** 一个档位 = 一次独立 `node build.mjs` 调用 + 该档专属 stdout 标记行 + tarball 的双哈希。三档不能合并成一次运行，因为 `fetchEngine()` 命中即止。
**When to use:** BASE-01 的验收取证；以及将来任何「换引擎版本」的 phase。
**Example:**

```bash
# ① 显式档 —— tier='GSD_TARBALL'；stdout 前缀 "build: GSD_TARBALL integrity verified"
cd /Users/yue.weny/frontWorkspace/gsd-on-dsh/dsh-gsd
GSD_TARBALL=$PWD/.build-cache/opengsd-gsd-core-1.23.0.tgz node build.mjs 2>&1 | tee /tmp/p6-t1.log
# 期望：build: GSD_TARBALL integrity verified against THIRD-PARTY-NOTICES.md (sha512 + sha1)
#       build: fetched via GSD_TARBALL; unpacking with system tar
#       gates: all passed (A/B/C)
#       build: fetched @opengsd/gsd-core@1.23.0, copied 76 trees, … (72 total)
echo "exit=$?"   # 必须 0

# ② 缓存档 —— tier='.build-cache'；默认路径，无 env
node build.mjs 2>&1 | tee /tmp/p6-t2.log
# 期望：build: .build-cache integrity verified against THIRD-PARTY-NOTICES.md (sha512 + sha1)

# ④ 在线档 —— 必须先挪走缓存（否则②档命中）
mv .build-cache/opengsd-gsd-core-1.23.0.tgz /tmp/p6-cache-backup.tgz
npm_config_registry=https://registry.npmjs.org/ node build.mjs 2>&1 | tee /tmp/p6-t4.log
# 期望：build: fetched via npm pack; unpacking with system tar
shasum -a 1 .gsd-build-tmp/opengsd-gsd-core-1.23.0.tgz   # 必须 f86a165d…
mv /tmp/p6-cache-backup.tgz .build-cache/opengsd-gsd-core-1.23.0.tgz
shasum -a 1 .build-cache/opengsd-gsd-core-1.23.0.tgz     # 归位后复核，必须仍 f86a165d…
```

### Pattern 2: 用「单文件套件」做文档改动的短路反馈

**What:** 改 `BUILD.md` / `README.md` / workflow 后，先只跑 2 个静态套件（秒级），确认没踩守卫，再跑全量。
**When to use:** 波 2 的任何一次文档提交前。
**Example:**

```bash
node --test tests/docs-consistency.test.mjs tests/compat-matrix.test.mjs
# 期望 25 tests / 25 pass / 0 fail（16 + 9）
```

### Pattern 3: 先构建后重装（`file:` 是冻结快照）

**What:** `dsh plugin add file:<repo>` 由 pnpm 以 `directory` 类型解析（`~/.dsh/profiles/gsdtest/pnpm-lock.yaml:49` 的 `resolution: {directory: …, type: directory}`），装出来的 `node_modules/dsh-gsd` 是**按 `files` 白名单过滤后的硬链接副本**（实测：无 `.planning/`、无 `tests/`）——它不会替你跑 `build.mjs`。
**When to use:** SC4 的「重装到 gsdtest」这一步。
**Example:**

```bash
# 顺序不可颠倒：产物树先成立，快照才装到正确内容
node build.mjs
dsh plugin --profile gsdtest add --force "file:$PWD"
node -p "require('$HOME/.dsh/profiles/gsdtest/node_modules/dsh-gsd/gsd-core/VERSION').trim()"  # 1.23.0
DSH_INSTALL_DIR=/Users/yue.weny/.nvm/versions/node/v24.21.0/lib/node_modules/@deepseek-ai/dsh \
  node build/lib/row-probe.mjs --profile "$HOME/.dsh/profiles/gsdtest" --dsh 0.2.2-rc.5
```

**⚠ 该 Pattern 的 `file:` 安装是否触发 `prepack` 未在本次会话实证**（见 §Assumptions Log A1）。安全做法是不论它是否触发，都先手动 `node build.mjs`。

### Anti-Patterns to Avoid

- **把 `exit 0` 当证据。** `PROJECT.md:66` 记着 `plugin add` / `--dump-config` 在 bundle 被静默跳过时同样 exit 0；D-02 要求每档给出「档名 + tgz 路径 + 校验和 + 关键输出行」。
- **用单独跑 `tests/run-gates.sh` 替代构建内嵌 gates。** 单独跑时 `GSD_STAGING_ROOT` 是任意的 ⇒ B1 空转、`gates: all passed` 是**空心绿**。它只能作审计预检（我这次就是这么用的，并明确标注了 B1 空转）。
- **在审计波之前跑 `npm test`。** `tests/build-smoke.test.mjs:65` 会原地重建 `skills/ gsd-core/ hooks/ config/ scripts/`；审计波读的树会在它脚下变化。
- **为「让报告好看」重跑已经成立的门。** D-01 明确禁止：已成立的只记录，不重复执行。
- **在 ④ 档窗口内跑其它会碰 `.build-cache` 的东西。** `tests/build-smoke.test.mjs:227-249`（WR-01 负向）会往 `.build-cache/` 写一个**篡改文件**并在 finally 里删除；若此时 ④ 档正在跑或缓存已挪走，`hadReal=false` 分支会把篡改文件删掉、但不恢复真身 ⇒ 缓存静默丢失。

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
| --- | --- | --- | --- |
| 判断插件 manifest 与宿主版本是否兼容 | 自己写 semver 区间比较 | 宿主 `evaluatePluginCompatibility`（`build/lib/compat-probe.mjs:1-6`、`row-probe.mjs:1-9`） | 宿主比对的是**桥包自己 manifest 里的 exact peer**，不是插件自己的窗口；本地 semver 数学会得出「装得上」而与宿主结论相反（`row-probe.mjs:6-9` 记录的实测缺口：桥行被 disable 而插件窗口看不出来） |
| 解析 `cordis.patch.yml` 的行 | 引入 `js-yaml` 依赖 | `row-probe.mjs:30-47` 的逐行状态机；`compat-matrix.test.mjs` 的行级正则 | 全仓纪律是零 YAML 依赖（`compat-matrix.test.mjs:6`），只解析「本仓 patch 的两行形态」 |
| 判断版本串是否合法 | 再写一个正则 | `build/lib/check-pins.mjs:27-32` 的 `parseVersion`（唯一实现） | `tests/version.test.mjs:8-9` 记录：正则只有一处实现，测试只消费导出，不复刻 |
| 校验 tarball 字节 | 自己拼 `dist.integrity` 解码 | `build.mjs:241-261` 的 `checkTarballIntegrity`（①②档共用） | 它已实现「base64 解码 → hex → 双哈希比对」与「无记录即 exit 2」的 fail-closed 语义 |
| 判定版本/pin 对齐 | 手写一堆 if | `node build/lib/check-pins.mjs --offline` | 一条命令覆盖 version 格式、line 存在、`engines.dsh == dshRc` 精确门禁、bridge 三 pin 相等、peer 串等值（`check-pins.mjs:92-186`） |
| 数产物树 | `ls` 数目录 | `tests/run-gates.sh` 的 gate C + `tests/build-smoke.test.mjs:70-71` | 「数目录」不验证每份 SKILL.md 恰 1 个注入块，也不验证 76 棵树的固化文件（`scripts/fix-slash-commands.cjs`、`config/gsd-hooks.json`） |

**Key insight:** 本仓把每一条判据都收敛到了**一个可单文件执行的入口**（`check-pins --offline` / `tests/run-gates.sh` / `row-probe.mjs` / 单文件 `node --test`）。本 phase 的工作量应几乎全部花在「把它们按正确顺序跑一遍并留证据」，而不是写新代码。

## Runtime State Inventory

> 本 phase 是迁移 phase（引擎 1.20.1 → 1.23.0），故本节必填。

| Category | Items Found | Action Required |
| --- | --- | --- |
| **Stored data** | ① `~/.dsh/profiles/gsdtest/node_modules/dsh-gsd/`：`dsh-gsd@1.23.0-1.dsh022` 的**冻结快照**（`pnpm-lock.yaml:49` `type: directory`）；② `~/.dsh/profiles/gsdtest/pnpm-lock.yaml`：`specifier: file:/Users/yue.weny/frontWorkspace/gsd-on-dsh/dsh-gsd`；③ `~/.dsh/profiles/gsdtest/.plugin-manager/logs/operation-*/`（14 个操作日志） | **data migration（重装）**：`dsh plugin --profile gsdtest add --force "file:$PWD"`。不做则快照停留在旧字节（虽然当前快照已恰好是 1.23.0，但 SC4 要的是「重装之后」的证据） |
| **Live service config** | **3091 验证实例进程里是旧插件**：PID `27841`，启动于 `Fri Nov 27 14:55:25 2026`，早于快照重装时刻（18:05）⇒ 内存中的插件不是当前树。3080 主实例 PID `26447`（14:52 启动）同理 | **无需本 phase 动作**：SC4 的两条证据（`runtime-identity` CLI + `row-probe`）都是**进程外**判定，不依赖重启。重启归 Phase 9（`ROADMAP.md:52-57` + `06-CONTEXT.md:131`） |
| **OS-registered state** | None — 已核：无 launchd plist / systemd unit / pm2 / 计划任务引用本仓或 `dsh-gsd`（本仓安装面只有 DSH profile 目录） | none |
| **Secrets / env vars** | None — 已核：本 phase 的判据不读任何密钥。`GSD_VERSION` / `GSD_TARBALL` / `GSD_PACKAGE_DIR` / `GSD_STAGING_ROOT` 是一次性构建 env，不落盘。`DEEPSEEK_API_KEY` 仅 `uat-harness` 的 live 用例消费，本 phase 不跑 live | none |
| **Build artifacts** | ① `skills/ gsd-core/ hooks/ config/ scripts/`（**gitignored**，`.gitignore:5-9`）—— 每次 build 被 `rm -rf` 后重建；② `.build-cache/opengsd-gsd-core-1.23.0.tgz`（6,255,609 B，② 档唯一来源，build 从不写它）；③ `.gsd-build-tmp/`（35 MB 旧取证残留：`*.log`、`dsh-before/after.txt`）；④ repo `node_modules/@deepseek-ai/`（**存在但为空**，`ls` 无输出） | ①由构建重建（无动作）；②④档窗口内**临时移走并必须归位 + 复核 SHA-1**；③可保留（无判据价值，`BUILD.md:99` 说明可 `rm -rf .gsd-build-tmp/`，但 D-04 不允许本 phase 顺手清）；④保持为空（有内容会改变 `plugin-boot` 与 `build-smoke` 的 skip 面） |

**Nothing found in category:** OS-registered state、Secrets/env vars —— 已按上表逐条核过并写明依据。

## Common Pitfalls

### Pitfall 1: `npm test` 会原地重建产物树，且与 ④ 档互斥

**What goes wrong:** 审计/取证阶段一旦跑 `npm test`，`tests/build-smoke.test.mjs:65` 的 `execFileSync('node', ['build.mjs'])` 就把 `skills/ gsd-core/ hooks/ config/ scripts/` 全量重建；此时若另一路正在读这些树（审计、row-probe、快照重装），读到的是半写状态。
**Why it happens:** 套件里有一个**真实构建**用例；`--test-concurrency=1` 只解决文件间并发，不解决「审计波与构建波」之间的并发。
**How to avoid:** 波 1 只读、绝不跑 `npm test` / `node build.mjs`；波 2 里 `npm test` 是**唯一**构建动作（它自带构建），不要与手跑的 `node build.mjs` 并行。
**Warning signs:** 出现 `gate C: no SKILL.md under skills/gsd-*` 或 `skills` 数量瞬时 < 72。

### Pitfall 2: ④ 档必须挪缓存，而缓存是 ② 档的唯一来源

**What goes wrong:** `mv` 走缓存后若中途失败/中断，`.build-cache/opengsd-gsd-core-1.23.0.tgz` 缺失 ⇒ ② 档后续全部 `exit 1`（`build.mjs:299` 的「no offline tier available」），且 `tests/build-smoke.test.mjs:42-51` 的 `canBuild` 变 false（本地）⇒ build-smoke 从「跑」变「skip」，全量套件从 50 pass/8 skip 变成 49 pass/9 skip。
**Why it happens:** 取源顺序 ①→②→③→④ 命中即止（`build.mjs:263-310`），没有「强制第④档」的开关。
**How to avoid:** 用 D-02 的「临时挪走 + 跑完立即移回 + 复核 SHA-1」；把三条命令写在**同一个** bash 块里，`trap` 或 `&&` 串联，避免中途离开时缓存处于缺失态。归位后必须 `shasum -a 1` 复核 = `f86a165df902c5c5972d74cf1dabaf32d6e492dd`。
**Warning signs:** `ls .build-cache/opengsd-gsd-core-1.23.0.tgz` 报 not found；或出现 `opengsd-gsd-core-1.23.0.tgz.smoke-backup`（WR-01 中断残留）。

### Pitfall 3: ④ 档的取件源不是 canonical registry

**What goes wrong:** `build.mjs:297` 的 `npm pack` **没有传 `--registry`**，所以它吃本机 npm 配置。本机实测 `npm config get registry` = `https://registry.npmmirror.com`（镜像）。因此 ④ 档若只写 `exit 0`，证明的是「镜像能下到某个包」，不是「canonical 字节」。
**Why it happens:** 取件档的语义是「最后一档，在线取件」（`BUILD.md:65`），从未承诺 registry 地址。
**How to avoid:** 证据行必须包含**取到的 tgz 的双哈希**：`shasum -a 1 .gsd-build-tmp/opengsd-gsd-core-1.23.0.tgz` == `f86a165d…` 且 sha512(base64) == `OdmPcCSZ…`。想要一次跑就锚在 canonical，可在命令前加 `npm_config_registry=https://registry.npmjs.org/`（该 env 会被子进程 `npm pack` 继承）。同时把 `npm config get registry` 的实测值写进证据行，说明这次实际走了哪个源。
**Warning signs:** ④ 档跑的 tgz 哈希与 NOTICES 不符却 exit 0（说明镜像与 canonical 已经不同字节，须立刻停下来查）。

### Pitfall 4: 改 `BUILD.md` 会撞两条活体计数守卫

**What goes wrong:** `tests/docs-consistency.test.mjs:505-550` 的 ⑯ 对 `BUILD.md` 做两条硬计数：
- `预期\s+(\d+)` 全文件**恰 1 处**（当前唯一命中是 `BUILD.md:16` 的「预期 58」）；
- `(\d+)\s*/\s*(\d+)` 且两数相等的「自配对」全文件**恰 1 处**（当前唯一命中是 `BUILD.md:16` 的 `58/58`；我实测 `BUILD.md:99` 的 `1/2` 因不等而不计入）。
任何新写的「预期 59」「72/72」「76/76」都会立刻打红。
**Why it happens:** 该断言的设计目的就是「BUILD.md:16 是仓内唯一活体套件计数」。
**How to avoid:** 改 `BUILD.md` 时用「NT/158 条」这类不撞正则的写法；若确实新增/删除了用例，必须把 `BUILD.md:16` 的**两处数字同时**改成新的 N（现在是 58）。
**Warning signs:** `「预期 <数字>」的形态应恰 1 处，实际 2 处` 或 `「N/N」自配对形态应恰 1 处，实际 2 处`。

### Pitfall 5: 改 workflow 注释的位置有硬约束（D-07 会踩）

**What goes wrong:** D-07 要求在 `.github/workflows/compat-matrix.yml` 里加「回归档」注释。加错位置会连撞三条守卫：
- `tests/compat-matrix.test.mjs:119-136` ⑦：**每个 `run:` 的上一行**必须是那个四词 `if:` 门行 ⇒ 在 `if:` 与 `run:` 之间插注释即红；
- `tests/compat-matrix.test.mjs:169-181` ⑧(1)：canonical 门行必须整行锚定（`if [ "${{ matrix.expect }}" = "install-ok" ]; then`）；
- `tests/compat-matrix.test.mjs:193-201` ⑧(2)：`matrix.expect` 在**非注释行**里恰 2 次。
**Why it happens:** 这些守卫是逐次被变异攻击后收敛出来的（`compat-matrix.test.mjs:161-165` 记录了 4 次绕过史）。
**How to avoid:** 把注释放在 `matrix:` / `include:` **之上**（即 `:18` 附近），以 `#` 开头。⑧(2) 明确把 `#` 开头行排除在计数外（`compat-matrix.test.mjs:194-195`「注释行不计」），所以注释里写 `matrix.expect` 也安全；但**绝不能**放进 `steps:` 里任何一个 `if:` 与 `run:` 之间。
**Warning signs:** `run step at line N is not gated by an inputs ∩ matrix if: on the previous line`。

### Pitfall 6: gate C 硬编码 72 —— 技能数变化与「注入内容」都会被误判

**What goes wrong:** `tests/run-gates.sh:95` 是 `if [ "$TOTAL" != "72" ]`，字面量。上游 1.23.0 仍出 72 个 `gsd-*`，所以现在安全；但若有人为了「顺便清理」删/加技巧，gates 直接 exit 2，且报错文案是「expected 72 skills」，容易被误读成「引擎升级坏了」。
**Why it happens:** 单写模式让 gate C 保持简单可读。
**How to avoid:** 本 phase 不动技巧集合。若证明 1.23.0 的 skill 数不是 72，那才是必须停下来升级判据的事件（`BUILD.md:84` 的排查表）。
**Warning signs:** `gate C failed: expected 72 skills, found N`。

### Pitfall 7: `checkTarballIntegrity` 依赖 NOTICES 的**列序**

**What goes wrong:** `build.mjs:250-252` 用 `row.split('|')` 后取 `cells[3]`（shasum）与 `cells[4]`（integrity）。如果有人在 NOTICES 表里插一列（例如把「许可」提前）、或改列名顺序，校验会静默错位，从而把正确的 tarball 判成 `checksum mismatch`（exit 2）。
**Why it happens:** 零 Markdown 依赖，列位是隐式契约。
**How to avoid:** 本 phase 只**新增/更新行**，不动表头与列序（`THIRD-PARTY-NOTICES.md:6` 的表头）。
**Warning signs:** 明明 `shasum` 对得上却报 `checksum mismatch`。

### Pitfall 8: `compat-probe` 在本机跑不了（`row-probe` 可以）

**What goes wrong:** `build/lib/compat-probe.mjs` **没有** `--host`、也不读 `DSH_INSTALL_DIR`（我实测两次调用均 `exit 1`：`compat-probe: cannot resolve the DSH host boot module`，且报错只列了 repo 下两条候选路径）。它只在「repo `node_modules` 里有 `@deepseek-ai/dsh`」时才能跑，也就是只在 CI（`compat-matrix.yml:39` 的 `npm install --no-save …@deepseek-ai/dsh@<ver>`）里成立。
**Why it happens:** `compat-probe.mjs:104-113` 式的候选列表只存在于 `row-probe.mjs`；`compat-probe` 没做这一步抽象。
**How to avoid:** 本 phase 只用 `row-probe`（它支持 `DSH_INSTALL_DIR`）；需要矩阵格证据时留给 CI 或 Phase 9（`ROADMAP.md:106`），不要为此往 repo 装宿主。
**Warning signs:** `compat-probe: cannot resolve the DSH host boot module`。

### Pitfall 9: `build-smoke` 的构建版本来自 `pins.matrix.gsd[0]`

**What goes wrong:** `tests/build-smoke.test.mjs:27` 是 `JSON.parse(...pins.json).matrix.gsd[0]`。若有人为了让 ④ 档跑通或为了「多验一格」而临时往 `matrix.gsd` 前面塞别的值，`build-smoke` 的原地构建会跟着换版本，把工作树的产物重建回别的引擎（`tests/build-smoke.test.mjs:24-26` 记着 2026-11-27 就是这样把树重建回 1.20.1 的）。
**Why it happens:** 「单一真值」的另一面是「改一处，多处生效」。
**How to avoid:** 本 phase 不动 `pins.matrix`（D-07 只要求**注释**，不改轴）。
**Warning signs:** 构建结束的 `build: fetched @opengsd/gsd-core@X` 里 X 不是 1.23.0。

### Pitfall 10: 编辑 README 时会把 7 条守卫全部牵动

**What goes wrong:** `tests/docs-consistency.test.mjs` 的 ①②③⑤⑦⑨⑫ 都读 `README.md`：`engines.dsh` 串必须双语出现（且全 README ≥2 次）；所有 `dsh-gsd@…` 示例必须能被 `parseVersion` 拆解；裸名 install 行在 zh/en 两半**各恰 1 行**；两枚 shields 徽章必须在首个 `# dsh-gsd` 之前；`allow-version` 与 `THIRD-PARTY-NOTICES.md` 链接必须双语存在。
**Why it happens:** README 是发布面唯一的用户文档。
**How to avoid:** 只做**增量句子**（例如 D-05 允许的「插件版本 → 需要 DSH 精确版本」对照表），不要重排章节、不要删徽章、不要复制安装行。改完先跑 `node --test tests/docs-consistency.test.mjs`（16 条，秒级）。
**Warning signs:** `README 中文段缺 engines.dsh 窗口串` / `示例版本 '…' 不符合 <gsd-ver>-<rev>.dsh<line>`。

## Code Examples

### 只读预检（波 1 审计可以直接跑，工作树保持不变）

```bash
cd /Users/yue.weny/frontWorkspace/gsd-on-dsh/dsh-gsd

# 1) 工作树是否干净 + HEAD
git status --porcelain          # 期望：空
git log --oneline -1

# 2) gate A 双锚（当前产物树）
cat gsd-core/VERSION            # 期望：1.23.0
node gsd-core/bin/gsd-tools.cjs runtime-identity --raw
# 期望：{"packageName":"@opengsd/gsd-core","version":"1.23.0"}

# 3) gate C（当前产物树）：72 × 每文件恰 1 个 adapter 标记
ls skills/gsd-*/SKILL.md | wc -l          # 期望：72
for f in skills/gsd-*/SKILL.md; do grep -c "gsd:dsh-adapter begin" "$f"; done | sort -u
# 期望：单行输出 "1"（即所有文件计数都是 1）

# 4) gate B2/B3 + gate A/B/C 组合的空心预检（B1 空转，不可当证据）
GSD_VERSION=1.23.0 GSD_STAGING_ROOT=/nonexistent-staging-dir-probe bash tests/run-gates.sh
# 期望：gates: all passed (A/B/C)  exit 0

# 5) pins 对齐（BASE-02 主判据）
node build/lib/check-pins.mjs --offline
# 期望：pins: all consistent (line dsh022)  exit 0

# 6) SBOM ↔ registry 双向核对
npm view @opengsd/gsd-core@1.23.0 dist.shasum dist.integrity --registry https://registry.npmjs.org/
# 期望：f86a165df902c5c5972d74cf1dabaf32d6e492dd
#       sha512-OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g==

# 7) 本地缓存字节自证
shasum -a 1 .build-cache/opengsd-gsd-core-1.23.0.tgz
# 期望：f86a165df902c5c5972d74cf1dabaf32d6e492dd
shasum -a 512 .build-cache/opengsd-gsd-core-1.23.0.tgz | awk '{print $1}' | xxd -r -p | base64
# 期望：OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g==

# 8) 套件只读子集（不含 build-smoke / uat-harness）
node --test --test-concurrency=1 tests/version.test.mjs tests/docs-consistency.test.mjs \
  tests/compat-matrix.test.mjs tests/context-budget.test.mjs tests/rewrite-map.test.mjs \
  tests/row-probe.test.mjs tests/plugin-boot.test.mjs tests/pack-contents.test.mjs
# 期望：49 tests / 48 pass / 0 fail / 1 skip（plugin-boot ①，因 repo 无宿主包）
```

### 缺口回填的推荐顺序（波 2）

```bash
# 步骤 1：先做 D-07 的文档改动（workflow 注释 + BUILD.md 矩阵轴语义），改动本身不构建
#   - .github/workflows/compat-matrix.yml: 在 matrix:/include: 之上加 # 注释
#   - BUILD.md:201 那一行改写为当前轴（dsh 0.2.2-rc.5 / 0.2.1-rc.5；gsd 1.23.0 / 1.20.1）
#     并写明 1.20.1 格 = 构建管线回归档、不是支持声明
node --test tests/docs-consistency.test.mjs tests/compat-matrix.test.mjs   # 25/25 绿再往下

# 步骤 2：三档构建证据（① → ② → ④，每档一条证据行；见 §Pattern 1）
#   注意：跑完 ④ 必须复核缓存归位

# 步骤 3：全量套件（含 build-smoke 的真实构建 + WR-01 负向）
node --test --test-concurrency=1 tests/*.test.mjs 2>&1 | tail -20
# 期望：58 tests / 50 pass / 8 skip / 0 fail（本地无宿主包）

# 步骤 4：重装 gsdtest + SC4 双证据
node build.mjs
dsh plugin --profile gsdtest add --force "file:$PWD"
node -p "require('$HOME/.dsh/profiles/gsdtest/node_modules/dsh-gsd/gsd-core/VERSION').trim()"
node "$HOME/.dsh/profiles/gsdtest/node_modules/dsh-gsd/gsd-core/bin/gsd-tools.cjs" runtime-identity --raw
DSH_INSTALL_DIR=/Users/yue.weny/.nvm/versions/node/v24.21.0/lib/node_modules/@deepseek-ai/dsh \
  node build/lib/row-probe.mjs --profile "$HOME/.dsh/profiles/gsdtest" --dsh 0.2.2-rc.5

# 步骤 5：收尾状态核对
git status --porcelain          # 必须仍为空（产物树全在 .gitignore:5-9）
```

### 逐档证据行的推荐格式（D-02 的「可判子项」）

```text
档位        ① GSD_TARBALL
tgz 路径    /Users/yue.weny/frontWorkspace/gsd-on-dsh/dsh-gsd/.build-cache/opengsd-gsd-core-1.23.0.tgz
SHA-512     0x8d3e…（hex，逐字节等于 NOTICES dist.integrity 解码值）
SHA-1       f86a165df902c5c5972d74cf1dabaf32d6e492dd
exit code   0
关键输出    build: GSD_TARBALL integrity verified against THIRD-PARTY-NOTICES.md (sha512 + sha1)
            build: fetched via GSD_TARBALL; unpacking with system tar
            gates: all passed (A/B/C)
            build: fetched @opengsd/gsd-core@1.23.0, copied 76 trees, rewrote paths in N files, injected notes into 72 skills (72 total)
```
> `copied 76 trees` / `injected notes into 72 skills` 是**判据相关**（76 = 72 skills + gsd-core + hooks + scripts + `config/gsd-hooks.json`，见 `build.mjs:410-411` 的注释与 `tests/build-smoke.test.mjs:67-79`）；`rewrote paths in N files` 中的 N **不是判据**，`BUILD.md:26` 记的 295 只作参考，以实跑值为准。

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| 引擎 1.20.1 + 版本串 `1.20.1-1.dsh022`（npm `latest`） | 引擎 1.23.0 + 版本串 `1.23.0-1.dsh022`（未发布） | `fde93c6`（2026-11-27） | 本 phase 的迁移本体；`rev` 因换 gsd-ver 归 1（D-06） |
| `engines.dsh` 宽窗 `>=0.2.2-rc.1 <0.3.0-0` | 精确 `0.2.2-rc.5`（pin-per-rc） | `1f762e0`（rev 2，2026-11-27） | 宽窗会在宿主升级后「装得上但 hooks 行被禁用」；`check-pins.mjs:152-154` 的「精确门禁」断言守护 |
| 只校验「取到的 tarball」 | pre-gate + **post-staging gate** 双门（`build.mjs:328` / `:358`） | `fde93c6` | 2026-11-27 实测到「fetched 1.23.0 / staged 1.20.1」的分裂；现在 fail-closed |
| `fakehome` 跨构建复用 | 每次 staging 前 `rm -rf fakehome`（`build.mjs:345`） | `fde93c6` | 修复同一个分裂的根因（installer 从 HOME 读既有安装记录并「合并」旧树） |
| 测试硬编码 `GSD_VERSION=1.20.1` | 从 `pins.matrix.gsd[0]` 读（`tests/build-smoke.test.mjs:27`） | `fde93c6` | 避免「测试跑完把工作树重建回旧版本」（Pitfall 9） |
| 矩阵 GSD 轴 `[1.20.1, 1.19.0]` | `[1.23.0, 1.20.1]`（`pins.json:31-34`） | `fde93c6` | 第二格语义**变了**：从「上一个受支持引擎」变成「上一版引擎的构建管线回归档」（D-07），而文档尚未跟上 |
| `dsh plugin add <目录>`（pnpm 解析成 `link:`，不装依赖） | `add "file:<绝对路径>"`（复制 + 装依赖） | `1311d51` | 裸目录在全新 `DSH_HOME` 里桥包解析不到 ⇒ 行被禁用；`BUILD.md:207-211` 记录该实测 |

**Deprecated / outdated（本 phase 不修，按 D-04 记 backlog）：**
- `BUILD.md:317`（`build.mjs` 内注释）仍写「① GSD_VERSION（默认 1.20.1…）」，而下一行代码是 `'1.23.0'`。
- `BUILD.md:142-147` §⑦ 的小标题写「1.23.0 canonical 记录」，但表里的 `dist.shasum` `d632001e…` / `dist.integrity` `sha512-vG3i…` **是 1.20.1 的值**（与 `THIRD-PARTY-NOTICES.md:9` 相同）——这张表是最容易被误抄进发布资料的地方。
- `BUILD.md:179` 说 022 行的窗口是 `>=0.2.2-rc.1 <0.3.0-0`，而 `pins.json:8` 的 `dshRange` 是精确 `0.2.2-rc.5`。
- `BUILD.md:201` 的矩阵轴语义（「dsh 轴 = 当前行 0.2.2-rc.1…；gsd 轴 = 1.20.1 / 1.19.0」）三项全旧——**此行同时是 D-07 指定的「矩阵轴说明处」**。
- `BUILD.md:160` 仍写「1.20.1 快照形态：`status: degraded`」（CONTEXT 已点名待核）。
- `BUILD.md:195-196` 的升级/回滚示例以 `1.20.2` 为「升级」、`1.23.0` 为「回滚」，相对当前版本语义倒置。
- `README.md:43` / `README.md:150` 的回滚示例 `dsh-gsd@1.20.1-2.dsh022` 指向**从未发布**的版本（registry 只有 `0.0.0-stage` 与 `1.20.1-1.dsh022`）；`README.md:84` / `:191` 还把 `1.20.1-2.dsh022` 说成「引入了 pin-per-rc」的历史版本。
- `PROJECT.md` §Technical Context 写「当前版本：`dsh-gsd@1.20.1-2.dsh022`」「资产源…（默认 1.20.1）」。
- `.planning/STATE.md` 的 `progress.total_phases: 1` 与正文「v2.0 共 4 个 phase」矛盾（CONTEXT 已点名）。

## Assumptions Log

> 下表是**未经本会话实证**、但被本文件其它段落当作前提使用的判断。planner 应把它们转成「先验证再依赖」的动作，或标为需要用户确认。

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `dsh plugin --profile gsdtest add --force "file:$PWD"` **不**触发 `prepack`（因此不会自动 `node build.mjs` + 全量测试）；它是按 `files` 白名单过滤后的硬链接副本 | Pattern 3 / Runtime State Inventory / Pitfall「重装」 | 若它其实会跑 `prepack`，重装那一步会耗时数分钟并在期间重建产物树；若它**不**重建而执行者跳过了 `node build.mjs`，装进去的就是旧的产物树字节（快照假绿）。缓解：无论它是否触发，都先手动 `node build.mjs`（Pattern 3 已这么写） |
| A2 | 本 phase 结束时的全量套件形态是「58 tests / 50 pass / 8 skip / 0 fail」（本地无宿主包） | Validation Architecture / Pattern 出证 | 这个分解是我从 `tests/*.test.mjs` 的 skip 位点与注册数推出来的（7 个 `uat-harness` 顶层用例 + 1 个 `plugin-boot` ① 会 skip），并**未**跑过含 `build-smoke` 的全量。若实测 skip 数不同，`BUILD.md:16` 的括号说明（现在写「50 pass / 8 skip / CI 52 pass / 7 skip」）已经与算术不符（52+7=59≠58，正确应是 51+7），届时一并核 |
| A3 | 1.23.0 的 skill 集合仍是 72 个 `gsd-*`（因此 gate C 与 `tests/build-smoke.test.mjs:71` 的 72 无需改） | Summary / Standard Stack | 当前树实测就是 72 且构建产物就是 1.23.0 的产物，所以这条基本已被间接证实；但「产物是 1.23.0 的」这一环依赖上一次构建的完整性（我没有重跑构建验证） |
| A4 | `tests/build-smoke.test.mjs:227` 的 WR-01 负向在 1.23.0 上仍成立（篡改缓存 → exit 2 `checksum mismatch`） | Pattern / Runtime State Inventory | 它只依赖 `checkTarballIntegrity` 的代码路径（未随版本变化），风险低；但它是 BASE-01「② 档 fail-closed」的唯一机器证据，必须实跑一次取 TAP 输出 |
| A5 | `npm_config_registry` 会被 `build.mjs:297` 的 `spawnSync('npm', …)` 子进程继承 | Pitfall 3 的缓解手段 | 若不被继承，④ 档仍走镜像；但证据行要求双哈希对照，所以即使失效也不影响判据成立（只影响「这次走的是哪个源」的说明） |
| A6 | 3091 实例「内存里是旧插件」这一运行期结论**不需要**本 phase 处理 | Runtime State Inventory | SC4 的两条证据（CLI `runtime-identity` + `row-probe`）都是进程外判定，我已在进程外跑过 `row-probe` 并得到 exit 0；因此不重启也不影响判定。若 verifier 要求「运行期」证据，则升级为 Phase 9 的前置 |

## Open Questions (RESOLVED)

> 四条均已在计划集落位（本文件不在任何计划的 `files_modified` 里，故状态由编排侧在 plan-phase 收口）：① → `06-03` backlog ②；② → `06-02` Task 1；③ → `06-03` backlog ③；④ → `06-02` Task 3 的非缺口裁定。

1. **`README.md:43/150` 的「回滚到 `1.20.1-2.dsh022`」是否算 BASE-02 的「README 同步」变红？**
   - What we know：该版本从未发布（`npm view dsh-gsd versions` 只有 `0.0.0-stage` 与 `1.20.1-1.dsh022`），所以这条回滚命令今天执行会 404；`tests/docs-consistency.test.mjs:62` 的 ③ 只校验示例能 `parseVersion`，**不**校验它是否已发布，因此这条不会被任何测试抓到。
   - What's unclear：D-04 的边界是「只有使 BASE-01/02 判据变红的问题在本 phase 修」。「README 同步」在 BASE-02 原文里指的是**版本对齐**，这条属于**事实准确性**，不属版本串对齐。
   - Recommendation：判为 **backlog**（写进 `06-SUMMARY.md` 的 deferred），除非 planner 认为「README 同步」应覆盖「回滚路径可执行」。若决定修，正确的最小改动是把回滚示例指向 registry 上真实存在的 `1.20.1-1.dsh022`（并保持双语两处一致，改完跑 `docs-consistency`）。
   - **Resolution**：planner 判为 **backlog**（`06-03` backlog ②），PHASE 6 对 `README.md` **零改动**；理由记录在 `06-02`/`06-03` 的 backlog 与 `06-04` 的判定边界（PATTERNS S-4 反对抄第二份真值；F-07：回滚示例实为三处联动，非两处）。

2. **`BUILD.md:201` 的矩阵轴语义算不算「D-07 指定的矩阵轴说明处」？**
   - What we know：D-07 原文是「在该 workflow 的注释与 `BUILD.md` 的矩阵轴说明处写明『回归档』用途」，而 `BUILD.md:201` 正是全仓唯一一处讲「matrix 轴语义」的句子，且它三项全旧。
   - What's unclear：是否允许「只加一句回归档说明、其余旧值不动」（最小改动）还是「整行改写为当前轴」（更彻底）。
   - Recommendation：**整行改写**。理由是这一句同时被 D-07 点名、且旧值（0.2.2-rc.1 / 1.19.0）会直接误导下一次矩阵维护；改动面仍是一行文本，不新增判据。改完必须跑 `docs-consistency` + `compat-matrix` 两个套件（Pitfall 4/5）。
   - **Resolution**：采纳「整行改写」，落为 `06-02` Task 1（tracer 切片的一部分）；候选文本见 `06-PATTERNS.md` §2，已在内存中模拟过 ⑯ 与 ③ 的守卫。

3. **D-07 的「回归档」注释需不需要一条测试守卫？**
   - What we know：当前没有任何测试断言这句话存在（`grep -n "回归\|regression" .github/workflows/compat-matrix.yml` 无命中）。加一条守卫意味着 `tests/*.test.mjs` 的注册数 58→59，必须**同时**改 `BUILD.md:16` 的两处数字（Pitfall 4）。
   - What's unclear：D-04 禁止「非判据修复」，但 D-07 本身是判据；不确定的是「守卫」还是「satisfy 最小」。
   - Recommendation：**本 phase 不加守卫**（只改文本）。理由：加守卫会连带改活体计数与 CHANGELOG 措辞，而 BASE-01/02 原文不含「文档守卫覆盖率」。记为 backlog 提示（可放 Phase 9 的回归门一并做）。
   - **Resolution**：采纳「不加守卫」，落为 `06-03` backlog ③；D-07 语义的可读性由 `06-VALIDATION.md` 的 Manual-Only 行承担（PATTERNS F-06）。

4. **`③ GSD_PACKAGE_DIR` 的代码路径审阅结论要不要进 `06-VERIFICATION.md`？**
   - What we know：D-02 明确「不在 BASE-01 原文，只做代码路径审阅，不构造证据」；`build.mjs:286-293` 的审阅结论是「必须同时存在 `bin/install.js` 与 `package.json`，否则落下一档」。
   - What's unclear：verifier 是否会把「没有 ③ 档证据」读成缺口。
   - Recommendation：在 `06-SUMMARY.md` 里显式写一句「③ 档按 D-02 只做代码审阅，不构造证据，**不计作缺口**」，并附 `build.mjs:286-293` 的行号，避免 verifier 误判。
   - **Resolution**：采纳，落为 `06-02` Task 3 的「非缺口裁定」与 `06-01` 的 `## C.` 承保边界；`06-04` 判定时须逐字复核此句。

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | 全部 | ✓ | `v24.21.0` | — |
| npm | ④ 档、`npm view` 核对 | ✓ | `12.2.1` | — |
| npm registry（canonical） | SBOM 核对、`check-pins`（非 offline） | ✓（`npm view` 成功返回 1.23.0 的 dist 元数据） | — | 本机默认 registry 是 `https://registry.npmmirror.com`（`npm config get registry` 实测）；canonical 必须显式 `--registry` 或 `npm_config_registry` |
| system `tar` | 解 tarball | ✓ | `/usr/bin/tar` | — |
| bash | `tests/run-gates.sh` | ✓ | `/bin/bash` | — |
| `dsh` | 重装 profile、`evaluatePluginCompatibility` | ✓ | `0.2.2-rc.5`（全局 `/Users/yue.weny/.nvm/versions/node/v24.21.0/bin/dsh`） | — |
| `@deepseek-ai/dsh-app-boot` | `row-probe` 的宿主求值器 | ✓（在全局 dsh 的 `node_modules` 里） | 随 dsh 0.2.2-rc.5 | 用 `DSH_INSTALL_DIR` 指到全局 dsh 根，或 `--host <dsh-install-dir>` |
| repo `node_modules/@deepseek-ai/*` | `plugin-boot` ①、`compat-probe` | ✗（目录存在但**为空**） | — | `plugin-boot` ① 自动 skip；`compat-probe` 本机**无回退**（见 Pitfall 8），矩阵格证据只能 CI |
| `~/.dsh/profiles/gsdtest` | SC4 | ✓ | 已装 `dsh-gsd@1.23.0-1.dsh022` + 桥 `0.2.2-rc.5` | — |
| `.build-cache/opengsd-gsd-core-1.23.0.tgz` | ② 档、① 档取证 | ✓ | 6,255,609 B，SHA-1 `f86a165d…` | 无（缺失时只能走 ④ 在线档，且 build-smoke 会 skip） |
| `zstd` | `uat-harness` live 用例 | ✓ | `/Users/yue.weny/miniconda3/bin/zstd` | 本 phase 不跑 live |
| 3091 验证实例 | Phase 9（非本 phase） | ✓（PID 27841，14:55 启动，内存里是旧插件） | — | 本 phase 不依赖 |

**Missing dependencies with no fallback:**
- `compat-probe` 的宿主解析（repo 里没有 `@deepseek-ai/dsh`）。影响：本机跑不了 4 格矩阵的宿主求值。**不阻塞本 phase**（矩阵格不在 4 条 success criteria 里），留给 CI / Phase 9。

**Missing dependencies with fallback:**
- repo `node_modules` 里的宿主包 → `plugin-boot` ① 会 skip（可接受，`BUILD.md:16` 已把 skip 数写进预期）；`build-smoke` 不依赖它。

## Validation Architecture

> `.planning/config.json` 的 `workflow.nyquist_validation` 为 `true` ⇒ 本节必填。

### Test Framework

| Property | Value |
|----------|-------|
| Framework | `node:test`（Node 内置，无第三方 runner）+ `node:assert/strict` |
| Config file | none — 框架内置；套件入口由 `package.json:52-53` 的 glob 定义 |
| Quick run command | `node --test --test-concurrency=1 tests/docs-consistency.test.mjs tests/compat-matrix.test.mjs`（25 tests，<1s，纯静态） |
| Full suite command | `node --test --test-concurrency=1 tests/*.test.mjs`（58 tests；**含一次真实构建**，数分钟量级） |
| Gate script | `bash tests/run-gates.sh`（需 `GSD_VERSION` + `GSD_STAGING_ROOT`，缺一 exit 1） |
| 并发纪律 | `--test-concurrency=1` **不可省**（`build-smoke` 会原地重建产物树）；三处齐备由 `tests/docs-consistency.test.mjs:435` 的 ⑮ 逐处计数守护 |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| BASE-01-a | ② 档（默认路径）构建 exit 0 + 完整性校验通过 | integration（真实构建） | `node --test --test-concurrency=1 tests/build-smoke.test.mjs`（内部 `execFileSync('node', ['build.mjs'])`，`tests/build-smoke.test.mjs:65`） | ✅ |
| BASE-01-b | ① 档 `GSD_TARBALL` 构建 exit 0 + 与 ② 共用 integrity 入口 | manual-only（会重建产物树；需真实取件） | `GSD_TARBALL=$PWD/.build-cache/opengsd-gsd-core-1.23.0.tgz node build.mjs` | ❌ 无自动化用例（见 Wave 0） |
| BASE-01-c | ④ 档 `npm pack` 构建 exit 0 + 取到 canonical 字节 | manual-only（需移走缓存 + 联网） | `mv` 缓存 → `node build.mjs` → `shasum` 复核 → `mv` 归位 | ❌（网络+状态变更，见 Wave 0） |
| BASE-01-d | ② 档篡改必须 fail-closed exit 2 `checksum mismatch` | integration（负向） | `node --test tests/build-smoke.test.mjs`（第 2 条，`tests/build-smoke.test.mjs:227-249`） | ✅ |
| BASE-01-e | gates A/B/C 全过（`gates: all passed (A/B/C)`） | integration（构建内嵌） | 由 `tests/build-smoke.test.mjs:65` 的构建间接覆盖；直接证据来自手动 `node build.mjs` 的 stdout | ✅（间接）/ ❌（直接的 gate 脚本独立调用需真实 staging 根） |
| BASE-01-f | 72 份 adapter 各恰 1 个注入标记 | unit/static | `tests/build-smoke.test.mjs:98-103`（产物树）+ `tests/run-gates.sh:83-98`（gate C）+ 只读预检循环 | ✅ |
| BASE-01-g | NOTICES 1.23.0 行 `dist.shasum`/`dist.integrity` 与 registry 一致 | manual-only（网络） | `npm view @opengsd/gsd-core@1.23.0 dist.shasum dist.integrity --registry https://registry.npmjs.org/` + `shasum -a 1/-a 512` | ❌（registry 侧无自动化，见 Wave 0） |
| BASE-02-a | `package.json.version` == `pins.version` 且形如 `<gsd>-<rev>.dsh<line>` | unit | `node build/lib/check-pins.mjs --offline`；单测 `tests/version.test.mjs:21-58` | ✅ |
| BASE-02-b | `engines.dsh` == `pins.lines.022.dshRange` 且 == `dshRc`（精确门禁） | unit | 同上（`build/lib/check-pins.mjs:129-154`）；`tests/compat-matrix.test.mjs:109` 在套件内 spawn 它 | ✅ |
| BASE-02-c | bridge 两包 pin == `dshRc`；peer 串 == `pins.lines.022.peer` | unit | 同上（`build/lib/check-pins.mjs:156-186`） | ✅ |
| BASE-02-d | README/CHANGELOG/BUILD 与 version、窗口串、示例文法一致 | static | `node --test tests/docs-consistency.test.mjs`（16 条） | ✅ |
| BASE-02-e | 全量套件绿（52+，当前 58） | integration | `node --test --test-concurrency=1 tests/*.test.mjs` | ✅ |
| SC4 | 重装后 `row-probe` 两行可加载 + 引擎 `runtime-identity` 报 1.23.0 | integration（需真 profile） | `DSH_INSTALL_DIR=<global dsh> node build/lib/row-probe.mjs --profile ~/.dsh/profiles/gsdtest --dsh 0.2.2-rc.5`；`node <profile>/node_modules/dsh-gsd/gsd-core/bin/gsd-tools.cjs runtime-identity --raw` | ✅（探针本体有单测 `tests/row-probe.test.mjs` 4 条；真 profile 判定为 manual） |

### Sampling Rate

- **Per task commit:** `node --test --test-concurrency=1 tests/docs-consistency.test.mjs tests/compat-matrix.test.mjs`（纯静态 25 条，<1s）——只要动了文档或 workflow 就跑。
- **Per wave merge:** `node --test --test-concurrency=1 tests/*.test.mjs`（58 条，含真实构建）。
- **Phase gate:** 全量套件 0 fail + 三档证据齐 + SC4 双证据齐，之后才允许 `/gsd-verify-work`。
- **补充门（本 phase 特需）：** `node build/lib/check-pins.mjs --offline` 必须在**每次**改 `pins.json` / `package.json` 后立即跑（exit 2 = 判据红，不是环境问题）。

### Wave 0 Gaps

- [ ] **`①`/`④` 取件档没有自动化用例** —— 现在只有 `②` 档被 `tests/build-smoke.test.mjs:65` 覆盖。`①` 档可以低成本机器化（`GSD_TARBALL` 指 `.build-cache` 的同一文件，跑一次构建即可），但 `④` 档天然需要「移走缓存 + 联网」，且会与 `build-smoke` 的 `canBuild` 探测互相影响（`tests/build-smoke.test.mjs:42-51`）。**建议不新增用例**：D-02/D-03 的取证范式（一次性命令 + 证据文件）本身就是本仓对该判据的既定承保方式，新增用例会连带 `BUILD.md:16` 的活体计数与 `⑯` 断言。若 planner 判定需要守，必须先读 Pitfall 4。
- [ ] **`NOTICES ↔ registry` 无自动化** —— 需要网络。已被「build 期 tarball ↔ NOTICES 双哈希」这条离线门部分替代（`build.mjs:241-261`），registry 侧的相等只能靠一次性 `npm view`。**建议保持 manual-only 并在 `06-VERIFICATION.md` 里写明证据来源**。
- [ ] **D-07 的「回归档」注释无守卫** —— 见 §Open Questions 3；本 phase 接受「无守卫」。
- [ ] **`README` 回滚示例的「可执行性」无守卫** —— `tests/docs-consistency.test.mjs:62` 的 ③ 只校验文法；见 §Open Questions 1。

## Security Domain

> `.planning/config.json` 的 `workflow.security_enforcement` 为 `true` → 本节必填（`security_asvs_level: 1`、`security_block_on: high`）。

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | 本 phase 不涉及身份；live UAT 的凭据消费不属本 phase |
| V3 Session Management | no | 同上（`session` 语义归 Phase 7 的 `exec.agent.session`） |
| V4 Access Control | no | 无新增可调用面；profile 安装/卸载由宿主 pnpm 承载 |
| V5 Input Validation | **yes** | 三条已存在的强校验必须保持：`build.mjs:319` `^\d+\.\d+\.\d+$`（GSD_VERSION）、`build/lib/check-pins.mjs:29` 的版本文法、`tests/run-gates.sh:24-27` 的 env 必填 fail-closed |
| V6 Cryptography | **yes（只消费，不自建）** | 只允许用 Node 内置 `createHash('sha512'/'sha1')` 对照 registry 的 `dist.integrity` / `dist.shasum`（`build.mjs:253-259`）；**禁止**手写校验逻辑或用非密码学哈希替代 |
| V8 Data Protection | no | 本 phase 不触碰用户数据 |
| V12 File & Resource | **yes（构建期）** | 产物树只做**白名单捕获**（`build.mjs:373-391`），`settings.json` / `agents/` / `.gsd-*` 概不拷贝（`BUILD.md:50`），并由 gate B 三段式扫机器耦合路径兜底 |

### Known Threat Patterns for 构建管线 + npm 取源（STRIDE）

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| 供应链字节替换（tarball 被中间人/镜像篡改） | **Tampering** | `THIRD-PARTY-NOTICES.md` canonical 表 + `build.mjs:241-261` 的 SHA-512 ⊕ SHA-1 双锚；①② 档共用 ⇒ 篡改缓存在解包前即 exit 2（WR-01 负向用例 `tests/build-smoke.test.mjs:227`） |
| 上游新版本静默漂移（`latest` 被跟随） | Tampering | 版本**恒显式**：`build.mjs:318` 的默认值 + `:319` 格式门；`BUILD.md:39` 明说「构建链从不解析 `latest`」 |
| staging 陈旧树被冒充为目标版本（「取到 1.23.0 却 stage 出 1.20.1」） | **Spoofing** | pre-gate（`:328`）+ post-staging gate（`:358`）双门；每次 `rm -rf fakehome`（`:345`）切断 installer 的残留合并 |
| 机器特定路径泄露进发布物（用户名/家目录） | **Information Disclosure** | gate B 三段式（`tests/run-gates.sh:45-78`）：staging 根前缀 / homedir 前缀 / `/Users|home/<name>/` 字面 |
| 开发期内容（`.planning/`、`tests/`、`.build-cache/`）被打进 npm 包 | Information Disclosure | `package.json:37-49` 的 `files` 白名单 + `tests/pack-contents.test.mjs` 四层静态推导（无宽泛 glob、无否定项、正向点名必需项） |
| 宿主/桥 pin 过宽 ⇒ “装得上但 hooks 静默失效” | **Elevation of Privilege / Repudiation** | pin-per-rc：`engines.dsh` 精确 == `dshRc` == 每个 bridge pin（`build/lib/check-pins.mjs:145-176` 三条 fail-closed 断言）+ `row-probe` 行级求值（宿主自己的判据） |
| 取件档降级为无门禁路径（`GSD_BUILD_SOURCE` 残留） | Tampering | `build.mjs:454-461` 显式 `console.warn` 并声明跳过 integrity + gates；每次 build 不复用它 |
| ④ 档取件源被本机 npm 配置改道（镜像） | Tampering | **本 phase 新增的认知**：`npm pack` 未钉 registry（Pitfall 3）⇒ 证据必须做双哈希对照，而不是信 exit code。若要硬钉，`npm_config_registry` 环境覆盖是唯一无需改代码的手段 |

## Sources

### Primary (HIGH confidence) —— 本会话直接读取的仓内真源

- `build.mjs`（463 行，全文读取）—— 取源四档 `:263-310`、integrity `:241-261`、三道版本门 `:318`/`:328`/`:358`、捕获 `:370-413`、改写 `:415-423`、注入 `:425-430`、gates `:432-446`、清理与成功行 `:448-451`
- `build/lib/check-pins.mjs`（224 行，全文读取）—— `parseVersion` `:27-32`、`validateVersion` `:37-44`、version/pins 等值 `:100-105`、`dshRc` `:139-147`、精确门禁 `:149-154`、bridge `:156-176`、peer `:178-186`、registry 采样 `:188-215`、成功行 `:217`
- `build/assets/pins.json`（36 行，全文读取）—— `version` `:3`、`lines.022` `:5-14`、`lines.021` `:15-24`、`matrix` `:26-35`
- `tests/run-gates.sh`（101 行，全文读取）—— env 门 `:24-27`、gate A `:30-40`、gate B `:42-78`、gate C `:80-98`、成功行 `:100`
- `tests/build-smoke.test.mjs`（249 行，全文读取）—— `GSD_VERSION` 来源 `:27`、`canBuild` `:42-51`、真实构建 `:65`、76 树 `:67-79`、identity `:82-88`、adapter 72×1 `:98-103`、context-budget 注入 `:105-114`、hooks 桥 `:116-136`、行为级 `:138-163`、UI 覆盖件 `:165-220`、WR-01 `:223-249`
- `tests/docs-consistency.test.mjs`（550 行，全文分段读取）—— ①-⑯ 的断言位置 `:45, :51, :62, :75, :90, :106, :115, :123, :135, :179, :225, :272, :315, :362, :435, :505`
- `tests/compat-matrix.test.mjs`（252 行，全文读取）—— `CELL_RE` `:23`、② `:43`、③ `:60`、④ `:81`、⑤ `:92`、⑥ `:109`、⑦ `:119`、⑨ `:141`、⑧ `:169`、`matrix.expect` 计数 `:193-201`
- `tests/version.test.mjs`（59 行，全文读取）—— 合法/非法样本 `:21-48`、`validateVersion` 真值 `:50-58`
- `tests/plugin-boot.test.mjs`（66 行，全文读取）—— skip 条件 `:32-41`
- `build/lib/row-probe.mjs`（201 行，全文读取）—— `parseRows` `:30-47`、`evaluateRows` `:51-96`、`hostCandidates` `:104-113`、主流程 `:115-197`
- `build/lib/compat-probe.mjs`（部分读取 `:1-40`，并用 `grep` 确认无 `--host`/`DSH_INSTALL_DIR`）
- `package.json`（59 行，全文读取）、`THIRD-PARTY-NOTICES.md`（18 行，全文读取）、`BUILD.md`（212 行，全文读取）、`README.md`（版本/回滚/状态段落读取）、`CHANGELOG.md`（首 60 行读取）、`.github/workflows/compat-matrix.yml`（65 行，全文读取）、`cordis.patch.yml`、`.gitignore`、`.planning/config.json`
- `06-CONTEXT.md`（162 行，全文读取）、`.planning/REQUIREMENTS.md`（65 行）、`.planning/ROADMAP.md`（109 行）、`.planning/STATE.md`（76 行）、`.planning/PROJECT.md`（技术上下文段）、`.planning/state.json`

### Primary (HIGH confidence) —— 本会话实跑的工具输出

- `node gsd-core/bin/gsd-tools.cjs runtime-identity --raw` → `{"packageName":"@opengsd/gsd-core","version":"1.23.0"}`
- `GSD_VERSION=1.23.0 GSD_STAGING_ROOT=/nonexistent-staging-dir-probe bash tests/run-gates.sh` → `gates: all passed (A/B/C)`，exit 0
- `node build/lib/check-pins.mjs --offline` → `pins: all consistent (line dsh022)`，exit 0
- `npm view @opengsd/gsd-core@1.23.0 dist.shasum dist.integrity --registry https://registry.npmjs.org/` → `f86a165df902c5c5972d74cf1dabaf32d6e492dd` / `sha512-OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g==`
- `npm view dsh-gsd versions dist-tags --registry https://registry.npmjs.org/` → `["0.0.0-stage","1.20.1-1.dsh022"]` / `latest: 1.20.1-1.dsh022`
- `shasum -a 1` / `-a 512` on `.build-cache/opengsd-gsd-core-1.23.0.tgz` → 与上一条 NOTICES 值逐字节相等
- `node --test --test-concurrency=1 tests/{version,docs-consistency,compat-matrix,context-budget,rewrite-map,row-probe,plugin-boot}.test.mjs` → 45 tests / 44 pass / 0 fail / 1 skip
- `node --test tests/pack-contents.test.mjs` → 4 tests / 4 pass / 0 fail
- `DSH_INSTALL_DIR=<global dsh> node build/lib/row-probe.mjs --profile ~/.dsh/profiles/gsdtest --dsh 0.2.2-rc.5` → 两行均 load，exit 0
- `node build/lib/compat-probe.mjs --dsh 0.2.2-rc.5 --expect install-ok` → exit 1（cannot resolve host boot module）；`--dsh 0.2.1-rc.5 --expect reject` → 同样 exit 1
- `node gsd-core/bin/gsd-tools.cjs query package-legitimacy check --ecosystem npm @opengsd/gsd-core` → `verdict: "SUS"`，`reasons: ["too-new"]`
- `node gsd-core/bin/gsd-tools.cjs query init.phase-op 6` / `query roadmap.get-phase 6` → phase 目录、4 条 success criteria 原文
- `node gsd-core/bin/gsd-tools.cjs graphify status` → `{"disabled": true}`（无知识图谱，Step 1.3 跳过）
- `ps` / `lsof -nP -iTCP:3091` → PID 27841（`dsh gsdtest --port 3091`，启动 14:55:25）
- `node -p require('~/.dsh/profiles/gsdtest/node_modules/dsh-gsd/package.json').version` → `1.23.0-1.dsh022`；`gsd-core/VERSION` → `1.23.0`；`skills` 计数 72

### Secondary (MEDIUM confidence)

- `git log` / `git show` 的提交信息与 diffstat（`fde93c6`、`80d2f9f`、`1311d51`、`7e9955e`、`c3e3b93`、`354db05`、`d810389`）—— 用于 §State of the Art 与 D-08 的「既有改动清单」；提交信息里的自报数字（如「52 tests pass」「295 rewritten files」）属作者陈述，未逐项复算
- `~/.dsh/profiles/gsdtest/pnpm-lock.yaml:48-53` 的 `resolution: {directory: …, type: directory}` —— 据此推断 `file:` 是目录型解析（§Assumptions Log A1）

### Tertiary (LOW confidence)

- 无（本 phase 没有依赖 WebSearch / 训练记忆的结论；唯一的 LOW 档是 `classify-confidence` 对被 SUS 判定包给出的 `LOW`，已在 §Package Legitimacy Audit 显式说明并改走可复查证据）

## Metadata

**Confidence breakdown:**
- Standard stack: **HIGH** —— 每个版本都是 `--version` / `npm view` / 文件内容实测；无推断
- Architecture: **HIGH** —— `build.mjs` / `run-gates.sh` / `check-pins.mjs` / `row-probe.mjs` 全部全文读取，取源顺序、exit code 语义、gate 边界都能逐行指出
- Pitfalls: **HIGH** —— Pitfall 1/2/4/5/6/7/9/10 全部从被读取的代码与断言正文推出（含行号）；Pitfall 3 的镜像事实由 `npm config get registry` 实测；Pitfall 8 由两次实跑 exit 1 证实
- 缺口清单（D-07 未落地、README 回滚示例死链、BUILD.md 多处陈旧）: **HIGH** —— 全部由 `grep` / `npm view` / 文件读取直接命中
- 重装那一步的行为（是否触发 `prepack`）: **LOW** —— 只有 `pnpm-lock.yaml` 的间接证据（A1）

**Research date:** 2026-11-27
**Valid until:** 2026-12-27（30 天；若期间 `@opengsd/gsd-core` 出 1.24.x 或 DSH 出 0.2.3-rc.*，本文件的「版本锚点」与 `pins.matrix` 结论需重取）