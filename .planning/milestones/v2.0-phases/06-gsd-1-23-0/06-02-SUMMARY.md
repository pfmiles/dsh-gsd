---
phase: 06-gsd-1-23-0
plan: 02
subsystem: docs
tags: [d07, compat-matrix, build-md, base-01, base-02, tier-evidence, gsd-tarball, build-cache, npm-pack, third-party-notices, cache-restore, hollow-green, xxd]
requires:
  - phase: 06-gsd-1-23-0
    provides: "`06-AUDIT.md` 的缺口 → 计划映射（§B/§E：`BASE-01-a/b/c/e` → 本计划 Task 2/3；`BASE-02-d` → 本计划 Task 1）"
  - phase: 01-build-mjs
    provides: "取源四档链 `fetchEngine()`（① `GSD_TARBALL` → ② `.build-cache` → ③ `GSD_PACKAGE_DIR` → ④ `npm pack`）与 `checkTarballIntegrity`"
provides:
  - "D-07 的两处文本：`compat-matrix.yml` 的 4 行 matrix 轴注释（`matrix:` 之上）+ `BUILD.md:201` 单行改写（构建管线回归档 + 不是支持声明）"
  - "`06-SUMMARY.md` 的证据册骨架：6 列表头 + ①②④ 三条独立证据行 + `## 缓存归位复核` + `## 非缺口裁决`（③ / README / tests 三条裁决）"
  - "④ 在线档的 canonical 证明：`npm pack` 取到的 6,255,609 B tgz 双哈希与 `THIRD-PARTY-NOTICES.md:8` 逐字节相等"
affects: [06-03, 06-04]
tech-stack:
  added: []
  patterns:
    - "取件档证据 = 档名 + tgz 绝对路径 + 双哈希 + exit code + 该档专属 stdout 标记行；`exit 0` 单独不构成证据（`PROJECT.md:66`）"
    - "①② 共用 `checkTarballIntegrity` 但打印的 tier 名不同字 ⇒ 两档各跑一次才有意义"
    - "④ 档必须以「移走 → 构建 → 归位 → 复核」单块串行完成，用 `;` 而非 `trap` 保证归位无条件执行"
    - "gate A/B/C 的证据只取 `node build.mjs` 内嵌 spawn 的那行（真 `GSD_STAGING_ROOT`）；单独跑 `tests/run-gates.sh` 是空心绿（gate B1 空转）"
key-files:
  created:
    - .planning/phases/06-gsd-1-23-0/06-SUMMARY.md
    - .planning/phases/06-gsd-1-23-0/06-02-SUMMARY.md
  modified:
    - .github/workflows/compat-matrix.yml
    - BUILD.md
key-decisions:
  - "D-07 的注释只能插在 matrix 键之上 —— ⑦ 要求每条 run 行的上一行就是四词 if，四对缝隙（34/35、37/38、61/62、64/65）插一行即红"
  - "①②④ 三档各跑一次、不合并：`fetchEngine()` 命中即止，一次运行只能证明一档；①② 的完整性标记行不同字，不可互替"
  - "④ 档以 `npm_config_registry` 指向 registry.npmjs.org 锚定 canonical，但判据只认双哈希（本机默认 registry 是镜像）"
  - "`xxd -r -p` 在本机间歇性被 SIGKILL（`Killed 9`），SHA-512(base64) 改由 `openssl dgst -sha512 -binary` 与 node 的 `crypto` 双路复算，三法同值 ⇒ 判据不变、只换工具"
  - "本计划不认领既有改动语义（D-08）：注入块的 50/65/75 三级与 `read_context_budget` 文案归 Phase 8 的 CTX-04/CTX-06，清单归 06-03"
requirements-completed: []
actuals:
  tokens: 6276
  tasks: 3
  commits: 3
plan_head_before: e449dddb7c90ec9309de0784423a9031efcec4ac
plan_head_after: 09f4f941ef0a569f13e28ba66eb90f21dfe79fa3
duration: 14 min
completed: 2026-11-27
status: complete
---

