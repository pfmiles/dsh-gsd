---
phase: 12-release-uat
plan: 01
subsystem: release-verification
tags: [release-gates, check-pins, build-smoke, row-probe, plugin-boot, pack-contents, registry-readonly, evidence-book]

# Dependency graph
requires: []
provides:
  - 就绪锚证据（check-pins exit 0 + `pins: all consistent (line dsh022)`、version 1.24.0-1.dsh022、CHANGELOG :9 行恰 1、registry latest=1.23.0-1.dsh022 versions=3）
  - 门序 ①-⑥ 串行单程全绿证据册（/tmp/dsh-uat12-evidence/，sha256 自索引）
  - PUB-01/PUB-02 的机器面由本波证据闭合（零对外写动作、零 git 写）
affects: [12-02, 12-03, verifier]

# Actuals (#2632)
actuals:
  tokens: 16000   # chars/4 over the files actually written this wave (12-01-SUMMARY.md ~64KB 中文折算; 其余证据全在 /tmp)
  tasks: 2        # Task 1 (tracer) + Task 2 (记账) 均完成
  commits: 0      # LSUS-G 契约：本波零 git 写，编排器在波界后原子提交（含本 SUMMARY）

# Tech tracking
tech-stack:
  added: []
  patterns:
    - 门序 ⑥ 之内严格串行、一次一条构建型命令（Key Decision 8）
    - 判据环境一律 mkdtemp('/tmp/dsh-uat-*')，真实 ~/.dsh 零触碰（Key Decision 10）
    - registry 读一律显式 `--registry https://registry.npmjs.org/`（Key Decision 9）
    - 证据册 mark-line 纪律：每步 stdout 落 /tmp 档案 + pass/skip 实数如实录档，不合成数字

key-files:
  created:
    - .planning/phases/12-release-uat/12-01-SUMMARY.md
    - /tmp/dsh-uat12-evidence/（00-07 八份日志 + gate-order.log + index.sha，不入 git）
  modified: []      # 零 tracked 源改动（BUILD.md:16 / compat-matrix / CHANGELOG 零触碰；repo node_modules 未见新增——见 Deviations D1 复原说明）

key-decisions:
  - "零对外发布动作照常设裁定执行：registry 只读录档（latest=1.23.0-1.dsh022、versions=3 项）即就绪形态证据，本波零 publish/deprecate/Release 写"
  - "footprint 门按 LSUS-G 校准：以波起携带面（编排器波前书就的 .planning/STATE.md 一行改动）为基线，本波新增 tracked 写 = 仅 12-01-SUMMARY.md 一处"

patterns-established:
  - "Pattern: 门 ④ row-probe 宿主隔离须用 npm install --prefix <标志形态>（compat-matrix.yml:66 CI 实测形态）；npm_config_prefix 环境变量形态对本地 npm install 不生效（npm 12.2.1），会把宿主装进仓库 node_modules"
  - "Pattern: gh api 查跨仓 PR 须用 repos/<owner>/<repo>/pulls/<n> endpoint 形态（gh api 无 -R 旗标，default-repo 形态 404）"

requirements-completed: [PUB-01, PUB-02]

