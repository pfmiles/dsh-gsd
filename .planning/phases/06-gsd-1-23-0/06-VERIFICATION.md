---
phase: 06-gsd-1-23-0
verified: 2026-11-27T16:46:54Z
# 机器状态，取值必须落在 gsd-tools 的闭集（passed | gaps_found | human_needed）——
# ADR-5057 Phase 4 起越界即硬错（实测 `gsd-tools query roadmap update-plan-progress`
# 拒收 `satisfied`），且 `phase complete` 的定义就是 `status === passed`。
# 逐条判定词仍用 satisfied / partial / not satisfied（见两张判定表）；6/6 全 satisfied ⇒ passed。
status: passed
score: 6/6
covered_files: [".planning/REQUIREMENTS.md",".planning/ROADMAP.md",".planning/PROJECT.md",".planning/phases/06-gsd-1-23-0/06-CONTEXT.md",".planning/phases/06-gsd-1-23-0/06-AUDIT.md",".planning/phases/06-gsd-1-23-0/06-SUMMARY.md",".planning/phases/06-gsd-1-23-0/06-VALIDATION.md",".planning/milestones/v1.0-phases/05-uat-1-0/05-VERIFICATION.md","BUILD.md","THIRD-PARTY-NOTICES.md",".github/workflows/compat-matrix.yml","build.mjs","build/assets/pins.json","build/lib/check-pins.mjs","package.json","gsd-core/VERSION","tests/build-smoke.test.mjs","tests/docs-consistency.test.mjs","tests/compat-matrix.test.mjs"]
# digest 未计算：本 phase 的 06-VALIDATION.md 是本判定写出之后由同一计划的 Task 2 回填的，
# 此刻取 digest 必然在提交时已过期。可复核面改为逐条锚点（节号 / file:line / 命令输出要点）。
covered_digest: not computed
# 0 = 没有一条 truth 缺证据。其中 5 类取件/重装动作只来自记录（非亲见），逐条列在
# §Verification Method & Limits，属证据来源等级不同，不是缺证据。
behavior_unverified: 0
overrides_applied: 0
re_verification: false
residuals:
  - id: R-6-01
    fact: "③ GSD_PACKAGE_DIR 档无运行证据（BASE-01 原文未点名该档）"
    disposition: accepted-deviation
  - id: R-6-02
    fact: "①/④ 档没有自动化用例，承保方式为一次性命令 + 证据文件"
    disposition: accepted-deviation
  - id: R-6-03
    fact: "NOTICES ↔ registry 相等无自动化守卫（需网络）"
    disposition: accepted-deviation
  - id: R-6-04
    fact: "D-07「回归档 / 不是支持声明」注释无机器守卫（语义可读性归 Manual-Only 行）"
    disposition: accepted-deviation
  - id: R-6-05
    fact: "三档构建、全量套件、重装动作本趟未重跑（本计划明令不跑构建与全量套件）"
    disposition: recorded-only
  - id: R-6-06
    fact: "全量 58 条里 8 条本地 skip（7 uat-harness + 1 plugin-boot）是零证据面，不计入 BASE-01/02 判据"
    disposition: zero-evidence-surface
  - id: R-6-07
    fact: "`06-SUMMARY.md:166` 称 `canBuild`「只看这个文件是否存在」，实测 `tests/build-smoke.test.mjs:43-51` 还有 registry 兜底"
    disposition: record-precision
  - id: R-6-08
    fact: "`06-SUMMARY.md` §Deferred / backlog 九条按 D-04 不构成本 phase 缺口"
    disposition: deferred-by-decision
---

# Phase 06 — `BASE-01` / `BASE-02` 逐条判定（`06-VERIFICATION.md`）

**一句话：** 两条需求的 12 个子项、ROADMAP 的 4 条 success criteria 与四条「像缺口但不是」全部有可复核锚点——三档取件各有**不同字**的专属标记行与 canonical 双哈希，`THIRD-PARTY-NOTICES.md:8` 与本地 tarball、canonical registry 三处字节相等，全量 58 注册 / 0 fail / 8 条环境门控 skip，gsdtest 重装后 `row-probe` 两行可加载且引擎自报 `1.23.0`；判定 `6/6`，其中大部分锚点本趟亲见，构建与全量套件那部分只来自记录（逐条标注）。

