# Phase 6: GSD 1.23.0 基线迁移 - Context

**Gathered:** 2026-11-27
**Status:** Ready for planning

<domain>
## Phase Boundary

把包内引擎从 `@opengsd/gsd-core@1.20.1` 抬到 `1.23.0`，并让**版本串 / pins / 桥接 pin / 文档 / 单测 / CI 矩阵**全链与之一致——交付的是「基线成立」这个事实，不新增任何能力。

需求 ID：`BASE-01`、`BASE-02`（`ROADMAP.md` § Phases 给了 4 条 success criteria，`REQUIREMENTS.md:14-15` 给了验收原文）。

### 本次 phase 的真实起点（与 v1.0 各 phase 不同）

代码面在进入本流程**之前**已经落地（`fde93c6` 迁移 + 后续 `d810389` / `354db05` / `c3e3b93` / `7e9955e` / `80d2f9f` / `1311d51` 等直改提交，HEAD `0fb4d3c`，工作树干净）。用户已拍板（Option A）：**不回退代码，让规划覆盖当前树**。

因此本 phase 的实质工作是**举证与补缺口**，不是重写：

| 判据 | HEAD 实测（2026-11-27） |
| --- | --- |
| `gsd-core/VERSION` | `1.23.0` |
| `skills/` 数量 | 72 |
| `THIRD-PARTY-NOTICES.md` | 已有 1.23.0 行：`dist.shasum f86a165df902c5c5972d74cf1dabaf32d6e492dd` / `dist.integrity sha512-OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g==` |
| `build/assets/pins.json` | `version 1.23.0-1.dsh022`；`lines.022.dshRc 0.2.2-rc.5`；`dshRange 0.2.2-rc.5`；桥接两包 + peer 全 `0.2.2-rc.5`；`matrix.gsd [1.23.0, 1.20.1]` |
| `.build-cache/` | `opengsd-gsd-core-1.23.0.tgz`（6,255,609 B，② 档就位） |
| 测试注册数 | 58（`BUILD.md:16` 的自校验 ⑯ 已对齐） |
| 引擎 CLI | gsdtest profile 内 `runtime-identity --raw` → `{"packageName":"@opengsd/gsd-core","version":"1.23.0"}` |

### 不在本 phase

- `read_context_budget` 工具本身的实现与降级语义（CTX-01..03、VER-01 → Phase 7）
- skill 波界接线、双层分工文档、`/gsd-health` 自检项（CTX-04..06 → Phase 8）
- 真实会话 UAT、发布候选定版、回归门全绿（VER-02/03 → Phase 9）
- 任何「顺手修」的非判据问题（见 D-04）

</domain>

<decisions>
## Implementation Decisions

### 验收路径（本次唯一讨论的灰区）

- **D-01 — 先审后补，不从零盲跑。** 第一轮派**独立审计子代理**（fresh context），按 `BASE-01` / `BASE-02` 逐条审当前树与文档，产出「已满足 / 缺口」清单——**只列事实与缺口，不下 PASS/FAIL 判定**；我据此只跑缺口所需的命令，不为了「看起来做过」而重复已成立的门。
- **D-02 — 取件档证据 ① ② ④ 各跑一次。** `BASE-01` 原文点名三档，逐字对应：
  - ① 显式档：`GSD_TARBALL=<repo>/.build-cache/opengsd-gsd-core-1.23.0.tgz node build.mjs`（同时证明 ①② 共用的 integrity 校验入口）
  - ② 缓存档：默认路径，`tests/build-smoke.test.mjs:65` 已含一次真实构建，`:227` 还有 WR-01 负向（篡改 tgz 必须 exit 2）
  - ④ 在线档：`fetchEngine()` 按 ①→②→③→④ 顺序取源，缓存命中就不会联网 ⇒ 必须**临时挪走** `.build-cache/opengsd-gsd-core-1.23.0.tgz` 才能落到在线 `npm pack`，跑完**必须移回**
  - ③ `GSD_PACKAGE_DIR` **不在 BASE-01 原文**，只做代码路径审阅，不构造证据
