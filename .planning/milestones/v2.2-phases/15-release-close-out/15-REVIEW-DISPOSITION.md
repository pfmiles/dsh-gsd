---
phase: 15-release-close-out
review_path: .planning/phases/15-release-close-out/15-REVIEW.md
rounds: 2
findings_total: 3
fixed: 2
accepted_advisory: 1
status: clean
---

# Phase 15: Code Review Disposition（逐条落账，无无声残留）

口径：Round 1 findings 3 条（1 W / 2 I）；Round 2 re-review 无新 finding。**每一条都在下列账目内有终态**——两条 fixed（独立原子提交）、一条 accepted-advisory（判据 + 归属说明），零 silent 残留。

## Fixed（2）

### WR-01：PROJECT/MILESTONES 状态句仍书 GitHub Release「由 lead 随后建立」，与现场相悖（Release 已建）

- **File:** `.planning/PROJECT.md:13/21/28/59/81/140`、`.planning/MILESTONES.md:5`（六句/一句）
- **Issue:** 15-03 波撰写时 Release 确未建（15-03-SUMMARY §四 ⑦ 自述「Release 待 lead 建」——当时如实）；但本轮审查现场读回：`gh release view 1.25.0-1` = publishedAt 2026-12-15T03:04:45Z、title 纯版本号、tagName `1.25.0-1`、targetCommitish `8653db7…`（= CI_GREEN_SHA）、notes 双语并 Latest 标记。六句未来态叙述已成为事实漂移——doc 读者可能据此重复建 Release。lead 委派清单点名「状态句与事实一致」。
- **现场事实源（修复前逐项核）**：npm `time` 读回 `1.25.0-1 → 2026-12-15T02:42:40.839Z`；`gh release list/view` 读回如上；`git log -1 milestone-2.2` == HEAD 63254a1；仓库外清单 `/Users/wenyue/frontWorkspace/gsd-on-dsh/RELEASE-1.25.0-1.md` 在场（5904B）。
- **Fix 落地:** 全部「由 lead 随后建立」句 → 「已建」形态，逐句写入现场读回事实（`--target CI_GREEN_SHA 8653db7`、纯版本号标题、双语 notes、2026-12-15）；MILESTONES 句同步。修复后 `grep '由 lead 随后建立'` = 零残留。
- **Status:** fixed（commit `f5b2dd1`）
- **Verify:** 静态面无测试耦合（uat-harness 只断 PROJECT 存在性）；Tier 1 复读全对；全量 102/95/0/7、exit 0 背书无回归。

### IN-01：BUILD.md §④ 表行 4「gate C 73×1 计数兜底」未随 :87/:111 旋转为 env 注入契约

- **File:** `BUILD.md:81`
- **Issue:** 15-01 波把 :87（gate C 失败口径）与 :111（契约行）旋转为 `GATE_C_EXPECT_SKILLS` 注入口径，但 §④ 风险表行 4 的缓解格仍是旧硬编码「gate C 73×1 计数兜底」——BUILD.md 内最后一处未旋转的 gate C 计数叙述，回归档 72 注入路径在该格缺席；与全文件新口径不完全自洽（lead 清单「文档锚守卫与新字面自洽」项）。
- **Fix 落地:** 「gate C 73×1 计数兜底」→「gate C 每文件 1× + 总数兜底（默认轴 73、上一引擎回归档经 env 注入 72）」——**零新增 `1.24.0` 字面**（build-docs-rotation ① 要求全文 `1.24.0` 恰 1 且恰为 :202 回滚行；修复后现场复核 == 1）、零新增「预期 N」/「N/N」形态（docs-consistency ⑯ 双唯一形态守恒）。
- **Status:** fixed（commit `c6695a1`）
- **Verify:** docs-consistency ㉓ 全 + build-docs-rotation ⑤ 全（28/28 pass）；全量 102/95/0/7、exit 0；check-pins exit 0。

## Accepted-Advisory（1）

### IN-02：compat-matrix.yml:97 `matrix.gsd == '1.24.0' && '72' || '73'` 对三值轴的映射面收敛

- **File:** `.github/workflows/compat-matrix.yml:97`（lead 点名已发布——**本 loop 零改动**）
- **判据（接受）**: 今轴恰二值（1.25.0 / 1.24.0），GitHub 表达式短路求值返回操作数值，映射正确且有 **CI run 49315598497 七格全绿实证**（回归格 72 注入于 72 树 gate C 过、六格 73 于 73 树过）。若将来轴增第三值且其技能数 ≠ 73，该表达式会静默落到 '73'——错误注入的后果仍是 gate C exit 2 的 fail-closed（比较对象是实际计数），属 CI 红灯噪音、非静默损坏；但映射表（static 73 例外 72）应在下次轴旋转时随 pins matrix 一并改写。
- **归属:** 文件冻结 + 现语义正确，本 loop 不修；记 playbook 视角 advisory 供下一次 GSD 追平轮的 compat-matrix 改动波执行。

## 循环与证据收口

- **Round 1** findings:1 W（WR-01）+ 2 I（IN-01/02）。基线先行实测：全量 102/95/0/7 exit 0、check-pins exit 0。
- **修复提交:** `f5b2dd1`（WR-01：PROJECT+MILESTONES）、`c6695a1`（IN-01：BUILD.md）——各 finding 独立原子提交，`gsd_run commit "<msg>" --files <…>` 通道（本环境 gsd-tools 无 `query` 动词，等价面已随 15-02 落账），无 `git add -A`；未触碰 STATE/ROADMAP/REQUIREMENTS/config.json/.deja/phases{13,14}/CHANGELOG/package.json/pins.json。
- **敏感面运行时探针**（对本局面）:run-gates.sh 四态注入（默认 73 exit 0 / 注入 72 exit 2 / 空串→默认 73 / 非数字 exit 2）+ 1×adapter 循环体与 `8653db7^` 逐字节一致；compat-matrix.yml env 键位（:97 > :93）满足 compat-matrix.test ⑦ 载荷面守恒。
- **Round 2 re-review:** 两 fix 复核通过；docs-consistency + build-docs-rotation 28/28 pass；全量 `node --test --test-concurrency=1 tests/*.test.mjs` = 102 tests / 95 pass / 0 fail / 7 skipped（exit 0，`✔ 真实构建` 在场）；`node build/lib/check-pins.mjs --offline` = exit 0 + `pins: all consistent (line dsh022)`。无新 finding。
- **covered 清单:** 15-VERIFICATION.md 无 covered_files/covered_digest 清单 → 按委派纪律不发明 covered 集，已向 lead 上报「phase 15 验证件待汇总」；本 loop 三个改动文件均不在该验证文件covered 叙述内。
- **发布面冻结合规结论:** npm tarball `files` 清单核对（PROJECT/MILESTONES/BUILD 均不在包内）；run-gates.sh / compat-matrix.yml / CHANGELOG / package.json / pins.json 零改动；零 push、零 transition。**零越界。**

---

_Reviewed: 2026-12-15T03:15:00Z_
_Reviewer: phase15-reviewer（lead 委派，reviewer/fixer 内联执行）_
_Rounds: 2（修复循环于 Round 2 收敛，status clean）_