> 判定词闭集：`satisfied` / `partial` / `not satisfied`。本文件不出现 `PASS` / `FAIL` / `OK` / `NG` 四种记账式判定词——与 `06-AUDIT.md` 同一纪律，避免把判定读成计数。
>
> **frontmatter 的 `status` 与判定词不是同一层：** `status: passed` 是引擎侧的机器状态（闭集 `passed` / `gaps_found` / `human_needed`，ADR-5057 Phase 4），逐条判定的 `satisfied` 才是判据层；两者在本文件里一一对应（6/6 全 `satisfied` ⇒ `passed`），但机器字段不能写成 `satisfied`——那会被 `roadmap update-plan-progress` 与 `phase complete` 判为越界。
>
> **判定对象与计量口径：** 总项 = 2 条需求（`BASE-01` / `BASE-02`）+ 4 条 ROADMAP success criteria = 6 项。子项编号沿用 `06-AUDIT.md` §D 的 `BASE-01-a..g` / `BASE-02-a..e`（编号不改，`06-VALIDATION.md` 按同一套编号引用）。判 `satisfied` 是对**状态**的判定，不是对本 phase **交付**的认领——见 `## Requirements Coverage` 末尾的 D-08 声明。

## Goal Achievement

### ROADMAP Success Criteria

| # | success criterion（`ROADMAP.md:66-70` 原文） | verdict | 依据 |
| --- | --- | --- | --- |
| 1 | `node build.mjs`（默认 1.23.0）exit 0，`gates: all passed (A/B/C)`，注入 72 份 adapter（技能数不变） | satisfied（构建面为记录，72×1 本趟亲见） | 记录：`06-SUMMARY.md` §三档取件证据 `:52-54` 三行各带 `gates: all passed (A/B/C)` + `… injected notes into 72 skills (72 total)`，exit code 均 `0`；gate 行来自 `build.mjs:437-441` 传真 `GSD_STAGING_ROOT` 的那次内嵌 spawn（`06-SUMMARY.md:248`），不是空的 `tests/run-gates.sh` 单跑（`06-AUDIT.md` §A″）。亲见：`ls skills/gsd-*/SKILL.md \| wc -l` = `72`；逐文件 `grep -c "gsd:dsh-adapter begin"` 取 `sort -u` 后只有 `1`（72/72 各恰 1）；`gsd-core/VERSION` = `1.23.0`；`build.mjs:318` 的默认版本取自 pins（`matrix.gsd[0] = 1.23.0`，`tests/build-smoke.test.mjs:27` 同源） |
| 2 | `THIRD-PARTY-NOTICES.md` 新增 1.23.0 行（`dist.shasum` / `dist.integrity` 与 registry 一致），`GSD_TARBALL` 离线档校验通过 | satisfied（字节与 registry 本趟亲见；① 档运行为记录） | 亲见：`THIRD-PARTY-NOTICES.md:8` 逐字含 `f86a165df902c5c5972d74cf1dabaf32d6e492dd` 与 `sha512-OdmPcCSZ…Ox5g==`；本地 `.build-cache/opengsd-gsd-core-1.23.0.tgz` 实测 `6,255,609 B`、SHA-1 与上值相等、`node:crypto` 算出的 SHA-512(base64) 与上值逐字节相等；`npm view @opengsd/gsd-core@1.23.0 dist.shasum dist.integrity --registry https://registry.npmjs.org/` 返回同两值、exit `0`。记录：① 档专属行 `build: GSD_TARBALL integrity verified against THIRD-PARTY-NOTICES.md (sha512 + sha1)` + `build: fetched via GSD_TARBALL; unpacking with system tar` + `gates: all passed (A/B/C)`，exit `0`（`06-SUMMARY.md:52`、`:62-69`） |
| 3 | `pins.json` / `package.json` / README / CHANGELOG 版本对齐，`check-pins --offline` 与全量测试（52+）全绿 | satisfied（全量面为记录；读法见右） | 亲见：`node build/lib/check-pins.mjs --offline` → `pins: all consistent (line dsh022)`，exit `0`；`package.json:3` 与 `build/assets/pins.json:3` 同为 `1.23.0-1.dsh022`；两个静态套件 `25 / pass 25 / fail 0 / skipped 0`（`docs-consistency` 16 + `compat-matrix` 9，含 ② 窗口串 == `pins.lines.022.dshRange`、③ 示例文法、⑧ CHANGELOG 首条目 == `package.json.version`、⑯ `BUILD.md:16` 活体计数 == 顶层注册行数 58）。记录：全量 `ℹ tests 58` / `pass 50` / `fail 0` / `skipped 8`（`06-SUMMARY.md:150-154`）。「52+」按**注册数**读（58 ≥ 52 且 0 fail）成立——本仓自己的验收形态是 `06-VALIDATION.md:35`「本地 50 pass / 8 skip 为正常形态」；按 **pass 数**读则为 50，该读法歧义与 8 条 skip 一并记入 `## Residual / Accepted Deviations` 第 5、6 条 |
| 4 | 重装到 gsdtest 后 `row-probe` 两行可加载、引擎 `runtime-identity` 报 1.23.0 | satisfied（三处本趟重跑） | 亲见：`cat ~/.dsh/profiles/gsdtest/node_modules/dsh-gsd/gsd-core/VERSION` → `1.23.0`；`node …/gsd-core/bin/gsd-tools.cjs runtime-identity --raw` → `{"packageName":"@opengsd/gsd-core","version":"1.23.0"}`，exit `0`；`DSH_INSTALL_DIR=$(npm root -g)/@deepseek-ai/dsh node build/lib/row-probe.mjs --profile ~/.dsh/profiles/gsdtest --dsh 0.2.2-rc.5` → `row gsd: dsh-gsd@1.23.0-1.dsh022` / `row gsd-hooks-bridge: @deepseek-ai/dsh-hooks-claude-code@0.2.2-rc.5` / `row-probe: all 2 rows load under dsh 0.2.2-rc.5`，exit `0`。记录：重装动作本身（`dsh plugin --profile gsdtest add --force "file:$PWD"`）与「先构建后重装」的时序，见 `06-SUMMARY.md` §SC4 重装与两行可加载 `:226-296` |

