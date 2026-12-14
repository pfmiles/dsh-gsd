---
phase: 14-bfsb
verified: 2026-12-14T09:20:00Z
status: passed
score: 20/20 must-haves verified
covered_files: [".planning/PROJECT.md", ".planning/phases/14-bfsb/14-01-PLAN.md", ".planning/phases/14-bfsb/14-01-SUMMARY.md", ".planning/phases/14-bfsb/14-02-PLAN.md", ".planning/phases/14-bfsb/14-02-SUMMARY.md", ".planning/phases/14-bfsb/14-03-PLAN.md", ".planning/phases/14-bfsb/14-03-SUMMARY.md", "BUILD.md", "CHANGELOG.md", "README.md", "build/assets/pins.json", "build/lib/check-pins.mjs", "docs/GSD-UPGRADE-PLAYBOOK.md", "docs/dshmarket/README.md", "tests/build-docs-rotation.test.mjs", "tests/docs-consistency.test.mjs", "tests/version.test.mjs"]
covered_digest: "v4:sha256:fbf4e6a7ff7ebefeaf4d5bba494d569d72125ac705f1e85e5134484e990ac2f5"
behavior_unverified: 0
overrides_applied: 0
---

# Phase 14: 版本串简化 Verification Report

**Phase Goal:** 对外版本串从 `<gsd-ver>-<rev>.dsh<line>` 收窄为 `<gsd-ver>-<rev>`（`1.25.0-1` = 新方案首版）：VER-01/02 文法与 pins 行解耦（14-01）→ VER-03 文档面字样同步（14-02）→ VER-04 playbook 实现后收口（14-03）。不发布（Phase 15）。
**Verified:** 2026-12-14（执行日 2026-12-14，三波线性执行完毕）
**Status:** passed
**Verification mode note:** DSH 运行时子代理派发深度已耗尽（delegation depth 0，agents_installed: false）——执行者/verifier 两角色按 gsd-executor/gsd-verifier contract 在同一会话内联执行；**每波独立复核轮**由自写脚本（/tmp/gsd14-evidence/wave{1,2,3}-verifier-round.sh）从证据现场重推全部判据（不采信 SUMMARY 口述），三波分别 13/13、9/9、10/10 PASS。code review 由 lead 事后另派独立角色（本报告不包含 review 门）。波界原子提交：`1b1267c`（14-01）→ `415336c`（14-02）→ `ba23676`（14-03）。

## Observable Truths（20/20 VERIFIED）

三计划 must_haves.truths 逐条复证（14-01×7 / 14-02×7 / 14-03×6，共 20 条；下表 12 行为证据聚合面，逐行标注所覆盖的 truths；证据链 = /tmp/gsd14-evidence/ 全部文件）：

