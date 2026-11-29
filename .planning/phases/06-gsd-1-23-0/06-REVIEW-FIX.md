---
phase: 06-gsd-1-23-0
fixed_at: 2026-11-29T11:36:25Z
review_path: /Users/yue.weny/frontWorkspace/gsd-on-dsh/dsh-gsd/.planning/phases/06-gsd-1-23-0/06-REVIEW.md
iteration: 1
findings_in_scope: 2
fixed: 2
skipped: 0
status: all_fixed
---

# Phase 06: Code Review Fix Report

**Fixed at:** 2026-11-29T11:36:25Z
**Source review:** `/Users/yue.weny/frontWorkspace/gsd-on-dsh/dsh-gsd/.planning/phases/06-gsd-1-23-0/06-REVIEW.md`（fresh re-review；WR-03/WR-04 均为本轮新 finding，dispatcher 限定 scope = critical_warning 仅此两项，本轮无 IN-*）
**Iteration:** 1

**Summary:**
- Findings in scope: 2（WR-03, WR-04）
- Fixed: 2
- Skipped: 0

**Environment note:** `workflow.use_worktrees` read directly from `.planning/config.json` = `false` → per role `setup_worktree`, all edits/verification/commits ran in the **main checkout**（branch `main`）；no worktree, no temp branch, no sentinel, no cleanup tail. Both findings edit the same file (`BUILD.md`) and were resolved in one edit pass → **ONE atomic commit** for both (the output contract's same-edit allowance); all modified files are listed after the commit message.

## Fixed Issues

### WR-03: ⑨ 表 022 行硬编码 `0.2.2-rc.1` 与机器真源（pins.json/package.json = `0.2.2-rc.5`）漂移，且窗口串违反 check-pins 精确门禁

**Files modified:** `BUILD.md`（line 179，⑨ 行↔pin 对照表 022 行）
**Commit:** 183d8b1
**Applied fix:** 按 review 倾向的指针式方向（与已修复的 line 201 同一模式，且呼应 line 175「本表只陈述语义，不硬抄第二份」），把两个格改为指向机器真源的命名指针并陈述语义——不硬抄值，从根上消除漂移面：
- 定位格：`当前行：DSH \`0.2.2-rc.1\`` → `当前行：DSH \`pins.lines.022.dsh\``
- 窗口格：`` `>=0.2.2-rc.1 <0.3.0-0`（踩线示例见 §② 语义） `` → `` engines.dsh = \`pins.lines.022.dshRange\`（exact 而非区间窗口；pin-per-rc 精确门禁，check-pins (g)/(h3)） ``
- 删除死 cross-ref `（踩线示例见 §② 语义）`——已亲读 BUILD.md §②（lines 43–54）：它是六步 staging 通道，没有任何窗口踩线示例（全文件其余「窗口」仅 line 140 的镜像延迟窗口与 line 199 的退出语义枚举，均非版本窗口语义节）。删除而非改指，因为没有可指的正确目标。
- 机器真源就地复核：`build/assets/pins.json` `lines.022.dsh/dshRc/dshRange` 三值全为 exact `0.2.2-rc.5`（不是区间）；`package.json` `engines.dsh = 0.2.2-rc.5`；`check-pins.mjs` (g) 要求 `engines.dsh` 与 `dshRange` 全等、(h3) 禁止任何宽窗——旧窗口串 `>=0.2.2-rc.1 <0.3.0-0` 在现行门禁下不可能通过，与 review 结论一致。021 行未动（不在本 finding 范围，其字面量当前与机器真源一致）。

### WR-04: TL;DR 测试预期中 CI 档 pass/skip 相加 ≠ 声明总数（62 + 7 = 69 ≠ 68）

**Files modified:** `BUILD.md`（line 16，活体计数行 CI 子句）
**Commit:** 183d8b1（与 WR-03 同一提交）
**Applied fix:** 仅把 CI 子句的 skip 数字 7 → 6：`CI 含宿主包 62 pass / 7 skip` → `CI 含宿主包 62 pass / 6 skip`（62+6=68，与 live 68/68、local 59+9=68 同口径）。D-11 锚点 `预期 68` 与自配对数 `68/68` 逐字节未动（全行其余 token 也未动）。
**Derived-figure warning（pending human verification）:** 62/6 是推导值——CI 解禁宿主门控用例后 pass 59→62（+3）、skip 9→6（−3）。静态口径 `tests/*.test.mjs` 顶层 `test(` 注册行 = 68（2+9+13+16+4+3+7+4+7+3）；本地实跑恰好 59 pass / 9 skip（与 local 子句一致，0 fail）。在矩阵 push 后首次真实 CI run 前，62/6 无法用执行确认（与 WR-02 记录的同一条件），需人类在 push 后对照复核。

## Skipped Issues

None — 两项在 scope finding 全部修复，无需跳过。

---

**Verification evidence（3 层）:**
- **Tier 1（re-read）:** 修复后重读 BUILD.md lines 14–19 与 175–181——两处新文本在位，周边内容无损坏，行首 `# `/`| --` 结构完整。
- **Tier 2:** BUILD.md 为 Markdown，无语法检查器 → 按 role 走 Tier 3 fallback（Tier 1 验收）。
- **Tier 3 / functional gates（main checkout，`workflow.use_worktrees=false`）:**
  - 修复前基线：`node --test --test-concurrency=1 tests/docs-consistency.test.mjs tests/compat-matrix.test.mjs` → 25/25 pass；
  - 修复后同命令复跑 → **25/25 pass, 0 fail**（⑯ 断言 `预期 N` 恰 1 处、`N/N` 自配对恰 1 处且 N=68 —— 全部保住）；
  - 全量 `npm test`（`node --test --test-concurrency=1 tests/*.test.mjs`）→ **tests 68 / pass 59 / skip 9 / fail 0 / cancelled 0**——本地实跑数字与 BUILD.md local 子句（59/9）逐字吻合，为 CI 推导（62/6）提供了本地侧旁证；
  - 残留扫描：`0.2.2-rc.1` 与 `（踩线示例见 §② 语义）` 在 BUILD.md 零残留。
- **User-owned files untouched:** 本会话只修改并提交了 `BUILD.md`；`.planning/STATE.md`、`.planning/phases/07-context-budget-tool/07-CONTEXT.md`（modified）与 `.deja/`、`.planning/phases/08.1-bridge-compat-ownership/`（untracked）全程未 stage/commit/revert。`git show --stat 183d8b1` = `BUILD.md | 4 ++--`（1 file, 2 insertions, 2 deletions）。
- **Rollback:** 两处修复一次通过全部 gate，未触发 rollback。

**Commit record:**
- `183d8b1` `fix(06): WR-03 WR-04 BUILD.md pins pointer + CI tally 62/6` — `BUILD.md`（一提交含两项 finding，改进同一文件同一次编辑会话；files 清单 = BUILD.md。）

---

_Fixed: 2026-11-29T11:36:25Z_
_Fixer: DeepSeek (gsd-code-fixer)_
_Iteration: 1_
