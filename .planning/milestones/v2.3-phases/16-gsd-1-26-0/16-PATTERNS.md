# Phase 16: GSD 1.26.0 追齐 - Pattern Map

**Mapped:** 2026-12-27
**Files analyzed:** 14（16-01: 2 新 + 1 evidence dir；16-02: notices+SUMMARY+cache；16-03: 11 tracked 改写）
**Analogs found:** 14 / 14

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `.planning/phases/16-gsd-1-26-0/16-DIFFS.md`（新） | config/evidence doc | batch（diff→tier 表） | `.planning/milestones/v2.2-phases/13-gsd-1-25-0/13-DIFFS.md` | exact |
| `.planning/phases/16-gsd-1-26-0/16-0{1,2,3}-SUMMARY.md`（新） | summary | batch（记账≤40/45/50 行） | 同目录 13-0{1..3}-SUMMARY.md（HEAD sha + 实测数 + 证据指针） | exact |
| `/tmp/gsdupg-evidence/*`（新，不入库） | evidence | file-I/O（tee 留存，16- 前缀） | `/tmp/gsd13-evidence/` 六要素证据行纪律 | exact |
| `THIRD-PARTY-NOTICES.md` | config（SBOM 真值） | prepend row | 自身 :8-:12 行区 + 13-02-PLAN Task 1 行模板（1.26.0 行插 1.25.0 行之上；备注轴组更新；协议段零触碰） | exact |
| `.build-cache/opengsd-gsd-core-1.26.0.tgz` | cache（gitignored） | double-hash verify | 自身 1.25.0 tgz 先例 + 16-02-PLAN Task 2（node:crypto 单引擎） | exact |
| `build.mjs` | build pipeline | staged build | 自身 :319-:320 默认值行 + 13-03-PLAN 勿动清单(:321 正则/:11 计数注释「73」零触碰) | exact |
| `build/assets/pins.json` | config（单一真值） | key rotation | 自身 version/matrix.gsd 键（currentLine/lines/tested/matrix.dsh 零触碰） | exact |
| `package.json` | config（执行真值） | :3 字面（:4 description 73 零旋转） | 1.25 轮旋转先例 | exact |
| `tests/version.test.mjs` | test | pure validation | 自身 ①-⑥ 样本组（只换面样本,不加 test() 注册;③④ 新轴句 `'1.25.0-1' true` / `'1.26.0-1.dsh022' false`） | exact |
| `tests/notices-consistency.test.mjs` | test | source assertions | 自身 ROW 常量面 → ROW_1260 + 五旧行 | exact |
| `tests/docs-consistency.test.mjs` | test | source assertions | 自身 :140/:161/:404 三字面 | exact |
| `tests/build-docs-rotation.test.mjs` | test | source assertions | 自身 ①②③ 字面（回滚 FL-07: `1.25.0-1`;canonical 表四锚换 1.26.0 组） | exact |
| `tests/run-gates.sh` | gate script | 注释描述面旋转（:17-18/:85「1.24.0/72」→「1.25.0/73」恒等叙述;功能值 `:-73` 零触碰） | 自身 gate C 区 / 13-02 例外先例（本轮**非前置片**,随 16-03） | exact |
| `BUILD.md` / `CHANGELOG.md` / `.github/workflows/compat-matrix.yml` | docs/config | batch literal rotation | 各自 1.25 轮同型旋转（BUILD 15 锚 + §⑦ canonical 表 + 回滚例;CHANGELOG 新 dated 首条目;compat 七格 + env 表达式恒等） | exact |

（全部文件均有同一仓 1.25 轮的执行先例,无 No-Analog 文件。）

## Pattern Assignments

### `THIRD-PARTY-NOTICES.md`（config, prepend row）

**Analog:** 自身行模板（:6 表头 / :7 分隔 / :8 1.25.0 行）+ `13-02-PLAN.md` Task 1 步骤 1/2。
**Core pattern:** 新行在 1.25.0 行之上、byte-exact：
`| @opengsd/gsd-core | 1.26.0 | 19f2244a43a211f5b4615ae8ebd494bdb4d97d74 | sha512-de8Ou9DbGFVUjfL2Jq6wA9RYPeD1DhthDyLUH8EgftJmcCPpmSKGkmxHv6bAqn5k4v/9rHijbd4xdvPz8Li7Yg== | MIT | https://registry.npmjs.org/@opengsd/gsd-core |`
**Error handling（fail-closed 方向）:** 字节不符只允许产物侧 exit 2（checksum mismatch/no record）,禁改表凑绿。
**备注行:** :14 括号组改写为「1.26.0 行 <执行日期> 核对，矩阵 GSD 轴当前值；1.25.0 行 2026-12-14 核对，轴第二值；1.24.0/1.23.0/1.20.1/1.19.0 行各原核对日期」;协议段 :15-:20 逐字节不动。

### `tests/run-gates.sh`（gate script, 本轮只旋注释描述面）

**Analog:** 自身 :17-18/:85。
**Core pattern:** 功能值 `EXPECT="${GATE_C_EXPECT_SKILLS:-73}"` **零触碰**（73 在两轴树全部成立——1.26 树 73 skills、1.25 回归树 73 skills,计数逻辑零死锁）;只旋三处注释描述（「GSD_VERSION=1.24.0 构建 72 树/注入 72」→「GSD_VERSION=1.25.0 构建 73 树/注入 73（与当前轴同值,恒等形态）」）;gate A/B 与 1×adapter 注入计数逻辑逐字节不动。

### `build.mjs`（build pipeline, 只动声明区）

