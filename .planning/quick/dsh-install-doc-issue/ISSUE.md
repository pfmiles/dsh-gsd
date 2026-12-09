# gsd-core「DSH 安装指南」Documentation Issue —— 人工提交材料

> 本文件是在 <https://github.com/open-gsd/gsd-core/issues/new?template=docs_issue.yml>
> 手工提交 issue 的完整材料。gsd-core 内容一律英文,表单各字段按下方英文填写。
>
> 提交前检查:gsd-core CONTRIBUTING 的 Issue-First 规则——本 issue 提交并获维护者认可后,
> 才允许 fork / 建分支 / 改文档 / 开 PR;PR 用 `Closes #<本期 issue 号>` 引用本 issue。

## 表单字段速览

| 字段 | 值 |
|---|---|
| Title(标题) | `Add DeepSeek Harness (dsh) community-port install guide to install-on-your-runtime.md` |
| Pre-submission checklist | 勾选 "I have searched existing issues and this documentation problem has not already been reported" |
| Issue type(下拉) | `Missing documentation` |
| Where is the issue?(单行输入) | `docs/how-to/install-on-your-runtime.md; docs/zh-CN/how-to/install-on-your-runtime.md` |
| What's wrong?(必填多行) | 复制下方「块 A」 |
| Suggested fix(多行) | 复制下方「块 B」 |

---

## 块 A —— What's wrong?

````markdown
The install guide covers every supported runtime and its standard installer path, but
DeepSeek Harness (dsh) is absent. GSD Core has no installer path for dsh; GSD is
available there only through **dsh-gsd** (https://github.com/pfmiles/dsh-gsd), a
community-maintained native dsh plugin bundle that ports all 72 `gsd-*` skills, the
workflow engine, and the guard/lifecycle hooks onto dsh's own hook events. dsh users
reading the official docs today find no supported way in — and may be tempted to copy
files from `agents/`/`commands/` directly, which this same guide warns against.

This issue proposes documenting that community port in the per-runtime list,
explicitly framed as **community-maintained and outside the supported-runtime
matrix** — not as a new officially supported runtime, and with no changes to the
installer or any capability descriptors.
````

---

## 块 B —— Suggested fix

````markdown
Add one section to `docs/how-to/install-on-your-runtime.md` (after `### pi`), plus a
mirror section in `docs/zh-CN/how-to/install-on-your-runtime.md`. The intended PR is
docs-only, targets `next`, and references this issue.

### New English section (proposed, verbatim)

```markdown
### DeepSeek Harness (dsh) — community port

GSD Core has no installer path for DeepSeek Harness (dsh). A community-maintained
port, [dsh-gsd](https://github.com/pfmiles/dsh-gsd), ships GSD as a native dsh
plugin bundle: all 72 `gsd-*` skills, the GSD engine, and the guard/lifecycle
hooks wired to dsh's own hook events (SessionStart / PreToolUse / PostToolUse /
SubagentStop / Stop). It is maintained in its own repository and is not part of
GSD Core's supported-runtime matrix.

```bash
dsh plugin --profile web add dsh-gsd
```

Replace `web` with any other profile name; pin or roll back with
`dsh plugin --profile web add dsh-gsd@<version>` (versions look like
`<gsd-ver>-<rev>.dsh<line>`, for example `1.24.0-1.dsh022`). Re-running the
install command upgrades — the bare name follows the npm `latest` dist-tag — and
`dsh plugin --profile web remove dsh-gsd` uninstalls. Restart dsh (or the target
profile's service) after installing; the skills then appear as `/gsd-*`. Start
with `/gsd-health`, `/gsd-new-project`, or `/gsd-quick`.

**You need:** DeepSeek Harness on Node.js 24+ (macOS, Linux, or WSL). The package
declares no host version gate and is tested on the DSH 0.2.x rc line; since DSH
0.2.2-rc.5 the `--profile` flag is mandatory, and the examples above use the
profile name `web` (the CLI initializes it on first use).

For the differences from the Claude Code edition and full configuration, see the
[dsh-gsd README](https://github.com/pfmiles/dsh-gsd).
```

### zh-CN mirror (proposed)

Same section translated into Simplified Chinese, placed after the `### Trae`
section of `docs/zh-CN/how-to/install-on-your-runtime.md`.

### One prerequisite sync in zh-CN

The zh-CN file's prerequisite sentence still says "Node.js 18+". That would
directly contradict the new section's Node.js 24+ requirement, so the PR syncs
that one sentence to the current English wording (Node.js 24+ and npm 10+ (or
npx)). The rest of that translation's existing drift (missing Kimi CLI, Claude
plugin, ZCODE, Hermes, pi sections; the "16 runtimes" count) is deliberately out
of scope. `docs/ja-JP/` and `docs/pt-BR/` are left to their community translators.

### Facts backing the commands

- `dsh plugin <args...>` forwards to pnpm in the profile directory; a bare npm
  package name installs from the registry, and `github:owner/repo` installs from
  Git. For dsh-gsd specifically, the GitHub source tree ships no build payloads
  (`skills/`, `gsd-core/`, `hooks/`, `config/` are built into the npm tarball by
  `prepack` only), so a `github:` source installs an empty shell — the guide
  therefore recommends the npm bare-name form only. No market plugin is required
  for CLI installs — the market bundle only feeds the Web Discover page and the
  `plugin_market` tool.
- Verified on DeepSeek Harness 0.2.2-rc.5: running `dsh plugin` without
  `--profile` fails with `error: required option '--profile <name>' not
  specified`; the flag is mandatory and precedes the pnpm arguments, so every
  example carries `--profile web`.
- dsh-gsd 1.24.0-1.dsh022 declares `engines.dsh: "*"` (no host version gate) and
  Node.js ≥ 24, and is tested on the DSH 0.2.x rc line. Version pins use the
  `<gsd-ver>-<rev>.dsh<line>` scheme; skills appear as `/gsd-*` after restart.
````

---

## 提交后的下一步(供参考,不必贴进 issue)

1. 等维护者在 issue 下认可/纠偏(注意:文档类 issue 没有 `approved-*` 强制标签,认可以维护者回复为准)。
2. fork gsd-core → 从 `next` 切 `docs/<issue号>-dsh-install-guide` 分支。
3. 只改三个文件:`docs/how-to/install-on-your-runtime.md`、`docs/zh-CN/how-to/install-on-your-runtime.md`(新节 + Node 24+ 一句)。
4. commit `docs(#<issue号>): add DeepSeek Harness community-port install guide`;PR 标题同格式、base=next、正文 `Closes #<issue号>`,禁止 draft。
5. doc-only PR 豁免:无需 changeset、无需 typed 模板、不触发 docs lint(路径全在 `docs/` 下)。