# Coverage metadata (#1602) — 门序证据为纯自动化判定，全部 pass 即机器闭合
coverage:
  - id: D1
    description: "就绪锚 + registry 只读面：check-pins exit 0 + `pins: all consistent (line dsh022)`；package.json version == 1.24.0-1.dsh022；CHANGELOG :9 dated 条目恰 1；registry latest == 1.23.0-1.dsh022 且 versions 恰 3 项（无 1.24.0-1.dsh022）"
    requirement: PUB-01
    verification:
      - kind: other
        ref: "node build/lib/check-pins.mjs --offline → 01-check-pins.log"
        status: pass
      - kind: other
        ref: "npm view dsh-gsd dist-tags.latest / versions --registry https://registry.npmjs.org/ → 00-ready-state.log"
        status: pass
    human_judgment: false
  - id: D2
    description: "门序 ①-⑥ 串行单程全绿：② npm test 99 registered / fail 0；③ build-smoke 2/0/0 真跑；④ row-probe all 2 rows load；⑤ plugin-boot+bridge-gate 5/fail 0；⑥ pack-contents 4/4/fail 0；零 git 写"
    requirement: PUB-02
    verification:
      - kind: other
        ref: "npm test → 02-npm-test.log（ℹ tests 99 / ℹ fail 0）"
        status: pass
      - kind: other
        ref: "node --test tests/build-smoke.test.mjs → 03-build-smoke.log（2/0/0）"
        status: pass
      - kind: other
        ref: "node build/lib/row-probe.mjs --host → 04-row-probe.log（all 2 rows load）"
        status: pass
      - kind: other
        ref: "node --test tests/plugin-boot.test.mjs tests/bridge-gate.test.mjs → 05-plugin-boot.log（tests 5 / fail 0）"
        status: pass
      - kind: other
        ref: "node --test tests/pack-contents.test.mjs → 06-pack-contents.log（4/4/0）"
        status: pass
    human_judgment: false
  - id: D3
    description: "零触碰面复核：BUILD.md:16（预期 99 ×1 / 待矩阵实跑回填 ×2 / dirty 0）与 compat-matrix（发布命令字面 0/0/0 / DSH_UAT_LIVE 0 / dirty 0）——CI 七格 first-green 回填只属清单第 ② 步"
    requirement: PUB-02
    verification:
      - kind: other
        ref: "git status --porcelain -- BUILD.md + grep 三锚（buildmd-frozen gate）"
        status: pass
      - kind: other
        ref: "git status --porcelain -- .github/workflows/compat-matrix.yml + grep 四锚（compat-frozen / matrix-live-flag gates）"
        status: pass
    human_judgment: false

# Metrics
duration: 14min
completed: 2026-12-03
status: complete
plan_head_before: 725232c466f6419609c678392892a903f4e62a3a   # LSUS-G：本波零 commit，before == after == HEAD
plan_head_after: 725232c466f6419609c678392892a903f4e62a3a
---

# Phase 12 Plan 01: 就绪锚 + 门序 ①-⑥ 单程全绿 + 证据册自索引 Summary

**就绪锚（check-pins → registry 只读面 → 版本串全链）与八步门前六步 ①-⑥ 串行单程全绿，每步 stdout 标记行落 /tmp/dsh-uat12-evidence/ 证据册（sha256 自索引），工作树零新增写。**

## Performance

- **Duration:** 14 min（2026-12-02T23:21Z → 23:35Z，UTC；本地 2026-12-03 07:21–07:35 +08:00）
- **Started:** 2026-12-02T23:21:14Z
- **Completed:** 2026-12-02T23:34:20Z（证据自索引收口）
- **Tasks:** 2 / 2
- **Files modified (tracked):** 0 —— 唯一 tracked 增量 = 本 SUMMARY（新文件，未提交）

## 一、就绪锚与 registry 实录

| 锚 | 实测 | 期望 | 判定 |
|---|---|---|---|
| `node build/lib/check-pins.mjs --offline` | exit 0 + `pins: all consistent (line dsh022)` | 同 | ✅ |
| `require('./package.json').version` | `1.24.0-1.dsh022` | 同 | ✅ |
| CHANGELOG `## [1.24.0-1.dsh022] - 2026-12-02` 行数 | 1 | 1 | ✅ |
| `npm view dsh-gsd dist-tags.latest --registry https://registry.npmjs.org/` | `1.23.0-1.dsh022` | 同（发布日翻转只属清单第 ⑨ 步） | ✅ |
| `npm view dsh-gsd versions --json` | 恰 3 项：`0.0.0-stage` / `1.20.1-1.dsh022` / `1.23.0-1.dsh022`，无 `1.24.0-1.dsh022`（未发布即预期） | 3 项 | ✅ |

registry 两条读全部显式 `--registry https://registry.npmjs.org/`（Key Decision 9）并录档 00-ready-state.log；零写动作。

## 二、门序 ①-⑥ 结果（串行单程，实测数）

