---
phase: 17-release-close-out
plan: 03
subsystem: release
status: complete
completed: 2026-12-27
actuals: { tokens: 26000, tasks: 2, commits: 0 }
key-files:
  modified: [.planning/PROJECT.md, .planning/MILESTONES.md, docs/dshmarket/README.md, .planning/phases/17-release-close-out/17-03-SUMMARY.md]
  created: [.planning/phases/17-release-close-out/17-03-SUMMARY.md]
requirements-completed: [PUB-03]
---

# Phase 17 Plan 03: 状态翻转与归档收口 Summary

**PUBLISH_STATE= PUBLISHED → 文档状态面钉成一致：CHANGELOG 同发布日零改、PROJECT/MILESTONES 翻「已发布」、ROADMAP/STATE/REQUIREMENTS 只核零触碰、F-16 三条终态闭环（01 核 / 03 旋 / 02 照录）、milestone-2.3 tag 口径在册、§11 exit criteria 七项判定 + audit 链触发器、终态全量 102/93/0/9 复跑绿。全程 LD 0 零 git 写。**（17-01 门面 + 17-02 发布面 → 17-03 状态面，17-CONTEXT「文档状态 == 真实发布状态」红线达成，零冒充。）

## 一、CHANGELOG 日期判决（Task 1）

- 发布日（17-02-SUMMARY frontmatter `completed: 2026-12-27`，与 17-02 传播/回读实数一致）= **2026-12-27**；dated 首条目 `## [1.26.0-1] - 2026-12-27` 同值 → **零改动形态**（`git diff -- CHANGELOG.md` = 0 行）。机器面：dated-head-lines=1、head-date==publish-date==2026-12-27（awk $4 机械修正，见偏差 1）。
- **`### Fixed`：不设**——本 round 红灯修复面为空（CI 首推即绿 run 52076310795、7 格全 success；Phase 16 review R0→R1 clean 0/0/0，仅 3 条 accepted-advisory），1.26.0-1 条目仅 `### Changed` 4 bullet；`[Unreleased]` 段零 bullet 守恒、全部历史条目零触碰。
- docs-consistency 专跑 exit 0（23 tests / 23 pass / 0 fail，17-03-doc-consistency.log）。

## 二、PROJECT / MILESTONES diff 摘要（Task 2 A/B）

- PROJECT 七处：Status 句「进行中 2026-12-27（…Phase 17 发布与收尾（待））」→「**已发布 2026-12-27**（…）Phase 16 追齐 + Phase 17 发布与收尾全部完成：npm `dsh-gsd@1.26.0-1` latest + GitHub Release `1.26.0-1`」；Target features UPG/PUB 两行 → ~~划销~~ ✅ Phase 16/17 已完成；Active 区 v2.3 启动注记 → 已发布注释（归档链归编排器）；Validated 追加 `✓ **PUB-01..03 — Phase 17（v2.3）**` 行（本地门 8/8、102/93/0/9、CI_GREEN_SHA `3b1d5bb…`、三腿 1035 恒等、Release 四字段、零 deprecate/dshmarket、状态翻转）；当前版本行 → `dsh-gsd@1.26.0-1`（已发布 npm latest 2026-12-27；包内引擎 1.26.0）→ **v2.3 已发布**；资产源句 `默认 1.25.0` → `默认 1.26.0`（D-14，16 轮遗留陈旧字面机械修复）；footer 前置 2026-12-27 after Phase 17 注记（旧句降历史注记）。机器面（17-03-flip-gates.log）：version-tokens=4、published=10、phase17-done=1、old-sentence=0、asset-default-new=1/old=0 → PASS。
- MILESTONES 顶部新 v2.3 段（倒序惯例，历史段零触碰）：`## v2.3 GSD 1.26.0 追平 (Shipped: 2026-12-27)` + `**Status:** **已发布 2026-12-27**`（2 phases / 6 plans / 17 tasks、CI_GREEN_SHA 3b1d5bb、run 52076310795、npm latest=1.26.0-1、不 deprecate、dshmarket 无 PR）+ 4 条 accomplishments + `### Closeout` 占位指向里程碑归档。机器面：first-section ✓、ms-published=8、milestone-2.3 / Closeout / 不 deprecate 各在场 → PASS。

## 三、ROADMAP 只核 + playbook 核对（Task 2 C）

- ROADMAP / STATE / REQUIREMENTS porcelain 全空（readonly-faces PASS）：Phase 17 勾线与 v2.3 段「进行中」字面、REQUIREMENTS Complete 全归引擎 transition / milestone 层（audit→complete→cleanup 链），本波零写入。playbook 零差分、`<gsd-ver>-<rev>` 新文法 token 在场（VER-04 面守恒）；主 README.md 零触碰（零版本串不变式）。