### Required Artifacts

| 工件 | 存在 | 关键内容在 | 锚点 |
| --- | --- | --- | --- |
| `.github/workflows/compat-matrix.yml` 的 matrix 轴注释块 | ✅（69 行，tracked，`git status` 干净） | 4 行注释块含「构建管线回归档」与「不是支持声明」，且**插在 `matrix:` 之上**（要求的位置），不在任何 `if:`/`run:` 缝隙里 | `:18`「构建管线回归档」、`:19`「不是支持声明」、`:20`「1.20.1 引擎」、`:22` `matrix:`；`grep -nE '构建管线回归档\|不是支持声明'` 命中这两行 |
| `BUILD.md` 的 `matrix 轴语义` 行 | ✅（tracked） | 两个宿主版本值（`0.2.2-rc.5` / `0.2.1-rc.5`）、两个引擎版本值（`1.23.0` / `1.20.1`）、指针句（真源 → `build/assets/pins.json` 的 `matrix`）、「构建管线回归档（build-pipeline regression tier）」与「**不是支持声明**」同现 | `BUILD.md:201` 单行 `sed` 实测：`0.2.2-rc.5` ×1、`0.2.1-rc.5` ×1、`1.23.0` ×1、`1.20.1` ×4、`build-pipeline regression tier` ×1、`不是支持声明` ×1、`build/assets/pins.json` ×2 |
| `.planning/phases/06-gsd-1-23-0/06-SUMMARY.md` | ✅（376 行，`status: complete`） | 三档取件证据（`§三档取件证据 :45`）、缓存归位复核（`:107`）、非缺口裁决（`:121`）、全量套件五个实数 + WR-01 + 8 条 skip 身份（`:129-224`）、SC4 双证据（`:226`）、既有改动未认领（`:298`）、backlog 九条（`:331`）、Task Commits（`:349`） | 上述节号逐条 `grep -n '^## …'` 实测 |
| `.planning/phases/06-gsd-1-23-0/06-AUDIT.md` | ✅（177 行） | 七节齐全：A 22 条事实（`:14`）、A′ 命令清单（`:45`）、A″ 空心绿警示（`:77`）、B 缺口清单（`:93`）、C 裁决与承保边界（`:111`）、D 判据映射 12 行（`:134`）、E 待办映射（`:161`）；全册无判定词 | 同上；`06-AUDIT.md` §D 的 5 已满足 / 7 缺口 是本判定的输入，不是本判定的结论 |

