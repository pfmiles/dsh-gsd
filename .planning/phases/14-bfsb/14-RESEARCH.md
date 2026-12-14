# Phase 14: 版本串简化 - Research

**Researched:** 2026-12-14
**Domain:** 版本串文法与判定策略（模块内重构 + 文档面字样 + 指南更新）；零外部依赖
**Confidence:** HIGH（全部事实为本仓源码 Read 现场核实；无外部网络面）

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- 新形态 `<gsd-ver>-<rev>`（rev 保留为 bug 修订位）：`<gsd-ver>-1` 判定为新方案合法形态 — **Reversibility:** one-way（发布后的版本号是公共契约；本 phase 只落 REPO 文法与字样，不发布）。
- 旧形态 `<gsd-ver>-<rev>.dsh<line>` 按「历史白名单 + 回归样本」收紧判定（CHANGELOG 历史 + version.test 现有回归样本），不被完全删除 — **Reversibility:** costly（解析器兼容历史版本是插件升级路径的真实约束）。
- 历史版本号 `1.x.y-*.dsh022` 在历史记录（如 CHANGELOG 历史条目）中原样保留、不改写 — **Reversibility:** one-way（历史发布事实不可改写）。
- `pins.lines` 键保留为纯代号（内部工程键，与宿主版本无机械关系），值结构（三钉/`dshRange`/bridge/peer）原样不动；仅新增顶层「当前内部行」指示字段 — **Reversibility:** costly（check-pins 与 compat 矩阵回溯的对照语义必须以不漂移方式迁移）。
- `check-pins` 的（g）`engines.dsh` === `dshRange`、（h）`"*"` 回缩断言、三钉等值、WR-06 矩阵回溯**全部原样保留**——仅行定位改由顶层指示字段 — **Reversibility:** costly（安装兼容面 fail-closed 断言，弱化即回归）。
- `engines.dsh` 恒 `"*"` 最大容忍度不变 — **Reversibility:** one-way（安装成功率优先的用户既定裁定）。
- VER-03 范围精确：README 版本声明节、CHANGELOG 头部版本方案段、BUILD.md §⑨、PROJECT 状态句/技术上下文、发布清单模板（`docs/`）。范围外不扩散。
- VER-04 顺序（用户裁定）：**实现完成后**（VER-01..03 落地后）更新 `docs/GSD-UPGRADE-PLAYBOOK.md`——§2 版本串条目改新文法、删除「换行旋转」清单、补入本轮新经验。

### Decided autonomously
- 顶层当前行指示字段 = `currentLine`（string，值 == 某个 `lines` 键名，如 `"022"`）。
- 文法重写载体 = `build/lib/` 下现有版本解析/校验实现（check-pins 与 version.test 共用面），测试先行。
- 切分 = 14-01（VER-01+VER-02 实现）/ 14-02（VER-03 文档面）/ 14-03（VER-04 playbook，依赖 14-01/02）。

### Claude's Discretion
- 具体代码形态、字段校验方式、测试矩阵组织由实现者裁量，但必须满足本文件与 ROADMAP Phase 14 成功判据 1–4。

### Deferred Ideas (OUT OF SCOPE)
- 发布面（npm publish / GitHub Release / tag / 状态翻转）→ Phase 15。
- dshmarket、deprecate：不动（用户裁定）。
- 0.2.3/更多 DSH 矩阵扩展：不做（Out of Scope）。
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| VER-01 | `parseVersion`/`validateVersion` 重写支持无行号形态；`<gsd-ver>-1` 合法；旧形态按「历史白名单+回归样本」收紧；`version.test.mjs` 样例全套同步 | F-2/F-3（文法终稿 + 白名单策略）+ Code Examples |
| VER-02 | `pins.json` 顶层加当前内部行指示字段（`lines` 键纯代号、值结构原样）；(g)(h)/三钉/WR-06 原样保留；`engines.dsh` 恒 `"*"` | F-4（currentLine + resolveLine 设计 + 负向态枚举） |
| VER-03 | README/CHANGELOG/BUILD §⑨/PROJECT/发布清单模板改新方案口径；历史不被改写 | F-6（逐文件锚点清点表） |
| VER-04 | 实现完成后更新 playbook：§2 新文法、删「换行旋转」清单、补本轮新经验 | F-7（逐节改写面） |
</phase_requirements>

## Summary

Phase 14 把对外版本串文法从 `<gsd-ver>-<rev>.dsh<line>` 收窄为新方案 `<gsd-ver>-<rev>`，并把 pins 内部行与版本串机械解耦。现状（Phase 13 传承）是**最小文法共生门面**：`check-pins.mjs` 内 `parseVersion` 仍硬等旧形态（[VERIFIED: build/lib/check-pins.mjs:28-33]，正则 `/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)-([1-9]\d*)\.dsh(\d{3})$/`）、`parseDeclaredVersion` 是双形态临时门面（:38-45）、`validateVersion` 只走旧形态路径（:50-56）、(d) 段用 `parseDeclaredVersion`（:135）、(e) 段行解析是「新形态 line:null 走 pins.lines 唯键规则」（:149-166）、诊断标签已单点化为 `lineKey`（:153 起 8 处插值）。13-03 落地的 = 门面共生；本 phase 落地的 = 文法终稿：单解析器双形态、新形态走轴判定、旧形态走历史白名单、pins 顶层 `currentLine` 显式行定位、唯键规则退役。

