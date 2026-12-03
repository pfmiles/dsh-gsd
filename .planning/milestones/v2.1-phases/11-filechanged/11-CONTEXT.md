# Phase 11: FileChanged 等效补齐 - Context

**Gathered:** 2026-12-03
**Status:** Ready for planning

<domain>
## Phase Boundary

新增 DSH 方言适配器(canonical `build/assets/dsh-config-reload.cjs`,构建拷贝进 `hooks/`),注册进 PostToolUse `write|edit` 行(第二命令,timeout 5s):会话内 write|edit 命中 `<cwd>/.planning/config.json` 时经 PostToolUse 通道输出 `hookEventName: "PostToolUse"` 的「GSD config reloaded」摘要(runtime / mode / hooks / workflow / models 行),其余任何路径零输出;17 hooks / 14 触发组守恒,失败一律 fail-open exit 0 不阻塞会话;8 用例新测试(stdin 载荷驱动)+ docs-consistency 锚点 + 连跑两次构建字节等值防漂;README 中英两半与 docs/MIGRATION.md 401/835 两半同步「仅 `PreCompact` 不触发;`FileChanged` 经通道等效生效」口径并如实成文盲区。不包含原生 file-watch(方案 B)、PreCompact(需 DSH 上游)、更新横幅(用户裁定不构建)、发布面(Phase 12)。
</domain>

<decisions>
## Implementation Decisions

本次讨论以里程碑级决策委托执行(用户将本里程碑全部决策委托给编排器):以下所有问题——含可逆技术、高代价技术与产品/偏好——均由编排器按候选答案代裁定并逐条入档,无用户现场回答;每条理由末尾标注 reversibility 评级(reversible / costly / one-way)。执行 agent 与计划 agent 不得重新提问,按此档展开。

### Decided autonomously

- [注册与构建注入] Q: "适配器在注册表中直挂 node 还是经 dsh-gsd-suite/run.cjs 转发?" → Selected: "直挂 node '${CLAUDE_PLUGIN_ROOT}/hooks/dsh-config-reload.cjs',不经 run.cjs 转发" — 适配器自解 DSH 方言载荷、tool_name 无需 PascalCase 归一化(预研 §3.3.3「可直挂」),撤销=改注册表一行+row-probe (reversible)
- [注册与构建注入] Q: "PostToolUse write|edit 行第二命令 timeout 取值?" → Selected: "timeout 5s(读取+摘要远小于上限,坏情况由 fail-open 兜底)" — ROADMAP SC2 与预研建议一致,撤销=改一个数字 (reversible)
- [注册与构建注入] Q: "构建拷贝是否递增 counters.copied(build-smoke 的 76 树断言)?" → Selected: "不递增,沿 dsh-gsd-suite/run.cjs 与 ui-frontend-evidence.cjs 覆盖件先例静默 cp 进 hooks/" — 断言面零破坏,撤销=删一行拷贝 (reversible)
- [注册与构建注入] Q: "连跑两次构建字节等值(适配器不被构建抹掉)断言放哪里?" → Selected: "放 build-smoke.test.mjs(真实构建先例在),新版 tests/hooks-config-reload.test.mjs 保持 8 个纯 stdin 用例" — 归属可平移且零契约影响 (reversible)

- [适配器语义] Q: "目标守卫判定口径?" → Selected: "basename === 'config.json' 且 path.resolve(file_path) === path.resolve(cwd, '.planning', 'config.json'),不满足即静默 exit 0" — 沿上游 gsd-config-reload.js 同款双守卫,撤销=改一处纯函数判断 (reversible)
- [适配器语义] Q: "摘要内容与上游同构到什么程度?" → Selected: "与上游同构:runtime / mode / hooks / workflow / models 行 + '(no notable keys changed)' 兜底,读档复用 hooks/lib/config-read.js 的 readConfigFileBounded(1.24 形态)" — 同构消灭自造漂移,撤销=改注入字串 (reversible)
- [适配器语义] Q: "摘要语言用中英哪种?" → Selected: "英文,与上游逐字同构;README 双语只改文档口径、不改摘要语言" — 用户可见措辞按产品类裁定,注入文案仅此一处,撤销=改一处字串 (product; reversible)
- [适配器语义] Q: "同一 turn 多次 edit config.json 是否去抖?" → Selected: "不去抖,每次命中注入一次(与上游 FileChanged 多次触发同口径),如实记录不隐藏" — 无状态实现最简,撤销=加节流逻辑 (reversible)

