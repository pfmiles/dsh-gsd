---
phase: 09-real-uat
reviewed: 2026-12-01T15:12:53+08:00
depth: standard
files_reviewed: 4
files_reviewed_list:
  - .github/workflows/compat-matrix.yml
  - build/lib/compat-probe.mjs
  - build/lib/row-probe.mjs
  - tests/bridge-gate.test.mjs
findings:
  critical: 0
  warning: 4
  info: 3
  total: 7
  necessity: 0
status: issues_found
---

# Phase 9: Code Review Report

**Reviewed:** 2026-12-01T15:12:53+08:00
**Depth:** standard
**Files Reviewed:** 4
- `.github/workflows/compat-matrix.yml`
- `build/lib/compat-probe.mjs`
- `build/lib/row-probe.mjs`
- `tests/bridge-gate.test.mjs`

**Status:** issues_found (0 critical / 4 warning / 3 info)

## Summary

Adversarial review of the phase-09-02 CI-fix scope, cross-checked against
`build/assets/pins.json` (the seven-cell contract), `package.json`,
`cordis.patch.yml`, `bridge.js`, `build/lib/check-pins.mjs`, the workflow-gating
tests (`tests/compat-matrix.test.mjs`, `tests/row-probe.test.mjs`), the project
conventions in `08.1-PATTERNS §2` (no repo-root `CLAUDE.md` exists; phase
conventions live in `.planning/…/*-PATTERNS.md`), and the registry facts that
the probes rely on (`npm view` confirming `@deepseek-ai/dsh-app-boot` versions
are release-locked to the `@deepseek-ai/dsh` runtime version, e.g. dsh
`0.2.2-rc.1` → boot `0.2.2-rc.1`; the npm publish of the local dsh install
shows a static `bin.dsh = lib/bin.js`).

No Critical findings. Verified clean and not flagged:

- **compat-probe core contract** — exit 0/1/2 semantics are documented and
  correctly implemented; every pass prints a grep-able verdict line
  (`compat-probe: install-ok confirmed …`) and every non-pass exits non-zero
  (`fail-closed`). The `hostVersion === --dsh` guard (compat-probe.mjs:91-99)
  is sound because boot versions track the runtime exactly (registry-verified
  above), so a stray/hoisted copy cannot fake a green cell.
- **row-probe evaluation loop** — unresolved/incompatible/pin-drift/row-load
  all produce findings and `result.ok=false → exit 2`; the host-load failure
  path exits 1 (`fail-closed`). Bridge load errors break on non-absent errors
  instead of masking them (row-probe.mjs:238-248).
