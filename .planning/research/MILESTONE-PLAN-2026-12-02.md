# dsh-gsd 新 milestone 预研方案

**需求 1(R1):FileChanged 事件 hook 的 DSH 等效补齐**
**需求 2(R2):gsd-core 追齐 v1.24.0**

> 文档定位:本研究产物,供待启动的新 milestone 开发流程导入(discuss → plan 阶段输入)。
> 研究日期 2026-12-02;全部研究动作落在 `/tmp/dsh-gsd-research/`,未修改仓库任何文件。
> 建议执行顺序 **R2 → R1**(理由见 §1)。

---

## 0. 用户裁定(本次会话已确认,写入需求基线)

1. **更新横幅不补**。上游靠 shell-command 的 `systemMessage` 在会话里提示「GSD 有新版本,运行 /gsd-update」;但 GSD 在 DSH 上随 `dsh-gsd` 插件版本一起更新,无需横幅引导用户自行升级 —— 该点**忽略,不作为需求**。
2. **FileChanged 是当前唯一可立即补齐的 gap** → R1。
3. **gsd-core@1.24.0 已发布(2026-11-29),插件须追齐** → R2,与 R1 合成一个新 milestone。

---

## 1. 总览与执行顺序

| 需求 | 实质 | 主要交付面 |
| --- | --- | --- |
| R2 | 引擎/技能/hooks 从 1.23.0 升到 1.24.0 | 版本字面量 + 三档取证 + 构建再生成 + tracked 面联动 + 全量回归 |
| R1 | `.planning/config.json` 会话中途热重载 → 注入摘要 | 新增 DSH 方言 hook(canonical 资产 + 构建注入 + 注册表行)+ 测试 + 文档 |

**顺序理由**:`node build.mjs` 每次捕获都会整体重建(并 gitignore 的)`hooks/` 树,纯手工加到 hooks/ 里的文件会在下一次构建时被抹掉(先例:`hooks/dsh-gsd-suite/run.cjs` 的 canonical 资产机制,见 build.mjs:394-401)。因此 R1 的适配器必须落在 `build/assets/` + build.mjs 注入步骤。先升 1.24.0、在其产物树之上补 R1,可避免把同一构建管线返工两遍。已核实 R1 依据的上游脚本 `hooks/gsd-config-reload.js` 在 1.23.0 与 1.24.0 **字节相同**,所以「先升后补」无返工。

---

## 2. R2:gsd-core 1.23.0 → 1.24.0

### 2.1 上游事实

- 版本 `1.24.0`,GitHub 发布 `open-gsd/gsd-core`,发布时间 **2026-11-29T19:28:28Z**;npm `@opengsd/gsd-core`。
- npm 元数据(经 `registry.npmmirror.com` 查询,**待 canonical 核对**):
  - `dist.shasum`(sha1)= `468084a01814a4e41702df73e63a5506a64dd146`
  - `dist.integrity`(sha512)= `sha512-g3YWTXwqeI+6RfPpjEmteQke74LCDjtDG33bcatNcFeQBcjNRaxdQl+T6MBQ+/gbaSnEf+HvpUSkJHcCFOxSjw==`
- Release notes:`https://github.com/open-gsd/gsd-core/releases/tag/v1.24.0`(body 44,665 字符;研究期间 GitHub API 限流只读到 Added 首部,§2.4 为已读部分抽样。**milestone 第一项任务应通读全文** —— 网页版或下个 API 窗口)。
- 版本命名现状:`1.23.0-1.dsh022`(gsd 轴 1.23.0 + 适配序号 1 + dsh 行 022,`build/assets/pins.json`)。升级目标建议 `1.24.0-1.dsh022`,由 milestone 定(开放问题 Q1)。

### 2.2 升级的既有机器(build.mjs 全管线)

升级本质 = **改版本字面量 + 跑构建 + 校订 tracked 面**,管线本身不需要动:

