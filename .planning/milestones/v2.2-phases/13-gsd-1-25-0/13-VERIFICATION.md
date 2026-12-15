---
phase: 13-gsd-1-25-0
verified: 2026-12-14T07:55:17Z
status: passed
score: 16/16 must-haves verified
covered_files: [".github/workflows/compat-matrix.yml", ".planning/phases/13-gsd-1-25-0/13-01-PLAN.md", ".planning/phases/13-gsd-1-25-0/13-01-SUMMARY.md", ".planning/phases/13-gsd-1-25-0/13-02-PLAN.md", ".planning/phases/13-gsd-1-25-0/13-02-SUMMARY.md", ".planning/phases/13-gsd-1-25-0/13-03-PLAN.md", ".planning/phases/13-gsd-1-25-0/13-03-SUMMARY.md", "BUILD.md", "CHANGELOG.md", "README.md", "THIRD-PARTY-NOTICES.md", "build.mjs", "build/assets/pins.json", "build/lib/check-pins.mjs", "locale/en.json", "locale/zh.json", "package.json", "tests/build-docs-rotation.test.mjs", "tests/build-smoke.test.mjs", "tests/docs-consistency.test.mjs", "tests/notices-consistency.test.mjs", "tests/run-gates.sh", "tests/upgrade-surface.test.mjs", "tests/version.test.mjs"]
covered_digest: "v4:sha256:611a8d3a710c6bfc4b661443b5a3135555a4dbb72b70b26939c2ee6a08cc752f"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 16/16
  previous_digest: "v4:sha256:d962daf1e4d7062ecd405b3fff2a282d5b37c46dc5ff77976b29d9201feae334"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 13: GSD 1.25.0 追齐 Verification Report

**Phase Goal:** 按 playbook 两轮经验把引擎追平 `@opengsd/gsd-core@1.25.0`——以 canonical tarball 双解包 `diff -rq` 为唯一事实源逐行 tier 定级，每类差异落「纯引擎升级直追平 / DSH 方言等效·显式承保」两分支之一；canonical 双哈希锁定先行，全链锁步到 `1.25.0-1` 字面，三档取件构建 + gates A/B/C 取证。
**Verified:** 2026-12-14T07:55:17Z（执行日 2026-12-14）
**Status:** passed
**Re-verification:** Yes — after code-review fixes (stale digest refresh)
**Re-verification scope:** **code-review 修复后重验证（commit c865f48 WR-01 effective lineKey 标签 / a8f14b6 WR-02 gate (d) 拒绝文案双形态 覆盖面）**。两张修复票仅改 `build/lib/check-pins.mjs`（git diff 逐 hunk 核过：8 处诊断字符串替换 + 1 处 (d) 文案，三导出、matrixTraceability、WR-06 与 gates 逻辑零触碰）。覆盖集与原报告同一（24 文件），digest 经 `gsd_run query verification.fingerprint` 在当前 HEAD 重算并逐字复制入本报告 frontmatter；三档构建取证（/tmp/gsd13-evidence/13-02-{tier1,tier2,tier4}.stdout）自 13-02 后无任何构建管线文件改动（13-02^..HEAD 差集仅 docs/fix 提交，构建相关文件零命中），如实复用。
**Verification mode note:** DSH 运行时 subagent 派发深度已耗尽（delegation depth 0），执行者与 verifier 角色分离按「独立复核轮」实现：本轮（修复后重验证）由 verifier 角色从证据现场重推全部关键等式，不采信既有 SUMMARY 口述——check-pins --offline 现场、gate (d) 负向探针（隔离副本）、`node --test --test-concurrency=1 tests/*.test.mjs` 全量、白名单宇宙门复跑、standalone gates A/B/C 复跑，全部落盘 /tmp/gsd13-evidence/13-reverify-* 并 exit 0。初轮三波 verifier 证据（verifier-13-0{1,2,3}.stdout）继续凭原判段采信。code review 已由 lead 派发并验收 clean（13-REVIEW.md + 13-REVIEW-DISPOSITION.md，commit 42c2203/117a1b2），不进本报告的 status 门。

## Observable Truths（16/16 VERIFIED）

ROADMAP 成功判据 1-5 + 三计划 must_haves.truths，逐条独立复证：

