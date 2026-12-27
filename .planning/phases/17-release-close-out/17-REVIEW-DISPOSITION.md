# Phase 17 — Review Disposition 台账（round N=14 review loop，§14）

收敛判据：所有 finding 全终态（fixed 或 accepted-advisory 附理由），**零 open、零无声残留**。fix-and-retry 轮次 R0→R1（2 轮 ≤ 4）；R1 复评 counts = **0 critical / 0 warning / 0 info → status: clean**。

| 轮 | Finding ID | 级别 | 状态 | 修复/处置 | 证据（修复 commit / 理由） |
| -- | -- | -- | -- | -- | -- |
| R0 | WR-01 | warning | **fixed** | PROJECT.md Validated 补 `UPG-01..03 — Phase 16（v2.3）` 行（差异清点 tier、NOTICES canonical、三档 77/315/73、全链锁步、verifier 21/21、review clean 0/0/0、全量 102/93/0/9） | `c209331`（fix(17): WR-01 …） |
| R0 | WR-02 | warning | **fixed** | PROJECT/MILESTONES「独立 verifier」完成态 → 「判定面移交 lead 另派复核（§15 分离纪律）」实地口径（无 17-VERIFICATION 落档、agent tree 无 p17-verifier） | `98b36df`（fix(17): WR-02 …） |

## 终态核对

- open: **0**　fixed: **2**（fixable 集 = {WR-01, WR-02}，已修光）　accepted-advisory: **0**（本轮冻结面核实域无需要 advisory 的项目）
- R1 复评（节奏同 16 轮复查）：两修复 diff 面守界（仅 PROJECT/MILESTONES）、冻结面零触碰；受影响测试 + 收口全量全绿（见 REVIEW-FIX.md 验证电池表）。

## 冻结面核实与移交清单（随台账一并移交）

1. **npm 已发布字节 `dsh-gsd@1.26.0-1`（常量树=3b1d5bb，dist.shasum=`df598b13b8bb024f59dbc3ddd0c8743484c25081`）**：package.json `files` 白名单不含 docs/、BUILD.md、.planning/ → 发布字节内不存在本 phase 后续改动的陈旧面；自动入包的 CHANGELOG.md 发布刻内容 == 现盘字节（17 零改）→ 无需动作。owner = 无（核实纪律记录在案）。
2. **GitHub Release 1.26.0-1（冻结）**：tag/target/name/draft/prerelease 四字段与 notes 双语 body 已 gh api 回读核（17-03-release-readback.json + 本 review 比对），body == CHANGELOG dated 条目逐字 → 无需动作。
3. **CHANGELOG dated 条目 / [Unreleased] / NOTICES 1.26.0 行与五旧行 / root README 固定行 / LEGACY**：Phase 17 零触碰、交叉面一致 → 无需动作。
4. **移交 root/lead 的现场动作面（非 finding，属编排纪律）**：
   - `milestone-2.3` 注解 tag + 本 wave 提交 push（origin 现仍 3b1d5bb）：口径与命令字面在册（17-03-SUMMARY §五），owner = root；push 后复核 §11-⑥ origin/main==最终 HEAD。
   - **p17-verifier 独立复核**：SOP §15 stage 序 = review 收敛后 root 另派（WR-02 已将文档口径改为「判定面移交」）；verifier 实跑后由里程碑审计链或 root 把「passed N/N」firm up 进 PROJECT/MILESTONES（§11-⑤ audit → complete-milestone → cleanup）。
   - ROADMAP Phase 17 勾线与 REQUIREMENTS Complete：归里程碑归档链（本 wave 只核零触碰，readonly-faces PASS）。