## 四、F-16 三条终态闭环（Task 2 D）

- **F-16-01（BUILD.md:16 回填）**：只核闭环——`93 pass / 9 skip` + 执行日 2026-12-27 + `预期 102` + CI `95 pass / 7 skip` 俱在（17-01 已回填；f16-01-closure PASS；BUILD.md 零触碰）。
- **F-16-03（dshmarket README 引擎注记，npm publish 成功后旋转）**：`docs/dshmarket/README.md` 恰 1 行 `@opengsd/gsd-core` 1.25.0→1.26.0（diff 恰 1 删 1 增，其余字节零触碰；主 README.md 零动作——零版本串不变式）。门序 = publish 成功（17-02 PUBLISHED）后执行 ✓。
- **F-16-02（on-crash-chain 三处 1.24.0 陈旧注释/断言消息）**：**accepted-advisory 交接照录，本 round 零触碰 `tests/on-crash-chain.test.mjs`**（readonly-faces PASS 实证）。判据：机械改注释无行为面，但改断言消息串有测试语义风险 +「不得修改与本 phase 无关文件」纪律。处置移交：owner = 下一轮触碰 on-crash-chain 的 rotation/发布轮——届时把三处 1.24.0 注释/断言消息串旋转到彼时语境并按 dynamic matrix.gsd[0] 前置复跑（16-REVIEW-DISPOSITION 属 Phase 16 冻结面，本照录只入本 SUMMARY，不触碰 16 文件）。

## 五、milestone-2.3 tag 口径（verbatim 在册，编排器执）+ §11 exit criteria + audit 链触发器（Task 2 E）

**里程碑收尾口径（LD 0：执行者零 git 写，tag 本体归编排器波界收口；以下仅为命令字面与时机）：**

标注注解 tag（指向发布后翻转提交 = 最终 HEAD，annotated `-a`）：

```bash
git tag -a milestone-2.3 -m "Milestone v2.3: GSD 1.26.0 追齐"
```

推远端（HTTPS + gh credential、不得 origin SSH；HTTP/2 抖动降级 HTTP/1.1）：

```bash
git -c credential.helper= -c credential.helper='!gh auth git-credential' -c http.version=HTTP/1.1 push https://github.com/pfmiles/dsh-gsd.git refs/tags/milestone-2.3
```

远端复核走 `gh api repos/pfmiles/dsh-gsd/git/refs/tags/milestone-2.3`；**若本地/远端已有同名 tag，先人工确认再处置（不静默覆盖）**。时机 = 本波文档提交由编排器推完后（最终 HEAD push 之后 tag 指向归档树）。

**§11 exit criteria 七项判定表（现场核，证据 17-03-sec11-facts.log + 17-02 回执引用；数字全部回填自现场）：**

| # | 判据 | 判定 | 现场实数 |
|---|---|---|---|
| ① | npm latest==1.26.0-1 + tgz sha1==dist.shasum + 三腿恒等 | ✅ PASS | latest=1.26.0-1、dist.shasum=df598b13b8bb024f59dbc3ddd0c8743484c25081（17-03 现场读回）；三腿对照 leg1==leg2==leg3 1035 files / top-level 15 已由 17-02 闭环（17-02-three-legs.log） |
| ② | Release 非 draft + target==CI_GREEN_SHA | ✅ PASS | gh api /releases/tag/1.26.0-1：draft=false、prerelease=false、target_commitish=3b1d5bb2278e11eb3dd0cf54890b7b9030ef46ec、name=1.26.0-1、published_at=2026-12-27T08:00:04Z |
| ③ | 远端 tag：版本 tag + milestone 注解 tag | 版本 tag ✅ / milestone tag ⏳ | `refs/tags/1.26.0-1` 在远端（→ CI_GREEN_SHA，gh api 证明）；`milestone-2.3` 现场 404 缺席 = 预期，**由根编排器本波后执行**（口径与命令字面见上，verbatim） |
| ④ | 全量最新一轮 exit 0 + fail 0 | ✅ PASS | 17-03 终态复跑：102 registered / 93 pass / 0 fail / 9 skipped，exit 0（17-03-final-suite.log；与 17-01 基线同值） |
| ⑤ | audit passed + 归档 + ROADMAP 收缩 / REQUIREMENTS 换新 | ⏳ 触发器在册 | 归属 root/后续子代理（milestone 层 §8.4）：`/gsd-audit-milestone`（四轴：需求覆盖/跨 phase 集成/tech debt/偏差面）→ status passed → `/gsd-complete-milestone`（归档入 .planning/milestones/，REQUIREMENTS.md 换新）+ `/gsd-cleanup`（phase 目录归档入 v2.3-phases/）。ROADMAP v2.3 段「进行中」字面与 Phase 17 勾线由引擎 transition 承（本 plan 只核：readonly-faces PASS） |
| ⑥ | origin/main==本地 HEAD + 工作树干净 | ⏳ 预期值在册 | 现场：origin/main=3b1d5bb…、本地 HEAD=e3981a9…（本波文档提交尚未由根推送——波界收口纪律）；**根推送后复核点**为 origin/main==HEAD==本波最终提交。工作树 tracked 增量 = 恰本 plan 五处（footprint 门） |
| ⑦ | 零 deprecate、零 dshmarket PR | ✅ PASS | `npm view dsh-gsd@1.25.0-1 deprecated` 空（17-03 现场）；dshmarket 无 PR（版本无关裁定，17-02 记账） |

