[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

# dsh-gsd

**给 DeepSeek Harness 一条命令装上 GSD —— 规格驱动的 AI 编码工作流。**

GSD(Spec-Driven Development)是一套规格驱动的 AI 编码工作流:73 个 skills、一套工作流引擎、一层守卫 hooks。它最初为 Claude Code 打造;dsh-gsd 把它移植为 DeepSeek Harness(DSH)的**原生插件**,并补齐了 Claude Code 版所依赖、而 DSH 环境缺失的基础设施,让 GSD 的功能与体验在 DSH 上与 Claude Code 版拉齐。

## 为什么用 dsh-gsd

- **DSH 原生插件**。经 DSH 插件管理器安装、升级、禁用与卸载;所有内容都在插件包内,不写你的 DSH 配置与 home 目录内容;卸载即无痕。
- **完整移植 GSD**。73 个 `gsd-*` skills、GSD 引擎与全部守卫 hooks 随包自带(16 个守卫/状态 + 1 个配置热重载,共 17 个 hook),Claude Code 版的拦截纪律原样生效。
- **一条命令安装,裸名即最新版**:

  ```bash
  dsh plugin --profile web add dsh-gsd
  ```

  无需脚本、无需手工步骤、无需全局 npm 包;升级 = 重跑同一条命令。
- **开箱即用**。重启后 73 个 skills 立即出现在会话 skill 目录,`/gsd-health` 一键自检,`/gsd-new-project`、`/gsd-quick`、`/gsd-next` 直接上手。

## 快速开始

```bash
# 1. 安装(裸名跟随 npm dist-tags latest,永远装到已发布的最新版)
dsh plugin --profile web add dsh-gsd

# 2. 重启 dsh(或目标 profile 的服务)即生效
```

装好后,像平常一样对话即可——73 个 `gsd-*` skills 全程驱动规划、执行、验证与审计:

```
/gsd-health      自检
/gsd-new-project 启动一个新项目
/gsd-quick       快速执行一个轻量任务
```

> 指定 profile（默认 web，可替换为其他 profile 名）:`dsh plugin --profile web add dsh-gsd`。更多见下方「细节」。

## 卸载与升级

```bash
# 卸载:下个进程启动后一切消失
dsh plugin --profile web remove dsh-gsd

# 升级:重跑安装命令即可(裸名跟随 latest)
dsh plugin --profile web add dsh-gsd
```

需要固定或回退到某个精确版本时,用带版本号的安装形式(见「细节」)——日常版本交给 latest 即可。

## 上下文预算:与 Claude Code 版功能完全一致

**两版纪律完全一致,差异只在读数通道。** GSD 原版有一套基于 hooks 的上下文压力纪律——在波界监控用量、按水位收缩读取与派发(≥50% 收尾、≥65% 落盘并换会话、≥75% 停手)、只告知不硬拦。Claude Code 版由宿主经 **statusline 通道**下发真实用量(context window 与当前 usage,与 `/context` 命令同源);DSH 没有 statusline 通道,dsh-gsd 就换一种方式把这个缺口补上:插件注册一个名为 **`read_context_budget`** 的 agent 可调用工具,直接返回宿主 `ctx.tokenMeter` 的**真实**读数,让同一套纪律在 DSH 上完整生效、读的是同一类真实读数:

```json
{ "available": true, "level": "notice", "usedPct": 50,
  "pressureTokens": 524288, "contextWindow": 1048576 }
```

- `level` 四档:`ok < 50 ≤ notice < 65 ≤ warn < 75 ≤ critical`(阈值可覆盖)。这套边界并非另起炉灶:65 / 75 对应 GSD 原版 context monitor 的「收尾 / 停手」触发点,50 对应原版分层表 DEGRADING(降级)层的起点(50–70%),四档边界在宿主真实窗口尺度上重锚。`unavailable` 表示当前 profile 读不到读数(没有 tokenMeter / 不在 agent 回合),此时返回 `reason`,不抛错。
- **纪律不变**:`gsd-execute-phase` / `gsd-progress` 在波界按 `level` 行动(≥50% 收尾并腾挪、≥65% 落盘并建议开新会话、≥75% 停手);宿主 `dsh-compaction-basic` 的压缩兜底仍在更后面分层,`remainingToCompactionPct` 是距兜底线的参考值(比例空间估算、偏乐观、仅参考)。
- **只告知、不硬拦**:工具不阻止任何操作,决策仍归 skill / 用户。

可用 row config 关闭:在 profile 的 `cordis.patch.yml` 覆盖 `id: gsd` → `config: { contextBudget: false }`;或改默认阈值:`config: { contextBudget: { noticePct: 40, warnPct: 60, criticalPct: 70 } }`。

## 细节

### 安装到指定 profile / 固定版本

- 指定 profile（默认 web，可替换为其他 profile 名）:`dsh plugin --profile web add dsh-gsd`
- 固定 / 回退:`dsh plugin --profile web add dsh-gsd@<version>`。版本号形态为 `<gsd-ver>-<rev>`(`gsd-ver` = 打包的 GSD 引擎版本,`rev` = 同一引擎版本内的修复修订号、从 1 起),仅在需要钉版本或回退时使用。占位版本 `0.0.0-stage` 不含任何功能,请勿安装。

### 环境要求

- Node ≥ 24;macOS / Linux / WSL。
- 无 DSH 版本闸(`engines.dsh` 为 `"*"`):任意 DSH 版本均可安装,宿主 allow-version 豁免不再需要。已在 DSH 0.2.1 / 0.2.2 的 rc 系列实测;未实测版本不保证 hooks / 工具行为。

### 版本与变更

版本迭代频繁(跟随 GSD 与 DSH 两边的发布节奏),readme 不追踪具体版本——每个版本的变更见 [CHANGELOG.md](./CHANGELOG.md)。

### 与 Claude Code 版的差异(已经很小)

功能面已与 Claude Code 版对齐:全部 73 个 skills、GSD 引擎、守卫 hooks 与上下文预算纪律都在 DSH 上完整工作。仅存的差异都属于边缘情况,不影响日常使用;

- **hooks**:全部守卫与时序 hooks 完整生效(SessionStart / PreToolUse / PostToolUse / SubagentStop / Stop,14 个触发组、17 个 hook)。仅 `PreCompact`(压缩前更新上下文状态)不触发;`FileChanged`(编辑 `config.json` 热重载)经 PostToolUse `write|edit` 通道等效生效(会话内模型的每次 write|edit 命中 `config.json` 时热重载并注入「GSD config reloaded」摘要);压缩后的上下文水位由 `read_context_budget` 直读宿主真实读数,`PreCompact` 缺口的影响已被覆盖大半。盲区:会话外直改(外部编辑器 / bash 直改 `config.json`)不经历该通道(宿主没有 file-watch 事件)、不触发热重载。该摘要由文件命中触发,不推断写入工具成败。
- **命令命名**:Claude Code 版是 `gsd:xxx` 斜杠命令与 `gsd-*` skills 双形态、一一对应;DSH 上以 `/gsd-*` 直接使用同一批能力,仅名称形态不同。
- **具名子代理**:Claude Code 的 `agents/*.md` 定义(工具白名单、模型档位)不在 DSH 注册;skills 运行时会把对应角色定义读入 subagent 会话,以纪律等效执行(见每个 skill 内的运行时说明)。

## 启动开销

插件给每次会话启动的典型开销约 **270 ms**(无插件基线 9 ms → 带插件 279 ms,中位数之差)。完整口径、测量条件与免责见 [BUILD.md](./BUILD.md)。

## 自举构建(顺带一提)

这个项目由它自己开发:插件装入验证实例后,由它自带的 skills / 引擎 / hooks 驱动本仓库的全部开发流程(dogfooding)。感兴趣可看 [`.planning/`](./.planning/)。

构建与复验见 [BUILD.md](./BUILD.md);上游包元数据(SBOM)见 [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md)。

**Listed in the GSD EoS Registry** —— dsh-gsd 已收录于 gsd-core 官方 [GSD EoS Registry](https://github.com/open-gsd/gsd-core/blob/next/docs/registries/eos-registry.md)。

## License

MIT,见 [LICENSE](./LICENSE)。含上游内容:GSD Core (MIT, © 2026 Open GSD)、DeepSeek Harness (MIT)。

---

# dsh-gsd

**GSD for DeepSeek Harness, one command away.**

GSD (Spec-Driven Development) is a spec-driven AI coding workflow: 73 skills, a workflow engine, and a layer of guard hooks. Originally built for Claude Code, dsh-gsd ports it as a **native DeepSeek Harness (DSH) plugin** — and fills in the infrastructure the Claude Code edition depends on that DSH lacks, bringing GSD's features and experience on DSH in line with Claude Code.

## Why dsh-gsd

- **A native DSH plugin.** Installed, upgraded, disabled, and removed through DSH's plugin manager; everything ships inside the plugin package — nothing is written to your DSH config or home directory; removal leaves no trace.
- **A complete GSD port.** All 73 `gsd-*` skills, the GSD engine, and all guard hooks ship inside the package (16 guard/state + 1 config-reload hook, 17 in total), so the Claude Code edition's guard discipline applies unchanged.
- **One-command install; the bare name is always the latest:**

  ```bash
  dsh plugin --profile web add dsh-gsd
  ```

  No scripts, no manual steps, no global npm packages; upgrading is re-running the same command.
- **Works out of the box.** After a restart the 73 skills appear in the session skill catalog; `/gsd-health` self-checks, `/gsd-new-project`, `/gsd-quick`, and `/gsd-next` get you going.

## Quick Start

```bash
# 1. Install (bare name follows the npm dist-tags latest — always the newest published release)
dsh plugin --profile web add dsh-gsd

# 2. Restart dsh (or the target profile's service) — done.
```

From there, just talk to your agent as usual — the 73 `gsd-*` skills drive planning, execution, verification, and auditing:

```
/gsd-health      self-check
/gsd-new-project start a new project
/gsd-quick       run a lightweight task fast
```

> Target a profile (defaults to `web`; any other profile name works): `dsh plugin --profile web add dsh-gsd`. More in "Details" below.

## Uninstall / Upgrade

```bash
# Uninstall — everything disappears on the next process start
dsh plugin --profile web remove dsh-gsd

# Upgrade — re-run the install command (bare name follows latest)
dsh plugin --profile web add dsh-gsd
```

To pin or roll back to an exact version, use the versioned install form (see "Details") — day-to-day, leave versions to latest.

## Context budget: fully on par with the Claude Code edition

**Feature-identical to the Claude Code edition; only the reading channel differs.** GSD has always had a hook-based context-pressure discipline — watch usage at wave boundaries and shrink reads/dispatch accordingly (≥50% converge, ≥65% persist and switch sessions, ≥75% stop), advisory only. On Claude Code the readings come through the host's **statusline channel** (context window and current usage — the same numbers `/context` reports); DSH has no statusline channel, so dsh-gsd fills that gap: the plugin registers an agent-callable tool, **`read_context_budget`**, that returns the host's `ctx.tokenMeter` — the *real* numbers — so the same discipline runs fully on DSH, on the same kind of data:

```json
{ "available": true, "level": "notice", "usedPct": 50,
  "pressureTokens": 524288, "contextWindow": 1048576 }
```

- Four levels: `ok < 50 ≤ notice < 65 ≤ warn < 75 ≤ critical` (thresholds are overridable per call). The boundaries are inherited, not invented: 65/75 match the original GSD context monitor's "wrap up / stop" trigger points and 50 matches the start of its degraded tier, re-anchored to DSH's real window scale. `unavailable` means this profile cannot read the meter (no `tokenMeter`, or called outside an agent turn); the tool then returns a `reason` instead of throwing.
- **Same discipline**: `gsd-execute-phase` / `gsd-progress` act on `level` at wave boundaries (≥50% converge and move, ≥65% persist state and suggest a fresh session, ≥75% stop); the host's `dsh-compaction-basic` safety net stays layered further out, and `remainingToCompactionPct` is the reference distance to that net (ratio-space estimate, optimistic, reference-only).
- **Advisory only**: the tool never blocks an operation; the decision stays with the skill and the user.

Disable it with a row config override (`id: gsd` → `config: { contextBudget: false }` in the profile's `cordis.patch.yml`), or change the default thresholds with `config: { contextBudget: { noticePct: 40, warnPct: 60, criticalPct: 70 } }`.

## Details

### Target a profile / pin a version

- Target a profile (defaults to `web`; any other profile name works): `dsh plugin --profile web add dsh-gsd`
- Pin / roll back: `dsh plugin --profile web add dsh-gsd@<version>`. Versions look like `<gsd-ver>-<rev>` (`gsd-ver` = bundled GSD engine version, `rev` = fix revision within that engine version, starting at 1); use it only to pin or roll back. The placeholder `0.0.0-stage` ships no functionality — never install it.

### Requirements

- Node ≥ 24; macOS / Linux / WSL.
- No DSH version gate (`engines.dsh` is `"*"`): any DSH version can install — no host allow-version exemption needed. Tested on the DSH 0.2.1 / 0.2.2 rc series; untested versions do not guarantee hooks/tool behaviour.

### Versions and changes

Releases are frequent (tracking GSD and DSH release cadence); the readme does not track specific versions — per-release changes live in [CHANGELOG.md](./CHANGELOG.md).

### Differences from the Claude Code edition (already minimal)

Functionality is on par with the Claude Code edition: all 73 skills, the GSD engine, the guard hooks, and the context-budget discipline work fully on DSH. What remains are edge differences that do not affect day-to-day use:

- **Hooks**: every guard and timing hook runs in full (SessionStart / PreToolUse / PostToolUse / SubagentStop / Stop — 14 trigger groups, 17 hooks). Only `PreCompact` (update context state before compaction) does not fire; `FileChanged` (hot-reload on `config.json` edits) takes effect equivalently through the PostToolUse `write|edit` channel (every in-session write|edit that hits `config.json` hot-reloads and injects a "GSD config reloaded" summary); post-compaction context levels come from `read_context_budget` reading the host's real meter, which covers most of the `PreCompact` gap. Blind spot: direct edits outside the session (external editors / bash changing `config.json`) bypass the channel (the host has no file-watch events) and do not trigger the reload. The summary fires on the file hit alone, and does not judge whether the write itself succeeded or was blocked.
- **Command naming**: the Claude Code edition ships `gsd:xxx` slash commands and `gsd-*` skills one for one; on DSH the same abilities are used directly as `/gsd-*` — only the name shape differs.
- **Named subagents**: Claude Code's `agents/*.md` definitions (tool allow-lists, model tiers) are not registered on DSH; skills read the matching role definition into the subagent session at runtime, enforcing the equivalent discipline (see the runtime note inside each skill).

## Startup overhead

The plugin adds typically **≈270 ms** to session startup (baseline without the plugin 9 ms → with the plugin 279 ms, difference of medians). Full methodology, measurement setup, and caveats live in [BUILD.md](./BUILD.md).

## Bootstrapped (a fun aside)

This project is built by itself: once installed into a verification instance, its own skills / engine / hooks drive this repo's entire development process (dogfooding). Curious? See [`.planning/`](./.planning/).

Builders and re-verifiers: [BUILD.md](./BUILD.md); upstream package metadata (SBOM): [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).

**Listed in the [GSD EoS Registry](https://github.com/open-gsd/gsd-core/blob/next/docs/registries/eos-registry.md).**

## License

MIT — see [LICENSE](./LICENSE). Bundles upstream content: GSD Core (MIT, © 2026 Open GSD), DeepSeek Harness (MIT).
