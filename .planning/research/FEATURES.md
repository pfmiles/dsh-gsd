# Feature Research

> Milestone v2.1 — 来自预研文档固化(源:MILESTONE-PLAN-2026-12-02.md §2.3/§3.2)。

## Feature Landscape

### Table Stakes (Users Expect These)
- **GSD 1.24.0 追齐整体完成**:版本三档取证(① GSD_TARBALL ② .build-cache ④ npm pack)
  双哈希逐字节一致、fetched==staged==1.24.0、gates A/B/C 重建即绿、全量回归 fail 0。
- **FileChanged 等效生效**:模型经 write/edit 改 `.planning/config.json` 后,会话上下文
  立即注入「GSD config reloaded」摘要(runtime/mode/hooks/workflow/models 行);
  坏 JSON / 删除 / 非目标路径各有对应行为或静默。
- **注册面守恒**:17 hooks / 14 触发组(matcher 行不变);所有既有守卫行为不受影响。

### Differentiators (Competitive Advantage)
- 与 Claude Code 版残余差距收敛到**仅 PreCompact 一类宿主事件**(其余已全对齐或
  通道等效);config.json 热重载是最后一个"能直接启动补齐"的 hook 面。

### Anti-Features (Commonly Requested, Often Problematic)
- 原生 file-watch(方案 B):收益仅覆盖外部编辑器改文件,依赖 DSH 未公开的内部 seam → 不做。
- 更新横幅(shell-command systemMessage):DSH 桥不支持 systemMessage;GSD 在 DSH 随插件
  版本更新,横幅无存在意义(用户裁定)。
- `advisor_prefilter` 类 Claude 专有机制:DSH 无 session advisor → 默认关零影响,不实现。

## Complexity Notes
- R2 的复杂度在取证与回归面(差异清点已预研完成:387 项 diff,关键面零变化——
  72 skills、hooks 注册表、context-budget.md 均不变)。
- R1 的复杂度集中在桥协议细节(hookEventName 约束)与构建再生面(canonical 资产)。
