# Quick Task 261207-otu: 根据上述分析结论,检查我们的readme.md是否真的存在上述问题,若存在,请将readme.md里的相关命令更正,凡是遇到需要提供profile名的地方,一律默认用web。如遇任何需决策的问题、且无推荐选项、必须人工拍板的,再与我讨论 - Context

**Gathered:** 2026-12-07
**Status:** Ready for planning

<domain>
## Task Boundary

检查 README.md 中 `dsh plugin ...` 相关命令。已验证事实(本机 @deepseek-ai/dsh@0.2.2-rc.5 源码 + 实测):

- `dsh plugin` 是 dsh CLI 核心内置子命令(与 dsh-market 插件无关),本质是向 profile 目录中的 pnpm 转发参数。
- 自 v0.2.1-alpha.1 起 `--profile <name>` 为必填且必须位于被转发的 pnpm 参数之前;实测 `dsh plugin add dsh-gsd` 报 `error: required option '--profile <name>' not specified`。
- 因此 README 中所有裸形式 `dsh plugin add ...`(无 `--profile`)均为失效形态,需要更正。

范围:**仅 README.md** 及其被本仓库一致性测试(tests/docs-consistency.test.mjs)锁定的联动断言;不主动改动 BUILD.md、docs/*、其他文档,除非一致性测试因 README 改动而失败且改断言是唯一出路。

</domain>

<decisions>
## Implementation Decisions

(用户预先裁定:仅当「无推荐选项 且 必须人工拍板」时才向他提问;经逐项检查,本轮所有灰区均有明确推荐,不提问,记录如下。)

### 1. profile 占位默认值 — D1
- 所有需要 profile 名的地方一律用 `web`:`dsh plugin --profile <name> ...` → `dsh plugin --profile web ...`。
- 保留「可指定其他 profile」的说明性语言(改为以 web 为默认的措辞)。

### 2. 裸命令补 `--profile web` — D2
- `dsh plugin add dsh-gsd` → `dsh plugin --profile web add dsh-gsd`(README 中每一处,zh 与 en 段同步)。
- `dsh plugin add github:pfmiles/dsh-gsd` → `dsh plugin --profile web add github:pfmiles/dsh-gsd`。
- `dsh plugin add dsh-gsd@<version>` → `dsh plugin --profile web add dsh-gsd@<version>`(版本形态说明不变)。

### 3. 双语同步 — D3
- README 的 zh 段与 en 段必须同步更正,不允许只改一边。

### 4. 一致性测试联动 — D4
- README 与 tests/docs-consistency.test.mjs 是被既有会话反复确认的耦合对:若测试断言了旧命令形态,必须随 README 一并更新断言,并保证 `npm test` 全绿(这是既有项目不变量,视为强制义务而非可选)。

### 5. Git / STATE 纪律(项目长期规则,强制) — D5
- **禁止任何 git 写操作**:不 `git add` / `commit` / `stash` / `checkout` / `switch` / `rebase`;`git diff`、`git status --short` 等只读操作允许。
- **禁止触碰 STATE.md / ROADMAP.md / REQUIREMENTS**。本 quick 任务照常产出 PLAN/SUMMARY/VERIFICATION 工件,但不更新 STATE.md「Quick Tasks Completed」表、不做最终文档提交——这两步按项目规则豁免,在 SUMMARY 中记录偏差。
- 不提交 12-REVIEW-FIX.md(若工作区存在)。

### 6. 已有代码块形态 — D6
- 仅更正命令本身与紧邻的引导文字;不改动功能叙述、版本号、CHANGELOG 引用等其他内容。

### 7. R1 裁定:docs/dshmarket/README.md 同波修正 — D7(2026-12-07,research 后裁定)
- docs/dshmarket/README.md 的裸名安装行与 README 顶格行被 ⑫ byte 锁死;README 更正后其为失效命令形态。
- 裁定:**同波修正** docs/dshmarket/README.md 的安装命令行为 `dsh plugin --profile web add dsh-gsd`(及其「与 README 逐字一致」的说明文字),tests/docs-consistency.test.mjs ⑫ 的常量、`--profile <name>` 锚、market byte 锁同步换为新 canonical(**守卫强度不减**,仍是 per-half 计数 + byte 相等)。
- package.json:4 description、BUILD.md、MIGRATION.md、STATE/ROADMAP/REQUIREMENTS 一律不动(R2-R4 归档为 deferred,见 SUMMARY)。

### Claude's Discretion
- 具体每处的改写措辞(zh/en)由 planner/executor 酌定,遵循 D1–D7。
</decisions>

<specifics>
## Specific Ideas

- 已实测证据链:src/args.ts#L187-L203(plugin 子命令注册、requiredOption --profile)、实测报错原文 `error: required option '--profile <name>' not specified`、升级指南 v0.2.1-alpha.1/plugin-option-placement(迁移办法)与 v0.2.2-rc.5 帮助文本 `dsh plugin --profile tui add <package>`。
- 正确形态参考:`dsh plugin --profile web add dsh-gsd`。
</specifics>

<canonical_refs>
## Canonical References

- /Users/yue.weny/.nvm/versions/node/v24.21.0/lib/node_modules/@deepseek-ai/dsh/src/args.ts(L187-203)
- /Users/yue.weny/.nvm/versions/node/v24.21.0/lib/node_modules/@deepseek-ai/dsh/src/plugin.ts(L71-108)
- /Users/yue.weny/.nvm/versions/node/v24.21.0/lib/node_modules/@deepseek-ai/dsh/docs/upgrade-guide/v0.2.1-alpha.1/plugin-option-placement/guide.zh.md
- 本仓库 README.md 当前命令形态(grep `dsh plugin`)
</canonical_refs>
