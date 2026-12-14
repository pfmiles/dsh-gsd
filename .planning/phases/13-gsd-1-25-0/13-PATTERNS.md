# Phase 13: GSD 1.25.0 追齐 - Pattern Map

**Mapped:** 2026-12-14
**Files analyzed:** 16（13-01: 2 新 + 1 evidence dir；13-02: notices+SUMMARY+cache；13-03: 13 tracked 改写）
**Analogs found:** 16 / 16

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `.planning/phases/13-gsd-1-25-0/13-DIFFS.md`（新） | config/evidence doc | batch（diff→tier 表） | `.planning/milestones/v2.1-phases/10-gsd-1-24-0/10-DIFFS.md` | exact |
| `.planning/phases/13-gsd-1-25-0/13-0{1,2,3}-SUMMARY.md`（新） | summary | batch（记账≤40 行） | 同目录 10-0{1..4}-SUMMARY.md（HEAD sha + 实测数 + 证据指针） | exact |
| `/tmp/gsd13-evidence/*`（新，不入库） | evidence | file-I/O（tee 留存） | `/tmp/gsd10-evidence/` 六要素证据行纪律 | exact |
| `THIRD-PARTY-NOTICES.md` | config（SBOM 真值） | prepend row | 自身 :8-:11 + :13 备注轴组（1.24 轮 10-01-PLAN Task 1 行模板） | exact |
| `.build-cache/opengsd-gsd-core-1.25.0.tgz` | cache（gitignored） | double-hash verify | 自身 1.24.0 tgz + 10-01-PLAN Task 1 步骤 2（node:crypto 单引擎） | exact |
| `tests/run-gates.sh` | gate script | shell scan | 自身 gate C(:95-:98) 72→73 字面（1.24 轮 gate C 保留 72 先例） | exact |
| `build.mjs` | build pipeline | staged build | 自身 :319-:320 默认值行 + 10-01-PLAN 勿动清单(:321 正则/历史叙事行) | exact |
| `build/lib/check-pins.mjs` | utility/gate | pure validation | 自身 :28-:44 导出区 + (d)/(e) 段——最小双形态共生（FLAGGED） | exact |
| `build/assets/pins.json` | config（单一真值） | key rotation | 自身 version/matrix.gsd 键 + 顶层 currentLine 新增 | exact |
| `package.json` | config（执行真值） | :3/:4 字面 | 1.24 轮旋转先例 | exact |
| `tests/version.test.mjs` | test | pure validation | 自身 ②/③ 样本组（只加样本,不加 test() 注册） | exact |
| `tests/notices-consistency.test.mjs` | test | source assertions | 自身 ROW_1240 常量面 → ROW_1250 + 四旧行 | exact |
| `tests/docs-consistency.test.mjs` | test | source assertions | 自身 :139/:160/:400 三字面 | exact |
| `tests/upgrade-surface.test.mjs` | test | source assertions | 自身 ② 计数 72→73 | exact |
| `tests/build-docs-rotation.test.mjs` | test | source assertions | 自身 ① ② 字面（零残留 + 成功形态 + :76 回滚例） | exact |
| `BUILD.md` / `README.md` / `locale/*.json` / `CHANGELOG.md` / `.github/workflows/compat-matrix.yml` | docs/config | batch literal rotation | 各自 1.24 轮同型旋转 | exact |

（全部文件均有同一仓 1.24 轮的执行先例,无 No-Analog 文件。）

## Pattern Assignments

### `THIRD-PARTY-NOTICES.md`（config, prepend row）

**Analog:** 自身行模板（:6 表头 / :7 分隔 / :8 1.24.0 行）+ `10-01-PLAN.md` Task 1 步骤 1。
**Core pattern:** 新行插 `:7` 分隔行下、`:8` 之上，byte-exact：
`| @opengsd/gsd-core | 1.25.0 | 8ff7e954dc5b5d42011e2d18b37dd20ef6fb1937 | sha512-m6A+LTZXxw7YI2+p6dxG32o0g5Fnb+X50+xFf/HOiX1fCiLEMNrOIgMx8n9IanN0wIsRK3FpHEavXuCoFsRvwQ== | MIT | https://registry.npmjs.org/@opengsd/gsd-core |`
**Error handling（fail-closed 方向）:** 字节不符只允许产物侧 exit 2（checksum mismatch/no record），禁改表凑绿（10-01 prohibitions 同条）。
**备注行:** :13 括号组改写为「1.25.0 行 2026-12-14 核对，矩阵 GSD 轴当前值；1.24.0 行 2026-12-02 核对，轴第二值；1.23.0/1.20.1/1.19.0 …」；协议段 :14-:19 逐字节不动。