## Requirements Coverage

| Requirement | 验收原文要点（`REQUIREMENTS.md:14-15`） | 逐子项落点 | verdict |
| --- | --- | --- | --- |
| BASE-01 | GSD 引擎升到 `@opengsd/gsd-core@1.23.0`（skills 仍 72 个）；三种取件档（在线 `npm pack` / `.build-cache` / `GSD_TARBALL`）构建均 exit 0；`THIRD-PARTY-NOTICES.md` 新增 1.23.0 canonical 行（`dist.shasum` + `dist.integrity`）；双 gate A/B/C 通过 | **a** ② 档：记录 `06-SUMMARY.md:53`（专属行 `build: .build-cache integrity verified …`、双哈希 == NOTICES、`gates: all passed (A/B/C)`、exit `0`）<br>**b** ① 档：记录 `06-SUMMARY.md:52`（专属行 `build: GSD_TARBALL integrity verified …`，与 ② **不同字**，不可互替、exit `0`）<br>**c** ④ 档：记录 `06-SUMMARY.md:54`（`build: fetched via npm pack; unpacking with system tar`、取到 tgz 的双哈希 == canonical、以 `npm_config_registry` 锚定 canonical、exit `0`）<br>**d** WR-01 负向：记录 `06-SUMMARY.md:179-190`（全量套件里 `✔ WR-01 负向 … fail-closed exit 2`；断言 `tests/build-smoke.test.mjs:240` 要求文案含 `checksum mismatch`）<br>**e** gates A/B/C：记录 `06-SUMMARY.md:52-54` 三行 + `:248`（真 `GSD_STAGING_ROOT` 内嵌 spawn，`build.mjs:437-441`）；单体跑 `run-gates.sh` 的空心绿已在 `06-AUDIT.md` §A″ 排除<br>**f** 72 skills：**亲见** `ls skills/gsd-*/SKILL.md \| wc -l` = `72`、逐文件 adapter 计数 `sort -u` = `1`<br>**g** NOTICES canonical 行：**亲见** `THIRD-PARTY-NOTICES.md:8` 双哈希；本地 tarball 重算两哈希与之逐字节相等；canonical registry `npm view` 返回同两值（exit `0`）<br>**③ `GSD_PACKAGE_DIR` 不在原文**，按 D-02 只做代码审阅（`build.mjs:278-304`：条件不满足不 return、顺序排在 ② 之后），见 `## Residual / Accepted Deviations` 第 1 条 | satisfied |
| BASE-02 | 插件版本升到 `1.23.0-<rev>.dsh022`；`pins.json`（`version` / `dshRc` / bridge / peer）与本仓库单测、README、CHANGELOG 同步；`check-pins --offline` 全绿 | **a** 版本串：**亲见** `package.json:3` == `build/assets/pins.json:3` == `1.23.0-1.dsh022`，形如 `<gsd>-<rev>.dsh<line>`；`check-pins --offline` 绿（文法 + 两处等值，`build/lib/check-pins.mjs:27` 的 `parseVersion`）<br>**b** `dshRc` + 精确门禁：**亲见** `pins.lines.022.dshRc` = `pins.lines.022.dshRange` = `engines.dsh` = `0.2.2-rc.5`（无区间）；断言 `build/lib/check-pins.mjs:128-130`（`engines.dsh` == `dshRange`）与 `:138-154`（`dshRc` 非空且与 `dsh` 同值、精确门禁）随 `check-pins` 绿<br>**c** bridge / peer：**亲见** `pins.lines.022.bridge` 两包与 `peer` 三值全 `0.2.2-rc.5`；断言 `build/lib/check-pins.mjs:113-127` 起<br>**d** 文档同步（D-07）：**亲见** `.github/workflows/compat-matrix.yml:18-21` 的 4 行注释块（「构建管线回归档」+「不是支持声明」）与 `BUILD.md:201` 整行改写（两轴真值 + 指针句 + 回归档/非支持声明）；机器面由 `docs-consistency` 的 ②（`engines.dsh` 双语 == `pins.lines.022.dshRange`）、③（README/BUILD 全部 `dsh-gsd@` 示例可解析）、⑧（CHANGELOG 首条目 == `package.json.version`）守，本趟 16/16 绿<br>**e** 全量单测：记录 `06-SUMMARY.md:150-154` 五数 `58 / 50 / 0 / 8 / 7752.812375`、`:170-177` 两条 `build-smoke` 真跑（含真实构建）、`:192-207` 8 条 skip 身份 | satisfied |