# Phase 6 Plan 02: D-07 两处文本 + `BASE-01` 三档取件证据 Summary

**D-07 在 workflow 注释与 `BUILD.md:201` 各成文一组「构建管线回归档 / 不是支持声明」，25 条静态守卫保持全绿；① `GSD_TARBALL` / ② `.build-cache` / ④ 在线 `npm pack` 三档各跑一次独立构建，每次 exit 0 且 gates A/B/C 全过，三档取到的字节双哈希逐字节等于 `THIRD-PARTY-NOTICES.md:8`；④ 窗口关闭后缓存归位、双哈希不变。**

## Performance

- **Duration:** 14 min
- **Started:** 2026-11-27T15:54:18Z
- **Completed:** 2026-11-27T16:08Z
- **Tasks:** 3
- **Files modified:** 4（2 个 tracked 源 + 2 个 `.planning/` 产物）

## Accomplishments

- **D-07 落地（Task 1，tracer）**：`.github/workflows/compat-matrix.yml` 在 `matrix:`（原 `:18`）之上插入 4 行 6 空格缩进注释（65→69 行），四个锚点逐字成立（`# 矩阵轴语义（D-07）：` / 「不是支持声明」/ 上一版引擎值与「本就不可能是」/ 「在线取件档」+ 句号收尾）；`BUILD.md:201` 整行改写（文件仍 212 行），含五个锚点（`0.2.2-rc.5` / `0.2.1-rc.5` / `1.23.0` / `1.20.1` / `build/assets/pins.json`），旧轴值 `0.2.2-rc.1` / `1.19.0` 零残留。
- **守卫面**：`node --test --test-concurrency=1 tests/docs-consistency.test.mjs tests/compat-matrix.test.mjs` → `ℹ tests 25` / `pass 25` / `fail 0`（与 `8ab9e01` 基线同数）；`tests/` 相对 `8ab9e01` **零 diff**；四条 `run:` 仍逐条被四词 `if:` 门住（⑦ 断言，非人眼）。
- **三档取件证据（Task 2 + Task 3）**：三档各一次独立 `node build.mjs`，全部 `exit 0`、全部 `gates: all passed (A/B/C)`、全部 `… injected notes into 72 skills (72 total)`；每档一条 6 列证据行落在 `06-SUMMARY.md`。
- **④ 档的 canonical 证明**：临时移走 `.build-cache` 后 `npm pack` 取到 `6,255,609 B`，SHA-1 `f86a165df902c5c5972d74cf1dabaf32d6e492dd`、SHA-512(base64) `OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g==` —— 与本机默认镜像无关，与 NOTICES 逐字节相等。
- **缓存归位**：`mv` 回去（不是复制）、`/tmp/p6-cache-backup.tgz` 已消失、归位后双哈希不变、`git status --porcelain -- .build-cache` 为空。

### 三次构建的记账

| 档位 | 命令（逐字） | exit | 关键行（截取） |
| --- | --- | --- | --- |
| ① `GSD_TARBALL` | `GSD_TARBALL=$PWD/.build-cache/opengsd-gsd-core-1.23.0.tgz node build.mjs` | `0` | `build: GSD_TARBALL integrity verified against THIRD-PARTY-NOTICES.md (sha512 + sha1)` / `build: fetched via GSD_TARBALL; unpacking with system tar` |
| ② `.build-cache` | `node build.mjs`（无 env，默认路径） | `0` | `build: .build-cache integrity verified against THIRD-PARTY-NOTICES.md (sha512 + sha1)` / `build: fetched via .build-cache; unpacking with system tar` |
| ④ `npm pack` | `mv` 缓存 → `npm_config_registry=https://registry.npmjs.org/ node build.mjs` → `mv` 回 | `0` | `build: fetched via npm pack; unpacking with system tar`（该档无完整性门） |

日志：`/tmp/p6-t1.log`（3,777 B）/ `/tmp/p6-t2.log`（3,779 B）/ `/tmp/p6-t4.log`（3,717 B）；三份都含 `gates: all passed (A/B/C)` 与 `build: fetched @opengsd/gsd-core@1.23.0, copied 76 trees, rewrote paths in 295 files, injected notes into 72 skills (72 total)`。

