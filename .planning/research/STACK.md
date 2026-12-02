# Stack Research

> Milestone v2.1 — 来自预研文档固化(源:MILESTONE-PLAN-2026-12-02.md §2.2/§3.3)。

## Recommended Stack

### Core Technologies
- 引擎/技能树:`@opengsd/gsd-core@1.24.0`(npm,canonical registry 核对双哈希后入
  THIRD-PARTY-NOTICES)
- 构建管线:`build.mjs` 既有主链(零改造),仅换 `GSD_VERSION` 默认字面量(320 行)
- 桥:`@deepseek-ai/dsh-hooks-claude-code@0.2.2-rc.5`(不变;PostToolUse
  additionalContext 消费面已验证)

### Supporting Libraries
- `hooks/lib/config-read.js`(1.24 版已重构,bearing ENOENT/路径语义)——R1 适配器复用
- `hooks/lib/hook-exit.js`(allow/crash 失败语义)
- 测试:`node --test`(77 registered / 68 pass / 9 skip 基线)

### Development Tools
- `gsd-core/bin/gsd-tools.cjs`(gate A runtime-identity、config-get、commit 等 verb)
- gates A/B/C(tests/run-gates.sh:版本双锚 / 机器耦合三段式 / 72×1 标记)
- gh CLI + HTTPS git-credential(本机推送纪律;SSH key 无效)

## What NOT to Add
- **无新增 npm 依赖**(R1 只需一个单文件 Node 脚本)
- **不引 watcher**(chokidar 等):DSH 无公开 file-watch 事件,自建 watcher 依赖内部
  seam,稳定性风险高 → 方案 B 否决
- **不实现 systemMessage 通道**:桥明确忽略(systemMessage/updatedInput 均 warn+ignore),
  更新横幅随插件版本更新由用户裁定不补
