---
phase: "09"
review_status: issues_found
found: { critical: 0, warning: 4, info: 3, total: 7 }
open: 3
disposed: "2026-12-01"
---

# Phase 09 — Code Review Disposition

Source: `09-REVIEW.md` (depth standard, 4 files). Standing rule: WARNING-level findings must be fixed — WR-01..04 closed in `99ff936`; IN-level remain open advisory.

| ID | Severity | Disposition | Reason |
|----|----------|-------------|--------|
| WR-01 | warning | fixed | `row-probe.mjs`: exact row-set assertion (`dsh-gsd,dsh-gsd/bridge`) before evaluation — degenerate 0/partial rows no longer print a vacuum-green "all N rows load" |
| WR-02 | warning | fixed | `row-probe.mjs`: host boot version guard vs `--dsh` (same shape as compat-probe T-2-03) — first-match stray host can no longer evaluate rows against the wrong truth |
| WR-03 | warning | fixed | both probes: `DSH_INSTALL_DIR` fallback now includes the nested `dsh/node_modules` boot candidate alongside the top-level one (parity with bridge-gate.test.mjs) |
| WR-04 | warning | fixed | `tests/bridge-gate.test.mjs`: `loadHost` classifies by `existsSync(candidate)` — present-but-broken host (incl. transitive-missing `ERR_MODULE_NOT_FOUND`) rethrows instead of silently `t.skip` |
| IN-01 | info | open | first-match-wins ordering note (version guard runs after first-success break; unreachable in single-host CI topology) — advisory |
| IN-02 | info | open | `bridge-gate.test.mjs` truth table hardcodes tested versions instead of deriving from `pins.tested` — advisory |
| IN-03 | info | open | test regex asserts the host's error-detail shape (fail-loud, brittleness only) — advisory |

Verification after fixes: affected tests 17/17 pass; full suite 77 registered / 68 pass / 9 skip / 0 fail; docs-consistency unaffected (no doc changes).