| # | Truth（节选） | Status | Evidence |
| --- | --- | --- | --- |
| 1 | 差异清单成文且逐行 tier + 两分支 + 证据链接（UPG-01） | ✓ VERIFIED | 13-DIFFS.md 31 表行、tier 三档齐（27/4/4 命中），13-01 verify 门全绿（13-01-t1-gates/t2-gates）。内容级字节判定见 diff 现场：403=378+25、零删面 |
| 2 | canonical 双哈希 == registry.npmjs.org 回执（写入前重查） | ✓ VERIFIED | 13-01-registry.out/13-02-registry.out；node:crypto 两轮独立复算 sha1=8ff7e954…、sha512=m6A+LTZX…，verifier-13-01 V2/V3 |
| 3 | skills 72→73、hooks.json 三处变更、context-budget 字节面、新 env 全集 +SHELL_TOOL_LIB 计入 13-DIFFS | ✓ VERIFIED | 13-01 gate3 skills=72->73；13-01-hooks-json.diff 三 hunk；env comm 差集恰 1 新 0 失；upstream cb cmp identical |
| 4 | 未实测 tier 诚实声明（autopause DSH 行为面 + live 7 钩分发） | ✓ VERIFIED | 13-DIFFS autopause 承保行 tier=未实测 + DSH 注册面零 clear/pause/resume/lean-ctx（现场 grep） |
| 5 | notices 1.25.0 行 byte-exact 恰 1、四旧行全行字节 + 协议段未动 | ✓ VERIFIED | gate-13-02-t1 全部（含 git diff 双证旧行零触碰）；ROW_1250 守卫在场 |
| 6 | 缓存 double-hash == canonical == notices 行；④ 档事后双哈希 == canonical | ✓ VERIFIED | verifier-13-02 V4/V6；13-02-cache-restore.out（归位字节不变） |
| 7 | 三档各至少一次构建 exit 0 + gates A/B/C + 身份双锚 | ✓ VERIFIED | 13-02-{tier2,tier1,tier4}.stdout 与 *-identity.out：77 trees / 300 files / 73 total 三档同值（构建管线 13-02 后零改动，本轮复用）；本轮 standalone gates A/B/C 复跑 13-reverify-gates-standalone.stdout 字面 `gates: all passed (A/B/C)` + exit 0 |
| 8 | ①/② 档 tier token 字面不同不可互替（GSD_TARBALL integrity / .build-cache integrity） | ✓ VERIFIED | 两 stdout 标记行逐字分别在场 |
| 9 | build.mjs 默认 1.25.0 恰 1 + 注释 + :321 regex 未动 | ✓ VERIFIED | gate-13-03-t1 gate1；notices-consistency ② 机器化 |
| 10 | pins/package == 1.25.0-1 ∧ matrix.gsd [1.25.0,1.24.0]；无顶层行指示字段 | ✓ VERIFIED | gate-13-03-t1 gate2；verifier-13-03 V2（顶层键面 byte 级） |
| 11 | check-pins Plan A 门面：parseDeclaredVersion 新增 + (d)/(e) 双形态；修复轮两票 diff 界内零逻辑触碰 | ✓ VERIFIED | 本轮现场：`check-pins --offline` exit 0 + `pins: all consistent (line dsh022)`（WR-01 新标签：新-scheme line:null 唯键规则 → lineKey=022）；gate (d) 负向探针 `1.25.0-beta` → exit 2 + 双形态文案逐字、`1.25.0-1` 放行过 (d)（WR-02 修复后文案）；c865f48/a8f14b6 diff 仅 8 处诊断串 + 1 处 (d) 文案，三导出与 (g)-(k)/WR-06 逻辑字节未动，初轮 verifier-13-03 V4/V5 佐证 |
| 12 | BUILD 零 1.24.0 ∧ ≥11×1.25.0 ∧ 零旧串（docs 域）；README/locale 零 72；hook 17 未动；CHANGELOG 首条目 == pkg.version | ✓ VERIFIED | gate-13-03-t2 全绿（15×1.25.0）；readme-72=0 且 17 计数字面原样 |
| 13 | compat-matrix 七格 6×1.25.0+1×1.24.0 + pins 派生守卫绿 | ✓ VERIFIED | gate-13-03-t1 gate4 + compat-matrix.test 11/11 |
| 14 | 全量测试 exit 0、fail 0、build-smoke 真跑、uat hook ①② 真跑 | ✓ VERIFIED | 本轮 13-reverify-npmtest.stdout：99 tests / 92 pass / 0 fail / 7 skipped、`✔ 真实构建 → 产物断言（77 树 / identity / 零 ~/.dsh / adapter 73×1 / hooks 桥接守卫）` 在场（build-smoke 真跑 → 其内 `node build.mjs` exit 0 ⇒ gates A/B/C 通过：build.mjs:455-457 逐字透传退出码）；standalone gates 复跑字面在场（见 #7）；初轮 13-03-npmtest.stdout/verifier-13-03 V10 同值 |
| 15 | 不变式守恒：73/73、upstream cb identical、built cb 恰 4 处方言 hunk、registry==canonical、README 零版本串 | ✓ VERIFIED | gate-13-03-t3 + verify-cb-dialect.mjs 全绿 |
| 16 | 白名单宇宙恰 {CHANGELOG.md, tests/version.test.mjs} | ✓ VERIFIED | 白名单门三连（执行轮 + verifier-13-03 V8 + 本轮复跑）：排除规则同 13-03 Task 3 步骤 4（node_modules/.build-cache/产物五树/.build-cache/.gsd-build-tmp/.planning/null/.git + 扩展名过滤），输出集硬等两文件，whitelist: PASS |

