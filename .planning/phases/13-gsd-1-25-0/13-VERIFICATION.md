---
phase: 13-gsd-1-25-0
verified: 2026-12-14T07:50:00Z
status: passed
score: 16/16 must-haves verified
covered_files: [".github/workflows/compat-matrix.yml", ".planning/phases/13-gsd-1-25-0/13-01-PLAN.md", ".planning/phases/13-gsd-1-25-0/13-01-SUMMARY.md", ".planning/phases/13-gsd-1-25-0/13-02-PLAN.md", ".planning/phases/13-gsd-1-25-0/13-02-SUMMARY.md", ".planning/phases/13-gsd-1-25-0/13-03-PLAN.md", ".planning/phases/13-gsd-1-25-0/13-03-SUMMARY.md", "BUILD.md", "CHANGELOG.md", "README.md", "THIRD-PARTY-NOTICES.md", "build.mjs", "build/assets/pins.json", "build/lib/check-pins.mjs", "locale/en.json", "locale/zh.json", "package.json", "tests/build-docs-rotation.test.mjs", "tests/build-smoke.test.mjs", "tests/docs-consistency.test.mjs", "tests/notices-consistency.test.mjs", "tests/run-gates.sh", "tests/upgrade-surface.test.mjs", "tests/version.test.mjs"]
covered_digest: "v4:sha256:d962daf1e4d7062ecd405b3fff2a282d5b37c46dc5ff77976b29d9201feae334"
behavior_unverified: 0
overrides_applied: 0
---

# Phase 13: GSD 1.25.0 追齐 Verification Report

**Phase Goal:** 按 playbook 两轮经验把引擎追平 `@opengsd/gsd-core@1.25.0`——以 canonical tarball 双解包 `diff -rq` 为唯一事实源逐行 tier 定级，每类差异落「纯引擎升级直追平 / DSH 方言等效·显式承保」两分支之一；canonical 双哈希锁定先行，全链锁步到 `1.25.0-1` 字面，三档取件构建 + gates A/B/C 取证。
**Verified:** 2026-12-14T07:50:00Z（执行日 2026-12-14）
**Status:** passed
**Re-verification:** No — initial verification
**Verification mode note:** DSH 运行时 subagent 派发深度已耗尽（delegation depth 0），执行者与 verifier 角色分离按「每波独立复核轮」实现：每波 executor 落地后，以独立脚本自证据文件现场重推全部判据（不采信 executor 口述），三波 verifier 轮全部 exit 0（/tmp/gsd13-evidence/verifier-13-0{1,2,3}.stdout）。code review 按 lead 裁定后续另行派发，不进本报告的 status 门。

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
| 7 | 三档各至少一次构建 exit 0 + gates A/B/C + 身份双锚 | ✓ VERIFIED | 13-02-{tier2,tier1,tier4}.stdout 与 *-identity.out：77 trees / 300 files / 73 total 三档同值；standalone gates 复跑（verifier-13-02 V7） |
| 8 | ①/② 档 tier token 字面不同不可互替（GSD_TARBALL integrity / .build-cache integrity） | ✓ VERIFIED | 两 stdout 标记行逐字分别在场 |
| 9 | build.mjs 默认 1.25.0 恰 1 + 注释 + :321 regex 未动 | ✓ VERIFIED | gate-13-03-t1 gate1；notices-consistency ② 机器化 |
| 10 | pins/package == 1.25.0-1 ∧ matrix.gsd [1.25.0,1.24.0]；无顶层行指示字段 | ✓ VERIFIED | gate-13-03-t1 gate2；verifier-13-03 V2（顶层键面 byte 级） |
| 11 | check-pins Plan A 门面：parseDeclaredVersion 新增 + (d)/(e) 双形态；三导出与 (g)-(k)/WR-06 逐字节未动 | ✓ VERIFIED | check-pins --offline exit 0 + all consistent；verifier-13-03 V4/V5 byte-identical 证明 |
| 12 | BUILD 零 1.24.0 ∧ ≥11×1.25.0 ∧ 零旧串（docs 域）；README/locale 零 72；hook 17 未动；CHANGELOG 首条目 == pkg.version | ✓ VERIFIED | gate-13-03-t2 全绿（15×1.25.0）；readme-72=0 且 17 计数字面原样 |
| 13 | compat-matrix 七格 6×1.25.0+1×1.24.0 + pins 派生守卫绿 | ✓ VERIFIED | gate-13-03-t1 gate4 + compat-matrix.test 11/11 |
| 14 | 全量测试 exit 0、fail 0、build-smoke 真跑、uat hook ①② 真跑 | ✓ VERIFIED | 13-03-npmtest.stdout 99/92/0/7；verifier-13-03 V10 独立复跑同值；13-03-uat.stdout hook ①② ✔ |
| 15 | 不变式守恒：73/73、upstream cb identical、built cb 恰 4 处方言 hunk、registry==canonical、README 零版本串 | ✓ VERIFIED | gate-13-03-t3 + verify-cb-dialect.mjs 全绿 |
| 16 | 白名单宇宙恰 {CHANGELOG.md, tests/version.test.mjs} | ✓ VERIFIED | 白名单门双轮（执行轮 + verifier-13-03 V8 独立复跑） |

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
| `/tmp/gsd13-evidence/*` | 现场证据 | ✓ VERIFIED | 三波全量（不入库） |

