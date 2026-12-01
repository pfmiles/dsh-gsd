# Phase 6: GSD 1.23.0 基线迁移 - Pattern Map

**Mapped:** 2026-11-27
**Files analyzed:** 3 改动 + 2 新建（+ 1 已存在待回填）
**Analogs found:** 6 / 6（4 个 self-analog、2 个同 genre analog）
**Base commit:** `8ab9e01`（工作树干净，`git status --porcelain` 空）

**Scope:** 本 phase 的代码面已在 HEAD 之前落地（`fde93c6` 迁移 + 后续直改提交）。剩下的改动面只有
**D-07 的两处文本**（一处 YAML 注释、一处 `BUILD.md` 句子）、**一个条件性的 README 增节**（D-05 替代做法），
外加两级报告（`06-SUMMARY.md` / `06-VERIFICATION.md`）。因此本文件的重点不是「抄哪个文件的架构」，而是
**在既有的静态守卫形状里做最小编辑**：哪条断言逐个字符盯着这个文件、它的上一行/计数口径是什么、
哪个插入点能同时满足 D-07 与全部守卫。

> **行号复核：** 下面每一条 `file:line` 都是本次在 `8ab9e01` 工作树上重新读取/实测的，不是从
> `06-RESEARCH.md` 继承。RESEARCH 写作时 HEAD 是 `e89699e`、CONTEXT 记的是 `0fb4d3c`；两个文件的关键行号
> （`BUILD.md:201`、`BUILD.md:16`、workflow `:20-23` / `:62`、`docs-consistency:505-550`、
> `compat-matrix:119-201`）在本树上**全部仍成立**（`BUILD.md` 212 行、workflow 65 行）。
>
> **Tracked-source gate（#3645）：** §Metadata 列出全部被引用的 analog 路径，均已 `git ls-files` 验证为
> tracked。本 phase **不引用任何 gitignored 镜像**：`skills/` `gsd-core/` `hooks/` `config/` `scripts/` 全在
> `.gitignore:5-9` 内，本文件一次都没把它们当 analog。

---

## 0. Load-bearing findings（会改变 planner 动作的发现）

按对 plan 的影响排序。F-02 / F-03 / F-04 / F-05 是**本次新增**（RESEARCH 未点名）且都能让「看起来正确」的编辑打红。

### F-01 — 本 phase 没有「新增文件」型代码工作，全部是既有文件的定形编辑

`06-RESEARCH.md` §Recommended Project Structure 列出的 10 个文件**全部已存在且已对齐**（`gsd-core/VERSION`
= 1.23.0、`pins.json` = `1.23.0-1.dsh022`、NOTICES 已有 1.23.0 行、`check-pins --offline` 已绿）。唯一「已锁决策
但代码面未落地」的是 D-07（`grep -n "回归\|regression" .github/workflows/compat-matrix.yml` 零命中；本次复核
`BUILD.md` 的唯一「回归」命中在 `:54`，讲的是 hooks 桥的**回归修复背景**，与矩阵轴无关）。

⇒ plan 里不要出现「实现 X」型任务；只有「按守卫形状改写两处文本」「按 D-02 产三档证据」「按 D-03 让
干净 verifier 判定」。

### F-02 — `BUILD.md` 的两条活体计数是**全仓唯一**的「文档形状」约束，实测口径如下

`tests/docs-consistency.test.mjs:505-550` ⑯ 对 `BUILD.md` 做两条硬计数。本次实测（`node -e` 复算，不是引述）：

| 形态 | 正则 | 全文件命中 | 位置 |
|---|---|---|---|
| 「预期 N」 | `/预期\s+(\d+)/g` | **恰 1**（`58`） | `BUILD.md:16` |
| 「N/N」自配对 | `/(\d+)\s*\/\s*(\d+)/g` 后过滤 `m[1]===m[2]` | 原始命中 2 处、自配对 **恰 1**（`58/58`） | `BUILD.md:16`（另一处是 `:99` 的 `1/2`，**不等故不计**） |

负向对照（证明约束是活的）：把 `72/72` 与「预期 59」写进候选文本，`预期` 命中变 2、自配对命中变 2 ⇒ ⑯ 双红。

⇒ **`BUILD.md` 的正文除了这两个形态之外没有任何断言**（`pins` 的数值、轴值、窗口串都没有 BUILD.md 侧断言）。
这既是自由度也是陷阱：**唯一能让你红的，是你顺手写进去的第二个计数**。

### F-03 — workflow 注释的位置约束比 RESEARCH 说的更宽，但**豁免面不一致**

RESEARCH Pitfall 5 只点了 ⑦ 与 ⑧。本次把 `tests/compat-matrix.test.mjs` 9 条断言逐条对本文件的
`includes`/正则形态核了一遍，结论是**两种豁免面并存**，这是真正的坑：

| 类别 | 断言 | 注释是否豁免 | 依据 |
|---|---|---|---|
| **豁免**（注释行被过滤掉） | ⑤ `dsh plugin … add` | ✅ 豁免 | `:96` `.filter((l) => !l.trim().startsWith('#'))` |
| **豁免** | ⑧(2) `matrix.expect` 计数 | ✅ 豁免 | `:195` `lines.filter((l) => !/^\s*#/.test(l))` |
| **不豁免**（对全文 raw `includes`） | ④ `scripts/pins.json` / `scripts/check-pins` / `scripts/compat-probe` 反漂移 | ❌ **不豁免** | `:81-88` 直接 `y.includes(...)` |
| **不豁免** | ⑨ `add "$PWD"` 裸目录反漂移 | ❌ **不豁免** | `:146` `!y.includes('add "$PWD"')` |
| 结构型 | ② 格行、⑦ 逐 `run:` 上一行、⑧(1) 门行锚定、⑧(3) `exit 2` 计数 | 注释以 `#` 开头即天然不匹配 | `:23` `CELL_RE` 锚定 `^\s*-\s*\{`；`:122-125` `isGate`；`:166` `GATE_RE` |