**audit → complete → cleanup 链触发器（归属 root/后续子代理，非本 plan 执行面）**：/gsd-audit-milestone（四轴）→ status passed → /gsd-complete-milestone + /gsd-cleanup；milestone-2.3 tag 由编排器按上节口径执。触发器判据：①②④⑦ 已绿、③里程碑 tag 待编排器、⑤触发器在册、⑥推送后复核。

## 六、终态复数（Task 2 F）

- 全量 `node --test --test-concurrency=1 tests/*.test.mjs` exit 0：**tests 102 / pass 93 / fail 0 / skipped 9**（17-03-final-suite.log；与 17-01 基线同值，102/93/0/9 守恒）。
- docs-consistency 专跑 exit 0（23/23）。
- registry 现场读回：version/latest=1.26.0-1、dist.shasum=df598b13…、1.25.0-1 deprecated 空。
- tracked 增量恰五处：CHANGELOG.md（零 diff 形态）/ .planning/PROJECT.md / .planning/MILESTONES.md / docs/dshmarket/README.md / 17-03-SUMMARY.md。

## 七、extinction 面断言（出场 gate 全报）+ 偏差与 Residual

出场 gate：①dated-head 恰 1 且 == 实发日 ②CHANGELOG diff R==0（同发布日零改）③docs-consistency exit 0 ④project-flip ⑤milestones-flip ⑥readonly-faces 6 文件零差 ⑦f16-01 只核 ⑧dsm 单行旋（1 删 1 增）⑨§11 现场事实 ⑩终态 102/93/0/9 + footprint 恰五处 —— 全 PASS。

**偏差 / Residual：**
1. 日期门机械修正：plan gate 字面 `cut -d' ' -f3` 取 dated 头日期实为 `-` ⇒ 改 awk $4（15-03 偏差 #3 同款；判据不变，head-date==publish-date==2026-12-27）。
2. gateway 取值面：17-02-SUMMARY 无 `publish-date:` 形态，取 frontmatter `completed:` 行（= 17-02 传播/回读实数），等效权威面。
3. dsm diff 计数门机械修正：plan gate 把 `---/+++` 元数据头并入 +/- 计数 ⇒ 剔元数据后恰 1 删 1 增（内容面零放宽，15-03 同族「gate 字面与自身注释自矛盾」）。
4. §11-② REST 键名：isDraft/isPrerelease 非 REST 真键，按真键 draft/prerelease 读回 false/false（17-02 residual #3 同源，归一化映射）。
5. 观察项（不在本 plan 版面，转报 root）：PROJECT Validated 尚无 Phase 16 `UPG-01..03` 行（16 引擎 transition 未回填该行；本 plan 只追加 PUB-01..03 行，按计划字面执行）；ROADMAP v2.3 段「进行中」字面与 Phase 17 勾线 = milestone 归档链（⑤）执行面。
6. §11-③b/⑥ 为「根编排器本波后办/复核」预期面（milestone-2.3 tag 口径与命令字面已 verbatim 在册，本执行者零 git 写）。

## 证据追加

/tmp/gsdupg-evidence/：17-03-changelog-check.log、17-03-changelog.diff、17-03-doc-consistency.log、17-03-flip-gates.log、17-03-dsm.diff、17-03-sec11-facts.log、17-03-release-readback.json、17-03-final-suite.log（sha256 见同目录 index.sha 追加）。

## Self-Check: PASSED