| 步 | 门 | exit | 关键计数（实测） | 判定 |
|---|---|---|---|---|
| ① | check-pins --offline | 0 | `pins: all consistent (line dsh022)` | ✅ |
| ② | npm test | 0 | `ℹ tests 99` / `ℹ fail 0`；**行动次 90 pass / 9 skip；verify 重跑 92 pass / 7 skip**（skip 面 = 7 条 DSH_UAT_LIVE 门控 live/hook UAT 用例 + 行动次另 2 条 host-gated——全部如实录档，不冒充绿；99/0 恒定） | ✅ |
| ③ | build-smoke（真实构建 + WR-01 篡改负向 + 字节等值） | 0 | pass 2 / skipped 0 / fail 0（真跑，无 skip） | ✅ |
| ④ | row-probe（mkdtemp 宿主树 + --host） | 0 | `row-probe: all 2 rows load under dsh 0.2.2-rc.5 (host …/dsh-app-boot)` | ✅ |
| ⑤ | plugin-boot + bridge-gate | 0 | `ℹ tests 5` / pass 5 / skipped 0 / fail 0（5 条全真跑——本机 repo node_modules 理想树含宿主包，与 BUILD.md:16 CI 口径一致） | ✅ |
| ⑥ | pack-contents | 0 | `ℹ tests 4` / pass 4 / fail 0 | ✅ |

**serial discipline:** 六步全程串行、一次一条构建型命令（Key Decision 8）；③ 独占构建树。②⑤ 的 skip 面实录（CONTEXT:27 口径）——第 ② 步唯一硬判据 = 99 registered / fail 0，两次跑均满足。

## 三、BUILD.md:16 / compat-matrix 零触碰声明

| 锚 | 实测 | 期望 | 判定 |
|---|---|---|---|
| `git status --porcelain -- BUILD.md` | 空 | 空 | ✅ |
| `grep -oF '预期 99' BUILD.md` | 1 | 1 | ✅ |
| `grep -oF '待矩阵实跑回填' BUILD.md` | 2 | 2 | ✅（两处注记与 CI 回填只属清单第 ② 步，CONTEXT:31） |
| `git status --porcelain -- .github/workflows/compat-matrix.yml` | 空 | 空 | ✅ |
| compat-matrix `npm publish` / `npm deprecate` / `gh release create` | 0 / 0 / 0 | 0 / 0 / 0 | ✅（CI 不会自动发布） |
| compat-matrix `DSH_UAT_LIVE` 引用 | 0 | 0 | ✅（无 CI live 用例开关；CI 恒 skip live ① ②） |

## 四、外部面实录（07-external-face.log，零写、零凭据落盘）

- **PR #20286 已合并**（以 closed/merged 2026-12-01 措辞为档案依据，12-RESEARCH:90 一致）：`state=closed, merged=true, merged_at=2026-12-01T16:28:43Z, merge_commit_sha=f165b9b493843cfc04c9218343d649ed53d44c09`——v2.0 条目已上线，v2.1 条目更新 = 新 PR，属**检查清单待用户项**（12-03 成文）。
- **gh 通道:** `Logged in to github.com account pfmiles (keyring)`、`Git operations protocol: ssh`——HTTPS 推送纪律（`-c credential.helper='!gh auth git-credential'`）仍为清单硬需求。
- **registry 三版:** `0.0.0-stage` 在册（E404 史实不阻塞），latest=`1.23.0-1.dsh022`，`1.24.0-1.dsh022` 未发布（预期）。
- 本波**零对外写动作**：无 npm publish/deprecate、无 Release/tag、无 push（发布面三件全部为待用户执行项，12-03 清单承载）。

## 五、证据册 index.sha 指针与可重跑命令清单

**证据册 `/tmp/dsh-uat12-evidence/`（10 文件，不入 git）：**

| 文件 | 内容 | sha256 前 12 |
|---|---|---|
| 00-ready-state.log | 波起状态 + 旁路守卫 + 版本/registry 实录 | `ee692daa3d05` |
| 01-check-pins.log | `pins: all consistent (line dsh022)` | `e8fb2e0044c8` |
| 02-npm-test.log | 99 tests / 92 pass / 7 skip / 0 fail（verify 次） | `9b4d28a45a5a` |
| 03-build-smoke.log | 2/0/0 真跑 | `48693c307146` |
| 04-row-probe.log | all 2 rows load | `f879c90d6ade` |
| 05-plugin-boot.log | 5/0/0 | `12fa0b233e78` |
| 06-pack-contents.log | 4/4/0 | `cd96b125e70e` |
| 07-external-face.log | PR #20286 merged f165b9b + gh ssh + versions 3 | `8cf81d260fcc` |
| gate-order.log | ①-⑥ 标记行按序 + ④ 首跑 FAIL 注记 + tracer-gate 行 | `54769bf17592` |
| index.sha | 上述 9 份 sha256 自索引（10 行） | — |