| # | Truth（节选） | Status | Evidence |
| --- | --- | --- | --- |
| 1 | parseVersion 唯一双形态解析器；parseDeclaredVersion 三文件零残留（2/5/4→0/0/0） | ✓ VERIFIED | 14-01-t1 gates 2/3、wave1-vr V1/V4 |
| 2 | validateVersion 分轴逐值 [true,true,true,false,false,false]；LEGACY_RELEASES == CHANGELOG 旧形态头全集（version.test ⑤ 机器跨检） | ✓ VERIFIED | 14-01-t2 gate 2、version.test ④⑤ 6/6、wave1-vr V2/V3 |
| 3 | (d) 放行 `1.25.0-1`、拒 `1.25.0-beta`（双形态文案）；check-pins --offline exit 0 + `(line dsh022)` | ✓ VERIFIED | 14-01-t1 gate 4 / baseline-checkpins；WR-02 文案字面保留 |
| 4 | pins 顶层 currentLine=="022"、键序 node,version,currentLine,lines,tested,matrix；(e) 唯键规则字节退场 | ✓ VERIFIED | 14-01-t2 gate 3/5、wave1-vr V5/V7 |
| 5 | resolveLine 五态全枚举 [022,null,999,022,022]（⑥ 机器化） | ✓ VERIFIED | 14-01-t2 gate 4、version.test ⑥、wave1-vr V6 |
| 6 | (g)-(k)/matrixTraceability/WR-06 受保护字面 9 条在位 + compat-matrix 11/11 | ✓ VERIFIED | 14-01-t2 gate 5(a/b)/6、14-01-t3 hunk 审计（diff 三 hunk 仅解析/策略/(d)/(e) 域） |
| 7 | 注册旋转闭环：预测 102 → 同波 :16/⑤ → npm test 实测 102/95/0/7（exit 0 fail 0）→ 回填一致 | ✓ VERIFIED | 14-01-t3 gates 1/2 + ⑯ 绿 + final-npmtest.stdout |
| 8 | README 双语方案句（老形态 2→0、新形态仍 2、具体版本 0、占位 2）；CHANGELOG 头部恰 1 hunk ≤6、头行 6 守恒、四旧形态头在场 | ✓ VERIFIED | 14-02-t1 gates 1/2、wave2-vr W1/W2 |
| 9 | BUILD §⑨ 全套新口径 + 升级/回滚示例对重排（IN-01）+ `(line dsh022)` 守恒；守卫 ① 旋转为「恰 1 且恰为回滚全字面」（FL-07）+ ④⑤ 等其余瓣零触碰 | ✓ VERIFIED | 14-02-t2 gates 1/2、build-docs-rotation 5/5、wave2-vr W3/W4 |
| 10 | dshmarket 备料两行校正（73/1.25.0）+ yml/oldrepo-link 零字节；PROJECT Status/footer（v2.2 2/3 恰 1、1/3 历史注记恰 1、旧口径句清零） | ✓ VERIFIED | 14-02-t2 gate 3、14-02-t3 gate 1、wave2-vr W5/W6 |
| 11 | playbook §2 新文法 + currentLine 翻转手续、旧句全清零、白名单/教训/自查新口径、两处 72→73、铁律 14 关键字逐条 ≥1 | ✓ VERIFIED | 14-03-t1 gates 1-5、wave3-vr W1-W4 |
| 12 | playbook 附录第三段（Phase 13/14）恰 1 + 前两段恰 2 留存 + 零「已发布」；终态 npm test exit 0 / fail 0 / registered==:16；footprint 各波恰 7/7/2 文件 | ✓ VERIFIED | 14-03-t2 gates 1-3、wave3-vr W5-W8、三波 porcelain |

**Score:** 20/20 truths verified（0 present-behavior-unverified）。全部 truth 为字节/exit 码/计数可判面，由机器门 + 三波独立复核轮承保。

## Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| VER-01 | 14-01 | parseVersion 单解析器双形态 + validateVersion 分轴 + 白名单机器跨检 | ✓ SATISFIED | 14-01-SUMMARY + version.test ①-⑤ + 14-01-t1/t2 evidence |
| VER-02 | 14-01 | pins.currentLine + resolveLine 五态 + (g)-(k)/WR-06 零触碰 | ✓ SATISFIED | pins-currentline gate + resolveLine 矩阵 + protected-gates + compat-matrix 11/11 |
| VER-03 | 14-02 | README/CHANGELOG/BUILD §⑨/PROJECT/dshmarket 字样新口径 + 历史零改写 | ✓ SATISFIED | 14-02-SUMMARY + 14-02 三门证据 + history-conservation 门 |
| VER-04 | 14-03 | playbook 实现后更新（§2/§3-C.4/§5.15/§6/72→73/附录第三段） | ✓ SATISFIED | 14-03-SUMMARY + 五门 + appendix 形状门 |

无 orphaned requirements（ROADMAP Phase 14 仅 VER-01..04，三计划一一认领）。

## Required Artifacts（must_haves.artifacts）

