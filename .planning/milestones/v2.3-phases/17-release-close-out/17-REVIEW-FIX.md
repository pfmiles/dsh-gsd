# Phase 17 — Review Fix 实录（review loop，round N=14，§14 协议）

**模式**：config.json `workflow.use_worktrees=false` → fixer 在主 checkout 直接作业（免 worktree）；审查者与修复者同会话内联（委派深度耗尽，SOP §6 形态如实声明）。fix-and-retry 轮次：R0 → R1（共 2 轮，未触 4 轮上限）。

## 各轮记录

### R0 — 初审（0 source edits，发现 2 warn）

- 审查输出：17-REVIEW.md（frontmatter `phase:17, depth:deep, files_reviewed:6, findings 0/2/0`）。
- R0 counts：**0 critical / 2 warning / 0 info**：
  - WR-01：PROJECT.md Validated 缺 `UPG-01..03 — Phase 16（v2.3）` 判定行（与 Status/footer「全部判 Complete」不自洽）。
  - WR-02：「独立 verifier」完成态措辞无落档（无 17-VERIFICATION.md / 17-verify-* / verifier round id；agent tree 无 p17-verifier；17-01 实际终态 = 判定面移交 lead 另派）。

### R1 — 修复轮（2 per-finding 原子提交；验证 = 主 checkout 现场）

- **WR-01 → fixed（commit `c209331`）**：PROJECT.md Validated 于 PUB-17 行前插入 `✓ **UPG-01..03 — Phase 16（v2.3）**` 行（事实源：16-01/02/03-SUMMARY、16-VERIFICATION `passed` 21/21、16-REVIEW-DISPOSITION 0/0/0 + 3 advisory、全量 102/93/0/9 三份独立跑同值）。
- **WR-02 → fixed（commit `98b36df`）**：PROJECT PUB-17 行 + MILESTONES accomplishments/Status 共三处「+ 独立 verifier」完成态 → 「（独立 verifier 判定面移交 lead 另派复核，§15 分离纪律）」。verifier 实跑后由里程碑审计链（§11-⑤）firm up「passed N/N」。
- 两提交 diff 面守界：仅 `.planning/PROJECT.md`、`.planning/MILESTONES.md`，零触碰冻结面（CHANGELOG/NOTICES/README/BUILD/package.json）。

### 验证电池（review 自跑，主 checkout 现场，证据 17-review-*）

| 项 | 命令 | 终值 |
|---|---|---|
| 受影响面：docs-consistency | `node --test --test-concurrency=1 tests/docs-consistency.test.mjs` | 23/23 pass，exit 0 |
| 受影响面：build-docs-rotation | `node --test --test-concurrency=1 tests/build-docs-rotation.test.mjs` | 5/5 pass，exit 0 |
| pins 一致性 | `node build/lib/check-pins.mjs --offline` | `pins: all consistent (line dsh022)` exit 0 |
| 收口全量 | `node --test --test-concurrency=1 tests/*.test.mjs` | **102 / 93 pass / 0 fail / 9 skipped，exit 0** |
| registry 现场（canonical） | `npm view dsh-gsd --registry https://registry.npmjs.org/ …` | latest=1.26.0-1、versions=6、dist.shasum=`df598b13b8bb024f59dbc3ddd0c8743484c25081`、1.25.0-1 deprecated 空 |
| §11-⑥ 现场 | `git ls-remote origin …` | origin/main=3b1d5bb、tag 1.26.0-1→3b1d5bb、milestone-2.3 无 → 未 push/未翻转（预期面维持） |

证据：/tmp/gsdupg-evidence/17-review-r1-fullsuite.stdout、17-review-r1-cross-surface.log（sha256 追加见 index.sha 同目录口径）。
