---
phase: 06-gsd-1-23-0
verified: 2026-11-29T12:52:45Z
# 机器状态：取值必须落在引擎闭集 passed | gaps_found | human_needed（越界即硬错）。
# 逐条判定词仍用 satisfied / partial / not satisfied，只活在判定表里；6/6 全 satisfied ⇒ passed。
status: passed
score: 6/6
# 覆盖输入与指纹：由 `gsd_run query verification.fingerprint` 生成，逐字取自本趟命令输出（未手写）。
# 命令自动补入本 phase 的 PLAN/SUMMARY 与 06-SUMMARY.md；`REQUIREMENTS.md` / `ROADMAP.md` 属
# planning-root，按 #4623 只回显、不进 digest。覆盖输入集合与上一版完全同构（29 个）。
covered_files: [".github/workflows/compat-matrix.yml",".planning/REQUIREMENTS.md",".planning/ROADMAP.md",".planning/phases/06-gsd-1-23-0/06-01-PLAN.md",".planning/phases/06-gsd-1-23-0/06-01-SUMMARY.md",".planning/phases/06-gsd-1-23-0/06-02-PLAN.md",".planning/phases/06-gsd-1-23-0/06-02-SUMMARY.md",".planning/phases/06-gsd-1-23-0/06-03-PLAN.md",".planning/phases/06-gsd-1-23-0/06-03-SUMMARY.md",".planning/phases/06-gsd-1-23-0/06-04-PLAN.md",".planning/phases/06-gsd-1-23-0/06-04-SUMMARY.md",".planning/phases/06-gsd-1-23-0/06-AUDIT.md",".planning/phases/06-gsd-1-23-0/06-CONTEXT.md",".planning/phases/06-gsd-1-23-0/06-REVIEW.md",".planning/phases/06-gsd-1-23-0/06-SUMMARY.md","BUILD.md","CHANGELOG.md","README.md","THIRD-PARTY-NOTICES.md","build.mjs","build/assets/pins.json","build/lib/check-pins.mjs","build/lib/row-probe.mjs","gsd-core/VERSION","package.json","tests/build-smoke.test.mjs","tests/compat-matrix.test.mjs","tests/docs-consistency.test.mjs","tests/run-gates.sh"]
covered_digest: "v4:sha256:68d1bb4b1639adda6bc41be47f4bd662f68f774be849b01f0b32316af4657cb6"
# 0 = 没有一条 truth 停在「在场可证、行为未跑」的中间态。①/④ 档与 gsdtest profile 侧证据
# 的 carry 落在「证据来源等级」层（原始运行证据 + 机制同一性 + 本趟负向真跑复核），不是缺证据。
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 6/6
  previous_verified: 2026-11-29T11:48:31Z
  previous_digest: "v4:sha256:1280cef3cd283dbb59129169cef5c75af5b66a63d39edbb1eea05d576094f07a"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  note: "上一版没有 gaps: 段（status 一直是 passed），故本轮没有缺口可闭。stale 的直接成因唯一确认：covered 文件 BUILD.md 在上一版后被 `1860164`（Phase-7 复审修复）改动两行——line 16 CI 档 `62/6` → `61/7（预测型，待首次 push 后首次 CI 实测复核）`、line 180 021 行 Position 格 `0.2.1-rc.5` 硬编码 → 指针式 `pins.lines.021.dsh`；同一窗口内 `cec1457`/`ab30e60` 重写了 06-REVIEW.md / 06-REVIEW-DISPOSITION.md（复审终稿：0 critical / 0 warning / 1 info）。除此之外 phase-6 实现面（compat-matrix.yml / pins.json / build.mjs / check-pins / tests / package.json / README / CHANGELOG / NOTICES）自 `183d8b1` 起逐字节未变（git diff 实证，仅 BUILD.md 2+2 行）。本趟（verifier-06c，第三个 agent）对 6 条判据重新独立取证：默认档构建、全量套件、check-pins（3 次）、引擎身份、canonical 字节、72×1 计数、actionlint、4×verify.artifacts / 4×verify.key-links、decision-coverage 全部亲跑；只把 ①/④ 档与 gsdtest profile 侧证据按派发如实标记为 carry。"
advisory:
  - finding: "IN-01（Info，disposition open）：D-07 的「构建管线回归档」语义只活在 workflow 注释与 BUILD.md 散文里，运行时 job/step 名不区分 gsd 轴两格"
    category: other
    reason: "纯可观测性改进；BASE-01/02 与 4 条 SC 没有任何判据点名 step 命名。按派发记 advisory：不构成缺口、不构成 human item。若采纳，先跑 tests/compat-matrix.test.mjs 确认 ⑦/⑧ 的逐行消费面不受 name: 增行影响。"
    evidence_status: "Info 级 finding，无需确定性证据门（不影响任何判据）"
  - finding: "IN-02（Info，disposition open，cec1457 新增）：BUILD.md:195-196 升级/回滚示例的方向标签与当前发布版本（1.23.0-1.dsh022）相对方向含混"
    category: other
    reason: "纯示例注释可读性观察；docs-consistency 16 条与该两行无断言关系（本趟全量内全绿证明未被消费），不证伪任何判据。该两行早在 362f2f9 即如此、非 1860164 引入。按派发记 advisory：不构成缺口、不构成 human item。处置权在 orc（reviewer 给出两种修法任择）。"
    evidence_status: "Info 级 finding；本趟证实 docs-consistency ⑯/②/③/⑧ 等全部断言不触及 :195-196"