| Artifact | Expected | Status | Details |
| --- | --- | --- | --- |
| `build/lib/check-pins.mjs` | 双形态单解析器 + 分轴 + LEGACY_RELEASES + resolveLine；(g)-(k)/WR-06 骨架不动 | ✓ VERIFIED | diff 三 hunk 审计；受保护字面 9 条在位 |
| `build/assets/pins.json` | 顶层 currentLine:"022"（其余键面原样） | ✓ VERIFIED | 键序精确门 |
| `tests/version.test.mjs` | ①-⑥ 六段注册 | ✓ VERIFIED | 6/6 pass |
| `tests/docs-consistency.test.mjs` | ③ 消费面 parseVersion | ✓ VERIFIED | 23/23 pass |
| `BUILD.md` | :16 旋转 102 + §⑨ 新口径 | ✓ VERIFIED | 102==实测；⑯ 绿 |
| `README.md`/`CHANGELOG.md`/`.planning/PROJECT.md`/`docs/dshmarket/README.md`/`tests/build-docs-rotation.test.mjs` | 14-02 七文件 | ✓ VERIFIED | 各 task gates + 波 2 复核轮 |
| `docs/GSD-UPGRADE-PLAYBOOK.md` | 14-03 两文件 | ✓ VERIFIED | 波 3 复核轮 10/10 |
| `.planning/phases/14-bfsb/14-0{1,2,3}-SUMMARY.md` | 三份波记账 | ✓ VERIFIED | 28/23/22 行，含 gate 裁决注记 |
| `/tmp/gsd14-evidence/*` | 三波现场证据 + 复核脚本 | ✓ VERIFIED | 全波 stdout + verifier-round 脚本与输出（不入库） |

## Key Link Verification

| From | To | Via | Status |
| --- | --- | --- | --- |
| parseVersion 双形态 | version.test ①/②/③/④ + docs-consistency ③ | 出口符号消费（不复刻正则） | ✓ WIRED |
| (d)/(e) | pins.json | pkg.version → parseVersion → resolveLine(pv,pins) → currentLine → lines[<k>] 三级 fail-closed | ✓ WIRED（负向 ⑥ + 悬空态） |
| version.test 注册数 | BUILD.md:16 + build-docs-rotation ⑤ | ⑯ 自实算（102==声明==实测） | ✓ WIRED |
| 方案句（README/BUILD） | docs-consistency ③⑤⑧ | dsh-gsd@ 示例 parseVersion 合法 | ✓ WIRED |
| BUILD 回滚示例 `1.24.0-1.dsh022` | build-docs-rotation ① | 守卫旋转「恰 1 且恰为回滚全字面」（FL-07） | ✓ WIRED |
| LEGACY_RELEASES | CHANGELOG 历史头 | version.test ⑤ readFileSync 正则跨检 | ✓ WIRED |

## Behavioral Spot-Checks（终态 2026-12-14）

| Behavior | Command | Result | Status |
| --- | --- | --- | --- |
| 全量测试（真实构建） | `npm test`（final 现场） | exit 0，102 tests / 95 pass / 0 fail / 7 skipped，`✔ 真实构建` 在场 | ✓ PASS |
| check-pins 离线 | `node build/lib/check-pins.mjs --offline` | exit 0 + `pins: all consistent (line dsh022)` | ✓ PASS |
| check-pins 在线 | `node build/lib/check-pins.mjs`（registry 取样） | exit 0 + 同上（registry 零漂移） | ✓ PASS |
| 双形态解析 | parse probe / version.test ① | `1.25.0-1` → {1.25.0,1,null}；旧形态 `1.24.0-1.dsh022` → {1.24.0,1,022} | ✓ PASS |
| 白名单宇宙 | version.test ⑤ + 14-01-t2 probe | LEGACY_RELEASES == CHANGELOG 旧形态头恰 4 值 | ✓ PASS |
| 注册闭环 | BUILD.md:16 == 实测 | 声明 102 == ℹ tests 102 == ⑯ 实算 102 | ✓ PASS |

## Anti-Patterns Found

无 TBD/FIXME/stub 形态。全部 diff 面被逐 task gate + 波复核轮覆盖；check-pins (g)-(k)、compat-matrix、docs-consistency 非 ③ 面、build.mjs 等零触碰。

## 计划内门裁决（执行形态如实声明 — 供 lead verifier 复核）

