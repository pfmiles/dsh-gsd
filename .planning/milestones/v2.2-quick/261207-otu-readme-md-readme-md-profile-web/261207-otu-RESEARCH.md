# Quick Task 261207-otu: README `dsh plugin` 命令更正 - Research

**Researched:** 2026-12-07

## User Constraints (from CONTEXT.md, 逐字复制)

范围([.planning/quick/261207-otu-readme-md-readme-md-profile-web/261207-otu-CONTEXT.md:15](<../261207-otu-readme-md-readme-md-profile-web/261207-otu-CONTEXT.md>)):

> 范围:**仅 README.md** 及其被本仓库一致性测试(tests/docs-consistency.test.mjs)锁定的联动断言;不主动改动 BUILD.md、docs/*、其他文档,除非一致性测试因 README 改动而失败且改断言是唯一出路。

D1–D6(CONTEXT.md:24-45 逐字):

> ### 1. profile 占位默认值 — D1
> - 所有需要 profile 名的地方一律用 `web`:`dsh plugin --profile <name> ...` → `dsh plugin --profile web ...`。
> - 保留「可指定其他 profile」的说明性语言(改为以 web 为默认的措辞)。
>
> ### 2. 裸命令补 `--profile web` — D2
> - `dsh plugin add dsh-gsd` → `dsh plugin --profile web add dsh-gsd`(README 中每一处,zh 与 en 段同步)。
> - `dsh plugin add github:pfmiles/dsh-gsd` → `dsh plugin --profile web add github:pfmiles/dsh-gsd`。
> - `dsh plugin add dsh-gsd@<version>` → `dsh plugin --profile web add dsh-gsd@<version>`(版本形态说明不变)。
>
> ### 3. 双语同步 — D3
> - README 的 zh 段与 en 段必须同步更正,不允许只改一边。
>
> ### 4. 一致性测试联动 — D4
> - README 与 tests/docs-consistency.test.mjs 是被既有会话反复确认的耦合对:若测试断言了旧命令形态,必须随 README 一并更新断言,并保证 `npm test` 全绿(这是既有项目不变量,视为强制义务而非可选)。
>
> ### 5. Git / STATE 纪律(项目长期规则,强制) — D5
> - **禁止任何 git 写操作**:不 `git add` / `commit` / `stash` / `checkout` / `switch` / `rebase`;`git diff`、`git status --short` 等只读操作允许。
> - **禁止触碰 STATE.md / ROADMAP.md / REQUIREMENTS**。本 quick 任务照常产出 PLAN/SUMMARY/VERIFICATION 工件,但不更新 STATE.md「Quick Tasks Completed」表、不做最终文档提交——这两步按项目规则豁免,在 SUMMARY 中记录偏差。
> - 不提交 12-REVIEW-FIX.md(若工作区存在)。
>
> ### 6. 已有代码块形态 — D6
> - 仅更正命令本身与紧邻的引导文字;不改动功能叙述、版本号、CHANGELOG 引用等其他内容。

## Findings

### Q1 — README 全部 `dsh plugin` 行逐行矩阵(核心)

README.md 共 14 处命令行(zh 8 / en 6;含 8 处 `--profile <name>` 占位)。更正 = 命令串按 D1/D2 逐字替换;行内引导文字按 D1 改为「默认 web、可换其他 profile 名」措辞(措辞由 planner 裁量,D1 已授权),其余行内容不动(D6)。

| 段 | 行号 | 当前原文(逐字,摘自本会话 read) | 命令部分应改为(逐字) |
|---|---|---|---|
| zh | 16 | `  dsh plugin add dsh-gsd` | `  dsh plugin --profile web add dsh-gsd`(保持 2 格缩进) |
| zh | 26 | `dsh plugin add dsh-gsd` | `dsh plugin --profile web add dsh-gsd` |
| zh | 39 | `> 指定 profile:`dsh plugin --profile <name> add dsh-gsd`;从 GitHub 仓库安装:`dsh plugin add github:pfmiles/dsh-gsd`。更多见下方「细节」。` | `dsh plugin --profile web add dsh-gsd` ;`dsh plugin --profile web add github:pfmiles/dsh-gsd` |
| zh | 45 | `dsh plugin --profile <name> remove dsh-gsd` | `dsh plugin --profile web remove dsh-gsd` |
| zh | 48 | `dsh plugin --profile <name> add dsh-gsd` | `dsh plugin --profile web add dsh-gsd` |
| zh | 74 | `- 指定 profile:`dsh plugin --profile <name> add dsh-gsd`` | `dsh plugin --profile web add dsh-gsd`(引导词「指定 profile」按 D1 改默认-web 措辞) |
| zh | 75 | `- GitHub 安装:`dsh plugin add github:pfmiles/dsh-gsd`` | `dsh plugin --profile web add github:pfmiles/dsh-gsd` |
| zh | 76 | `- 固定 / 回退:`dsh plugin add dsh-gsd@<version>`。版本号形态为 `<gsd-ver>-<rev>.dsh<line>`(`gsd-ver` = 打包的 GSD 引擎版本,`dsh<line>` = 适配的 DSH 发布行标签),仅在需要钉版本或回退时使用。占位版本 `0.0.0-stage` 不含任何功能,请勿安装。` | `dsh plugin --profile web add dsh-gsd@<version>`;句尾版本形态说明逐字保留(D6) |
| en | 135 | `  dsh plugin add dsh-gsd` | `  dsh plugin --profile web add dsh-gsd` |
| en | 145 | `dsh plugin add dsh-gsd` | `dsh plugin --profile web add dsh-gsd` |
| en | 158 | `> Target a profile: `dsh plugin --profile <name> add dsh-gsd`; install from GitHub: `dsh plugin add github:pfmiles/dsh-gsd`. More in "Details" below.` | `dsh plugin --profile web add dsh-gsd` ;`dsh plugin --profile web add github:pfmiles/dsh-gsd` |
| en | 164 | `dsh plugin --profile <name> remove dsh-gsd` | `dsh plugin --profile web remove dsh-gsd` |
| en | 167 | `dsh plugin --profile <name> add dsh-gsd` | `dsh plugin --profile web add dsh-gsd` |
| en | 193 | `- Target a profile: `dsh plugin --profile <name> add dsh-gsd`` | `dsh plugin --profile web add dsh-gsd`(引导词同 D1) |
| en | 194 | `- Install from GitHub: `dsh plugin add github:pfmiles/dsh-gsd`` | `dsh plugin --profile web add github:pfmiles/dsh-gsd` |
| en | 195 | `- Pin / roll back: `dsh plugin add dsh-gsd@<version>`. Versions look like `<gsd-ver>-<rev>.dsh<line>` (`gsd-ver` = bundled GSD engine version, `dsh<line>` = the targeted DSH release-line label); use it only to pin or roll back. The placeholder `0.0.0-stage` ships no functionality — never install it.` | `dsh plugin --profile web add dsh-gsd@<version>`;句尾逐字保留 |

附带事实:L19「升级 = 重跑同一条命令」、L25/L47 注释(裸名跟随 dist-tags latest)在补 `--profile web` 后语义仍成立,无需改(D6)。

### Q2 — tests/docs-consistency.test.mjs 对上述行的断言

require 面(该文件 23-29 行):仅 node 内建模块 + `import { parseVersion } from '../build/lib/check-pins.mjs'`(L29)。check-pins.mjs 只导出纯函数 parseVersion/validateVersion/matrixTraceability,无任何 README/命令断言,且导入无副作用(`build/lib/check-pins.mjs:247-250`:"Side-effect-free import contract: main() runs only when this file IS the entry point")。**没有其他测试辅助文件参与。**

唯一逐字锁定 `dsh plugin` 命令的断言是 **⑫**([tests/docs-consistency.test.mjs:293-344](<../../tests/docs-consistency.test.mjs>),全文已读):

- L297/L298 两个 byte 锚:`const NAKED_INSTALL = 'dsh plugin add dsh-gsd'`、`const INDENTED_INSTALL = '  dsh plugin add dsh-gsd'`。
- L304-321:每半(zh/en)顶格恰 1 行、缩进恰 1 行;全 README 各恰 2 行。
- L322-328:每半必须含 `--profile <name>`(L325 `half.includes('--profile <name>'),` L326 报错文案 ``README ${name} 段缺 --profile <name> 定向安装形态``)。
- L329-339:`docs/dshmarket/README.md` 裸名 install 整行 ≥1 行且与 README 顶格副本 **byte 相等**(L336-337 `hit, readmeTopHits[0]`)。
- L340-343:README 不得含 `dsh-gsd@latest`(本改动不触碰)。

**README 更正后必然失败的断言(逐条)**:⑫ 的 5 组全红——(a) 顶格计数 2→0;(b) 缩进计数 2→0;(c) `--profile <name>` 两半字面消失(`<name>`→`web` 后 README 全文不再含 `--profile <name>`);(d) `marketHits ≥ 1` 与 byte 相等随 `NAKED_INSTALL` 常量如何改都会红(常量改新串 → docs 旧串命中 0;常量留旧串 → `readmeTopHits[0]` undefined vs docs 旧串)。

**所需改法(只描述,不执行)**:(1) ⑫ 两个常量改 `'dsh plugin --profile web add dsh-gsd'` / `'  dsh plugin --profile web add dsh-gsd'`;(2) L325 锚改 `--profile web`(两半循环保持);(3) docs/dshmarket byte-lock 段必须同波改——见 Q4/R1(唯一需要 orchestrator 裁定点);(4) ⑫ 头注释 L294("canonical 收敛为裸名(不绑 profile、不绑版本)")已被本任务裁定取代,应随波改写理由叙述;(5) **不要新增 `test(` 注册行**:⑯ ([docs-consistency.test.mjs:540-585](<../../tests/docs-consistency.test.mjs>)) 把 BUILD.md:16「预期 N」锁死为 tests/*.test.mjs 顶层注册行总数,新增用例会迫使改 BUILD.md(范围外)——在既有 ⑫ 内改断言即可。

其余断言不受影响:③/⑤ 的 `dsh-gsd@…` 捕获(`specCaptures`,L49-52)在 `dsh plugin --profile web add dsh-gsd@<version>` 形态下仍停于反引号、占位符 `<version>` 放行(L88-98)照过;⑨ 徽章/标题、⑭ README 不得含 `docs/MIGRATION.md`、㉒ hooks 锚均不触碰;tests/version.test.mjs:30-31 中旧 README 命令只是注释("修改 README 之前先取串"),不读 README(只读 pins.json,L20),不红。

### Q3 — `npm test` 实际跑什么([package.json:52-56](<../../package.json>))

> ```
> "scripts": {
>   "build": "node build.mjs",
>   "prepack": "node build.mjs && node --test --test-concurrency=1 tests/*.test.mjs",
>   "test": "node --test --test-concurrency=1 tests/*.test.mjs"
> }
> ```

命令链:`npm test` → `npm run test` → `node --test --test-concurrency=1 tests/*.test.mjs`(不带 build;build 内嵌在 prepack 里)。BUILD.md:113-114 逐字确认:`**test**(每波可重跑):`npm test` = `node --test --test-concurrency=1 tests/*.test.mjs`(flag 同上,是与 prepack/CI 等价判据的一部分)`;BUILD.md:16-17 记本机全量口径「预期 99 / 本地 90 pass / 9 skip」与规范调用 `npm test`。

跑绿前置:(a) Node ≥ 24(engines,package.json:22;BUILD.md:113 glob 形态"在 Node 24.21.0 上实测全绿");(b) 构建产物:`hooks/` 是 gitignored 构建产物,uat-harness:756 明言「缺了它只能报『先 build』」——首次跑前 `node build.mjs`;(c) `dsh` CLI 在 PATH(uat-harness:74-78 `spawnSync('dsh', …)`)+ `zstd` 在 PATH(uat-harness:182);(d) 宿主管道:bridge-gate ①②/plugin-boot ①③ 共 4 例 host-gated,无宿主 checkout 时转 skip 而非 fail(BUILD.md:16 skip 面注释);(e) 无网络依赖(npm test 不跑 check-pins main,registry 采样只在 CLI 形态)。**本任务的快速回路**:`node --test tests/docs-consistency.test.mjs` 纯静态只读,无需 build/dsh/网络——README+断言改完先跑它,但 D4 的强制义务是全量 `npm test`。

### Q4 — README 改动间接拉动的强制一致性约束(逐项风险)

1. **【强制,必同波】⑫ 的 README↔docs/dshmarket/README.md byte 锁**(docs-consistency:329-339):docs/dshmarket/README.md:16 是旧串 `dsh plugin add dsh-gsd`,L19 声称「它与 README 快速开始与特性区里的安装命令逐字一致(README 细节另有指定 profile / 钉版形态)」。README 更正后该声称失真、docs 副本本身成为失效命令形态。改断言无法回避这一耦合——要么解耦/改锚(守卫削弱),要么把 docs 副本也改掉(超出 CONTEXT 范围)。**待 orchestrator 裁定(见 R1)**,执行者不得自行扩大范围。
2. **package.json:4 description**:`"… Install: dsh plugin --profile <name> add dsh-gsd"` 仍带 `<name>` 占位。⑬ 不断言 description,不构成测试失败;但与 D1「一律用 web」门面不一致(显性可见:npm 页面)。范围外,ADR。
3. **受保护文件含旧形态,不得触碰(D5)**:.planning/STATE.md:34 与 .planning/PROJECT.md:13 的 Core Value 行「`dsh plugin add dsh-gsd` → 重启 → `/gsd-health` 可用这条链路必须成立」、.planning/ROADMAP.md:5 「`dsh plugin --profile <name> add dsh-gsd` 一条命令…」。修 README 后这些将更显陈旧,但一律不动,记入 SUMMARY 偏差面。
4. **MIGRATION.md 已基本新形态,无测试断言其 `dsh plugin` 命令**:可粘贴命令全部已带 `--profile web`/`--profile "$P"`(181/183/288-290/362/615/617/722-724/796 行,已逐行 read);仅剩:① L14/L447 散文称呼「`dsh plugin add/remove`」(入口命名,非命令);② L429/L863 allow-version 引用 `dsh plugin --profile <p> allow-version …`(`<p>` 是通用帮助语法占位,非需默认 web 的场景)。**无需改**;另发现既有过期叙事(非本任务造成):L428/L862 「README 的实测建议表给出…」而 README 自 2026-12-02 起已去版本化无表——记录为 ADR,不动。
5. **BUILD.md:206 refresh 手续**内联命令 `` `dsh plugin add "file:$PWD"` `` 缺 `--profile`,按 D2 结论同为失效形态;BUILD.md:163/201/202 已是 `--profile gsdtest/web` 形态。范围外、无测试断言,ADR 一并归档。
6. 无碍项(确认过):docs/oldrepo-link/snippet.zh.md:2 与 snippet.en.md:6 已用 `--profile web`;CHANGELOG(⑧ 只断版本/小节)、pack-contents(只断 README.md 存在,不断内容)、compat-matrix(workflow L83 已是 `--profile rowprobe`),均不受 README 内容变化影响。工作树现状(`git status --short`,只读):仅 untracked `.planning/quick/` 与 `docs/GSD-UPGRADE-PLAYBOOK.md`;无 12-REVIEW-FIX.md 在场。

### Q5 — README 内 `dsh plugin` 之外需要 profile 名的地方

无。逐一核对:README 全部 `--profile` 出现点即 Q1 的 8 处 `<name>` 占位(L39/45/48/74 zh,L158/164/167/193 en),全部入 Q1 矩阵;其余 `dsh`/profile 字样均为无需改的散文——L28/L147「重启 dsh(或目标 profile 的服务)」、L64/183 `unavailable` 读不了读数的 profile 叙述、L68/187 `cordis.patch.yml` 配置叙述、L105/L224 测量方法句「`--from-default-profile headless` 模板」(显式模板名,非占位)。README 不存在 `dsh --profile <name>`、`dsh web` 类引导示例。仓库内 README 之外的候选(仅列举,不扩大范围):package.json:4 `<name>`、cordis.patch.yml:3 DEV NOTE 注释、PLAN.md:5、ROADMAP.md:5、BUILD.md:206——见 Q4。

## Common Pitfalls

1. **⑫ 是唯一会红的测试,但锚是三类**:裸名顶格/裸名缩进计数 + `--profile <name>` 字面 + dshmarket byte 锁。只改 README 不改断言 → 5 组断言红;只改两常量不管 market byte 锁 → 仍红。README(14 行命令)与 ⑫ 断言(5 处)必须**同一波**改。
2. **`<name>`→`web` 后旧字面彻底消失**:⑫ L325 的 `--profile <name>` 锚必须同步改 `--profile web`,否则两半必败——别当成「测试过时无需改」。
3. **双语遗漏**(D3):zh/en 共 14 行命令;漏一边时,若把 ⑫ 锚改成新串 per-half 计数(推荐,保住原守卫强度),漏改的一边立即现形——保持 ⑫ 的 per-half 循环结构不要压平。
4. **不要新增 `test(` 注册行**:⑯ 锁 BUILD.md:16「预期 N」= 顶层注册行总数,BUILD.md 是范围外文件。改既有 ⑫ 内部即可;若确有新判据需求,先报 orchestrator(等价于要求动 BUILD.md)。
5. **别触碰范围外文件**:docs/dshmarket/README.md、package.json description、BUILD.md、MIGRATION.md、PLAN.md/SPIKE.md 与一切 `.planning/STATE|ROADMAP|REQUIREMENTS`(D5 强制)。
6. **验证命令**:快速断言回路 `node --test tests/docs-consistency.test.mjs`(纯静态);D4 义务全量 `npm test`(先 `node build.mjs` 保证 hooks/ 产物,无宿主 checkout 时 4 例转 skip 不判 fail)。
7. **⑨/⑭/㉒ 的负向与正锚**:改动不要波及徽章行、「docs/MIGRATION.md 不入 README」负向、hooks 计数句——D6 范围控制即可规避。

## Open Questions / Risks

- **R1【核心 ADR】docs/dshmarket/README.md 的 byte 锁怎么收**:A) 同波改 docs 副本 L16/L19(扩大 CONTEXT 范围,需 orchestrator 批准);B) 改断言使 market 侧与新 canonical **对齐检测**(对每个 market 行断言其含 `--profile web`,守卫不减反而收窄);C) 解耦删除 byte 锁(守卫减弱)。推荐 B(不改范围外文件、守卫不减弱),由 orchestrator 裁定。
- **R2**:package.json:4 description 的 `<name>` 占位是否随 D1 改 `web`(npm 页面门面一致性;无测试强制)。
- **R3**:受保护文件(STATE/PROJECT/ROADMAP)内旧命令形态修不了——SUMMARY 里作为已知陈旧面记录,留待用户后续指令。
- **R4**:BUILD.md:206 与 MIGRATION.md L428/862(过期的 README 实测表叙事)为既有陈旧面,本任务不处理,ADR 归档。
- **R5**:引导文字措辞(「指定 profile」/「Target a profile」改为默认 web 的表述)由 planner 裁量(D1 授权),建议最小改动:仅命令串加「默认 `web`,可替换为其他 profile 名」类半句,避免重写整段。