**两条需求的 spec-less probe 面（显式对待，不静默当成已覆盖）：** `BASE-01` 与 `BASE-02` 在本 phase 的 probe dispositions 里都是 `category: unclassified` / `status: unresolved`（见 `06-AUDIT.md` §D 的引言与 `06-VALIDATION.md` 的采样节）。这不是判定的空洞，而是**输入形状的缺失**：两条都是版本串 / 字节 / 构建产物的判据，没有可被「输入 → 输出」探测的请求面（无函数、无 CLI 入参、无 HTTP 面），probe 无从分类。因此本判定的可判性由子项 a–g / a–e 承担，逐子项给锚点；**不为其补 backstop，也不宣称它们被 probe 覆盖过**。

**D-08 声明（判定 ≠ 认领）：** `BASE-01`/`BASE-02` 的多数事实（引擎迁移本体、NOTICES canonical 行、pins 对齐、72 adapter）在进入本 phase 之前就已落地于 `fde93c6` 等提交。本文件判的是「这些验收原文现在是否成立」，不是「本 phase 交付了它们」。未认领清单与四项/五项的聚合关系见 `06-SUMMARY.md` §既有改动（未认领）`:298-329`；注入块的语义归 Phase 8（CTX-04/CTX-06），本 phase 只断言 72 个 adapter 块、构建 exit 0、gates A/B/C 三件事。

## Residual / Accepted Deviations

> 四条「像缺口但不是」（每条一句「为什么不是缺口」+ 一个仓内锚点），随后是本趟新看见的三条记录面事实与 backlog 指引。**没有一条被记成缺口来「显得严谨」，也没有一条被记成绿而无依据。**

