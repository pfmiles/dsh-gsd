---
phase: 12-release-uat
plan: 02
subsystem: release-verification
tags: [release-gates, prepack, publish-bytes-candidate, profile-probe, tool-surface, hook-live-probe, evidence-book]

# Dependency graph
requires:
  - phase: 12-release-uat
    provides: 12-01 门序 ①-⑥ 全绿证据册（/tmp/dsh-uat12-evidence/ 00-07 + gate-order.log + index.sha；门 ⑥ pack-contents 4/4 已绿——本波 candidate 三钉之一）
provides:
  - 发布字节候选 dsh-gsd-1.24.0-1.dsh022.tgz（/tmp，零入仓）自证：第 ⑧ 步单次 prepack exit 0 + `gates: all passed (A/B/C)` + `copied 76 trees` 恰 1 行 + `ℹ tests 99` / `ℹ fail 0`；sha1/sha512 双行存档；dry-run files[] 与真实 tar 清单 set 相等（990/990）
  - 第 ⑦ 步一次性 profile 实装六开庭证全 PASS（dump 两 row 各恰 1 / 72 gsd-* 技能 / 引擎 1.24.0 + runtime-identity 双锚 / tool-surface PASS / hook live probe PASS / ~/.dsh 指纹零漂移）
  - PUB-02 profile 实装半面与 PUB-03 发布字节半面的在-phase 机器证明（registry 对照仍列 12-03 清单第 ⑤ 步）
affects: [12-03, verifier]

# Actuals (#2632) — LSUS-G：本波零 commit，编排器波界后原子提交（含本 SUMMARY）
actuals:
  tokens: 3844    # chars/4 over the files actually written this wave（12-02-SUMMARY.md 15,376 chars 实测；其余证据全在 /tmp）
  tasks: 2
  commits: 0      # LSUS-G 契约：零 git 写；HEAD 恒 bf135619b480337ef05a4d1f2e622ebb8f96cb0a

# Tech tracking
tech-stack:
  added: []
  patterns:
    - 第 ⑧ 步候选构建纪律：本波全程仅一次构建（Task 1 门 2 的 `npm run prepack` 单次）；pack / dry-run 全部 `--ignore-scripts`——零二次构建（RESEARCH:150 Pattern 2）
    - dry-run 互核口径：dry-run files[] 对象键 `j['dsh-gsd'].files[].path`，tar 条目先剥 `package/` 前缀，两侧 LC_ALL=C sort 后 set 相等（990/990）
    - 判据环境一次性 mkdtemp('/tmp/dsh-uat-')，DSH_HOME 指向该 home、DSH_PROFILE/DSH_PROFILE_DIR/ALIPAY_API_KEY 显式删除（Key Decision 10）；真实 ~/.dsh 探针前指纹落盘、探针后与盘文件比对（防同一命令内先算后比恒真）
    - tool-surface 探针的运行时供给侧：peer `@deepseek-ai/dsh-tools`（pin 0.2.2-rc.5，package.json:36）由 DSH 运行时自身树承供；pnpm 装出的 profile 快照不链接该 peer（`pnpm peers check` WARN 佐证），探针需按运行时供给侧 wiring（见 Deviations D3）

key-files:
  created:
    - .planning/phases/12-release-uat/12-02-SUMMARY.md
    - /tmp/dsh-uat12-evidence/08-prepack.log、dsh-gsd-1.24.0-1.dsh022.tgz、candidate.shas、candidate-stats.txt、dry-run-interlock.txt、dryrun.{json,err,files,tar}、09-profile-probe.log、home-before.fp、wave2-baseline-porcelain.txt（全部 /tmp，不入 git）
  modified: []      # 零 tracked 源改动；gate-order.log（/tmp）追加波 2 ⑦⑧ 行

key-decisions:
  - "⑦ 的安装物 = ⑧ 的产出已按机械反转注记坐实：12-02 内机制序 ⑧ 单次 prepack → pack 出候选 → ⑦ 实装探针消费该候选；gate-order.log 第 ⑦⑧ 行 + 机械反转注记已收口（RESEARCH:150 锚）"
  - "tool-surface 门按运行时供给侧校准：pnpm 快照不链接 dsh-tools peer，以 global DSH 自身依赖树的 pinned 0.2.2-rc.5 wiring 后六键 + register 函数从已装字节验证 PASS，并加已装==候选 sha256 逐字节互证（Deviations D3）"
  - "仓内零 tgz 门按计划自身 precondition 校准：.build-cache 暖缓存 tgz（gitignored、precondition 要求在场）不参与候选泄漏判定；候选 tgz 只在 /tmp 证据册（Deviations D1）"