⇒ **注释文本里绝不能出现 `scripts/pins.json` / `scripts/check-pins` / `scripts/compat-probe` / `add "$PWD"`
这四个字面**（即使它们在注释里）。而 `matrix.expect`、`dsh plugin … add`、`- { dsh: …, gsd: … }` 形态的
举例写在注释里是安全的。

### F-04 — ⑦ 的真实扫描面是 **4 条** `run:`，含一条多行 `run: |`

`compat-matrix.test.mjs:127` 用 `/^\s+run:/` 收集，本文件实测命中 4 条：

| `run:` 行 | 上一行 | 是否门行 |
|---|---|---|
| `:35` `run: node build/lib/check-pins.mjs --offline` | `:34` `if:` | ✅ |
| `:38` `run: \|`（多行块起点） | `:37` `if:` | ✅ |
| `:62` `run: GSD_VERSION=${{ matrix.gsd }} node build.mjs` | `:61` `if:` | ✅ |
| `:65` `run: node --test --test-concurrency=1 tests/*.test.mjs` | `:64` `if:` | ✅ |

⇒ 危险缝隙是这 4 对 `(if:, run:)`：`:34/:35`、`:37/:38`、`:61/:62`、`:64/:65`。注释落在任意一对之间即红，
报错文案是 `run step at line N is not gated by an inputs ∩ matrix if: on the previous line`。

### F-05 — README 的「`dsh-gsd@` 捕获面」实测是 6 处，且**没有 rev 的写法会解析为 `null`**

`docs-consistency.test.mjs:40-43` 的 `specCaptures()` 用 `/dsh-gsd@(\S+)/g` 扫 README + BUILD.md，⑨③ 逐条
喂给 `parseVersion`。本次实测的完整清单（改动后必须仍全部可解析）：

```
README.md:23   1.23.0-1.dsh022   README.md:42   1.24.0-1.dsh022   README.md:43   1.20.1-2.dsh022
README.md:130  1.23.0-1.dsh022   README.md:149  1.24.0-1.dsh022   README.md:150  1.20.1-2.dsh022
BUILD.md:195   1.20.2-1.dsh022   BUILD.md:196   1.23.0-1.dsh022
```

`parseVersion`（`build/lib/check-pins.mjs:27-32`）的实测行为：

| 输入 | 结果 |
|---|---|
| `1.23.0-1.dsh022` / `1.20.1-1.dsh022` / `1.20.1-2.dsh022` | `{gsd, rev, line}` ✅ |
| `1.23.0`（缺 `-<rev>.dsh<line>`） | `null` ❌ |
| `0.2.2-rc.5`（宿主版本串被误加前缀时） | `null` ❌ |
| `dsh-gsd`（裸名） | `null` ❌ |

⇒ README 兼容表里若要写版本，**`dsh-gsd@` 前缀只能跟完整三元组**；宿主版本串必须**不带** `dsh-gsd@` 前缀。
写成 `| \`1.23.0-1.dsh022\` | \`0.2.2-rc.5\` |`（无 `dsh-gsd@`）连捕获都不会发生，最安全。

### F-06 — D-07 目前**没有**任何测试守卫；加守卫是本 phase 的连锁成本项

`grep -n "回归\|regression" .github/workflows/compat-matrix.yml` 零命中 ⇒ 把注释写进去之后，**没有任何
自动化断言会因为你写错语义而红**。`06-RESEARCH.md` §Open Questions 3 的建议是**本 phase 不加守卫**，
理由是加一条 `test()` 会让 `tests/*.test.mjs` 顶层注册行 58→59，连带 `BUILD.md:16` 的**两处数字同时改**
（F-02），并牵动 `CHANGELOG` 措辞。

⇒ planner 应把「D-07 语义正确性」放进 `06-VALIDATION.md` §Manual-Only Verifications（该表已有一行
「D-07「回归档」语义落地」，`:66`），而不是新增测试。若 planner 仍决定加守卫，必须先读 F-02 与
`06-RESEARCH.md` Pitfall 4。

### F-07 — README 回滚示例是**三处联动**，不是两处

`README.md:43` / `:150` 的回滚示例指向 `1.20.1-2.dsh022`（registry 上从未发布）。但同一版本号还在
`README.md:84`（zh）/ `:191`（en）的散文里被当作「引入了 pin-per-rc 与行级探针」的历史版本，且
`CHANGELOG.md:36` 有 `## [1.20.1-2.dsh022] - 2026-11-27` 条目（**有文档、未发布**）。