### 缓存归位前后的双哈希

| 时点 | SHA-1 | SHA-512(base64) |
| --- | --- | --- |
| 移走前 | `f86a165df902c5c5972d74cf1dabaf32d6e492dd` | `OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g==` |
| 归位后 | `f86a165df902c5c5972d74cf1dabaf32d6e492dd`（不变） | `OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g==`（不变） |

`npm config get registry` 实测：**`https://registry.npmmirror.com`**（本机默认镜像）——所以 ④ 档只写 `exit 0` 证明的是「镜像能下到某个包」，`canonical` 由双哈希证明；`build.mjs:297` 的 `npm pack` 不传 `--registry`，本次靠 `npm_config_registry` 锚定，但该 env **不是**判据。

## Task Commits

Each task was committed atomically:

1. **Task 1: D-07 两处文本（tracer 切片）** - `1fc0345` (docs)
2. **Task 2: ① / ② 两档取件证据 + `06-SUMMARY.md` 骨架** - `1a0679d` (docs)
3. **Task 3: ④ 在线档 + 缓存归位复核 + 证据册定稿 + 本文件** - `09f4f94` (docs)

**Plan metadata:** `docs(06-02): complete …`（含 STATE / ROADMAP，或 SDK 返回 intentional skip）

> `commits` 的 #3968 口径：写本文件那一刻的 `git rev-list --count e449dddb..HEAD` = **3**（Task 1 / Task 2 / Task 3），`plan_head_after` = `09f4f94`。其后还有两次收尾提交（`45b1af7` 元数据含 STATE/ROADMAP、`ed537fe` WINDOWS 台账与 key-decision 冒号清理），故终值是 `git rev-list --count e449dddb..HEAD` = **5** = 3 任务 + 2 收尾；本字段记的是写 SUMMARY 时的实测值，不是终值。

## Files Created/Modified

- `.github/workflows/compat-matrix.yml`（改 4 行新增）— `matrix:` 之上的 D-07 注释块；四条 `(if:, run:)` 缝隙零改动
- `BUILD.md`（1 行换 1 行，仍 212 行）— `:201` 的 `matrix 轴语义` 整行改写，轴值 + 指针句 + 「回归档 / 不是支持声明」
- `.planning/phases/06-gsd-1-23-0/06-SUMMARY.md`（新）— 三档证据册骨架（6 列表头 + 3 条证据行 + 缓存归位复核 + 非缺口裁决）；06-03 定稿
- `.planning/phases/06-gsd-1-23-0/06-02-SUMMARY.md`（新）— 本文件

## Decisions Made

- **D-07 的插入点只有 `matrix:` 之上**：⑦/⑧ 的缝隙约束是逐字符的，`steps:` 级注释先例（`:25-26`）在这里不可复用。
- **三档不合并**：`fetchEngine()` 命中即止；①② 的标记行不同字（`GSD_TARBALL integrity verified` vs `.build-cache integrity verified`），一次运行不可能证明两档。
- **hash 工具替换**（见 Deviations）：`xxd` 在本机间歇性被 SIGKILL，`SHA-512(base64)` 改由 `openssl dgst -sha512 -binary | base64` 与 `node:crypto` 复算，并与此前 `xxd` 成功时的值比对——三法同值，判据未变。
- **③ `GSD_PACKAGE_DIR` 不计缺口**：`06-SUMMARY.md` 的 `## 非缺口裁决` 写明代码路径（`build.mjs:286-293`）与「条件不满足即降级」的语义，防 06-04 误读成未覆盖子项。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] `xxd -r -p` 在本机间歇性被 SIGKILL（`Killed: 9`），SHA-512(base64) 的换算链改走等价实现**