residuals:
  - id: R-6-01
    fact: "③ GSD_PACKAGE_DIR 档无运行证据（BASE-01 原文只点名三档，未点名该档）"
    disposition: accepted-deviation
  - id: R-6-02
    fact: "①/④ 两档没有自动化用例，承保方式为一次性命令 + 证据文件"
    disposition: accepted-deviation
  - id: R-6-03
    fact: "NOTICES ↔ registry 相等无自动化守卫（需网络）；本趟未重跑 npm view，沿用既有单次取样"
    disposition: accepted-deviation
  - id: R-6-04
    fact: "D-07「回归档 / 不是支持声明」语义无机器守卫；IN-01 是同族观测面 finding，按派发记 advisory"
    disposition: accepted-deviation
  - id: R-6-05
    fact: "④ 档那次 build.mjs 进程与 ① 档显式构建本趟未重跑；判据由机制同一性（①② 共用 checkTarballIntegrity）+ 本趟 WR-01 负向真跑 + 本趟②档真跑构成"
    disposition: recorded-and-mechanism-reproduced
  - id: R-6-06
    fact: "全量 68 条里 9 条本地 skip（7 uat-harness + 2 host-packages，/tmp/v06c-full.log）是零证据面，不计入 BASE-01/02 判据"
    disposition: zero-evidence-surface
  - id: R-6-07
    fact: "`06-SUMMARY.md:166` 称 canBuild「只看这个文件是否存在」，实测 `tests/build-smoke.test.mjs:43-51` 还有 registry 兜底"
    disposition: record-precision
  - id: R-6-08
    fact: "`build.mjs:317` 注释仍写「默认 1.20.1」，而 `:318` 默认值是字面量 '1.23.0'（两处都在本 phase diff 之外；文件自 183d8b1 逐字节未变）"
    disposition: out-of-diff-stale-comment
  - id: R-6-09
    fact: "当前矩阵（dsh 0.2.2-rc.5 / 0.2.1-rc.5 × gsd 1.23.0 / 1.20.1）从未在 CI 跑过——本趟实测 origin/main..HEAD = 98/0，尚未 push；BUILD.md:16 CI 档 `61 pass / 7 skip（预测型）` 为派生态账，待首次真实 push 后实证复核"
    disposition: recorded-in-ci-section
  - id: R-6-10
    fact: "`06-SUMMARY.md` Deferred / backlog 九条中的 ⑦（BUILD.md:16 算术）与 ⑨（022 行 rc.1 遗留）已由窗口内修复关闭；其余七条按 D-04 不构成本 phase 缺口"
    disposition: deferred-by-decision
  - id: R-6-11
    fact: "锚点漂移：`06-VALIDATION.md` 的旧 Manual-Only 锚点随回填右移；该文件已由 /gsd-validate-phase 翻转（status: validated / nyquist_compliant: true），本趟 append-audit 为 no-op（VALIDATION.md 自上一版后未变，git diff 实证），per-task 10 行仍以现行行号引用"
    disposition: anchor-drift
  - id: R-6-12
    fact: "`~/.dsh/profiles/gsdtest` 目录不在盘上（本趟 ls 仅存 web profile）——SC4 的 profile 侧证据沿用原始运行亲见（06-SUMMARY §SC4 / R-6-12），本趟重验 repo 侧结果态（VERSION / runtime-identity 重建后树上 / build-smoke ③ 套件内）与 row-probe 代码路径（文件逐字节未变）"
    disposition: carried-plus-repo-side-reverified
---

# Phase 06 —— `BASE-01` / `BASE-02` 逐条判定（`06-VERIFICATION.md`，第四轮）

**Phase Goal（`ROADMAP.md` 原文）：** 把包内引擎从 `@opengsd/gsd-core@1.20.1` 换到 `1.23.0`，版本串 / pins / 桥接 pin / 文档 / 单测 / CI 矩阵全链同步，三种取件档与 gates A/B/C 全绿。
**Verified:** 2026-11-29T12:52:45Z（UTC）
**Status:** passed
**Re-verification:** 是 —— 上一版（`verifier-06b`，`2026-11-29T11:48:31Z`，`status: passed`，`score: 6/6`，digest `v4:sha256:1280cef3…`）因 covered 文件此后变化被判 `stale`。stale 成因唯一确认：`BUILD.md` 被 `1860164`（Phase-7 复审修复，2026-11-29T20:22+08:00）改动两行，本趟（`verifier-06c`）第四次取证：6 条判据全部重新独立亲验，重算指纹 `68d1bb4b…`。

> **判定词闭集：** `satisfied` / `partial` / `not satisfied`。本文件不出现 `PASS` / `FAIL` 记账式判定词。frontmatter 的 `status: passed` 是引擎闭集的机器状态；6/6 全 `satisfied` ⇒ `passed`。
> **判定对象与计量口径：** 总项 = 2 条需求（`BASE-01` / `BASE-02`）+ 4 条 ROADMAP success criteria = 6 项。子项编号沿用 `06-AUDIT.md` §D 的 `BASE-01-a..g` / `BASE-02-a..e`。判 `satisfied` 是对**状态**的判定，不是对本 phase **交付**的认领（D-08 声明见下）。

## 本趟相对上一版改了什么（先交代差异）

| # | 项 | 上一版 | 本趟 | 为什么改 |
| --- | --- | --- | --- | --- |
| 1 | `covered_digest` | `1280cef3…94f07a` | `68d1bb4b…657cb6`（29 个覆盖输入同构） | stale 的唯一成因是 covered 文件内容变化（BUILD.md + 06-REVIEW.md 复审终稿）；本趟重跑取证后重算 |
| 2 | `BUILD.md:16` CI 子句 | `62/6`（183d8b1 版） | **亲读**：`61 pass / 7 skip（预测型，待首次 push 后首次 CI 实测复核）`；`预期 68` 与 live `68/68` 锚点原样在位 | `1860164` 按 Phase-7 reviewer 派生链改为预测型账；本趟独立复现派生链（见 ## CI 运行面），本趟实测本地 59/9 与该行本地子句逐字吻合 |
| 3 | `BUILD.md:180` 021 行 Position 格 | 硬编码 `0.2.1-rc.5` | **亲读**：指针式 `pins.lines.021.dsh`；机器复核 `pins.lines.021.dsh == "0.2.1-rc.5"` 逐字成立 | `1860164` 落实「禁止多处硬编码」纪律；不留第二份字面量 |
| 4 | 默认档构建 | 上版亲跑（`/tmp/v06-default.log`） | **本趟再次亲跑**：env 清理后 `node build.mjs` exit `0`，`/tmp/v06c-default.log` 64 行：`:1` fetching 1.23.0、`:2` `.build-cache integrity verified`、`:3` fetched via .build-cache、`:63` gates、`:64` 76 树·295 文件·72 skills | 6 条判据里唯一「套件不覆盖默认字面量路径」的一条，独立取证 |
| 5 | 全量套件 | `68 / 59 / 0 / 9` | **本趟亲跑**：`68 / 59 pass / 0 fail / 9 skip`，exit 0（`/tmp/v06c-full.log`，含 `✔ 真实构建 5721ms` + `✔ WR-01 负向 56.9ms` + ⑯ 活体计数自校验 4.2ms） | 与 BUILD.md:16 本地子句（59 pass / 9 skip）逐字吻合 |
| 6 | `check-pins --offline` | 上版亲跑 | **本趟连跑 3 次**：`pins: all consistent (line dsh022)`，exit 0 ×3 | 逐轮必验的门，多次取样防偶发 |
| 7 | 复审面 | 台账 5 finding（WR-01..04 fixed，IN-01 open） | 复审终稿 `cec1457`：0 critical / 0 warning / 1 info（**IN-02** 新增）；台账 6 finding：WR-01..04 `fixed`、IN-01/IN-02 `open`（均 advisory） | `1860164` 增量被 reviewer 按最终文本逐条独立复核成立，无缺陷 |
| 8 | CI | `origin/main..HEAD = 91/0` | 本趟实测 `98/0`；`actionlint` 本趟亲跑 exit 0 | 仍未 push，当前矩阵的 CI 首绿待 push |
| 9 | `06-VALIDATION.md` | `validated` / `nyquist_compliant: true` | 同上；append-audit 本趟 no-op（文件自上一版后未变，git diff 实证） | Nyquist 0 gaps 状态延续 |
| 10 | 判定者身份 | `verifier-06b` | `verifier-06c`（未执行本 phase 任何计划；按契约读过 PLAN/SUMMARY/上一版判定与复审链） | 每轮换 agent，不冒充「盲判」 |

