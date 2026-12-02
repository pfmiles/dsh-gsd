# Project Research Summary

> Milestone v2.1 — FileChanged 补齐与 GSD 1.24.0 追齐。本目录由预研方案
> [MILESTONE-PLAN-2026-12-02.md](MILESTONE-PLAN-2026-12-02.md) 固化而来(研究期 2026-12-02;
> 证据树在 `/tmp/dsh-gsd-research/`),不再重跑 4-agent 生态研究。

## Executive Summary

两个需求合并为一个里程碑,顺序 R2 → R1:R2 把 gsd-core 从 1.23.0 追齐到 1.24.0
(以构建管线三档取证与全量回归为机器判据);R1 用 PostToolUse `write|edit` 通道补齐
FileChanged 的 DSH 等效(会话中途热重载 `.planning/config.json` 并注入摘要)。
完成后与 Claude Code 版的残余差距收敛到只剩 PreCompact 一类宿主事件。
更新横幅(shell-command)经用户裁定不补。

## Key Findings

### Recommended Stack
- R1/R2 均**零新依赖**:R2 复用既有 build.mjs 管线(四档取件 → 官方 installer
  staging → 4 树白名单捕获 → 改写/注入 → gates A/B/C);R1 只是新增一个单文件
  Node 脚本(canonical build/assets/dsh-config-reload.cjs（planned，Phase 11 新增）,经构建拷贝入 `hooks/`)。
- 关键复用点均已验证:DSH 桥消费 PostToolUse 的 `additionalContext`
  (`dsh-hooks-claude-code@0.2.2-rc.5` src/index.ts:196-201,252-269);
  现有注册面 PostToolUse `write|edit` 行(config/gsd-hooks.json:53-56)直接扩行。

### Expected Features
- R2:NOTICES 1.24.0 行(双哈希)、`build.mjs` 默认版本字面量、tracked 面版本联动、
  5 个变更 hook + 3 个 lib 的桥回归;72 skills/72 commands、context-budget 阈值体系
  均不变(已逐字节核对差异面)。
- R1:write|edit 工具命中 `.planning/config.json` → 注入配置摘要;非目标路径零成本静默;
  fail-open 失败语义与上游 `gsd-config-reload.js` 同构(8s stdin 停滞保护、ON_CRASH ALLOW)。

### Watch Out For
- hook 输出必须声明 `hookEventName: "PostToolUse"`——桥按 `expectedEventName` 丢弃
  异名块,直接复用上游脚本(声明 "FileChanged")会被整体丢弃。
- `hooks/` 树每次构建重建:适配器必须走 canonical 资产 + 构建拷贝步骤。
- 通道盲区:外部编辑器 / bash 直改 config.json 无宿主事件,不可覆盖——文档必须如实标注,
  不宣称完全等价。

## Implications for Roadmap

- **Phase 10(R2 追齐)**:取证 → 版本字面量 → 构建三档 → tracked 联动 → 全量回归。
- **Phase 11(R1 等效补齐)**:canonical 适配器 + 注册行 + 8 条新测试 + 文档口径收口。
- **Phase 12(验证发布)**:版本规则、发布面三件、发布字节验证(沿 v2.0 先例)。

## Sources

- `/tmp/dsh-gsd-MILESTONE-PLAN-2026-12-02.md`(预研方案,含完整证据行号)
- `npm view @opengsd/gsd-core@1.24.0`(shasum/sha512 候选值,待 canonical npmjs 核对)
- `https://github.com/open-gsd/gsd-core/releases/tag/v1.24.0`(release notes)
- `/tmp/dsh-gsd-research/pkg*/package`(1.23.0 / 1.24.0 pristine 解包树,逐字节 diff)

## Verification

✅ 研究固化完成：SUMMARY / STACK / FEATURES / ARCHITECTURE / PITFALLS 五件与
预研原文存档（MILESTONE-PLAN-2026-12-02.md）全部落盘，内容与预研方案一致，
无 gsd:write-continue 截断哨兵；roadmapper 可直接消费本目录。