- **Found during:** Task 2（双哈希取证）与 Task 3（④ 档与归位复核）
- **Issue:** 计划给的两条哈希命令都以 `shasum -a 512 … | awk '{print $1}' | xxd -r -p | base64` 结尾。实测该管道在本机**间歇性**把 `xxd` 打成 `Killed: 9`（stdout 为空、`base64` 输出空串），而同一条命令换个调用形态又能成功 10/10。若照抄，证据值会随机落成空串，且 Task 3 的归位门会「看起来红」。
- **Fix:** 不改变判据，只改换算工具——`openssl dgst -sha512 -binary <file> | base64` 与 `node -e "crypto.createHash('sha512')…digest('base64')"` 各算一次，并与 `xxd` 成功时的值三法对照；三者同值（`OdmPcCSZ…g==`）。原始 `shasum -a 1`（SHA-1）不受影响，未替换。
- **Files modified:** 无（只影响取证命令，不改仓内文件）
- **Verification:** 三法同值；且 `checkTarballIntegrity`（`build.mjs:241-261`，SHA-512 hex 与 SHA-1 双锚）在三次构建里都判过 ⇒ 该值是被构建自己独立验过的
- **Committed in:** 与 Task 2 / Task 3 的提交同批（证据值写在 `06-SUMMARY.md`）

---

**Total deviations:** 1 auto-fixed（1 blocking / 环境性）；已记入 `.planning/WINDOWS.md`（id 4，status `waived`：host-level，非仓内缺陷）
**Impact on plan:** 判据面零变化（双哈希仍逐字节对照 NOTICES），只把「hex→binary」这一步换成了不依赖 `xxd` 的等价实现。风险提示：本仓若将来把 `xxd` 管道写进自动化守卫，在本机会偶发红。

## Issues Encountered

- **`xxd` 的 SIGKILL** 见上（Deviations #1）。诊断证据：`bash: line 5: 46460 Killed: 9 | xxd -r -p`；同一命令在 10 次循环里 10 次成功，说明是环境级偶发，不是参数错误。
- **未跑全量套件**：本计划只跑两条纯静态套件（25 条）与三次构建；`node --test tests/*.test.mjs`（58 条，含 `build-smoke` 的真实构建与 WR-01 负向）归 06-03 Task 1 —— 这是 `06-AUDIT.md` §E 的指派，不是遗漏。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- `BASE-01-b`（① 档）/ `BASE-01-a`（② 档）/ `BASE-01-c`（④ 档）/ `BASE-01-e`（构建内嵌 gates）四项在本计划里取得可逐步重放的证据，`06-SUMMARY.md` 可直接被 06-04 的干净 verifier 读。
- 留给 06-03：全量套件的四个实测数（tests / pass / skip / fail）与 WR-01 负向（`BASE-01-d` / `BASE-02-e`）、重装 + `row-probe`（SC4）、以及 `06-SUMMARY.md` 定稿（既有改动未认领清单 + Deferred/backlog）。
- **本计划不认领既有改动语义（D-08）**：注入块的 50/65/75 三级与 `read_context_budget` 文案归 Phase 8 的 CTX-04/CTX-06；既有修复（`7e9955e` / `c3e3b93` / `1311d51` / `fde93c6`）只由 06-03 列清单，不在本计划的交付物里。

---
*Phase: 06-gsd-1-23-0*
*Completed: 2026-11-27*

## Self-Check: PASSED

- 创建的文件都在盘上：`06-SUMMARY.md` / `06-02-SUMMARY.md`（`[ -f ]` 各 FOUND），两个 tracked 源 `compat-matrix.yml` / `BUILD.md` 也 FOUND。
- 三个任务提交都在 HEAD 的祖先链上：`1fc0345` / `1a0679d` / `09f4f94`（`git merge-base --is-ancestor` 各 FOUND）。
- `.build-cache/opengsd-gsd-core-1.23.0.tgz` 在盘上，归位后 SHA-1 与 SHA-512 复核等于 canonical。
- `node --test --test-concurrency=1 tests/docs-consistency.test.mjs tests/compat-matrix.test.mjs` → `ℹ tests 25` / `pass 25` / `fail 0`（提交前后各跑一次，两次同值）。