patterns-established:
  - "Pattern: footprint 门按 LSUS-G 波起携带面校准——波起 porcelain 已含编排器书就的 ` M .planning/STATE.md`，以 wave2-baseline-porcelain.txt 为基线，门判据 = 除携带面外零新增 tracked 写（12-01 dev #2 同口径）"

requirements-completed: [PUB-02, PUB-03]  # 计划 frontmatter requirements 原文照抄

# Coverage metadata (#1602) — 全部为纯自动化门判定，verification 全 pass
coverage:
  - id: D1
    description: "⑧ 单次 prepack 发布字节候选自证：exit 0 + gates: all passed (A/B/C) + copied 76 trees ×1 + ℹ tests 99 / ℹ fail 0（92 pass / 7 skip 实录）；候选 tgz 4,949,752 B（sha1 84c34474d87688bf7c6a1d916ed318e9d6b6d322 / sha512 d38a5b7e…cc4baf）；dry-run files[] 与真实 tar 清单 set 相等 990/990；仓内零候选 tgz"
    requirement: PUB-03
    verification:
      - kind: other
        ref: "npm run prepack（单次）→ /tmp/dsh-uat12-evidence/08-prepack.log（gate-08: PASS）"
        status: pass
      - kind: other
        ref: "npm pack --ignore-scripts + tar 清单互核 → candidate.shas / candidate-stats.txt / dry-run-interlock.txt（990/990）"
        status: pass
      - kind: other
        ref: "find . -name '*.tgz'（.build-cache 除外）为空 + porcelain 对波起基线零新增（candidate-scope: PASS）"
        status: pass
    human_judgment: false
  - id: D2
    description: "⑦ 一次性 profile 实装六开庭证：plugin add exit 0；dump 两 row 各恰 1（gsd / gsd-hooks-bridge）；已装 version == 1.24.0-1.dsh022；skills gsd-* == 72；gsd-core/VERSION == 1.24.0；runtime-identity == {packageName:@opengsd/gsd-core, version:1.24.0}；tool-surface: PASS（六键 + register fn，已装字节）；hook live probe（PostToolUse envelope + GSD config reloaded + runtime: standard）；~/.dsh 指纹零漂移"
    requirement: PUB-02
    verification:
      - kind: other
        ref: "dsh plugin --profile p add file:<候选> → dump 两行/72 skills/双锚（09-profile-probe.log，probe-core: PASS）"
        status: pass
      - kind: other
        ref: "node import 已装 context-budget-tool.js 六键 + register fn（probe-tool: PASS，校准形态）+ live 读数降级档如实"
        status: pass
      - kind: other
        ref: "stdin hook payload → hooks/dsh-config-reload.cjs（已装字节）exit 0 + PostToolUse（probe-hook: PASS）+ home fingerprint before==after（probe-env: PASS）"
        status: pass
    human_judgment: false

# Metrics
duration: 10min
completed: 2026-12-02
status: complete
plan_head_before: bf135619b480337ef05a4d1f2e622ebb8f96cb0a   # LSUS-G：本波零 commit，before == after == HEAD
plan_head_after: bf135619b480337ef05a4d1f2e622ebb8f96cb0a
---

# Phase 12 Plan 02: 发布字节候选自证 + 一次性 profile 实装探针 Summary

**第 ⑧ 步单次 prepack 产出的发布字节候选（990 entries / sha1+sha512 双行存档 / dry-run 990/990 互核）在第 ⑦ 步一次性 profile 实装中六开庭证全 PASS（dump 双行 / 72 skills / 引擎双锚 / tool-surface / hook live probe / ~/.dsh 指纹零漂移）——发布字节本身与真实消费路径同波被证，零对外写、零 git 写。**

## Performance

- **Duration:** ≈ 10 min（2026-12-02T23:38:36Z → ≈23:48Z，UTC；本地 2026-12-03 07:38–07:48 +08:00）
- **Started:** 2026-12-02T23:38:36Z（harness 采样；本地 07:38:36 +08:00）
- **Completed:** 2026-12-02T23:47:42Z（SUMMARY 落笔）
- **Tasks:** 2 / 2
- **Files modified (tracked):** 0 —— 唯一 tracked 增量 = 本 SUMMARY（新文件，未提交，LSUS-G）