测试面基线：[VERIFIED 本会话现场] `node --test tests/version.test.mjs` → 3 tests / 3 pass；`node build/lib/check-pins.mjs --offline` → exit 0 + `pins: all consistent (line dsh022)`；全仓 `validateVersion(` 生产消费方仅 `build/lib/check-pins.mjs` 自导出与 `tests/version.test.mjs`（`scripts/gen-capability-registry.cjs` 的 `validateVersionEnvelope` 是无关符号）；`parseDeclaredVersion` 消费方恰 {build/lib/check-pins.mjs, tests/version.test.mjs, tests/docs-consistency.test.mjs}。

**Primary recommendation:** 14-01 以「tracer 先行」把单解析器双形态文法 + (d) 回正规 + version.test 全套同步一次贯通（check-pins --offline exit 0 全程可证），随后展开 currentLine/负向 fixture/白名单机器门；test() 注册数变化按「预测 → 实测 → BUILD.md:16 回填」纪律同波旋转；14-02 逐文件字样旋转 + 守卫断言面同波；14-03 依赖前两 plan 收官后改 playbook。

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| 版本串文法（parseVersion/validateVersion） | 本仓 build 工具层（build/lib/check-pins.mjs 纯导出函数） | tests（version.test 消费导出、不复制正则） | 解析真值唯一实现点（02-PATTERNS key_link 先例）；宿主 semver 是发布面事实（Phase 15），本层只管 REPO 判定 |
| pins 真源与行定位（currentLine/resolveLine） | 配置真源层（build/assets/pins.json）+ check-pins 对照器 | compat-matrix.test 派生守卫只读消费 | 单一真源 + fail-closed 对照器；矩阵回溯参照 currentLine 或以原键直取（语义等价） |
| 文档面字样（README/CHANGELOG/BUILD/PROJECT/docs） | 文档层（tracked 文件行级旋转） | docs-consistency / build-docs-rotation 锚网承保 | 版本字样只有「方案形态句」与「历史记录」两类；守卫锚随同波旋转 |
| 升级 playbook | 文档层（docs/GSD-UPGRADE-PLAYBOOK.md，实现后更新） | VER-04 专属 wave | 指南滞后于实现是用户锁定顺序 |

## Standard Stack

零新依赖（本 phase 纯模块内重构 + 文档）。Core 即现有件：

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| node:test（`node --test`） | Node v26.15.0 [VERIFIED 现场 `node --version`] | version.test / 全量守卫运行器 | 仓内唯一测试运行器（`npm test` = `node --test --test-concurrency=1 tests/*.test.mjs`，[VERIFIED: package.json scripts.test]） |
| node:assert/strict | 内建 | 单测断言 | 仓内 16 份 test 文件统一 |
| node:child_process spawnSync | 内建 | check-pins 真 spawn 负向 | compat-matrix ⑥ 先例 [VERIFIED: tests/compat-matrix.test.mjs:127-131] |
| bash + grep -cF 门 | 系统 | 行级 verify 门 | Phase 12/13 全部计划的 verify 口径（`[HEAD=<n> EXPECT…]` 基线注记纪律） |

**Installation:** 无（`npm install` 零执行；唯一 npm 动作 = `npm test`/`npm view` 只读，且 verify 门只用 `--offline` 静态面）。

## Research Findings

### F-1 现状盘点（executor 必须读的锚，行号以执行时现场为准）

| 位置（[VERIFIED 现场]） | 内容 | Phase 14 处置 |
| --- | --- | --- |
| build/lib/check-pins.mjs:25-33 | `parseVersion` 旧形态硬等正则 + 注释「form <gsd-ver>-<rev>.dsh<line>」 | 重写为双形态单解析器（F-2） |
| build/lib/check-pins.mjs:35-45 | `parseDeclaredVersion` 双形态门面（Plan A FLAGGED） | **删除**（导入面迁移；不留第二解析器） |
| build/lib/check-pins.mjs:47-56 | `validateVersion` 旧形态（行存在 + matrix.gsd 轴） | 分轴策略重写（F-3） |
| build/lib/check-pins.mjs:135 | (d) `const pv = parseDeclaredVersion(pkg.version)` | 切回 `parseVersion` |
| build/lib/check-pins.mjs:149-166 | (e) 新形态唯键规则（`lineKeys.length !== 1` → exit 2）+ `lineKey` 单点 | 唯键规则退役 → `currentLine` 显式解析（F-4）；`lineKey` 标签单点保持 |
| build/lib/check-pins.mjs:269 | 成功行 `pins: all consistent (line dsh${lineKey})` | 不动（lineKey=currentLine 解析键；BUILD.md:205 叙述同口径） |
| build/assets/pins.json:1-3 | 顶层 `{node, version:"1.25.0-1", lines:{…}}` 无行指示 | 新增顶层 `"currentLine": "022"` |
| tests/version.test.mjs:17,29-33 | 导入三导出；`validateVersion('1.25.0-1')===false`（过渡契约 ③） | **契约翻转**：===true；旧形态回归样本保留（F-5 全套同步） |
| tests/docs-consistency.test.mjs:30,85-105 | ③ 用 `parseDeclaredVersion` 验 README/BUILD 示例 | 消费面切 `parseVersion`（同一波，fails-when 文案更新） |
| BUILD.md:16 | 活体计数「预期 99」「99/99」 | 随新增注册旋转（F-5） |
| BUILD.md:171-210 | §⑨ 版本方案段（:173 方案句、:176-180 三字段表、:200-202 升级/回滚例、:205 退出语义、:206 refresh ⑤） | 14-02 逐点改写（F-6） |

