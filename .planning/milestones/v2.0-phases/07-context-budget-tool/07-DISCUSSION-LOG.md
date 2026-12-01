# Phase 7: 上下文读数工具 - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-28
**Phase:** 07-上下文读数工具
**Areas discussed:** SC1 证据面（重启时机）, `source` 字段语义, `level` 4 档还是 5 档, wiring 层与单调性

---

## SC1 证据面（重启时机）

| Option | Description | Selected |
|--------|-------------|----------|
| 一次性 profile + 新会话 | 不动 3091；新建临时 profile 以 `file:$PWD` 装源码，在新会话里列工具表并真调一次 | ✓ |
| 临时端口起第二实例 | `--port 3092` 起第二个实例验证；更接近真机，但要新进程、要管端口，且同样得重载才生效 | |
| 现在就重启 3091 | `kill 27841` 后重拉 3091；当场可见工具，但预支 Phase 9 且改变当前会话工具表 | |
| 不做运行时，只用静态 row | 只用 `--dump-config` + 单测；SC1 的"运行时可见"实际未证 | |

| Option | Description | Selected |
|--------|-------------|----------|
| `file:$PWD` 源码目录 | 与 gsdtest 现有依赖形态一致，证明"改源码 → 重装 → 工具出现"这条链 | ✓ |
| 装已构建的 tarball | 更接近真实用户路径，但证明的是产物而非源码 | |
| 两档都验 | 证据最厚，但多一轮安装与拆除 | |

| Option | Description | Selected |
|--------|-------------|----------|
| 退到「真调一次」作证 | 宿主若不打印工具名，改为在新会话里真调工具、返回真读数，并记录该局限 | ✓ |
| 记为 gap 交 Phase 9 | SC1 在 Phase 7 只算 partial | |
| 阻塞并上报 | 认为"宿主不提供工具表可观测面"本身即阻塞 | |

**User's choice:** 三次均选推荐项。
**Notes:** 决定性的时间事实是 3091 起于 11-27 14:55:25，早于工具文件的 17:50/18:00 —— 当前会话看不到工具是加载时机问题，不是代码问题。

---

## `source` 字段语义

| Option | Description | Selected |
|--------|-------------|----------|
| 来源服务 | 值域 `tokenMeter` / `sessionProjections` / `both` / `none`；能解释 `projectedTokens` 为何缺席 | ✓ |
| 新鲜度 | 值域 `live` / `unavailable`；与既有 `available` 布尔几乎重叠 | |
| 宿主+版本的来源串 | 如 `tokenMeter@0.2.2-rc.5`；把版本串焊进返回值，与 Phase 6 D-05 冲突 | |
| 你决定 | 交 Claude 按"来源服务"实现 | |

| Option | Description | Selected |
|--------|-------------|----------|
| `source:'none'` | 与 `available:false` + `reason` 三者并存 | ✓ |
| 省略该字段 | 会制造一个"有条件的必选字段" | |
| `source:'unavailable'` | 与 `level` 取值集合重叠，两字段耦合 | |

| Option | Description | Selected |
|--------|-------------|----------|
| 并入现有 4 条 | 塞进 ②正常路径 / ③降级路径，`BUILD.md:16` 的 58 不动 | ✓ |
| 新增用例并改 58 | 证据更清楚，但要动活体计数 | |
| 新增用例但不改计数 | 造成"59 条但文档写 58/58"的中间态 | |

**User's choice:** 三次均选推荐项。
**Notes:** `source` 是纯函数入参，由纯函数在两条降级路径上强制为 `'none'`。

---

## `level` 4 档还是 5 档

| Option | Description | Selected |
|--------|-------------|----------|
| 保留 5 档 | 代码 `LEVELS`、schema enum、execute-phase 技能表三处已一致 | ✓ |
| 收窄到 4 档 | 与 CTX-01 原文对齐，但要改 schema enum 与技能表两处 | |
| 4 档 + 额外布尔 | 引入 `hasReading`，与 `available` 收益重叠 | |

| Option | Description | Selected |
|--------|-------------|----------|
| 追加带日期注记 | 不改原句，在 CTX-01 后追加前向注记说明第 5 档（仓内 v1.0 惯例） | ✓ |
| 改写原句 | 直接把闭集改为 5 档，改动已签字判据 | |
| 不改只记差异 | 只在 CONTEXT 记"已知判据-实现差异" | |

| Option | Description | Selected |
|--------|-------------|----------|
| 工具层捕获并降级 | `normalizeThresholds` 仍抛 `RangeError`，`execute()` 包 try/catch 转为 `available:false` | ✓ |
| 纯函数改为静默修正 | 顺序颠倒时静默排序，会改变模型给的意图 | |
| 保持现状抛错 | 矛盾入参即一次工具调用失败，违背 CTX-03 降级精神 | |

**User's choice:** 三次均选推荐项。
**Notes:** 发现 `execute()` 未接住 `normalizeThresholds` 的 `RangeError`，这是 CTX-03 未点名的同类漏洞。

---

## wiring 层与单调性

| Option | Description | Selected |
|--------|-------------|----------|
| 决策逻辑下移到纯函数模块 | 新增 host-free 函数，`context-budget-tool.js` 只剩 `defineTool` + 薄调度 | ✓ |
| 保持现状，只靠运行时探针 | 改动最小，但错误分支难以在真机稳定触发 | |
| 造 stub 宿主包直接测 wiring | 能测真实 wiring，但测试基建变重、与 CI 安装形态耦合 | |

| Option | Description | Selected |
|--------|-------------|----------|
| 断言语义 | 插件不缓存不记忆，用一次性 profile 连调 3 次 + 两会话各 1 次来证明 | ✓ |
| 保证语义（插件纠偏） | 内部记 `last-usedPct` 取 max；会在宿主压缩后回退时掩盖真实读数 | |
| 只写文档不证 | CTX-02 后半句无人见证 | |

| Option | Description | Selected |
|--------|-------------|----------|
| 允许加用例，同提交改 58 | 新逻辑需要自己的用例（阈值矛盾/服务缺失/投影抛错/source 三态） | ✓ |
| 冻结 58，全部并入 | 计数稳定，但单条用例会变成"测五个行为" | |
| 新增独立测试文件 | 分层最清楚，但宿主包缺失时多一条 skip | |

**User's choice:** 三次均选推荐项。
**Notes:** `require.resolve('@deepseek-ai/dsh-tools')` → `MODULE_NOT_FOUND`（仓库有 `node_modules` 但无宿主包），这是本 phase 要写的代码正好落在唯一测试盲区的直接原因。

---

## Claude's Discretion

无。四块灰区共 12 个决策点全部由用户逐条选定，没有任何"你决定"的项。

## Deferred Ideas

讨论末尾浮现两块，用户选择**写进 CONTEXT 交 research**，不现在聊：

1. **`compactionRatio` / `remainingToCompactionPct` 的承保** —— `HARNESS_COMPACTION_RATIO = 0.8` 是硬编码假设值（宿主 `dsh-compaction-basic` 的默认 `thresholdRatio`，插件读不到实际配置）。留 / 去 / 标为假设值，待研究。
2. **`exec.agent.session` 在子代理里的归属** —— 子代理调用该工具时拿到的是自己的会话还是父会话？决定"跨会话不串值"的证据设计。属宿主源码问题，研究比追问用户合适。

另有三条既有 backlog 明确不在本 phase 复活：`BUILD.md:179` 的 022 行 rc.1 遗留、`build.mjs:317` 的陈旧注释、README 回滚死链。