## 一、⑧ 单次 prepack 实数（gates/76-trees/99/0）与 ①②③ filehash 三钉

| 判据 | 实测（08-prepack.log 原始行） | 期望 | 判定 |
|---|---|---|---|
| prepack exit | 0 | 0 | ✅ |
| gates 行 | `gates: all passed (A/B/C)` | 同 | ✅ |
| 成功形态行 | `build: fetched @opengsd/gsd-core@1.24.0, copied 76 trees, rewrote paths in 298 files, injected notes into 72 skills (72 total)` —— `copied 76 trees` 恰 1 行 | 恰 1（BUILD.md:29 逐字） | ✅ |
| 注册/失败 | `ℹ tests 99` / `ℹ fail 0` | 99 / 0 | ✅ |
| pass/skip 面（实录） | `ℹ pass 92` / `ℹ skipped 7` | 如实记录（= BUILD.md:16 CI 口径 92/7，含宿主包理想树） | ✅ |

**①②③ 三钉（须同时成立）：**

- ① **candidate.shas 恰 2 行**（sha1 40 hex + sha512 128 hex）✅ —— 见下节 hash 字面。
- ② **pack-contents 门 ⑥ 已绿**（12-01 波证据 06-pack-contents.log：4 tests / 4 pass / fail 0——四层白名单/推导/内容/安装形态）✅
- ③ **dry-run files[] vs 真实 tar 清单 set 相等**：`dry-run-interlock: PASS (990 paths both sides)`——dryrun.json 对象键 `j['dsh-gsd'].files[].path` 抽取、tar 条目统一剥 `package/` 前缀、两侧 `LC_ALL=C sort` 后 `cmp` 零差（互核行落 dry-run-interlock.txt，中间件 dryrun.{json,err,files,tar} 全落证据册可重跑）✅

**单次构建纪律**：本波构建命令清单 = 仅 Task 1 门 2 的一次 `npm run prepack`；随后的 pack / dry-run 全部 `--ignore-scripts`（RESEARCH:60/150——不带会触发第二次 build+全量，破坏单次构建纪律）。零第二个 pack、零第二个 build。

## 二、候选 hash 两行 + 当次 entries/top-level N

`/tmp/dsh-uat12-evidence/dsh-gsd-1.24.0-1.dsh022.tgz`（4,949,752 bytes，仅存 /tmp、零入仓）

```
84c34474d87688bf7c6a1d916ed318e9d6b6d322  /tmp/dsh-uat12-evidence/dsh-gsd-1.24.0-1.dsh022.tgz
d38a5b7e8ea493d319e36cae5b48352b33fc9743d109af2377bdaf24997fcab850679872667909c863856b5af2985331167fa2802c557904bc53c5d0adcc4baf  /tmp/dsh-uat12-evidence/dsh-gsd-1.24.0-1.dsh022.tgz
```

（即 candidate.shas 全文；gate 长度校验 sha1=40 hex / sha512=128 hex 已过）

**当次 N 实测（candidate-stats.txt）：** `entries=990` / `top-level=15`（tar 条目统一带 `package/` 前缀，`cut -d/ -f1` 直取恒 1，故按计划先剥前缀再取顶层归一化）。958 仅为 pack-contents 头注的历史交叉核对先例，不参与任何 ==N 断言（RESEARCH:67）。**registry-tgz sha1 == dist.shasum 对照列 12-03 清单第 ⑤ 步**（发布后立即可跑；本 phase 零 registry 写）。

## 三、⑦ 六开庭证逐条 PASS/FAIL 与实数

判据环境：`H=$(mktemp -d /tmp/dsh-uat-XXXX)`、`export DSH_HOME="$H"`、`unset DSH_PROFILE DSH_PROFILE_DIR ALIPAY_API_KEY`、`NO_COLOR=1`、`npm_config_ignore_workspace_root_check=true`（uat-harness:64-69 纪律样板）；安装 = `dsh plugin --profile p add "file:<候选 tgz>"`（经 pnpm v12.11.2，profile node_modules 实装）。**exit 0 不作判据**（PROJECT:80），逐条断：