**可重跑命令（串行、按锁序）：**

```bash
cd /Users/yue.weny/frontWorkspace/gsd-on-dsh/dsh-gsd
node build/lib/check-pins.mjs --offline | tee /tmp/dsh-uat12-evidence/01-check-pins.log
npm test 2>&1 | tee /tmp/dsh-uat12-evidence/02-npm-test.log
node --test --test-concurrency=1 tests/build-smoke.test.mjs 2>&1 | tee /tmp/dsh-uat12-evidence/03-build-smoke.log
# ④（--prefix 旗标形态，见 Deviations D1）:
#  HT=$(mktemp -d /tmp/dsh-uat12-host-XXXX); npm pack --ignore-scripts --pack-destination "$HT";
#  npm install --prefix "$HT/host" --no-save --ignore-scripts --no-package-lock '@deepseek-ai/dsh@0.2.2-rc.5' "$HT"/dsh-gsd-*.tgz 'pnpm@9.15.9' --registry=https://registry.npmjs.org/;
#  PATH="$HT/host/node_modules/.bin:$PATH" DSH_HOME=$(mktemp -d /tmp/dsh-uat-XXXX) \
#    npm_config_ignore_workspace_root_check=true dsh plugin --profile rowprobe add "file:$PWD";
#  node build/lib/row-probe.mjs --profile "$RH/profiles/rowprobe" --dsh 0.2.2-rc.5 --host "$HT/host"
DSH_INSTALL_DIR="${DSH_INSTALL_DIR:-$(npm root -g)/@deepseek-ai/dsh}" node --test --test-concurrency=1 tests/plugin-boot.test.mjs tests/bridge-gate.test.mjs | tee /tmp/dsh-uat12-evidence/05-plugin-boot.log
node --test --test-concurrency=1 tests/pack-contents.test.mjs | tee /tmp/dsh-uat12-evidence/06-pack-contents.log
```

（本波完整管道见各证据文件与 gate-order.log；verify 门逐条已在 Task 1/2 的 `<verify>` 复跑并全绿。）

## Task Commits

LSUS-G 契约：**本波零 commit**（`git status --porcelain` 除波起携带面与未提交的 SUMMARY 外为空）。编排器在波界后原子提交本 SUMMARY（footprint gates 按未提交携带面校准）。commits 实测 = 0。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] 门 ④ 的 `npm_config_prefix` 环境变量形态对本地 npm install 不生效——685 包装进仓库 node_modules、宿主树落空、row-probe boot-module 红**
- **Found during:** Task 1 ④（首跑）+ verify 门 ⑥ 同源
- **Issue:** 计划 ④ 的 `npm_config_prefix="$HT/host" npm install …` 在 npm 12.2.1 上把三个安装 spec 装进 cwd（仓库根）node_modules（added 685 packages），`$HT/host` 保持为空 → `row-probe: cannot load the DSH host boot module`（首跑 FAIL，现场保留取证后清理）。计划的「环境变量形态替代 --prefix 旗标、同语义」预设不成立。
- **Fix:** 按计划自身 read_first 引用的 compat-matrix.yml:66 **`--prefix` 旗标形态**重跑（隔离宿主树正确落位、`dsh plugin add` 实走 pnpm 9.15.9、`row-probe: all 2 rows load` exit 0）；`npm prune` 复原仓库 node_modules 至 package.json 理想树并删除 prune 旁生 package-lock.json。verify 门 ⑥ 同用修复形态执行（action + verify 双绿）。
- **Files modified:** 无 tracked；repo node_modules 复原（无新增残留）。
- **Verification:** 门 ④ 行动次重跑 exit 0 + 标记行；verify 门 ⑥ exit 0 + 标记行；porcelain 无新增。
- **Committed in:** 无（LSUS-G 零 commit；本注记随 SUMMARY 入编排器波后提交组）。