1. **③ `GSD_PACKAGE_DIR` 档无运行证据 —— 不是缺口。** `REQUIREMENTS.md:14` 只点名三档（在线 `npm pack` / `.build-cache` / `GSD_TARBALL`），`GSD_PACKAGE_DIR` 不在原文里；按 D-02 只做代码路径审阅即可，而该档是「`bin/install.js` 与 `package.json` 同时存在才命中，否则不 return、落下一档」的可选快捷档，且在探测顺序里排在 ② 之后（缓存命中就永远到不了它）。锚点：`build.mjs:278-304`（③ 分支 `:286-293`，缓存分支 `:281-284` 在前，④ 在 `:296-303`），与 `06-SUMMARY.md:125` 同结论。**本条不得被读成 `BASE-01` 的未覆盖子项。**
2. **①/④ 档没有自动化用例 —— 不是缺口。** 本仓对该判据的既定承保方式就是「一次性命令 + 证据文件」（D-02/D-03）；加用例会把 `tests/*.test.mjs` 顶层注册数 58→59，连带 `BUILD.md:16` 的**两处**活体计数（`tests/docs-consistency.test.mjs:505-528` 各要求恰 1 处）与 CHANGELOG 措辞，而 `BASE-01` 原文不含「文档守卫覆盖率」。锚点：`tests/docs-consistency.test.mjs:505-528`（⑯ 的两处计数形态断言）、`BUILD.md:16`。
3. **NOTICES ↔ registry 相等没有自动化守卫 —— 不是缺口。** 该等价需要网络；离线侧已由「构建期 tarball ↔ NOTICES 双哈希」这条 fail-closed 门部分替代，registry 侧相等只能靠一次性 `npm view`（本趟已亲跑一次，见 §Verification Method & Limits）。锚点：`build.mjs:241-261`（`checkTarballIntegrity`：`cells[3]`=shasum、`cells[4]`=integrity，不等即 `finish(2, 'build: checksum mismatch …')`）。
4. **D-07 的两处文本没有机器守卫 —— 不是缺口。** 断言只能查字符串存在，查不出「读者是否把它理解为非支持声明」；语义正确性由 `06-VALIDATION.md:66` 的 Manual-Only 行承保（人工复核「回归档 / 不是支持声明」两句是否都在），本判定在 `### Required Artifacts` 里给出了该人工复核所需的两个锚点（`compat-matrix.yml:18-21`、`BUILD.md:201`）。锚点：`06-VALIDATION.md:66`。
5. **三档构建、全量套件与重装动作本趟没有重跑 —— 记录面，不是缺口。** 本计划的验证边界是「只读判定，不跑构建、不跑全量套件」：三次构建各带一次 `node build.mjs`（④ 档还要 `mv` 走缓存并归位）、全量套件会跑一次真实构建（`tests/build-smoke.test.mjs:65`）并写 `.build-cache/`（WR-01 的篡改件，`:227-249`）。因此 `BASE-01-a/b/c/d/e` 与 SC1 的构建半边、SC3 的全量半边判在 `06-SUMMARY.md` 记录的命令原文 + 实测值 + 采集时 HEAD 上，已在 §Verification Method & Limits 逐条列为「只来自记录」。锚点：`06-SUMMARY.md:62-105`（三档命令）、`:135-155`（全量五数）、`:233-256`（重装）。
6. **8 条本地 skip 是零证据面 —— 不是 `BASE-01/02` 的缺口，但也不得读成 pass。** `06-SUMMARY.md:192-207` 逐条列了身份：7 条 `uat-harness`（缺 `DSH_UAT_LIVE` 与凭据）+ 1 条 `plugin-boot` ①（repo 无宿主包）。它们与 `BASE-01/02` 的判据面无交集（迁移判据由 `build-smoke` 的真构建、WR-01、`docs-consistency`、`compat-matrix` 承担，这些本趟实跑或记录均绿），故不扣本条任何子项的分；但「58 条都跑过」这句话在本机不成立。锚点：`06-SUMMARY.md:192-207`、`06-VALIDATION.md:35`（本地 50 pass / 8 skip 为正常形态）。
7. **记录面精度：`06-SUMMARY.md:166` 对 `canBuild` 的机制说过头了（本趟发现）。** 该句写「`build-smoke` 的 `canBuild`（`tests/build-smoke.test.mjs:42-51`，**只看这个文件是否存在**）判假」，实测代码 `tests/build-smoke.test.mjs:43-51` 是「缓存文件存在 **或** `npm view` 探测 registry 可达」二者之一为真即 `true` ⇒ 缓存缺失但网络在时，`build-smoke` 会改走 ④ 档 npm pack 而不是 skip。这不改变本 phase 实测的五个实数（缓存当时在位、`build-smoke` 两条真的跑了、`skip=8`），只影响那段推理的**机制**表述；按 D-04 不回改证据册。锚点：`tests/build-smoke.test.mjs:43-51`、`06-SUMMARY.md:166`。
8. **backlog 指引（D-04）。** `06-SUMMARY.md` 的 `## Deferred / backlog`（`:331-347`）列出的一切——`BUILD.md` 的陈旧行与 `:179` 的 022 行 rc.1 遗留、README 回滚死链的三处联动、`BUILD.md:16` 括号里 `52+7≠58` 的算术、版本文法的线号宽度缺陷、`.planning/STATE.md` 的自相矛盾等——按 D-04 一律不构成本 phase 的缺口，也不参与本判定的计分。它们的判据是不让 `BASE-01/02` 变红，而本判定逐子项核对后确认没有一条被这些项影响。

