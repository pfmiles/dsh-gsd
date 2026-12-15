# 13-DIFFS: @opengsd/gsd-core 1.24.0 → 1.25.0 差异表(UPG-01 契约)

事实源(本波 `diff -rq` 现场,证据目录 `/tmp/gsd13-evidence/`,不入库):`13-01-diff.txt` = **403 行 = 378 `Files differ` + 25 `Only in up125`;`Only in up124` == 0**(纯增面零删除,实测)。与 13-RESEARCH 基线「403=378+25」逐数吻合。本表每行数字取自现场件,不转抄研究值;tier ∈ {实测, 静态推断, 未实测},禁跨档。

- 解包:up124 ← `.build-cache/opengsd-gsd-core-1.24.0.tgz`(当前 vendored 形态来源);up125 ← canonical 1.25.0 tgz(双哈希 == registry 回执逐字节,sg 现场 `13-01-tgz-hash.out`)。
- 配证:`13-01-hooks-json.diff`(上游 hooks.json 字节 diff)、`13-01-env-delta.txt`(新 env 全集 comm 差集)、`13-01-skills-diff.txt`(skills 面 diff)、`13-01-registry.out`(写入前现场重查回执)。

## Hooks 面(注册面 + 桥接消费面)

| 对象 | 1.24→1.25 变化(现场) | 分支 | 证据 | tier |
| --- | --- | --- | --- | --- |
| hooks/hooks.json — `clear` matcher 组 | 新增 `clear` 事件组 → gsd-resume-hook.js(上游接线) | DSH 方言等效·显式承保:DSH 注册面无 clear 事件通道,该组不接线 | 13-01-hooks-json.diff @@ -7,6 +7,12 @@;build/assets/gsd-hooks.json 零 `clear`(实测 grep) | 实测 |
| hooks/hooks.json — Read\|Grep\|Bash matcher | matcher 扩入 `mcp__lean-ctx__ctx_shell` / `__ctx_execute` / `__ctx_call`(secret-read-guard 消费面) | DSH 方言等效·显式承保:DSH 无该 MCP 工具名的 matcher 面,等效于零影响 | 13-01-hooks-json.diff @@ -30,7 +36,7 @@;build/assets/gsd-hooks.json 零 lean-ctx(实测 grep) | 实测 |
| hooks/hooks.json — Stop 组 | Stop 组 hooks 追加 gsd-pause-hook.js | DSH 方言等效·显式承保:DSH Stop/SubagentStop 组仅 context-monitor,零 pause-hook 引用 → 不接线 | 13-01-hooks-json.diff @@ -66,7 +72,8 @@;build/assets/gsd-hooks.json:64(Stop)/:59(SubagentStop) 仅 context-monitor | 实测 |
| hooks/gsd-workflow-guard.js(+dist) | 391→395 行:#6242 粘合运算符拆分、normalizeShellToolPayload 引入 | 纯引擎升级直追平(输出协议不变:block=decision JSON exit 2 / advisory exit 0) | 13-01-diff.txt;行数现场 `wc -l` | 实测 |
| hooks/gsd-worktree-path-guard.js(+dist) | 367→381 行:worktreesOptedOut→worktreesOptedOutFrom 改名与语义收窄 | 纯引擎升级直追平(桥接消费面协议不变) | 13-01-diff.txt;行数现场 `wc -l` | 实测 |
| hooks/gsd-agent-isolation-guard.js(+dist) | 651→651 行(内容变):worktreesOptedOutFrom 消费 2 处 | 纯引擎升级直追平 | 13-01-diff.txt;现场 grep -c 2 | 实测 |
| hooks/gsd-secret-read-guard.js(+dist) | 4409→7015 行大扩容(arena/lean-ctx shell 分类增强) | 纯引擎升级直追平 | 13-01-diff.txt;行数现场 `wc -l` | 实测 |
| hooks/gsd-validate-commit.sh(+dist) | 679→690 行:SHELL_TOOL_LIB 定位 shell-tool-command.js、stdin commit 管线 | 纯引擎升级直追平 | 13-01-diff.txt;:138-:144 SHELL_TOOL_LIB 消费现场 grep | 实测 |
| hooks/gsd-context-monitor.js(+dist) | 612→645 行(context monitor 开关与阈值延伸) | 纯引擎升级直追平 | 13-01-diff.txt;行数现场 `wc -l` | 实测 |
| hooks/gsd-statusline.js(+dist) | 1688→1691 行(statusline 宿主面文案扩展;非 DSH 注册面) | 纯引擎升级直追平(DSH 零消费面) | 13-01-diff.txt;build/assets/gsd-hooks.json 零 statusline | 实测 |
| hooks/gsd-windsurf-pre-write.js(+dist) | 177→190 行(Windsurf 宿主专用钩,DSH 注册面无此钩) | 纯引擎升级直追平(零影响) | 13-01-diff.txt;build/assets/gsd-hooks.json 零 windsurf | 静态推断 |
| hooks/lib/git-cmd.js、hooks/managed-hooks-registry.cjs | 变更钩共用 lib 与注册表内务更新 | 纯引擎升级直追平 | 13-01-diff.txt | 实测 |
| **autopause 二 hook 事件接线面**(gsd-pause-hook→Stop 组 / gsd-resume-hook→clear) | 上游新增接线;DSH:clear 通道缺位(build/assets/gsd-hooks.json 零 clear 组)+ Stop/SubagentStop 组零 pause-hook 引用;`autopause.enabled` default off(#4846 [CITED]);DSH Loader 无 clear 事件组可挂 | DSH 方言等效·显式承保:二 hook 文件惰性进包但不触发;行为面不做宿主级现场 | 13-01-hooks-json.diff;build/assets/gsd-hooks.json:59/:64;up125 skills/gsd-autopause/SKILL.md frontmatter(Claude Code only, default off) | 未实测 |
| hooks/gsd-pause-hook.js、hooks/gsd-resume-hook.js(新增,top+dist) | autopause 特性二 host hook(Stop / SessionStart clear) | 同上(承保行) | 13-01-diff.txt Only in up125 | 未实测 |
| hooks/lib/{autopause-cli,autopause-shared,shell-tool-command}.js(新增,top+dist) | autopause 共享库 + shell 工具 payload 处理器(8 个 autopause.* 配置键) | 纯引擎升级直追平(库文件不进注册面) | 13-01-diff.txt Only in up125 | 实测 |

## Skills 面(72 → 73)

| 对象 | 1.24→1.25 变化(现场) | 分支 | 证据 | tier |
| --- | --- | --- | --- | --- |
| skills 总数 | `ls up*/package/skills/gsd-*/SKILL.md` 72→73 | 纯引擎升级直追平(构建全树再生自动进包) | 13-01-SUMMARY 现场计数;13-01-diff.txt | 实测 |
| skills/gsd-autopause(新增) | 新 skill(autopause 操作符:status/request/keep/logs) | 纯引擎升级直追平(自动注入 adapter、自动成 /gsd:autopause) | 13-01-diff.txt Only in up125 | 实测 |
| 8 份内容变化 | gsd-discuss-phase / gsd-graphify / gsd-import / gsd-pause-work / gsd-phase / gsd-quick / gsd-review-backlog / gsd-surface 各 SKILL.md differ | 纯引擎升级直追平 | 13-01-skills-diff.txt(8 行 differ 逐份) | 实测 |

## Engine 内务面(新文件组 + 杂项)

| 对象 | 1.24→1.25 变化(现场) | 分支 | 证据 | tier |
| --- | --- | --- | --- | --- |
| SHELL_TOOL_LIB(新 env) | 新 env 全集 comm 差集 == 仅 +`process.env.SHELL_TOOL_LIB`(零 token 消失) | 纯引擎升级直追平(供 shell-tool-command.js 定位) | 13-01-env-delta.txt | 实测 |
| gsd-core/references/context-budget.md | `cmp` exit 0 → 逐字节 identical(阈值体系零改动) | 纯引擎升级直追平(UPG-01 要求直接满足) | 13-01 现场 `cmp … && echo identical` | 实测 |
| gsd-core/bin/lib/{git-commit-timeout,review-read-check}.cjs(新增) | 新增 2 内务 lib | 纯引擎升级直追平 | 13-01-diff.txt Only in up125 | 实测 |
| gsd-core/references/{executor-ready-ids-gate,executor-state-sections}.md、workflows/plan-phase/steps/agent-teams-check.md(新增) | 新增 3 参考文档 | 纯引擎升级直追平 | 13-01-diff.txt Only in up125 | 实测 |
| scripts lint 3 件(lint-changeset-fragment-pin / lint-pr-template-links / lint-workflow-root-resolution)+ static-checks 4 件(新增) | 上游新 lint/静态检查脚本 | 纯引擎升级直追平 | 13-01-diff.txt Only in up125 | 实测 |
| commands/gsd/autopause.md(新增) | 新 `/gsd:autopause` 命令文档 | 纯引擎升级直追平 | 13-01-diff.txt Only in up125 | 实测 |
| pi/package-skills/gsd-autopause、pi/gsd.cjs、pi/package-agents/*、agents/*.md、package.json、.claude-plugin/*、vscode/package.json | 批量 Files differ(自举清单与制品同步) | 纯引擎升级直追平 | 13-01-diff.txt(378 differ 面) | 实测 |

## tier 汇总(本表诚实性声明)

- 实测:diff -rq 403 行现场、hooks.json 字节 diff 三处、8 变更 hook 行数现场、skills 72→73 与 8 份 differ 清单、context-budget `cmp` identical、env comm 差集、全部 Only-in 清单、canonical tgz 双哈希 == registry 回执。
- 静态推断:gsd-windsurf-pre-write 零影响判定(非 DSH 注册面、registry 零引用——源码面现场,影响面为推断)。
- 未实测:**autopause 的 DSH 行为面**(pause/resume 在 DSH 会话内的实际触发——DSH 注册面零接线、default off,承保声明而非宿主现场)+ **live 会话内 7 份变更 hook 的 DSH 分发行为**(wheel 载荷回归与全量守卫归 13-02/13-03 测试面,live 面按 13-VALIDATION 口径如实记录)。静态推断≠实测,本表不跨档。