- [失败语义与保护] Q: "非 JSON / 无输入 / 解析异常 / 不可读一律 exit 0?" → Selected: "是,全路径 fail-open exit 0,绝不阻塞会话" — 与上游 ON_CRASH=ALLOW 及 CFG-03 锁定一致且是全体 DSH 注册 hook 的存活纪律;翻转=改会话阻塞语义并撞全部 8 用例,须协同多文件 (costly)
- [失败语义与保护] Q: "ENOENT 与坏 JSON 的提示文本?" → Selected: "ENOENT → 'deleted, falling back to defaults';坏 JSON → 'could not be parsed';其余(不可读/无关)静默零输出" — SC3 锁定文本,撤销=改一处字串+对应用例 (product; reversible)
- [失败语义与保护] Q: "stdin 停滞保护参数?" → Selected: "默认 8s(与上游同口径)+ 测试用注入覆盖环境变量 GSD_CONFIG_RELOAD_STDIN_TIMEOUT_MS(毫秒)" — 默认值不暴露给用户、env 名本地私用,撤销零成本 (reversible)
- [失败语义与保护] Q: "输出 envelope 字段形态?" → Selected: "恒为 {'hookSpecificOutput':{'hookEventName':'PostToolUse','additionalContext':...}},绝不输出 FileChanged" — 桥按 expectedEventName 同名消费、异名整块丢弃,是桥协议契约;两侧同包发布故改动是单版本协调,但契约定点靠 envelope 用例守卫,不可单侧改 (costly)

- [文档与盲区口径] Q: "README 中英两半 hooks 差异口径?" → Selected: "改为「仅 'PreCompact' 不触发;'FileChanged' 经 PostToolUse 'write|edit' 通道等效生效」+ 盲区(外部编辑器 / bash 直改,宿主无 file-watch 事件)如实成文,计数 16 → 17 hooks / 14 触发组" — SC5 锁定口径,撤销=改两段文案+锚点、一个本地提交 (product 措辞; reversible)
- [文档与盲区口径] Q: "docs/MIGRATION.md 401/835 两半如何同步?" → Selected: "五类宿主事件句保留(宿主事件仍是 5 类、FileChanged 不是第 6 个事件),FileChanged 从句升级为通道等效口径,hooks 计数 17/14 同步,两半成对同波改" — 撤销=改两行+对应锚点 (reversible)
- [文档与盲区口径] Q: "docs/dshmarket/README.md 是否加 hook 计数/等效说明?" → Selected: "不加,仅复核确认(72 skills 计数不变、无 hook 计数表述,预研 §3.5)" — 卖点面最小改动,撤销无成本 (reversible)
- [文档与盲区口径] Q: "新文案是否并入 docs-consistency 锚点钉死防漂?" → Selected: "是,README/MIGRATION 新口径入锚钉死(沿 Phase 8.1 双语文档成对锚定先例);现 docs-consistency 无 hooks 差异段任何锚点,需新增" — 撤销=移除锚点,零运行时影响 (reversible)

### Claude's Discretion