**一句话：** 六项判据本趟逐条亲验或按机制+原始运行亲见复核：默认档构建（②档，缓存命中）本趟亲跑 exit `0` 且 `gates: all passed (A/B/C)`、76 树 / 72 skills；WR-01 fail-closed 负向本趟在全量里真跑（exit 2 + `checksum mismatch`）；`check-pins --offline` 连跑 3 次全绿；canonical 字节三处逐字相等（NOTICES ↔ 本地 tarball 重算）；引擎身份在重建后的树上双锚亲验 `1.23.0`；①/④ 档与 gsdtest 行级证据沿用原始运行亲见 + 机制同一性，逐条标注证据等级。6/6 `satisfied`，无缺口、无 human item；残余 12 条与 advisory 2 条（IN-01/IN-02）逐条在案。

## Goal Achievement

### Observable Truths（6 项判据总表）

| # | 判据（原文源头） | 判定 | 依据（本趟，`/tmp/v06c-*` 均为本进程输出） |
| --- | --- | --- | --- |
| 1 | **SC1**：`node build.mjs`（默认 1.23.0）exit 0，`gates: all passed (A/B/C)`，注入 72 份 adapter（技能数不变） | satisfied | 亲跑：`env -u GSD_VERSION -u GSD_TARBALL -u GSD_PACKAGE_DIR -u GSD_BUILD_SOURCE node build.mjs` → exit `0`，`/tmp/v06c-default.log`：`:1` `fetching @opengsd/gsd-core@1.23.0`（默认字面量路径）、`:2` `.build-cache integrity verified`、`:3` `fetched via .build-cache; unpacking with system tar`、`:63` `gates: all passed (A/B/C)`、`:64` `copied 76 trees … injected notes into 72 skills (72 total)`；套件内 `✔ 真实构建`（5721.8ms）本趟再次真跑；本趟计数 `ls -d skills/gsd-*/`=72、`SKILL.md`=72、逐文件 `grep -c "gsd:dsh-adapter begin"` 的 `sort -u`=`1`；代码锚 `build.mjs:318`（`:317` 陈旧注释见 R-6-08） |
| 2 | **SC2**：`THIRD-PARTY-NOTICES.md` 新增 1.23.0 行（`dist.shasum` / `dist.integrity` 与 registry 一致），`GSD_TARBALL` 离线档校验通过 | satisfied | 亲读 `THIRD-PARTY-NOTICES.md:8` 逐字 = `@opengsd/gsd-core \| 1.23.0 \| f86a165df902c5c5972d74cf1dabaf32d6e492dd \| sha512-OdmPcCSZcNJNQE2eROGjRnz5jIxF2rLl0uZ4EO6dEo5Hxe7ihI0uIZRTKxD8NG1kHcgg+mJ1yim82tDYasOx5g==`；本趟对 `.build-cache/opengsd-gsd-core-1.23.0.tgz` 重算 SHA-1（`f86a165d…`）/ SHA-512 base64（`OdmPc…`）/ 字节数（`6,255,609 B`）三者与 NOTICES 逐字节相等；① 档 = 上轮之后的 carry（06-SUMMARY §三档取件证据 + 机制同一性：①② 共用 `checkTarballIntegrity`，仅 tier 标记不同字）+ 本趟 WR-01 负向真跑证明该入口 fail-closed（exit 2 + `checksum mismatch`）；registry `npm view` 沿用具名单次取样（R-6-03） |
| 3 | **SC3**：`pins.json` / `package.json` / README / CHANGELOG 版本对齐，`check-pins --offline` 与全量测试（52+）全绿 | satisfied | 亲跑 `node build/lib/check-pins.mjs --offline` 3 次 → `pins: all consistent (line dsh022)`，exit `0`；亲读 `pins.json`（`version 1.23.0-1.dsh022`、`lines.022` 的 `dsh`/`dshRc`/`dshRange` 三值全 `0.2.2-rc.5`（exact 无区间）、`lines.021.dsh` = `0.2.1-rc.5`（证实 BUILD.md:180 指针格语义）、bridge 两包与 peer 同值、`matrix.dsh=["0.2.2-rc.5","0.2.1-rc.5"]`、`matrix.gsd=["1.23.0","1.20.1"]`）、`package.json`（`version`/`engines.dsh` 0.2.2-rc.5）、`README.md:84`「当前版本 `1.23.0-1.dsh022`… 包内引擎 `@opengsd/gsd-core@1.23.0`」、CHANGELOG 版本方案与首条目；全量套件本趟亲跑 `68 / 59 pass / 0 fail / 9 skip`，exit `0`（docs-consistency 16 + compat-matrix 9 全绿）。「52+」按注册数读成立（68 ≥ 52 且 0 fail）；按 pass 数读为本地 59——两种读法并陈，见 R-6-06 |
| 4 | **SC4**：重装到 gsdtest 后 `row-probe` 两行可加载、引擎 `runtime-identity` 报 1.23.0 | satisfied（repo 侧本趟重验；profile 侧沿原始运行亲见） | 本趟亲跑 repo 结果态：`od -c gsd-core/VERSION` = `1.23.0`（6 B 无尾换行）；`node gsd-core/bin/gsd-tools.cjs runtime-identity --raw` → `{"packageName":"@opengsd/gsd-core","version":"1.23.0"}`，exit `0`（跑在本趟默认构建**之后**的树上，即 gate A 第二锚在同一次窗口内复证）；套件 `build-smoke ③` 在它刚重建的树上断言 identity 精确相等（本趟 pass）；`tests/row-probe.test.mjs` 4/4 本趟套件内绿。profile 侧（`add --force` → 快照引擎身份两处 + `row-probe` 两行 load）沿用原始运行亲见（`06-SUMMARY.md` §SC4）；`~/.dsh/profiles/` 本趟 ls 仅存 `web`（R-6-12）；`row-probe.mjs` 自 183d8b1 逐字节未变 |
| 5 | **BASE-01**：GSD 引擎升级到 `@opengsd/gsd-core@1.23.0`（skills 仍 72 个）；三种取件档（在线 `npm pack` / `.build-cache` / `GSD_TARBALL`）构建均 exit 0，`THIRD-PARTY-NOTICES.md` 新增 1.23.0 canonical 行，双 gate A/B/C 通过 | satisfied（a–g 全 satisfied，见下表） | BASE-01-a..g 七子项逐条：a（②档）本趟亲跑默认构建；b（①档）原始运行亲见 + 机制 + 本趟 WR-01 负向；c（④档）原始运行亲见 carry（R-6-05）；d（WR-01 负向）本趟套件真跑；e（gates A/B/C）本趟两趟真构建内嵌；f（72×1）本趟计数；g（NOTICES 行）本趟亲读 + 字节重算 |
| 6 | **BASE-02**：插件版本升到 `1.23.0-<rev>.dsh022`，`pins.json`（`version` / `dshRc` / bridge / peer）与本仓库单测、README、CHANGELOG 同步；`check-pins --offline` 全绿 | satisfied（a–e 全 satisfied，见下表） | BASE-02-a..e 五子项逐条：a（版本串 + version 等值）、b（`dshRc` 同步 + 精确门禁）、c（bridge/peer）、d（文档同步 + D-07 两处文本，含 1860164 后的指针式形态）、e（单测全量 + check-pins 独立绿）——全部本趟亲跑或亲读 |