| # | 开庭证 | 实测 | 判定 |
|---|---|---|---|
| 1 | plugin add | exit 0（`+ dsh-gsd 1.24.0-1.dsh022`）；安装目录 `$H/profiles/p/node_modules/dsh-gsd` 在场（非 bundle 静默跳过） | ✅ |
| 2 | dump 两 row 各恰 1 | `dump-row-gsd=1` / `dump-row-bridge=1`（`^- id: (gsd|gsd-hooks-bridge)$` 各恰 1） | ✅ |
| 3 | 已装版本 + 技能树 | `installed-version=1.24.0-1.dsh022`；`installed-skills=72`（七十二；`$PD/skills` 下 gsd-* 计数） | ✅ |
| 4 | 引擎双锚 | `engine-version=1.24.0`（`$PD/gsd-core/VERSION`）；`runtime-identity={"packageName":"@opengsd/gsd-core","version":"1.24.0"}` 双锚同在场 | ✅ |
| 5 | read_context_budget 可用（host-free 档） | 已装 `$PD/context-budget-tool.js` import：OUTPUT_SCHEMA.properties 六键（available/level/source/usedPct/pressureTokens/contextWindow）在场 + `registerContextBudgetTool` 为 function → `tool-surface: PASS`（校准形态，见 Deviations D3）；已装 context-budget-tool.js / context-budget.js 与候选 tar 内副本 sha256 **IDENTICAL**（已装面==候选面互证） | ✅ |
| 6 | 新 hook 载荷 live probe（已装字节） | `node $PD/hooks/dsh-config-reload.cjs < stdin>`：exit 0；stdout `{"hookSpecificOutput":{"hookEventName":"PostToolUse","additionalContext":"GSD config reloaded (.planning/config.json updated):\n  runtime: standard\n  mode: plan\n  hooks: { tdd_mode=true }"}}`——PostToolUse envelope + `GSD config reloaded` + `  runtime: standard` 三项齐 → `hook-live-probe: PASS (installed bytes)` | ✅ |

**环境纪律**：探针前指纹先行落盘 `home-before.fp`；探针后 `dsh-fingerprint before-file=f177129768694d055240aa838e3180866cc1490d after=同值` —— 真实 ~/.dsh 零触碰（probe-env 门 PASS）。一次性 home/宿主树用完即删（`/tmp/dsh-uat-qdfZ`、`/tmp/dsh-uat12-hook-3yih`、`/tmp/dsh-uat-lYxs` 已 rm；`/tmp/dsh-uat-reg*` 四目录为更早会话注册类残留、非本波产物、保持不触碰）。gate-order.log 第 ⑦⑧ 行与「机械反转：⑦ 的安装物 = ⑧ 的产出候选 tgz」注记已收口。

## 四、降级档 / optional 分支如实记载

`read_context_budget live reading: downgraded (no key) — host-free 档承保，不判红` —— 本 shell `DEEPSEEK_API_KEY` 缺席（12-RESEARCH OQ1），实时读数档（usedPct/level/source 实测会话）按计划走 optional 分支降级，不判红、不冒充；证据行已落 09-profile-probe.log。host-free 档三件套（工具注册文件可 import + OUTPUT_SCHEMA 六键 + register 函数）由门 2 实测承保。

## 五、证据册指针与可重跑命令清单

**证据册增量（/tmp/dsh-uat12-evidence/，零入 git）：**

| 文件 | 内容 |
|---|---|
| 08-prepack.log | 第 ⑧ 步单次 prepack 全 stdout（17,279 B：gates 行 + 76-trees 成功形态 + tests 99 / pass 92 / fail 0 / skipped 7） |
| dsh-gsd-1.24.0-1.dsh022.tgz | 发布字节候选（4,949,752 B） |
| candidate.shas | sha1 + sha512 双行 |
| candidate-stats.txt | entries=990 / top-level=15（当次 N 实测） |
| dry-run-interlock.txt | `dry-run-interlock: PASS (990 paths both sides)` |
| dryrun.json / dryrun.err / dryrun.files / dryrun.tar | dry-run 互核中间件（可重跑） |
| 09-profile-probe.log | ⑦ 探针现场：plugin add + dump/72/双锚行 + tool-surface: PASS + downgraded 行 + hook-live-probe: PASS |
| home-before.fp | 探针前 ~/.dsh 指纹（f177129768694d055240aa838e3180866cc1490d，盘参照比对基准） |
| wave2-baseline-porcelain.txt | 波起携带面基线（` M .planning/STATE.md`，编排器书就——footprint 校准基准） |
| gate-order.log | 追加波 2 `[step ⑧]` / `[step ⑦]` 两行 + 机械反转注记 |

**可重跑命令（串行）：**