### F-2 VER-01 文法终稿设计（单解析器）

`parseVersion(v)` 双形态（语义 = 文法，不是策略）：
- 新形态 `/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)-([1-9]\d*)$/` → `{ gsd: 'x.y.z', rev: Number, line: null }`。
- 旧形态：现 regex `/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)-([1-9]\d*)\.dsh(\d{3})$/` 逐字保留 → `{ gsd, rev, line: '022' }`。
- 其余（`1.25.0`、`1.25.0-0`、`1.25.0-01`、`1.20.1-1.dsh02`、`0.1.0-gsd1.20.1`…）→ null。
- `parseDeclaredVersion` **删除导出**；三家消费方（check-pins (d)、version.test、docs-consistency ③）同波切 `parseVersion`。[设计依据] 门面与正式解析器并存 = 两个语义漂移面（CONTEXT 红线）；旧形态 parse 必须保留（升级路径约束）。

### F-3 validateVersion 分轴策略（白名单宇宙编码）

`validateVersion(v, pins)` 纯策略函数（不碰 network/IO）：
- `p = parseVersion(v)`，null → false。
- **p.line === null（新形态）** → `pins.matrix.gsd` 数组含 `p.gsd` 即 true（轴判定；与现轴语义一致）。
- **p.line !== null（旧形态）** → 精确串 ∈ `LEGACY_RELEASES` 常量集即 true；否则 false（**不再做**「行存在 ∧ 轴含 gsd」判定——那是过渡契约语义）。
- `LEGACY_RELEASES` 常量 = `['1.20.1-1.dsh022', '1.20.1-2.dsh022', '1.23.0-1.dsh022', '1.24.0-1.dsh022']`，[VERIFIED 来源 = CHANGELOG.md `## [...]` 历史头全集：:9/:17/:29/:53/:66 五行，除 `[Unreleased]` 与新方案 `[1.25.0-1]` 外的恰 4 个旧形态头]。编码选择 = **实现侧硬编码常量**（fail-closed 易读、零 IO、纯函数可测），**测试侧机器化跨检**（version.test 新增断言：读 CHANGELOG 提取全部旧形态头，assert.deepEqual === LEGACY_RELEASES，再逐项 assert parse + validate true）——白名单宇宙因此永不静默漂移：将来 CHANGELOG 若新增旧形态头，该测试立即红并迫使同波扩常量。fail-closed 与可维护性的平衡 = 常量在实现、审计在测试。
- 语义翻转点：`validateVersion('1.25.0-1')` false → **true**（过渡契约随 VER-01 显式翻转，version.test ③ 断言改向）；`validateVersion('1.25.0-1.dsh022')`（新方案后不存在的旧形态组合）→ false（不在白名单，收紧生效）；`validateVersion('1.24.0-1.dsh022')` → true（白名单 + 仍为回归样本）；`validateVersion('1.23.0-1.dsh022')` → **true**（白名单真实发布史；不再是轴外 false——收紧 ≠ 轴判定，收紧 = 历史事实判定）；`validateVersion('1.20.1-1.dsh021')` → false（021 从未是发布头，白名单不含）。

### F-4 VER-02 currentLine + resolveLine（面最小化的行定位）

- `build/assets/pins.json` 顶层新增 `"currentLine": "022"`（值 = 某 `lines` 键名）。`lines`/`tested`/`matrix`/`version` 键面零触碰（SC2）。
- `check-pins.mjs` 新增导出纯函数 `resolveLine(pv, pins)`：旧形态 → `pv.line` 直查 `lines`；新形态 → 读 `pins.currentLine`（缺失/非 string/空白 → fail-closed error；`lines[current]` 不存在 → fail-closed error）。(e) 段用它替换唯键规则；**lineKey = resolveLine 的键**，8 处诊断插值（含 :269 成功行）零改动。
- **负向态全枚举**（fixture 面）：① multi-line pins + 新形态 + currentLine 在场 → 按 currentLine 放行（旧唯键规则会 exit 2 的态现在是合法态）；② multi-line + currentLine 缺失 → exit 2；③ currentLine 指向不存在键 → exit 2；④ 旧形态 + lines[line] 缺失 → exit 2（现语义保留）；⑤ 单行 + currentLine 在场 + 新形态 → 放行（现等价态）。
- (g) `engines.dsh === dshRange`、(h) node、(h2) dshRc、(h3) `dshRange === '*'`、(i) 键集、(i2) bridge===dshRc、(j) peer、(k) registry 采样、WR-06 `matrixTraceability`：**逐字节不动**（SC2 红线；plans 的 verify 门用「与 HEAD 一致」守卫——即以 HEAD 的该段哈希/字面为基线断言零 diff）。