## Verification Method & Limits

### ① 本趟亲自跑过的（可复现，输出要点逐字）

- `node build/lib/check-pins.mjs --offline` → `pins: all consistent (line dsh022)`，exit `0`。
- `node --test --test-concurrency=1 tests/docs-consistency.test.mjs tests/compat-matrix.test.mjs` → `ℹ tests 25` / `ℹ pass 25` / `ℹ fail 0` / `ℹ skipped 0` / `ℹ duration_ms 182.177792`；两套件均未改写工作树。
- `ls skills/gsd-*/SKILL.md | wc -l` → `72`；`for f in skills/gsd-*/SKILL.md; do grep -c "gsd:dsh-adapter begin" "$f"; done | sort -u` → `1`。
- `cat gsd-core/VERSION` → `1.23.0`；`node -e` 读 `package.json` → `version=1.23.0-1.dsh022`、`engines.dsh=0.2.2-rc.5`；`cat build/assets/pins.json` → `lines.022` 的 `dsh`/`dshRc`/`dshRange` 三值同 `0.2.2-rc.5`、bridge 两包与 peer 同值、`matrix.gsd = [1.23.0, 1.20.1]`。
- `sed -n '8p' THIRD-PARTY-NOTICES.md` → 1.23.0 行（双哈希逐字）；`shasum -a 1 .build-cache/opengsd-gsd-core-1.23.0.tgz` → `f86a165df902c5c5972d74cf1dabaf32d6e492dd`，`ls -l` → `6,255,609 B`，`node:crypto` 的 SHA-512(base64) → `sha512-OdmPcCSZ…Ox5g==`（与 NOTICES 逐字节相等）。
- `npm view @opengsd/gsd-core@1.23.0 dist.shasum dist.integrity --registry https://registry.npmjs.org/` → 同两值，exit `0`。
- 快照身份三连：`cat ~/.dsh/profiles/gsdtest/node_modules/dsh-gsd/gsd-core/VERSION` → `1.23.0`；`node …/gsd-core/bin/gsd-tools.cjs runtime-identity --raw` → `{"packageName":"@opengsd/gsd-core","version":"1.23.0"}`；`DSH_INSTALL_DIR=$(npm root -g)/@deepseek-ai/dsh node build/lib/row-probe.mjs --profile ~/.dsh/profiles/gsdtest --dsh 0.2.2-rc.5` → 3 行（`row gsd: dsh-gsd@1.23.0-1.dsh022`、`row gsd-hooks-bridge: @deepseek-ai/dsh-hooks-claude-code@0.2.2-rc.5`、`row-probe: all 2 rows load under dsh 0.2.2-rc.5`），exit `0`。
- 只读读盘：`THIRD-PARTY-NOTICES.md:8`、`BUILD.md:16`、`BUILD.md:201`、`.github/workflows/compat-matrix.yml:18-27`、`build.mjs:241-261` / `:276-305` / `:318` / `:435-442`、`build/lib/check-pins.mjs:27` / `:113-154`、`tests/build-smoke.test.mjs:27` / `:43-51` / `:65` / `:227-249`、`tests/docs-consistency.test.mjs:505-555`。
- 森林门：`git status --porcelain -- . ':!.planning'` → 空（本趟未改任何 tracked 源）。

### ② 只来自记录、本趟没有亲见的判定（逐条声明，不冒充观测）