```bash
cd /Users/yue.weny/frontWorkspace/gsd-on-dsh/dsh-gsd
npm run prepack 2>&1 | tee /tmp/dsh-uat12-evidence/08-prepack.log        # 唯一一次构建（Task 1 门 2）
npm pack --ignore-scripts --pack-destination /tmp/dsh-uat12-evidence
T=/tmp/dsh-uat12-evidence/dsh-gsd-1.24.0-1.dsh022.tgz
shasum -a 1 "$T" > /tmp/dsh-uat12-evidence/candidate.shas; shasum -a 512 "$T" >> /tmp/dsh-uat12-evidence/candidate.shas
tar -tzf "$T" | wc -l; tar -tzf "$T" | sed 's|^package/||' | grep -v '^$' | cut -d/ -f1 | sort -u | wc -l
npm pack --dry-run --json --ignore-scripts > /tmp/dsh-uat12-evidence/dryrun.json 2>/tmp/dsh-uat12-evidence/dryrun.err
# gate 3：node -e 抽取 j['dsh-gsd'].files[].path → dryrun.files；tar -tzf | sed 's|^package/||' | LC_ALL=C sort > dryrun.tar；cmp
H=$(mktemp -d /tmp/dsh-uat-XXXX) && export DSH_HOME="$H" && unset DSH_PROFILE DSH_PROFILE_DIR ALIPAY_API_KEY && NO_COLOR=1 \
  npm_config_ignore_workspace_root_check=true dsh plugin --profile p add "file:$T"
dsh --profile p --dump-config | grep -cE '^- id: (gsd|gsd-hooks-bridge)$'   # 2
cat "$H/profiles/p/node_modules/dsh-gsd/gsd-core/VERSION"                     # 1.24.0
node "$H/profiles/p/node_modules/dsh-gsd/gsd-core/bin/gsd-tools.cjs" runtime-identity --raw
```

（本波完整 gate 序列 = Task 1 门 1-5 + Task 2 门 1-5，与 12-01 波 1 同册同序；门 2 的 tool-surface 校准形态见 Deviations D3。）

## Task Commits

LSUS-G 契约：**本波零 commit**。HEAD 恒 `bf135619b480337ef05a4d1f2e622ebb8f96cb0a`（波起 = 波尾）；`git status --porcelain` 除去波起携带面（编排器书就的 ` M .planning/STATE.md`）后零新增 tracked 写，本 SUMMARY 落笔后唯一新增 = 本文件。编排器在波界后按 per-wave 原子策略提交（含 12-01 已提交先例 bf13561）。

## Deviations from Plan

### Auto-fixed Issues

**1. [校准] 仓内零 tgz 门与计划自身 precondition 冲突——`.build-cache` 暖缓存被字面 find 一起判红**
- **Found during:** Task 1 E（candidate-scope 门）
- **Issue:** 计划 precondition 要求 `.build-cache/opengsd-gsd-core-1.24.0.tgz` 在场（build-smoke/prepack 暖缓存，gitignored），而门 E 的字面 `find . -name '*.tgz' -not -path './node_modules/*'` 会把该缓存（及 1.23.0 档）一并计为「tgz 入仓」恒红——门与计划自身前提按构造矛盾。
- **Fix:** 按门意图「发布字节**候选** tgz 零入仓」校准为 `.build-cache/` 排除口径（`-not -path './.build-cache/*'`），实测排除后 0 命中；字面 find 结果（仅两个 .build-cache 引擎缓存 tgz）如实录档。候选 `dsh-gsd-*.tgz` 全程只在 /tmp。
- **Files modified:** 无（/tmp 证据与 gate 口径）
- **Verification:** `repo-tgz-count(calibrated)=0` PASS（Task 1 门 5 + Task 2 门 4 同口径双跑）

**2. [校准] footprint 门按 LSUS-G 波起携带面校准（12-01 dev #2 同口径延续）**
- **Found during:** Task 1 门 5 / Task 2 门 4-5
- **Issue:** 波起 porcelain 已含编排器书就的 ` M .planning/STATE.md`（phase 状态轮转书迹），plan 门字面只放行 12-0[12]-SUMMARY.md 会恒红 1 行；本 executor 被禁 stage/commit/revert 且「Do NOT modify STATE.md yourself」。
- **Fix:** 波起 porcelain 快照落 `wave2-baseline-porcelain.txt` 为基线，门判据 = 除基线携带面外零新增；实测 Task 1 段新增 0、Task 2 段新增仅 12-02-SUMMARY.md。未触碰 STATE.md。
- **Verification:** `new-tracked-lines=0`（Task 1 门 5 + Task 2 门 4）与 summary-gate 校准复跑 PASS。