**Score:** 16/16 truths verified（0 present-behavior-unverified）。全部 truth 为字节/exit 码/计数可判面，由机器门与独立复跑承保；tier=未实测 项（autopause DSH 行为面、live 会话 7 变更钩分发）是 13-DIFFS 的诚实性标注而非 phase 目标面，按 CONTEXT 锁定口径为「显式承保 + lead 复核结转」，不构成 human_needed。

## Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| UPG-01 | 13-01 | canonical 双解包 diff 清点 + 逐行 tier + 两分支 | ✓ SATISFIED | 13-DIFFS.md + /tmp/gsd13-evidence/13-01-* |
| UPG-02 | 13-02 | notices 行 + 双哈希 + 三档取证 | ✓ SATISFIED | 13-02-SUMMARY + 13-02-*.stdout |
| UPG-03 | 13-03 | 全链锁步 1.25.0-1 + 计数旋转 + 回归 | ✓ SATISFIED | 13-03-SUMMARY + gate/verifier 证据 |

无 orphaned requirements（ROADMAP Phase 13 仅 UPG-01..03，三计划一一认领）。

## Required Artifacts（must_haves.artifacts）

| Artifact | Expected | Status | Details |
| --- | --- | --- | --- |
| `.planning/phases/13-gsd-1-25-0/13-DIFFS.md` | 逐行 tier 差异表 | ✓ VERIFIED | 31 表行 |
| `.planning/phases/13-gsd-1-25-0/13-0{1,2,3}-SUMMARY.md` | 三份波记账 | ✓ VERIFIED | 28/36/32 行，全门绿 |
| `THIRD-PARTY-NOTICES.md` | 1.25.0 canonical 行 | ✓ VERIFIED | byte-exact + git diff 双证 |
| `.build-cache/opengsd-gsd-core-1.25.0.tgz` | 双哈希落位 | ✓ VERIFIED | 归位复算不变 |
| `/tmp/gsd13-evidence/*` | 现场证据 | ✓ VERIFIED | 三波全量 + 本轮 13-reverify-*（13-reverify-npmtest.stdout / 13-reverify-gates-standalone.stdout / dgate-neg2 负向探针)（不入库） |

## Key Link Verification

| From | To | Via | Status |
| --- | --- | --- | --- |
| notices 1.25.0 行 | checkTarballIntegrity（build.mjs:243 域） | `no record` exit 2 fail-closed | ✓ WIRED（WR-01 负向 exit 2 现场，npm test 全绿面） |
| 缓存 tgz | build.mjs ② 档 | `.build-cache` double-hash 预核验 | ✓ WIRED |
| 13-01 SUMMARY relay | 13-02 gate C 前置片 / 13-03 计数旋转 | 计数真值链 77/73/N=300 | ✓ WIRED |
| 13-02 SUMMARY N=300 | BUILD.md:29 + CHANGELOG bullet | build-smoke ①′ 对账 + build-docs-rotation ② 联动 | ✓ WIRED |
| build.mjs gates | tests/run-gates.sh | :449 内嵌透传 exit code（stdio inherit；失败非零 exit → build 中断） | ✓ WIRED（standalone + 内嵌双证，本轮 standalone 复跑见下） |

## Behavioral Spot-Checks（含修复后重验证轮）

