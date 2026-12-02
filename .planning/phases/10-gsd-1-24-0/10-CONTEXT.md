# Phase 10: GSD 1.24.0 追齐 - Context

**Gathered:** 2026-12-02
**Status:** Ready for planning

<domain>
## Phase Boundary

把包内引擎从 `@opengsd/gsd-core@1.23.0` 升级到 `1.24.0`：构建三档取证与 gates A/B/C 全绿、tracked 面版本全链联动（`pins.json` / `package.json` / `build.mjs` 默认值 / `tests` 锚点 / README 与 docs 字样）、1.24 差异面（5 个变更 hook + 3 个共享 lib）桥接行为回归通过，升级不变式（72 skills == 72 commands / 阈值体系 50-65-75 / `read_context_budget`）守恒。不包含 FileChanged 适配器（Phase 11）与发布面（Phase 12）。
</domain>

<decisions>
## Implementation Decisions

### Claude's Discretion

All implementation choices are at Claude's discretion — pure infrastructure phase. 约束仅来自 REQUIREMENTS `UPG-01..04` 与本文件的 `## Specific Ideas` 中已固化的里程碑研究事实；一切可逆技术选择由执行 agent 基于研究自行拍板。
</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `build.mjs` — `fetchEngine`（三档取件：① `GSD_TARBALL` → ② `.build-cache/opengsd-gsd-core-<ver>.tgz` → ④ 在线 `npm pack`）、`checkTarballIntegrity`（按 `THIRD-PARTY-NOTICES.md` 行 sha512+sha1 双哈希 fail-closed）、gate A/B/C、`injectNote`（72 份 `gsd:dsh-adapter` 注块）、`rewrite`（`build/lib/rewrite-map.cjs` 单一来源）
- `tests/` — `bridge-gate.test.mjs`、`build-smoke.test.mjs`、`compat-matrix.test.mjs`、`context-budget.test.mjs`、`docs-consistency.test.mjs`、`pack-contents.test.mjs`、`plugin-boot.test.mjs`、`rewrite-map.test.mjs`、`row-probe.test.mjs`、`uat-harness.test.mjs`、`version.test.mjs`、`run-gates.sh`
- `.build-cache/opengsd-gsd-core-1.23.0.tgz` — 既有缓存档；升级后应新增 `1.24.0.tgz`（若无则走 ④ 在线档）

### Established Patterns
- 版本升级 = `build.mjs` 默认 `GSD_VERSION` + `THIRD-PARTY-NOTICES.md` 新版本行 + `build/assets/pins.json` + `package.json` + README/CHANGELOG 对齐，锚点由 `tests/check-pins`（现为 `version.test.mjs` / `docs-consistency.test.mjs` 等）守卫
- Phase 06（1.20.1→1.23.0）先例：三档取件各至少一次独立构建 exit 0；① ② 档完整性标记行字不同；取到字节双哈希与 notices 行逐字节一致
- 证据纪律（Key Decision 10）：判据环境一律一次性 `mkdtemp('/tmp/dsh-uat-')`，真实 `~/.dsh` 只读零触碰
- 引擎升级 = 改 `gsd-core/`（repo 内嵌引擎），发布才发新插件版本（Phase 12）

### Integration Points
- 升级后引擎包 = `gsd-core/`：所有 skills（72 份 adapter 注块）与 hooks 从它运行
- 桥接行为回归入口：`tests/uat-harness.test.mjs` / `tests/bridge-gate.test.mjs` / `row-probe`（宿主隔离树 + `--host` 接线，Phase 08.1 先例）
- DSH 注册的 17 hooks / 14 触发组（`config/gsd-hooks.json`）中 5 个上游变更，需以 1.24 形态复验
</code_context>

<specifics>
## Specific Ideas

- 里程碑研究已固化于 `.planning/research/`（SUMMARY / STACK / FEATURES / ARCHITECTURE / PITFALLS / MILESTONE-PLAN-2026-12-02.md），计划必须按研究事实展开，不复研：
  - 1.23.0 → 1.24.0 delta = 387 文件（155 新增 / 232 变更 / 0 删除）
  - 72 skills == 72 commands 不变；仅 `capture` / `execute-phase` / `pause-work` / `resume-work` 4 份内容有变化
  - `references/context-budget.md` 与 50/65/75 阈值体系字节级零改动
  - hooks registry（`config/gsd-hooks.json` 上游源）字节级零改动；5 个 DSH 注册 hook（`gsd-workflow-guard` / `gsd-agent-isolation-guard` / `gsd-secret-read-guard` / `gsd-context-monitor` / `gsd-read-injection-scanner`）+ 3 个共享 lib 有变化
  - 新的环境变量 `GSD_SECRET_READ_GUARD_ON_CRASH=deny`（DSH 可用性判明并记入差异表，SC2）
- 计划必须以「先写 `THIRD-PARTY-NOTICES.md` 的 `@opengsd/gsd-core@1.24.0` 行（canonical npmjs 双哈希核对）→ 再跑构建取证」为序，否则 `checkTarballIntegrity` 因 notices 无该行而 fail-closed
- 升级不变式守恒的机器证据按 Phase 06/07 先例取：VERSION + runtime-identity 双锚、技能数、阈值文件 diff、`read_context_budget` 可用性
</specifics>

<deferred>
## Deferred Ideas

- FileChanged 等效补齐（Phase 11）、发布面三件与发布字节验证（Phase 12）
- PreCompact 通知、更新横幅 — 需 DSH 上游能力，版本外
- `dsh-gsd@0.0.0-stage` 未 deprecate、旧版 deprecate 措辞 — Phase 12 沿 v2.0 先例
</deferred>