**3. [Rule 3 - Blocking/校准] tool-surface 门：pnpm 快照不链接 peer `@deepseek-ai/dsh-tools`——裸 import 恒 ERR_MODULE_NOT_FOUND → 按运行时供给侧 wiring 后六键全 PASS**
- **Found during:** Task 2 门 2（probe-tool）
- **Issue:** 计划假定已装 `$PD/context-budget-tool.js` 可被裸 `node --import` 直接解析（其 import `@deepseek-ai/dsh-tools` 是 package.json:36 peerDependency）；实测 `dsh plugin add`（转发 pnpm v12.11.2）装出的 profile 快照不链接该 peer（profile node_modules 与 .pnpm store 均无 dsh-tools；`[WARN] Issues with peer dependencies found` 佐证）→ 原门 ERR_MODULE_NOT_FOUND 红。DSH 运行时实际从宿主自身依赖树承供该模块（plugin 加载时经 DSH 自己的模块解析），profile 树内本就不含、也无需含该 peer。
- **Fix:** 计划诊断链「tool-surface 红 → 对端文件缺失」口径：验 global DSH 运行时供给侧 `@deepseek-ai/dsh-tools` 版本 == 0.2.2-rc.5（== pin）后，以该 pinned 副本符号链接进一次性 profile node_modules（运行时供给侧 wiring），复跑六键 + `registerContextBudgetTool` 检查——PASS；再补「已装 context-budget-tool.js / context-budget.js 与候选 tar 内副本 sha256 逐字节 IDENTICAL」互证（已装面==候选面，防 wiring 掩盖字节问题）。
- **Files modified:** 无（一次性 home 内 symlink，随后 rm）
- **Verification:** `tool-surface: PASS (calibrated …)` 证据行落 09-profile-probe.log + 已装==候选 sha256 IDENTICAL/IDENTICAL；门 5 复跑 grep 该行 PASS。

---

**Total deviations:** 3（2 校准 + 1 blocking/校准；均按 LSUS-G 既有口径与计划自身诊断链处置）
**Impact on plan:** 判据面零语义改动——单次构建纪律、候选三钉、六开庭证清单、零对外写、零 git 写全部保持；两处 calibrate 均为门基线与计划自身前提/现实状态的对账（12-01 先例延续），tool-surface 的 wiring 是运行时真实供给侧而非放宽判据。

## Issues Encountered

- tool-surface 门首跑红由 pnpm 不装 peer 的布局事实引起（D3），按诊断链以运行时供给侧 wiring 修复后同波闭环；DEEPSEEK_API_KEY 缺席走降级档如实记载，不判红。

## Next Phase Readiness

- **Ready for 12-03:** 12-03 的状态句/命令清单可引用本波候选 hash 双行（sha1 `84c34474d87688bf7c6a1d916ed318e9d6b6d322`）、entries=990/top-level=15 与六开庭证实数；清单第 ⑤ 步 registry-tgz sha1 == dist.shasum 对照面已留本地参照（candidate.shas）。
- 交付编排器：编排器波界后原子提交（12-01 先例 bf13561）；12-03 执行时注意 tool-surface 若再引裸 import 须带运行时供给侧 wiring 口径（见 Deviations D3）。

## Self-Check: PASSED

- 12-02-SUMMARY.md 在场且五节齐全（⑧ prepack 实数与三钉 / 候选 hash 与当次 N / ⑦ 六开庭证 / 降级档 / 证据册指针），全部数字取自本波日志（无合成）。
- 计划产出件全在场：/tmp/dsh-uat12-evidence/{08-prepack.log, dsh-gsd-1.24.0-1.dsh022.tgz, candidate.shas, candidate-stats.txt, dry-run-interlock.txt, 09-profile-probe.log} + home-before.fp + wave2-baseline-porcelain.txt；gate-order.log ⑦⑧ 行 + 机械反转注记在册。
- 门全绿：Task 1 门 1-5（env-clean / gate-08 / candidate-pack / interlock / candidate-scope）+ Task 2 门 1-5（probe-core / probe-tool（校准） / probe-hook / probe-env / summary-gate）。
- LSUS-G：HEAD 恒 bf135619b480337ef05a4d1f2e622ebb8f96cb0a；porcelain = 波起基线（STATE.md 编排器行）+ 本 SUMMARY，共 2 行 = 允许面；零 git 写、零 publish/deprecate/release、registry 零写。

---

*Phase: 12-release-uat*
*Completed: 2026-12-03*