⇒ 如果 planner 决定修回滚示例（RESEARCH §Open Questions 1 建议判 backlog），**必须同时决定** `:84`/`:191`
与 CHANGELOG 条目的口径，否则会制造「示例指向 `-1`、正文说 `-2` 引入了 pin-per-rc」的新矛盾。三处一起动
就不是「一行文本」了，这也是它该进 backlog 的实际理由。

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `.github/workflows/compat-matrix.yml` | config (CI) | batch（matrix 扇出）+ event-driven（push/PR/dispatch） | 自身 — `:25-26` steps 级注释块 + `:18` matrix 块 | exact (self)，**hard-constrained**（②④⑤⑦⑧⑨） |
| `BUILD.md` `:201` | config（构建契约文档） | file-I/O（被 ③④⑤⑯ 读取） | 自身 — `:179-180` 矩阵格语义列 + `:175` 指针式说明 | exact (self)，**hard-constrained**（⑯） |
| `README.md`（条件） | docs（双语两半） | file-I/O | 自身 — `:50-54` 版本号方案表 + `:90-94` 启动开销表 | exact (self)，**hard-constrained**（①②③⑤⑦⑨⑫⑭） |
| **NEW** `.planning/phases/06-gsd-1-23-0/06-SUMMARY.md` | docs（记账 + 证据索引） | static content | `04-01-SUMMARY.md:122-137`（`## Task Commits` / `## Files Created/Modified`）+ `05-02-SUMMARY.md:1-40` frontmatter | role-match |
| **NEW** `.planning/phases/06-gsd-1-23-0/06-VERIFICATION.md` | docs（逐条 ID 判定） | static content | `05-VERIFICATION.md:1-45` frontmatter + `:330` Requirements Coverage | role-match |
| `.planning/phases/06-gsd-1-23-0/06-VALIDATION.md`（已存在，回填） | test（per-task 验证映射） | static content | 自身 `:44-48` | exact (self) |

---

## Pattern Assignments

### 1. `.github/workflows/compat-matrix.yml`（config / batch）

**Analog:** 自身。要抄的不是「YAML 怎么排」，而是**本文件已有的两种注释形态**——注释块在 steps 级放在
`- ` 列表项**之上**（`:25-26`），在 bash 块内放在缩进里（`:40-41` / `:49-51` / `:53-55`）。D-07 要的是
矩阵轴语义，所以正确形态是**第三种**：`matrix:` 之上的 mapping 级注释块。

**现有注释形态（唯一 steps 级先例，`compat-matrix.yml:25-26`）：**

```yaml
    steps:
      # steps 级条件门（job 级 if: 无 matrix context，GitHub 语义/actionlint 双确认）：
      # 空 inputs（push/PR 默认）→ 恒真全跑；手动 override 时定向跑匹配格，其余格跳过。
      - if: ${{ (!inputs.dsh || inputs.dsh == matrix.dsh) && (!inputs.gsd || inputs.gsd == matrix.gsd) }}
        uses: actions/checkout@v7
```

**要改的位置（`compat-matrix.yml:16-23`，实测缩进：`strategy:` 4 空格、`matrix:` 6 空格、`include:` 8 空格、格行 10 空格）：**

```yaml
    strategy:
      fail-fast: false
      matrix:
        include:
          - { dsh: "0.2.2-rc.5", gsd: "1.23.0", expect: install-ok }
          - { dsh: "0.2.2-rc.5", gsd: "1.20.1", expect: install-ok }
          - { dsh: "0.2.1-rc.5", gsd: "1.23.0", expect: reject }
          - { dsh: "0.2.1-rc.5", gsd: "1.20.1", expect: reject }
```

**安全插入点（唯二）：** `matrix:`（`:18`）之上（6 空格缩进，与 `matrix:` 对齐）；或 `- name: build + gates…`
（`:60`）之上（6 空格缩进，`:25-26` 的先例形态）。**不要**落在 `if:` 与 `run:` 之间（F-04 的四对缝隙）。

**建议文本（已按 F-03 的字面禁令自检；缩进 6 空格）：**

```yaml
      # 矩阵轴语义（D-07）：gsd 轴第二格是「构建管线回归档」——证明上一版引擎仍能走通
      # build.mjs 与 gates A/B/C（回滚能力），不是支持声明：README 不得据此声称支持
      # 1.20.1 引擎。旁证：该格产物版本串是当前发布版本串而引擎是上一版，本就不可能是
      # 发布物；本地缓存只存当前引擎的 tgz，故该格在 CI 必然走在线取件档。
      matrix:
```

**本次已做的守卫模拟（把这 4 行插入 `:18` 之上，用 9 条断言的判定逻辑复算，65 → 69 行）：**

| 断言 | 模拟结果 |
|---|---|
| ⑦ 每条 `run:` 上一行是四词 `if:` | ✅ 4/4 |
| ⑧(1) `GATE_RE` 整行锚定 + `gateish` 恰 1 | ✅ 1 |
| ⑧(2) 非注释行 `matrix.expect` 恰 2 | ✅ 2 |
| ⑧(3) `exit 2` 恰 1 | ✅ 1 |
| ② 格行恰 4（= `pins.matrix.dsh × gsd`） | ✅ 4 |
| ④ 三个 `scripts/*` 字面零出现（raw includes） | ✅ clean |
| ⑨ `add "file:$PWD"` 在 / `add "$PWD"` 零出现 / row-probe 调用恰 1 | ✅ |
| ⑮ 含 `node --test` 的 `run:` 行恰 1 | ✅ 1 |

