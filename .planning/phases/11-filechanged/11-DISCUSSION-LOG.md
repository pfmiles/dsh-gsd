# Phase 11: FileChanged 等效补齐 - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-03
**Phase:** 11-FileChanged 等效补齐
**Areas discussed:** 注册与构建注入, 适配器语义, 失败语义与保护, 文档与盲区口径
**Mode:** 里程碑级决策委托 — 用户将本里程碑全部决策委托给编排器;所有问题未向用户提问,候选答案由编排器代裁定并逐条入档,每条附 reversibility 评级。

---

## 注册与构建注入

| Option | Description | Selected |
|--------|-------------|----------|
| Q1 直挂 node | 适配器自解 DSH 方言载荷,tool_name 无需 PascalCase 归一化,少一层 spawnSync(预研 §3.3.3「可直挂」) | ✓ |
| Q1 经 run.cjs 转发 | 与其它 guard 同归一化通道;payload 归一化对本 hook 无必要 | |
| Q2 timeout 5s | ROADMAP SC2 与预研建议一致,坏情况由 fail-open 兜底 | ✓ |
| Q2 timeout 10s | 与 context-monitor 同档,偏保守、拖慢无谓 | |
| Q3 递增 counters.copied | 显式计数;会红 build-smoke 的 76 树断言 | |
| Q3 不递增 counters.copied | 沿 run.cjs / ui-frontend-evidence.cjs 覆盖件先例,断言面零破坏 | ✓ |
| Q4 字节等值断言放新测试文件 | 8 用例文件混入真实构建,慢且跨职责 | |
| Q4 字节等值断言放 build-smoke | 真实构建先例在、产物断言归属清晰 | ✓ |

**User's choice:** 无用户提问(委托模式,编排器代裁定)。
**Notes:** 注册行形态 = PostToolUse `write|edit` 行 hooks 数组追加 `{ "type": "command", "command": "node ${CLAUDE_PLUGIN_ROOT}/hooks/dsh-config-reload.cjs", "timeout": 5 }`;matcher 行数 14 不变,hook 数 16 → 17。

---

## 适配器语义

| Option | Description | Selected |
|--------|-------------|----------|
| Q1 双守卫(basename + resolve == cwd/.planning/config.json) | 沿上游 gsd-config-reload.js 同款,跨目录同名 config.json 零误报 | ✓ |
| Q1 仅 basename | 误报 node_modules 等无关 config.json | |
| Q2 摘要与上游同构(runtime/mode/hooks/workflow/models + no notable keys changed 兜底) | 消灭自造漂移,复用 hooks/lib/config-read.js | ✓ |
| Q2 自造精简摘要 | 与上游语义分叉,无收益 | |
| Q3 摘要英文逐字同上游 | 注入文案仅此一处;README 双语只改文档口径 | ✓ |
| Q3 摘要中英双语 | 额外维护面,上游无此先例 | |
| Q4 不去抖(每次命中注入) | 与上游 FileChanged 多次触发同口径,无状态最简 | ✓ |
| Q4 单 turn 去抖 | 引入状态/计时器,fail-open 纪律反被削弱 | |

**User's choice:** 无用户提问(委托模式,编排器代裁定)。
**Notes:** 非目标路径是主流:绝大多数 write|edit 不命中,守卫不满足即静默 exit 0 零输出。

---

## 失败语义与保护

| Option | Description | Selected |
|--------|-------------|----------|
| Q1 全路径 fail-open exit 0 | 沿上游 ON_CRASH=ALLOW 与 CFG-03,守卫纪律不动摇 | ✓ |
| Q1 部分路径非零退出 | 会阻塞会话,撞坏全部守卫信誉 | |
| Q2 ENOENT → deleted, falling back to defaults / 坏 JSON → could not be parsed | SC3 锁定文本,实测锚可断言 | ✓ |
| Q2 空白提示 | 丢失配置事故可见性 | |
| Q3 stdin 8s + env 覆盖 GSD_CONFIG_RELOAD_STDIN_TIMEOUT_MS | 默认同上游口径,测试注入毫秒级 | ✓ |
| Q3 无停滞保护 | 桥 kill 后报 hook error,噪声 | |
| Q4 envelope 恒为 hookEventName: PostToolUse | 桥按 expectedEventName 同名消费;复用 FileChanged 声明会被整块丢弃 | ✓ |
| Q4 输出 FileChanged(直用上游字节) | 被 DSH 桥丢弃,功能为零 | |