- **D-03 — 审计与判定由两个互不知情的子代理完成。** 第二轮派**干净的 verifier 子代理**，只看「树 + 我留下的命令证据」，写逐条 ID 的 `06-VERIFICATION.md`。理由：v1.0 的记账缺口正是「能力有证据、需求 ID 没被任何人判过」（`PROJECT.md:32` 记 10 个无承保 ID）；执行者自己下结论等于同一视角自证。
- **D-04 — 修复边界 = 只有使 BASE-01/02 判据变红的问题在本 phase 修。** 其余发现（陈旧文档句、状态文件自相矛盾、与基线无关的测试缺口）写进 `06-SUMMARY.md` 的 deferred/backlog，**不在 Phase 6 动手**——避免把 Phase 7/8 的话抢了，也避免 SUMMARY 混入大量「顺手改」。

### 版本串与宿主 rc（讨论后补充，2026-11-27）

- **D-05 — 版本串不带宿主 rc。** 保持 `<gsd-ver>-<rev>.dsh<line>`，`rc` **不写进版本串**。候选编码 `1.23.0-1.dsh022rc5` / `1.23.0-1.dsh022.5` / `1.23.0-1.dsh022-rc5` 实测在 `parseVersion`（`build/lib/check-pins.mjs:29`）下**全部为 `null`**；即使放宽文法也不可行——semver 规定 prerelease 字段更少者更小，于是「服务 0.2.2 正式版」的版本会排在自己「服务 rc.5」的版本之下，`latest` 与最大版本比较都会挑错（`tests/version.test.mjs:32-50` 已把这类形态记为「Pitfall 1 排序病理」并列为非法）。rc 由三处承载，均不需版本串参与：`package.json` 的 `engines.dsh`（精确、随包发出、安装期 fail-closed）、`pins.lines.022.dshRc`（发布期真值）、`rev` 单调递增（宿主每次 rc 变化必发新 rev）。宿主拒绝时返回结构化 `ManagementError{ code:'incompatible-version', incompatible[].requirements['engines.dsh'] }`，rc 在失败路径上显式可见。**替代做法（可纳入 BASE-02 的 README 同步，若 planner 判定超范围则记 backlog）**：README 兼容表补「插件版本 → 需要的 DSH 精确版本」对照，不动文法、不动测试。**唯一会推翻本决策的条件**：需要并行支持同一条线的多个 rc —— 那时 `pins.lines` 的键（`022`）与版本文法必须一次性同时放宽。 — **Reversibility:** costly — 版本串已对 npm 公开（`1.20.1-1.dsh022` 是 `dist-tags.latest`，且 tag 名与版本串逐字相同），日后改文法要连带 `parseVersion`、4 组单测、CHANGELOG 标题、tag 命名、README 双语示例与历史已发布版本的解释

### 补充定案的灰区（2026-11-27 讨论后逐条拍板）

discuss 阶段被排除的三块，已于同日逐条定案；**不再是开放项**：

