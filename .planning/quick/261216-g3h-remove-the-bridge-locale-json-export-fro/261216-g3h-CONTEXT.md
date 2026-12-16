# Quick Task 261216-g3h: Remove the ./bridge/locale/*.json export from package.json and drop its third-channel assertion in tests/docs-consistency.test.mjs, restoring the bridge plugin row display name to the dsh-gsd/bridge module-name fallback - Context

**Gathered:** 2026-12-16
**Status:** Ready for planning

<domain>
## Task Boundary

Remove the `"./bridge/locale/*.json": "./locale/*.json"` export from package.json and drop its
third-channel assertion in tests/docs-consistency.test.mjs, restoring the bridge plugin row
display name to the `dsh-gsd/bridge` module-name fallback.

Rationale (user-requested): in DSH 0.2.2-rc.5 the plugin detail page shows both mounted rows of
the dsh-gsd bundle as "GSD on DSH". The hooks row (`gsd-hooks-bridge`, row name `dsh-gsd/bridge`)
must stay pointed at this package for the D-02 compatibility preflight (engines.dsh "*") — that
row name is NOT in scope. The duplicated title comes from the IN-02 locale channel added in
milestone 12 (package.json exports `./bridge/locale/*.json` → `./locale/*.json`): DSH's
`readPluginMeta` resolves `${specifier}/locale/en.json` for subpath rows, finds the main locale,
and renders `meta.title` "GSD on DSH" for both rows. Removing the export makes `readPluginMeta`
return no text for the subpath row, and the plugin-manager UI falls back to the row's module name
(`dsh-gsd/bridge`) — the display name the user explicitly wants (matches 1.24.0-1.dsh022 behavior).

</domain>

<decisions>
## Implementation Decisions

### 1. Export removal scope
- Remove exactly one line from package.json exports: `"./bridge/locale/*.json": "./locale/*.json",`.
- KEEP: `"./bridge": "./bridge.js"` (runtime row boot, D-02 gate), `"./bridge/icon": "./icon.svg"`
  (row icon), top-level `"./locale/*.json"` (main row locale), `"./icon"`, `"."`, `"./package.json"`.

### 2. Test assertion shape
- Replace the positive IN-02 third-channel assertion (tests/docs-consistency.test.mjs lines 219-226,
  including its intro comment) with a NEGATIVE guard: assert `./bridge/locale/*.json` is ABSENT from
  exports, with a comment recording the display-name contract (bridge row must fall back to
  moduleName; re-adding a bridge locale channel would re-dup the title).
- Keep all remaining ⑩ INST-06 assertions unchanged (locale double keys en/zh, icon three channels,
  files whitelist).

### 3. Version pins
- Do NOT bump package.json version or pins.json. Prior quick tasks (e.g. 261207-otu) changed code
  and tests without version bumps; version rotation is milestone-level (v2.2 rot commits). The
  exports change does not alter runtime behavior pinned by pins.json (dsh/bridge pins untouched).

### 4. Live profile reinstall
- Out of scope for this quick task. The installed profile copy
  (/Users/wenyue/.dsh/profiles/web/node_modules/dsh-gsd, v1.25.0-1) is a separate real directory,
  not a link to this checkout; repack/redistribution happens at release. Do not run `dsh plugin add`
  mid-flow.

### 5. Documentation
- Do NOT edit README.md / CHANGELOG.md / docs/ in this task — doc rotation is milestone-level.
- Do NOT touch archived milestone artifacts (.planning/milestones/v2.1-phases/12-release-uat/*).
  The rollback rationale lives in the negative test guard comment and this CONTEXT.md.

### 6. Git scope authorization (supersedes the standing no-git-ops memory rule for this scoped task)
- Basis (user instruction, verbatim): 用户明确要求「启动 gsd-quick --full 流程来搞定这件事」。gsd-quick 的核心保证即原子提交：executor 对代码改动做原子提交、编排者对 quick 产物与 STATE.md 做收尾提交，均属该流程的既定步骤。
- Scope: executor 只 stage/commit 本次任务改动的 2 个代码文件（package.json, tests/docs-consistency.test.mjs），不得 stage 任何预先存在的改动，不得 push、不得切换/创建分支（branch_name=None）、不得触碰 STATE.md / ROADMAP.md / REQUIREMENTS.md / PROJECT.md（编排者所有）。
- Precedence: 本决策晚于 RESEARCH.md §User Constraints 7 所引用的存量禁 git 记忆规则，对本 quick 任务的上述受限提交范围生效；超出范围的一切 git 写操作仍禁止。

### Claude's Discretion
- Whether the negative guard goes into test ⑩ INST-06 (same file, adjacent position) — yes, chosen
  to keep all metadata-compliance assertions in one place.
- Comment wording for the negative guard — concise Chinese, matching the file's existing style.

</decisions>

<specifics>
## Specific Ideas

- Verification probe for the rolled-back resolution path (mirrors milestone-12 review technique):
  from a module file inside the package, `import.meta.resolve('dsh-gsd/bridge/locale/en.json')`
  must now THROW `ERR_PACKAGE_PATH_NOT_EXPORTED` (Node self-reference through this package's
  exports), while `import.meta.resolve('dsh-gsd/locale/en.json')` still resolves. This proves the
  host's `readPluginMeta` takes the no-locale path whose UI fallback is the module name.
- Full test suite: `node --test --test-concurrency=1 tests/*.test.mjs` must be green after the
  assertion swap, in particular tests/docs-consistency.test.mjs ⑩ and tests/pack-contents.test.mjs.

[End of specifics]

</specifics>

<canonical_refs>
## Canonical References

- Host resolution logic (installed DSH 0.2.2-rc.5): @deepseek-ai/dsh-app-boot
  src/package-meta.ts readPluginMeta (subpath specifiers never read package.json; locale resolved
  via `${specifier}/locale/<lang>.json`); UI fallback to row moduleName in
  @deepseek-ai/dsh-client-ui-plugin-manager src/client/presentation.ts (`row.meta?.title ??
  row.moduleName`).
- Milestone 12 review artifacts (historical, in-repo): .planning/milestones/v2.1-phases/12-release-uat/
  12-REVIEW.md §IN-02 gap description and 12-REVIEW-FIX.md (added the export + third-channel
  assertion). This task deliberately rolls that channel back per the user's display-name choice.
- dsh-gsd cordis.patch.yml: row id `gsd-hooks-bridge`, name `dsh-gsd/bridge` — the D-02 row-name
  decision that must NOT be reverted.

</canonical_refs>
