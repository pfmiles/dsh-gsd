# Phase 9: 真实验证与发布 - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-01
**Phase:** 9-真实验证与发布
**Areas discussed:** 发布面与顺序, 3091 UAT 触发形态, 回归门与 CI 首绿, web/headless 更新时机

---

## 发布面与顺序

### Q1 — 发布动作边界

| Option | Description | Selected |
|--------|-------------|----------|
| npm 真发+GitHub Release+deprecate 同刻,dshmarket bump 另议 | dshmarket PR 作为独立小任务,不进本 phase 拖进度 | |
| 再加 dshmarket 目录版本 PR | 目录条目版本同步 PR 一步到位 | ✓ |
| 只出候选,发布手动 | 仅同步到候选并提交,对外动作全部手动 | |

**User's choice:** 再加 dshmarket 目录版本 PR
**Notes:** 发布面 = npm 真发 + GitHub Release + `1.20.1-1.dsh022` deprecate 同刻 + dshmarket 版本 PR,四件全入本 phase。

### Q2 — UAT 与发布先后

| Option | Description | Selected |
|--------|-------------|----------|
| 发布在前,UAT 在发布字节上 | 3091 从 registry 换装,发布字节判决;失败→新 rev+deprecate | ✓ |
| 候选先 UAT,绿后再发布 | file: 源码快照先验,发布字节需 checksum 一致性补证 | |
| 从中产物 tgz 先验,publish 最后一步 | npm pack 产物先验后原样上传 | |

**User's choice:** 发布在前,UAT 在发布字节上
**Notes:** v1.0「UAT 在发布字节上」先例;7 分钟传播窗口纪律、一次 404 不判红。

---

## 3091 UAT 触发形态

### Q1 — 跨 50% 触发方式

| Option | Description | Selected |
|--------|-------------|----------|
| 双轨:阈值覆盖预验 + 字面灌内容终证 | 先压门槛快验机制,再按 VER-02 原文灌 ~100k+ tokens 终证 | ✓ |
| 只字面灌大内容跨 50% | 完全按原文,一次性 token 成本高 | |
| 只阈值覆盖 | 省 token,但与 VER-02 原文有距离 | |

**User's choice:** 双轨:阈值覆盖预验 + 字面灌内容终证
**Notes:** 终证以字面跨界为准;两档证据都入 SUMMARY。

### Q2 — 3091 会话驱动方

| Option | Description | Selected |
|--------|-------------|----------|
| 编排器备料,你在 3091 下一次任务 | 用户在场下达一次任务,3091 agent 自驱动,编排器事后取证 | ✓ |
| 尝试 headless 自动驱动,失败回退 | 依赖 DSH headless 可行性,research 确认 | |
| 你全手动,我只取证 | 编排介入最小 | |

**User's choice:** 编排器备料,你在 3091 下一次任务
**Notes:** 狗食路径同 v1.0;3080 只做基建协助。

### Q3 — 宿主同源证据形态

| Option | Description | Selected |
|--------|-------------|----------|
| 探针逐字段对照 + GUI 旁证 | 探针直读 ctx.tokenMeter/sessionProjections 逐字段比对,输出落盘 | ✓ |
| 仅 GUI 报告对照 | 截图/转述弱、不可重跑 | |

**User's choice:** 探针逐字段对照 + GUI 旁证
**Notes:** 一级证据必须机器可重跑(Phase 7 D-15 手法)。

---

## 回归门与 CI 首绿

### Q1 — CI 七格 first-green 闸门力度

| Option | Description | Selected |
|--------|-------------|----------|
| GHA 七格首绿为硬闸 | push 后等新矩阵首次 run 全绿;网络不通则显式挂起 | ✓ |
| 本地七格等价放行,CI 异步 | actionlint + 本地七格为判据,CI 发布后复核 | |
| 折中:push 优先,不通挂起 | 本地必绿,同时尽力 push | |

**User's choice:** GHA 七格首绿为硬闸
**Notes:** 七格形态从未在 GHA 跑过(历史 6 次绿全是旧四格);不冒充绿。

### Q2 — README DOC-01 状态句

| Option | Description | Selected |
|--------|-------------|----------|
| 顺手收 DOC-01 状态句 | 发布叙事真实,SC3 同频本含此处 | ✓ |
| 不收,留 backlog | 仅做版本串同步 | |

**User's choice:** 顺手收 DOC-01 状态句
**Notes:** ——

---

## web/headless 更新时机

### Q1 — 主 profile 升级时点

| Option | Description | Selected |
|--------|-------------|----------|
| milestone 收尾时另装主 profile | 照 v1.0 DEV 惯例,本 phase 只动 3091 | ✓ |
| headless 先升,web 推到你重启时 | 分轨升级 | |
| 发布后立刻双升 | 会原地重启打断当前 3080 会话 | |

**User's choice:** milestone 收尾时另装主 profile
**Notes:** web = 当前会话所在 profile,本 phase 零触碰。

---

## Claude's Discretion

- npm publish / GitHub Release / dshmarket PR 的回执门、tag 与提交组织
- 双轨 UAT 探针脚本落法与证据文件布局
- CI 首绿等待期间的并行安排(先跑本地 VER-03 全量回归门)
- CHANGELOG 发布条目粒度与日期、README 具体措辞(约束:docs-consistency 锚同步、双语)

## Deferred Ideas

- 启动时对未实测 dsh 版本打 advisory 日志(08.1 候选加固)
- CI ①② live 用例设 `DSH_UAT_LIVE`(Backlog 在册,另行裁决)
- web/headless 升级 → milestone 收尾动作
- code-review open advisory IN-01/02/03、`0.0.0-stage` E404 无果项