1. **版本默认值**:`build.mjs:320` 硬编码默认 `'1.23.0'`(env `GSD_VERSION` 可覆盖),须改为 `'1.24.0'`。
2. **取件四档**(`build.mjs:265-311`,命中即止):① `GSD_TARBALL` ② `.build-cache/opengsd-gsd-core-<v>.tgz` ③ `GSD_PACKAGE_DIR` ④ 在线 `npm pack`。①②档经 `checkTarballIntegrity` 对 `THIRD-PARTY-NOTICES.md` 该版本行的 sha512(解码 `dist.integrity`)+ sha1(`dist.shasum`)**双哈希 fail-closed**(不符 → exit 2,`build.mjs:243-263`)。新版本必须先有新行。
3. **pre-gate**:取到的 `package.json.version === GSD_VERSION`,否则 exit 2。
4. **staging**:官方 installer(`node <pkg>/bin/install.js --claude --global`),`CLAUDE_CONFIG_DIR` 钉到临时 staging、`HOME` 指到一次性 `fakehome`(历史上残留会导致 installer「合并」旧树,2026-11-27 实测 fetched 1.23.0 / staged 1.20.1 教训,`build.mjs:339-358`)。
5. **post-staging gate**:`STAGING/gsd-core/VERSION === GSD_VERSION`,否则 exit 2 留场取证(`build.mjs:360-370`)。
6. **捕获白名单**(`build.mjs:372-415`):`skills/gsd-*` + `gsd-core` + `hooks` + `scripts` 四树从 staging 拷入;`config/gsd-hooks.json` 从 `build/assets/gsd-hooks.json` 拷入;`hooks/dsh-gsd-suite/run.cjs`、`gsd-core/bin/lib/ui-frontend-evidence.cjs` 为 canonical 覆盖件注入(不递增 copied 计数)。
7. **改写 pass**(`build.mjs:417-425`):`build/lib/rewrite-map.cjs` 以本次 staging 根为基准做路径归一化。
8. **注入**:每份 SKILL.md frontmatter 后注入 DSH runtime_note(`injectNote`);`gsd-execute-phase` / `gsd-progress` / `gsd-health` 三份 skill 追加 context-budget 检查点段(`injectContextBudget`,**append 式无锚点风险**,`build.mjs:100-148,154-170`)。
9. **gates A/B/C**(`tests/run-gates.sh`):A = VERSION 文件 + `gsd-tools.cjs runtime-identity --raw` 双锚版本; B = staging 根残留 / homedir 残留 / skills 字面绝对路径三段式扫描; C = 72 份 SKILL.md 各恰 1 个 `gsd:dsh-adapter begin` 标记。
10. `skills/ gsd-core/ hooks/ config/ scripts/` 全部 gitignored = 生成物;tracked 修改面 = build.mjs / build/assets / build/lib / tests / docs / README / package.json / THIRD-PARTY-NOTICES.md / context-budget*.js / index.js / bridge.js / .gitignore。

### 2.3 1.23.0 → 1.24.0 差异清点(pristine tarball 逐字节 diff,共 387 项:新增 155 / 删除 0 / 变更 232)

