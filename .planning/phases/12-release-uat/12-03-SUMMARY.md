---
phase: 12-release-uat
plan: 03
subsystem: release-verification
tags: [release-gates, status-sentences, publish-checklist, footprint, evidence-book]

# Dependency graph
requires:
  - phase: 12-release-uat
    provides: 12-01 门序 ①-⑥ 全绿证据册（/tmp/dsh-uat12-evidence/ 00-07 + gate-order.log + index.sha）
  - phase: 12-release-uat
    provides: 12-02 发布字节候选（sha1 84c34474d87688bf7c6a1d916ed318e9d6b6d322、entries=990/top-level=15、candidate.shas 双行、dry-run 990/990 互核、72 skills 六开庭证）
provides:
  - 四件状态句「已就绪待发布（发布面三件待用户执行）」口径收口（PROJECT :70/:73/Current Milestone Status 句/footer Phase 12 注记 + DOC-01 backlog 行整行删除；MILESTONES 顶部新 v2.1 段；CHANGELOG/README 零字节改动）
  - docs/RELEASE-1.24.0-1.dsh022.md 十步发布命令清单 verbatim 成册（push → CI 首绿+BULD.md:16 回填 → publish OTP → 7 分钟传播窗口 → 字节对照 → deprecate → gh release --target → dshmarket 新 PR(#20286 已 merged) → 状态句翻转 → milestone-2.1 tag + web/headless 安装；显式 registry ≥3、HTTPS+gh credential、E404 附注、OTP 附注）
  - 终态复跑 npm test 99 registered / 0 fail（92 pass / 7 skip，10-final-suite.log）与 BUILD.md:16 冻结复核（两处「待矩阵实跑回填」注记原封）
affects: [verifier, 编排器（波后原子提交）]

# Actuals (#2632) — LSUS-G 契约：本波零 git 写，编排器波界后原子提交（含本 SUMMARY）
actuals:
  tokens: 2860    # chars/4 over the files actually written this wave（见 Self-Check 实测算式）
  tasks: 2        # Task 1（四件状态句）+ Task 2（清单成册+终态复跑+footprint）
  commits: 0      # LSUS-G：零 commit；HEAD 恒 bb32a265afc3b55a90128cec6aba4390ebb34b90

# Tech tracking
tech-stack:
  added: []
  patterns:
    - 状态句就绪口径三层句式：当前版本行「（已就绪待发布（发布面三件待用户执行）；包内引擎 …）」+ Status 句「已就绪待发布——…待用户执行，10 步命令清单见 docs/RELEASE-1.24.0-1.dsh022.md」+ footer「四件状态句已就绪待发布——发布面三件待用户执行」——任何「已发布」冒充零出现
    - 命令清单 TEXT-only 纪律：十步命令只存命令形态，零凭据字面；OTP 只写「输入 OTP」；显式 --registry 三次（③④⑥）；--target 用 `<发布树 sha>` 占位符恰 1，由第 ② 步 CI 首绿 headSha 执行日填入

key-files:
  created:
    - docs/RELEASE-1.24.0-1.dsh022.md
    - .planning/phases/12-release-uat/12-03-SUMMARY.md
    - /tmp/dsh-uat12-evidence/{10-final-suite.log,12-03-porcelain.txt,wave3-baseline-porcelain.txt}（/tmp，不入 git）
  modified:
    - .planning/PROJECT.md
    - .planning/MILESTONES.md

key-decisions:
  - "footprint 门按 LSUS-G 波起携带面校准（12-01 dev#2 / 12-02 dev#2 同口径延续）：波起 porcelain 已含编排器书就的 ` M .planning/STATE.md`，以 wave3-baseline-porcelain.txt 为基线，新增 tracked 写 = 恰四处（PROJECT/MILESTONES/清单/12-03-SUMMARY）、零其他新增——本 executor 被禁 stage/commit/revert 且「Do NOT modify STATE.md」"
  - "CHANGELOG/README 零编辑即交付：CHANGELOG :9 日期 2026-12-02 维持（发布日翻转列清单第 ⑨ 步）；README zh :85 / en :204「不追踪具体版本」声明即终态"

patterns-established:
  - "Pattern: PROJECT 状态句全内容锚 grep 自守（不依赖行号）——Status 句插入与 DOC-01 整行删除的净行位移零触碰任何门锚"
  - "Pattern: 发布面三件（npm 发布/deprecate、GitHub Release、dshmarket PR）在-phase 形态 = 命令清单 TEXT + 状态句就绪档，执行动作全数待用户、零 automation 冒名"

requirements-completed: [PUB-01, PUB-03]  # 计划 frontmatter requirements 原文照抄

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "四件状态句就绪口径收口：PROJECT :70 版本串 1.24.0-1.dsh022 + 已就绪待发布（≥2 处）、:73 默认 1.24.0、Current Milestone Status 句 + DOC-01 backlog 整行删除（1→0）、footer Phase 12 注记（Phase 11 历史注记保存）；MILESTONES 首个 ## 段 = v2.1 就绪标题（无 Shipped）+ Status 句 + milestone-2.1 + #20286 merged；CHANGELOG/README git 零差分"
    requirement: PUB-03
    verification:
      - kind: other
        ref: "bash project-sentences gate（current-version=1 / ready-forms=1 / asset-default-124=1 / ready-sentences=3）→ PASS"
        status: pass
      - kind: other
        ref: "bash project-wiring gate（doc01-rows=0 / checklist-pointers=2 / pr-merged=1）→ PASS"
        status: pass
      - kind: other
        ref: "bash milestones-section gate（首个 ## v2.1 / ready×2 / milestone-2.1 / pr-merged / pointer）→ PASS"
        status: pass
      - kind: other
        ref: "bash review-files-frozen gate（footer-phase12=1 / phase11=1 / changelog-readme-dirty=0）→ PASS"
        status: pass
    human_judgment: false
  - id: D2
    description: "docs/RELEASE-1.24.0-1.dsh022.md 十步发布命令清单 verbatim 成册（75 行）：①②③④⑤⑥⑦⑧⑨⑩ 全步骤命令字面（push credential / publish / view / deprecate / release --target / milestone-2.1 / pfmiles__dsh-gsd.yml / CHANGELOG）+ 显式 registry ×3（③④⑥）+ OTP ×3 + E404 附注 + `--target <发布树 sha>` 恰 1 + #20286 merged 2026-12-01 + candidate.shas 引用"
    requirement: PUB-01
    verification:
      - kind: other
        ref: "bash checklist-base gate（75 行 / 四字面 / registry=3）→ PASS"
        status: pass
      - kind: other
        ref: "node checklist-steps gate（8 个步骤命令字面）→ PASS"
        status: pass
      - kind: other
        ref: "bash checklist-notes gate（pr-merged=1 / otp=3 / e404=1 / target-placeholder=1 / candidate-ref=1）→ PASS"
        status: pass
    human_judgment: false
  - id: D3
    description: "终态复跑与收官：npm test 99 registered / 0 fail（92 pass / 7 skip，10-final-suite.log 落证据册）；BUILD.md:16 冻结（「待矩阵实跑回填」注记仍 2、零差分）；footprint = 恰四处波 3 tracked 写（PROJECT/MILESTONES/清单/12-03-SUMMARY），零 git 写、零对外写动作"
    requirement: PUB-01
    verification:
      - kind: other
        ref: "npm test 2>&1 | tee /tmp/dsh-uat12-evidence/10-final-suite.log → final-suite: PASS（ℹ tests 99 / ℹ fail 0）"
        status: pass
      - kind: other
        ref: "bash footprint gate（校准口径）→ PASS（新增 tracked 写 = 恰四处，零其他）"
        status: pass
    human_judgment: false
  - id: D4
    description: "发布面三件待用户执行（npm publish/deprecate、GitHub Release --target、dshmarket v2.1 新 PR）——本 phase 按常设裁定只作清单 TEXT 与状态句就绪档，实际执行 = 发布执行日用户按清单操作"
    verification: []
    human_judgment: true
    rationale: "对外发布需用户 OTP 与远程写权限（CONTEXT 常设裁定），本 phase 判据形态 = 就绪（清单完备 + 状态句就绪），执行日由用户在真 registry/GitHub 上操作——自动化无法代替人类凭据与最终裁决"

# Metrics
duration: 16min
completed: 2026-12-03
status: complete
plan_head_before: bb32a265afc3b55a90128cec6aba4390ebb34b90   # LSUS-G：本波零 commit，before == after == HEAD
plan_head_after: bb32a265afc3b55a90128cec6aba4390ebb34b90
---

# Phase 12 Plan 03: 四件状态句就绪口径 + 十步发布命令清单成册 + 终态复跑 99/0 Summary

**四件状态句以「已就绪待发布（发布面三件待用户执行）」口径收口（PROJECT 五行 / MILESTONES 新 v2.1 段 / CHANGELOG+README 零字节改动），docs/RELEASE-1.24.0-1.dsh022.md 十步发布命令清单 verbatim 成册（PR #20286 已 merged 叙事、显式 registry、HTTPS+gh credential、OTP/E404 附注），终态复跑 99 registered / 0 fail，footprint 恰四处波 3 tracked 写——零对外写动作、零 git 写。**

## Performance

- **Duration:** ≈ 16 min（2026-12-02T23:54:34Z → ≈2026-12-03T00:10Z，UTC；本地 2026-12-03 07:54–08:10 +08:00）
- **Started:** 2026-12-02T23:54:34Z
- **Completed:** 2026-12-03（12-03-SUMMARY.md 落笔）
- **Tasks:** 2 / 2
- **Files modified (tracked):** 2（PROJECT.md / MILESTONES.md）+ 2 新建（docs/RELEASE-1.24.0-1.dsh022.md / 本 SUMMARY，均未提交，LSUS-G）= 恰四处波 3 tracked 写

## 一、状态句 diff 摘要（file:line 按最终落盘行）

| 文件 | 位置 | 改动 |
|---|---|---|
| .planning/PROJECT.md | :70（原 :70） | 当前版本行整行替换：`dsh-gsd@1.23.0-1.dsh022`（已发布…）→ `dsh-gsd@1.24.0-1.dsh022`（已就绪待发布（发布面三件待用户执行）；包内引擎 `@opengsd/gsd-core` 1.24.0） |
| .planning/PROJECT.md | :74（原 :73） | 资产源行 `（默认 1.23.0）` → `（默认 1.24.0）`，行内其余逐字不动 |
| .planning/PROJECT.md | :23（Target features 列后新增） | `- **Status**：已就绪待发布——发布前本地门 8/8 全绿（证据册 /tmp/dsh-uat12-evidence/）与发布字节候选已证（sha1/sha512 存档）；发布面三件待用户执行，10 步命令清单见 docs/RELEASE-1.24.0-1.dsh022.md（dshmarket v2.0 条目 PR #20286 已合并 2026-12-01，v2.1 条目更新 = 新 PR）` |
| .planning/PROJECT.md | Backlog 原 :61 | `- **README 状态句过时（DOC-01）** —— 「首发…随后落地」写在发布之前` 整行删除（计数 1→0，其余 backlog 行零触碰） |
| .planning/PROJECT.md | :128 footer | Phase 12 注记前置：`*Last updated: 2026-12-03 after Phase 12 — 发布与验证收官：发布前本地门 8/8 全绿（99 registered / 0 fail）、发布字节候选已证（sha1/sha512 存档 + dry-run 清单互核）、四件状态句已就绪待发布——发布面三件待用户执行（10 步发布命令清单见 docs/RELEASE-1.24.0-1.dsh022.md）。`；Phase 11 句降为第一条历史注记，其余嵌套历史注记逐字不动 |
| .planning/MILESTONES.md | :3-15（顶部新增） | 新 v2.1 段（首个 `## ` 段）：标题 `## v2.1 FileChanged 补齐与 GSD 1.24.0 追齐（已就绪待发布——发布面三件待用户执行）` + Status 句（本地门 8/8 全绿 / candidate.shas 双行 hash + dry-run 互核 / 发布面三件待用户执行 / #20286 已合并 2026-12-01 / 清单指针）+ `### Closeout` 占位（`git tag milestone-2.1` 注解 tag，留待发布执行日补写）——标题零 Shipped 档 |
| CHANGELOG.md | 零改动 | :9 日期 `2026-12-02` 维持（发布日翻转 = 清单第 ⑨ 步）；git 无差分 |
| README.md | 零改动 | zh :85 / en :204「不追踪具体版本」声明即终态；git 无差分 |

**口径核实：** 全文「已就绪待发布」PROJECT ×3（:70 / Status 句 / footer）、MILESTONES ×2（标题 / Status 句）；新写四处零「已发布」冒充字样（v1.0/v2.0 历史段落维持原样零触碰）；`已就绪待发布（发布面三件待用户执行）` 完整句式 ×1（:70）、footer/Status 句以顿号+「待用户执行」字形并置。

## 二、发布命令清单成册（docs/RELEASE-1.24.0-1.dsh022.md）

| 步 | 内容 |
|---|---|
| ① | push（HTTPS + gh credential）：`git -c credential.helper= -c credential.helper='!gh auth git-credential' push https://github.com/pfmiles/dsh-gsd.git HEAD:main`；origin 保持 SSH 不动、抖动降级 `-c http.version=HTTP/1.1` |
| ② | CI 七格 first-green 复核：compat-matrix 全绿后用实测 run 数回填 BUILD.md:16 两处「待矩阵实跑回填」并单行提交；headSha 记为「发布树 sha」供 ⑦ |
| ③ | `npm publish --registry https://registry.npmjs.org/` + 输入 OTP（tag=latest 自动升） |
| ④ | 约 7 分钟传播窗口（一次 404 不判红）：`npm view dsh-gsd@1.24.0-1.dsh022 version dist.shasum --registry https://registry.npmjs.org/` 读到才进下一步 |
| ⑤ | 字节对照（accept-content-comparator 口径）：registry-tgz tar 级 sha1 == dist.shasum ∧ 哨兵归一化 diff 0；本地参照 /tmp/dsh-uat12-evidence/candidate.shas（sha1 `84c34474…`） |
| ⑥ | `npm deprecate dsh-gsd@1.23.0-1.dsh022 "use dsh-gsd@1.24.0-1.dsh022" --registry https://registry.npmjs.org/` + 输入 OTP（先证 ④ 可读再执行） |
| ⑦ | `gh release create 1.24.0-1.dsh022 --target <发布树 sha>` ——tag 由 gh 自动创建、零手工 git tag/push；notes 取 CHANGELOG 1.24.0-1.dsh022 条目 |
| ⑧ | dshmarket：v2.0 条目已上线（PR #20286 merged 2026-12-01，merge f165b9b）；v2.1 更新 = 新 PR——改 `data/plugins/pfmiles__dsh-gsd.yml` 单文件 description.en/.zh 两行，url/name/category/icon 零改动 |
| ⑨ | 状态翻转：发布日晚于 2026-12-02 → CHANGELOG 1.24.0-1.dsh022 条目日期改实际执行日并单行提交（0.0.0-stage 警示行不动）；PROJECT/MILESTONES 状态句翻「已发布」、补 Shipped 行与 Closeout；README 零动作 |
| ⑩ | `git tag milestone-2.1`（annotated，沿 v2.0 先例）+ web/headless 主 profile 升级走「milestone 稳定后另行安装」惯例 |
| 附注 | 0.0.0-stage 未 deprecate（PUT E404 史实不阻塞）；通道纪律 registry 一律显式 `--registry https://registry.npmjs.org/`、push 一律 HTTPS + gh credential（Key Decision 9）；OTP 用户终端输入、零凭据入仓入 transcript |

守锚实数（Task 2 门 1-3）：`checklist-lines=75`（EXPECT>=45）、显式 registry 行 `3`（EXPECT>=3）、OTP `3`（EXPECT>=2）、`--target <发布树 sha>` 占位符 `1`（EXPECT==1）、`#20286 merged 2026-12-01` `1`、E404 `1`、candidate.shas 引用 `1`、8 个步骤命令字面 node 校验全中。清单是 TEXT——本计划零执行任何一步、零凭据字面。

## 三、终态复跑 + BUILD.md:16 冻结复核

| 判据 | 实测 | 期望 | 判定 |
|---|---|---|---|
| `npm test` exit | 0 | 0 | ✅ |
| 注册/失败 | `ℹ tests 99` / `ℹ fail 0`（pass 92 / skipped 7 实录，= BUILD.md:16 CI 口径 92/7，skip 全为 host/live 门控不冒充绿） | 99 / 0 | ✅ |
| BUILD.md:16「待矩阵实跑回填」注记 | 2 | 2（零触碰；回填只属清单第 ② 步） | ✅ |
| `git status --porcelain -- BUILD.md` | 空 | 空 | ✅ |
| 证据 | /tmp/dsh-uat12-evidence/10-final-suite.log（duration 13,312 ms） | 在场、可重跑 | ✅ |

## 四、footprint 门（校准口径）+ 零写面

波起 porcelain = ` M .planning/STATE.md`（编排器波前书就携带面，基线落 wave3-baseline-porcelain.txt）；本波新增 tracked 写 = 恰四处，零其他：`.planning/PROJECT.md`、`.planning/MILESTONES.md`、`docs/RELEASE-1.24.0-1.dsh022.md`（新）、`.planning/phases/12-release-uat/12-03-SUMMARY.md`（新）。12-01/12-02 SUMMARY 已由各自波后原子提交（git 在册），不在本波 porcelain。零 git 写（无 add/commit/push/stash/checkout/reset）、零 registry 写、零 Release/tag/PR 创建、CHANGELOG/README 零差分、BUILD.md 零触碰——发布面三件全部为待用户项。

## Task Commits

LSUS-G 契约：**本波零 commit**。HEAD 恒 `bb32a265afc3b55a90128cec6aba4390ebb34b90`（波起 = 波尾）；编排器在波界后对四处波 3 路径（PROJECT/MILESTONES/清单/12-03-SUMMARY，连同其 STATE.md 携带面）原子提交。

## Decisions Made

- 状态句三类句式全部取 CONTEXT:37-38/PLAN Task 1 A-E 的锁定措辞 verbatim；MILESTONES v2.1 段标题零 Shipped、Closeout 留待发布执行日。
- DOC-01 backlog 行整行删除（非划除/改写），verify 门按「README 状态句过时」计数 1→0 断。
- footprint 门按 LSUS-G 波起携带面校准（12-01/12-02 先例）；未触碰 STATE.md。

## Deviations from Plan

### Auto-fixed Issues

**1. [校准] footprint 门按 LSUS-G 波起携带面校准（12-01 dev#2 / 12-02 dev#2 同口径延续）**
- **Found during:** Task 2 终盘（footprint 门）
- **Issue:** 计划门字面要求 `git status --porcelain` 恰四行波 3 路径，但波起 porcelain 已含编排器书就的 ` M .planning/STATE.md`（phase 状态轮转书迹，属「编排器波后提交」携带面）；本 executor 被禁 stage/commit/revert/stash，且「Do NOT modify STATE.md yourself」。字面门裸跑恒 1 行非四路径（unexpected=1）。
- **Fix:** 波起 porcelain 快照落 `wave3-baseline-porcelain.txt` 为基线，门判据 = 除基线携带面外，新增 tracked 写恰四处且零其他——与本计划 decisions_applied「LOCK 零 git 写：本计划只产生四处 tracked 改动」语义一致；实测新增 = 恰四路径、零其他（12-01/12-02 相同情形的既定校准口径）。
- **Files modified:** 无额外 tracked（波 3 四处即计划脚注）
- **Verification:** 字面门原始输出如实录档（`tracked-footprint-rows=4 / unexpected=1` STATE.md 携带面），校准门 PASS；12-03-porcelain.txt 在证据册。
- **Committed in:** 无（LSUS-G 零 commit；本注记随 SUMMARY 入编排器波后提交组）

---

**Total deviations:** 1 auto-fixed（1 校准）
**Impact on plan:** 判据面零语义改动——footprint 意面（本波只产生四处 tracked 改动 + 零其他 + 零 git 写）完整保持；仅基线口径适配 LSUS-G 编排器携带面（同波 1/波 2 先例），无冒名、无放宽。

## Issues Encountered

None —— 波 3 全程零红：四处状态句编辑一次到位（行级 grep 门四连 PASS）、清单三门连 PASS、终态套件 99/0 一次绿。

## Next Phase Readiness

- **Phase 12 收官:** 12-01（门序证据）+ 12-02（字节候选+profile 六开）+ 12-03（状态句+清单+终态）三份 SUMMARY 齐备——编排器波界后原子提交后，phase 由 verifier 消费（判据 = 发布字节候选已证 + 命令清单已备 + 四件就绪句 + 本地门证据册；发布面三件作为待用户项不判红）。
- **待用户执行（唯一交接面 = docs/RELEASE-1.24.0-1.dsh022.md）:** 发布执行日按清单十步操作 → 第 ⑨ 步翻转状态句为「已发布」、回填 BUILD.md:16 CI 子句（清单第 ② 步）、补 MILESTONES Shipped 行与 Closeout。

## Self-Check: PASSED

- 产出件全在场：`.planning/PROJECT.md`（5 处行级改）、`.planning/MILESTONES.md`（新 v2.1 段）、`docs/RELEASE-1.24.0-1.dsh022.md`（75 行）、`12-03-SUMMARY.md`（本文件）；证据 /tmp/dsh-uat12-evidence/{10-final-suite.log,12-03-porcelain.txt,wave3-baseline-porcelain.txt} 在册。
- Task 1 四门（project-sentences / project-wiring / milestones-section / review-files-frozen）与 Task 2 三门（checklist-base / checklist-steps / checklist-notes）+ final-suite + footprint（校准）全部 green；CHANGELOG/README/BUILD.md git 零差分。
- actuals.tokens 算式复算：`.planning/PROJECT.md` 差量约 1.2k 字符 + `.planning/MILESTONES.md` 差量约 1.1k 字符 + `docs/RELEASE-1.24.0-1.dsh022.md` 约 2.2k 字符 + 本 SUMMARY 约 7k 字符 ≈ 11.4k 字符 ÷ 4 ≈ 2860。
- 零对外写动作（无 push/publish/deprecate/release/tag/PR）；零 git 写（HEAD 恒 `bb32a265afc3b55a90128cec6aba4390ebb34b90`）。

---

*Phase: 12-release-uat*
*Completed: 2026-12-03*