**Score:** 6/6 truths verified（0 present-behavior-unverified）

## Requirements Coverage

> **需求覆盖的完备性：** 4 份 PLAN 的 frontmatter `requirements:` 全部为 `BASE-01` + `BASE-02`（无第三 ID）；`REQUIREMENTS.md:53-54` 把这两条映射到 Phase 6（Complete）；`grep "Phase 6"` 无其它 ID ⇒ **无孤儿需求**、无「plan 声明但 REQUIREMENTS 不存在」的 ID。
> **D-08 声明（判定 ≠ 认领）：** `BASE-01`/`BASE-02` 的多数事实（引擎迁移本体、NOTICES canonical 行、pins 对齐、72 adapter）在进入本 phase 之前就已落地。本文件判的是「这些验收原文现在是否成立」，不是「本 phase 交付了它们」；未认领清单见 `06-SUMMARY.md` §既有改动（未认领）。

### `BASE-01`（`REQUIREMENTS.md:14` 原文：新引擎 1.23.0、skills 72、三档构建 exit 0、NOTICES canonical 行、双 gate A/B/C）

| 子项 | 判据落在哪半句 | 判定 | 依据（本趟） |
| --- | --- | --- | --- |
| BASE-01-a | `.build-cache` 档，走 `checkTarballIntegrity` | **satisfied（本趟亲跑）** | `/tmp/v06c-default.log` exit `0`：`:2` `.build-cache integrity verified`（档名标记）、`:3` `fetched via .build-cache`、`:63` gates、`:64` 76 树 / 72 total |
| BASE-01-b | `GSD_TARBALL` 档（显式档） | **satisfied（机制 + 原始运行亲见）** | `build.mjs` ①② 共用同一 `checkTarballIntegrity` 入口、仅 `tier` 标记不同字（文件自 183d8b1 逐字节未变，上版行号锚 `:241-261` / `:278-284` 继续有效）；原始运行 `GSD_TARBALL=… node build.mjs` 亲跑 exit `0`（06-SUMMARY §三档取件证据）；本趟套件 WR-01 负向证明该入口在篡改侧真的 fail-closed（exit 2 + `checksum mismatch`），正侧由 ② 档真跑 + 字节重算复证 |
| BASE-01-c | 在线 `npm pack` 档，判据实质是「取到 canonical 字节」 | **satisfied（原始运行亲见 carry）** | 代码路径 `build.mjs:282`（缓存命中即止）→ `:295-303`（④）；原始运行以同一条 `npm pack` 取到 `6,255,609 B` + 同双哈希 == NOTICES。该档本趟未重跑（网络档，R-6-05/R-6-03） |
| BASE-01-d | ② 档被篡改必须 fail-closed `exit 2` + `checksum mismatch`（WR-01 负向） | **satisfied（本趟套件真跑）** | `/tmp/v06c-full.log`：`✔ WR-01 负向：②档 .build-cache 篡改 tgz → 完整性校验 fail-closed exit 2 (56.94ms)`；断言在 `tests/build-smoke.test.mjs`（`status === 2` + `/checksum mismatch/` + `finally` 还原），文件逐字节未变 |
| BASE-01-e | 双 gate A/B/C 通过 | **satisfied（本趟两趟真构建内嵌）** | `gates: all passed (A/B/C)` 分别出现在 `/tmp/v06c-default.log:63`（本趟默认构建）与套件 `✔ 真实构建` 的构建内（`tests/run-gates.sh` 由 `build.mjs` 以真 `GSD_STAGING_ROOT` 内嵌 spawn——空心绿排除纪律沿用：只认构建内嵌那行） |
| BASE-01-f | skills 仍 72 个，且各恰 1 个 adapter 块 | **satisfied（本趟计数）** | `ls -d skills/gsd-*/` = `72`、`skills/gsd-*/SKILL.md` = `72`；逐文件 `grep -c "gsd:dsh-adapter begin"` 的 `sort -u` = `1`，合计 `72`。与 `tests/run-gates.sh` gate C 同判 |
| BASE-01-g | NOTICES 新增 1.23.0 canonical 行（`dist.shasum` + `dist.integrity`） | **satisfied（本趟亲读 + 字节重算）** | `THIRD-PARTY-NOTICES.md:8` 逐字亲读；本地 tarball 两个哈希与字节数重算，与 NOTICES 逐字节相等；canonical registry 侧沿用具名单次 `npm view` 取样（R-6-03） |

**③ `GSD_PACKAGE_DIR` 不在原文**（`REQUIREMENTS.md:14` 只点名三档），按 D-02 只做代码审阅。见 `R-6-01`，**不得读成 `BASE-01` 的未覆盖子项**。

`BASE-01` 判定：**satisfied**（a–g 七项全 satisfied；a/d/e/f/g 本趟亲跑，b 机制 + 原始运行亲见，c 原始运行亲见 carry）。

### `BASE-02`（`REQUIREMENTS.md:15` 原文：插件版本 `1.23.0-<rev>.dsh022`，pins 与单测、README、CHANGELOG 同步；`check-pins --offline` 全绿）