- **skills**:仅 4 份 SKILL.md 变更(`gsd-capture`、`gsd-execute-phase`、`gsd-pause-work`、`gsd-resume-work`);**无新增/删除 →「72 skills」不变式成立**。其中 `gsd-execute-phase` 在 context-budget 注入名单,append 机制无锚点风险。
- **commands**:同 4 个文件变更(`commands/gsd/{capture,execute-phase,pause-work,resume-work}.md`)→ **72 commands == 72 skills 不变式成立**。
- **hooks 注册表**:`hooks/hooks.json` 在两版本间**字节相同** → 事件/matcher 零变化(上游仍含 `PreCompact *` 与 `FileChanged config.json`);DSH 注册表无需因升级改任何行。
- **DSH 已注册 hook 中发生内容变更的 5 个**:`gsd-workflow-guard.js`、`gsd-agent-isolation-guard.js`、`gsd-secret-read-guard.js`、`gsd-context-monitor.js`、`gsd-read-injection-scanner.js`;共享 lib 3 个:`hooks/lib/{config-read,hook-exit,secret-read-exemptions}.js`。其余已注册 hook(含 `gsd-config-reload.js`、`gsd-prompt-guard.js`、`gsd-read-guard.js`、`gsd-write-guard.js`、`gsd-worktree-path-guard.js`、`gsd-session-state.sh`、`gsd-validate-commit.sh`、`gsd-graphify-update.sh`、`gsd-phase-boundary.sh`、`gsd-check-update.js`)无变化。`hooks/dist/`、statusline 等有变更但不在 DSH 产物消费面。
- **桥兼容性预检**:上述 5 个变更 hook 输出仍只用 `hookSpecificOutput.additionalContext`,**无 `systemMessage` / `updatedInput`** → DSH 桥可消费,无新兼容风险。
- **新增行为**:`gsd-secret-read-guard.js` 新增 env `GSD_SECRET_READ_GUARD_ON_CRASH=deny`(自身失败时转为 block 而非 fail-open;未设时保持原 fail-open 默认)。DSH 侧需验证桥的 hook 执行环境是否传递该 env(hook env 面验证点)。
- **agents**:40 个角色文件变更 → 影响 DSH「prompt 纪律」式子代理派发(read `gsd-core/agents/gsd-<role>.md` 原文进 subagent prompt)——内容随升级自动生效;需复核 README/MIGRATION 中关于子代理纪律的叙述没有引用过期细节。
- **gsd-core**:116 项变更(bin/lib 大量 + references 13 份 + workflows 30+ 份 + templates)。新增:`bin/lib/session-store.cjs`、`bin/lib/health-diagnostic-rules/project-skills-budget.cjs`、`references/tdd-gate-dispatch.md`、`references/loop-hook-dispatch.md`、`workflows/execute-phase/steps/tdd-gate-split-dispatch.md`、`scripts/gen-coverage-matrix.cjs`。
- **`references/context-budget.md`:字节相同** → PEAK/GOOD/DEGRADING/POOR 档位与 `workflow.context_guard_mode` 不变 → 我们的 `DEFAULT_THRESHOLDS {50,65,75}` 与「与 GSD 自带档位对齐」口径**无需任何改动**。
- **`gsd-core/bin/gsd-tools.cjs` 变更**:引擎 CLI 入口;skills 调用形状(`node <GSDROOT>/gsd-core/bin/gsd-tools.cjs <verb>`)不预期变化,升级后用 gate A runtime-identity + smoke 验证。
- **package.json**:仅 version + scripts(`regen:derived` / `lint:generated-sync` 增加 `gen-coverage-matrix`)+ overrides(minimatch);engines 无变化。
- **不在捕获面**:`.claude-plugin`(2)、`vscode`(1)→ 忽略。

### 2.4 release notes 与 DSH 相关抽样(已读 Added 首部)

- `workflow.advisor_prefilter`(默认关):询问**Claude Code session advisor** —— Claude 专有机制;DSH 无 advisor,默认关时零影响;开启时在 DSH 无效果(若 milestone 顺手,建议 MIGRATION 差异表补一句「该开关在 DSH 无宿主 advisor,开启无实际效果」,否则留待后续)。
- `/gsd-health` W033(项目技能暴露告警):健康诊断项,DSH 适用。
- 文档 coverage matrix 生成器:上游 CI 内部物,不进 DSH 产物面。
- seed close(`/gsd-capture --seed --close`):纯 `gsd-tools` 能力 → DSH 直接受益。
- **每会话 pause/resume**(`state session-resume` / `state sessions` / `gsd-pause-work` / `gsd-resume-work` / `gsd-next` / statusline 跟随):核心是 gsd-tools 能力 + skills(变更的 4 skills 中 2 个即 pause/resume);statusline 展示部分是 Claude 专有,DSH 上功能照常、只是人类侧没有状态行 —— 与现状一致的通道差异口径。
- TDD 分模型 `model_overrides`:gsd-tools 能力,DSH 适用。
- **loop hooks**(`references/loop-hook-dispatch.md`):`gsd_run loop render-hooks <point>` 引擎级扩展点(discuss/plan/execute/verify/ship 的 pre/post),**不依赖宿主 hook 事件** → DSH 可用,属升级即得的净增益。
- 其余 Changed/Fixed/Removed 段落:留给 milestone 通读全文的 backlog 任务(限流遗留)。

### 2.5 R2 任务清单(建议编号 U1–U7)