**Analog:** `13-03-PLAN.md` Task 1 步骤 1。
**Core pattern:** `:320` `'1.25.0'`→`'1.26.0'`;`:319` 注释 `默认 1.25.0`→`默认 1.26.0`;`:11` 计数注释「73 SKILL.md」**零触碰**;`:321` 格式 regex 逐字节不动;取件/gates/CONTEXT_BUDGET_SKILLS/注入逻辑零触碰。

### `build/lib/check-pins.mjs`（零触碰 — 本轮工具面）

**Analog:** v2.2 Phase 14 已定型实现。
**Core pattern:** 无任何改动。parseVersion/validateVersion/LEGACY_RELEASES/resolveLine/matrixTraceability/main()(a)-(k) 全零触碰（进阶先例 13-03 的最小文法共生提前在本轮**不存在**——新方案文法已定型）。version.test ③④ 的轴句旋转由 pins.matrix.gsd 直接驱动,验证器无需动。

### `build/assets/pins.json`（config, 单一真值）

**Analog:** 13-03-PLAN Task 1 步骤 3。
**Core pattern:** `version` `"1.25.0-1"→"1.26.0-1"`;`matrix.gsd` `["1.25.0","1.24.0"]→["1.26.0","1.25.0"]`;`currentLine`/`lines`/`tested`/`matrix.dsh`/`node` 逐字节零触碰。

### `tests/version.test.mjs`（test, 只换面样本）

**Analog:** 自身 ①-⑥。**Core pattern:**
- ① `'1.25.0-1'→'1.26.0-1'`、`'1.25.0-2'→'1.26.0-2'`（旧形态回归样本 4 行零触碰）;
- ② 非法组 `'1.25.0'/'1.25.0-0'/'1.25.0-01'/'1.25.0-x'` → `1.26.0` 四同型;
- ③ `'1.26.0-1' true`（当前轴）+ 新增 `'1.25.0-1' true`（轴第二值 = 上一发布回归句）+ 旧白名单句原样;
- ④ 同 ③ 换取 + 新增 `'1.26.0-1.dsh022' false`（新方案后不存在的组合）;`'1.25.0-1.dsh022' false` 保留;
- ⑥ `pvNew.gsd` `'1.25.0'→'1.26.0'`（④⑫ 的 `{gsd:'1.24.0'}` 旧形态形状样本保留）。
**Validation:** 注册数零新增;⑤ 白名单机器门零触碰（LEGACY_RELEASES 与 CHANGELOG 旧形态头本轮零变化）。

### 测试/文档旋转组（其余 tests/*、BUILD/CHANGELOG/compat-matrix）

**Analog:** 各自 1.25 轮同型旋转（F-census 行号表见 16-RESEARCH）。
**Shared pattern（计数/字面旋转）:** 先 `grep -nF` 建当轮现实清单（行号会漂移,执行期以 grep 全量 + `[HEAD=…]` 基线为准）→ 逐处改 → verify 用「旧字面==0 ∧ 新字面≥N」双断言。README/locale/package desc/upgrade-surface/build-smoke **零旋转**（73 守恒）。

## Shared Patterns

### 证据纪律（LOCK-E,16-02 全档）
**Source:** `13-02-PLAN.md` must_haves.truths + playbook 铁律 5/6。
**Apply to:** 三档六要素证据行（档名 + tgz 绝对路径 + SHA-512 + SHA-1 + exit code + 档专属 stdout 标记行）;stdout 一律 tee `/tmp/gsdupg-evidence/`（16- 前缀）。

### 空心绿禁令
**Source:** AGO-GUIDE §5.9。
**Apply to:** 16-02/16-03 全部构建类判据——只认 `node build.mjs` stdout 的 `gates: all passed (A/B/C)`。

### 零 git 写（LOCK-G）
**Source:** `13-01-PLAN.md` `<decisions_applied>`。
**Apply to:** 三 plan 全部 task——波内零 stage/commit;SUMMARY 记 HEAD sha;提交由编排器波界后执行。

### tier 诚实性（playbook 教训 14）
**Source:** `13-DIFFS.md` 末段。
**Apply to:** 16-DIFFS 每行 tier ∈ {实测,静态推断,未实测} 与证据同级;未实测段显式声明（antigravity DSH 行为面 + live 10 变更 hook 分发）。

### tier ④ 档窗口纪律（WR-01）
**Source:** AGO-GUIDE §3.4。
**Apply to:** 16-02 Task 3——缓存「移开 → 构建 → `;` 无条件归位 → 复算」单块串行,禁 trap、禁并发。

### 计划行号漂移（P-308）
**Source:** AGO-GUIDE §13。
**Apply to:** 所有行号引用仅作线索,执行期 grep 全量为准;每处 gate 行 `[HEAD=<值> EXPECT<op><值>]` 基线（#4927 纪律,HEAD 值 2026-12-27 现场录于各 plan）。

## No Analog Found

（无——本 phase 是 1.25 轮同型操作第 3 次执行,所有文件均有既存先例;唯一新面「计数零旋转 + env 表达式恒等」是 13 轮机制的直接退化形态,方法论仍取先例。）

## Metadata

**Analog search scope:** tracked 源（git ls-files 核对）:build*、tests/*、locale、CHANGELOG、THIRD-PARTY-NOTICES、.github/workflows/compat-matrix.yml、.planning/milestones/v2.2-phases/13-gsd-1-25-0/*。
**Files scanned:** 70+（tracked 面 + 归档样本）。
**Pattern extraction date:** 2026-12-27。