- **D-06 — `rev = 1`，并同步修正 ROADMAP 的「rev 3」。** `BUILD.md:200` §⑤ 的规则是「`(gsd-ver, 行)` 对 rev 递增」——rev 按 (GSD 版本, 行) 计数，换 GSD 版本从 1 起。npm 实际只有 `0.0.0-stage` 与 `1.20.1-1.dsh022`（`dist-tags.latest`）；`1.20.1-2.dsh022` 仅是 CHANGELOG 草稿，从未发布。故 `(1.23.0, 022)` 首发 = `1.23.0-1.dsh022`，`package.json` 现状正确，**本 phase 不改版本号**。`ROADMAP.md` Phase 9 的 Goal 已由「出 rev 3 发布候选」改为「出 `1.23.0-1.dsh022` 发布候选」并注明计数规则（同一次收尾提交）。 — **Reversibility:** costly — 版本串已对 npm 公开且 tag 名与版本串逐字相同，改 rev 语义要连带历史版本的 CHANGELOG 条目与已发布 `latest` 的解释
- **D-07 — `matrix.gsd` 第二格 `1.20.1` = 构建管线回归档，不是支持声明。** 该格证明「上一版引擎仍能走通构建管线」（回滚能力）；**README 不得据此声称支持 1.20.1 引擎**。旁证两条：① 该格产物版本串为 `1.23.0-1.dsh022` 而引擎是 1.20.1，本就不可能是发布物；② `.build-cache` 只有 1.23.0，该格在 CI 里必然走在线 `npm pack`。要求：在该 workflow 的注释与 `BUILD.md` 的矩阵轴说明处写明「回归档」用途。
- **D-08 — 既有改动只验证不认领，且必须留显式清单。** `06-SUMMARY.md` 单列「既有改动（未认领）」一节，逐条列 commit hash——至少 `7e9955e`（effect 契约）、`c3e3b93`（import 隔离）、fakehome 清理 + staged 版本 gate、`build-smoke` 版本源改读 pins、`1311d51`（CI `file:` 修复）。注入块的**语义**（50/65/75 三级、`read_context_budget` 调用文案）归 Phase 8 的 CTX-04/CTX-06；Phase 6 只断言 `BASE-01` 自己的判据（72 个 adapter 块、构建 exit 0、gates A/B/C），**不得把注入内容写成本 phase 交付物**。

### Claude's Discretion

- 两轮子代理的具体 prompt、证据格式与 `06-VERIFICATION.md` 的表格形态（沿用 v1.0 `VERIFICATION` 惯例即可）
- ④ 档触发时临时挪动缓存的具体命令与恢复校验（前提：跑完 `.build-cache/opengsd-gsd-core-1.23.0.tgz` 必须回到原位且校验和不变；**不得让缓存处于缺失状态进入提交**）
- 缺口回填所需命令的执行顺序与是否需要 `tests/run-gates.sh` 参与
- `BASE-01` 的「三种取件档」如何拆成可判子项（建议每档一行：档名 / tgz 路径 / 校验和 / exit code / 关键输出行）

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### 需求与边界
- `.planning/REQUIREMENTS.md` — `BASE-01`（三档取件 + notices canonical 行 + 双 gate）、`BASE-02`（版本/pins/文档/测试同步 + `check-pins --offline`）验收原文；`VER-03` 定义 Phase 9 的回归门范围
- `.planning/ROADMAP.md` § Phases → Phase 6 — 4 条 success criteria（72 adapter、notices 行与 registry 一致、版本对齐、row-probe 两行）
- `.planning/PROJECT.md` § Technical Context — pin-per-rc 契约（`engines.dsh` 精确 `0.2.2-rc.5`、桥接两包同版本、`dshRc` 单一真值）、资产源、路径契约、四条硬教训
- `.planning/STATE.md` — 当前进度与 v1.0 遗留 open blockers（注意：frontmatter 与正文对 Phase 8 状态自相矛盾，见 `<specifics>`）

### 构建与取源
- `build.mjs` — 取源四档（`:263 fetchEngine`）、`GSD_VERSION` 默认 `1.23.0`（`:318`）、pre-gate `:328`、post-staging gate `:358`、gates A/B/C `:432`
- `BUILD.md` — 构建档位/exit codes/`预期 58` 套件计数自校验（`:16`）、验收回路（`:155-161`）
- `tests/build-smoke.test.mjs` — 真实构建 smoke（`:65`）、产物断言（`:53`）、WR-01 ② 档篡改负向（`:227`）、`GSD_VERSION` 取自 `pins.matrix.gsd[0]`（`:27`）
- `build/lib/check-pins.mjs` — pins fail-closed 断言（含 `dshRc` / 精确 gate / 桥接 pin 对齐；`:43` 矩阵轴回查）、版本文法 `parseVersion`（`:27-32`，D-05 的判据出处）
- `tests/version.test.mjs` — 版本文法的合法/非法形态单测（含「线号带点 = 排序病理」的非法样本集，`:32-50`）
- `build/lib/row-probe.mjs` — 装成 profile 的行级探针（`--profile` / `--dsh`）
- `build/assets/pins.json` — 版本与矩阵单一真值
- `THIRD-PARTY-NOTICES.md` — SBOM canonical 表（1.23.0 / 1.20.1 / 1.19.0 三行，附离线档对照协议）