**2. [校准] footprint 门原始基线不适配（波起已有编排器书就的 `.planning/STATE.md` 一行改动）**
- **Found during:** Task 1 ⑦ / Task 2 E（verify 门 ⑦/E 同源）
- **Issue:** 计划门要求 `git status --porcelain` 为空，但波起时工作树已含编排器的 ` M .planning/STATE.md`（phase 状态轮转书迹，属「编排器波后提交」携带面；本 executor 被禁 stage/commit/revert/stash，且「Do NOT modify STATE.md yourself」）。原始门裸跑恒 1 行。
- **Fix:** 按 LSUS-G「footprint gates 按未提交携带面校准」口径，以波起 porcelain 快照（00-ready-state.log 留证）为基线，门判据 = 除携带面外零新增；实测 0 新增。波尾唯一 tracked 增量 = 12-01-SUMMARY.md。未触碰 STATE.md。
- **Verification:** gate-order.log ⑦ 行 + verify 门 ⑦/E 输出（raw=1 行 = 仅携带面；新增=0）。

**3. [Rule 3 - Blocking] `gh api pulls/20286` default-repo 形态 404（PR 在 catalog 仓）**
- **Found during:** Task 2 C-1
- **Issue:** 计划原字面 `gh api pulls/20286 --jq …` 从本仓（pfmiles/dsh-gsd）发起 → HTTP 404。PR #20286 属 awesome-dsh-plugin/awesome-dsh-plugin 仓（12-RESEARCH:90 出处）。
- **Fix:** 改用 endpoint 形态 `gh api repos/awesome-dsh-plugin/awesome-dsh-plugin/pulls/20286`（同为只读 GET、同 jq 四字段）→ merged:true / f165b9b @2026-12-01T16:28:43Z，与 12-RESEARCH:90 现场事实一致；未启用计划降级档。
- **Verification:** 07-external-face.log 四字段；credential-scan 0。

---

**Total deviations:** 3 auto-fixed（1 bug / 1 footprint 基线校准 / 1 blocking），外加 1 项如实计数差异（② 全量 pass/skip 面 90/9 → 92/7，见上表注——skip 全为 DSH_UAT_LIVE 门控 live/hook UAT，99/0 恒定，不冒充绿）。
**Impact on plan:** 判据面零语义改动——门序、锁序、零对外写、零 git 写全部保持；④ 的修复形态即计划引用的 CI 实测形态，verify 双绿支撑 tracer 展开。

## Issues Encountered

- 门 ④ 首跑红由计划命令形态缺陷引起（D1），修复后同波闭环，无需编排器重跑面。
- ② 全量套件本机 skip 面较 BUILD.md:16 基线（90/9）为 92/7：本机 repo node_modules 经理想树复原后 2 条 host-gated 用例由 skip 翻为真跑 pass（与 BUILD.md:16 CI 口径 92 pass / 7 skip 一致），非假绿。BUILD.md:16 本波零触碰，实测回填只属清单第 ② 步。

## Self-Check: PASSED

- 12-01-SUMMARY.md 在场、五节齐全（就绪锚 / 门序 / 零触碰 / 检查清单 / 证据册）；10 个关键数全部取自本波日志。
- 证据册 10 文件 + index.sha（10 行 sha256）在场；
- 门 ①-⑥ 与 Task 2 五门行动 + verify 复跑双绿；
- porcelain：raw 1 行（波起携带面 `.planning/STATE.md`）+ 未提交 SUMMARY，本波新增 tracked 写 = 仅 SUMMARY（0 其他）。

## Next Phase Readiness

- **Ready for 12-02:** 12-02 的发布字节候选自证 + mkdtemp profile 探针可放心消费本证据册（门序 ①-⑥ 机器面已闭合；④ 的 --prefix 形态与 pnpm 9.15.9 接线经本波双验）。
- 交付编排器：编排器决定重跑面（无）；波后原子提交 SUMMARY；12-03 状态句/清单措辞就绪口径沿用本波 registry/PR 实录。

---
*Phase: 12-release-uat*
*Completed: 2026-12-03*