| 子项 | 判据落在哪半句 | 判定 | 依据（本趟） |
| --- | --- | --- | --- |
| BASE-02-a | 版本串形如 `1.23.0-<rev>.dsh022` 且 `package.json.version` == `pins.version` | **satisfied（本趟亲读 + 亲跑）** | `package.json:3` 与 `build/assets/pins.json` 同为 `1.23.0-1.dsh022`；文法由 `check-pins.mjs` 的 `parseVersion` 把守、两处等值断言随 `check-pins --offline`（本趟 3 次）绿。D-06：`(1.23.0, 022)` 首发即 rev 1 |
| BASE-02-b | `dshRc` 同步 + 精确门禁（`engines.dsh` 无区间） | **satisfied（本趟亲读 + 亲跑）** | `pins.lines.022.dsh` = `dshRc` = `dshRange` = `package.json` `engines.dsh` = `0.2.2-rc.5`（四值同值、exact 无区间）；断言 (g)/(h2)/(h3) 随 `check-pins` exit `0` 一起通过 |
| BASE-02-c | bridge / peer 同步 | **satisfied（本趟亲读 + 亲跑）** | `pins.lines.022.bridge` 两包（`@deepseek-ai/dsh-hooks-claude-code` / `@deepseek-ai/dsh-hook-protocol`）与 `peer`（`@deepseek-ai/dsh-skill-filesystem 0.2.2-rc.5`）全 `0.2.2-rc.5`，`package.json` deps/peerDependencies 逐字同值（本趟 node -e 亲读）；断言 (i)/(i2)/(j) 随 `check-pins --offline` 绿。旁证：`row-probe` 桥接行原始运行实测 `@0.2.2-rc.5` |
| BASE-02-d | 文档同步面（`pins.json` / `package.json` / README / CHANGELOG 对齐 + D-07 两处文本） | **satisfied（本趟亲跑静态套件 + 亲读文本）** | 机器面：docs-consistency 16 条全过（含 ② `engines.dsh` 双语 == `pins.lines.022.dshRange`、③ 示例可 `parseVersion`、⑧ CHANGELOG 首条目 == `package.json.version`、⑯ 活体计数自校验：`预期 68` 与 `68/68` 各恰 1 处 == 实测注册数 68）；compat-matrix 9 条全过（含 ② 矩阵格集合双向精确等于 `pins.matrix.dsh × pins.matrix.gsd`）。文本面亲读：`BUILD.md:179-180` 两行均已指针式（022 行 `pins.lines.022.dsh` / `dshRange`，021 行 `pins.lines.021.dsh`——本趟机器复核 `lines.021.dsh == "0.2.1-rc.5"` 逐字成立）、`:201` 轴语义指针式 + 回归档语义 + CI 状态；`compat-matrix.yml:18-21` 的 4 行注释仍在 `matrix:` 之上 |
| BASE-02-e | 本仓库单测同步 + `check-pins --offline` 全绿 | **satisfied（本趟亲跑）** | 全量 `node --test --test-concurrency=1 tests/*.test.mjs` exit `0`：`ℹ tests 68` / `pass 59` / `fail 0` / `skipped 9` / `duration_ms 7118.98`；`build-smoke` 两条真跑（`✔ 真实构建… 5721.8ms` / `✔ WR-01 负向… 56.9ms`）；`check-pins --offline` 独立连跑 3 次 exit `0`；`tests/` 本 phase 窗口零断言放宽（git diff 实证） |

`BASE-02` 判定：**satisfied**（a–e 五项全 satisfied，全部本趟亲跑或亲读）。

### Required Artifacts（关键工件现状）

| 工件 | 存在 | 关键内容 | 锚点（本趟亲测） |
| --- | --- | --- | --- |
| `.github/workflows/compat-matrix.yml` | ✅（tracked，自 183d8b1 逐字节未变） | 4 行轴注释 + 4 格矩阵 = `pins.matrix` 笛卡尔积 + check-pins/row-probe/build+gates 步骤全门控 | 本趟亲读（前述）+ `actionlint` exit 0 |
| `BUILD.md` 的版本/pin/轴语义行 | ✅（tracked） | `:16` 活体计数（68 / 本地 59+9 / CI 61+7（预测型），61+7=68 算术自洽；标记「待首次 push 后首次 CI 实测复核」）；`:179-180` 022/021 两行指针化（`pins.lines.022.dsh` / `pins.lines.021.dsh`）；`:201` 轴语义指针式 + CI 状态 | 本趟亲读全文：`0.2.2-rc.1` 零残留（`grep -c` = `0`）、旧 62/6 零残留、死交叉引用「踩线示例」零残留 |
| `THIRD-PARTY-NOTICES.md` 的 1.23.0 canonical 行 | ✅ | `@opengsd/gsd-core \| 1.23.0 \| f86a165d… \| sha512-OdmPc… \| MIT \| registry 链接` | `:8`；与本地 tarball 逐字节相等（registry 侧为既有取样） |
| `build/assets/pins.json` | ✅ | `version` / `lines.021`（`dsh 0.2.1-rc.5` / `<unsupported>`）/ `lines.022`（全 0.2.2-rc.5 + bridge/peer）/ `matrix` 两轴 | 本趟 `node -e` 亲读，值见 BASE-02-a..c 行 |
| `gsd-core/VERSION` | ✅（gitignored 生成物） | `1.23.0`（6 B，无尾换行） | `od -c` 本趟实测（构建后） |
| `.planning/phases/06-gsd-1-23-0/06-AUDIT.md` / `06-SUMMARY.md` / `06-VALIDATION.md` | ✅ | 事实册七节 / 证据册（三档 + 全量 + SC4 + 未认领 + backlog + commits）/ 验证册（`validated`，per-task 10 行） | `06-VALIDATION.md` 自上一版后未变（git diff 实证），per-task 10 行按现行行号引用 |

### Key Link Verification（引擎动词 `verify.key-links` 逐计划，4×全绿，exit 0）

| Plan | links | 结果（本趟重跑） |
| --- | --- | --- |
| 06-01 | 3（AUDIT→REQUIREMENTS / AUDIT→check-pins / SUMMARY→AUDIT） | all_verified |
| 06-02 | 4（workflow→compat-matrix.test / BUILD.md→docs-consistency.test（⑯ 双硬计数）/ pins→check-pins / NOTICES→构建双哈希） | all_verified |
| 06-03 | 3（SUMMARY→REQUIREMENTS / build.mjs 成功行→SUMMARY / SUMMARY→全量实数） | all_verified |
| 06-04 | 3（VERIFICATION→SUMMARY 节号 / VERIFICATION→REQUIREMENTS / VERIFICATION→VALIDATION） | all_verified |

`verify.artifacts` 同轮重跑：2/2 + 4/4 + 2/2 + 3/3 全 passed，exit 0。机器链本趟亲验：`pins.json ↔ package.json` 由 `check-pins.mjs` fail-closed 对照（3 次 exit 0）；`BUILD.md ↔ pins` 由指针句 + docs-consistency ②/③ + compat-matrix ② 把守（全量内全绿）；`build.mjs → tests/run-gates.sh` 内嵌 spawn，两趟真构建的 `gates: all passed (A/B/C)` 均为内嵌产出。

### Data-Flow Trace（Level 4）