### F-5 测试矩阵与注册数旋转纪律（张力 ③ 落点）

- `tests/version.test.mjs` 复构（3 注册 → 6 注册，+3）：① 新形态解析正样本（`1.25.0-1/1.25.0-2` → `{gsd,rev,line:null}`）；② 旧形态解析回归（原 4 正样本逐字保留）；③ 非法判 null（原 12 样本 + 新形态病态 5 条：`1.25.0`/`1.25.0-0`/`1.25.0-01`/`1.25.0-x`/`01.2.3-1`）；④ validateVersion 分轴真值（翻转断言 + 白名单正负）；⑤ 白名单宇宙机器门（CHANGELOG 头 == LEGACY_RELEASES）；⑥ resolveLine 负向矩阵（F-4 ⑤ 态，纯函数 + doctored pins，零 IO）。
- **注册旋转顺序（硬纪律）**：预测（99 + 3 = **102**）→ 同波旋转 BUILD.md:16「预期 99→预期 102」「99/99→102/102」与 `tests/build-docs-rotation.test.mjs` ⑤「预期 99」令牌 + ⑥ docs-consistency ⑯（自实算，自动回归）→ 全量 `npm test` 实测注册数 → 按实测回填 BUILD.md:16 最终数（若与预测不同，同波再转 ⑤ 令牌）。BUILD.md:16 的叙述性历史注记（validate 10/12 条、Phase 11 10 条）追加「Phase 14 版本串复构 +3 条注册」句。
- 既有守卫消费面（张力 ② 落点）：`compat-matrix.test.mjs` ② 直取 `pins.lines['022']`（[VERIFIED :60]）与 `pins.tested`——**不迁移**（`022` 仍是当前键，VER-02 语义零变，迁移改写反而触碰 SC2 的「映射语义不漂移」面）；`version.test`（仅此一处消费 validateVersion）随本 phase 翻转；docs-consistency ㉒㉓/⑳ 等 pins 派生 token 与版本串无关、零触碰。

### F-6 VER-03 文档面锚点清点（逐文件，旧→新）

