# Architecture Research

> Milestone v2.1 — 来自预研文档固化(源:MILESTONE-PLAN-2026-12-02.md §2.2/§3.3)。

## Standard Architecture

### System Overview
现有插件 = cordis 应用(index.js:skills provider + read_context_budget 工具)+ bundle
patch 挂载的 hooks 桥(bridge.js)+ 构建产树(skills/gsd-core/hooks/config/scripts,
全部 gitignored,由 `node build.mjs` 从 gsd-core tarball 再生)。本里程碑完全沿用:
- R2 只改输入(版本字面量 + NOTICES 行)→ 重跑管线;
- R1 加一个 canonical 资产 + 一个注册行 → 由管线拷贝进产树。

### Integration Points(R1)
1. **canonical 资产** `build/assets/dsh-config-reload.cjs`(DSH 方言适配器);
2. **构建拷贝步** build.mjs ⑤ 捕获后 cp → `hooks/`(先例:dsh-gsd-suite/run.cjs);
3. **注册行** `build/assets/gsd-hooks.json` 的 PostToolUse `write|edit` 行 hooks 数组
   追加第二命令(timeout 5s)→ 构建期再生成 config/gsd-hooks.json。

### Data Flow(R1)
DSH `edit`/`write` 工具调用 → 桥 `tools/post-execute` → PostToolUse hook
(stdin payload:tool_name/tool_input.file_path/cwd)→ 适配器守卫判断
(basename + resolve == `<cwd>/.planning/config.json`)→ 读 config(复用
hooks/lib/config-read.js)→ 构建摘要 → 输出 `{hookSpecificOutput:{hookEventName:
"PostToolUse", additionalContext}}` → 桥注入为模型 additionalContext。

## Recommended Build Order
1. R2 先行:升级 + 回归 → 1.24.0 基线;
2. R1 在 1.24.0 产树之上实施(适配器+注册+测试+文档);
3. 发布验证(版本规则/发布面三件/字节验证)。