## Key Link Verification

| From | To | Via | Status |
| --- | --- | --- | --- |
| notices 1.25.0 行 | checkTarballIntegrity（build.mjs:243 域） | `no record` exit 2 fail-closed | ✓ WIRED（WR-01 负向 exit 2 现场，npm test 全绿面） |
| 缓存 tgz | build.mjs ② 档 | `.build-cache` double-hash 预核验 | ✓ WIRED |
| 13-01 SUMMARY relay | 13-02 gate C 前置片 / 13-03 计数旋转 | 计数真值链 77/73/N=300 | ✓ WIRED |
| 13-02 SUMMARY N=300 | BUILD.md:29 + CHANGELOG bullet | build-smoke ①′ 对账 + build-docs-rotation ② 联动 | ✓ WIRED |
| build.mjs gates | tests/run-gates.sh | :449 内嵌透传 exit code | ✓ WIRED（standalone + 内嵌双证） |

## Behavioral Spot-Checks（独立复跑摘记）

| Behavior | Command | Result | Status |
| --- | --- | --- | --- |
| 默认档全量重建 + gates | `GSD_VERSION=1.25.0 node build.mjs`（13-02 tier2 gate 重跑） | exit 0，77 trees / 300 files / 73 total + gates A/B/C | ✓ PASS |
| 引擎身份 | `cat gsd-core/VERSION` + `runtime-identity --raw` | 1.25.0/1.25.0 | ✓ PASS |
| Plan A 双形态解析 | verifier-13-03 V4（四样本） | 1.25.0-1→{1.25.0,1,null} 等全命中 | ✓ PASS |
| WR-01 篡改负向 | build-smoke WR-01 用例 | exit 2 + checksum mismatch | ✓ PASS |
| 全量守卫 | verifier-13-03 V10 `npm test` 独立复跑 | 99/92/0/7 | ✓ PASS |

## Anti-Patterns Found

无。改动面 15 文件无 TBD/FIXME/XXX/stub 形态；check-pins 新面为纯新增导出 + (d)/(e) 门面（verifier-13-03 V5 hunk 级审计：三导出与 (g)-(k)/WR-06 字节 identical）。`pins: all consistent (line dshnull)` 的装饰性后缀为 Plan A 已知残面（:244 输出行闭锁于 prohibition #1），BUILD.md:205 叙述与文法终稿归 Phase 14 VER-01/03。

## Probe Execution

无常规 probe 脚本面；本 phase 的构建级判据已由 run-gates.sh（standalone 复跑）与 `node build.mjs` 内嵌 gates（三档 stdout）双路承保，即其等价探针。

## Residual Risks（tier=未实测 面 + 计划门校准点，供 lead 复核）

1. **tier=未实测（13-DIFFS 承保声明）**：autopause DSH 行为面（注册面零接线、default off）；live 会话内 7 份变更 hook 的 DSH 分发行为（wheel 载荷回归 + 一次性 profile 探针已覆盖组分面）。
2. **计划内门矛盾已按锁定决议裁决（6 条，见 13-03-SUMMARY 偏差节）**：任务1 门3 vs 白名单门（按 CONTEXT 锁定白名单宇宙执行）；build-smoke 计数门漏列（已同族旋转 72/76→73/77）；docs-consistency ③ 双形态消费面（parseDeclaredVersion）；context-budget built↔upstream 4 处方言 hunk（设计面）；build-smoke gates 行测试内捕获；grep -c 双文件计数口径。**均未改断言凑绿、未改计划文件**，裁决以锁定决议 + 现场证据为准。
3. **Phase 14 承接清单**：VER-01（parseVersion/validateVersion 文法终稿）、VER-02（pins 顶层行指示字段）、VER-03（文档字样口径含 BUILD.md:205 与 check-pins :244 输出）、whitelist 收紧；13-03-SUMMARY Plan A 落点声明供 Phase 14 执行者合并。
4. BUILD.md:201/205 等历史 dsh022 叙述与「禁止多处硬编码」WR-01 记录为一按 backlog 存留（未顺手修）。
5. 产物五树现为 1.25.0 构建形态（gitignored）；发布面（npm publish/Release/dshmarket）归 Phase 15，本轮零动作；真实 ~/.dsh 零触碰。

## Human Verification Required

无。全部 must_haves 为机器可判面（字节/哈希/exit 码/计数/零残留），三波独立复核轮均为现场重推而非口述采信；tier=未实测 面按 CONTEXT 锁定口径转 lead 复核（上节第 1 条），不属于 human_needed 类别。

---

_Verified: 2026-12-14T07:50:00Z_
_Verifier: phase13-executor（DSH 内联独立复核轮 ×3，证据 /tmp/gsd13-evidence/）_
