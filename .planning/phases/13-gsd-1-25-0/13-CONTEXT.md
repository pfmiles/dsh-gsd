# Phase 13: GSD 1.25.0 追齐 - Context

**Gathered:** 2026-12-14
**Status:** Ready for planning

<domain>
## Phase Boundary

本 phase 交付：包内引擎从 `@opengsd/gsd-core@1.24.0` 追平到 `1.25.0`。以 1.25.0 canonical tarball 双解包 `diff -rq` 为唯一事实源产出差异清单（逐行 tier 标注），每类差异落「纯引擎升级直追平 / DSH 方言等效·显式承保」两分支之一；`THIRD-PARTY-NOTICES.md` 新版本行 double-hash 锁定；三档取件构建 + gates A/B/C 取证；全链锁步到 `1.25.0-1` 字面。交付 = REPO 内升级 + 证据成文；发布归 Phase 15。
</domain>

<decisions>
## Implementation Decisions

### 版本与差异面（里程碑定义阶段用户已锁定）
- 目标版本串 `1.25.0-1`（rev 保留为 bug 修订位，`.dsh<line>` 后缀在新方案版不再出现）— **Reversibility:** one-way — 已发布的版本号是公共契约；本 phase 仅在 REPO 落该字面，不发布。
- 差异定级两分支：每类差异必须落入「纯引擎升级直追平」或「DSH 方言等效 / 显式承保」之一；DSH 方言承保须显式并附证据链接 — **Reversibility:** costly — 桥接行为是插件的行为契约，静默漂移不可接受。
- canonical 唯一事实源 = registry.npmjs.org 回执：当前已知 `dist.shasum`=`8ff7e954dc5b5d42011e2d18b37dd20ef6fb1937`、`dist.integrity`=`sha512-m6A+LTZXxw7YI2+p6dxG32o0g5Fnb+X50+xFf/HOiX1fCiLEMNrOIgMx8n9IanN0wIsRK3FpHEavXuCoFsRvwQ==`；本机 npm 镜像只作取件途径、不作事实源 — **Reversibility:** one-way — 哈希写入 NOTICES 后是长期对账锚，写入前本题重查 registry 复核。
- `THIRD-PARTY-NOTICES.md` 新版本行置于旧行之上，旧行与协议段逐字节不动 — **Reversibility:** costly — 历史锚被多个守卫引用。

### 执行纪律（playbook 两轮经验，视为锁定）
- 三档取件（① `GSD_TARBALL` / ② `.build-cache` / ④ 在线 `npm pack`）各至少一次构建 exit 0 且 stdout 含 `gates: all passed (A/B/C)`、gate A 双锚 `fetched == staged == 1.25.0`；①/② 档取件字节逐字节双哈希等于 canonical（与 NOTICES 行一致）。
- 全链锁步：`build.mjs` 默认 `GSD_VERSION` → `pins.json`（version + matrix.gsd 轴 `[1.25.0, 1.24.0]`）→ `package.json` → tests 锚点 → CHANGELOG 新 dated 首条目（== pkg.version）→ compat-matrix 七格字面；`check-pins --offline` exit 0。
- 旧版本串白名单宇宙 = CHANGELOG 历史 + version.test 回归样本（文法重写归 Phase 14，本 phase 不提前改）。
- 若 skills / hooks 计数变化：run-gates.sh gate C、README 双语字面、BUILD.md 锚同波旋转到位。
- 执行契约（LSUS-G）：波内零 git 写，波界后按计划分组原子提交；不 `git add -A`。

### Decided autonomously
- [差异清点] Q: "差异清单落点?" → Selected: "phase 目录内 RESEARCH/证据文件组，PLAN 逐条引用；不在仓库外" — 纯文档，移动成本≈0。
- [计划切分] Q: "三需求切几个 plan?" → Selected: "UPG-01 / UPG-02 / UPG-03 各一 plan（13-01 / 13-02 / 13-03），依赖序执行；canonical 锁定与全链锁步在各自 plan 内闭环" — 计划数/顺序是纯编排，调整无代码代价。
- [取证环境] Q: "构建证据放哪?" → Selected: "/tmp/gsd13-evidence/ 独立证据目录（v2.1 惯例），仓库零残留；判据环境一次性 mkdtemp" — 临时文件可随时重跑。

### Claude's Discretion
- 具体代码修改形态、commit 切分粒度、单测与 gate 实现细节由实现者裁量，但必须满足本文件锁定判据与 ROADMAP Phase 13 成功判据 1–5。
</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `build.mjs` 三档取件 + gates A/B/C 机制已存在（1.24 轮建成）：升级 = 换版本代号与锚字面，机制不求变。
- `tests/check-pins`、`tests/run-gates.sh`、docs-consistency 锚体系、compat-matrix 七格守卫已有既定形态。
- `.planning/milestones/v2.1-phases/10-gsd-1-24-0*`（归档）是加权参照样本：计划/证据/判定口径可直接沿用。

### Established Patterns
- 计划执行契约（LSUS-G）：执行波零 git 写、编排器在波界后把每计划分组原子提交（footprint gates 按未提交携带面校准）。
- 证据不自证：执行者与判定者分离，verifier 独立复算关键等式（双哈希、字节 diff、exit 码与 stdout 锚行）。

### Integration Points
- 全链锁步旋转面：`build.mjs` / `build/assets/pins.json` / `package.json` / `tests/` 锚点 / `THIRD-PARTY-NOTICES.md` / `CHANGELOG.md` / `.github/workflows/*`（工作流注释锚）/ `compat-matrix.yml`（确切路径以 10 轮归档记录为准，plan 内重证实测行号）。
- 差异分类参照：`docs/GSD-UPGRADE-PLAYBOOK.md` §3（阶段 A 差异清点、B 分类决策、C 全链锁步）。
</code_context>

<specifics>
## Specific Ideas

- playbook §3 阶段 A 的「canonical 双解包 `diff -rq` + 逐行 tier 定级」是 UPG-01 执行依据，逐字对应 ROADMAP Phase 13 成功判据 1。
- 1.25.0 registry 回执数字（上文 Decisions 区）供 UPG-02 核对；写入 NOTICES 前须当场重查 registry.npmjs.org 以最新回执为准。
- 若 1.25.0 引入新 env / 新命令行形态 / 新宿主联动特性：先静态定位、如实 tier 标注；行为级验证按其可测性取舍并记 residual。
</specifics>

<deferred>
## Deferred Ideas

- 发布面（npm publish / GitHub Release / baseline tag）→ Phase 15。
- 版本串文法改动、pins 行指示字段、文档面字样 → Phase 14。
- dshmarket 条目与旧版本 deprecate：本轮不动（用户裁定）。
</deferred>