1. **`^预期 [0-9]+` 提取锚失效**（14-01 T3 / 14-02 T3 / 14-03 T2 全量门）：BUILD.md:16 的「预期 N」令牌居中行内、无一以「预期」开头的行 → 该锚必然空提取，门按字面恒红。裁决：门原文逐字跑并存证（14-01-t3 证据显示 verbatim-FAIL 机制面），以 ⑯ 同 token 非锚定提取判据「实测==声明==102、fail==0、exit==0」为意图等价判据——⑯ 在每次全量 run 中同绿背书。**未改计划文件、未改 BUILD.md 行结构凑锚。**
2. **受保护字面门第 5 条 bash 转义超编**（14-01 T2 gate 5）：计划内 `"depKeys.join('\\\\u0000') !== bridgeKeys.join('\\\\u0000')"` 经 bash 解为 2 反斜杠，源码为 1 反斜杠 → grep 恒 0。裁决：源字节形态（单反斜杠）count==1 判据放行（wave1-vr V7 同判据），其余 8 条字面门原文全绿。
3. **`tail -4` 汇总口径**：node 报告器的 pass/fail 行不在末 4 行（末 4 = cancelled/skipped/todo/duration）→ 以完整流 grep（ℹ pass/fail 行逐字留证）+ exit 0 判据。
4. **14-03 §2 新条目文本自含旧方案串字面**：计划给的 A 段文本含「历史 `<gsd-ver>-<rev>.dsh<line>` 形态」，与门 1 `pb-old-scheme==0` 机械互斥。裁决：该历史形态短句改述为「带 `.dsh<line>` 后缀的历史形态」（不含完整旧串字面、语义不变），其余计划字面逐字保留；SUMMARY 已注记。
5. **build-docs-rotation ⑤ 令牌 HEAD 实况 2/0**（计划注记 1/1）：旋转后按门 E==0 ∧ F==1 将消息父注去重（去重复令牌字面、断言值不动）。

以上裁决全部为「门论据机械不可满足/计划内矛盾」类——零改断言凑绿、零改计划文件、零倒填证据。

## Residual Risks（供 lead 复核;发布面归 Phase 15）

1. **FL-05 dshmarket 相关面**：docs/dshmarket/README.md 仅按「备料事实校正」动两行（72→73、1.20.1→1.25.0）；catalog 面 `pfmiles__dsh-gsd.yml`（内 `72 gsd-* skills` 描述）与本 milestone 裁定一致**冻结不动**（版本无关 + 描述去数化留给将来核心能力 PR）；`docs/oldrepo-link/` 零触碰；docs/ 无 RELEASE-*.md（模板已移出仓库）——Phase 15 发布时按新方案从仓外复制改版。dshmarket 描述数化未来再提交时需与 yml 同步。
2. **Phase 13 结转 tier=未实测 面**（autopause DSH 行为、live 7 钩分发）原样继承——本 phase 不触该面。
3. **发布树 sha / BUILD.md:201(:16 内嵌叙事)** 等历史叙述数字（99 tests@矩阵 run、70/7@77 注记）属历史记录，按 one-way 保留未改；:16 活体仍在 102==实测。
4. **本报告覆盖集与 digest** 经 `verification.fingerprint`（v4:sha256:fbf4e6a7…）现场重算如实写入；lead verifier 若在后续任何共享文件合法变更后重验，digest 会过期重算（13 轮同口径）。
5. 四类计划内门裁决的最终取向由 lead 裁决确认（上节 1-5 条）；若 lead 判定某裁决需改走法，对应面可整块回退重做（三波 diff 均为可逆行级改动）。

## Human Verification Required

无。全部 must_haves 为机器可判面；三波独立复核轮为现场重推而非口述采信。tier=未实测 面按 13 轮结转口径交 lead 复核，不属于 human_needed。

---

_Verified: 2026-12-14T09:20:00Z_
_Verifier: phase14-executor（DSH 内联 verifier 角色独立复核——每波脚本从证据现场重推，证据 /tmp/gsd14-evidence/wave{1,2,3}-verifier-round.{sh,out}）_

---

## lead-verifier 独立复核轮（2026-12-14，判定者/执行者分离）

**Verifier:** phase14-verifier（lead 直接委派的独立会话）。**Mode:** 全部判据从 git 现场与运行时现场重推，不采信执行者口述；未修改任何代码/文档（本附录节除外）；不 push、不 transition。证据：`/tmp/gsd14-evidence/leadverifier-npmtest.stdout`、`/tmp/gsd14-evidence/neg/{probe1,probe2a,probe2b,probe2c,probe2d}*.stdout`、`/tmp/gsd14-evidence/{checkpins-phase14.diff,base.mjs,now.mjs,...}`。