| Behavior | Command | Result | Status |
| --- | --- | --- | --- |
| 默认档全量重建 + gates | `GSD_VERSION=1.25.0 node build.mjs`（13-02 tier2 gate 重跑，本轮复用） | exit 0，77 trees / 300 files / 73 total + gates A/B/C | ✓ PASS（13-02 取证，构建管线无后续改动） |
| 引擎身份 | `cat gsd-core/VERSION` + `runtime-identity --raw` | 1.25.0/1.25.0 | ✓ PASS |
| Plan A 双形态解析 | verifier-13-03 V4（四样本） | 1.25.0-1→{1.25.0,1,null} 等全命中 | ✓ PASS |
| WR-01 篡改负向 | build-smoke WR-01 用例（本轮 npm test 捕获内） | exit 2 + checksum mismatch | ✓ PASS |
| **WR-01 修复标签（本轮）** | `node build/lib/check-pins.mjs --offline` | exit 0 + `pins: all consistent (line dsh022)` | ✓ PASS |
| **WR-02 (d) 负向（本轮）** | 隔离副本 dgate-neg2：version `1.25.0-beta` | exit 2 + 双形态文案逐字；对照 `1.25.0-1` 放行过 (d) | ✓ PASS |
| **standalone gates A/B/C（本轮）** | `GSD_VERSION=1.25.0 GSD_STAGING_ROOT=$PWD/.gsd-build-tmp/staging.reverify-standalone bash tests/run-gates.sh` | exit 0 + `gates: all passed (A/B/C)` | ✓ PASS |
| **白名单宇宙门（本轮）** | 13-03 Task 3 步骤 4 排除规则逐字复跑 | 输出集硬等 {CHANGELOG.md, tests/version.test.mjs} | ✓ PASS |
| 全量守卫 | 本轮 `node --test --test-concurrency=1 tests/*.test.mjs`（13-reverify-npmtest.stdout）；初轮 verifier-13-03 V10 同值 | 99/92/0/7 + build-smoke 真实构建行在场 | ✓ PASS |

## Anti-Patterns Found

无 TBD/FIXME/XXX/stub 形态。修复轮（c865f48/a8f14b6）改动面经逐 hunk 复核：仅 `build/lib/check-pins.mjs` 8 处诊断字符串 + 1 处 (d) 文案，无逻辑/导出面触碰。初轮报告记录的新-scheme 诊断残面 `pins: all consistent (line dshnull)` 已由 WR-01 消除——现场行现为 `pins: all consistent (line dsh022)`（新-scheme line:null 唯键规则派生 lineKey=022），与 BUILD.md:205 叙述自此齐口；BUILD.md:205 叙述与文法终稿（VER-01/03）仍归 Phase 14，本 phase 不引入。

## Probe Execution

无常规 probe 脚本面；本 phase 的构建级判据已由 run-gates.sh（standalone 复跑：本轮 13-reverify-gates-standalone.stdout + 初轮 verifier-13-02 V7）与 `node build.mjs` 内嵌 gates（三档 stdout）双路承保，即其等价探针。本轮另补 gate (d) 负向探针（dgate-neg2 隔离副本，exit 2 形态验证）。

## Residual Risks（tier=未实测 面 + 计划门校准点，供 lead 复核——原样承接,修复后重验证轮未触及)

1. **tier=未实测（13-DIFFS 承保声明）**：autopause DSH 行为面（注册面零接线、default off）；live 会话内 7 份变更 hook 的 DSH 分发行为（wheel 载荷回归 + 一次性 profile 探针已覆盖组分面）。
2. **计划内门矛盾已按锁定决议裁决（6 条，见 13-03-SUMMARY 偏差节）**：任务1 门3 vs 白名单门（按 CONTEXT 锁定白名单宇宙执行）；build-smoke 计数门漏列（已同族旋转 72/76→73/77）；docs-consistency ③ 双形态消费面（parseDeclaredVersion）；context-budget built↔upstream 4 处方言 hunk（设计面）；build-smoke gates 行测试内捕获；grep -c 双文件计数口径。**均未改断言凑绿、未改计划文件**，裁决以锁定决议 + 现场证据为准。
3. **Phase 14 承接清单**：VER-01（parseVersion/validateVersion 文法终稿）、VER-02（pins 顶层行指示字段）、VER-03（文档字样口径含 BUILD.md:205 与 check-pins :269 输出行——修复轮后行号）、whitelist 收紧；13-03-SUMMARY Plan A 落点声明供 Phase 14 执行者合并。
4. BUILD.md:201/205 等历史 dsh022 叙述与「禁止多处硬编码」WR-01 记录为一按 backlog 存留（未顺手修）。
5. 产物五树现为 1.25.0 构建形态（gitignored）；发布面（npm publish/Release/dshmarket）归 Phase 15，本轮零动作；真实 ~/.dsh 零触碰。

## Human Verification Required

无。全部 must_haves 为机器可判面（字节/哈希/exit 码/计数/零残留），初轮三波独立复核轮 + 本轮修复后重验证轮均为现场重推而非口述采信；tier=未实测 面按 CONTEXT 锁定口径转 lead 复核（上节第 1 条），不属于 human_needed 类别。

---

_Verified: 2026-12-14T07:55:17Z_
_Verifier: phase13-reverify（DSH 内联 verifier 角色独立复核——code-review 修复后重验证轮，证据 /tmp/gsd13-evidence/13-reverify-*）_
