# Phase 8: skill 接线与分层文档 - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-30
**Phase:** 8-skill 接线与分层文档
**Areas discussed:** 三级处置的力度与文案, 接线落点与防护, 80% 兜底叙述的诚实度, /gsd-health 自检的证据形态

---

## 三级处置的力度与文案

| Option | Description | Selected |
|--------|-------------|----------|
| 维持现表 | ok/notice/warn/critical/unavailable 五档处置逐字不动；只告知不硬拦已由 Out of Scope 锁死 | ✓ |
| 向原生 context_guard 靠齐 | notice 只提示收敛、warn/critical 才给落盘+换会话建议，文案援引 /gsd-pause-work | |
| 改 critical 措辞为「建议」 | critical 写明「建议停止新波、写盘请用户确认」 | |

| Option | Description | Selected |
|--------|-------------|----------|
| 字面语义：波界+阶段门 | 每波界与每阶段门各调一次，不加计划内节点 | ✓ |
| 计划内重大节点也调 | review/verifier/regression gate 前也调，证据更密但 token 开销大 | |
| 仅波界各调一次 | 最省 | |

| Option | Description | Selected |
|--------|-------------|----------|
| 写明「由用户开新会话」 | notice/warn 行注明主体（agent 无自换会话能力） | ✓ |
| 维持现有表述 | 「腾挪到新会话」不写主体 | |

| Option | Description | Selected |
|--------|-------------|----------|
| skill 侧只中文 | level 值/工具名保持英文；双语由 README 承担 | ✓ |
| 注入文案中英双语 | 体积翻倍、双处同步成本高 | |

**User's choice:** 四题全走推荐项。
**Notes:** 用户在全选灰区后先用 freeform 追问「这个 phase 究竟做什么 / 阈值含义」，遂补充解释：50/65/75 是工具分档（advisory），~80% 是宿主压缩点（插件只读不控），0-30/30-50/50-70/70+ 是 GSD 1.23.0 引擎自带刻度——三把尺子并存。随后追问「phase8 对原版 gsd 的更改是否必要 / 是否是对接 claude hooks 的必须步骤」：澄清为——不改原版（构建期合成），必要性来自 DSH 无 PreCompact 类上下文事件 hook，唯一合法出口是「工具 + 文案纪律」；与 claude hooks 桥接（v1.0 已交付、Phase 8.1 只管声明权）是两条互不相交的轴。

---

## 接线落点与防护

| Option | Description | Selected |
|--------|-------------|----------|
| 维持文末独立章节 | 零侵入、构建期 strip+re-add 幂等 | ✓ |
| 文末章节 + 正文检查点指针 | 各 CHECKPOINT 可见但侵入上游、升级 merge 成本 | |
| 文末章节 + 节内自述引导 | 不改上游正文，文首引导定位 | |

| Option | Description | Selected |
|--------|-------------|----------|
| docs-consistency 加锚句断言 | README 中英双层分工段防漂移，漂移必红 | ✓ |
| 只靠 build-smoke 现状 | build-smoke 3×1 marker 已有，README 靠人眼 | |

| Option | Description | Selected |
|--------|-------------|----------|
| 维持现行为 | 目标 skill 缺失时 console.error 警告 + build-smoke 兑底，不判构建失败 | ✓ |
| 缺失判构建失败 | 更硬但上游改名会造成不必要发布阻塞 | |

**User's choice:** 三题全走推荐项。
**Notes:** 用户追问「后续 GSD 升级这些添加会不会丢」：据此确认并写进 CONTEXT——注入是构建期重放（每次全新 staging + 重放），插件增量只维护在 build.mjs 一处，升级不丢；上游改名/删除由 build-smoke 兑底、发版前必被发现。

---

## 80% 兜底叙述的诚实度

| Option | Description | Selected |
|--------|-------------|----------|
| 补短限定词双语同步 | 「ratio 空间估算、偏乐观、只作参考」写入 README 双语 + 注入表，消除与 Phase 7 D-13 冲突 | ✓ |
| 维持现状不动文案 | 准确定义只留 code 注释与 07-CONTEXT | |

| Option | Description | Selected |
|--------|-------------|----------|
| 写入理由句 | critical 行解释「真实压缩点受 headroom 拖累可能早于 ~80%，75 是安全余量」 | ✓ |
| 只补字段限定不写理由 | critical 行保持现值 | |

| Option | Description | Selected |
|--------|-------------|----------|
| 写入 README 双语 | 「128k 实约 42%」作例证（Phase 7 实测推导，佐证偏乐观） | ✓ |
| 不写具体数字 | 避免 headroom 变化后数字过时 | |

**User's choice:** 三题全走推荐项。
**Notes:** 无。附带约束进 CONTEXT：42% 数字随宿主配置漂移，宿主升级时与 check-pins 同步复核，docs-consistency 锚句会把过时值暴露为红。

---

## /gsd-health 自检的证据形态

| Option | Description | Selected |
|--------|-------------|----------|
| 静态+安装证据留真跑给 P9 | build-smoke 3-marker + 一次性 profile 安装 + 工具表探针（沿用 07 D-15）；真跑留 Phase 9 VER-02 | ✓ |
| Phase 8 就真跑一次 | headless 真跑 /gsd-health；需凭据、历史有 MISSING_CREDENTIAL 障碍 | |

| Option | Description | Selected |
|--------|-------------|----------|
| 文案点名三子项 | 注入段逐字点名工具注册 / tokenMeter 可用 / 当前读数，与 CTX-06 逐字可判 | ✓ |
| 维持现状隐含覆盖 | 现文案（未注册写明 + available:false 写 reason）不动 | |

| Option | Description | Selected |
|--------|-------------|----------|
| 固定小节标题便于判定 | 报告含固定 `## Context self-check` 段（产物可 grep）；unavailable 也照常落段写 reason | ✓ |
| 维持现状裁量 | 「在报告里加一节」标题由 agent 定 | |

**User's choice:** 三题全走推荐项。
**Notes:** 无。

---

## Claude's Discretion

- docs-consistency 锚句具体措辞/条数与注入表关键词选择（约束：漂移必红、双语同步）
- 注入文案按 D-03/D-08/D-09/D-12 语义改写后的精确中文措辞
- 各 plan 拆波与证据格式（沿用 Phase 6/7 纪律）

## Deferred Ideas

- 真跑 /gsd-health + 灌内容跨 50% advisory 触发 → Phase 9
- engine 原生 context_guard_mode 与本工具三级的优先级整合 → 不在本 phase
- hooks 桥接声明权 + README 版本对照表 → Phase 8.1
- 5 条 open Info findings（06/07）→ 用户未授权