### `tests/run-gates.sh`（gate script, literal rotation）

**Analog:** 自身 :16 / :81 / :95 / :96。
**Core pattern:** `[ "$TOTAL" != "72" ]`→`73`;`echo "gate C failed: expected 72 skills…"`→`73`;注释「总计 72」→「总计 73」;其余零触碰（gate A/B 逐字节不动）。**13-02 前置片**（否则三档构建必 exit 2）。

### `build.mjs`（build pipeline, 只动声明区）

**Analog:** `10-01-PLAN.md` Task 1 步骤 4（:319/:320 两处）+ 1.24 轮勿动清单。
**Core pattern:** `:320` `'1.24.0'`→`'1.25.0'`;`:319` 注释 `默认 1.24.0`→`默认 1.25.0`;`:11/:420/:447/:460` 注释 72→73、76→77（存真性,非功能性）;`:321` 格式 regex 逐字节不动;构图/取件/gates 逻辑零触碰。

### `build/lib/check-pins.mjs`（utility/gate, 最小文法共生 — FLAGGED）

**Analog:** 自身 :28-:44 与 (d)/(e)。
**Core pattern:** `parseVersion` 双形态:旧 regex 分支原样返回 `{gsd,rev,line}`;新 regex `/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)-([1-9]\d*)$/` 返回 `{gsd,rev,line:null}`;`validateVersion`:line==null → 仅轴判定,否则原行为;(e) 段 `const line = pins.lines[pv.line ?? pins.currentLine]`（缺 → fail-closed exit 2）;:244 输出行 null 形态打印 currentLine。
**Error handling:** currentLine 缺失/非字符串 → 显式 exit 2 新文案（新方案版本必须有行指示场）。
**Validation:** 只新增断言进 version.test 既有 test() 体内,registered 计数不漂移。

### 测试/文档旋转组（tests/*、BUILD/README/locale/CHANGELOG/compat-matrix）

**Analog:** 各自 1.24 轮同型旋转（F-census 行号表见 13-RESEARCH）。
**Shared pattern（计数/字面旋转）:** 先 `grep -nF` 建当轮现现实清单（行号会漂移）→ 逐处改 → verify 用「旧字面==0 ∧ 新字面≥N」双断言。

## Shared Patterns

### 证据纪律（LOCK-E，13-02 全档）
**Source:** `10-02-PLAN.md` must_haves.truths + playbook 铁律 5/6。
**Apply to:** 三档六要素证据行（档名 + tgz 绝对路径 + SHA-512 + SHA-1 + exit code + 档专属 stdout 标记行）;stdout 一律 tee `/tmp/gsd13-evidence/`。

### 空心绿禁令
**Source:** `10-01-PLAN.md` prohibitions 第 3 条。
**Apply to:** 13-02/13-03 全部构建类判据——只认 `node build.mjs` stdout 的 `gates: all passed (A/B/C)`。

### 零 git 写（LOCK-G）
**Source:** `10-01-PLAN.md` `<decisions_applied>`。
**Apply to:** 三 plan 全部 task——波内零 stage/commit;SUMMARY 记 HEAD sha;提交由编排器波界后执行。

### tier 诚实性（playbook 教训 14）
**Source:** `10-DIFFS.md` 末段 tier 汇总免责。
**Apply to:** 13-DIFFS 每行 tier ∈ {实测,静态推断,未实测} 与证据同级;未实测段显式声明。

## No Analog Found

（无——本 phase 是 1.24 轮同型操作第 2 次执行,所有文件均有既存先例;文法共生为 FLAGGED 新面,方法论仍取 check-pins 自身 fail-closed 风格。）

## Metadata

**Analog search scope:** tracked 源（git ls-files 核对）:build*、tests/*、README/locale、CHANGELOG、THIRD-PARTY-NOTICES、.github/workflows/compat-matrix.yml、.planning/milestones/v2.1-phases/10-gsd-1-24-0/*。
**Files scanned:** 68（tracked 面 + 归档样本）。
**Pattern extraction date:** 2026-12-14。
