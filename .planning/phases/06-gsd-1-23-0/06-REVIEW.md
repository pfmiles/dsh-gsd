---
phase: 06-gsd-1-23-0
reviewed: 2026-11-29T11:28:00Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - BUILD.md
  - gsd-core/VERSION
findings:
  critical: 0
  warning: 2
  info: 0
  total: 2
  necessity: 0
status: issues_found
---

# Phase 06: Code Review Report (Re-review — incremental)

**Reviewed:** 2026-11-29T11:28:00Z
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

Incremental re-review of the Phase 06 (`GSD 1.23.0` baseline migration) fix commit `bcba0b6` ("fix(06): WR-01 WR-02 …"). **Scope resolver state: `degraded (no-task-commits-since)`** — the phase-range fallback spilled unrelated Phase-07 files into the candidate list, so the dispatcher narrowed to an explicit Tier-1 list: `BUILD.md` + `gsd-core/VERSION`. All findings below are new (fresh IDs; WR-01/WR-02/IN-01 IDs belong to the prior review and stay in `06-REVIEW-DISPOSITION.md` unchanged).

**Prior-finding verification (triage continuity):**
- **WR-01 (hardcoded matrix-axis strings at BUILD.md:201) — fix verified effective.** The axis text is now pointer-based (`pins.matrix.dsh` / `pins.matrix.gsd` named pointers, reviewer-preferred option ①); no axis version literals remain on line 201. Pointers were cross-checked against `build/assets/pins.json` (`matrix.dsh = ["0.2.2-rc.5","0.2.1-rc.5"]`, `matrix.gsd = ["1.23.0","1.20.1"]` — all four claims match).
- **WR-02 (deleted CI first-green status record) — fix verified effective, and the restored facts independently re-verified.** Through `gh run list` (account pfmiles, workflow `compat-matrix`): exactly 6 runs, all `conclusion: success`, latest `databaseId 45939871087` @ `2026-11-27T04:25:38Z` — matches BUILD.md:202 verbatim. Per-SHA workflow inspection of the run head SHAs (`eee1145…`, `42cc5ba…`, `a0529ac…`, `9e99cd6…`, `20e20c0…`) shows every run executed the OLD matrix (`dsh 0.2.2-rc.1`, gsd `1.20.1`/`1.19.0`), and `origin/main` still carries that old matrix while HEAD holds the new one (`origin/main..HEAD` = 86/0, nothing pushed) — "本 phase 矩阵尚未 push" is accurate. The "CI 必然走在线取件档" claim now carries the "出自本地取件逻辑、非 CI 实测" qualifier, and its mechanics check out structurally: build.mjs:273 keys `.build-cache/opengsd-gsd-core-${GSD_VERSION}.tgz` off the *requested* version, `.build-cache/` is gitignored, and the CI workflow seeds no cache — so the 1.20.1 regression cell resolves to tier ④ online fetch. "本地 actionlint 已备，0 findings" is also true: actionlint is present and reports 0 findings on the local workflow.
- **IN-01 (D-07 regression-tier semantics only in YAML comment)** — out of this re-review's file scope per the dispatcher; it does not newly surface in these two files (BUILD.md:201 in fact now documents the semantics, mirroring the YAML comment). Left open for the orchestrator.

**`gsd-core/VERSION` consistency check (passes):** on-disk content is exactly `1.23.0` (no trailing newline; gitignored build product under `gsd-core/` — reviewed for consistency only). Consistent with `pins.matrix.gsd[0]` (`1.23.0`), `pins.version` / `package.json` prefix (`1.23.0-1.dsh022`), BUILD.md's documented default `GSD_VERSION=1.23.0`, the §⑦ SBOM 1.23.0 row, and the live second anchor of gate A — `gsd-core/bin/gsd-tools.cjs runtime-identity --raw` returns `{"packageName":"@opengsd/gsd-core","version":"1.23.0"}`. `check-pins.mjs --offline` passes (`pins: all consistent (line dsh022)`), confirming package.json ↔ pins.json alignment at `0.2.2-rc.5`.

