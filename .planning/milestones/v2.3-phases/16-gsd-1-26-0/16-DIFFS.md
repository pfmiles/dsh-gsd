# 16-DIFFS: @opengsd/gsd-core 1.25.0 → 1.26.0 差异表(UPG-01 契约)

事实源(本波 `diff -rq` 现场,证据目录 `/tmp/gsdupg-evidence/`,不入库):`16-01-diff.txt` = **518 行 = 470 `Files differ` + 48 `Only in up126`;`Only in up125` == 0**(纯增面零删除,实测,LC_ALL=C)。与 16-RESEARCH 基线「518=470+48」逐数吻合。本表每行数字取自现场件,不转抄研究值;tier ∈ {实测, 静态推断, 未实测},禁跨档。

- 解包:up125 ← canonical 1.25.0 tgz(= 当前 vendored 形态来源);up126 ← canonical 1.26.0 tgz(双哈希 == registry 回执逐字节,现场 `16-01-tgz-hash.out`)。
- 配证:`16-01-registry.out`(执行波现场重查回执,与 16-00 逐字节一致,`--registry=https://registry.npmjs.org` 渠道显式)、`16-01-hooks-contextbudget.cmp`(hooks.json 与 context-budget cmp 回执)、`16-01-env-delta.txt`(新 env 全集 comm 差集)、`16-01-skills-nameset.txt`(skills 名集等值)、`16-00-registry-1.26.0.out`(研究期回执)。

## Hooks 面(注册面 + 桥接消费面)

