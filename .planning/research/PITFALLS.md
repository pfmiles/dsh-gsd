# Pitfalls Research

> Milestone v2.1 — 来自预研文档固化(源:MILESTONE-PLAN-2026-12-02.md §2.6/§3)。

## Critical Pitfalls

### Pitfall 1: 直接复用上游 gsd-config-reload.js 会被桥整体丢弃
DSH 桥对 `hookSpecificOutput` 只认与触发点同名的 `hookEventName`
(src/index.ts:175-177 expectedEventName)。上游脚本声明 "FileChanged",在 PostToolUse
通道输出会被丢弃。
**Prevention:** DSH 方言适配器,输出恒为 `hookEventName: "PostToolUse"`;测试第 6 条
显式断言该字段。

### Pitfall 2: 手改 hooks/ 产树会被下一次构建抹掉
hooks/ 是构建再生树(gitignored)。所有 DSH 专属件必须落在 `build/assets/` canonical
+ build.mjs 拷贝步骤,否则静默消失(先例:dsh-gsd-suite/run.cjs 的 MODULE_NOT_FOUND 事故)。
**Prevention:** 适配器进 build/assets + 拷贝步;构造后跑两次构建字节等值断言(phase 05 D-10-5 先例)。

### Pitfall 3: installer staging 残留导致 fetched/staged 版本分裂
官方 installer 会读 HOME 既有安装记录"合并"旧树(2026-11-27 实测 fetched 1.23.0 /
staged 1.20.1)。**Prevention:** 管线已有的 fakehome + post-staging gate(VERSION 双锚)
兜底;升级前额外清理 `.gsd-build-tmp/`。

### Pitfall 4: NOTICES 行的哈希必须是 canonical 值
本机默认镜像 npmmirror;预研捕获的 1.24.0 哈希只是候选。**Prevention:** 取证步骤显式
`npm_config_registry=https://registry.npmjs.org npm pack` 后双哈希逐字节对照再写入 NOTICES
(镜像只作锚定,判据是字节);fail-closed exit 2 已内建。

### Pitfall 5: 通道盲区必须如实成文
PostToolUse 通道只看 write/edit 工具参数;外部编辑器/bash(sed/rm)直改 config.json
无任何宿主事件。**Prevention:** 文档口径写「通道等效 + 盲区",不宣称完全等价;测试把
bash 不覆盖写成已知限制。

### Pitfall 6: 本仓 commit 校验 hook 是关闭的
`.planning/config.json` 未设 `hooks.community`,validate-commit 默认 no-op(断言过的
开放项,不要顺手"修"它);推送走 gh HTTPS credential,SSH key 对本账号无效。