**User's choice:** 无用户提问(委托模式,编排器代裁定)。
**Notes:** envelope 与 fail-open 是两条契约面(桥协议 + 会话安全),评级 costly;envelope 用例 + 全量 exit-0 用例双锚守卫。

---

## 文档与盲区口径

| Option | Description | Selected |
|--------|-------------|----------|
| Q1 README 两半改「仅 PreCompact 不触发;FileChanged 经 PostToolUse write\|edit 通道等效生效」+ 盲区成文(外部编辑器 / bash 直改,宿主无 file-watch 事件) | SC5 锁定口径,如实不宣称完全等价;计数 16→17 hooks / 14 触发组 | ✓ |
| Q1 保留「两类事件不触发」 | 与 CFG-05 矛盾,等于把已补齐功能写成缺口 | |
| Q2 MIGRATION 401/835 两半同步:五类宿主事件句保留、FileChanged 从句升级为通道等效口径 | 事实准确:FileChanged 不是第 6 个宿主事件,是通道等效 | ✓ |
| Q2 自顾改一半 | 双语对不上,docs-consistency 双语成对守卫会红 | |
| Q3 dshmarket/README 不复核、不新增 hook 计数 | 卖点面最小改动,72 skills 不变 | ✓ |
| Q3 追加等效说明 | 超出 dshmarket 卖点形态,预研 §3.5 定为复核即可 | |
| Q4 新口径并 docs-consistency 锚点钉死 | 沿 Phase 8.1 D-04 先例;现无 hooks 差异段锚点,需新增 | ✓ |
| Q4 不入锚点 | 文档与实现漂移无门 | |

**User's choice:** 无用户提问(委托模式,编排器代裁定)。
**Notes:** README zh :91 / en :210、MIGRATION :401/:835 两半成对同波改,不可单半。

---

## Decided autonomously