- **U1 [取证]** 以 `npm_config_registry=https://registry.npmjs.org` 在线 `npm pack @opengsd/gsd-core@1.24.0` 取 canonical tarball;双哈希与 npmmirror 副本(§2.1 值)逐字节对照;写 `THIRD-PARTY-NOTICES.md` 新行 + 备注行(第 12 行核对日期)更新;`.build-cache/opengsd-gsd-core-1.24.0.tgz` 落位。
- **U2 [版本字面量]** `build.mjs:320` 默认值 → `'1.24.0'`。
- **U3 [构建]** 三档各至少一次、全量至少一次(build: ① `GSD_TARBALL` ② `.build-cache` 完整性门必须触发;④ 在线档双哈希取证,判据只看双哈希——phase 06 BASE-01 先例);gates A/B/C 全绿。
- **U4 [tracked 面联动]**:`package.json:3`(→ `1.24.0-1.dsh022`)、`build/assets/pins.json` `version`、`tests/version.test.mjs:54`、`tests/docs-consistency.test.mjs:138/159/373` 的 `1.23.0-1.dsh022` 字样、README/docs 内版本字样(实测 docs-consistency:373 锚定的 README 句)、`docs/dshmarket/README.md` 复核(72 skills 计数不变)、`docs/MIGRATION.md` 数字与版本字样核对(hook 计数的最终文案与 R1 合并,见 §3.5)。
- **U5 [回归]** 全量测试基线 **77 registered / 68 pass / 0 fail / 9 skip**(环境 skip 为前置现状)。重点:`build-smoke`(copied 76 trees 断言)、`bridge-gate`、`uat-harness`、`pack-contents`、`row-probe`、`plugin-boot`、`compat-matrix`;对 5 个变更 hook + 3 个 lib 做桥接行为回归(uat-harness 的 stdin 载荷模拟惯例)。
- **U6 [验证]** 引擎 smoke:`node gsd-core/bin/gsd-tools.cjs runtime-identity --raw` 自报 `@opengsd/gsd-core@1.24.0`;抽查 1.24 新 verb(如 `gsd_run loop render-hooks execute:pre`、`state sessions`);实机重装插件进测试 profile:72 skills 可加载、`read_context_budget` 正常、一条 guard 拦截 live probe(仿 01-03 Task 2 live probe 先例)。
- **U7 [版本语义]** 决定并记录 `1.24.0-1.dsh022` 命名(过 `build/lib/check-pins.mjs`),THIRD-PARTY-NOTICES 备注行核对日期更新。

### 2.6 R2 风险

- installer staging 残留合并(历史教训)已在管线兜底;升级前仍建议清理 `.gsd-build-tmp/`。
- 1.24 的 `install.js` 若改动 staging 布局,capture 面可能变 → post-staging gate + gate A 双锚兜底,失败留 STAGING 取证。
- 变更 hooks 的 1.24 逻辑更新可能改变拦截语义 → bridge-gate 回归必跑。
- 镜像来源:本机默认 npmmirror,判据始终 = canonical 双哈希(phase 06 WR-01 口径)。

---

## 3. R1:FileChanged 等效补齐(`.planning/config.json` 热重载)

### 3.1 上游语义(gap 定义)