- **三档取件的运行面**（`BASE-01-a/b/c/e`、SC1 的构建半边）：`①`/`②`/`④` 三次 `node build.mjs` 的 exit code、专属标记行与 `gates: all passed (A/B/C)` 行，依据是 `06-SUMMARY.md:52-54` 与 `:62-105` 记录的命令原文 + 实测值，采集时 HEAD 分别为 06-02 的 `1a0679d` / `09f4f94` 前后（`06-SUMMARY.md:40`）。**没有降级为「不成立」**，但读者应知道：本趟核的是**字节与标记行的前提**（NOTICES 行、tarball 双哈希、registry、构建脚本的取源分支），不是那三次进程的 stdout 本身。
- **全量套件五数与 WR-01 负向**（`BASE-01-d`、`BASE-02-e`、SC3 的全量半边）：`58 / 50 / 0 / 8 / duration_ms 7752.812375` 与 `✔ WR-01 负向 …` 那条 `✔`，依据是 `06-SUMMARY.md:135-190` 的 `/tmp/p6-full.log` 摘录（采集时 HEAD `34d1a77`）。本趟未重跑全量——它会跑一次真实构建并写 `.build-cache/`，越出本计划的只读边界。
- **重装动作本身**（SC4 的前半）：`dsh plugin --profile gsdtest add --force "file:$PWD"` 的 exit `0` 与「先构建后重装」的时序（快照 `VERSION` mtime 落在构建窗口内），依据 `06-SUMMARY.md:252-269`。本趟核的是重装的**结果态**（三连亲见），不是那条安装命令的 stdout。
- **④ 窗口内缓存的移走/归位**：双哈希归位不变、`/tmp/p6-cache-backup.tgz` 不存在，依据 `06-SUMMARY.md:107-119`；本趟另行亲测缓存现在在位且双哈希 == canonical（等价于归位的终点态成立）。
- **`06-AUDIT.md` 的 22 条事实**：本趟没有逐条重跑（A13 的 registry 读取本趟已独立重跑一次并一致），其余作为事实册输入使用；凡引用其值的地方都尽量在同一处给出可复核的文件锚点。

### ③ 身份同一性（D-03 的独立性披露）

**`self-verified` — D-03 independence not achieved（在「判定计划的执行者 ↔ 判定者」这条轴上）。** 本文件由执行 `06-04-PLAN.md` 的同一个 agent 在同一会话内写出：既执行这份判定计划、又落这份判定，二者不是互不知情的两个 agent。按计划门 3c 的要求，这里如实选择 `self-verified` 而不是 `fresh context`。

- **D-03 真正要防的那条轴是成立的：** 判定所依据的事实的产出者不是本 agent——`06-AUDIT.md` 出自波 1 的只读审计，`06-SUMMARY.md` 出自波 2/3 的两次构建、全量套件与重装，本 agent 未参与其中任何一次执行，也没有读过它们的执行叙述（`06-01/02/03-PLAN.md` 的任务正文）。唯一读过的是本计划的 `06-04-PLAN.md`（它的 `<read_first>` 就是输入清单）与为核对 `Threat Ref` 真实性而 `grep` 过的三份计划 `<threat_model>` 行——后者属执行侧材料的极小切片，在此声明。
- **据此的降级：** 见 ② 的五类——它们判在「记录」而不是「亲见」上。反之，`BASE-01-f/g`、`BASE-02-a/b/c/d`、SC2、SC4 与本文件所有 `file:line` 锚点均为亲见，未作降级。
- **本文件的能力边界：** 不覆盖 3091 验证实例内存中的运行期状态（该进程在重装前已启动；`06-SUMMARY.md:294-296` 已声明运行期结论归 Phase 9，本趟同样没有起停它）；不覆盖 registry 传播窗口与 CI 实跑（`.github/workflows/compat-matrix.yml` 的 4 格矩阵在本机不可跑）；不覆盖 `uat-harness` 的 7 条 live 行为（缺凭据）。

---

_Verified: 2026-11-27T16:46:54Z_
_Verifier: DeepSeek Harness (gsd-executor / 06-04，self-verified)_
_Score: 6/6 · behavior_unverified: 0 · overrides_applied: 0 · residuals: 8（4 条承保 + 3 条记录面 + 1 条 backlog 指引）_