**Do not touch:** 格行（②：集合必须双向等于 `pins.matrix` 笛卡尔积）、四条门行（⑧(1)(4) 逐字锚定，`||` / `!=` /
`&&` / brace 形全部被拒）、`:62` 的 `GSD_VERSION=${{ matrix.gsd }} node build.mjs`（⑨ 的门内判定基准）、
`:65` 的 `--test-concurrency=1`（⑮ 计数恰 3 的一部分）。**不要新增 `run:` 步**（⑦ 要求新 `run:` 上方要有
合成的四词 `if:`，⑮(c) 要求 `node --test` 的 `run:` 行恰 1）。

---

### 2. `BUILD.md` `:201`（config / 构建契约文档）

**Analog:** 自身，两处：`:179-180` 的「矩阵格 Matrix cells」列（已在用散文解释 `expect` 的语义：`（2 个 GSD
版本）` / `（负向格；前一行桥接包与本行不同号，行锁定 = 每行独立版本）`），以及 `:175` 的「**指针式说明**」
（明确的仓内纪律：逐字值真源在 `pins.json`，文档只陈述语义，**不硬抄第二份**）。

**当前行（`BUILD.md:201`，逐字）：**

```markdown
- **matrix 轴语义**：dsh 轴 = 当前行（0.2.2-rc.1）+ 前一行（0.2.1-rc.5，负向格）；gsd 轴 = `1.20.1` / `1.19.0`（[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md) 双行 canonical，02-02 起）。CI 首绿时点归 Phase 3（workflow 本地 actionlint 0 findings 已备，push 后激活）。
```

三项全旧：dsh 轴当前行是 `0.2.2-rc.5`（`pins.json:6`），gsd 轴是 `1.23.0` / `1.20.1`（`pins.json:31-34`）。
这也是全仓**唯一**一处讲矩阵轴语义的句子（`grep -n "矩阵" BUILD.md` 只有另两处命中：`:167` 的三层真源叙述、
`:177` 的表头 `矩阵格 Matrix cells`；而 `:201` 用的是英文 `matrix 轴语义`）。

**建议改写（已跑过 ⑯ 的两条正则：`预期 N` 命中仍为 1、自配对仍为 1；`dsh-gsd@` 捕获面不变）：**

```markdown
- **matrix 轴语义**：dsh 轴 = 当前行（`0.2.2-rc.5`）+ 前一行（`0.2.1-rc.5`，负向格）；gsd 轴 = 当前引擎 `1.23.0` + 上一版引擎 `1.20.1`（逐字轴值真源是 [build/assets/pins.json](./build/assets/pins.json) 的 `matrix`，本节只陈述语义）。**gsd 轴第二格 `1.20.1` 是构建管线回归档（build-pipeline regression tier）**——它证明上一版引擎仍能走通 `build.mjs` 与 gates A/B/C（回滚能力），**不是支持声明**：README 不得据此声称支持 1.20.1 引擎（该格产物版本串是当前发布版本串、引擎却是 1.20.1，本就不可能是发布物；`.build-cache/` 只存当前引擎的 tgz，故该格在 CI 必然走在线取件档）。
```

两点设计说明（给 planner 的取舍依据）：

1. **「回归档」+「不是支持声明」两句必须在同一行**（D-07 原文要求「在 `BUILD.md` 的矩阵轴说明处写明『回归档』用途」；
   `06-VALIDATION.md:66` 的人工复核项就是查这两句是否都在）。
2. **值用「当前引擎 / 上一版引擎」+ 指针句，而不是再抄一张表**——抄值就是 `:201` 之所以烂了三项的原因
   （`:175` 的「指针式说明」是本仓对这个坑的既有答案）。

**守卫面（`BUILD.md` 只被 4 条断言读）：**

| 断言 | 站点 | 断言什么 | 本次改动的风险 |
|---|---|---|---|
| ⑯(a) | `docs-consistency.test.mjs:505-523` | `预期\s+(\d+)` 恰 1；`(\d+)/(\d+)` 自配对恰 1 | **不得**写「预期 59」「72/72」「76/76」；`A/B/C` 安全 |
| ⑯(b) | `:530-549` | `tests/*.test.mjs` 顶层注册行 = 58 | 本 phase **不加测试**（F-06）即不触发 |
| ③ | `:62-73` | 每个 `dsh-gsd@` 示例可 `parseVersion` | 改写文本里不写 `dsh-gsd@` 即可（改写候选里没有） |
| ④⑤ | `:75-104` | 旧编码 `0.1.0-gsd1.20.1` 零出现；无 `dsh-gsd@latest` | 无关 |

**Do not touch（D-04 边界内、但会牵动其它判据）：** `:16`（⑯ 的两处计数载体）、`:99`（`1/2`，虽不计入自配对
但别改成 `2/2`）、`:195-196`（升级/回滚示例**语义倒置**，属 backlog）、`:142-147`（§⑦ 表里写「1.23.0 canonical」
实为 1.20.1 的值，属 backlog）、`:160`（`1.20.1 快照形态：status: degraded`，属 backlog）、`:179`（`>=0.2.2-rc.1 <0.3.0-0`
与 `pins.json:8` 的精确 `0.2.2-rc.5` 不符，属 backlog）、`:23`/`:137`/`:140`（仍在采 `1.20.1` 的 `npm view` 示例，属 backlog）。

---

### 3. `README.md`（conditional / docs）

**状态：条件性。** D-05 的「替代做法」允许在 README 兼容表补「插件版本 → 需要的 DSH 精确版本」对照
（「若 planner 判定超范围则记 backlog」）。RESEARCH §Open Questions 1 对**回滚示例**给的是 backlog。
所以本节给三档选项 + 每档的守卫代价，由 planner 决定，**不是本 phase 的判据**。