| 文件:行（锚，现态） | 旧字样/内容 | 新口径 |
| --- | --- | --- |
| README.md:76（zh 钉版细节） | `版本号形态为 <gsd-ver>-<rev>.dsh<line>（…dsh<line> = 适配的 DSH 发布行标签）` | `版本号形态为 <gsd-ver>-<rev>（rev = bug 修订位；gsd-ver = 打包的 GSD 引擎版本）；自 1.25.0-1 起版本串不再携带行<line> 标签`（行与版本解耦口径；不引入任何具体版本字面——README 无版本串不变式守恒） |
| README.md:183（en 镜像） | `Versions look like <gsd-ver>-<rev>.dsh<line> (…)` | 对称英译 |
| CHANGELOG.md:4-5（头部版本方案段 + 发布约定 tag 例句） | `版本方案为 <gsd-ver>-<rev>.dsh<line>`（:4）+ tag 例句 `1.20.1-1.dsh022`（:5） | `版本方案为 <gsd-ver>-<rev>（自 1.25.0-1 起；更早版本为 <gsd-ver>-<rev>.dsh<line>，历史条目原样保留）`；tag 例句改 `1.25.0-1`；`:6 ## [Unreleased]` 起全部历史条目**零字节改动**——`## [...]` 头行总数保持 6（Unreleased + 5 条） |
| BUILD.md:173（§⑨ 首句） | `插件版本号方案 <gsd-ver>-<rev>.dsh<line> 与桥接 pin 对齐…` | `插件版本号方案 <gsd-ver>-<rev> 与桥接 pin/内部行对齐…` |
| BUILD.md:176-180（三字段表） | 三行 gsd-ver/rev/`dsh<line>`（:180 讲 dsh022=dsh 0.2.2 行标签去点） | 改两行表：`gsd-ver`/`rev`（rev 语义 = 同一 gsd-ver 内 bug 修订 +1；换 gsd-ver 归 1）；新增「内部行代号」说明行：`lines.<key>`/`currentLine` = 内部工程键，不进入版本串（dsh022 标签叙述在此转职为内部行语义） |
| BUILD.md:184-186（行对照表「定位 Position」列） | 022（dsh022）发行行定位叙述 | 「定位」列改为 currentLine 指示语义（值 `"022"` 由 pins.top-level `currentLine` 指示；行代号与版本串无机械关系） |
| BUILD.md:200-203（升级/回滚示例对，IN-01 承接） | `:201 dsh-gsd@1.20.2-1.dsh022 #升级`、`:202 dsh-gsd@1.25.0-1 #回滚`（回滚指向最新字面，自相矛盾） | **重排**：升级 = `dsh plugin --profile web add dsh-gsd@1.25.0-1   # 升级`；回滚 = `dsh plugin --profile web add dsh-gsd@1.24.0-1.dsh022   # 回滚`（13-REVIEW-DISPOSITION 承接点 4；**联动守卫旋转 = FL-07**：build-docs-rotation ① 零「1.24.0」闸 → 恰 1 且恰为回滚全字面） |
| BUILD.md:205 | `pins: all consistent (line dsh022)` 口径句 + 失败面清单 | 保留 (line dsh022) 字面（运行时 lineKey=currentLine 解析键，实值即 022——与 13-VERIFICATION Anti-Patterns 齐口）；追加一句「line = 顶层 currentLine 的解析行键（VER-02）」 |
| BUILD.md:206 | refresh 手续 ⑤ `(gsd-ver, 行) 对 rev 递增` | 改为「同 gsd-ver bug 修复 → rev +1；换 gsd-ver → rev 归 1；改目标发布行 = 翻转 pins.currentLine（版本串不变）」 |
| .planning/PROJECT.md:19/:139 | Status 句与 footer「v2.2 1/3」注记 | 14-02 收官时：Status 句补「Phase 14 已完成」、footer 旋转为 Phase 14 注记（v2.2 2/3），历史注记嵌套形制沿用 :139 |
| docs/dshmarket/README.md:23-24 | `72 个 gsd-* skills（包内 skills/ 实测计数）` + `GSD 引擎 @opengsd/gsd-core 1.20.1`（两处过期事实） | `73 个` + `1.25.0`（备料事实校正——Phase 13 计数旋转漏网面，FLAGGED 偏差处置；不进 yml） |
| docs/dshmarket/pfmiles__dsh-gsd.yml | description 内 `72 gsd-* skills` | **零触碰**（catalog 面版本无关裁定 + 本 milestone dshmarket 无 PR；描述去数化留给将来核心能力 PR） |
| docs/oldrepo-link/* | 无版本字面（[VERIFIED grep] 「片段里…不写 dsh-gsd@<version> 形态」自证） | 零触碰 |
| docs/ 发布清单模板 | 现无 RELEASE-*.md（12-03 footer 注记确认已移出仓库至本机） | 零触碰；Phase 15 按新方案从仓库外复制改版（口径记录于 14-02 SUMMARY） |

### F-7 VER-04 playbook 改写面（依赖 14-01/02 完成后）

| 位置（现态） | 改写 |
| --- | --- |
| docs/GSD-UPGRADE-PLAYBOOK.md:36（§2 版本串条目） | 整条改写：`版本串 = <gsd-ver>-<rev>`（换 gsd-ver 时 rev 归 1；同 gsd-ver bug 修复 rev+1）；**删除**「dsh 线号定宽/换行旋转清单/只有切换目标发布行才改字面」旧句，替代为「切换目标发布行 = 改 pins.json 顶层 currentLine + lines 键面，版本串不变；旋转清单 = pins currentLine 单点 → check-pins (g)-(k) 复跑全绿」 |
| :61（§3-C.4 白名单宇宙句） | 更新为「旧版本串白名单宇宙 = check-pins.mjs `LEGACY_RELEASES` 常量恰等于 CHANGELOG 全部旧形态历史头（version.test ⑤ 机器门守）——恰两文件：check-pins.mjs + CHANGELOG.md + version.test 断言」 |
| :109（§5.15 版本串文法教训） | 改为「版本串文法：`<gsd-ver>-<rev>`（rev 纯数字 ≥1、无前导零）；新形态合法 = rev 位；旧形态仅白名单历史头放行——文法+pins.currentLine+测试三处同改」 |
| :117（§6.3 旧版本串残留自查） | 改为「旧版本串残留：旧形态白名单（LEGACY_RELEASES）之外零放行；README/BUILD 方案句之外零旧文法叙述」 |
| :62（§3-C.5 计数旋转）与 §7 保障表 | 计数旋转条款原样保留（数字门与版本方案无关）；§7「旋转清单」行若无版本串引用则不动 |
| 附录 :141-142 | 追加第三段「Phase 13/14（v2.2，1.24.0 → 1.25.0 + 版本串简化）」：素材 = 13-03-SUMMARY 偏差节（Plan A 门面/白名单宇宙/活体计数旋转/waitlist 6 条裁决）+ 本 phase（文法终稿、currentLine、README 无版本串不变式、dshmarket 备料漏旋） |

### 张力处置总表（plans 内 FLAGGED 条款的 research 落点）

| # | 张力 | 落点 |
| --- | --- | --- |
| FL-01 | parseDeclaredVersion 去留 / 双解析器 | 删除导出；消费方同波迁移；唯一解析器 parseVersion（F-2） |
| FL-02 | validateVersion 双形态轴交互 + 白名单编码 | 新形态轴判定 / 旧形态 & 精确串白名单常量；compat-matrix pins 派生守卫零迁移（F-3/F-5） |
| FL-03 | 负向 fixture 注册数 vs BUILD.md:16 | 99→102 预测 + 实测回填 + ⑤ 令牌同波（F-5） |
| FL-04 | docs-consistency「README 无版本串」不变式 | 只改形态句措辞，零具体版本字面；③⑤ `<version>` 占位符路径不变更（F-6） |
| FL-05 | 发布清单模板在 docs/ 的实际形态 | RELEASE-*.md 已移出仓库 → 零触碰；dshmarket/README 两处过期事实校正；yml 冻结（F-6） |
| FL-06 | IN-01 BUILD.md:201/202 示例对 | 升级=1.25.0-1、回滚=1.24.0-1.dsh022（F-6） |
| FL-07 | 回滚示例字面 `1.24.0-1.dsh022` vs build-docs-rotation ①「BUILD 零 1.24.0」硬闸（[VERIFIED: tests/build-docs-rotation.test.mjs:41] `assert.equal(count(BUILD,'1.24.0'),0)`，HEAD 实测 count=0） | **require 守卫旋转**：① 从 `count('1.24.0')==0` 旋转为 `count('1.24.0')==1 ∧ count('1.24.0-1.dsh022')==1`（唯一允许 = 回滚示例全字面）——IN-01 承接点 4（回滚=上一版本串）与 ① 零残留闸不可同真，旋转 ① 是「历史保留 vs 当前版本单极性」之间的正确裁量：回滚档字面必须携带上一引擎版本号，13-VERIFICATION truth 12「BUILD 零 1.24.0」是 13 轮的单极性快照、不是永恒不变式（把该旋转与 FL 条款显式写入 14-02） |

## Architecture Patterns

- **单解析器 + 单策略分轴**（check-pins.mjs）：parse 是文法、validate 是策略——与 02-PATTERNS「方案解析只有一处实现，测试只消费导出」同构；新导出（resolveLine）沿用 `matrixTraceability` 的「纯数据判定、与 main()/finish 解耦」样板 [VERIFIED: check-pins.mjs:58-77]。
- **门面退役形态**：临时导出删除时必须同波迁移全消费方（docs-consistency ③ 是外部测试文件——复构面按 files_modified 归属 14-01）。
- **旋转纪律（Phase 11 决策 0a 先例）**：任何锚旋转同波旋转对应活体令牌锚；多头改动一次到位——版本串旋转 = 方案句 + 示例对 + 守卫令牌（build-docs-rotation ③⑤）+ 白名单常量四头同波。
- **负向 fixture 机制（plugin-boot ② 纪律）**：新守卫自带负向对照（doctored pins 注入，compat-matrix ⑩ 先例）。
- **证据门口径**：`[HEAD=<value> EXPECT… GUARD MUTATION: …]` 基线注记 + `bash -n` / `node --check` 现场校验（Phase 12/13 全部计划先例）。

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| CHANGELOG 历史头解析（白名单审计） | 实现侧运行时读 CHANGELOG | 实现侧常量 + 测试侧 `readFileSync(CHANGELOG)` 正则提取交叉断言 | 运行时零 IO、纯函数可测；审计在测试层反而更硬（fail-closed 在实现） |
| 版本正则 | 第三方 semver 库（引入依赖） | 与现形态同构的锚定正则 | 两形态文法固定、零新依赖；现正则已含前导零/rev≥1/线号定宽全部边界 |
| 行定位 | check-pins 内多处行解析 | 单一 `resolveLine` 导出 + lineKey 单点标签 | WR-01（13-REVIEW）刚把诊断标签单点化，新机制必须保持该单点（承接点 3） |

## Runtime State Inventory（rename/refactor 面，五类全答）

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data | `build/assets/pins.json` lines/tested/matrix 键面（git-tracked 单真源）；`.planning/` 各文档版本字样 | code edit（VER-02 只加 currentLine 一字段；VER-03 只改方案句不涉数据结构） |
| Live service config | 无（发布面零动作；registry/dshmarket 状态归 Phase 15 且版本无关裁定冻结） | none |
| OS-registered state | 无（本 phase 不安装/不升级；真实 ~/.dsh 零触碰纪律沿用 13） | none |
| Secrets/env vars | 无（无新凭据面；npm view 只读） | none |
| Build artifacts | `skills/gsd-core/hooks/config` 产物树 gitignored、由 pins/package 再生成；check-pins/version 逻辑位于 build/lib（不在 package files 白名单内，不随包发布）[VERIFIED: package.json files 数组] | none——14-01..03 均无需 `node build.mjs` 重建（无产物树文件改动）；发布前重构建属 Phase 15 |

## Common Pitfalls

### Pitfall 1: 双解析器假收敛
**What goes wrong:** 保留 parseDeclaredVersion 别名或留 (d) 用门面——两个解析器语义各写各的，version.test 与 check-pins 各验一边，漂移无门可抓。
**Why:** 过渡门面是 Phase 13 的妥协产物，其语义债务必须在本 phase 清零。
**How to avoid:** FL-01 处置（删除导出 + 三消费方同波迁移 + verify 门断言 `grep -c parseDeclaredVersion` 全仓归零）。

### Pitfall 2: 唯键规则悄悄续命
**What goes wrong:** currentLine 加了，(e) 仍留 `lineKeys.length !== 1` 分支 → 多行 pins + 新形态双路径语义（currentLine 显式定位 vs 唯键拦截）互为矛盾。
**How to avoid:** resolveLine 单一出口；负向态 ①（multi-line + currentLine → 放行）直接锁死唯键规则退出。

### Pitfall 3: BUILD.md:16 旋转半途
**What goes wrong:** 测试注册 +3 但 :16 未转 → docs-consistency ⑯ 恒红（预测数错写）或死锚（⑤ 令牌忘转）。
**How to avoid:** FL-03 顺序化：预测 102 → 同波转 :16 + ⑤ 令牌 → 全量实测 → 回填（两步都在同一 task 的 verify 里闭环）。

### Pitfall 4: 历史被顺手改写
**What goes wrong:** VER-03 把 CHANGELOG 历史条目或 PROJECT v1.0/v2.0/v2.1 已发布段里的 `1.x.y-*.dsh022` 也"更新"掉——违反 one-way 锁定（历史发布事实）。
**How to avoid:** verify 门对历史段字节断言（git diff 断点：非头部段零 diff）；14-02 写「行级锚 + 历史保留」双门。

## Code Examples（终稿形态，供 executor 参照——以执行期现场为准）

```javascript
// build/lib/check-pins.mjs 终稿要点（parse 文法层）
const NEW_FORM = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)-([1-9]\d*)$/
const OLD_FORM = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)-([1-9]\d*)\.dsh(\d{3})$/
export function parseVersion(v) {
  if (typeof v !== 'string') return null
  const o = OLD_FORM.exec(v)
  if (o) return { gsd: `${o[1]}.${o[2]}.${o[3]}`, rev: Number(o[4]), line: o[5] }
  const n = NEW_FORM.exec(v)
  if (n) return { gsd: `${n[1]}.${n[2]}.${n[3]}`, rev: Number(n[4]), line: null }
  return null
}
// 策略层：旧形态白名单 = CHANGELOG 历史头全集（version.test ⑤ 机器跨检）
export const LEGACY_RELEASES = ['1.20.1-1.dsh022', '1.20.1-2.dsh022', '1.23.0-1.dsh022', '1.24.0-1.dsh022']
export function validateVersion(v, pins) {
  const p = parseVersion(v)
  if (!p) return false
  if (p.line === null) return Boolean(pins && pins.matrix && Array.isArray(pins.matrix.gsd) && pins.matrix.gsd.includes(p.gsd))
  return LEGACY_RELEASES.includes(v)
}
// 行定位：单一出口（main() (e) 段消费）
export function resolveLine(pv, pins) {
  if (pv.line !== null) return pv.line
  const cur = pins && pins.currentLine
  if (typeof cur !== 'string' || cur.trim() === '') return null // main(): exit 2 currentLine missing
  return cur // main(): lines[cur] 缺失 → exit 2 dangling
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| parseVersion 旧形态硬等 | 单解析器双形态（VER-01） | Phase 14 | 新方案字面官方合法；旧形态解析保留（升级路径） |
| parseDeclaredVersion 门面 | 删除（三消费方回迁） | Phase 14 | 单一语义面；13-03 Plan A 门面退役（Phase 13 承接点 1） |
| (e) line:null 唯键规则 | pins.currentLine 显式行定位（VER-02） | Phase 14 | 多行 pins + 新形态成为合法态；fail-closed 负向态机器化（Phase 13 承接点 2） |
| validate 行+轴判定 | validate 分轴（新=轴 / 旧=白名单） | Phase 14 | 白名单收紧（CONTEXT 红线） |

**Deprecated/outdated:** `parseDeclaredVersion`（删除）；「(e) 唯键规则」（退役）；文档面 `<gsd-ver>-<rev>.dsh<line>` *方案句*（历史条目除外）。

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | 旧形态白名单 = CHANGELOG 全部旧形态历史头恰 4 值（`1.20.1-1/2.dsh022、1.23.0-1.dsh022、1.24.0-1.dsh022`） | F-3 | version.test ⑤ 机器跨检红（自证域，风险 = 修常量即可） |
| A2 | 新增注册数 = +3（version.test 3→6），最终实测数以全量 run 为准 | F-5 | BUILD.md:16 回填步按实测纠正 |
| A3 | docs/ 无 RELEASE-*.md 议定存在（12-03 footer 注记 + git ls-files 双证） | F-6 | 若 Phase 15 曾再生成则 14-02 无需动作不变（模板源仍仓库外） |
| A4 | dshmarket README :23-24 两处过期事实属「发布清单备料」而非 catalog 面 | F-6 | 若裁决不认可则这两行从 14-02 移除（FL-05 处置字面已在 plan 内开列，lead 可见） |

## Open Questions (RESOLVED)

1. **parseDeclaredVersion 去留** — RESOLVED：删除；唯一解析器 = parseVersion（FL-01）。
2. **白名单宇宙编码** — RESOLVED：实现常量 + 测试读 CHANGELOG 跨检（FL-02）。
3. **currentLine 校验强度** — RESOLVED：存在 + 非空 string + lines 键存在，三级 fail-closed（FL-04 互补面）。
4. **compat-matrix ② `lines['022']` 直取是否迁移** — RESOLVED：不迁移（键语义不变；迁移 = 无谓 diff）。
5. **发布清单模板（docs/）实际指向** — RESOLVED：零触碰 + dshmarket README 两行校正（FL-05）。
6. **BUILD.md:205 行标签叙述口径** — RESOLVED：字面保留（运行期 lineKey === currentLine === "022"，与实况一致），并追加 currentLine 语义句（F-6）。

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| node | 全部测试/check-pins | ✓ | v26.15.0 [VERIFIED 现场] | — |
| npm test 运行器 | 全量守卫 | ✓ | 99/92/0/7（13 基线） | — |
| 网络（registry） | (k) 在线取样 | — | 不依赖 | verify 门一律 `--offline` 静态面 |

**Missing dependencies with no fallback:** 无。
**Missing dependencies with fallback:** 无（本 phase 零外部依赖）。

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | node:test（Node v26.15.0 内建） |
| Config file | none — package.json `scripts.test` = `node --test --test-concurrency=1 tests/*.test.mjs` |
| Quick run command | `node --test tests/version.test.mjs`（<2 秒） |
| Full suite command | `npm test`（含 build-smoke 真实构建） |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| VER-01 | parseVersion 双形态文法 | unit | `node --test tests/version.test.mjs` | ✅（复构 → 6 注册） |
| VER-01 | validateVersion 分轴/白名单 | unit | 同上 | ✅ 同上 |
| VER-01 | 白名单宇宙机器跨检（CHANGELOG 头 == LEGACY_RELEASES） | unit | 同上 | ❌ → Wave 0 新增 |
| VER-02 | currentLine 行定位 + 5 负向态（resolveLine 纯函数） | unit | 同上 | ❌ → Wave 0 新增 |
| VER-02 | check-pins (g)-(k)/WR-06 零触碰 | spawn+diff | `node build/lib/check-pins.mjs --offline` | ✅（compat-matrix ⑥ 既有面） |
| VER-02 | pins.json currentLine 字段/值 | assertion | version.test 内断言 | ❌ → Wave 0 新增（并入 ④ 注册体） |
| VER-03 | 文档方案句新口径 + 历史零改写 | static | `node --test tests/docs-consistency.test.mjs tests/build-docs-rotation.test.mjs` | ✅（锚随同波旋转） |
| VER-04 | playbook 改写面逐条在场 | static | 14-03 行级 grep 门 | ❌ → Wave 0 新增（plan 内嵌门，非 test 注册） |

### Sampling Rate
- **Per task commit:** `node --test tests/version.test.mjs`（14-01）；`node --test tests/docs-consistency.test.mjs tests/build-docs-rotation.test.mjs`（14-02）
- **Per wave merge:** `npm test`（14-01 终 + 14-02 终各一次；全量含真实构建）
- **Phase gate:** Full suite green（BUILD.md:16 回填实测数后）

### Wave 0 Gaps
- [ ] version.test ⑤（白名单机器门）、⑥（resolveLine 负向矩阵）与 ④ 内 currentLine 断言——本 phase 内落地（非执行期补课）

## Security Domain

### Applicable ASVS Categories
| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | — |
| V3 Session Management | no | — |
| V4 Access Control | no | — |
| V5 Input Validation | yes | 版本/行字段解析 = 严格正则 + fail-closed exit 2（check-pins 既有门面）；currentLine 三级校验 |
| V6 Cryptography | no（本 phase 不触哈希面；notices 双哈希属 13/15） | — |

### Known Threat Patterns
| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| 白名单漂移（LEGACY_RELEASES 与 CHANGELOG 失步） | Tampering | version.test ⑤ 机器跨检（测试失败强制同波扩常量） |
| currentLine 缺失/悬空 | Spoofing | resolveLine 三级 fail-closed exit 2 + 负向 fixture |
| 活体计数静默过期 | Repudiation | docs-consistency ⑯ + build-docs-rotation ⑤（预测/实测/回填纪律） |
| 文档守卫死锚（方案句改、锚未转） | Repudiation | 14-02 同波锚旋转 + 全量守卫复跑 |

## Sources
- Primary（仓内 Read 现场）：build/lib/check-pins.mjs（1-276）、tests/version.test.mjs、build/assets/pins.json、BUILD.md（1-235）、README.md（60-90/160-190）、CHANGELOG.md（1-66）、.planning/PROJECT.md、docs/GSD-UPGRADE-PLAYBOOK.md（1-142）、docs/dshmarket/README.md、tests/{docs-consistency,build-docs-rotation,compat-matrix,notices-consistency}.test.mjs、package.json、.planning/phases/13-gsd-1-25-0/{13-REVIEW-DISPOSITION,13-VERIFICATION,13-RESEARCH,13-03-SUMMARY,13-PLAN-CHECK}.md、14-CONTEXT.md、REQUIREMENTS.md、ROADMAP.md。
- Secondary：`.planning/milestones/v2.1-phases/12-release-uat/12-03-PLAN.md`（plan 形态口径）、`.planning/milestones/v2.1-phases/10-gsd-1-24-0/`（旋转先例）。

**Research date:** 2026-12-14
**Valid until:** milestone v2.2 归档（稳定域，无外部易变面）