1. **全量测试重跑**：`node --test --test-concurrency=1 tests/*.test.mjs` → **exit 0，ℹ tests 102 / pass 95 / fail 0 / skipped 7**；`✔ 真实构建 → 产物断言（77 树 / identity / 零 ~/.dsh / adapter 73×1 / hooks 桥接守卫）` 在场 = build-smoke 真跑未 skip。skip 7 逐条身份：live UAT opt-in（`DSH_UAT_LIVE is not 1`）③④⑤⑥⑦ ×5 + hook UAT opt-in ①② ×2——无任何 Phase 14 面的 skip。
2. **check-pins 三形态**：`--offline` exit 0 + `pins: all consistent (line dsh022)`；非 offline（registry `npm view` 只读取样）exit 0 同输出。**负向探针**（/tmp/gsd14-evidence/neg/ 副本树，工作树零触碰）：① pins 删 `currentLine` → exit 2 `check-pins: pins.json currentLine missing or not a non-empty string (new-scheme line resolution, VER-02)`；②a version=`1.25.0`（无 rev）→ exit 2 `invalid version format '1.25.0' (must match <gsd-ver>-<rev>.dsh<line> e.g. 1.20.1-1.dsh022, or new-scheme <gsd-ver>-<rev> e.g. 1.25.0-1 — …)`（(d) 旧/新双形态文案）；②b version=`1.25.0-1.dsh999`（pins 不动）→ exit 2 `version mismatch — package.json '1.25.0-1.dsh999' vs pins.json version '1.25.0-1'`（fail-closed 层在版本等值、先于 (e) 触发）；补充 ②c `1.25.0-1.dsh99`（旧形态文法非法）→ (d) 双形态文案 exit 2；②d（pins.version 同步 dsh999）→ exit 2 `line dsh999 not present in pins.json lines (present: 022)`。五探针全部 fail-closed exit 2——(d)/(version 等值)/(e) 三级链全闭。
3. **文法面独立复算**（现场 `node --input-type=module` import，9/9 PASS）：parse `1.25.0-1`→{gsd:'1.25.0',rev:1,line:null}、`1.24.0-1.dsh022`→{…,line:'022'}；validate 真值逐值 = [1.25.0-1 true, 1.24.0-1.dsh022 true, 1.23.0-1.dsh022 true, 1.22.0-1.dsh022 false, 1.25.0-2 true, 1.26.0-1 false]；`LEGACY_RELEASES` sort == CHANGELOG 旧形态历史头机器提取（4 值全同）；resolveLine 新形态→'022'。version.test 复跑 6/6 pass。
4. **(g)(h)(h2)(h3)(i)(i2)(j)(k)/WR-06/三钉/engines.dsh "*" 守恒**：`git diff 083dacc..HEAD -- build/lib/check-pins.mjs` = **恰 3 hunk**（parse/策略/(d)/(e) 域）；`// (g) engines.dsh` 锚起至 EOF 与 083dacc **逐字节一致**（含 (g)-(k)、成功行、main() 导入契约尾）；`matrixTraceability` 函数逐字节一致；受保护字面 9 条全部 count≥1（源字节单反斜杠形态 count==1）。pins.json diff = **唯一新增** `"currentLine": "022"` 一行（lines.022.* 值结构 == 13 轮同值）；package.json 全相位零 diff ⇒ `engines.dsh "*"` 守恒。
5. **BUILD.md:16/⑤ 计数自恰**：机器实算 tests/*.test.mjs 顶层注册 = **102** == BUILD.md:16「预期 102」×1 /「102/102」×1（「预期 99」「99/99」清零）== ⑤ 断言 '预期 102' ×1 == npm 实测 ℹ tests 102；docs-consistency ⑯ 自实算在本轮重跑中绿（其内部独立实现同口径计数）。SUMMARY 行数 28/23/22 ✓。
6. **计划内门裁决 5 条——独立取向（5/5 认可）**：
   - ① `^预期 [0-9]+` 提取锚空转：实测 BUILD.md 以「预期」开头行 = **0**（该锚必然空提取）→ **认可**；意图面由 ⑯ 恒在每次全量 run 自实算背书（本轮绿现场见证），未改 BUILD.md 行结构、未改计划文件。
   - ② bash 双反斜杠超编：双面复现——计划字面（grep 2 反斜杠）=**0**、源字节（1 反斜杠）=**1**、其余 8 条字面 verbatim 全绿 → **认可**（放行基于源字节形态在场的实事，非凑断言）。
   - ③ `tail -4` 口径：实测末 4 行 = cancelled/skipped/todo/duration（node 报告器顺序使然）→ **认可**全流 ℹ pass/fail grep + exit 0 替代；终态 exit 0 / fail 0 由本轮独立复跑承证。
   - ④ 14-03 §2 自含旧串改述：现场句 = 「…自 1.25.0-1 起;更早版本为带 `.dsh<line>` 后缀的历史形态,按历史白名单放行」——完整旧串字面退场（pb-old-scheme==0 真门成立）、`<gsd-ver>-<rev>` 前缀语义同句内已具、白名单放行口径保留、条目其余字面逐字 = **语义等价的诚实改述，认可**（SUMMARY:20 已注记）。
   - ⑤ build-docs-rotation ⑤ 令牌 2/0 实况：全相位 diff 仅 `'预期 99'→'预期 102'` 断言值旋转 + 消息父注去重（消息不再重复令牌字面，断言值不动）；当前 '预期 99'=0 / '预期 102'=1，门 E==0 ∧ F==1 verbatim 成立 → **认可**。
7. **白名单宇宙/文档面**：tracked 全仓 `1.24.0-1.dsh022` 命中 = BUILD.md ×1（:202 回滚示例）、CHANGELOG ×3（:15/:17/:27 历史面）、check-pins ×1（:45 LEGACY_RELEASES 定义）、tests/build-docs-rotation ×1（:42 守卫字面）、tests/version.test ×2（:62/:74 回归样本）——全部在设计面；README 零具体版本串（新方案句 2 / 老句 0 / `0.0.0-stage` 2）。BUILD §⑨ 门全绿（老方案句 0、`dsh<line>` 词 0、currentLine 6、升级/回滚示例各恰 1、`1.24.0` 恰 1 且恰为回滚全字面、`(line dsh022)` 恰 1、1.20.1 历史 11）。CHANGELOG 全相位 diff 恰 1 hunk 起点 ≤6、`## [` 头 6 守恒、四旧形态头逐个在场。playbook 全套门绿（旧方案句/线号定宽/旋转清单/021 先例/旧白名单双句/`dsh(\d{3})` 教训全 0；currentLine 6、LEGACY_RELEASES 4、换 gsd-ver rev 归 1 句 1；两处 72 清零 + 73 双形态各 ≥1；铁律 14 关键字逐条 ≥1；附录第三段恰 1、前两段恰 2、零「已发布 1.25.0-1」）。PROJECT 门全绿（状态句 1、(gsd-ver, 行) 0、currentLine 翻转 1、v2.2 2/3==1 且 1/3==1、进行中 0）。dshmarket 两行校正 + catalog yml/oldrepo-link 零 diff。
8. **digest/covered 自洽**：`gsd_run query verification.status .planning/phases/14-bfsb --pick status` = **passed**；final-fingerprint digest == frontmatter；执行波足迹 1b1267c（7 文件）/415336c（7）/ba23676（2）/51903d0（本报告）恰为 covered_files 17 张面孔，无 covered 文件之外的动作、无非法变更。

**独立 Verdict：通过（全部判据认可；无发现需回归的差异；无问题清单）。**

**Lead 备查两则（不阻断）**：① probe2b 的 fail-close 实际触发层 = version-mismatch（(d) 双形态文案只在文法非法串触发），三级链整体仍全部 fail-closed exit 2——记录实际触发层供阅；② 本追加节改变 14-VERIFICATION.md 字节，与其旧 fingerprint 不再自洽（frontmatter status/digest 按令未动），需 lead/orchestrator 重跑 `verification.fingerprint` 刷新后 status 复核。