**Analog:** 自身。`README.md:50-54` 的版本号方案表是「zh 表 + 同构 en 表」的既有形态（列：字段/含义/示例/EN）；
`:90-94` 的启动开销表是「**加粗实测值**」列的既有形态。双语两半的硬切点：`docs-consistency.test.mjs:34-37`
用**第二个 `# dsh-gsd`** 切分 `readmeZh` / `readmeEn` ⇒ 任何新章节都必须**在两半里各出现一次**。

**选项 A（D-05 替代做法，追加式）**——在 zh 表 `:54` 之后、en 表 `:161` 之后各追加一张 4 行小表：

```markdown
| 插件版本 | 需要的 DSH 精确版本 |
| --- | --- |
| `1.23.0-1.dsh022` | `0.2.2-rc.5` |
| `1.20.1-1.dsh022` | `0.2.2-rc.5` |
```

本次已做模拟（两半各插 5 行，共 +10 行）：①②③⑤⑦⑨⑫⑭ **8 条断言全绿**（逐条复算）。关键结论：

- 表里写**裸版本串**（不带 `dsh-gsd@`）⇒ ③ 的捕获面不变（仍 8 处、0 处不可解析）；
- ⑫ 的裸名 install 行仍 `zh=1 / en=1 / 总 2`（表格行不是那行逐字文本）；
- ⑨ 的 shields 徽章仍 2 枚、仍在首个 `# dsh-gsd` 之前。

**选项 B（修回滚示例 `:43`/`:150`）**——把 `1.20.1-2.dsh022` 换成 registry 上真实存在的 `1.20.1-1.dsh022`。
守卫代价低（③ 仍解析、⑫ 不动），**但制造 F-07 的三处口径分裂**。RESEARCH 建议 backlog；若做，必须同一次
处理 `:84`/`:191` 的散文与 `CHANGELOG.md:36` 的 `[1.20.1-2.dsh022]` 条目。

**选项 C（不动 README）**——`06-SUMMARY.md` 的 deferred 里记一条即可。**这是与 D-04 最一致的选择。**

**守卫面（README 被 8 条断言读，逐条对应其正则）：**

| 断言 | 站点 | 断言什么 | 新增章节/表格的风险 |
|---|---|---|---|
| ① | `:45-49` | `Node ≥ 24` 在 zh 与 en 各至少一次 | 别动「环境要求 / Requirements」段 |
| ② | `:51-60` | `pins.lines.022.dshRange`（=`0.2.2-rc.5`）在 zh、en 各出现，全文 ≥2 次 | 写宿主版本串时**必须逐字**是 `0.2.2-rc.5`（多写反而安全） |
| ③ | `:62-73` | 每个 `dsh-gsd@` 示例 `parseVersion` 非 null | 见 F-05：`dsh-gsd@1.23.0` ⇒ `null` ⇒ 红 |
| ⑤ | `:90-104` | `dsh-gsd@` 后必须数字开头；无 `dsh-gsd@latest` | 别写 `dsh-gsd@^1.23.0` / `@~` / `@*` |
| ⑦ | `:115-118` | `allow-version` 在 zh、en 各有 | 别动「环境要求」的 blockquote |
| ⑨ | `:135-177` | shields 徽章**恰 2 枚**且都在首个 `# dsh-gsd` 之前；一枚链 `./LICENSE` 且含 `MIT`；另一枚含 `DSH`；`THIRD-PARTY-NOTICES.md` 与 `MIT` 在两半各有 | **加第三枚徽章即红**；把徽章移到 H1 之后即红 |
| ⑫ | `:272-313` | 逐字等于 `dsh plugin --profile web add dsh-gsd` 的整行：全文 2、zh 1、en 1、byte 相等 | 别复制那一行到新章节（尤其别在新表里放「裸名安装」示例） |
| ⑭ | `:362-366` | `docs/MIGRATION.md` 入口在 zh、en 各有 | 别动两半开头/结尾的入口 blockquote |

**Do not touch:** 徽章区（`:3-4`）、两半的 `# dsh-gsd` 标题（切分锚点）、裸名 install 行（`:28` / `:135`）、
`docs/MIGRATION.md` 入口（`:11` / `:118`）。

---

### 4. `06-SUMMARY.md`（NEW / docs 记账 + 证据索引）

**Analog（frontmatter）：** `05-02-SUMMARY.md:1-40`。既有形态是 YAML frontmatter 承担结构化记账
（`phase` / `plan` / `subsystem` / `tags` / `requires` / `provides` / `affects` / `actuals` / `commits` /
`tech-stack`），正文承担叙述。

**Analog（正文的提交清单）：** `04-01-SUMMARY.md:122-127` 的 `## Task Commits` 是仓内唯一成形的提交清单形态：

```markdown
## Task Commits

Each task was committed atomically:

1. **Task 1: 端到端迁移 tracer + 据实测成文 §①** - `ad9bc6e` (docs)
2. **Task 2: README 双语各一行迁移入口** - `a210d65` (docs)

**Plan metadata:** 与本次 SUMMARY 同提交（`docs(04-01): complete 迁移 runbook 与实测 plan`，含 STATE/ROADMAP/REQUIREMENTS）
```

同文件 `:133-137` 的 `## Files Created/Modified` 用「路径（新/改 N 行）— 一句话作用」的三段式，可照抄成
「本 phase 改了什么、各几行」。