### CI 与发布面
- `.github/workflows/compat-matrix.yml` — 四格矩阵（`:20-23`）、`GSD_VERSION=${{ matrix.gsd }} node build.mjs`（`:62`）、row-probe 步
- `package.json` — `version` / `engines.dsh` / 依赖与 peer pin / `files` 白名单 / `test` 与 `prepack` 脚本
- `CHANGELOG.md` — `1.23.0-1.dsh022` 条目（`docs-consistency.test.mjs` ⑧ 与之逐字校验）
- `README.md` — 双语版本/兼容声明（`docs-consistency.test.mjs` ①②③⑤⑦⑨⑫⑭ 校验其措辞）

### 宿主契约（只读参考，不在本仓）
- `@deepseek-ai/dsh-plugin-manager` `src/types.ts:27-34` — `ManagementError{ code:'incompatible-version', incompatible[] }` 与 `requirements: { 'engines.dsh': <spec> }` 的形状；D-05「rc 在失败路径上显式可见」的依据
- `@deepseek-ai/dsh-plugin-manager` `src/versions.ts` — `VERSION_FIELDS`（`engines` 随 `pnpm view` 读出）与兼容性评估入口；`engines.dsh` 精确 pin 的拒绝点

### 前序决策（v1.0 归档）
- `.planning/milestones/v1.0-phases/01-build-mjs/01-CONTEXT.md` — 取源管线、改写基准、双 gate 口径的原始决策
- `.planning/milestones/v1.0-phases/02-compat-matrix/02-CONTEXT.md` — 版本方案 `<gsd-ver>-<rev>.dsh<line>`、「当前行/前一行 × GSD 版本」矩阵轴约定、`engines.dsh` 拒绝体验

### 背景
- `../teamclaw-context-control-dsh-gsd-analysis.md` — v2.0 的来源专题（`REQUIREMENTS.md:8` 引用）；对 Phase 6 只作背景，不构成判据

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **`fetchEngine()` 四档链**（`build.mjs:263`）：① `GSD_TARBALL` → ② `.build-cache` → ③ `GSD_PACKAGE_DIR` → ④ `npm pack`，①② 共用 `checkTarballIntegrity`（`:236`）。D-02 的三档证据直接复用该链，无需改代码。
- **`tests/build-smoke.test.mjs`**：已经是一次真构建 + 76 树断言 + identity 断言 + 零 `~/.dsh` 扫描 + adapter 72×1 断言，还带 WR-01 负向。② 档证据免费获得。
- **`build/lib/check-pins.mjs`**：`--offline` 即可跑，是 `BASE-02` 的现成判据入口。
- **`build/lib/row-probe.mjs`**：`--profile <dir> --dsh <ver>`，直接对应 ROADMAP SC4「row-probe 两行可加载」。
- **`tests/run-gates.sh`**：门脚本，判断是否需要并入证据链。

### Established Patterns
- **fail-closed 与 exit code 约定**：`build.mjs:34 finish(code)` — 1 = 环境/取源失败，2 = gate/判据失败。审计时应把「哪档 exit 1 vs exit 2」分清，避免把环境问题误判成基线红。
- **「exit code 一律不作判据」**（`PROJECT.md:66`）：`plugin add` / `--dump-config` 在 bundle 被静默跳过时同样 exit 0。取件档证据必须以「档名 + 校验和 + 关键输出行」为凭，不能只写 exit 0。
- **文档漂移有测试兜底**：`tests/docs-consistency.test.mjs` 16 条（引擎窗口双语、示例可解析、CHANGELOG 与 version 等值、BUILD.md 套件计数自校验）。改版本串会连带触发它们。
- **`--test-concurrency=1` 三处齐备**（`package.json` ×2 + workflow ×1），由 ⑮ 计数断言守护。