- **Workflow YAML semantics** — `inputs.*` vs `matrix.*` gates are steps-level
  (job-level `if:` has no matrix context, correctly); quoting of
  `$RUNNER_TEMP`, `$GSD_TGZ`, `file:$PWD` and `$GITHUB_ENV` is correct;
  `bash -e` default means a failed `npm pack`/`ls` glob/`npm install`/add
  reds the step; PATH/DASH_HOME/DSH_INSTALL_DIR scoping is step-scoped as
  intended and propagated to later steps via `$GITHUB_ENV`; the pnpm spawn fix
  is real (pnpm 9 static `bin/pnpm.cjs`, `npm_config_ignore_workspace_root_check`
  maps to pnpm's `ignore-workspace-root-check`).
- **Seven-cell matrix ↔ pins coherence** — the hardcoded include list matches
  `pins.matrix` today AND is machine-gated by `tests/compat-matrix.test.mjs`
  ②/③ (cells derived from pins, ghost/duplicate/reject cells fail).
- **Matrix idempotency** — all host installs live under `$RUNNER_TEMP`
  (`--prefix`), repo root has zero install, `--no-save`/`--no-package-lock`
  keep every cell hermetic; `fail-fast: false` + 30-min job timeout fit the
  workload.
- **Test ① truth table** — asserting `evaluatePluginCompatibility === undefined`
  for the six tested values + spot checks is a real host-truth复证, and the
  gate is the host's own code, no local semver math.

The warnings below are all robustness/fail-open refinements on the probe/test
edges — none is reachable in the current single-host CI topology (which the
2026-11-30 → 2026-11-30 green run proves), but each widens a hole through which
future drift could green a cell without the check it claims to run.

## Warnings

### WR-01: row-probe can exit 0 with zero or partial rows parsed — silent pass

**File:** `build/lib/row-probe.mjs:191-201` and `:278-279`
**Issue:** `main()` parses `cordis.patch.yml` and hands the result straight to
`evaluateRows` without validating that the parse actually recovered the rows
being claimed. `evaluateRows` is load-bearing empty-input-safe by design
(`tests/row-probe.test.mjs:45-53` enshrines `rows: [] → ok:true`), and the
bridge-load block is skipped entirely when `rows.find(...)` misses. So if the
patch is ever reformatted/renamed such that `parseRows` returns `[]` or a
partial list (e.g. a row id rename to `gsd-hooks-v2`), the probe does zero real
work yet prints the grep-able green verdict `row-probe: all 0 rows load under
dsh …` and exits 0. That is exactly the product contract this repo forbids:
`check-pins.mjs:143-148` already fails closed against the analogous zero-iteration
degeneration, and the review standard treats a probe that can silently pass
without checking what it claims as Warning-or-higher. (A same-repo unit test
`tests/row-probe.test.mjs:20-26` would eventually red the CI full-test step on
today's patch shapes, but the probe's own step-level verdict goes green first —
the defense is a separate, independently-maintained check, not probe
fail-closure.)
**Fix:** After `const rows = parseRows(patches)`, verify the exact expected
shape — `rows.length === 2` with ids `gsd` and `gsd-hooks-bridge` (names
`dsh-gsd` / `dsh-gsd/bridge`) — and `finish(1, 'row-probe: patch parse did not
yield the expected rows …')` otherwise, before any evaluation.

### WR-02: row-probe lacks the T-2-03 host-version guard that compat-probe carries

**File:** `build/lib/row-probe.mjs:165-178` (load loop; contrast
`build/lib/compat-probe.mjs:91-99` which has the guard)
**Issue:** The host-candidate loop imports the first loadable candidate and
immediately evaluates the rows with it — there is no check that the loaded
boot module's version equals `--dsh`. compat-probe protects the same loop with
`hostVersion === values.dsh` (T-2-03, "stray hoisted copy resolves to the wrong
truth"), but row-probe never reads the boot `package.json`. Its documented
fallbacks (`--host` absent → repo `node_modules` two layers + `DSH_INSTALL_DIR`,
usage line 17) all cross an environment/tree boundary with zero identity
verification, so a wrong-version host that happens to be first in the candidate
order evaluates every row with the wrong truth table and can green-light rows
the tested runtime would disable. Not reachable in the current matrix (the
`--host` isolation tree contains exactly one host install because `pnpm@9.15.9`
and the plugin tgz provide no second `@deepseek-ai` host — deps verified), but
the fallback paths are unguarded by contract.
**Fix:** After `hostDir` resolves (row-probe.mjs:170), read
`join(hostDir, 'package.json')` and require `.version === values.dsh`, else
`finish(1, …)`, mirroring compat-probe.mjs:91-99.

### WR-03: DSH_INSTALL_DIR fallback pushes only the top-level boot candidate in both probes

**File:** `build/lib/compat-probe.mjs:69-70` and `build/lib/row-probe.mjs:137-138`
**Issue:** The two-layer candidate shape (hoisting top layer + nested
`@deepseek-ai/dsh/node_modules/@deepseek-ai/dsh-app-boot` layer) that this phase
added for the 2026-11-30 nested co-install shape is only applied to (a) explicit
`--host` trees and (b) the repo-root fallback. The `DSH_INSTALL_DIR` fallback
push is top-level only in both probes — inconsistent with
`tests/bridge-gate.test.mjs:29-32`, which correctly pushes BOTH layers for
`DSH_INSTALL_DIR`. Any caller using the documented
"repo node_modules or DSH_INSTALL_DIR" mode (usage lines of both probes) against
a nested co-install tree — precisely the failure shape this phase fixed
elsewhere — gets exit 1 "cannot resolve the DSH host boot module" even though a
perfectly loadable two-layer host is present. Fail-loud, not silent, so this is
a robustness/consistency warning, not a correctness blocker.
**Fix:** In both probes' non-explicit branch, push the nested candidate
`join(install, 'node_modules', '@deepseek-ai', 'dsh', 'node_modules',
'@deepseek-ai', 'dsh-app-boot', 'lib', 'index.js')` alongside the top-level
install candidate, keeping the same order as the explicit-`--host` branch.

### WR-04: bridge-gate loadHost treats a broken-but-present host as absent (skip = green)

**File:** `tests/bridge-gate.test.mjs:40-49`
**Issue:** The file's own contract (lines 38-39, and `08.1-PATTERNS §2:334-335`)
says only "host not installed" may skip and any broken/半装 tree must rethrow.
But the discriminator is `error.code === 'ERR_MODULE_NOT_FOUND'`, and Node
raises exactly that code when the candidate file EXISTS but one of its
_transitive_ imports is missing (half-installed tree). That failure is silently
classified as "host absent" → `t.skip` → the suite passes with zero真值 checks
against a host that is present and damaged — the exact "skip ≠ fail" trap this
repo's own workflow guards warn against (cf. `tests/compat-matrix.test.mjs:243-247`).
The error code cannot carry the file-exists/fixture-missing distinction; today
only the `node_modules` path failure mode of a broken tree would rethrow.
**Fix:** Discriminate by filesystem state instead of error code: before
importing a candidate, `existsSync(candidate)` — if the file exists but the
import throws (any code), `throw error` immediately; only accumulate-and-skip
when the candidate file itself does not exist (final `t.skip` unchanged).

## Info

### IN-01: compat-probe version guard runs after first-success break (ordering note, unreachable in CI topology)

**File:** `build/lib/compat-probe.mjs:76-99`
**Issue:** The loop breaks on the first importable candidate (line 80) and the
`hostVersion === --dsh` guard is applied only afterwards — a tree containing a
top-layer boot of version A plus a nested boot of version B (the requested one)
reds against A without trying candidate B. Today this state cannot occur in the
matrix: the isolation install places exactly one `@deepseek-ai/dsh` (the matrix
version) and neither `pnpm@9.15.9` nor the packed plugin depends on
`dsh-app-boot`, so two boot versions in one tree is ruled out by the install
topology. Documented as the "first-match-wins" pitfall the review was asked to
trace; not a blocker.
**Fix:** If robustness for hand-constructed trees is wanted, move the version
read/compare inside the loop and `continue` to the next candidate on mismatch,
falling through to the existing exit-1 when no candidate matches.

### IN-02: bridge-gate truth table hardcodes tested values instead of deriving from pins.tested

**File:** `tests/bridge-gate.test.mjs:60-68` vs `build/assets/pins.json:16-25`
**Issue:** The six "tested" versions are literals duplicating
`pins.tested['@deepseek-ai/dsh']`, while the matrix cells are machine-derived
from pins by `tests/compat-matrix.test.mjs:49-75`. If pins gains/loses a tested
value, the workflow cells are forced to follow (that test derives from pins),
but this truth table silently keeps testing the old set — a quiet coverage
drift in the host-truth regression. The two spot values (`0.2.3-alpha.3`,
`0.3.0`) are intentionally "抽查" and should stay literal.
**Fix:** Read the six values from `pins.tested['@deepseek-ai/dsh']` at test
start (assert length 6 first, as compat-matrix.test.mjs ② does), and keep the
spot-check literals in a separate array.

### IN-03: fixture assertion regexp couples the test to the host's error-detail shape

**File:** `tests/bridge-gate.test.mjs:93-97`
**Issue:**
`assert.match(JSON.stringify(result.findings), /@deepseek-ai\/dsh-agent/)`
asserts the host's message/format internals (`detail: JSON.stringify(issue.requirements ?? issue)`,
row-probe.mjs:83) rather than only the semantic fact that an `incompatible`
finding carries that peer. A host that renames the key shape (e.g. replaces
`requirements` with a different object, or nests it) breaks this test even
though the gate still correctly rejects — fail-loud red, not a silent pass, so
brittleness/maintenance noise rather than a reliability defect.
**Fix:** Assert on the structured finding instead of the serialized shape —
capture the `incompatible` finding object and assert
`f.requirements?.['@deepseek-ai/dsh-agent']` is defined (or the equivalent
stable key), keeping only the `code === 'incompatible'` assertion as format-free
as the host contract allows.

---

_Reviewed: 2026-12-01T15:12:53+08:00_ / _Reviewer: Claude (gsd-code-reviewer)_ / _Depth: standard_