**D-08 的「既有改动（未认领）」一节：无同 genre analog**（`grep -rln "既有改动\|未认领" .planning/milestones/`
零命中）。建议形态 = `## Task Commits` 的编号清单，配一段边界声明（「只验证，不认领」）。**清单内容本次已用
`git log` 核实**（如实抄，不要引述别人 SUMMARY 里的转述）：

```
7e9955e 2026-11-27 fix(plugin): cordis effect contract — never yield a Promise        ← D-08 点名的「effect 契约」
c3e3b93 2026-11-27 fix(plugin): isolate the tool import from the skills row           ← D-08 点名的「import 隔离」
1311d51 2026-11-27 fix(ci): row-probe step must install with file: (bare dir→link:)   ← D-08 点名的「CI file: 修复」
fde93c6 2026-11-27 feat(gsd): bump engine to 1.23.0 (1.23.0-1.dsh022)                 ← 承载「fakehome 清理 + post-staging
                                                                                        gate」与「build-smoke 版本源改读 pins」
```

`fde93c6` 的三项归属本次用 `git show fde93c6 -- build.mjs tests/build-smoke.test.mjs` 逐条确认：
`const GSD_VERSION = env('GSD_VERSION') || '1.23.0'`、`// ④′ post-staging gate`（`staged !== GSD_VERSION` ⇒ exit 2）、
`fakehome 是上一次构建的持久状态` 的 `rm -rf`，以及 `tests/build-smoke.test.mjs:27` 的
`JSON.parse(readFileSync(join(ROOT,'build','assets','pins.json'),'utf8')).matrix.gsd[0]`（带 `:24-26` 的成因注释）。
⇒ D-08 的五项里有 **4 项落在 5 个 commit 上**（`fde93c6` 一个 commit 承载 3 项），清单必须写清这层聚合关系，
否则读者会以为有 5 个独立提交。

**其它必须出现的段落（来自 D-01/D-02/D-04/D-08，非格式要求而是判据要求）：**

- 三档取件证据表：每档一行，列为 **档位 / tgz 绝对路径 / SHA-512 / SHA-1 / exit code / 该档专属 stdout 行**
  （`06-CONTEXT.md:139` + `PROJECT.md:66` 的「exit code 不作判据」）。
- 一句显式说明：`③ GSD_PACKAGE_DIR` 按 D-02 只做代码路径审阅（`build.mjs:286-293`），**不计作缺口**
  （`06-RESEARCH.md` §Open Questions 4；`06-VALIDATION.md:55` 已把这条列成待确认项）。
- `## Deferred / backlog`：至少含 `BUILD.md` 的 7 处陈旧行（§2 的 Do-not-touch 清单）、README 回滚死链（F-07）、
  D-07 无守卫（F-06）、`dsh(\d{3})` 线号宽度缺陷（`06-CONTEXT.md:153`）。

---

### 5. `06-VERIFICATION.md`（NEW / docs 逐条 ID 判定）

**Analog:** `05-VERIFICATION.md:1-45`（frontmatter + 判定叙述）。frontmatter 键沿用：
`phase` / `verified` / `status` / `score`（形如 `44/44 must-haves verified`）/ `covered_files` / `covered_digest` /
`behavior_unverified` / `overrides_applied` / `re_verification` / `residuals`。

**正文骨架（同文件既有小节，`:169-430`）：** `## Goal Achievement` → `### ROADMAP Success Criteria`（本 phase 是
`ROADMAP.md` Phase 6 的 4 条）→ `### Required Artifacts` → `## Requirements Coverage`（`:330`，逐条
`BASE-01` / `BASE-02` 的 a–g 子项）→ `## Residual / Accepted Deviations` → `## Verification Method & Limits`（`:403`，
必写「本趟实跑 vs 只来自记录」）。

**关键约束（D-03）：** 本文件由**不看执行叙述**的干净 verifier 写；因此它的输入只能是「树 + 命令证据文件」。
⇒ `06-SUMMARY.md` 里每条证据行都要自带命令原文与输出要点，**不能写「详见执行日志」**（verifier 不该去翻会话）。

**已知需要显式承保的 4 条「看起来像缺口但不是」**（D-02 / D-04 的口径，`06-RESEARCH.md` §Wave 0 Gaps）：

| 项 | 为什么不是缺口 | 引用 |
|---|---|---|
| ③ `GSD_PACKAGE_DIR` 无证据 | 不在 BASE-01 原文；D-02 只要求代码审阅 | `build.mjs:286-293` |
| `①`/`④` 档无自动化用例 | 本仓对该判据的既定承保方式就是「一次性命令 + 证据文件」；加用例会连带 ⑯ | `docs-consistency.test.mjs:505-550` |
| NOTICES ↔ registry 无自动化 | 需网络；离线侧已被「build 期 tarball ↔ NOTICES 双哈希」部分替代 | `build.mjs:241-261` |
| D-07 注释无守卫 | 语义正确性无法由断言表达 | `06-VALIDATION.md:66`（Manual-Only） |

---

### 6. `06-VALIDATION.md`（已存在 / 回填 per-task 映射）

**Analog:** 自身 `:44-48` 的 `## Per-Task Verification Map`（列已定：
`Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status`，
首行样例 `06-01-01 / 01 / 1 / BASE-01 / — / N/A（只读审计，无输入面）/ gate / node build/lib/check-pins.mjs --offline / ✅ / ⬜`）。