未逐条裁定的执行级细节(适配器内部代码结构、测试辅佐命名、与锁定文本无关的日志措辞)由计划者/执行 agent 在 CFG-01..05 + ROADMAP SC1–5 约束内自行决定;env 名 GSD_CONFIG_RELOAD_STDIN_TIMEOUT_MS 已在档,不得另起名。
</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `build/assets/gsd-hooks.json` — canonical 注册表:PostToolUse `write|edit` 行现挂 gsd-phase-boundary.sh(第 53-56 行),hooks 数组追加第二命令即可;现为 16 hooks / 14 matcher 组(追加后 17/14)
- `build.mjs` ⑤ 捕获 + canonical 覆盖件机制:`hooks/dsh-gsd-suite/run.cjs` 与 `gsd-core/bin/lib/ui-frontend-evidence.cjs` 均从 build/assets/ 拷贝且**不递增 counters.copied**(build-smoke 断 76 树);⑥ rewrite pass 走 hooks/ 树内全部文件
- `hooks/gsd-config-reload.js`(上游 FileChanged 方言,139 行)— 守卫判定、摘要行集、8s stdin 停滞、ON_CRASH=ALLOW 的语义源,DSH 版适配器按它同构转译(hookEventName 换 PostToolUse)
- `hooks/lib/config-read.js` — `readConfigFileBounded`(1.24 形态)供适配器复用读 config
- `tests/uat-harness.test.mjs` / `tests/row-probe.test.mjs` — spawnSync 合成 stdin payload 驱动 hook 的先例,新测试沿此惯例、无需宿主

### Established Patterns
- canonical 资产 + 构建注入纪律:任何要进产树(hooks/ 等 gitignored 树)的自有文件必须落在 build/assets/ 并由 build.mjs 拷贝,否则下一次构建被抹掉(run.cjs 先例,prepack 每次跑 build)
- 守卫 hook 一律经 run.cjs 的 PascalCase 归一化;新适配器是 DSH 方言载荷故直挂,不进归一化通道
- fail-open + exit code 语义沿上游 HOOK_ON_CRASH.ALLOW;静默是零成本主流路径(绝大多数 write|edit 不命中 config.json)
- 防漂移矩阵:docs-consistency 锚点(README/MIGRATION 双语成对)+ build-smoke 产物断言 + 行级 grep 门

### Integration Points
- 桥消费面:`hookSpecificOutput` 仅认与触发点同名的 `hookEventName`(expectedEventName);`additionalContext` 注入为模型额外上下文;PostToolUse payload 含 tool_name / tool_input(exec.arguments 原样)/ tool_response / cwd / session_id,write|edit 参数名即 file_path
- 注册行变更 → 构建期再生成 `config/gsd-hooks.json`(产物 gitignored);matcher 行数 14 不变
- README zh :91 / en :210(现「16 个 hook / 14 触发组、两类事件不触发」)→ CFG-05 改写面;docs/MIGRATION.md :401/:835 差异表两半
- 测试注册面:新增 tests/hooks-config-reload.test.mjs(8 用例)入全量套件;docs-consistency 增 README/MIGRATION 新口径锚点
</code_context>

<specifics>
## Specific Ideas

- 里程碑研究已固化(R1 方案,MILESTONE-PLAN-2026-12-02.md §3 + FEATURES/ARCHITECTURE):适配器规格、注册行形态、8 用例表、文档口径均已定稿,计划不得复研
- 上游 gsd-config-reload.js 在 1.23.0 与 1.24.0 字节相同 → R1 基线 = Phase 10 升级后的 vendored 形态,无返工
- 适配器输出恒为 hookEventName 'PostToolUse'(桥按 expectedEventName 同名消费,复用上游 FileChanged 声明会被整块丢弃)
- 8 用例:目标命中 / 非目标静默 / 跨目录同名校验 / 坏 JSON / ENOENT / envelope 字段 / stdin 停滞(env 覆盖)/ 异常 exit 0
- 盲区口径(CFG-05):模型经 write|edit 的一切修改全覆盖;bash sed/rm 与外部编辑器直改不在覆盖内(宿主无 file-watch 事件),文档如实成文、不宣称完全等价
- 17 hooks / 14 触发组守恒;gates A/B/C 不受影响(gate C 只计 72×1 skill 标记)
</specifics>

<deferred>
## Deferred Ideas

- 原生 file-watch(方案 B)— DSH 未公开 workspace file-change 事件;观察项,待宿主公开事件后再原生化
- PreCompact — DSH 宿主压缩无事件/挂钩点,需等 DSH 上游;read_context_budget 已覆盖大半影响
- 更新横幅(shell-command systemMessage)— 用户裁定不构建:DSH 桥不消费 systemMessage,GSD 在 DSH 随插件版本更新
- 版本命名 1.24.0-1.dsh022 过 check-pins 与发布面三件/发布字节验证 — Phase 12
</deferred>
