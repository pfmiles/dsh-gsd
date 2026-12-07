---
task_id: "261207-otu"
title: "README dsh plugin 命令更正：profile 一律默认 web（双语 16 行 + dshmarket + 一致性测试 ⑫ 同波）"
status: complete
phase: quick
plan: 261207-otu-PLAN.md
tasks: 3
commits: 0
duration: ~10min
started: "2026-12-07T18:48:57+08:00"
completed: "2026-12-07T18:58:55+08:00"
---

# SUMMARY: 261207-otu — README `dsh plugin` 命令更正（--profile web 默认）

**One-liner:** README 双语 16 行 `dsh plugin` 命令全部收敛为 `--profile web` canonical（`<name>` 零残留、裸名零残留），docs/dshmarket/README.md 与 tests/docs-consistency.test.mjs ⑫ 同波换锚，全量 `npm test` 绿（92 pass / 0 fail / 7 host-gated skip）。

## Tasks

| # | 任务 | 改动 | verify 结果 |
|---|------|------|-------------|
| 1 | README.md 16 行命令串 + 4 处引导词（D1/D2/D3/D6，10 步按序） | README.md 16 行（zh 8 / en 8，行号不变，共 18 命令串） | ✓ `--profile <name>` 0 处；`--profile web` 16 行；裸 `dsh plugin add dsh-gsd` 0 处；zh/en 引导词各 2 处 |
| 2 | docs/dshmarket/README.md + ⑫ 同波（D4/D7） | dshmarket L16/L19（A1/A2）；测试文件 L10 注释 + ⑫ B1–B7 | ✓ `node --test tests/docs-consistency.test.mjs` 23 pass / 0 fail / 0 skip；注册行数 23 与改动前一致（⑯ 口径） |
| 3 | 全量验证回路（D4/D5，零改动） | — | ✓ `node build.mjs` gates all passed；`npm test` 92 pass / 0 fail / 7 skip（全为 opt-in / host-gated：live UAT ③④⑤⑥⑦ + hook UAT ①②，`DSH_UAT_LIVE is not 1` / 无 tarball / 无 DEEPSEEK_API_KEY——D4 预期内的 skip，非 fail）；`git diff --stat` 仅列出 README.md、docs/dshmarket/README.md、tests/docs-consistency.test.mjs 三文件 |

## Deviations

- **No commits（D5 强制豁免）**:本 quick 任务不做 per-task 提交、不做最终提交——用户项目规则禁止一切 git 写操作（`git add`/`commit` 等一律禁止）。commits: 0 是有意的合规行为,不是遗漏或 bug。只执行了只读核对（`git diff --stat`、`git status --short`）。
- **未更新 STATE.md Quick Tasks 表（D5 强制豁免）**:按项目规则不触碰 .planning/STATE.md / ROADMAP.md / REQUIREMENTS.md / 12-REVIEW-FIX.md / package.json / BUILD.md / docs/MIGRATION.md,故 STATE.md「Quick Tasks Completed」表未加行——有意偏差,由 orchestrator/verifier 裁定是否补记。
- **未记入预期类的 skip 数表述**:PLAN D4 写「host-gated 4 例」,实际全量套件为 7 个 skip（5 个 live UAT + 2 个 hook UAT,全部 `﹣` 前缀、带具体 skip 理由、均为 opt-in 环境缺口:DSH_UAT_LIVE 未置 1 / DSH_UAT_TGZ 未设且 /tmp/uat-tgz 不存在 / 进程环境无 DEEPSEEK_API_KEY）。按任务规则「host-gated 转 skip 不判 fail」处理,带回原文见下。所有 docs-consistency 断言全绿。
- **task ⑫ 头注释净行数 +1**:B2 把 3 行注释扩为 4 行（含新 title 行内的 ⑫ 标题改写）,净行数变化不影响任何断言——⑯ 按 `test(` 注册行计数（23 不变）,不按总行数;plan-checker INFO 已明确此点为允许（B2）。
- **Task 2 顶部注释 old_string 前缀补全**:PLAN 中 L10 old 串未含「// INST-06 插件管理器元数据。」前缀,Edit 首次未命中,补充完整前缀后成功——纯抄写层面修正,无内容偏离。

## Self-Check

1. 改动后三个文件存在且为改面:`README.md`（16 行换新）、`docs/dshmarket/README.md`（L16/L19）、`tests/docs-consistency.test.mjs`（L7-8 注释 + L293-347 ⑫ 段）;`git status --short` 仅 `M` 这三个文件,untracked 为 `.planning/quick/`（本 quick 工件,预期）与 `docs/GSD-UPGRADE-PLAYBOOK.md`（mtime 2026-12-06 14:36,本会话开始前已存在,非本次产物,未触碰）。
2. Task 1 verify 真实输出（预期 0 / 16 / 0 / 2 / 2）:
   ```
   ---
   16
   ---
   ---
          2
          2
   ```
3. Task 2 verify 真实输出:
   - `grep -Ec "^test(\.(skip|todo|only))?\(" tests/docs-consistency.test.mjs` → `23`（与改动前一致）
   - `node --test tests/docs-consistency.test.mjs` → `✔ ⑫ G-2 canonical install 串（--profile web）逐字一致（README 两半各 3 行：顶格 2 + 特性区缩进 1 / dshmarket ≥1 行 / byte 相等）… ℹ tests 23 / ℹ pass 23 / ℹ fail 0 / ℹ cancelled 0 / ℹ skipped 0`
4. Task 3 verify 真实输出:
   - `node build.mjs` → `gates: all passed (A/B/C)` 且 hooks/ 重建成功
   - `npm test` → `ℹ tests 99 / ℹ pass 92 / ℹ fail 0 / ℹ cancelled 0 / ℹ skipped 7 / ℹ duration_ms 22530`
   - `git diff --stat` → `README.md (32 +-)、docs/dshmarket/README.md (4 +-)、tests/docs-consistency.test.mjs (36+/35-),3 files changed`

## Skip 原文摘录（host-gated，备份给 verifier）

- `﹣ ③ UAT-01 / INST-01 … # live UAT requires: DSH_UAT_LIVE is not 1 (live cases are opt-in: prepack runs the full suite, so it must not start real dsh sessions) | DEEPSEEK_API_KEY is not in the process env (the only route credential that works on a fresh home) | no single tarball: DSH_UAT_TGZ is unset and /tmp/uat-tgz does not exist (0 candidates)`
- `﹣ ④⑤⑥⑦ 同因（live UAT）；﹣ ①② # hook UAT requires: DSH_UAT_LIVE is not 1 (hook cases are opt-in: an always-on run must not make UAT-04 look covered by the default suite)`