**回填节奏（`:31-36` Sampling Rate 已给）：** 每个 task commit 跑 quick（`check-pins --offline` + 两个静态套件）；
每个 wave 跑 full（`node --test --test-concurrency=1 tests/*.test.mjs`，58 条）。

**注意（会咬人）：** 本文件的 `:26` 已写「58 个注册测试」、`:35` 写「本地 50 pass / 8 skip」——这些是**散文**，
不受 ⑯ 约束（⑯ 只扫 `BUILD.md`）。但若执行期改了套件规模，`BUILD.md:16` 与这里会**一起**过时，⑯ 只守前者。

---

## Shared Patterns

### S-1 — 「静态守卫是唯一真值」：改文本前先读断言，改完先跑 2 个套件

**Source:** `tests/docs-consistency.test.mjs:505-550`（⑯）、`tests/compat-matrix.test.mjs:119-201`（⑦⑧）、
`06-RESEARCH.md:278-287`（Pattern 2）
**Apply to:** §1 §2（§3 若做）

```bash
node --test tests/docs-consistency.test.mjs tests/compat-matrix.test.mjs
# 期望 25 tests / 25 pass / 0 fail（16 + 9）
```

本仓的文档不是「写给人看的散文」，而是**被正则锚定的产物**：`BUILD.md` 有两处硬计数（F-02），workflow 有
「门行必须紧贴 `run:` 上一行」的结构锚定（F-04）。顺序必须是「读断言 → 改 → 跑 25 条 → 再跑全量」。

### S-2 — 「一条断言 = 一句修复指令」的文案纪律（写新断言时才用得到）

**Source:** `compat-matrix.test.mjs:133`（`` `run step at line ${i + 1} is not gated by …` ``）、
`docs-consistency.test.mjs:511-512`（`` `…多处匹配会让「哪个才是套件计数」变成猜测…` ``）
**Apply to:** 仅当 planner 决定给 D-07 加守卫（F-06 建议**不加**）

house style 是 `assert.<x>(actual, expected, '<哪里错了> ⇒ <会坏什么>')`，实际值必须内插。本 phase 若不加守卫，
则这条只用于 `06-SUMMARY.md` 里引用守卫时保持口径一致。

### S-3 — 「exit code 不作判据」：证据行必须带档名 + 双哈希 + 关键输出行

**Source:** `.planning/PROJECT.md:66`（`plugin add` / `--dump-config` 在被静默跳过时同样 exit 0）；
`06-CONTEXT.md:139`（`BASE-01` 的证据形态）
**Apply to:** §4 §5 的全部三档证据

```text
档位        ① GSD_TARBALL
tgz 路径    /…/.build-cache/opengsd-gsd-core-1.23.0.tgz
SHA-512     OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g==
SHA-1       f86a165df902c5c5972d74cf1dabaf32d6e492dd
exit code   0
关键输出    build: GSD_TARBALL integrity verified against THIRD-PARTY-NOTICES.md (sha512 + sha1)
            build: fetched @opengsd/gsd-core@1.23.0, copied 76 trees, … (72 total)
            gates: all passed (A/B/C)
```

①② 两档的 stdout 标记行**不同**（`GSD_TARBALL integrity verified` vs `.build-cache integrity verified`）⇒
两档不能互相顶替；④ 档没有完整性门，双哈希是它唯一能证明「取到的是 canonical 字节」的手段
（本机 `npm config get registry` 是镜像，`build.mjs:297` 的 `npm pack` 不传 `--registry`）。

### S-4 — 「单点真值 + 指针式说明」：文档不抄第二份 pin

**Source:** `BUILD.md:175`（「**指针式说明**：三件桥接 pin 与 peer 范围的逐字值真源在 `build/assets/pins.json` 的
`lines.<line>.bridge/.peer`，本表只陈述语义，不硬抄第二份」）；同文件 `:167` 的三层真源叙述
（机器真源 `pins.json` → 执行真值 `package.json` → 对照器 `check-pins.mjs`）
**Apply to:** §2 的改写句、§3 若加兼容表

`BUILD.md:201` 之所以烂了三项，正是因为它抄了值。改写时保留「一句话语义 + 一个指针」，值只在必要处出现
（并标「当前引擎 / 上一版引擎」而不是裸数字表）。同理，`README` 兼容表若要写「插件版本 → DSH 精确版本」，
它天然是一份**第二副本**——这正是 D-05 把它列为「替代做法」而非首选的原因。

### S-5 — 「Tracked-source gate」：analog 只能是 tracked 源

**Source:** `gsd-pattern-mapper.md:119-128`（#3645）；本仓对应物：`.gitignore:5-9`
**Apply to:** 本文件的每一个路径

```bash
git ls-files -- BUILD.md .github/workflows/compat-matrix.yml README.md \
  tests/docs-consistency.test.mjs tests/compat-matrix.test.mjs build/lib/check-pins.mjs
# 全部非空 ⇒ tracked
```

`skills/` `gsd-core/` `hooks/` `config/` `scripts/` 是**构建产物**（`build.mjs` 每次 `rm -rf` 重建），
改它们等于改下一次构建的输出来源——`git status` 看不见，且会被下次构建覆盖。本 phase 一次都不碰。

### S-6 — 「一次只改一处，且改完立刻验证形状」