**New findings:** 2 warnings (BUILD.md:179 stale hardcoded DSH line version that contradicts the machine truth one section above; BUILD.md:16 CI test-tally that does not sum to the stated total). No critical findings. Necessity was assessed per necessity-review.md: none of the findings are necessity-category (the stale/incorrect literals are factual drift in the build-contract document, not impossible-state guards); `necessity: 0`.

## Warnings

### WR-03: ⑨ 表 022 行硬编码 `0.2.2-rc.1` 与机器真源（pins.json/package.json = `0.2.2-rc.5`）漂移，且窗口串违反 check-pins 精确门禁

**File:** `BUILD.md:179`（对照 `build/assets/pins.json:5-13`、`package.json:22`、`build/lib/check-pins.mjs` (g)/(h3)）
**Issue:** The WR-01 fix removed the hardcoded axis strings from line 201 but left the adjacent ⑨ table (lines 177–181) with the same defect class — and, provably, with a *wrong* value. Line 179 hardcodes 定位 as "当前行：DSH `0.2.2-rc.1`" and 窗口 as "`>=0.2.2-rc.1 <0.3.0-0`", but the machine truth is `0.2.2-rc.5`: `pins.json` lines.022.dsh/dshRange = `0.2.2-rc.5`, `package.json` engines.dsh = `0.2.2-rc.5`, and check-pins enforces exact equality (gate (g): `engines.dsh !== dshRange` → exit 2; gate (h3) additionally forbids any width window — "pin-per-rc 发布要求 engines.dsh 与桥 pin 同精度"). The `>=…<…` window string therefore cannot correspond to any passing pin state. `check-pins --offline` currently passes with `0.2.2-rc.5`, so the table's `0.2.2-rc.1` is a stale literal (it matches the values of the retired CI matrix on `origin/main`, i.e. the exact hardcode-drift WR-01 warned about, one table up from the fixed line). It also contradicts line 175's own claim that the table "只陈述语义，不硬抄第二份" and line 200's restated discipline "禁止在多处硬编码行号/版本（漂移面）". The cross-reference "（踩线示例见 §② 语义）" is dead: §② is the staging chain and contains no window-bound example.
**Fix:** Point the two cells at pins.json like the (fixed) line 201 does — e.g. 定位 → `当前行：DSH \`pins.lines.022.dsh\`（现为 0.2.2-rc.5）`, 窗口 → `engines.dsh = \`pins.lines.022.dshRange\` = 0.2.2-rc.5（pin-per-rc 精确门禁，check-pins (g)/(h3)）`, and delete the dead "（踩线示例见 §② 语义）" suffix. (Minimal acceptable variant: correct both literals to `0.2.2-rc.5`.)

### WR-04: TL;DR 测试预期中 CI 档 pass/skip 相加 ≠ 声明总数（62 + 7 = 69 ≠ 68）

**File:** `BUILD.md:16`
**Issue:** The single-source-of-truth verification contract states 预期 68 tests total (`live 环境 68/68`), yet the CI row reads "CI 含宿主包 62 pass / 7 skip" — 62 + 7 = 69, one more than the stated total. The local row (59 + 9 = 68) and live row (68/68) both sum to 68, so the CI row is internally inconsistent: one of "62"/"7" is off (most plausibly "7" is a typo for "6": host-gated tests that skip locally (9) run in CI (6 remain skipped, 59 → 62 pass), which sums to 68). Static count of top-level `test()` calls across `tests/*.test.mjs` = 68 (2+9+13+16+4+3+7+4+7+3), matching the stated total. This line was rewritten post-`3f8bb18e` (blame: `f3375eb`, a Phase-07 commit); as BUILD.md is the stated single source of truth for per-environment pass/skip expectations, a wrong expected tally will mislead CI-result interpretation and any gate comparing CI output against this table. Standalone CI re-run is currently impossible (matrix unpushed — same condition WR-02 records), so the correct split cannot be confirmed by execution today.
**Fix:** Reconcile the CI row to a total of 68 — the arithmetic-consistent hypothesis is `62 pass / 6 skip`; fix the literal and re-confirm against the first real post-push CI run before treating this table as verified.

---

_Reviewed: 2026-11-29T11:28:00Z_
_Reviewer: DeepSeek (gsd-code-reviewer)_
_Depth: standard_