[auto] [注册与构建注入] — Q: "适配器在注册表中直挂 node 还是经 dsh-gsd-suite/run.cjs 转发?" → Selected: "直挂 node '${CLAUDE_PLUGIN_ROOT}/hooks/dsh-config-reload.cjs',不经 run.cjs 转发" (reversible — 委托裁定: 适配器自解 DSH 方言载荷、无需 PascalCase 归一化,撤销=改注册表一行+row-probe)
[auto] [注册与构建注入] — Q: "PostToolUse write|edit 行第二命令 timeout 取值?" → Selected: "timeout 5s" (reversible — 委托裁定: ROADMAP SC2 与预研一致,撤销=改一个数字)
[auto] [注册与构建注入] — Q: "构建拷贝是否递增 counters.copied(build-smoke 的 76 树断言)?" → Selected: "不递增,沿 run.cjs 与 ui-frontend-evidence.cjs 覆盖件先例静默 cp 进 hooks/" (reversible — 委托裁定: 断言面零破坏,撤销=删一行拷贝)
[auto] [注册与构建注入] — Q: "连跑两次构建字节等值断言放哪里?" → Selected: "放 build-smoke.test.mjs,hooks-config-reload.test.mjs 保持 8 个纯 stdin 用例" (reversible — 委托裁定: 归属可平移且零契约影响)
[auto] [适配器语义] — Q: "目标守卫判定口径?" → Selected: "basename === 'config.json' 且 path.resolve(file_path) === path.resolve(cwd, '.planning', 'config.json')" (reversible — 委托裁定: 沿上游同款双守卫,撤销=改一处纯函数判断)
[auto] [适配器语义] — Q: "摘要内容与上游同构到什么程度?" → Selected: "与上游同构: runtime/mode/hooks/workflow/models 行 + '(no notable keys changed)' 兜底,复用 readConfigFileBounded" (reversible — 委托裁定: 同构消灭自造漂移,撤销=改注入字串)
[auto] [适配器语义] — Q: "摘要语言用中英哪种?" → Selected: "英文,与上游逐字同构;README 只改文档口径不改摘要语言" (product; reversible — 委托裁定: 用户可见措辞按产品类裁定,注入文案仅此一处)
[auto] [适配器语义] — Q: "同一 turn 多次 edit config.json 是否去抖?" → Selected: "不去抖,每次命中注入一次,如实记录不隐藏" (reversible — 委托裁定: 与上游多次触发同口径,无状态最简)
[auto] [失败语义与保护] — Q: "非 JSON / 无输入 / 解析异常 / 不可读一律 exit 0?" → Selected: "是,全路径 fail-open exit 0,绝不阻塞会话" (costly — 委托裁定: 与 CFG-03 锁定一致且是全体守卫存活纪律,翻转=改会话阻塞语义并撞全部 8 用例)
[auto] [失败语义与保护] — Q: "ENOENT 与坏 JSON 的提示文本?" → Selected: "ENOENT → 'deleted, falling back to defaults';坏 JSON → 'could not be parsed';其余静默零输出" (product; reversible — 委托裁定: SC3 锁定文本,撤销=改一处字串+对应用例)
[auto] [失败语义与保护] — Q: "stdin 停滞保护参数?" → Selected: "默认 8s + 测试注入覆盖环境变量 GSD_CONFIG_RELOAD_STDIN_TIMEOUT_MS" (reversible — 委托裁定: 默认同上游口径、env 名本地私用,撤销零成本)
[auto] [失败语义与保护] — Q: "输出 envelope 字段形态?" → Selected: "恒为 hookSpecificOutput + hookEventName 'PostToolUse' + additionalContext,绝不输出 FileChanged" (costly — 委托裁定: 桥按 expectedEventName 同名消费、异名整块丢弃,两侧同包发布但契约定点靠 envelope 用例守卫)
[auto] [文档与盲区口径] — Q: "README 中英两半 hooks 差异口径?" → Selected: "「仅 'PreCompact' 不触发;'FileChanged' 经 PostToolUse 'write|edit' 通道等效生效」+ 盲区如实成文,计数 16→17 hooks / 14 触发组" (product 措辞; reversible — 委托裁定: SC5 锁定口径,撤销=改两段文案+锚点、一个本地提交)
[auto] [文档与盲区口径] — Q: "docs/MIGRATION.md 401/835 两半如何同步?" → Selected: "五类宿主事件句保留、FileChanged 从句升级为通道等效口径,17/14 计数与版本字样同步,两半成对同波改" (reversible — 委托裁定: 撤销=改两行+对应锚点)
[auto] [文档与盲区口径] — Q: "docs/dshmarket/README.md 是否加 hook 计数/等效说明?" → Selected: "不加,仅复核确认 72 skills 不变、无 hook 计数表述" (reversible — 委托裁定: 卖点面最小改动,撤销无成本)
[auto] [文档与盲区口径] — Q: "新文案是否并入 docs-consistency 锚点钉死防漂?" → Selected: "是,沿 Phase 8.1 D-04 先例入锚;现无 hooks 差异段锚点,需新增" (reversible — 委托裁定: 撤销=移除锚点,零运行时影响)

## Claude's Discretion

未逐条裁定的执行级细节(适配器内部代码结构、测试辅佐命名、与锁定文本无关的日志措辞)由计划者/执行 agent 在 CFG-01..05 + ROADMAP SC1–5 约束内自行决定;env 名 GSD_CONFIG_RELOAD_STDIN_TIMEOUT_MS 已锁定。

## Deferred Ideas

- 原生 file-watch(方案 B)— DSH 未公开 workspace file-change 事件;待宿主公开事件后再原生化
- PreCompact — DSH 宿主压缩无事件/挂钩点,需等 DSH 上游
- 更新横幅 — 用户裁定不构建(DSH 桥不消费 systemMessage)
- 版本命名与发布面三件 — Phase 12