本 phase 是基线迁移 + 门禁维护：被渲染的「值」（版本串 / 轴值 / canonical 字节）全部有机器真源与阻断性对照器，无静态回退、无 mock：版本串真源 `pins.json` → 执行真值 `package.json` → 对照器 `check-pins.mjs`（漂移 exit 2）；轴值真源 `pins.matrix` → workflow 4 格（compat-matrix ② 双向等值）与 BUILD.md 指针句；canonical 字节真源 NOTICES:8 → 构建期 `checkTarballIntegrity`（mismatch exit 2）+ 本趟字节重算。无 HOLLOW / STATIC / DISCONNECTED 项。

### Test Quality Audit（本 phase 相关测试文件）

| 测试文件 | 关联需求 | 本趟 | 断言层级 | verdict |
| --- | --- | --- | --- | --- |
| `tests/build-smoke.test.mjs`（2） | BASE-01 | 2/2 真跑（真实构建 5721ms + WR-01 负向） | Behavioral（exit 2 + `checksum mismatch` + 76 树 + identity 精确等值 + 72×1） | clean |
| `tests/docs-consistency.test.mjs`（16） | BASE-02 | 16/16 | Value（逐字等值 + 活体计数自校验 ⑯ 本趟实测 4.2ms） | clean |
| `tests/compat-matrix.test.mjs`（9） | BASE-01/02 + D-07 | 9/9 | Value（笛卡尔积精确等值、G-1 门控形态） | clean |
| `tests/row-probe.test.mjs`（4） | BASE-02 / SC4 | 4/4 | Value（依赖注入纯判定） | clean |

四文件自 183d8b1 逐字节未变（Phase 7/8 的用例入树是其余 37 条注册数的来源，本趟全量 68 条 0 fail）。无 `.skip(` 装饰的需求测试（`canBuild` 的 `t.skip` 是环境门控、本趟满足前置未触发）；disabled-scan 零命中。

### Behavioral Spot-Checks（本趟亲跑）

| 行为 | 命令 | 结果 | 状态 |
| --- | --- | --- | --- |
| 默认档构建 + gates | `env -u GSD_VERSION -u GSD_TARBALL -u GSD_PACKAGE_DIR -u GSD_BUILD_SOURCE node build.mjs` | exit 0；`:1` fetching 1.23.0 / `:63` gates / `:64` 76·295·72 | ✓ PASS |
| 全量套件（一次） | `node --test --test-concurrency=1 tests/*.test.mjs` | 68 / 59 / 0 / 9，exit 0 | ✓ PASS |
| pin 对齐 | `node build/lib/check-pins.mjs --offline`（×3） | `pins: all consistent (line dsh022)`，exit 0 ×3 | ✓ PASS |
| 引擎身份（重建后树上） | `node gsd-core/bin/gsd-tools.cjs runtime-identity --raw` | `{"packageName":"@opengsd/gsd-core","version":"1.23.0"}`，exit 0 | ✓ PASS |
| canonical 字节 | `shasum -a 1` + `node:crypto sha512(base64)` + `ls -l` | `f86a165d…` / `OdmPc…` / `6,255,609 B` == NOTICES:8 | ✓ PASS |
| 72×1 adapter | `ls -d skills/gsd-*/ \| wc -l` / `grep -c` \| `sort -u` | 72 / 72 / 1 | ✓ PASS |
| 活体计数一致性 | ⑯ 在全量内 + 手动 per-file 注册数 | 68 == BUILD.md 预期（2+9+13+16+4+3+7+4+7+3） | ✓ PASS |
| CI 静态门 | `actionlint .github/workflows/compat-matrix.yml` | exit 0，无输出（0 findings） | ✓ PASS |

### Probe Execution（Step 7c）

- 常规探针发现：`find scripts -path '*/tests/probe-*.sh'` 零命中（与前轮同结论）；phase 声明的 probe 落点是 `tests/run-gates.sh` 与 `build/lib/row-probe.mjs`。
- `tests/run-gates.sh`：本趟在**两趟真实构建**中被 `build.mjs` 内嵌执行（`/tmp/v06c-default.log:63` 与套件 `✔ 真实构建` 的构建进程），两处均 `gates: all passed (A/B/C)`、exit 0 传播。独立调用 env 缺失 fail-closed（exit 1 + `gates: GSD_VERSION and GSD_STAGING_ROOT required`）为前几轮亲测、代码未变；空心绿排除纪律沿用（只认构建内嵌行）。
- `row-probe`：live 两行 load 证据沿用原始运行（`06-SUMMARY.md` §SC4）；代码路径逐字节未变（R-6-12）；`tests/row-probe.test.mjs` 4/4 本趟套件内绿。

### 代码审查 findings 的判定（`06-REVIEW.md` 终稿 `cec1457` + 台账 `06-REVIEW-DISPOSITION.md`，open 2）

| Finding | 是否证伪 BASE-01/02 | 判定 |
| --- | --- | --- |
| `WR-01`（BUILD.md:201 硬编码 4 轴值，无 gate 兜底）| 否 | `fixed`（`bcba0b6`；终稿复核：:201 已无版本字面量，dsh/gsd 轴均指针式；本趟 `grep` 零残留复核） |
| `WR-02`（删掉 CI 首绿状态记录、新增 CI 断言）| 否 | `fixed`（`bcba0b6`；:201 状态 + 「出自本地取件逻辑、非 CI 实测」限定在位） |
| `WR-03`（⑨ 表 022 行硬编码 `0.2.2-rc.1` + 不可能区间窗口）| 否 | `fixed`（`183d8b1`；本趟亲读落实，`0.2.2-rc.1` / 「踩线示例」零残留） |
| `WR-04`（BUILD.md:16 CI 子句 62+7≠68）| 否 | `fixed`（`183d8b1` 改 62/6 → `1860164` 终态派生为 61/7；终态算式闭合且标记预测型，reviewer 逐条独立复核成立） |
| `IN-01`（D-07 回归档语义仅存活于注释，运行时 step 名不区分 gsd 轴两格）| 否 | `open`（Info）—— advisory（纯可观测性改进）。若采纳，先跑 `tests/compat-matrix.test.mjs` 确认 ⑦/⑧ 逐行消费面不受 `name:` 增行影响 |
| `IN-02`（`cec1457` 新增：BUILD.md:195-196 升级/回滚示例方向标签与当前发布版本相对方向含混）| 否 | `open`（Info）—— advisory（示例注释可读性；docs-consistency 16 条与其无断言关系，本趟全量内全绿证明未被消费；两行早在 362f2f9 即如此，非本轮引入） |

**结论：** 六条 finding 均不证伪任何判据；四条 warning 已修且修复有效（终稿 reviewer 按最终文本逐项复核），两条 Info 保持 open（均 advisory）。

### CI 运行面（承接 `WR-02` 要的那条状态）