- 上游 `FileChanged` 唯一消费:`hooks.json` 的 `FileChanged | config.json` → `hooks/gsd-config-reload.js`(仅 1 hook)。
- 功能:`.planning/config.json` 被改/建/删时,读新配置并向模型上下文注入「GSD config reloaded (...):runtime / mode / hooks / workflow / models 摘要」;unlink → 「已删除,回退默认」提示;坏 JSON → 「could not be parsed」提示;其它路径的 config.json → 静默;不可读/ENOENT → 静默 exit 0;stdin 8 秒停滞保护;`ON_CRASH=ALLOW` fail-open(#3911)。
- **1.23.0 与 1.24.0 该文件字节相同** → R1 基线 = 升级后 vendored 字节,与 R2 无冲突。

### 3.2 DSH 侧通道选型(证据)

- **hook 通道可用性(已核桥源码 `dsh-hooks-claude-code@0.2.2-rc.5`)**:
  - PostToolUse 输出 `hookSpecificOutput.additionalContext` 被真实消费并注入为模型的 additionalContexts(`src/index.ts:196-201,252-269`);
  - `hookSpecificOutput` 仅认与触发点**同名**的 `hookEventName`(`src/index.ts:175-177` `expectedEventName`)→ **DSH 版适配器必须输出 `hookEventName: "PostToolUse"`**;直接复用上游 `gsd-config-reload.js`(声明 `"FileChanged"`)输出会被桥整块丢弃;
  - PostToolUse payload 含 `tool_name` / `tool_input`(=`exec.arguments` 原样)/ `tool_response` / `cwd` / `session_id` → write|edit 时 `tool_input.file_path` 可得(DSH write/edit 工具参数名即 `file_path`,本会话工具 schema 实测;桥 `src/index.ts:330-335` 转发)。
- **注册面**:`config/gsd-hooks.json`(canonical = `build/assets/gsd-hooks.json`)PostToolUse 已存在 `write|edit` 行(当前挂 `gsd-phase-boundary.sh`,config/gsd-hooks.json:53-56)→ 在该行 hooks 数组**追加第二命令**即可:**matcher 行数保持 14 不变,hook 数 16 → 17**。
- **原生 file-watch 方案(方案 B)未采纳**:DSH 运行时未暴露公开的 workspace file-change 事件(研究期对 DSH checkout grep 无公开 seam);自建 watcher + agent 注入依赖内部 seam,稳定性风险高;收益仅是「外部编辑器改文件」这一窄场景。记录为观察项:DSH 未来若公开 file-watch 事件,再做原生等价。
- **通道盲区(须诚实写进文档)**:
  - ✅ 覆盖:模型经 `write` / `edit` 工具对 `.planning/config.json` 的一切修改 —— GSD 工作流里 `gsd-config` 等改配置正是走工具,主场景成立;
  - ❌ 不覆盖:bash 内 sed/重定向/`rm` 改配置(bash 的 tool_input 无 file_path,不可判定目标);
  - ❌ 不覆盖:外部编辑器/其它进程直改文件(DSH 无宿主事件)。
  → 口径:与 Claude 版相比是「通道平移 + 盲区收窄到非工具修改」,**不宣称完全等价**。

### 3.3 推荐设计(R1-A)

1. **新增 canonical 文件 `build/assets/dsh-config-reload.cjs`**(DSH 方言,不进上游树),规格:
   - stdin 读 JSON(解析失败/无输入 → 静默 exit 0,8s 停滞保护);
   - 守卫:`tool_input.file_path` 的 basename === `config.json` 且 `path.resolve(file_path) === path.resolve(cwd, '.planning', 'config.json')`;不满足 → 静默 exit 0(绝大多数 write|edit 调用的零成本路径);
   - 读取:走 `hooks/lib/config-read.js`(`readConfigFileBounded`,按 1.24 形态;实现时注意 1.24 版 lib 已重构,见 §2.3);ENOENT → 注入「deleted, falling back to defaults」;JSON 解析失败 → 注入「could not be parsed」;
   - 摘要构建:与上游同构(runtime/mode/hooks/workflow/models 行 +「(no notable keys changed)」兜底);
   - 输出:`{"hookSpecificOutput":{"hookEventName":"PostToolUse","additionalContext":"GSD config reloaded (.planning/config.json updated):\n..."}}`;
   - 失败语义:任何异常 → exit 0 静默(fail-open,对齐上游 ON_CRASH=ALLOW)。
2. **构建注入**:build.mjs ⑤ 捕获后 `cp build/assets/dsh-config-reload.cjs → hooks/`(与 `dsh-gsd-suite/run.cjs` 同款;不递增 `counters.copied`,注意 build-smoke 的 76 断言)。
3. **注册表**:`build/assets/gsd-hooks.json` 的 PostToolUse `write|edit` 行 hooks 数组追加 `{ "type": "command", "command": "node \"${CLAUDE_PLUGIN_ROOT}/hooks/dsh-config-reload.cjs\"", "timeout": 5 }`(是否经 run.cjs 转发、timeout 取值由 milestone 计划定,建议 5s;payload 归一化对本 hook 无必要,可直挂)。
4. **验证**:参考 phase 06「live probe」惯例 —— 在测试 profile 里用 `edit` 工具改 `.planning/config.json`,核对注入文本出现;再用 write/edit 改其它文件核对零注入零日志噪声。

### 3.4 测试方案

新增 `tests/hooks-config-reload.test.mjs`(stdin 载荷驱动,无需宿主,沿用 uat-harness 惯例):

| # | 用例 | 期望 |
| --- | --- | --- |
| 1 | 非 config.json 路径 | 静默 exit 0,无输出 |
| 2 | 其它目录的 config.json | 静默 exit 0 |
| 3 | 目标路径(update) | 输出含 `GSD config reloaded` + runtime/mode 行 |
| 4 | 坏 JSON | 输出含 `could not be parsed` |
| 5 | ENOENT | 输出含 `deleted` / `falling back` |
| 6 | envelope | `hookEventName === "PostToolUse"` |
| 7 | stdin 停滞 | 超时静默退出(实现给出测试用超时覆盖 env,默认 8s 与上游同口径) |
| 8 | 异常抛错 | exit 0 |

联动:`tests/docs-consistency.test.mjs` 锚点更新(§3.5 文案)+ 全量回归(基线 77/68/0/9)。gates 不受影响(gate C 只计 skill 标记)。

### 3.5 文档联动(R1+R2 合并后的最终口径)

- **README.md 中英两半「hooks/已知差异」段**:
  - 「16 个 hook / 14 个触发组」→ **「17 个 hook / 14 个触发组」**;
  - 「只有两类事件不触发(PreCompact 与 FileChanged)」→ **「只有 `PreCompact` 一类不触发;`FileChanged`(config.json 热重载)经 PostToolUse `write|edit` 通道等效补齐 —— 覆盖模型经工具的一切修改,盲区为外部编辑器/bash 直改(宿主无 file-watch 事件)」**。
- **docs/MIGRATION.md**:401/835 行「没有 PreCompact、没有 FileChanged」→ 更新为 FileChanged 通道等效口径;hooks 计数(hook 数 17 / matcher 14)与版本字样同步。
- **docs/dshmarket/README.md**:72 skills 计数不变;无 hook 计数表述(复核确认即可)。
- **build/assets/gsd-hooks.json**:新行加注释,说明等效通道与盲区。

### 3.6 未采纳 / 忽略项

- **方案 B(原生 watcher)**:未采纳(§3.2);观察项。
- **更新横幅**:用户裁定忽略(§0.1)。

---

## 4. 合并 milestone 建议(R2 → R1)

- **阶段 1 = R2**(U1–U7 + 全量回归)→ 产出 1.24.0 基线,此时 hooks 计数仍 16、README 差异段只动版本相关字样。
- **阶段 2 = R1**(§3.3/3.4/3.5 全套)→ 产出 17 hooks 基线 + 文档终稿。
- 两需求一次发布、一次全量验证;「仅 PreCompact 不触发」的表述只在阶段 2 完成后才可写入。

## 5. 开放问题(供 milestone discuss)

- **Q1 版本命名**:`1.24.0-1.dsh022` 还是适配序号重置(如 `-0.dsh022`)?需过 `build/lib/check-pins.mjs` 校验面。
- **Q2 R1 hook 进程形态与 timeout**:直挂 node vs 经 run.cjs 归一化;timeout 建议 5s。
- **Q3 注入去抖**:同一 turn 多次 edit config.json 会多次注入摘要;上游 FileChanged 同样多次触发 — 默认不去抖(记录即可)。
- **Q4 差异表口径**:MIGRATION「DSH 只支持五类 hook 事件」是否升级为「事件 × 通道等效矩阵」表述。
- **Q5 SessionStart 构成复查**:上游 SessionStart 为 3 hooks(`gsd-ensure-canonical-path` / `gsd-path-export` / `gsd-check-update`),DSH 侧用 `gsd-check-update` + `gsd-session-state`(community 开关)——升级时顺带复查该决策记录与文档表述。
- **Q6 新 milestone 命名与流程**:由用户启动新 milestone 时定(mm/roadmap 结构)。

## 附录 A:证据与中间产物

- 解包树:`/tmp/dsh-gsd-research/pkg/package`(=1.24.0,经 npmmirror npm pack)、`/tmp/dsh-gsd-research/pkg123/package`(=1.23.0,从本仓 `.build-cache/opengsd-gsd-core-1.23.0.tgz` 解包);`/tmp/dsh-gsd-research/RELEASE-v1.24.0.json|md`(首抓 + 限流记录)。
- 关键证据行:build.mjs:243-263(完整性)、265-311(四档)、318-330(版本字面量)、339-370(staging 前后 gate)、372-415(捕获+覆盖件)、417-432(改写+注入)、434-448(gates);THIRD-PARTY-NOTICES.md:8,12;tests/run-gates.sh(gate A/B/C);桥 src index.ts:175-177、196-201、252-269、330-335;config/gsd-hooks.json:53-56;hooks/gsd-config-reload.js(全 139 行)。
- 本仓当前 git 状态:5 个未提交文件(.gitignore / README.md / context-budget.js / docs/dshmarket/README.md / tests/docs-consistency.test.mjs),属上一轮 README 交付面;本次研究未修改任何仓库文件。