**Source:** `06-RESEARCH.md:466-492`（波 2 的推荐顺序：先文档后构建）
**Apply to:** §1 → §2 →（§3）→ 三档构建 → 全量套件 → 重装 + row-probe

顺序有硬理由：文档改动的验证是**秒级静态套件**（S-1），而三档构建与 `npm test` 会**原地重建产物树**
（`tests/build-smoke.test.mjs:65`）。先做静态节点 = 在最便宜的地方暴露「撞守卫」；把构建放最后，审计/取证
期间树不被改写。

---

## No Analog Found

| File / 内容 | Role | Data Flow | Reason / what to use instead |
|---|---|---|---|
| `06-SUMMARY.md` 的「既有改动（未认领）」一节 | docs | static content | 仓内 SUMMARY genre 里没有「列出别人提交但不认领」的先例（`grep -rln "既有改动\|未认领"` 零命中）。用 `04-01-SUMMARY.md:122-127` 的编号清单形态 + 一句边界声明，内容取 D-08 原文与本次核实过的 `git log`（§4）。 |
| 三档取件的「证据行」形态（档名/路径/双哈希/exit/关键输出行） | docs | static content | 无既有证据册覆盖过「构建取件档」——`04-DRILL-EVIDENCE.md` 是迁移演练、`05-UAT-EVIDENCE.md` 是会话级 UAT。形态由 `06-CONTEXT.md:139` + `06-RESEARCH.md:494-507` 规定，**照它写，不要自创表列**。 |
| D-07「回归档」语义的机器守卫 | test | static | 结构性不存在（F-06）。语义正确性归 `06-VALIDATION.md:66` 的 Manual-Only 项；本 phase 不加断言。 |
| ④ 在线档的自动化用例 | test | subprocess + network | 结构性不可能（要临时移走 `.build-cache` 的唯一副本 + 联网，且会与 `build-smoke` 的 `canBuild` 探测互斥）。按 D-02 走一次性命令 + 证据文件。 |

---

## 本 phase 明确不动（D-04 边界，写进 `06-SUMMARY.md` 的 deferred）

| 文件 | 为什么不改 | 依据 |
|---|---|---|
| `tests/*.test.mjs` | 加 D-07 守卫要连带 `BUILD.md:16` 两处计数 + CHANGELOG 措辞；BASE-01/02 原文不含「文档守卫覆盖率」 | `06-RESEARCH.md` §Open Questions 3 |
| `build/assets/pins.json` | 已对齐（`version 1.23.0-1.dsh022`、`dshRc 0.2.2-rc.5`、`matrix.gsd [1.23.0, 1.20.1]`）；改它会让 `build-smoke` 原地重建回别的引擎 | `pins.json:3` / `:26-35`；Pitfall 9 |
| `package.json` | `version` 已是 `1.23.0-1.dsh022`（D-06 定案 rev=1） | `06-CONTEXT.md:60` |
| `THIRD-PARTY-NOTICES.md` | 1.23.0 行已与 registry 逐字节一致；且改列序会静默错位 `checkTarballIntegrity` | `build.mjs:250-252`；Pitfall 7 |
| `CHANGELOG.md` | 首条目已 == `package.json.version`（⑧） | `docs-consistency.test.mjs:123-133` |
| `README.md` 回滚示例 `:43`/`:150` | 三处联动（F-07）+ 事实准确性不属 BASE-02 的「版本对齐」 | `06-RESEARCH.md` §Open Questions 1 |
| `BUILD.md` 的 7 处陈旧行 | 与 BASE-01/02 判据无因果（RESEARCH §Deprecated / outdated 逐条点名） | `06-CONTEXT.md:50`（D-04） |
| `.planning/STATE.md` 的矛盾 frontmatter | 状态文件自相矛盾属 D-04 明列的「不在 Phase 6 动手」 | `06-CONTEXT.md:50` / `:143` |

---

## Metadata

**Analog search scope:** 仓根（`BUILD.md` / `README.md` / `CHANGELOG.md` / `package.json` / `build.mjs`）、
`.github/workflows/`、`tests/`、`build/lib/`、`build/assets/`、`.planning/milestones/v1.0-phases/{04,05}-*/`
**Files scanned:** 14（全部经 `git ls-files` tracked 验证）：

```
.github/workflows/compat-matrix.yml · BUILD.md · README.md · CHANGELOG.md · package.json
tests/compat-matrix.test.mjs · tests/docs-consistency.test.mjs · tests/build-smoke.test.mjs
build/lib/check-pins.mjs · build/assets/pins.json
.planning/milestones/v1.0-phases/04-migration-coexistence/04-01-SUMMARY.md
.planning/milestones/v1.0-phases/04-migration-coexistence/04-DRILL-EVIDENCE.md
.planning/milestones/v1.0-phases/05-uat-1-0/05-02-SUMMARY.md
.planning/milestones/v1.0-phases/05-uat-1-0/05-VERIFICATION.md
```

**Pattern extraction date:** 2026-11-27
**Base commit:** `8ab9e01`（`git status --porcelain` 空；`06-VALIDATION.md` 已在树内）
**Safety:** 只读。未跑 `node build.mjs`、未跑 `npm test`、未改任何源文件；§1/§2/§3 的候选文本全部在
`node -e` 里**内存模拟**（把守卫的正则与 `includes` 复算一遍）验证，未落盘到目标文件。三处守卫模拟的实测结果
分别记在 §1（8 条断言全绿）、§2（⑯ 双计数不变）、§3（8 条 README 断言全绿）。