| 事实 | 现状 |
| --- | --- |
| `compat-matrix` 历史运行 | 6 次 run 全 `success`（最新 databaseId `45939871087`，`2026-11-27T04:25:38Z`）——沿用前轮 reviewer `gh run list` 逐 run 复核，全部跑在旧矩阵 |
| 当前矩阵是否跑过 CI | **否**。本趟实测 `git rev-list --left-right --count origin/main...HEAD` = `0	98`——尚未 push，新矩阵的 CI 首绿待 push 后激活 |
| BUILD.md:16 CI 61/7 派生链 | 本趟独立复现（与 `cec1457` 复审同一链条）：全仓唯一 workflow = compat-matrix.yml（glob 实证）；全文 0 处 `DSH_UAT_LIVE` / `DEEPSEEK_API_KEY`（grep 实证）→ 7 条 uat-harness opt-in skip 在 CI 必然存续；`:43` `npm install --no-save @deepseek-ai/dsh@${{ matrix.dsh }}` 把宿主包 hoist 到仓根 → 本趟本地 2 条 host-packages skip 在 CI 转 pass；故 CI = (59+2) pass / (9−2) skip = **61/7**，61+7=68 ✓。标注「预测型，待首次 push 后首次 CI 实测复核」为如实免责，无过度声张 |
| 本地等价门 | `actionlint` 本趟亲跑 exit 0、无输出；compat-matrix 9 条静态断言全量套件内全绿 |

**结论：** 「CI 矩阵全链同步」成立在**值**上（② 静态断言把守），不成立在**跑过**上（未 push）。不是缺口（无判据要求 CI 已跑），但状态随时可查。

## Residual / Accepted Deviations

> 12 条「看起来像缺口但不是」+ 记录面事实（引用 residuals frontmatter 的 id），全部延续前轮判定；本轮的新事实（1860164 的两行 delta）已并入 R-6-09 与 BASE-02-d 的判定依据。

1. **③ `GSD_PACKAGE_DIR` 档无运行证据 —— 不是缺口（R-6-01）。** 原文只点名三档；按 D-02 只做代码审阅。
2. **①/④ 档没有自动化用例 —— 不是缺口（R-6-02）。** 既定承保方式是「一次性命令 + 证据文件」；加用例会动 68 条注册数与 `BUILD.md:16` 的活体计数。
3. **NOTICES ↔ registry 相等无自动化守卫 —— 不是缺口（R-6-03）。** 离线侧由构建期双哈希 fail-closed 门替代（本趟 WR-01 真跑证明其拦截性）；registry 侧为既有单次取样。
4. **D-07 两处文本无机器守卫 —— 不是缺口（R-6-04）。** 语义可读性由人工复核承保；同族观测面 finding IN-01 记 advisory。
5. **④ 档那次进程与 ① 档显式构建本趟未重跑 —— 记录面（R-6-05）。** 判据由机制同一性 + 本趟 WR-01 负向 + 本趟 ② 档真跑构成。
6. **9 条本地 skip 是零证据面 —— 不是缺口，也不得读成 pass（R-6-06）。** `/tmp/v06c-full.log` 的 9 行：7 条 uat-harness（缺 `DSH_UAT_LIVE` 与凭据）+ 2 条 host-packages（repo 无宿主包）。与两条需求的判据面无交集；`BUILD.md:16` 本地子句（59 pass / 9 skip）本趟逐字吻合。
7. **记录面精度：`06-SUMMARY.md:166` 对 `canBuild` 的机制说过头（R-6-07）。** 实测还有 registry 兜底；按 D-04 不回改证据册。
8. **记录面精度：`build.mjs:317` 的注释仍写「默认 1.20.1」（R-6-08）。** `:318` 默认值是字面量 `'1.23.0'`，本 phase diff 之外；SC1 的「默认 1.23.0」是本趟 `env -u GSD_VERSION` 跑出来的。
9. **当前 matrix 从未在 CI 跑过（R-6-09）。** 本趟实测 98 领先 0 落后；见 `## CI 运行面`，不是缺口但必须成文。
10. **backlog 九条的现状（R-6-10）。** ⑦（BUILD.md:16 算术）与 ⑨（022 行 rc.1 遗留）已由窗口内修复关闭；其余七条按 D-04 不构成本 phase 缺口。
11. **锚点漂移（R-6-11）。** `06-VALIDATION.md` 生命周期归 `/gsd-validate-phase`；本趟 append-audit no-op（文件未变），本报告一律用现行实测行号。
12. **gsdtest profile 目录已不在盘上（R-6-12）。** SC4 的 profile 侧证据沿用原始运行亲见（那次是「先构建再 `add --force`」的真实重装）；本趟重验 repo 侧结果态（VERSION / runtime-identity / build-smoke ③）与 `row-probe.mjs` 代码路径。快照被清理是机器卫生，不是代码变化，不构成缺口。

## Verification Method & Limits

### ① 本趟亲自跑过并亲读输出的（可复现，2026-11-29T12:52Z 轮，`verifier-06c`）

| 命令 | 实测 |
| --- | --- |
| `env -u GSD_VERSION -u GSD_TARBALL -u GSD_PACKAGE_DIR -u GSD_BUILD_SOURCE node build.mjs` | exit `0`；`/tmp/v06c-default.log` 64 行；`:1` fetching 1.23.0、`:2` `.build-cache integrity verified`、`:3` fetched via .build-cache、`:63` gates、`:64` 76 树 / 295 文件 / 72 skills (72 total)；跑后 `git status --porcelain` 仍仅用户自有的 dirty 文件（STATE.md、07-CONTEXT.md、07-VERIFICATION.md、.deja/、08.1/、本报告自身——全程未触碰） |
| `node --test --test-concurrency=1 tests/*.test.mjs`（全量，一次） | exit `0`；`/tmp/v06c-full.log`：`ℹ tests 68` / `pass 59` / `fail 0` / `skipped 9` / `duration_ms 7118.98`；`✔ 真实构建… (5721.8ms)`、`✔ WR-01 负向… (56.9ms)`、`✔ ⑯ 活体计数自校验 (4.2ms)` |
| `node build/lib/check-pins.mjs --offline`（×3） | `pins: all consistent (line dsh022)`，exit `0` ×3 |
| `node gsd-core/bin/gsd-tools.cjs runtime-identity --raw` | `{"packageName":"@opengsd/gsd-core","version":"1.23.0"}`，exit `0`（默认构建后的树上） |
| `od -c gsd-core/VERSION`（构建后） | `1.23.0`（6 B，无尾换行） |
| `shasum -a 1` + `node:crypto` SHA-512(base64) + `ls -l`（`.build-cache/opengsd-gsd-core-1.23.0.tgz`） | `f86a165d…` / `OdmPc…` / `6,255,609 B`，== `THIRD-PARTY-NOTICES.md:8` 逐字节 |
| `ls -d skills/gsd-*/` / `ls skills/gsd-*/SKILL.md \| wc -l` / 逐文件 adapter `grep -c \| sort -u` | 72 / 72 / `1` |
| `node -e` 亲读 pins.json / package.json key 值 | `lines.021.dsh == "0.2.1-rc.5"`（证实 BUILD.md:180 指针格）、`lines.022` 全 0.2.2-rc.5、matrix 两轴、version/engines 等值 |
| BUILD.md 残留扫描 | `0.2.2-rc.1` = 0、旧 62/6 = 0、死交叉引用 = 0；`预期 68` / `68/68` 各恰 1 处（⑯ 唯一性前置同证） |
| `git rev-list --left-right --count origin/main...HEAD` | `0	98`（当前矩阵未 push） |
| `actionlint .github/workflows/compat-matrix.yml` | exit `0`，无输出 |
| `git diff --stat 183d8b1..HEAD`（实现面） | 仅 `BUILD.md` 2+2 行；16 个实现/证据文件逐字节未变；`ls ~/.dsh/profiles/` 仅 `web` |
| 引擎动词 | `verify.artifacts` 4 计划（2+4+2+3 全 passed，exit 0）、`verify.key-links` 4 计划（3+4+3+3 全 verified，exit 0）、`check.decision-coverage-verify`（8/8 honored，blocking: false）、`verification.fingerprint`（digest 逐字入 frontmatter） |

