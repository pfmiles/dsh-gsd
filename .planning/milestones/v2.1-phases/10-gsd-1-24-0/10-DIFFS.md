# 10-DIFFS: @opengsd/gsd-core 1.23.0 → 1.24.0 差异表（UPG-02 契约）

事实源（本波 `diff -rq` 现场，均在 `/tmp/gsd10-evidence/`）：`10-04-diff.txt`（hooks 面，20 行 = 10 唯一文件 × {top, dist}）；`10-04-skills-diff.txt`（skills 面，4 行，`Only in` 0）。本表每行结论只来自现场证据，不转述研究；tier 档位：实测 / 静态推断 / 未实测，禁跨档。

研究锁定 8 文件全部在场；diff 超集 +2（`gsd-cursor-subagent-start.js`、`gsd-statusline.js`）如实入表不删行；`gsd-config-reload.js` 不在 diff（R1 无返工复证，实测）。注册面（`config/gsd-hooks.json`）零 `cursor`/`statusline` 引用（实测 grep 0 行）。

## Hooks 面

| 对象 | 1.23→1.24 变化来源（diff 现场） | 桥接可消费判定 | 证据 | tier |
| --- | --- | --- | --- | --- |
| hooks/gsd-secret-read-guard.js | Files differ（top + dist） | 输出协议不变：block = decision JSON exit 2 / 放行 = 静默 exit 0；桥接可消费 | payload 双向实测（.env block×2 / README allow） | 实测 |
| hooks/gsd-read-injection-scanner.js | Files differ（top + dist） | advisory = `hookSpecificOutput.additionalContext` + findings/severity，exit 0；桥接可消费 | fixture PostToolUse 实测（HIGH，findings=3，无 decision） | 实测 |
| hooks/gsd-workflow-guard.js | Files differ（top + dist） | advisory = `hookSpecificOutput.additionalContext` + code（WORKFLOW_ADVISORY），exit 0；桥接可消费 | Write 双向实测（非/是 .planning） | 实测 |
| hooks/gsd-context-monitor.js | Files differ（top + dist） | advisory = `hookSpecificOutput.additionalContext` + severity（critical），exit 0；桥接可消费 | 一次性桥文件 remaining=20 实测 + benign 静默 | 实测 |
| hooks/gsd-agent-isolation-guard.js | Files differ（top + dist） | block = decision JSON（`reason_code: harness_flag_missing`）exit 2 / 惰性放行；桥接可消费 | 一次性 sentinel + dispatch payload 实测 exit 2 | 实测 |
| hooks/gsd-cursor-subagent-start.js | Files differ（top + dist） | DSH 注册面（config/gsd-hooks.json）无此钩 → 无桥接消费面，升级对桥零影响 | registry 零引用（实测 grep）+ registry 双版本 cmp identical | 静态推断 |
| hooks/gsd-statusline.js | Files differ（top + dist） | statusline 属宿主(Claude Code)集成面，非 DSH 桥注册面 → 零影响 | 同上 | 静态推断 |
| hooks/lib/config-read.js | Files differ（top + dist） | 5 个变更钩共用的共享 lib；1.24 形态语法可用，无 DSH 侧 API 变化证据 | `node --check` 实测通过 | 实测 |
| hooks/lib/hook-exit.js | Files differ（top + dist） | 同上（HOOK_ON_CRASH/allow/deny/crash 出口） | `node --check` 实测通过 | 实测 |
| hooks/lib/secret-read-exemptions.js | Files differ（top + dist） | 同上（豁免表构造） | `node --check` 实测通过 | 实测 |

通用负向门（全部 payload 输出，`10-04-hook-payloads.out`）：零 `systemMessage` / `updatedInput` 键（负向 grep 实测）；5 个变更 hook built 文件各 `gsd-hook-version: 1.24.0`（实测 grep -m1 ×5）；`additionalContext` 仅出现在 advisory 信封内（实测）。

## GSD_SECRET_READ_GUARD_ON_CRASH=deny 在 DSH 的可用性判定行（UPG-02 SC2 / Q4）

- **判定**：可用——wheel 级证据链三段落盘成立；宿主级透传未实测（按 10-VALIDATION 口径不留实机破坏，如实声明）。
- 链 (a) 消费点：built `gsd-secret-read-guard.js:252` `const ON_CRASH = process.env.GSD_SECRET_READ_GUARD_ON_CRASH === 'deny' ? HOOK_ON_CRASH.DENY : HOOK_ON_CRASH.ALLOW`；grep 现场 4 行（:234/:247 注释、:252 代码消费、:274 理由串）—— 实测。
- 链 (b) 透传：`hooks/dsh-gsd-suite/run.cjs:63` 逐字 `const r = spawnSync(resolved, process.argv.slice(3), { input: raw, stdio: ['pipe', 'inherit', 'inherit'] });` **无 `env:` 键** ⇒ hook 子进程全量继承宿主环境（ON_CRASH env 不会被过滤）—— 静态推断（源码逐字摘录）。
- 链 (c) 宿主级（DSH 进程 → bridge → run.cjs）现场 crash/deny 注入 —— **未实测**（本波不在真实 ~/.dsh / 在跑 profile 做实机破坏，Key Decision 10）。
- tier：**静态推断**（(a) 实测字据 + (b) 源码逐字 + (c) 未实测声明；判定句不得读作宿主现场绿）。

## Skills 面（72==72，恰 4 份内容变化）

- 变更目录恰为 `gsd-capture` / `gsd-execute-phase` / `gsd-pause-work` / `gsd-resume-work`（各 SKILL.md Files differ）；`Only in` 行 == 0（零增删，实测）；`ls skills/gsd-*/SKILL.md` == 72 且 `grep -h '^name: gsd-'` == 72（实测，见 10-04-SUMMARY）。
- tier：实测。

## Registry 面（升级零改动，M-3 复证）

- `cmp raw123/raw124 package/hooks/hooks.json` → identical（实测 exit 0）；built `config/gsd-hooks.json` 为 DSH 派生注册面（16 hooks / 14 matcher 行），本波零改动（tracked 面足迹门零增量背书）。
- tier：实测（cmp 现场）。

## tier 汇总（本表诚实性声明，T-10-11 缓解面）

实测：diff -rq 双解包树现场、5 钩 ×1.24.0 版本头、7 钩 payload 双向（block/advisory/静默三形态）、3 libs `node --check`、registry `cmp` 、skills diff `Only-in=0`、4 行 ON_CRASH 消费 grep。
静态推断：ON_CRASH 三段链整体判定（(c) 宿主段未实测）、cursor-subagent-start/statusline 两行的桥接零影响判定（无注册面 ⇒ 不消费）。
未实测：宿主级（DSH 进程/在跑 profile）crash/deny 现场注入、live 会话内五钩的 DSH 分发行为（本波承保面 = wheel 载荷 + 一次性 profile 探针面，Phase 12 发布前门点名补全）。