| 对象 | 1.25→1.26 变化(现场) | 分支 | 证据 | tier |
| --- | --- | --- | --- | --- |
| hooks/hooks.json | `cmp` exit 0 → **逐字节 IDENTICAL** | DSH 方言等效·显式承保:上游注册面零变 → build/assets/gsd-hooks.json 与 config/gsd-hooks.json 同步面**零改动**(playbook §3-B.3) | 16-01-hooks-contextbudget.cmp(现场 cmp) | 实测 |
| hooks/gsd-antigravity-adapter.js(+dist,新增) | Antigravity 宿主适配器新钩;上游 hooks.json 零引用(现场 grep 0),仅上游自有 managed-hooks-registry.cjs:20 接线;DSH 无 Antigravity 宿主面 | DSH 方言等效·显式承保:文件惰性进包但不触发;build/assets/gsd-hooks.json 零 antigravity 引用(现场 grep);行为面不做宿主级现场 | 16-01-diff.txt Only in up126;up126 hooks.json grep -c antigravity == 0;build/assets/gsd-hooks.json 全文 | 实测(字节面)/ 未实测(DSH 行为面,承保) |
| hooks/lib/invisible-chars.js(+dist,新增) | invisible-char 检测库(#6724);gsd-read-injection-scanner.js require('./lib/invisible-chars.js')(DSH 接线钩的依赖) | 纯引擎升级直追平(构建全树拷贝自带 lib,require 解析;无 DSH 注册面动作) | 16-01-diff.txt;up126 gsd-read-injection-scanner.js:28 现场 grep | 实测 |
| hooks/managed-hooks-registry.cjs | +`'gsd-antigravity-adapter.js'` 注册行(上游自有运行时接线面,DSH 不消费该文件) | 纯引擎升级直追平(随全树拷贝;DSH 运行时由 build/assets/gsd-hooks.json 驱动) | 16-01-diff.txt;up126 文件 :20 现场 grep | 实测 |
| 10 份变更 hook(逐份;top+dist 各一,现场 differ 28 行 = top 14 份件 + dist 14 份件镜像) | gsd-context-monitor.js / gsd-node-runner.sh / gsd-pause-hook.js / gsd-phase-boundary.sh / gsd-prompt-guard.js / gsd-read-injection-scanner.js / gsd-resume-hook.js / gsd-secret-read-guard.js / gsd-session-state.sh / gsd-statusline.js | 纯引擎升级直追平(桥接消费面协议不变:run.cjs wrapper 调用 + decision JSON / exit 码契约;payload 实跑回归归 16-03 全量 + uat-harness live) | 16-01-diff.txt(hooks 域 differ 现场计数=28 行,10 文件 ×top+dist) | 实测(字节面)/ 未实测(live 会话分发,16-03 口径) |
| — 其中 DSH 注册面接线的 6 份 | gsd-session-state.sh / gsd-prompt-guard.js / gsd-secret-read-guard.js / gsd-context-monitor.js / gsd-read-injection-scanner.js / gsd-phase-boundary.sh(仓库 build/assets/gsd-hooks.json 实测接线) | 纯引擎升级直追平(6 份协议消费面不变) | 仓库现场 grep build/assets/gsd-hooks.json(14 接线文件全点名) | 实测(接线面)/ 未实测(live 分发) |
| — 其中 DSH 注册面未接线的 4 份 | gsd-node-runner.sh / gsd-pause-hook.js / gsd-resume-hook.js / gsd-statusline.js(仓库注册表零引用) | 纯引擎升级直追平(惰性进包不触发) | 仓库现场 grep build/assets/gsd-hooks.json == ZERO | 实测(零引用面) |
| — 其中 gsd-secret-read-guard.js 关键字面 | 仍消费 `GSD_SECRET_READ_GUARD_ON_CRASH` ×4(:247/:261/:266/:288 现场 grep;`process.env.GSD_SECRET_READ_GUARD_ON_CRASH === 'deny'` 判定行 :266 在场)→ tests/on-crash-chain ① 新树继续成立 | 纯引擎升级直追平(零测试旋转) | up126 现场 grep -nF | 实测 |
| — 其中 gsd-pause-hook.js / gsd-resume-hook.js | 1.25 轮 autopause 特性既有文件的内容变化(非新增);DSH 仍零接线(13-DIFFS 承保延续) | DSH 方言等效·显式承保(承保不变:惰性进包、default off、build/assets/gsd-hooks.json 零 clear 组;:59(SubagentStop)/:64(Stop) 两事件组仅 context-monitor,pause-hook/resume-hook/antigravity 三名 grep 全 ZERO) | 16-01-diff.txt(2 文件 differ);仓库 build/assets/gsd-hooks.json 现场 grep -n | 未实测(承保延续;注册面零接线为实测) |
| hooks/lib/{autopause-cli, autopause-shared, cli-exit}.js | autopause 共用 lib 与 cli-exit 内容变化 | 纯引擎升级直追平(lib 不进注册面) | 16-01-diff.txt | 实测 |
| 不变 14+ 份 | gsd-workflow-guard.js / gsd-validate-commit.sh(现场 cmp **IDENTICAL**)、worktree-path-guard / agent-isolation-guard / write-guard / read-guard / check-update / graphify-update.sh 等未在 differ 清单 | 纯引擎升级直追平(零 face) | 16-01-diff.txt;现场 cmp 双件 | 实测 |

## Skills 面(73 → 73,零旋转)

| 对象 | 1.25→1.26 变化(现场) | 分支 | 证据 | tier |
| --- | --- | --- | --- | --- |
| skills 总数与名集 | 双侧 `ls up*/package/skills/gsd-*/SKILL.md` 各 73;目录名集合逐字节相同(零新增/零删除/零改名) | 纯引擎升级直追平(gate C/README/locale/package desc/upgrade-surface/build-smoke 计数面**零旋转**) | 16-01-skills-nameset.txt;现场 wc -l 双侧 73/73 | 实测 |
| 9 份内容变化 | gsd-cleanup / gsd-complete-milestone / gsd-graphify / gsd-map-codebase / gsd-mempalace-capture / gsd-mempalace-recall / gsd-quick / gsd-resume-work / gsd-review 各 SKILL.md differ | 纯引擎升级直追平(构建全树再生自动进包、自动注入 adapter;通用适配器零改动) | 16-01-diff.txt(9 行 differ 逐份) | 实测 |
| 全部 73 份 frontmatter 形状 | 每份 `^name: gsd-` ×1;`^---$` ≥2(70 份恰 2;gsd-graphify 6 / gsd-quick 6 / gsd-surface 11,多出来的是正文 hrule 分隔线,frontmatter 完整性不受影响;adapter 注入与 gate C 按每文件恰 1 注入标记在构建期承保) | 纯引擎升级直追平 | 16-01 现场 frontmatter census(73/73 name,0 缺失) | 实测 |
| 点名镀层目标(CONTEXT_BUDGET_SKILLS) | gsd-execute-phase / gsd-progress / gsd-health 三目标 1.26 树全部在场且 `^---$` 恰 2、`^name: gsd-` 在场(三个都不在本轮 9 份变更清单内) | 纯引擎升级直追平(must-have 断言在 16-01 计划门显式承保,非依赖构建日志) | 16-01 现场 test -f + grep;16-01-PLAN Task 1 gate | 实测 |
| commands(命令文档) | commands/gsd/*.md 73→73 零新增零删除;9 份内容随同名单 skills 变化 | 纯引擎升级直追平(无新命令行形态) | 现场 wc -l 双侧 73/73;16-01-diff.txt | 实测 |

## Engine 内务面(新文件组 + 杂项)

| 对象 | 1.25→1.26 变化(现场) | 分支 | 证据 | tier |
| --- | --- | --- | --- | --- |
| 新 env:THREAT_SCAN | env 全集 comm 差集 +`process.env.THREAT_SCAN`(workflows/plan-phase/steps/threat-id-check.md:25-27 与 workflows/import.md:267-269 的 shell 变量透传、喂内嵌 node -e JSON 校验——引擎 workflow 内务;threat-id-check.md:26 另有一处不前缀 process.env 的同名 shell 局部变量,不在 env token 面) | 纯引擎升级直追平(无 DSH env 映射动作) | 16-01-env-delta.txt;up126 现场 grep -rn THREAT_SCAN | 实测 |
| 新 env:TMPDIR | +`process.env.TMPDIR`(gsd-core/bin/lib/lane-evidence.cjs 单点消费) | 纯引擎升级直追平 | 16-01-env-delta.txt;现场 grep -rln | 实测 |
| env 删除面 | comm -23 == 空(零 token 消失) | 纯引擎升级直追平 | 16-01-env-delta.txt | 实测 |
| gsd-core/references/context-budget.md | `cmp` exit 0 → **逐字节 IDENTICAL**(阈值体系零改动,UPG-01 要求直接满足) | 纯引擎升级直追平 | 16-01-hooks-contextbudget.cmp | 实测 |
| gsd-core/bin 域 155 行 differ | gsd-tools.cjs + shared/config-schema.manifest.json + bin/lib/*.cjs 153 件(现场计数:153+2=155)全量推进(Files differ) | 纯引擎升级直追平 | 16-01-diff.txt(grep -c 现场;研究期约数 ~159 作废) | 实测 |
| gsd-core/bin/lib/ +10 件(新) | claude-settings-sources / gate-decision-format / ingest-docs / install-file-plan / lane-evidence / milestone-next-step / quick-resume / review-history / review-scope / session-advisor(.cjs) | 纯引擎升级直追平 | 16-01-diff.txt Only in up126 | 实测 |
| gsd-core/references/ +5 件(新) | decision-format-check / execute-plan-offer-next / phase-researcher-quick / verifier-own-processes / verifier-stub-patterns(.md) | 纯引擎升级直追平 | 16-01-diff.txt | 实测 |
| gsd-core/workflows/ 步骤 +13 件 + import.md 等 differ | autonomous/steps×3、code-review/steps×1、execute-phase/steps×1、plan-phase/steps×5、review/steps×3 | 纯引擎升级直追平 | 16-01-diff.txt | 实测 |
| scripts/ 件组(新,16 行) | gen-install-manifest.cjs、lint-phase-resolution-drift.cjs、lint-shipped-contract.cjs、lib/×3、**新目录 raw-state-write/**、static-checks/text-contracts/×9(现场计数 3+3+1+9=16) | 纯引擎升级直追平(树拷贝清单内,全树拷贝) | 16-01-diff.txt Only in up126(scripts 域 16 行现场计数) | 实测 |
| agents/*.md(71 行 differ) | 上游 agent 档案推进(现场计数 71 行 differ);**agents 不进构建拷贝清单(build.mjs:206 `['skills','gsd-core','hooks','config','scripts']` 无 agents),DSH 零影响**(1.24 轮既定事实延续) | 纯引擎升级直追平(零 face) | 16-01-diff.txt(agents 域 71 行现场计数);build.mjs:206 现场 | 实测/静态推断(零影响的「不进包」面为构建机制静态面) |
| pi/ + package.json + .claude-plugin/ 等 | 自举清单与制品同步 | 纯引擎升级直追平(不进包面) | 16-01-diff.txt | 实测 |
| 树计数 | copied trees = 73 skill dirs + gsd-core + hooks + scripts + config = **77(与 1.25 相同,零变化)**;tarball 文件 1512→1565(现场 `tar tzf | wc -l` 双侧) | 纯引擎升级直追平 | 现场 tar tzf 计数 + build.mjs:206 拷贝清单机制推导 | 实测(16-02 三档构建成功行 `copied 77 trees` 现场确认,16-02-SUMMARY relay) |

## tier 汇总(本表诚实性声明)

- 实测:diff -rq 518 行现场、hooks.json `cmp` identical、context-budget `cmp` identical、双哈希 == registry 回执、skills 73↔73 与名集 diff、frontmatter census 73/73、env comm 差集(60→62,+THREAT_SCAN/TMPDIR 零消失)、secret-read-guard ON_CRASH 字面 grep、commands 73↔73、全部 Only-in 清单、antigravity 在 upstream hooks.json 的 0 引用 grep。
- 实测:copied trees 77 —— 16-02 三档构建成功行现场确认(`copied 77 trees, rewrote paths in 315 files`);agents 面「不进包即零影响」(构建白名单静态面)。
- 未实测:antigravity 的 DSH 行为面(DSH 注册面零接线 → 惰性进包承保声明,非宿主现场)、live 会话内 10 份变更 hook 的 DSH 分发(wheel 载荷回归与全量守卫归 16-02/16-03 测试面,live 面按 16-03 VALIDATION 口径如实记录)。静态推断≠实测,本表不跨档。