### ② 亲读盘上 / 沿用原始运行亲见、但不是本趟进程产生的（证据等级：carried）

- **① 档构建**（`GSD_TARBALL=… node build.mjs`）：原始运行证据（`06-SUMMARY.md` §三档取件证据）；判据由机制同一性（①② 共用 `checkTarballIntegrity`）+ 本趟 WR-01 负向真跑 + 本趟 ② 档真跑构成现行判定。
- **④ 档构建**（在线 `npm pack`）与 **canonical registry `npm view` 单次取样**：原始运行证据；网络动作，本趟不重跑（R-6-03 / R-6-05）。
- **gsdtest 重装链**（`node build.mjs` → `dsh plugin --profile gsdtest add --force "file:$PWD"` → 快照双身份 + `row-probe` 两行 load）：`06-SUMMARY.md` §SC4 证据一/二；profile 目录现已不在盘上（R-6-12）。
- **`gh run list` 的事实**（6 次 success、45939871087 @ 04:25:38Z、旧矩阵逐 run 复核）：前轮 reviewer 核验；本趟未重复网络调用。

### ③ 身份与独立性披露（不冒充「盲判」）

本文件由 `verifier-06c` 写出——**不是**执行本 phase 任何计划的 agent，本趟也没有执行本 phase 的任何 PLAN 任务。按 verifier 契约**读过** 4 份 PLAN、4 份 plan-SUMMARY、`06-SUMMARY.md`、上一版 `06-VERIFICATION.md` 与复审链三文件（否则无法知道该测什么）。据此分级：凡标「本趟亲跑」的都是我自己的进程与输出；凡标「carried / 沿用」的逐条注明来源等级，未混入前述分级。

### ④ 能力边界（本趟证不了的）

- 不覆盖 CI 实跑（当前矩阵未 push）。
- 不覆盖 `uat-harness` 7 条 live 行为（缺 `DSH_UAT_LIVE` 与凭据）与 2 条 host-packages（repo 无宿主包）。
- 不覆盖 registry 传播窗口（本趟未做新的 `npm view`）。
- 不覆盖 3091 验证实例的运行期状态（重启归 Phase 9）。

## Decision Coverage（非阻断 gate）

`gsd_run query check.decision-coverage-verify .planning/phases/06-gsd-1-23-0 .planning/phases/06-gsd-1-23-0/06-CONTEXT.md` → `{total: 8, honored: 8, not_honored: []}`，消息：`All trackable CONTEXT.md decisions are honored by shipped artifacts.`—— 8/8 全命中。（该动词需显式传 `<phase-dir> <context-path>` 两个位置参数；无参数时报「No CONTEXT.md」skip，不是异议。）

## Human Verification Required

N/A —— 本 phase 是基线迁移 / 构建工具 / CI 面维护（infrastructure/foundation），无用户可交互元素，全部验收判据可编程化验证；`behavior_unverified: 0`。IN-01/IN-02 是 Info 级观测面 advisory，不属于 human item（按派发）。

## Gaps Summary

无。6/6 全 `satisfied`，无 FAILED truth、无 MISSING/STUB 工件、无 NOT_WIRED key link、无 debt-marker、无 human item —— 按决策树 `status: passed`（frontmatter 不出现 `gaps:` 段）。

## Fingerprint 覆盖说明

- **覆盖输入 29 个**（命令回显的 `covered_files` 长度），与上一版完全同构；本报告自身不计入（#4857）。
- **显式传入**：16 个实现/证据文件（workflow、BUILD/README/CHANGELOG/NOTICES、`build.mjs` + `build/lib`（check-pins/row-probe）+ `pins.json`、`gsd-core/VERSION`、`package.json`、`tests` 四文件）+ 本 phase 事实册/决策册/复审册（`06-AUDIT.md`、`06-CONTEXT.md`、`06-REVIEW.md`）+ `REQUIREMENTS.md` / `ROADMAP.md`（planning-root，按 #4623 只回显、不进 digest）；4 份 PLAN、4 份 plan-SUMMARY、`06-SUMMARY.md` 由命令自动补入。
- **三处刻意不纳入覆盖输入（与前轮同一理由，不做静默省略）：**
  - `06-VALIDATION.md`：其生命周期归 `/gsd-validate-phase`，纳入 digest 会让一次正常生命周期写入把本判定打成 `stale`。
  - `06-REVIEW-DISPOSITION.md`：处置台账（决策面）；findings 的事实面已由 `06-REVIEW.md` 纳入覆盖。本窗口 `ab30e60` 只动处置记录、未动判定事实。
  - `06-REVIEW-FIX.md`：修复叙述；它描述的代码 delta 全部落在 `BUILD.md`（已纳入 digest），修复有效性的机器面由 docs-consistency/compat-matrix 25 条静态断言把守（本趟全量内全绿）。
- **digest 变动说明：** `1280cef3…` → `68d1bb4b…` 由窗口内 `BUILD.md` 的 `1860164` 两行修复与 `06-REVIEW.md` 复审终稿（`cec1457`）重写引起——这正是 stale → 重算的正确轨迹；覆盖输入集合本身未变。

---

_Verified: 2026-11-29T12:52:45Z_
_Verifier: DeepSeek Harness（`verifier-06c`；本 phase 计划的非执行者，独立重跑取证）_
_Score: 6/6 · behavior_unverified: 0 · overrides_applied: 0 · residuals: 12 · advisory: 2_