### Integration Points
- **gsdtest profile**（`$DSH_HOME` = `~/.dsh/profiles/gsdtest`）：`dependencies` 为 `dsh-gsd: file:<repo>` + `@deepseek-ai/dsh-hooks-claude-code: 0.2.2-rc.5`。`row-probe` 与「引擎 CLI 报 1.23.0」都在这里取证；源码改动后必须 `--force` 重装（`file:` 是打包冻结快照）。
- **3091 验证实例**：当前 PID 27841，14:55 启动，**内存里是旧插件**；任何运行期结论需重启后才成立（Phase 9 的门槛，Phase 6 不依赖）。
- **`.build-cache/`**：gitignored 的本地持久状态，是 ② 档唯一来源；D-02 的 ④ 档触发会临时移动它，这是本 phase 唯一「碰本地状态」的动作。

</code_context>

<specifics>
## Specific Ideas

- **`BASE-01` 的证据形态**：每档一行——`档位 / tgz 路径 / SHA-512（对照 notices `dist.integrity`）/ SHA-1（对照 `dist.shasum`）/ exit code / 关键输出行`。仅写 `exit 0` 不构成证据。
- **`BASE-02` 的证据形态**：`check-pins --offline` 全绿 + 58 项测试（本地 50 pass / 8 skip）+ `docs-consistency` 16 条不红 + `row-probe` 两行可加载（`dsh-gsd@1.23.0-1.dsh022` + `@deepseek-ai/dsh-hooks-claude-code@0.2.2-rc.5`）。
- **已知观察（本次 init 时发现，供审计交叉核对，不预设处置）**：
  - `BUILD.md:160` 仍写「1.20.1 快照形态：`status: degraded`」——引擎已 1.23.0，该句可能过时
  - `.planning/STATE.md` frontmatter（`stopped_at: Phase 8 完成…`、`progress.total_phases 4`）与正文（`Phase 06 — 重开，待 discuss/plan`、`0/4`）自相矛盾
  - `ROADMAP.md` Phase 9 的「rev 3」与 `package.json:3`「`-1`」曾互斥（→ D-06 定案 `rev = 1`，ROADMAP 已同步修正）
  - `.planning/STATE.md:61` 的 `gsd-p3-release` 条目在 `PROJECT.md:49` 已复核关闭，两条记录不同步
- **不做的事（已锁）**：不重跑 ③ `GSD_PACKAGE_DIR`（D-02）；不在本 phase 改版本号，`1.23.0-1.dsh022` 即正确形态（D-06）；不据 1.20.1 轴格扩张 README 支持声明（D-07）；不认领注入块语义与过程性修复，只列清单（D-08）。

</specifics>

<deferred>
## Deferred Ideas

- **线号宽度缺陷（backlog，不在 Phase 6）** — `build/lib/check-pins.mjs:29` 的 `dsh(\d{3})` 把线号锁死 3 位，即 minor 与 patch 都只能是 1 位数；实测 `1.23.0-1.dsh0210`（0.2.10）与 `1.23.0-1.dsh0010`（0.10.0）均解析为 `null`，届时发布会以 `invalid version` 挡住且不提示真因。修法为定宽零填充（如 `dsh002002`），且必须与 `pins.lines` 键、版本文法、测试一次性同改。**本 phase 只记录不修。**

首轮 discuss 时排除的三块灰区（版本串格式、rev 数值、GSD 轴语义、归属边界）已于同日全部定案，见 D-05 / D-06 / D-07 / D-08。本 phase 没有其他界外想法。

</deferred>

---

*Phase: 06-gsd-1-23-0*
*Context gathered: 2026-11-27*